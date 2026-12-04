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
const ACCTS = "CREATE TABLE IF NOT EXISTS ads_accounts (account_id TEXT PRIMARY KEY, name TEXT, currency TEXT, updated_at INTEGER)";
const RUNS = "CREATE TABLE IF NOT EXISTS ads_runs (id TEXT PRIMARY KEY, at INTEGER NOT NULL, account_id TEXT, rows INTEGER, ok INTEGER, error TEXT)";

/** Never echo access tokens (Meta repeats a bad token inside its error message). */
export const redact = s => String(s || "").replace(/EA[A-Za-z0-9]{20,}/g, "[token]").replace(/\d{6,}:[A-Za-z0-9_-]{30,}/g, "[token]").replace(/Bearer\s+\S+/gi, "Bearer [token]");
// What counts as a "result" depends on the campaign objective (like Ads Manager's Results column).
const RESULT_LABEL = { messages: "Wadahadal (messages)", purchases: "Iib", leads: "Leads", page_likes: "Page likes", engagement: "Engagement",
  landing_page_views: "Booqasho bogga", link_clicks: "Link clicks", reach: "Reach", app_installs: "App installs", video_views: "Video views" };
const ACTION = {
  messages: ["onsite_conversion.messaging_conversation_started_7d"],
  purchases: ["offsite_conversion.fb_pixel_purchase", "purchase", "onsite_web_purchase", "onsite_conversion.purchase", "omni_purchase"],
  leads: ["lead", "onsite_conversion.lead_grouped", "offsite_conversion.fb_pixel_lead"],
  page_likes: ["like"], engagement: ["post_engagement", "page_engagement"], landing_page_views: ["landing_page_view"],
  link_clicks: ["link_click"], app_installs: ["mobile_app_install", "app_install"], video_views: ["video_view"] };
export function pickResult(objective, actions, linkClicks, reach) {
  const a = {}; for (const x of actions || []) a[x.action_type] = (a[x.action_type] || 0) + (parseInt(x.value) || 0);
  const get = t => { for (const k of ACTION[t]) if (a[k]) return a[k]; return 0; };
  const o = String(objective || "").toUpperCase();
  const order = /SALES|CONVERSIONS|PRODUCT_CATALOG/.test(o) ? ["purchases", "messages", "leads", "link_clicks"]
    : /LEAD/.test(o) ? ["leads", "messages", "link_clicks"]
    : /MESSAGES/.test(o) ? ["messages", "link_clicks"]
    : /^PAGE_LIKES$/.test(o) ? ["page_likes", "engagement"]
    : /ENGAGEMENT|PAGE_LIKES|POST_ENGAGEMENT/.test(o) ? ["messages", "page_likes", "engagement"]
    : /TRAFFIC|LINK_CLICKS/.test(o) ? ["landing_page_views", "link_clicks"]
    : /APP/.test(o) ? ["app_installs", "link_clicks"]
    : /VIDEO/.test(o) ? ["video_views", "engagement"]
    : /AWARENESS|REACH|BRAND/.test(o) ? ["reach"] : ["messages", "purchases", "leads", "link_clicks"];
  for (const t of order) { const n = countResult(t, actions, linkClicks, reach); if (n) return { type: t, n }; }
  return { type: order[0], n: 0 };
}
// Ad set optimization goal → result type: the same thing Ads Manager's "Results" column counts.
const GOAL = { CONVERSATIONS: "messages", REPLIES: "messages", MESSAGING_PURCHASE_CONVERSION: "messages", MESSAGING_APPOINTMENT_CONVERSION: "messages",
  PAGE_LIKES: "page_likes", POST_ENGAGEMENT: "engagement", LINK_CLICKS: "link_clicks", LANDING_PAGE_VIEWS: "landing_page_views",
  LEAD_GENERATION: "leads", QUALITY_LEAD: "leads", OFFSITE_CONVERSIONS: "purchases", VALUE: "purchases", REACH: "reach",
  THRUPLAY: "video_views", APP_INSTALLS: "app_installs" };
export const goalType = g => GOAL[String(g || "").toUpperCase()] || null;
/** How many results of one type a row has (same rules as pickResult). */
export function countResult(type, actions, linkClicks, reach) {
  if (type === "reach") return parseInt(reach) || 0;
  const a = {}; for (const x of actions || []) a[x.action_type] = (a[x.action_type] || 0) + (parseInt(x.value) || 0);
  let n = 0; for (const k of ACTION[type] || []) if (a[k]) { n = a[k]; break; }
  return type === "link_clicks" ? (n || parseInt(linkClicks) || 0) : n;
}
export const resultLabel = t => RESULT_LABEL[t] || t || "Natiijo";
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
export async function syncAccount(env, accountId, now = Date.now(), days = DAYS) {
  const v = env.WA_GRAPH_VERSION || "v23.0";
  const until = localToday(now), since = ymd(Date.parse(until) - (Math.min(Math.max(days, 1), 400) - 1) * 86400000);
  const u = new URL(`https://graph.facebook.com/${v}/act_${accountId}/insights`);
  u.searchParams.set("level", "campaign");
  u.searchParams.set("time_increment", "1");
  u.searchParams.set("time_range", JSON.stringify({ since, until }));
  u.searchParams.set("fields", "campaign_id,campaign_name,objective,spend,impressions,reach,clicks,inline_link_clicks,actions,account_currency,date_start");
  u.searchParams.set("limit", "500");
  // Account name (shown as a section heading in every report). Best-effort.
  try {
    const a = await fetch(`https://graph.facebook.com/${v}/act_${accountId}?fields=name,currency`, { headers: { Authorization: `Bearer ${cleanToken(env.META_ADS_TOKEN)}` }, signal: AbortSignal.timeout(15000) });
    if (a.ok) { const j = await a.json(); await env.DB.prepare("INSERT INTO ads_accounts VALUES (?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET name=excluded.name, currency=excluded.currency, updated_at=excluded.updated_at").bind(accountId, String(j.name || "").slice(0, 120), j.currency || "USD", Date.now()).run(); }
  } catch {}
  const data = await graphAll(env, u.toString());
  const at = Date.now();
  const rowsIn = data.filter(d => d.campaign_id && d.date_start);
  // One result type per campaign, chosen from all fetched days together. Picking per day mixed types
  // (e.g. 1 message on one day, 3,000 post engagements the next) and summed them under one label.
  const typeOf = {};
  for (const d of rowsIn) { const t = typeOf[d.campaign_id] ||= { objective: d.objective, actions: [], link: 0, reach: 0 };
    t.actions.push(...(d.actions || [])); t.link += parseInt(d.inline_link_clicks) || 0; t.reach += parseInt(d.reach) || 0; }
  // Best source: each campaign's ad set optimization goal (most common one). Fallback: guess from the objective.
  const goals = {};
  try {
    const sets = await graphAll(env, `https://graph.facebook.com/${v}/act_${accountId}/adsets?fields=campaign_id,optimization_goal&limit=500`);
    for (const a of sets) { const t = goalType(a.optimization_goal); if (t && a.campaign_id) (goals[a.campaign_id] ||= {})[t] = (goals[a.campaign_id][t] || 0) + 1; }
  } catch (e) { console.warn("ads_adsets_error", accountId, redact(e.message || e).slice(0, 200)); }
  for (const id in typeOf) {
    const g = goals[id] && Object.entries(goals[id]).sort((a, b) => b[1] - a[1])[0][0];
    const t = typeOf[id]; typeOf[id] = g || pickResult(t.objective, t.actions, t.link, t.reach).type;
  }
  const stmts = rowsIn.map(d => {
    const type = typeOf[d.campaign_id], r = { type, n: countResult(type, d.actions, d.inline_link_clicks, d.reach) };
    const keep = {}; for (const x of d.actions || []) if (Object.values(ACTION).flat().includes(x.action_type)) keep[x.action_type] = parseInt(x.value) || 0;
    return env.DB.prepare(
    `INSERT INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at,objective,link_clicks,result_type,results,actions)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(account_id,campaign_id,date) DO UPDATE SET campaign_name=excluded.campaign_name, currency=excluded.currency,
       spend_cents=excluded.spend_cents, impressions=excluded.impressions, reach=excluded.reach, clicks=excluded.clicks,
       partial=excluded.partial, fetched_at=excluded.fetched_at, objective=excluded.objective, link_clicks=excluded.link_clicks,
       result_type=excluded.result_type, results=excluded.results, actions=excluded.actions`
  ).bind(accountId, String(d.campaign_id), d.date_start, String(d.campaign_name || "").slice(0, 200), d.account_currency || "USD",
    toCents(d.spend), parseInt(d.impressions) || 0, parseInt(d.reach) || 0, parseInt(d.clicks) || 0, d.date_start === until ? 1 : 0, at,
    String(d.objective || ""), parseInt(d.inline_link_clicks) || 0, r.type, r.n, JSON.stringify(keep)); });
  if (stmts.length) await env.DB.batch(stmts);
  return stmts.length;
}

/** Sync every configured account; failures are logged per account and never stop the others. */
let migrated = false;
async function migrate(env) {
  if (migrated) return;
  await env.DB.prepare(TABLE).run();
  for (const col of ["objective TEXT", "link_clicks INTEGER NOT NULL DEFAULT 0", "result_type TEXT", "results INTEGER NOT NULL DEFAULT 0", "actions TEXT"])
    { try { await env.DB.prepare(`ALTER TABLE ads_daily ADD COLUMN ${col}`).run(); } catch {} }
  migrated = true;
}

export async function syncAds(env, days = DAYS) {
  if (!env.META_ADS_TOKEN || !accounts(env).length) { console.warn("ads_not_configured"); return []; }
  await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(RUNS), env.DB.prepare(ACCTS),
    env.DB.prepare("DELETE FROM ads_runs WHERE error LIKE '%EA%' AND error NOT LIKE '%[token]%'")]); // purge errors saved before redaction
  await migrate(env);
  const results = [];
  for (const id of accounts(env)) {
    let rows = 0, error = null;
    try { rows = await syncAccount(env, id, Date.now(), days); } catch (e) { error = redact(e.message || e).slice(0, 300); console.warn("ads_sync_error", id, error); }
    await env.DB.prepare("INSERT INTO ads_runs VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), Date.now(), id, rows, error ? 0 : 1, error).run();
    results.push({ account: id, rows, error });
  }
  return results;
}

export const QUICK_SYNC_GAP_MS = 5 * 60 * 1000;
/** Today + yesterday only (light; used hourly and by the dashboard button). At most once per 5 minutes. */
export async function quickSync(env, now = Date.now()) {
  await env.DB.prepare(RUNS).run();
  const last = (await env.DB.prepare("SELECT MAX(at) AS at FROM ads_runs WHERE ok = 1").first())?.at || 0;
  if (now - last < QUICK_SYNC_GAP_MS) return { synced: false, wait_seconds: Math.ceil((QUICK_SYNC_GAP_MS - (now - last)) / 1000), last_sync: new Date(last).toISOString() };
  const results = await syncAds(env, 2);
  return { synced: true, results, last_sync: new Date(Date.now()).toISOString() };
}

/** Totals per campaign for a date range (default: last 30 days). */
export async function adsReport(env, from, to, account = "", campaign = "") {
  await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(RUNS), env.DB.prepare(ACCTS)]);
  await migrate(env);
  to = /^\d{4}-\d{2}-\d{2}$/.test(to || "") ? to : localToday();
  from = /^\d{4}-\d{2}-\d{2}$/.test(from || "") ? from : ymd(Date.parse(to) - (DAYS - 1) * 86400000);
  account = String(account || "").replace(/^act_/, "");
  if (!/^\d{5,20}$/.test(account)) account = "";
  campaign = String(campaign || "").trim().slice(0, 80);
  let f = "", b = [from, to];
  if (account) { f += " AND d.account_id = ?"; b.push(account); }
  if (campaign) { f += " AND (LOWER(d.campaign_name) LIKE ? OR d.campaign_id = ?)"; b.push(`%${campaign.toLowerCase()}%`, campaign); }
  const rows = (await env.DB.prepare(
    `SELECT d.account_id, MAX(a.name) AS account_name, d.campaign_id, MAX(d.campaign_name) AS campaign, MAX(d.currency) AS currency, SUM(d.spend_cents) AS spend_cents,
       SUM(d.impressions) AS impressions, SUM(d.reach) AS reach_sum, SUM(d.clicks) AS clicks, SUM(d.link_clicks) AS link_clicks,
       SUM(d.results) AS results, MAX(d.result_type) AS result_type, MAX(d.objective) AS objective, COUNT(*) AS days, MAX(d.partial) AS has_today, MAX(d.fetched_at) AS fetched_at
     FROM ads_daily d LEFT JOIN ads_accounts a ON a.account_id = d.account_id
     WHERE d.date BETWEEN ? AND ?${f} GROUP BY d.account_id, d.campaign_id ORDER BY spend_cents DESC`).bind(...b).all()).results;
  const last = await env.DB.prepare("SELECT at, account_id, rows, ok, error FROM ads_runs ORDER BY at DESC LIMIT 5").all();
  const daily = (await env.DB.prepare(`SELECT date, SUM(spend_cents) AS spend_cents, SUM(impressions) AS impressions, SUM(clicks) AS clicks, SUM(results) AS results, MAX(partial) AS partial
     FROM ads_daily d WHERE date BETWEEN ? AND ?${f} GROUP BY date ORDER BY date`).bind(...b).all()).results;
  const known = (await env.DB.prepare("SELECT account_id, name FROM ads_accounts").all()).results;
  const names = Object.fromEntries(known.map(a => [a.account_id, a.name]));
  const all = (await env.DB.prepare("SELECT account_id, SUM(spend_cents) s FROM ads_daily WHERE date BETWEEN ? AND ? GROUP BY account_id").bind(from, to).all()).results;
  const accts = [...new Set([...accounts(env), ...known.map(a => a.account_id), ...all.map(a => a.account_id)])].map(id => ({ id, name: names[id] || `act_${id}`,
    spend_cents: (all.find(a => a.account_id === id) || {}).s || 0 }));
  return { from, to, account, campaign, accounts: accts, campaigns: rows.map(r => ({ ...r, account_name: r.account_name || `act_${r.account_id}` })), daily,
    total_spend_cents: rows.reduce((a, r) => a + (r.spend_cents || 0), 0), runs: last.results };
}

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = c => `$${((c || 0) / 100).toFixed(2)}`;

/** How a professional client report should look (used by the ChatGPT prompt and the Claude tool). */
export const REPORT_GUIDE = `Qor warbixin xayeysiis oo professional ah, Soomaali, oo loogu talagalay macmiilka (ama maamulka OneStep). Isticmaal xogta oo keliya — ha samayn tiro aan xogta ku jirin; haddii wax maqan yihiin, sheeg.
Qaabka:
1. Cinwaan: "Warbixinta Xayeysiiska — <macmiil/campaign> — <muddada>" iyo "Waxaa diyaariyay: OneStep Digital".
2. Soo koobid (3–4 jumlo): maxaa la bixiyay, maxaa la helay, gunaanadka.
3. Shax KPI: Kharash · Natiijooyin (nooca) · Kharashka natiijo kasta · Impressions · Clicks · CTR · CPC · CPM.
4. Campaign kasta: ujeeddada, natiijooyinka, kharashka natiijo kasta, CTR — kan ugu fiican iyo kan ugu liita iyo sababta.
5. Isbeddelka maalinlaha ah: maalmaha ugu fiican/ugu liita, joogsiyada (maalmo aan xayeysiis socon).
6. Waxa shaqeeyay / waxa aan shaqeyn.
7. 3–5 talo oo la qaadi karo bisha xigta (miisaaniyad, creative, targeting, waqti).
8. Ogeysiis: "Tirooyinka waxaa laga soo qaaday Meta Ads Manager (akhris keliya). Maalinta ugu dambeysa (*) weli waa la xisaabinayaa. Reach-ka maalmaha la isku daray ma aha reach dhab ah."
Qaab nadiif ah: cinwaanno, shax, dhibco gaagaaban.`;

/** Text to paste into ChatGPT (works on any plan): instructions + the data. */
export function chatgptPrompt(r) {
  const usd = c => ((c || 0) / 100).toFixed(2);
  const ctr = (cl, im) => im ? (cl / im * 100).toFixed(2) : "-";
  const cpr = (sp, n) => n ? "$" + (sp / 100 / n).toFixed(2) : "-";
  return [
    "Waxaad tahay khabiir xayeysiiska Meta ee OneStep Digital (Muqdisho). Xogta hoose waa xayeysiiska Meta (Facebook/Instagram) ee muddada " + r.from + " ilaa " + r.to + (r.campaign ? " — campaign: " + r.campaign : "") + ", USD.",
    REPORT_GUIDE,
    "", "CAMPAIGNS (campaign | account | ujeeddo | spend $ | natiijo | nooca natiijada | kharash/natiijo | impressions | clicks | link clicks | CTR % | maalmo)",
    ...r.campaigns.map(c => [c.campaign, (c.account_name || "act_" + c.account_id), c.objective || "-", usd(c.spend_cents), c.results || 0, resultLabel(c.result_type), cpr(c.spend_cents, c.results), c.impressions || 0, c.clicks || 0, c.link_clicks || 0, ctr(c.clicks, c.impressions), c.days].join(" | ")),
    "", "MAALIN KASTA (taariikh | spend $ | impressions | clicks | natiijo)",
    ...(r.daily || []).map(d => [d.date + (d.partial ? "*" : ""), usd(d.spend_cents), d.impressions || 0, d.clicks || 0, d.results || 0].join(" | ")),
    "", "WADARTA: $" + usd(r.total_spend_cents),
  ].join("\n");
}

export function reportHtml(r) {
  r = { ...r, runs: r.runs.map(x => ({ ...x, error: x.error && redact(x.error) })) };
  const sum = k => r.campaigns.reduce((a, c) => a + (c[k] || 0), 0);
  const n = v => (v || 0).toLocaleString("en");
  const ctr = (cl, im) => im ? `${(cl / im * 100).toFixed(1)}%` : "–";
  const groups = [...new Set(r.campaigns.map(c => c.account_id))];
  const card = c => `<article class=c>
    <div class=h><b>${esc(c.campaign)}</b><span class=s>${money(c.spend_cents)}</span></div>
    <div class=g><div><i>🎯 ${esc(resultLabel(c.result_type))}</i>${n(c.results)}</div><div><i>Kharash/natiijo</i>${c.results ? money(Math.round(c.spend_cents / c.results)) : "–"}</div><div><i>Impressions</i>${n(c.impressions)}</div><div><i>Clicks · CTR</i>${n(c.clicks)} · ${ctr(c.clicks, c.impressions)}</div></div>
    <div class=m>act_${esc(c.account_id)} · ${esc(c.campaign_id)}</div></article>`;
  const cards = groups.map(id => { const cs = r.campaigns.filter(c => c.account_id === id);
    return `<h2 class=ac>🏢 ${esc(cs[0].account_name)} <span>${money(cs.reduce((a, c) => a + (c.spend_cents || 0), 0))}</span></h2>${cs.map(card).join("")}`; }).join("") || `<p class=m>Xog ma jirto muddadan.</p>`;
  const qs = a => `?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}${a ? `&account=${a}` : ""}${r.campaign ? `&campaign=${encodeURIComponent(r.campaign)}` : ""}`;
  const tabs = (r.accounts || []).length > 1 ? `<nav class=tabs><a data-q="${qs("")}" class="${r.account ? "" : "on"}">Dhammaan</a>${r.accounts.map(a => `<a data-q="${qs(a.id)}" class="${r.account === a.id ? "on" : ""}">${esc(a.name)}</a>`).join("")}</nav>` : "";
  const runs = r.runs.map(x => `<li>${new Date(x.at + TZ_OFFSET_MS).toISOString().slice(5, 16).replace("T", " ")} · ${x.ok ? `✅ ${x.rows} saf` : `❌ ${esc(x.error)}`}</li>`).join("");
  return `<!doctype html><html lang=so><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=color-scheme content="light dark"><title>OneStep · Xayeysiiska Meta</title>
<style>
:root{--bg:#f8fafc;--card:#fff;--line:#e2e8f0;--mut:#64748b;--txt:#0f172a;--acc:#1d4ed8;--on:#fff}
@media(prefers-color-scheme:dark){:root{--bg:#020617;--card:#0f172a;--line:#1e293b;--mut:#94a3b8;--txt:#f1f5f9;--acc:#60a5fa;--on:#020617}}
*{box-sizing:border-box}body{font:15px/1.4 system-ui,-apple-system,sans-serif;margin:0;background:var(--bg);color:var(--txt)}
main{max-width:720px;margin:0 auto;padding:16px}h1{font-size:20px;margin:4px 0}.m{font-size:12px;color:var(--mut)}
.k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.k div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px}
.k b{display:block;font-size:20px}.k .big b{color:var(--acc)}.k i,.g i{display:block;font-style:normal;font-size:11px;color:var(--mut)}
form{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:end;margin:8px 0 14px}form label{font-size:12px;color:var(--mut)}
input,button{font:inherit;width:100%;padding:8px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--txt)}button{background:var(--acc);color:var(--on);border:0;font-weight:600}
.c{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:10px}.h{display:flex;justify-content:space-between;gap:8px}.s{font-weight:700;color:var(--acc);white-space:nowrap}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 4px;font-size:14px}ul{padding-left:18px}.ac{font-size:16px;margin:18px 0 8px;display:flex;justify-content:space-between}.ac span{color:var(--acc)}.tabs{display:flex;gap:6px;overflow-x:auto;margin:4px 0 10px}.tabs a{padding:6px 12px;border:1px solid var(--line);border-radius:999px;white-space:nowrap;cursor:pointer;color:var(--txt);text-decoration:none;font-size:13px}.tabs a.on{background:var(--acc);color:var(--on);border-color:var(--acc)}.gpt{margin:0 0 4px;background:#10a37f;color:#fff}textarea{font:12px monospace;background:var(--card);color:var(--txt)}
@media(max-width:420px){.k b{font-size:17px}form{grid-template-columns:1fr 1fr}form button{grid-column:span 2}.g{grid-template-columns:repeat(2,1fr)}}
</style><main>
<h1>📊 Xayeysiiska Meta${r.campaign ? ` · ${esc(r.campaign)}` : ""}</h1><p class=m>${esc(r.from)} → ${esc(r.to)} · akhris keliya · * maanta weli waa la xisaabinayaa</p>
<div class=k><div class=big><i>Kharash</i><b>${money(r.total_spend_cents)}</b></div><div><i>Impressions</i><b>${n(sum("impressions"))}</b></div><div><i>Clicks</i><b>${n(sum("clicks"))}</b></div></div>
${tabs}<form><input type=hidden name=key value=""><input type=hidden name=account value="${esc(r.account || "")}"><input type=hidden name=campaign value="${esc(r.campaign || "")}"><label>Laga bilaabo<input type=date name=from value="${esc(r.from)}"></label><label>ilaa<input type=date name=to value="${esc(r.to)}"></label><button>Muuji</button></form>
<button type=button id=gpt class=gpt>📋 Koobi u samee ChatGPT</button><p class=m id=gptmsg>Guji, kadib ChatGPT-ga paste garee (Ctrl+V) oo Enter riix.</p>
${cards}
<textarea id=gpttext hidden>${esc(chatgptPrompt(r))}</textarea>
<details><summary class=m>Akhrisyadii u dambeeyay</summary><ul class=m>${runs || "<li>Weli lama akhrin.</li>"}</ul></details>
</main><script>const K=new URLSearchParams(location.search).get("key")||"";document.querySelector("[name=key]").value=K;
document.querySelectorAll(".tabs a").forEach(a=>a.href=a.dataset.q+"&key="+encodeURIComponent(K));
document.getElementById("gpt").onclick=async()=>{const t=document.getElementById("gpttext").value,m=document.getElementById("gptmsg");
try{await navigator.clipboard.writeText(t);m.textContent="✅ Waa la koobiyeeyay. ChatGPT fur → paste → Enter.";}
catch{const a=document.getElementById("gpttext");a.hidden=false;a.style.width="100%";a.rows=8;a.select();m.textContent="Qoraalka hoose dooro oo koobiyee (Copy).";}
setTimeout(()=>window.open("https://chatgpt.com/","_blank"),400);};</script></html>`;
}

// ---------------------------------------------------------------------------
// Daily Trello report card (06:00 after the sync): yesterday + last 7 days + warnings. One card per day.

const SENT = "CREATE TABLE IF NOT EXISTS ads_sent (day TEXT NOT NULL, channel TEXT NOT NULL, ref TEXT, at INTEGER, PRIMARY KEY (day, channel))";

/** Yesterday + last 7 days, as data for the report channels. */
async function dailyData(env, now) {
  await env.DB.batch([env.DB.prepare(TABLE), env.DB.prepare(SENT)]);
  const today = localToday(now), yday = ymd(Date.parse(today) - 86400000), week = ymd(Date.parse(today) - 7 * 86400000);
  await env.DB.prepare(ACCTS).run();
  await migrate(env);
  const q = (from, to) => env.DB.prepare(`SELECT d.account_id, COALESCE(MAX(a.name), 'act_' || d.account_id) AS account_name, MAX(d.campaign_name) AS campaign,
       SUM(d.spend_cents) AS spend_cents, SUM(d.impressions) AS impressions, SUM(d.clicks) AS clicks, SUM(d.results) AS results, MAX(d.result_type) AS result_type
     FROM ads_daily d LEFT JOIN ads_accounts a ON a.account_id = d.account_id
     WHERE d.date BETWEEN ? AND ? GROUP BY d.account_id, d.campaign_id HAVING SUM(d.spend_cents) > 0 ORDER BY SUM(d.spend_cents) DESC`).bind(from, to).all();
  const y = (await q(yday, yday)).results, w = (await q(week, yday)).results, mo = (await q(yday.slice(0, 8) + "01", yday)).results;
  const tot = (rows, k) => rows.reduce((a, c) => a + (c[k] || 0), 0);
  return { yday, y, w, ySpend: tot(y, "spend_cents"), yImp: tot(y, "impressions"), yClk: tot(y, "clicks"), wSpend: tot(w, "spend_cents"), wClk: tot(w, "clicks"),
    wImp: tot(w, "impressions"), mSpend: tot(mo, "spend_cents"), mClk: tot(mo, "clicks"), mImp: tot(mo, "impressions"),
    warn: y.filter(c => c.spend_cents >= 200 && !c.clicks), byAccount: byAccount(y, w, mo) };
}
/** Per ad account: yesterday's campaigns + yesterday/7-day/month subtotals, biggest spender first. */
function byAccount(y, w, mo) {
  const all = [...y, ...w, ...mo], ids = [...new Set(all.map(c => c.account_id))];
  const sum = (rows, id, k) => rows.filter(c => c.account_id === id).reduce((a, c) => a + (c[k] || 0), 0);
  return ids.map(id => ({ id, name: (all.find(c => c.account_id === id) || {}).account_name || `act_${id}`,
    y: y.filter(c => c.account_id === id), ySpend: sum(y, id, "spend_cents"), yClk: sum(y, id, "clicks"), yImp: sum(y, id, "impressions"),
    wSpend: sum(w, id, "spend_cents"), wClk: sum(w, id, "clicks"), mSpend: sum(mo, id, "spend_cents") }))
    .sort((a, b) => b.ySpend - a.ySpend || b.wSpend - a.wSpend);
}
const n = v => (v || 0).toLocaleString("en");

/** Same report as text; bold markers differ per channel (Trello markdown vs Telegram HTML). */
function reportText(d, b) {
  return [`${b("Shalay (" + d.yday + ")")}: ${money(d.ySpend)} · ${n(d.yImp)} impressions · ${n(d.yClk)} clicks`,
    `${b("7-dii maalmood")}: ${money(d.wSpend)} · ${n(d.wClk)} clicks`, "",
    d.y.length ? b("Campaign kasta (shalay):") : "Shalay xayeysiis lacag ku baxday ma jirin.",
    ...d.y.map(c => `- ${b(c.campaign)} — ${money(c.spend_cents)} · ${n(c.impressions)} impressions · ${n(c.clicks)} clicks`),
    ...(d.warn.length ? ["", b("Fiiro gaar ah:"), ...d.warn.map(c => `- ⚠️ ${b(c.campaign)}: ${money(c.spend_cents)} ayuu ku bixiyay, 0 clicks`)] : [])].join("\n");
}

async function once(env, day, channel, send) {
  if (await env.DB.prepare("SELECT 1 FROM ads_sent WHERE day=? AND channel=?").bind(day, channel).first()) return null;
  const ref = await send();
  if (ref) await env.DB.prepare("INSERT OR IGNORE INTO ads_sent VALUES (?,?,?,?)").bind(day, channel, String(ref), Date.now()).run();
  return ref;
}

/** Trello card: readable for people, plus a plain data block that ChatGPT/Claude can read from the card. */
export function trelloReport(d) {
  const dt = new Date(d.yday + "T12:00:00Z");
  const day = `${DAYS_SO[dt.getUTCDay()]}, ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  const L = [`## 📊 Warbixinta Xayeysiiska — ${day}`, "",
    d.y.length ? `**💰 Shalay:** ${money(d.ySpend)}  ·  👁 ${n(d.yImp)}  ·  👆 ${n(d.yClk)} clicks  ·  CTR ${pct(d.yClk, d.yImp)}` : "😴 **Shalay xayeysiis lacag ku baxday ma jirin.**",
    `**📈 7 maalmood:** ${money(d.wSpend)}  ·  ${n(d.wClk)} clicks`,
    `**📅 ${MONTHS[dt.getUTCMonth()]} ilaa hadda:** ${money(d.mSpend)}  ·  ${n(d.mClk)} clicks`];
  const row = (c, i) => `${i + 1}. **${c.campaign}** — ${money(c.spend_cents)}  ·  🎯 ${n(c.results)} ${resultLabel(c.result_type)}${c.results ? ` (${money(Math.round(c.spend_cents / c.results))} midkiiba)` : ""}  ·  👆 ${n(c.clicks)}  ·  CTR ${pct(c.clicks, c.impressions)}`;
  const accts = (d.byAccount || []).filter(a => a.wSpend || a.ySpend);
  if (accts.length > 1) for (const a of accts) L.push("", `### 🏢 ${a.name}`, `**Shalay:** ${money(a.ySpend)} · ${n(a.yClk)} clicks  ·  **7 maalmood:** ${money(a.wSpend)}  ·  **Bishan:** ${money(a.mSpend)}`, ...(a.y.length ? a.y.map(row) : ["😴 Shalay ma socon"]));
  else if (d.y.length) L.push("", "### 🏆 Campaign-yada (shalay)", ...d.y.map(row));
  if (d.warn.length) L.push("", "### ⚠️ Fiiro gaar ah", ...d.warn.map(c => `- **${c.campaign}**: ${money(c.spend_cents)} ayuu ku bixiyay, 0 clicks`));
  L.push("", "---", "### 🤖 Xogta (AI / falanqayn)", "```",
    `report=meta_ads date=${d.yday} currency=USD source=Meta Marketing API (ads_read)`,
    "ad_account | campaign | spend | results | result_type | impressions | clicks | ctr_percent",
    ...d.y.map(c => `${c.account_name || c.account_id} | ${c.campaign} | ${(c.spend_cents / 100).toFixed(2)} | ${c.results || 0} | ${c.result_type || "-"} | ${c.impressions || 0} | ${c.clicks || 0} | ${c.impressions ? (c.clicks / c.impressions * 100).toFixed(2) : "-"}`),
    ...(d.byAccount || []).map(a => `${a.name} | account_total_yesterday | ${(a.ySpend / 100).toFixed(2)} | ${a.yImp} | ${a.yClk}`),
    `yesterday_total | ${(d.ySpend / 100).toFixed(2)} | ${d.yImp} | ${d.yClk}`,
    `last_7_days_total | ${(d.wSpend / 100).toFixed(2)} | ${d.wImp || 0} | ${d.wClk}`,
    `month_to_date_total | ${(d.mSpend / 100).toFixed(2)} | ${d.mImp || 0} | ${d.mClk}`, "```", "_OneStep bot · akhris keliya_");
  return { name: `📊 Xayeysiis · ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]} · ${money(d.ySpend)} · ${n(d.yClk)} clicks${d.warn.length ? " ⚠️" : ""}`,
    desc: L.join("\n"), color: d.warn.length ? "red" : d.y.length ? "green" : "sky" };
}

async function toTrello(env, d) {
  const t = trelloReport(d);
  const auth = u => { u.searchParams.set("key", env.TRELLO_KEY); u.searchParams.set("token", env.TRELLO_TOKEN); return u; };
  const r = await fetch(auth(new URL("https://api.trello.com/1/cards")), { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ idList: env.TRELLO_REPORT_LIST_ID, name: t.name, desc: t.desc.slice(0, 15000), pos: "top" }) });
  if (!r.ok) { console.warn("ads_report_trello_error", r.status); return null; }
  const id = (await r.json().catch(() => ({}))).id || null;
  // Colour strip: green = normal, red = warnings, blue = no spend. Cosmetic; failures ignored.
  if (id) await fetch(auth(new URL(`https://api.trello.com/1/cards/${id}`)), { method: "PUT", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ cover: { color: t.color, size: "normal" } }) }).catch(() => {});
  return id;
}

const tgEsc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
export const telegramChats = env => String(env.TELEGRAM_CHAT_ID || "").split(",").map(s => s.trim()).filter(s => /^-?\d{3,20}$/.test(s));

async function tgSend(env, chat, text) {
  const r = await fetch(`https://api.telegram.org/bot${String(env.TELEGRAM_BOT_TOKEN).trim()}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ chat_id: chat, text: text.slice(0, 4000), parse_mode: "HTML", disable_web_page_preview: true }) });
  if (!r.ok) console.warn("ads_report_telegram_error", r.status, redact((await r.text()).slice(0, 200)));
  return r.ok;
}

const DAYS_SO = ["Axad", "Isniin", "Talaado", "Arbaco", "Khamiis", "Jimce", "Sabti"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pct = (cl, im) => im ? `${(cl / im * 100).toFixed(1)}%` : "–";
const medal = i => ["🥇", "🥈", "🥉"][i] || `${i + 1}.`;

/** Telegram message: short, scannable on a phone. */
function tgCampaigns(d) {
  const line = (c, i) => [`${medal(i)} ${tgEsc(c.campaign)} — <b>${money(c.spend_cents)}</b>`, `      🎯 ${n(c.results)} ${tgEsc(resultLabel(c.result_type))}${c.results ? ` (${money(Math.round(c.spend_cents / c.results))} midkiiba)` : ""} · 👆 ${n(c.clicks)} · CTR ${pct(c.clicks, c.impressions)}`];
  const accts = (d.byAccount || []).filter(a => a.wSpend || a.ySpend);
  if (accts.length <= 1) return [`<b>Campaign-yada</b>`, ...d.y.slice(0, 8).flatMap(line), ...(d.y.length > 8 ? [`… iyo ${d.y.length - 8} kale`] : [])];
  return accts.flatMap(a => ["", `🏢 <b>${tgEsc(a.name)}</b> — shalay <b>${money(a.ySpend)}</b> · 7 maalmood ${money(a.wSpend)}`,
    ...(a.y.length ? a.y.slice(0, 5).flatMap(line) : ["      😴 shalay ma socon"])]).slice(1);
}

export function telegramText(d) {
  const dt = new Date(d.yday + "T12:00:00Z");
  const day = `${DAYS_SO[dt.getUTCDay()]}, ${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  const out = [`📊 <b>Warbixinta Xayeysiiska</b>`, `🗓 ${day}`, ""];
  if (d.y.length) {
    out.push(`💰 <b>Shalay: ${money(d.ySpend)}</b>`, `👁 ${n(d.yImp)}  ·  👆 ${n(d.yClk)} clicks  ·  CTR ${pct(d.yClk, d.yImp)}`, "",
      ...tgCampaigns(d));
  } else out.push("😴 Shalay xayeysiis lacag ku baxday ma jirin.");
  out.push("", `📈 7 maalmood:  <b>${money(d.wSpend)}</b>  ·  ${n(d.wClk)} clicks`, `📅 ${MONTHS[dt.getUTCMonth()]} ilaa hadda:  <b>${money(d.mSpend)}</b>  ·  ${n(d.mClk)} clicks`);
  if (d.warn.length) out.push("", "⚠️ <b>Fiiro gaar ah</b>", ...d.warn.map(c => `• ${tgEsc(c.campaign)}: ${money(c.spend_cents)} ayuu ku bixiyay, 0 clicks`));
  return out.join("\n");
}

async function toTelegram(env, d) {
  const text = telegramText(d);
  let ok = 0;
  for (const chat of telegramChats(env)) if (await tgSend(env, chat, text)) ok++;
  return ok ? `${ok} chat` : null;
}

/** Morning report to every configured channel (Trello card, Telegram), each at most once per day. */
export async function dailyReport(env, now = Date.now()) {
  const trello = env.TRELLO_KEY && env.TRELLO_TOKEN && env.TRELLO_REPORT_LIST_ID;
  const telegram = env.TELEGRAM_BOT_TOKEN && telegramChats(env).length;
  if (!trello && !telegram) return null;
  const d = await dailyData(env, now);
  const out = {};
  if (trello) out.trello = await once(env, d.yday, "trello", () => toTrello(env, d));
  if (telegram) out.telegram = await once(env, d.yday, "telegram", () => toTelegram(env, d));
  return out.trello || out.telegram ? out : null;
}

/** Chats that have messaged the bot (to find TELEGRAM_CHAT_ID without extra tools). */
export async function telegramFindChats(env) {
  const r = await fetch(`https://api.telegram.org/bot${String(env.TELEGRAM_BOT_TOKEN).trim()}/getUpdates`, { signal: AbortSignal.timeout(15000) });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) return { error: redact(body.description || `telegram ${r.status}`) };
  const seen = new Map();
  for (const u of body.result || []) { const c = (u.message || u.channel_post || u.my_chat_member || {}).chat; if (c) seen.set(c.id, { id: String(c.id), name: c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username || "", type: c.type }); }
  return { chats: [...seen.values()] };
}

/** /ads routes. Protected by ADS_REPORT_KEY (?key=…) so the report opens in a browser. */
/** OpenAPI schema for a ChatGPT custom GPT Action (no secrets inside). */
export function openApi(origin) {
  return {
    openapi: "3.1.0",
    info: { title: "OneStep Meta Ads (read-only)", version: "1.0.0", description: "Read-only Meta ads results for OneStep Digital's ad accounts: spend (USD), impressions, clicks, CTR per campaign and per day." },
    servers: [{ url: origin }],
    paths: { "/ads/api/report": { get: {
      operationId: "getAdsReport",
      summary: "Ads results for a date range (default: last 30 days). Use it whenever the user asks for an ads/xayeysiis report, spend or campaign results.",
      parameters: [
        { name: "from", in: "query", required: false, description: "Start date YYYY-MM-DD (Mogadishu time). Default: 29 days before 'to'.", schema: { type: "string" } },
        { name: "to", in: "query", required: false, description: "End date YYYY-MM-DD. Default: today (today is still being counted by Meta).", schema: { type: "string" } },
        { name: "account", in: "query", required: false, description: "Only this ad account id (e.g. 3033545023656925). Default: all accounts.", schema: { type: "string" } },
        { name: "campaign", in: "query", required: false, description: "Only campaigns whose name contains this text (e.g. 'Binu Khalifa'), or a campaign id. Daily rows are then for those campaigns only.", schema: { type: "string" } },
      ],
      responses: { "200": { description: "Totals, campaigns and daily rows", content: { "application/json": { schema: { type: "object" } } } } },
    } } },
    components: { securitySchemes: { apiKey: { type: "apiKey", in: "header", name: "X-API-Key" } } },
    security: [{ apiKey: [] }],
  };
}

/** Compact JSON for ChatGPT: dollars (not cents), CTR, daily series, freshness. */
export async function apiReport(env, from, to, account, campaign) {
  const r = await adsReport(env, from, to, account, campaign);
  const usd = c => Math.round(c || 0) / 100;
  const daily = (r.daily || []).map(d => ({ date: d.date, s: d.spend_cents, i: d.impressions, c: d.clicks, r: d.results, p: d.partial }));
  const imp = r.campaigns.reduce((a, c) => a + (c.impressions || 0), 0), clk = r.campaigns.reduce((a, c) => a + (c.clicks || 0), 0);
  const ok = r.runs.find(x => x.ok);
  return {
    from: r.from, to: r.to, currency: "USD", today_mogadishu: localToday(),
    totals: { spend: usd(r.total_spend_cents), impressions: imp, clicks: clk, ctr_percent: imp ? +(clk / imp * 100).toFixed(2) : null },
    accounts: r.accounts.map(a => ({ ad_account: `act_${a.id}`, name: a.name, spend: usd(a.spend_cents) })),
    report_guide: REPORT_GUIDE,
    results_by_type: Object.values(r.campaigns.reduce((acc, c) => { const t = c.result_type || "-"; acc[t] = acc[t] || { type: t, label: resultLabel(t), results: 0, spend: 0 }; acc[t].results += c.results || 0; acc[t].spend += usd(c.spend_cents); return acc; }, {}))
      .map(x => ({ ...x, spend: +x.spend.toFixed(2), cost_per_result: x.results ? +(x.spend / x.results).toFixed(2) : null })),
    campaigns: r.campaigns.map(c => ({ campaign: c.campaign, ad_account: `act_${c.account_id}`, account_name: c.account_name,
      objective: c.objective || null, result_type: c.result_type || null, result_label: resultLabel(c.result_type), results: c.results || 0,
      cost_per_result: c.results ? +(usd(c.spend_cents) / c.results).toFixed(2) : null, link_clicks: c.link_clicks || 0,
      cpc: c.clicks ? +(usd(c.spend_cents) / c.clicks).toFixed(2) : null, cpm: c.impressions ? +(usd(c.spend_cents) / c.impressions * 1000).toFixed(2) : null, campaign_id: c.campaign_id, spend: usd(c.spend_cents),
      impressions: c.impressions || 0, clicks: c.clicks || 0, ctr_percent: c.impressions ? +((c.clicks || 0) / c.impressions * 100).toFixed(2) : null, days_with_data: c.days, includes_today: !!c.has_today })),
    daily: daily.map(d => ({ date: d.date, spend: usd(d.s), impressions: d.i, clicks: d.c, results: d.r || 0, partial: !!d.p })),
    last_successful_sync: ok ? new Date(ok.at).toISOString() : null,
    notes: "Read-only data from Meta Marketing API (ads_read). Results follow each campaign objective (messages, purchases, leads, page likes, link clicks…). Today's numbers are partial. Summed daily reach is not unique reach.",
  };
}

export async function handleAds(req, env) {
  const url = new URL(req.url);
  if (url.pathname === "/ads/openapi.json") return Response.json(openApi(url.origin), { headers: { "Cache-Control": "no-store" } });
  if (url.pathname === "/ads/api/report") { // ChatGPT Action: header X-API-Key = ADS_API_KEY
    const want = String(env.ADS_API_KEY || "").trim(), got = String(req.headers.get("X-API-Key") || "").trim();
    if (want.length < 16 || got !== want) return Response.json({ error: "Unauthorized" }, { status: 401 });
    try { return Response.json(await apiReport(env, url.searchParams.get("from"), url.searchParams.get("to"), url.searchParams.get("account"), url.searchParams.get("campaign")), { headers: { "Cache-Control": "no-store" } }); }
    catch (e) { console.warn("ads_api_error", redact(e.message || e)); return Response.json({ error: "Report unavailable" }, { status: 500 }); }
  }
  if (url.pathname === "/ads/api/sync") { // admin dashboard "Cusboonaysii hadda": POST, header X-API-Key = ADS_API_KEY
    const want = String(env.ADS_API_KEY || "").trim(), got = String(req.headers.get("X-API-Key") || "").trim();
    if (want.length < 16 || got !== want) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (req.method !== "POST") return Response.json({ error: "Use POST" }, { status: 405 });
    try {
      const r = await quickSync(env);
      return Response.json(r, { status: r.wait_seconds ? 429 : 200, headers: { "Cache-Control": "no-store" } });
    } catch (e) { console.warn("ads_quick_sync_error", redact(e.message || e)); return Response.json({ error: "Sync failed" }, { status: 500 }); }
  }
  const key = url.searchParams.get("key") || "";
  const want = String(env.ADS_REPORT_KEY || "").trim();
  if (!want) return new Response("Unauthorized: ADS_REPORT_KEY lama helin (Cloudflare → Variables and Secrets, kadib Deploy)", { status: 401 });
  if (want.length < 16) return new Response("Unauthorized: ADS_REPORT_KEY waa inuu ahaadaa 16+ xaraf", { status: 401 });
  if (key.trim() !== want) return new Response("Unauthorized: password-ku ma saxna", { status: 401 });
  if (url.pathname === "/ads/sync") {
    // ?days=120 reads further back once (e.g. to fill a past month); default 30.
    const days = Math.min(Math.max(parseInt(url.searchParams.get("days") || "30") || 30, 1), 400);
    const results = await syncAds(env, days);
    return Response.json({ days, results }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/ads/preview") { // Telegram preview of yesterday's report; does not count as the daily send
    await syncAds(env);
    if (!env.TELEGRAM_BOT_TOKEN || !telegramChats(env).length) return Response.json({ error: "Telegram lama dejin" });
    const d = await dailyData(env, Date.now());
    return Response.json({ sent: await toTelegram(env, d) }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/ads/daily") { // send yesterday's report now (for testing); still once per day per channel
    await syncAds(env);
    const out = await dailyReport(env);
    return Response.json({ sent: out || {}, note: out ? "Waa la diray" : "Lama dirin: channel lama dejin, ama shalay horay ayaa loo diray" }, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/ads/telegram") { // list chats that messaged the bot, to copy TELEGRAM_CHAT_ID
    if (!env.TELEGRAM_BOT_TOKEN) return Response.json({ error: "TELEGRAM_BOT_TOKEN lama helin" });
    const r = await telegramFindChats(env);
    if (url.searchParams.get("test") === "1" && telegramChats(env).length) {
      r.test = [];
      for (const c of telegramChats(env)) r.test.push({ chat: c, ok: await tgSend(env, c, "✅ OneStep bot: Telegram wuu shaqeynayaa. Warbixinta xayeysiiska subax kasta 06:00 ayay halkan imaan doontaa.") });
    }
    return Response.json(r, { headers: { "Cache-Control": "no-store" } });
  }
  if (url.pathname === "/ads/report") {
    const r = await adsReport(env, url.searchParams.get("from"), url.searchParams.get("to"), url.searchParams.get("account"), url.searchParams.get("campaign"));
    r.runs = r.runs.map(x => ({ ...x, error: x.error && redact(x.error) }));
    if (url.searchParams.get("format") === "json") return Response.json(r, { headers: { "Cache-Control": "no-store" } });
    return new Response(reportHtml(r), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer" } });
  }
  return new Response("Not found", { status: 404 });
}
