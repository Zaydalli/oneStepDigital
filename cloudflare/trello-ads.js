// Monthly ads data in Trello, organised so ChatGPT's Trello connector (or a person) can write full reports from it.
// List TRELLO_REPORT_LIST_ID gets: one guide card, one overview card per month, one card per campaign per month.
// Cards are created once and then updated in place (ids kept in D1 table ads_cards).
import { REPORT_GUIDE, resultLabel, localToday } from "./ads.js";

const CARDS = "CREATE TABLE IF NOT EXISTS ads_cards (key TEXT PRIMARY KEY, card_id TEXT NOT NULL, updated_at INTEGER)";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_SO = ["Janaayo", "Febraayo", "Maarso", "Abriil", "Maajo", "Juun", "Luulyo", "Agoosto", "Sebtembar", "Oktoobar", "Nofembar", "Desembar"];
const usd = c => ((c || 0) / 100).toFixed(2);
const n = v => (v || 0).toLocaleString("en");
const pct = (a, b) => b ? (a / b * 100).toFixed(2) + "%" : "–";
const per = (c, k) => k ? "$" + (c / 100 / k).toFixed(2) : "–";

/** "2026-11" → { from, to, label } (to is capped at today for the running month). */
export function monthRange(ym, today = localToday()) {
  if (!/^\d{4}-\d{2}$/.test(ym || "")) ym = today.slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
  return { ym, from: `${ym}-01`, to: last < today ? last : today, final: last < today, label: `${MONTHS[m - 1]} ${y}`, labelSo: `${MONTHS_SO[m - 1]} ${y}` };
}

async function trello(env, method, path, body) {
  const u = new URL(`https://api.trello.com/1${path}`);
  u.searchParams.set("key", env.TRELLO_KEY); u.searchParams.set("token", env.TRELLO_TOKEN);
  const r = await fetch(u, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
  if (!r.ok) { console.warn("trello_ads_error", method, path.split("/")[1], r.status); return null; }
  return r.json().catch(() => ({}));
}

/** Create the card the first time, update it afterwards. A card deleted in Trello is recreated. */
async function upsertCard(env, key, name, desc, color) {
  const row = await env.DB.prepare("SELECT card_id FROM ads_cards WHERE key=?").bind(key).first();
  let id = row && row.card_id;
  if (id && !(await trello(env, "PUT", `/cards/${id}`, { name, desc: desc.slice(0, 16000), closed: false }))) id = null;
  if (!id) {
    // Colour is set at creation only: keeps the daily run to one Trello call per existing card (free-plan subrequest limit).
    const c = await trello(env, "POST", "/cards", { idList: env.TRELLO_REPORT_LIST_ID, name, desc: desc.slice(0, 16000), pos: "bottom", ...(color ? { cover: { color, size: "normal" } } : {}) });
    if (!c || !c.id) return null;
    id = c.id;
    await env.DB.prepare("INSERT INTO ads_cards VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET card_id=excluded.card_id, updated_at=excluded.updated_at").bind(key, id, Date.now()).run();
  } else await env.DB.prepare("UPDATE ads_cards SET updated_at=? WHERE key=?").bind(Date.now(), key).run();
  return id;
}

const guideCard = () => `## 📘 Qaabka Warbixinta Xayeysiiska (ChatGPT / kooxda)

Kaararka **📈** waa xogta campaign kasta bil kasta; **🗂** waa guud ahaan bisha. Waxaa si toos ah u cusbooneysiiya OneStep bot subax kasta 06:00 (Meta Ads, akhris keliya).

**Sida loo codsado (ChatGPT):**
- "Trello-ga ka akhri kaarka 📈 Nov 2026 · Sales Campaign - Binu Khalifa oo warbixin bille ah u samee macmiilka."
- "Kaarka 🗂 Nov 2026 ka akhri oo warbixinta guud ee bisha ii qor."

**Tilmaamaha warbixinta:**
${REPORT_GUIDE}`;

function campaignCard(rg, c, daily, accountName) {
  const name = `📈 ${rg.label} · ${c.campaign}`;
  const L = [`## 📈 ${c.campaign} — ${rg.labelSo}`, "",
    `**Koontada:** ${accountName}  ·  **Ujeeddo:** ${c.objective || "–"}  ·  **Muddada:** ${rg.from} → ${rg.to}${rg.final ? " (bil dhammaatay)" : " (bishu way socotaa)"}`, "",
    "### 📌 KPI", `- **Kharash:** $${usd(c.spend_cents)}`,
    `- **Natiijooyin:** ${n(c.results)} ${resultLabel(c.result_type)}  ·  **Kharash/natiijo:** ${per(c.spend_cents, c.results)}`,
    `- **Impressions:** ${n(c.impressions)}  ·  **Clicks:** ${n(c.clicks)}  ·  **Link clicks:** ${n(c.link_clicks)}`,
    `- **CTR:** ${pct(c.clicks, c.impressions)}  ·  **CPC:** ${per(c.spend_cents, c.clicks)}  ·  **CPM:** ${c.impressions ? "$" + (c.spend_cents / 100 / c.impressions * 1000).toFixed(2) : "–"}`,
    `- **Maalmaha uu socday:** ${daily.length}`, "",
    "### 📅 Maalin kasta", "```", "date | spend_usd | impressions | clicks | results",
    ...daily.map(d => `${d.date}${d.partial ? "*" : ""} | ${usd(d.spend_cents)} | ${d.impressions || 0} | ${d.clicks || 0} | ${d.results || 0}`), "```", "",
    "### 🤖 Xogta (AI)", "```",
    `report=meta_ads_campaign_month month=${rg.ym} campaign_id=${c.campaign_id} account=${accountName} objective=${c.objective || "-"} currency=USD`,
    `spend=${usd(c.spend_cents)} results=${c.results || 0} result_type=${c.result_type || "-"} impressions=${c.impressions || 0} clicks=${c.clicks || 0} link_clicks=${c.link_clicks || 0}`, "```",
    "_Warbixinta qor adigoo raacaya kaarka 📘 Qaabka Warbixinta. * = maanta weli waa la xisaabinayaa._"];
  return { key: `camp:${rg.ym}:${c.account_id}:${c.campaign_id}`, name: name.slice(0, 250), desc: L.join("\n"), color: c.results ? "green" : "yellow" };
}

function overviewCard(rg, camps, daily, names) {
  const tot = k => camps.reduce((a, c) => a + (c[k] || 0), 0);
  const accts = [...new Set(camps.map(c => c.account_id))];
  const L = [`## 🗂 Xayeysiiska ${rg.labelSo} — Dhammaan`, "", `**Muddada:** ${rg.from} → ${rg.to}${rg.final ? " (bil dhammaatay)" : " (bishu way socotaa)"}`, "",
    "### 📌 Wadarta", `- **Kharash:** $${usd(tot("spend_cents"))}  ·  **Impressions:** ${n(tot("impressions"))}  ·  **Clicks:** ${n(tot("clicks"))}  ·  **CTR:** ${pct(tot("clicks"), tot("impressions"))}`,
    `- **Campaigns socday:** ${camps.length}  ·  **Koontooyin:** ${accts.length}`];
  for (const id of accts) {
    const cs = camps.filter(c => c.account_id === id);
    L.push("", `### 🏢 ${names[id] || "act_" + id} — $${usd(cs.reduce((a, c) => a + c.spend_cents, 0))}`,
      ...cs.map((c, i) => `${i + 1}. **${c.campaign}** — $${usd(c.spend_cents)} · ${n(c.results)} ${resultLabel(c.result_type)} (${per(c.spend_cents, c.results)}) · CTR ${pct(c.clicks, c.impressions)}`));
  }
  L.push("", "### 📅 Maalin kasta (dhammaan)", "```", "date | spend_usd | impressions | clicks | results",
    ...daily.map(d => `${d.date}${d.partial ? "*" : ""} | ${usd(d.spend_cents)} | ${d.impressions || 0} | ${d.clicks || 0} | ${d.results || 0}`), "```",
    "_Kaar kasta oo 📈 ah wuxuu leeyahay faahfaahinta campaign-ka. Warbixinta qor adigoo raacaya 📘 Qaabka Warbixinta._");
  return { key: `month:${rg.ym}`, name: `🗂 ${rg.label} · Dhammaan koontooyinka · $${usd(tot("spend_cents"))}`, desc: L.join("\n"), color: "blue" };
}

/** Build/update the guide card, the month overview and one card per campaign for a month. */
export async function syncTrelloMonth(env, ym) {
  if (!env.TRELLO_KEY || !env.TRELLO_TOKEN || !env.TRELLO_REPORT_LIST_ID) return null;
  await env.DB.prepare(CARDS).run();
  const rg = monthRange(ym);
  const camps = (await env.DB.prepare(`SELECT d.account_id, d.campaign_id, MAX(d.campaign_name) AS campaign, MAX(d.objective) AS objective, MAX(d.result_type) AS result_type,
      SUM(d.spend_cents) AS spend_cents, SUM(d.impressions) AS impressions, SUM(d.clicks) AS clicks, SUM(d.link_clicks) AS link_clicks, SUM(d.results) AS results
    FROM ads_daily d WHERE d.date BETWEEN ? AND ? GROUP BY d.account_id, d.campaign_id HAVING SUM(d.spend_cents) > 0 ORDER BY SUM(d.spend_cents) DESC`).bind(rg.from, rg.to).all()).results;
  const names = Object.fromEntries((await env.DB.prepare("SELECT account_id, name FROM ads_accounts").all().catch(() => ({ results: [] }))).results.map(a => [a.account_id, a.name]));
  const out = { month: rg.ym, cards: 0 };
  if (await upsertCard(env, "guide", "📘 Qaabka Warbixinta Xayeysiiska (ChatGPT)", guideCard(), "purple")) out.cards++;
  const allDaily = (await env.DB.prepare(`SELECT date, SUM(spend_cents) AS spend_cents, SUM(impressions) AS impressions, SUM(clicks) AS clicks, SUM(results) AS results, MAX(partial) AS partial
    FROM ads_daily WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`).bind(rg.from, rg.to).all()).results;
  const o = overviewCard(rg, camps, allDaily, names);
  if (await upsertCard(env, o.key, o.name, o.desc, o.color)) out.cards++;
  for (const c of camps) {
    const daily = (await env.DB.prepare(`SELECT date, spend_cents, impressions, clicks, results, partial FROM ads_daily
      WHERE account_id=? AND campaign_id=? AND date BETWEEN ? AND ? ORDER BY date`).bind(c.account_id, c.campaign_id, rg.from, rg.to).all()).results;
    const k = campaignCard(rg, c, daily, names[c.account_id] || `act_${c.account_id}`);
    if (await upsertCard(env, k.key, k.name, k.desc, k.color)) out.cards++;
  }
  return out;
}

/** Morning job: this month, plus last month during the first 3 days (so it ends with final numbers). */
export async function syncTrelloMonthly(env) {
  const today = localToday();
  const res = [await syncTrelloMonth(env, today.slice(0, 7))];
  if (+today.slice(8, 10) <= 3) { const d = new Date(Date.parse(today.slice(0, 7) + "-01") - 86400000).toISOString().slice(0, 7); res.push(await syncTrelloMonth(env, d)); }
  return res.filter(Boolean);
}
