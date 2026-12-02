// Website chat quote flow: interview answer with [[QUOTE]] → Trello card + session; approval → inbox + one-click WhatsApp link.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
const { default: w } = await import('./worker.js');
const { normalizePhone } = await import('./whatsapp.js');

const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE messages (id TEXT PRIMARY KEY, session TEXT, role TEXT, text TEXT, created_at INTEGER)");
db.exec("CREATE TABLE wa_quotes (card_id TEXT PRIMARY KEY, phone TEXT NOT NULL, service TEXT, status TEXT NOT NULL, note TEXT, created_at INTEGER NOT NULL, sent_at INTEGER)"); // old schema → migration path
const prepare = sql => ({ args: [], bind(...a) { this.args = a; return this; },
  async run() { const r = db.prepare(sql).run(...this.args); return { meta: { changes: r.changes } }; },
  async first() { return db.prepare(sql).get(...this.args) ?? null; },
  async all() { return { results: db.prepare(sql).all(...this.args) }; } });
const env = { CHAT_SECRET: 'cs', AI_ENABLED: 'true', GEMINI_API_KEY: 'g', TRELLO_KEY: 'k', TRELLO_TOKEN: 't', TRELLO_LIST_ID: 'NEW', TRELLO_APPROVED_LIST_ID: 'OK', TRELLO_SENT_LIST_ID: 'SENT',
  PRICE_GUIDE: 'Website 5 bog: $250', WA_TOKEN: 'wt', WA_PHONE_NUMBER_ID: '1', DB: { prepare, batch: async s => { for (const x of s) await x.run(); return []; } } };

let gem = [], board = {}, comments = [], waSent = 0, seq = 0;
globalThis.fetch = async (u, o = {}) => {
  u = new URL(String(u));
  if (u.host.includes('generativelanguage')) return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: gem.shift() }] } }] }));
  if (u.host === 'graph.facebook.com') { waSent++; return new Response('{}'); }
  const p = u.pathname, m = o.method || 'GET'; let mm;
  if (m === 'POST' && p === '/1/cards') { const id = 'w' + (++seq), b = JSON.parse(o.body); board[id] = { ...b, list: b.idList }; return Response.json({ id }); }
  if (p === '/1/lists/OK/cards') return Response.json(Object.entries(board).filter(([, c]) => c.list === 'OK').map(([id, c]) => ({ id, desc: c.desc })));
  if ((mm = p.match(/^\/1\/cards\/(\w+)\/actions\/comments$/))) { comments.push(u.searchParams.get('text')); return Response.json({}); }
  if ((mm = p.match(/^\/1\/cards\/(\w+)$/)) && m === 'PUT') { board[mm[1]].list = u.searchParams.get('idList'); return Response.json({}); }
  throw new Error('unexpected ' + m + ' ' + u);
};
const call = (path, body) => w.fetch(new Request('https://x.test' + path, { method: 'POST', headers: { Authorization: 'Bearer cs' }, body: JSON.stringify(body) }), env, { waitUntil() {} }).then(r => r.json());
const SESSION = 'abcdefghijklmnopqrstuvwxyz123456';

// 1. phone normalisation
assert.equal(normalizePhone('061 5894875'), '252615894875'); assert.equal(normalizePhone('+252 61 589 4875'), '252615894875');
assert.equal(normalizePhone('615894875'), '252615894875'); assert.equal(normalizePhone('abc'), null);

// 2. normal answer: no card, quote=false
gem = ['Duubis waa $225 bishii.'];
let r = await call('/chat', { message: 'qiimaha', session: SESSION });
assert.equal(r.quote, false); assert.equal(Object.keys(board).length, 0);

// 3. confirmed brief → marker hidden from visitor, card with AI draft, quote=true
gem = ['Mahadsanid Ali! Kooxda ayaa qiimaha kuu diyaarinaysa.\n[[QUOTE]]{"service":"Website","business":"Baraada Restaurant","name":"Ali","phone":"0615 111 222","summary":"4 bog + EVC","details":"menu, EVC, domain"}',
       '{"price":"$460","breakdown":"4 bog $250; EVC $150; domain $60"}'];
r = await call('/chat', { message: 'haa sax', session: SESSION, history: [{ role: 'user', text: 'website rabaa, Baraada Restaurant' }, { role: 'user', text: 'Ali, 0615 111 222' }] });
assert.equal(r.quote, true); assert.doesNotMatch(r.reply, /QUOTE|\{/);
const card = board.w1; assert.equal(card.list, 'NEW');
assert.match(card.name, /Website – Baraada Restaurant/); assert.match(card.desc, /🌐 Website chat/); assert.match(card.desc, /QIIMAHA: \$460/); assert.match(card.desc, /wa\.me\/252615111222/);

// 4. nothing in the inbox before approval
assert.deepEqual((await call('/inbox', { session: SESSION })).messages, []);

// 5. approve → inbox message (once), one-click WhatsApp link for the team, card moved, no Cloud API send
board.w1.list = 'OK';
await w.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: p => p });
await new Promise(res => setTimeout(res, 50));
assert.equal(waSent, 0, 'web quotes are not sent through the WhatsApp test number');
assert.equal(board.w1.list, 'SENT');
assert.match(comments.at(-1), /wa\.me\/252615111222\?text=Salaan%20Ali/); assert.match(comments.at(-1), /%24460/);
let inbox = (await call('/inbox', { session: SESSION })).messages;
assert.equal(inbox.length, 1); assert.match(inbox[0], /Salaan Ali/); assert.match(inbox[0], /\$460/);
assert.deepEqual((await call('/inbox', { session: SESSION })).messages, [], 'shown once');

// 6. other sessions see nothing; bad session rejected
assert.deepEqual((await call('/inbox', { session: 'zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz' })).messages, []);
const bad = await w.fetch(new Request('https://x.test/inbox', { method: 'POST', headers: { Authorization: 'Bearer cs' }, body: '{"session":"x"}' }), env, {});
assert.equal(bad.status, 400);

// 7. no phone given → still a card; comment says it will show on the website
gem = ['Mahadsanid!\n[[QUOTE]]{"service":"Logo","business":"Cafe Xamar","name":"Hodan"}', '{"price":"$80","breakdown":"Logo $80"}'];
await call('/chat', { message: 'haa', session: 'bcdefghijklmnopqrstuvwxyz1234567' });
board.w2.list = 'OK'; await w.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: p => p }); await new Promise(res => setTimeout(res, 50));
assert.match(comments.at(-1), /lambar ma bixin/);
assert.equal((await call('/inbox', { session: 'bcdefghijklmnopqrstuvwxyz1234567' })).messages.length, 1);

// 8. AI invents name/business and uses OneStep's own number → all dropped, card still created
gem = ['Mahadsanid!\n[[QUOTE]]{"service":"Website","business":"Xarunta Aqoonbile","name":"Axmed","phone":"+252615894875"}', '{"price":"$900","breakdown":"x"}'];
r = await call('/chat', { message: 'haa waa isaga', session: 'cdefghijklmnopqrstuvwxyz12345678', history: [{ role: 'user', text: 'website e-learning ah ayaan rabaa' }] });
const c3 = board['w' + seq];
assert.doesNotMatch(c3.name, /Aqoonbile|Axmed/); assert.doesNotMatch(c3.desc, /wa\.me\/252615894875/); assert.match(c3.desc, /lambar lama bixin/);
// 9. a number the visitor really typed (local format) is kept; ** markdown stripped from reply
gem = ['**Mahadsanid** Hodan!\n[[QUOTE]]{"service":"Logo","business":"Hodan Shop","name":"Hodan","phone":"0617 123 456"}', '{"price":"$80","breakdown":"Logo"}'];
r = await call('/chat', { message: 'haa', session: 'defghijklmnopqrstuvwxyz123456789', history: [{ role: 'user', text: 'magacaygu waa Hodan, Hodan Shop, lambarkaygu 0617 123 456' }] });
assert.doesNotMatch(r.reply, /\*\*/); assert.match(board['w' + seq].desc, /wa\.me\/252617123456/); assert.match(board['w' + seq].name, /Hodan Shop/);

console.log('Web quotes: 9 checks passed (phone format, normal answer, brief→card+draft, hidden until approval, approve→inbox once + wa.me link, isolation, no-phone, invented name/business/OneStep number dropped, real number kept + no markdown)');
