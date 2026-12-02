// Monthly Trello cards for ChatGPT: guide + month overview + one card per campaign, updated in place.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
const { default: w } = await import('./worker.js');
const { monthRange, syncTrelloMonth } = await import('./trello-ads.js');
const db = new DatabaseSync(':memory:');
const prepare = sql => ({ args: [], bind(...a) { this.args = a; return this; },
  async run() { db.prepare(sql).run(...this.args); return {}; }, async first() { return db.prepare(sql).get(...this.args) ?? null; },
  async all() { return { results: db.prepare(sql).all(...this.args) }; } });
const env = { TRELLO_KEY: 'k', TRELLO_TOKEN: 't', TRELLO_REPORT_LIST_ID: 'REP', ADS_REPORT_KEY: 'r'.repeat(20), DB: { prepare, batch: async s => { for (const x of s) await x.run(); return []; } } };
db.exec(`CREATE TABLE ads_daily (account_id TEXT, campaign_id TEXT, date TEXT, campaign_name TEXT, currency TEXT, spend_cents INTEGER, impressions INTEGER, reach INTEGER, clicks INTEGER, partial INTEGER, fetched_at INTEGER,
  objective TEXT, link_clicks INTEGER DEFAULT 0, result_type TEXT, results INTEGER DEFAULT 0, actions TEXT, PRIMARY KEY(account_id,campaign_id,date));
  CREATE TABLE ads_accounts (account_id TEXT PRIMARY KEY, name TEXT, currency TEXT, updated_at INTEGER);
  INSERT INTO ads_accounts VALUES ('303','Tigaadsan Ad account','USD',1);`);
const ins = db.prepare("INSERT INTO ads_daily VALUES ('303',?,?,?,'USD',?,?,0,?,0,1,'OUTCOME_SALES',?, 'messages', ?, '{}')");
ins.run('bk', '2026-11-03', 'Sales Campaign - Binu Khalifa', 943, 3859, 41, 30, 6);
ins.run('bk', '2026-11-04', 'Sales Campaign - Binu Khalifa', 953, 6923, 48, 30, 6);
ins.run('dg', '2026-11-05', 'Sales Campaign - Deegan', 158, 986, 8, 5, 1);
ins.run('bk', '2026-10-30', 'Sales Campaign - Binu Khalifa', 999, 1, 1, 1, 1); // other month

let cards = {}, seq = 0, calls = [];
globalThis.fetch = async (u, o = {}) => { u = new URL(String(u)); const b = o.body ? JSON.parse(o.body) : {}; calls.push([o.method, u.pathname]);
  if (o.method === 'POST') { const id = 'c' + (++seq); cards[id] = { ...b }; return Response.json({ id }); }
  const id = u.pathname.split('/')[3]; if (!cards[id]) return new Response('gone', { status: 404 }); Object.assign(cards[id], b); return Response.json({ id }); };

// 1. month range
assert.deepEqual(monthRange('2026-11', '2026-12-02'), { ym: '2026-11', from: '2026-11-01', to: '2026-11-30', final: true, label: 'Nov 2026', labelSo: 'Nofembar 2026' });
assert.equal(monthRange('2026-12', '2026-12-02').to, '2026-12-02');

// 2. first run: guide + overview + 2 campaign cards
let r = await syncTrelloMonth(env, '2026-11');
assert.equal(r.cards, 4); assert.equal(Object.keys(cards).length, 4);
const byName = t => Object.values(cards).find(c => c.name && c.name.startsWith(t));
const bk = byName('📈 Nov 2026 · Sales Campaign - Binu Khalifa');
assert.ok(bk); assert.match(bk.desc, /\*\*Kharash:\*\* \$18\.96/); assert.match(bk.desc, /12 Wadahadal \(messages\)/); assert.match(bk.desc, /\$1\.58/);
assert.match(bk.desc, /2026-11-03 \| 9\.43 \| 3859 \| 41 \| 6/); assert.doesNotMatch(bk.desc, /2026-10-30/);
assert.match(bk.desc, /Tigaadsan Ad account/); assert.match(bk.desc, /bil dhammaatay/);
const ov = byName('🗂 Nov 2026'); assert.match(ov.name, /\$20\.54/); assert.match(ov.desc, /🏢 Tigaadsan Ad account/); assert.match(ov.desc, /Sales Campaign - Deegan/);
assert.match(byName('📘').desc, /Soo koobid/);

// 3. second run updates the same cards (no new cards)
db.prepare("UPDATE ads_daily SET spend_cents=1000 WHERE campaign_id='dg'").run();
r = await syncTrelloMonth(env, '2026-11'); assert.equal(Object.keys(cards).length, 4);
assert.match(byName('📈 Nov 2026 · Sales Campaign - Deegan').desc, /\$10\.00/);

// 4. a card deleted in Trello is recreated
const dgId = Object.keys(cards).find(k => cards[k].name.includes('Deegan')); delete cards[dgId];
await syncTrelloMonth(env, '2026-11'); assert.ok(byName('📈 Nov 2026 · Sales Campaign - Deegan'));

// 5. endpoint: auth + month param; not configured → message
assert.equal((await w.fetch(new Request('https://x.test/ads/trello?key=bad'), env, {})).status, 401);
const j = await (await w.fetch(new Request(`https://x.test/ads/trello?key=${'r'.repeat(20)}&month=2026-11`), env, {})).json();
assert.equal(j.result.month, '2026-11');
assert.equal(await syncTrelloMonth({ ...env, TRELLO_REPORT_LIST_ID: '' }, '2026-11'), null);

console.log('Trello monthly: 5 checks passed (month range, guide+overview+campaign cards with KPIs/daily, update in place, recreate deleted, endpoint)');
