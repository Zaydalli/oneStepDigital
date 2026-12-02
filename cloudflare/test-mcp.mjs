// Claude remote MCP: secret path, initialize, tools/list, tools/call (read-only), notifications, unknown tool.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
const { default: w } = await import('./worker.js');
const { localToday } = await import('./ads.js');
const db = new DatabaseSync(':memory:');
const prepare = sql => ({ args: [], bind(...a) { this.args = a; return this; },
  async run() { db.prepare(sql).run(...this.args); return {}; }, async first() { return db.prepare(sql).get(...this.args) ?? null; },
  async all() { return { results: db.prepare(sql).all(...this.args) }; } });
const env = { ADS_MCP_KEY: 'm'.repeat(20), DB: { prepare, batch: async s => { for (const x of s) await x.run(); return []; } } };
const today = localToday();
const post = (path, body) => w.fetch(new Request('https://x.test' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify(body) }), env, {});
const P = '/mcp/' + env.ADS_MCP_KEY;

assert.equal((await post('/mcp/wrong-wrong-wrong', { jsonrpc: '2.0', id: 1, method: 'initialize' })).status, 404);
assert.equal((await post('/mcp/x', {})).status, 404);
const init = await (await post(P, { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'claude' } } })).json();
assert.equal(init.result.protocolVersion, '2025-06-18'); assert.ok(init.result.capabilities.tools);
assert.equal((await post(P, { jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
const list = await (await post(P, { jsonrpc: '2.0', id: 2, method: 'tools/list' })).json();
assert.deepEqual(list.result.tools.map(t => t.name), ['get_ads_report']); assert.equal(list.result.tools[0].annotations.readOnlyHint, true);
// seed data via the ads table
await w.fetch(new Request('https://x.test/ads/openapi.json'), env, {});
db.exec(`CREATE TABLE IF NOT EXISTS ads_daily (account_id TEXT, campaign_id TEXT, date TEXT, campaign_name TEXT, currency TEXT, spend_cents INTEGER, impressions INTEGER, reach INTEGER, clicks INTEGER, partial INTEGER, fetched_at INTEGER, PRIMARY KEY(account_id,campaign_id,date))`);
db.prepare("INSERT INTO ads_daily (account_id,campaign_id,date,campaign_name,currency,spend_cents,impressions,reach,clicks,partial,fetched_at) VALUES ('303','c1',?,'Binu Khalifa','USD',1896,10782,9000,89,1,1)").run(today);
const call = await (await post(P, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_ads_report', arguments: {} } })).json();
assert.match(call.result.content[0].text, /REPORT GUIDE/); assert.match(call.result.content[1].text, /Binu Khalifa \| act_303 \| [^|]* \| 18\.96 \| /); assert.equal(call.result.structuredContent.totals.spend, 18.96);
const bad = await (await post(P, { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'delete_everything' } })).json();
assert.ok(bad.error);
assert.equal((await w.fetch(new Request('https://x.test' + P), env, {})).status, 405);
console.log('MCP: 7 checks passed (secret path, initialize, notification 202, tools/list read-only, tools/call data, unknown tool, GET 405)');
