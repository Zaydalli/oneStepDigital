// Meta ads sync: pagination, cents, idempotent upsert (no duplicates on re-read), partial today, per-account errors, report auth.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
const { default: w } = await import('./worker.js');
const { toCents, accounts, localToday, syncAds, cleanToken } = await import('./ads.js');

const db = new DatabaseSync(':memory:');
const prepare = sql => ({ args: [], bind(...a) { this.args = a; return this; },
  async run() { const r = db.prepare(sql).run(...this.args); return { meta: { changes: r.changes } }; },
  async first() { return db.prepare(sql).get(...this.args) ?? null; },
  async all() { return { results: db.prepare(sql).all(...this.args) }; } });
const env = { META_ADS_TOKEN: 'tok', META_AD_ACCOUNTS: 'act_3033545023656925, 111111, bad', ADS_REPORT_KEY: 'k'.repeat(20), DB: { prepare, batch: async s => { for (const x of s) await x.run(); return []; } } };
const today = localToday(), yday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10);

let spendToday = '1.50', calls = [], auth = [];
globalThis.fetch = async (u, o = {}) => {
  u = new URL(String(u)); calls.push(u.toString()); auth.push(o.headers && o.headers.Authorization);
  if (u.pathname.includes('act_111111')) return Response.json({ error: { message: 'no permission' } }, { status: 403 });
  if (!u.pathname.endsWith('/insights')) return Response.json({ name: u.pathname.includes('3033545023656925') ? 'Tigaadsan Ad account' : 'X', currency: 'USD' });
  if (u.searchParams.get('after') === 'p2') return Response.json({ data: [{ campaign_id: 'c2', campaign_name: 'Deegan', spend: '0.335', impressions: '100', reach: '90', clicks: '3', account_currency: 'USD', date_start: yday }] });
  return Response.json({ data: [
    { campaign_id: 'c1', campaign_name: 'Tigaadsan Likes', spend: '10.73', impressions: '5000', reach: '4000', clicks: '120', account_currency: 'USD', date_start: yday },
    { campaign_id: 'c1', campaign_name: 'Tigaadsan Likes', spend: spendToday, impressions: '700', reach: '650', clicks: '9', account_currency: 'USD', date_start: today } ],
    paging: { next: u.origin + u.pathname + '?after=p2' } });
};

// 1. helpers
assert.equal(cleanToken(' Bearer "EAAabc123"\n'), 'EAAabc123'); assert.equal(cleanToken('EAAabc123EAAabc123'), 'EAAabc123');
assert.equal(toCents('12.345'), 1235); assert.equal(toCents(undefined), 0);
assert.deepEqual(accounts(env), ['3033545023656925', '111111']);

// 2. first sync: 2 pages, token in header (not URL), read-only fields, 30-day range incl. today
let res = await syncAds(env);
assert.deepEqual(res.map(r => [r.account, r.rows, !!r.error]), [['3033545023656925', 3, false], ['111111', 0, true]]);
assert.ok(auth.every(a => a === 'Bearer tok')); assert.ok(calls.every(c => !c.includes('tok')));
const range = JSON.parse(new URL(calls.find(c => c.includes('time_range'))).searchParams.get('time_range')); assert.equal(range.until, today);
assert.equal((Date.parse(range.until) - Date.parse(range.since)) / 86400000, 29);

// 3. second read (today's spend grew) → same number of rows, updated values (no duplicates)
spendToday = '2.10'; await syncAds(env);
assert.equal(db.prepare('SELECT COUNT(*) n FROM ads_daily').get().n, 3);
const t = db.prepare("SELECT spend_cents, partial FROM ads_daily WHERE campaign_id='c1' AND date=?").get(today);
assert.equal(t.spend_cents, 210); assert.equal(t.partial, 1);
assert.equal(db.prepare("SELECT partial FROM ads_daily WHERE campaign_id='c1' AND date=?").get(yday).partial, 0);

// 4. report: auth, totals in cents, HTML escapes, JSON format
const get = p => w.fetch(new Request('https://x.test' + p), env, {});
assert.equal((await get('/ads/report')).status, 401);
assert.equal((await get('/ads/report?key=wrong-key-wrong-key')).status, 401);
const j = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&format=json`)).json();
assert.equal(j.total_spend_cents, 1073 + 210 + 34); assert.equal(j.campaigns[0].campaign, 'Tigaadsan Likes');
assert.ok(j.runs.some(r => r.ok === 0 && /no permission/.test(r.error)));
const html = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}`)).text();
assert.match(html, /\$13\.17/); assert.match(html, /Tigaadsan Likes/);

// 5. not configured → no calls, no crash
calls = []; assert.deepEqual(await syncAds({ ...env, META_ADS_TOKEN: '' }), []); assert.equal(calls.length, 0);

// 6. Meta echoes a bad token in its error → never shown or stored
globalThis.fetch = async () => Response.json({ error: { message: 'Malformed access token EAAXyRX7LlC8BTD8KdMsrrr2toCcJqebCCwB4RQFewii' } }, { status: 401 });
res = await syncAds({ ...env, META_AD_ACCOUNTS: '3033545023656925' });
assert.doesNotMatch(JSON.stringify(res), /EAAX/); assert.match(res[0].error, /\[token\]/);
assert.equal(db.prepare("SELECT COUNT(*) n FROM ads_runs WHERE error LIKE '%EAAX%'").get().n, 0);
assert.doesNotMatch(await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}`)).text(), /EAAX/);

// 7. daily report → Trello + Telegram, once per day per channel; HTML-escaped campaign names; mobile page
{
  const { dailyReport } = await import('./ads.js');
  db.prepare("INSERT OR REPLACE INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at) VALUES ('3033545023656925','c9',?,'Silent <Ad>','USD',500,800,700,0,0,1)").run(yday);
  let trello = [], tg = [], cover = [];
  globalThis.fetch = async (u, o) => { u = String(u);
    if (u.includes('api.telegram.org')) { tg.push({ u, b: JSON.parse(o.body) }); return Response.json({ ok: true }); }
    if (o.method === 'PUT') { cover.push(JSON.parse(o.body)); return Response.json({}); }
    trello.push(JSON.parse(o.body)); return Response.json({ id: 'card1' }); };
  assert.equal(await dailyReport({ ...env, TRELLO_KEY: 'k', TRELLO_TOKEN: 't' }), null, 'nothing configured → skip');
  const e2 = { ...env, TRELLO_KEY: 'k', TRELLO_TOKEN: 't', TRELLO_REPORT_LIST_ID: 'REP', TELEGRAM_BOT_TOKEN: '123:ABC', TELEGRAM_CHAT_ID: '111, -100222, bad' };
  const out = await dailyReport(e2);
  assert.equal(out.trello, 'card1'); assert.equal(out.telegram, '2 chat');
  assert.equal(await dailyReport(e2), null, 'only once per day');
  assert.equal(trello.length, 1); assert.equal(tg.length, 2);
  assert.match(trello[0].desc, /⚠️ Fiiro gaar ah/); assert.match(trello[0].desc, /\*\*Silent <Ad>\*\*: \$5\.00/); assert.match(trello[0].desc, /Tigaadsan Likes/);
  assert.match(trello[0].desc, /```\nreport=meta_ads/); assert.match(trello[0].desc, /last_7_days_total \| /); assert.match(trello[0].name, /⚠️$/); assert.equal(cover[0].cover.color, 'red');
  assert.equal(tg[0].b.parse_mode, 'HTML'); assert.match(tg[0].b.text, /Silent &lt;Ad&gt;/); assert.match(tg[0].b.text, /🥇/); assert.match(tg[0].b.text, /CTR/); assert.match(tg[0].b.text, /ilaa hadda/); assert.match(tg[0].b.text, /⚠️/); assert.deepEqual(tg.map(x => x.b.chat_id), ['111', '-100222']);
  // Telegram added later on the same day still gets its report
  const e3 = { ...e2, TELEGRAM_CHAT_ID: '333' }; db.prepare("DELETE FROM ads_sent WHERE channel='telegram'").run();
  assert.equal((await dailyReport(e3)).telegram, '1 chat'); assert.equal(trello.length, 1);
  const html = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}`)).text();
  assert.match(html, /width=device-width/); assert.match(html, /class=c/); assert.match(html, /CTR/);
}
// 8. /ads/telegram lists chats that messaged the bot (token never echoed)
{
  globalThis.fetch = async () => Response.json({ ok: true, result: [{ message: { chat: { id: 555, first_name: 'Abas', type: 'private' } } }, { message: { chat: { id: 555, first_name: 'Abas', type: 'private' } } }] });
  const j = await (await w.fetch(new Request(`https://x.test/ads/telegram?key=${env.ADS_REPORT_KEY}`), { ...env, TELEGRAM_BOT_TOKEN: '123:SECRET' }, {})).json();
  assert.deepEqual(j.chats, [{ id: '555', name: 'Abas', type: 'private' }]); assert.doesNotMatch(JSON.stringify(j), /SECRET/);
}

// 9. quiet day message
{ const { telegramText } = await import('./ads.js');
  const t = telegramText({ yday: '2026-12-01', y: [], w: [], warn: [], ySpend: 0, yImp: 0, yClk: 0, wSpend: 0, wClk: 0, mSpend: 0, mClk: 0 });
  assert.match(t, /Talaado, 1 Dec 2026/); assert.match(t, /😴/); }

// 10. ChatGPT Action: public schema, separate API key in header, compact JSON in dollars
{
  const e = { ...env, ADS_API_KEY: 'g'.repeat(24) };
  const schema = await (await w.fetch(new Request('https://x.test/ads/openapi.json'), e, {})).json();
  assert.equal(schema.servers[0].url, 'https://x.test'); assert.ok(schema.paths['/ads/api/report'].get.operationId);
  assert.doesNotMatch(JSON.stringify(schema), /gggg/);
  const call = h => w.fetch(new Request(`https://x.test/ads/api/report?from=${yday}&to=${today}`, { headers: h }), e, {});
  assert.equal((await call({})).status, 401); assert.equal((await call({ 'X-API-Key': env.ADS_REPORT_KEY })).status, 401, 'report password is not the API key');
  const j = await (await call({ 'X-API-Key': 'g'.repeat(24) })).json();
  assert.equal(j.currency, 'USD'); assert.ok(j.totals.spend > 0); assert.ok(j.campaigns[0].spend < 1000, 'dollars, not cents');
  assert.ok(j.daily.some(d => d.date === today && d.partial)); assert.ok(j.last_successful_sync);
}

// 11. "Copy for ChatGPT": prompt with instructions + campaign and daily data, escaped inside the page
{
  const html = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&from=${yday}&to=${today}`)).text();
  assert.match(html, /Koobi u samee ChatGPT/); assert.match(html, /<textarea id=gpttext hidden>[^<]*CAMPAIGNS/);
  assert.match(html, /Silent &lt;Ad&gt; \| Tigaadsan Ad account \| [^|]* \| 5\.00/); assert.match(html, /MAALIN KASTA/); assert.match(html, new RegExp(today + "\\*"));
}

// 12. per account: names, filter, sections in report page / Telegram / Trello
{
  db.prepare("INSERT OR REPLACE INTO ads_accounts VALUES ('225933163601636','Sayid Alli Mahad','USD',1)").run();
  db.prepare("INSERT OR REPLACE INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at) VALUES ('225933163601636','s1',?,'Promoting Tigaadsan','USD',1073,9000,8000,439,0,1)").run(yday);
  const all = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&format=json`)).json();
  assert.ok(all.accounts.some(a => a.name === 'Tigaadsan Ad account')); assert.ok(all.accounts.some(a => a.name === 'Sayid Alli Mahad'));
  const one = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&format=json&account=act_225933163601636`)).json();
  assert.deepEqual([...new Set(one.campaigns.map(c => c.account_id))], ['225933163601636']); assert.equal(one.total_spend_cents, 1073);
  const html = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}`)).text();
  assert.match(html, /class=tabs/); assert.match(html, /🏢 Sayid Alli Mahad/); assert.match(html, /🏢 Tigaadsan Ad account/);
  const { telegramText, trelloReport } = await import('./ads.js');
  const mk = (id, name, c, s) => ({ account_id: id, account_name: name, campaign: c, spend_cents: s, impressions: 100, clicks: 5 });
  const y = [mk('1', 'Abas', 'A1', 500), mk('2', 'Sayid', 'S1', 300)];
  const d = { yday, y, w: y, warn: [], ySpend: 800, yImp: 200, yClk: 10, wSpend: 800, wClk: 10, mSpend: 800, mClk: 10,
    byAccount: [{ id: '1', name: 'Abas', y: [y[0]], ySpend: 500, yClk: 5, yImp: 100, wSpend: 500, wClk: 5, mSpend: 500 }, { id: '2', name: 'Sayid', y: [y[1]], ySpend: 300, yClk: 5, yImp: 100, wSpend: 300, wClk: 5, mSpend: 300 }] };
  const tg = telegramText(d); assert.match(tg, /🏢 <b>Abas<\/b>/); assert.match(tg, /🏢 <b>Sayid<\/b>/); assert.ok(tg.indexOf('Abas') < tg.indexOf('Sayid'));
  const tr = trelloReport(d).desc; assert.match(tr, /### 🏢 Abas/); assert.match(tr, /Sayid \| account_total_yesterday \| 3\.00/);
}

// 13. campaign filter (name contains / id) incl. daily rows; backfill days param
{
  const j = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&format=json&campaign=binu`)).json();
  assert.ok(j.campaigns.length === 0 || j.campaigns.every(c => /binu/i.test(c.campaign)));
  db.prepare("INSERT OR REPLACE INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at) VALUES ('3033545023656925','bk1',?,'Sales Campaign - Binu Khalifa','USD',943,3859,3000,41,0,1)").run(yday);
  const k = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&format=json&campaign=Binu%20Khalifa`)).json();
  assert.deepEqual(k.campaigns.map(c => c.campaign), ['Sales Campaign - Binu Khalifa']); assert.equal(k.total_spend_cents, 943);
  assert.equal(k.daily.reduce((a, d) => a + d.spend_cents, 0), 943, 'daily rows only for the filtered campaign');
  let seen = [];
  globalThis.fetch = async u => { seen.push(String(u)); return Response.json({ data: [] }); };
  const sj = await (await get(`/ads/sync?key=${env.ADS_REPORT_KEY}&days=120`)).json();
  assert.equal(sj.days, 120);
  const tr = JSON.parse(new URL(seen.find(x => x.includes('time_range'))).searchParams.get('time_range'));
  assert.equal((Date.parse(tr.until) - Date.parse(tr.since)) / 86400000, 119);
}

// 14. results follow the objective (like Ads Manager) + cost per result in API/report
{
  const { pickResult } = await import('./ads.js');
  const acts = [{ action_type: 'onsite_conversion.messaging_conversation_started_7d', value: '12' }, { action_type: 'link_click', value: '40' }, { action_type: 'like', value: '439' }];
  assert.deepEqual(pickResult('OUTCOME_SALES', acts, 40), { type: 'messages', n: 12 });
  assert.deepEqual(pickResult('OUTCOME_ENGAGEMENT', [{ action_type: 'like', value: '439' }], 0), { type: 'page_likes', n: 439 });
  assert.deepEqual(pickResult('OUTCOME_TRAFFIC', acts, 40), { type: 'link_clicks', n: 40 });
  assert.deepEqual(pickResult('OUTCOME_AWARENESS', [], 0, '5000'), { type: 'reach', n: 5000 });
  assert.deepEqual(pickResult('OUTCOME_LEADS', [], 0), { type: 'leads', n: 0 });
  // sync stores objective/results
  globalThis.fetch = async u => { u = new URL(String(u));
    if (!u.pathname.endsWith('/insights')) return Response.json({ name: 'Tigaadsan Ad account' });
    return Response.json({ data: [{ campaign_id: 'bk2', campaign_name: 'Sales Campaign - Binu Khalifa', objective: 'OUTCOME_SALES', spend: '18.96', impressions: '10782', reach: '9000', clicks: '89', inline_link_clicks: '60', actions: acts, account_currency: 'USD', date_start: yday }] }); };
  await syncAds({ ...env, META_AD_ACCOUNTS: '3033545023656925' });
  const row = db.prepare("SELECT result_type, results, objective, link_clicks FROM ads_daily WHERE campaign_id='bk2'").get();
  assert.deepEqual({ ...row }, { result_type: 'messages', results: 12, objective: 'OUTCOME_SALES', link_clicks: 60 });
  const e = { ...env, ADS_API_KEY: 'g'.repeat(24) };
  const j = await (await w.fetch(new Request(`https://x.test/ads/api/report?campaign=Binu`, { headers: { 'X-API-Key': 'g'.repeat(24) } }), e, {})).json();
  const c = j.campaigns.find(x => x.campaign_id === 'bk2');
  assert.equal(c.results, 12); assert.equal(c.result_label, 'Wadahadal (messages)'); assert.equal(c.cost_per_result, 1.58); assert.ok(c.cpc && c.cpm);
  assert.match(j.report_guide, /Soo koobid/); assert.ok(j.results_by_type.some(x => x.type === 'messages'));
  const html = await (await get(`/ads/report?key=${env.ADS_REPORT_KEY}&campaign=Binu`)).text();
  assert.match(html, /🎯 Wadahadal \(messages\)/); assert.match(html, /\$1\.58/); assert.match(html, /Soo koobid/);
}

// 15. one result type per campaign: days without messages must not switch to post engagement
{
  const M = 'onsite_conversion.messaging_conversation_started_7d';
  const day = (date, acts) => ({ campaign_id: 'eng1', campaign_name: 'Post: Agab Caafimaad', objective: 'OUTCOME_ENGAGEMENT', spend: '2', impressions: '9000', reach: '8000', clicks: '80', inline_link_clicks: '20', actions: acts, account_currency: 'USD', date_start: date });
  const d2 = new Date(Date.parse(yday) - 86400000).toISOString().slice(0, 10);
  globalThis.fetch = async u => { u = new URL(String(u));
    if (!u.pathname.endsWith('/insights')) return Response.json({ name: 'Abas' });
    return Response.json({ data: [day(d2, [{ action_type: M, value: '1' }, { action_type: 'post_engagement', value: '5' }]), day(yday, [{ action_type: 'post_engagement', value: '3683' }])] }); };
  await syncAds({ ...env, META_AD_ACCOUNTS: '3033545023656925' });
  const rows = db.prepare("SELECT date, result_type, results FROM ads_daily WHERE campaign_id='eng1' ORDER BY date").all().map(r => ({ ...r }));
  assert.deepEqual(rows, [{ date: d2, result_type: 'messages', results: 1 }, { date: yday, result_type: 'messages', results: 0 }]);
}

// 16. ad set optimization goal decides the result type (PAGE_LIKES campaign with 1 stray message stays page likes)
{
  const M = 'onsite_conversion.messaging_conversation_started_7d';
  const row = (id, obj, acts) => ({ campaign_id: id, campaign_name: id, objective: obj, spend: '1', impressions: '900', reach: '800', clicks: '40', inline_link_clicks: '0', actions: acts, account_currency: 'USD', date_start: yday });
  globalThis.fetch = async u => { u = new URL(String(u));
    if (u.pathname.endsWith('/adsets')) return Response.json({ data: [{ campaign_id: 'pl1', optimization_goal: 'PAGE_LIKES' }, { campaign_id: 'pe1', optimization_goal: 'POST_ENGAGEMENT' }] });
    if (!u.pathname.endsWith('/insights')) return Response.json({ name: 'Sayid' });
    return Response.json({ data: [row('pl1', 'OUTCOME_ENGAGEMENT', [{ action_type: M, value: '1' }, { action_type: 'like', value: '159' }]),
      row('pe1', 'OUTCOME_ENGAGEMENT', [{ action_type: M, value: '2' }, { action_type: 'post_engagement', value: '700' }]),
      row('pl2', 'PAGE_LIKES', [{ action_type: M, value: '1' }, { action_type: 'like', value: '20' }])] }); };
  await syncAds({ ...env, META_AD_ACCOUNTS: '3033545023656925' });
  const got = Object.fromEntries(db.prepare("SELECT campaign_id, result_type, results FROM ads_daily WHERE campaign_id IN ('pl1','pe1','pl2')").all().map(r => [r.campaign_id, `${r.result_type}:${r.results}`]));
  assert.deepEqual(got, { pl1: 'page_likes:159', pe1: 'engagement:700', pl2: 'page_likes:20' });
  // ad sets call fails → still syncs, falls back to the objective
  globalThis.fetch = async u => { u = new URL(String(u));
    if (u.pathname.endsWith('/adsets')) return Response.json({ error: { message: 'nope' } }, { status: 400 });
    if (!u.pathname.endsWith('/insights')) return Response.json({ name: 'Sayid' });
    return Response.json({ data: [row('pl2', 'PAGE_LIKES', [{ action_type: M, value: '1' }, { action_type: 'like', value: '21' }])] }); };
  const r = await syncAds({ ...env, META_AD_ACCOUNTS: '3033545023656925' });
  assert.equal(r[0].error, null);
  assert.equal(db.prepare("SELECT results FROM ads_daily WHERE campaign_id='pl2'").get().results, 21);
}

// 17. quick sync: 2 days, POST + API key, at most once per 5 minutes; hourly cron
{
  db.exec("DELETE FROM ads_runs");
  let ranges = [];
  globalThis.fetch = async u => { u = new URL(String(u));
    if (u.pathname.endsWith('/insights')) { ranges.push(JSON.parse(u.searchParams.get('time_range'))); return Response.json({ data: [] }); }
    return Response.json({ data: [], name: 'X' }); };
  const e = { ...env, ADS_API_KEY: 'g'.repeat(24), META_AD_ACCOUNTS: '3033545023656925' };
  const call = (m, k) => w.fetch(new Request('https://x.test/ads/api/sync', { method: m, headers: { 'X-API-Key': k } }), e, {});
  assert.equal((await call('POST', 'bad'.repeat(8))).status, 401);
  assert.equal((await call('GET', 'g'.repeat(24))).status, 405);
  const r1 = await call('POST', 'g'.repeat(24)); assert.equal(r1.status, 200); assert.equal((await r1.json()).synced, true);
  assert.equal(ranges.length, 1); assert.equal(ranges[0].until, today); assert.equal(ranges[0].since, yday);
  const r2 = await call('POST', 'g'.repeat(24)); assert.equal(r2.status, 429); assert.ok((await r2.json()).wait_seconds > 0);
  assert.equal(ranges.length, 1);
  // hourly: :00 (not 03:00 UTC) runs quick sync, :05 does not
  db.exec("DELETE FROM ads_runs"); ranges = []; const waits = [];
  const ctx = { waitUntil: p => waits.push(p) };
  await w.scheduled({ cron: '*/5 * * * *', scheduledTime: Date.UTC(2026, 11, 4, 9, 5) }, e, ctx); await Promise.all(waits);
  assert.equal(ranges.length, 0);
  await w.scheduled({ cron: '*/5 * * * *', scheduledTime: Date.UTC(2026, 11, 4, 10, 0) }, e, ctx); await Promise.all(waits);
  assert.equal(ranges.length, 1);
}

console.log('Ads: 17 checks passed (helpers, paginated sync + header token + 30-day range, re-read updates without duplicates + partial today, report auth/totals/errors, not configured, token redacted from errors, daily Trello + Telegram report once/day, find Telegram chats, Telegram layout + quiet day, ChatGPT action, copy-for-ChatGPT, per-account names/filter/sections, campaign filter + backfill, objective results + report guide)');
