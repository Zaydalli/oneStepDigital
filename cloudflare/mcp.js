// Minimal remote MCP server (Streamable HTTP, JSON responses) so Claude can read the ads report.
// URL: /mcp/<ADS_MCP_KEY> — the secret path is the credential (Claude custom connector, no OAuth). Read-only.
import { apiReport, localToday, REPORT_GUIDE } from "./ads.js";

const TOOLS = [{
  name: "get_ads_report",
  description: "OneStep Digital's Meta (Facebook/Instagram) ads results, read-only. Data goes back as far as it has been synced (normally 30 days; older months after a backfill). Returns spend in USD, impressions, clicks, CTR per campaign and per day. Use it when the user asks for an ads / xayeysiis report. Dates are YYYY-MM-DD in Mogadishu time; default is the last 30 days. The last day may be partial.",
  inputSchema: { type: "object", properties: {
    from: { type: "string", description: "Start date YYYY-MM-DD (optional)" },
    to: { type: "string", description: "End date YYYY-MM-DD (optional, default today)" },
    account: { type: "string", description: "Only this ad account id, e.g. 3033545023656925 (optional, default: all accounts). The result lists the accounts with their names." },
    campaign: { type: "string", description: "Only campaigns whose name contains this text, e.g. 'Binu Khalifa' (optional). Use it for a client's report; daily rows are then for that client only." } }, additionalProperties: false },
  annotations: { readOnlyHint: true, title: "Meta ads report" },
}];

const rpc = (id, result) => ({ jsonrpc: "2.0", id, result });
const rpcErr = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(env, m) {
  const id = m.id;
  switch (m.method) {
    case "initialize":
      return rpc(id, { protocolVersion: (m.params && m.params.protocolVersion) || "2025-06-18", capabilities: { tools: {} },
        serverInfo: { name: "onestep-ads", version: "1.0.0" },
        instructions: `Read-only Meta ads data for OneStep Digital. Today in Mogadishu: ${localToday()}. For a client report call get_ads_report with campaign=<client name> and the month's dates, then follow the REPORT GUIDE it returns (Somali unless asked otherwise; never invent numbers).` });
    case "ping": return rpc(id, {});
    case "tools/list": return rpc(id, { tools: TOOLS });
    case "tools/call": {
      const p = m.params || {};
      if (p.name !== "get_ads_report") return rpcErr(id, -32602, "Unknown tool");
      const a = p.arguments || {};
      try {
        const data = await apiReport(env, a.from, a.to, a.account, a.campaign);
        const t = data.totals;
        const table = [`Meta ads ${data.from} → ${data.to}${a.campaign ? ` · campaign filter: ${a.campaign}` : ""} (USD). Total: $${t.spend} · ${t.impressions} impressions · ${t.clicks} clicks · CTR ${t.ctr_percent ?? "-"}%`,
          "", "ACCOUNTS (name | ad account | spend $)", ...data.accounts.map(a => [a.name, a.ad_account, a.spend].join(" | ")),
          "", "RESULTS BY TYPE (type | results | spend $ | cost per result $)", ...data.results_by_type.map(x => [x.label, x.results, x.spend, x.cost_per_result ?? "-"].join(" | ")),
          "", "CAMPAIGNS (campaign | account | objective | spend $ | results | result type | cost/result $ | impressions | clicks | link clicks | CTR % | CPC $ | CPM $ | days)",
          ...data.campaigns.map(c => [c.campaign, c.account_name || c.ad_account, c.objective || "-", c.spend, c.results, c.result_label, c.cost_per_result ?? "-", c.impressions, c.clicks, c.link_clicks, c.ctr_percent ?? "-", c.cpc ?? "-", c.cpm ?? "-", c.days_with_data].join(" | ")),
          "", "DAILY (date | spend $ | impressions | clicks | results)", ...data.daily.map(d => [d.date + (d.partial ? "*" : ""), d.spend, d.impressions, d.clicks, d.results].join(" | ")),
          "", `* = still being counted. Last sync: ${data.last_successful_sync || "never"}`].join("\n");
        const { report_guide, ...rest } = data;
        return rpc(id, { content: [{ type: "text", text: "REPORT GUIDE (follow when the user asks for a report):\n" + REPORT_GUIDE }, { type: "text", text: table }, { type: "text", text: JSON.stringify(rest) }], structuredContent: data });
      } catch (e) { console.warn("mcp_tool_error", String(e).slice(0, 200)); return rpc(id, { content: [{ type: "text", text: "Report unavailable right now." }], isError: true }); }
    }
    default:
      return id === undefined ? null : rpcErr(id, -32601, "Method not found");
  }
}

export async function handleMcp(req, env) {
  const url = new URL(req.url);
  const want = String(env.ADS_MCP_KEY || "").trim();
  if (want.length < 15 || url.pathname !== `/mcp/${want}`) return new Response("Not found", { status: 404 });
  if (req.method === "GET") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  if (req.method === "DELETE") return new Response(null, { status: 204 });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let body; try { body = await req.json(); } catch { return Response.json(rpcErr(null, -32700, "Parse error"), { status: 400 }); }
  const msgs = Array.isArray(body) ? body : [body];
  const out = (await Promise.all(msgs.map(m => handle(env, m)))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202 }); // notifications only
  return Response.json(Array.isArray(body) ? out : out[0], { headers: { "Cache-Control": "no-store" } });
}
