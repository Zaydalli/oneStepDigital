// Meta Marketing API (read-only): daily campaign insights → D1, plus a small report page.
// Token: System User token with ads_read only (secret META_ADS_TOKEN). Accounts: META_AD_ACCOUNTS (comma-separated IDs).
// Idempotent: one row per (account_id, campaign_id, date); re-reading the same day updates that row instead of duplicating it.

const DAYS = 30;
const TZ_OFFSET_MS = 3 * 3600 * 1000; // Mogadishu (UTC+3) — "today" is still being counted by Meta

const TABLE = `CREATE TABLE IF NOT EXISTS ads_daily (
  account_id TEXT NOT NULL, campaign_id TEXT NOT NULL, date TEXT NOT NULL,
  campaign_name TEXT, currency TEXT, spend_cents INTEGER NOT NULL DEFAULT 0,
  impressions INTEGER NOT NULL DEFAULT 0, reach INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0,
  partial INTEGER NOT NULL DEFAULT 0, fetched_at INTEGER NOT NULL,
  PRIMARY KEY (account_id, campaign_id, date))`;
const RUNS = "CREATE TABLE IF NOT EXISTS ads_runs (id TEXT PRIMARY KEY, at INTEGER NOT NULL, account_id TEXT, rows INTEGER, ok INTEGER, error TEXT)";

/** Never echo access tokens (Meta repeats a bad token inside its error message). */
export const redact = s => String(s || "").replace(/EA[A-Za-z0-9]{20,}/g, "[token]").replace(/Bearer\s+\S+/gi, "Bearer [token]");
const ymd = ms => new Date(ms).toISOString().slice(0, 10);
export const localToday = (now = Date.now()) => ymd(now + TZ_OFFSET_MS);
export const accounts = env => String(env.META_AD_ACCOUNTS || "").split(",").map(s => s.trim().replace(/^act_/, "")).filter(s => /^\d{5,20}$/.test(s));
/** Money as integer cents, so totals never drift ("12.345" → 1235). */
export const toCents = v => Math.round((parseFloat(v) || 0) * 100);

/** Clean a pasted token: spaces/newlines, quotes, a "Bearer " prefix, or the same token pasted twice. */
export function cleanToken(t) {
  let x = String(t || "").replace(/^\s*bearer\s+/i, "").replace(/["'\s]/g, "");
  const h = x.length / 2;
  if (x.length % 2 === 0 && x.slice(0, h) === x.slice(h)) x = x.slice(0, h);
  return x;
}

async function graphAll(env, url) {
  const rows = [];
  for (let page = 0; url && page < 20; page++) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${cleanToken(env.META_ADS_TOKEN)}` }, signal: AbortSignal.timeout(20000) });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(redact(`graph ${r.status}: ${(body.error && body.error.message) || "error"}`).slice(0, 300));
    rows.push(...(body.data || []));
    url = body.paging && body.paging.next;
  }
  return rows;
}

/** Fetch the last 30 days (including today, marked partial) for one ad account and upsert into D1. */
export async function syncAccount(env, accountId, now = Date.now()) {
  const v = env.WA_GRAPH_VERSION || "v23.0";
  const until = localToday(now), since = ymd(Date.parse(until) - (DAYS - 1) * 86400000);
  const u = new URL(`https://graph.facebook.com/${v}/act_${accountId}/insights`);
  u.searchParams.set("level", "campaign");
  u.searchParams.set("time_increment", "1");
  u.searchParams.set("time_range", JSON.stringify({ since, until }));
  u.searchParams.set("fields", "campaign_id,campaign_name,spend,impressions,reach,clicks,account_currency,date_start");
  u.searchParams.set("limit", "500");
  const data = await graphAll(env, u.toString());
  const at = Date.now();
  const stmts = data.filter(d => d.campaign_id && d.date_start).map(d => env.DB.prepare(
    `INSERT INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(account_id,campaign_id,date) DO UPDATE SET campaign_name=excluded.campaign_name, currency=excluded.currency,
       spend_cents=excluded.spend_cents, impressions=excluded.impressions, reach=excluded.reach, clicks=excluded.clicks,
       partial=excluded.partial, fetched_at=excluded.fetched_at`
  ).bind(accountId, String(d.campaign_id), d.date_start, String(d.campaign_name || "").slice(0, 200), d.account_currency || "USD",
    toCents(d.spend), parseInt(d.impressions) || 0, parseInt(d.reach) || 0, parseInt(d.clicks) || 0, d.date_start === until ? 1 : 0, at));
  if (stmts.length) await env.DB.batch(stmts);
  return stmts.length;
}

/** Sync every configured account; failures are logged per account and never stop the others. */
export async function syncAds(env) {
  if (!env.META_ADS_TOKEN || !accounts(env).length) { console.warn("ads_not_configured"); return []; }
  await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(RUNS),
    env.DB.prepare("DELETE FROM ads_runs WHERE error LIKE '%EA%' AND error NOT LIKE '%[token]%'")]); // purge errors saved before redaction
  const results = [];
  for (const id of accounts(env)) {
    let rows = 0, error = null;
    try { rows = await syncAccount(env, id); } catch (e) { error = redact(e.message || e).slice(0, 300); console.warn("ads_sync_error", id, error); }
    await env.DB.prepare("INSERT INTO ads_runs VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), Date.now(), id, rows, error ? 0 : 1, error).run();
    results.push({ account: id, rows, error });
  }
  return results;
}

/** Totals per campaign for a date range (default: last 30 days). */
export async function adsReport(env, from, to) {
  await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(RUNS)]);
  to = /^\d{4}-\d{2}-\d{2}$/.test(to || "") ? to : localToday();
  from = /^\d{4}-\d{2}-\d{2}$/.test(from || "") ? from : ymd(Date.parse(to) - (DAYS - 1) * 86400000);
  const rows = (await env.DB.prepare(
    `SELECT account_id, campaign_id, MAX(campaign_name) AS campaign, MAX(currency) AS currency, SUM(spend_cents) AS spend_cents,
       SUM(impressions) AS impressions, SUM(reach) AS reach_sum, SUM(clicks) AS clicks, COUNT(*) AS days, MAX(partial) AS has_today, MAX(fetched_at) AS fetched_at
     FROM ads_daily WHERE date BETWEEN ? AND ? GROUP BY account_id, campaign_id ORDER BY spend_cents DESC`).bind(from, to).all()).results;
  const last = await env.DB.prepare("SELECT at, account_id, rows, ok, error FROM ads_runs ORDER BY at DESC LIMIT 5").all();
  return { from, to, campaigns: rows, total_spend_cents: rows.reduce((a, r) => a + (r.spend_cents || 0), 0), runs: last.results };
}

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = c => `$${((c || 0) / 100).toFixed(2)}`;

export function reportHtml(r) {
  r = { ...r, runs: r.runs.map(x => ({ ...x, error: x.error && redact(x.error) })) };
  const tr = r.campaigns.map(c => `<tr><td>${esc(c.campaign)}<div class=m>act_${esc(c.account_id)} · ${esc(c.campaign_id)}</div></td><td>${money(c.spend_cents)}</td><td>${(c.impressions || 0).toLocaleString("en")}</td><td>${(c.clicks || 0).toLocaleString("en")}</td><td>${c.days}${c.has_today ? " *" : ""}</td></tr>`).join("") || `<tr><td colspan=5>Xog ma jirto muddadan.</td></tr>`;
  const runs = r.runs.map(x => `<li>${new Date(x.at + TZ_OFFSET_MS).toISOString().slice(0, 16).replace("T", " ")} · act_${esc(x.account_id)} · ${x.ok ? `✅ ${x.rows} saf` : `❌ ${esc(x.error)}`}</li>`).join("");
  return `<!doctype html><html lang=so><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>OneStep · Xayeysiiska Meta</title>
<style>body{font:15px system-ui;margin:24px auto;max-width:900px;padding:0 16px;color:#0f172a}h1{font-size:22px}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}th{background:#f1f5f9}.m{font-size:12px;color:#64748b}.t{font-size:28px;font-weight:700;color:#1d4ed8}form{margin:12px 0}input,button{font:inherit;padding:4px 8px}</style>
<h1>Xayeysiiska Meta — warbixin</h1><p class=m>${esc(r.from)} → ${esc(r.to)} · akhris keliya (ads_read) · * = maanta weli waa la xisaabinayaa</p>
<div class=t>${money(r.total_spend_cents)}</div><p class=m>Wadarta kharashka muddadan</p>
<form><input type=hidden name=key value=""><label>Laga bilaabo <input type=date name=from value="${esc(r.from)}"></label> <label>ilaa <input type=date name=to value="${esc(r.to)}"></label> <button>Muuji</button></form>
<table><tr><th>Campaign</th><th>Kharash</th><th>Impressions</th><th>Clicks</th><th>Maalmo</th></tr>${tr}</table>
<h2 style="font-size:16px">Akhrisyadii u dambeeyay</h2><ul class=m>${runs || "<li>Weli lama akhrin.</li>"}</ul>
<script>const k=new URLSearchParams(location.search).get("key");document.querySelector("[name=key]").value=k||"";</script></html>`;
}

/** /ads routes. Protected by ADS_REPORT_KEY (?key=…) so the report opens in a browser. */
export async function handleAds(req, env) {
  const url = new URL(req.url);
  const key = url.searchParams.get("key") || "";
  const want = String(env.ADS_REPORT_KEY || "").trim();
  if (!want) return new Response("Unauthorized: ADS_REPORT_KEY lama helin (Cloudflare → Variables and Secrets, kadib Deploy)", { status: 401 });
  if (want.length < 16) return new Response("Unauthorized: ADS_REPORT_KEY waa inuu ahaadaa 16+ xaraf", { status: 401 });
  if (key.trim() !== want) return new Response("Unauthorized: password-ku ma saxna", { status: 401 });
  if (url.pathname === "/ads/sync") {
    const results = await syncAds(env);
    return Response.json({ results }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/ads/report") {
    const r = await adsReport(env, url.searchParams.get("from"), url.searchParams.get("to"));
    r.runs = r.runs.map(x => ({ ...x, error: x.error && redact(x.error) }));
    if (url.searchParams.get("format") === "json") return Response.json(r, { headers: { "Cache-Control": "no-store" } });
    return new Response(reportHtml(r), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
  }
  return new Response("Not found", { status: 404 });
}
