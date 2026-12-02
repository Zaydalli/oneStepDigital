// Tests for the quote-approval flow: bot brief → Trello card → team writes QIIMAHA → Abas approves → customer gets the price.
// Uses Node's built-in SQLite as a real D1 stand-in.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
const { default: w } = await import('./worker.js');
const { parseQuote, quoteMessage } = await import('./whatsapp.js');

function d1() {
  const db = new DatabaseSync(':memory:');
  const prepare = sql => ({ sql, args: [], bind(...a) { this.args = a; return this; },
    async run() { const r = db.prepare(sql).run(...this.args); return { meta: { changes: r.changes } }; },
    async first() { return db.prepare(sql).get(...this.args) ?? null; },
    async all() { return { results: db.prepare(sql).all(...this.args) }; } });
  return { db, prepare, batch: async s => { for (const x of s) await x.run(); return []; } };
}

const SECRET = 's';
const env = { AI_ENABLED: 'true', GEMINI_API_KEY: 'g', WA_APP_SECRET: SECRET, WA_VERIFY_TOKEN: 'v', WA_TOKEN: 'wt', WA_PHONE_NUMBER_ID: '123',
  TRELLO_KEY: 'tk', TRELLO_TOKEN: 'tt', TRELLO_LIST_ID: 'NEW', TRELLO_APPROVED_LIST_ID: 'OK', TRELLO_SENT_LIST_ID: 'SENT', TRELLO_APPROVER: 'abas', DB: d1() };

let geminiText = '', sent = [], comments = [], moves = [], cardSeq = 0;
let board = {};      // card id → { desc, list, movedBy }
globalThis.fetch = async (u, o = {}) => {
  u = new URL(String(u));
  if (u.host.includes('generativelanguage')) { const t = Array.isArray(geminiText) ? geminiText.shift() : geminiText; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })); }
  if (u.host === 'graph.facebook.com') { sent.push(JSON.parse(o.body)); return new Response('{}'); }
  if (u.host === 'api.trello.com') {
    const p = u.pathname, m = o.method || 'GET';
    if (m === 'POST' && p === '/1/cards') { const id = 'c' + (++cardSeq), b = JSON.parse(o.body); board[id] = { desc: b.desc, list: b.idList }; return Response.json({ id }); }
    if (m === 'GET' && p === '/1/lists/OK/cards') return Response.json(Object.entries(board).filter(([, c]) => c.list === 'OK').map(([id, c]) => ({ id, desc: c.desc })));
    let mm;
    if ((mm = p.match(/^\/1\/cards\/(\w+)\/actions$/)) && m === 'GET') return Response.json([{ memberCreator: { username: board[mm[1]].movedBy } }]);
    if ((mm = p.match(/^\/1\/cards\/(\w+)\/actions\/comments$/))) { comments.push([mm[1], u.searchParams.get('text')]); return Response.json({}); }
    if ((mm = p.match(/^\/1\/cards\/(\w+)$/)) && m === 'PUT') { board[mm[1]].list = u.searchParams.get('idList'); moves.push(mm[1]); return Response.json({}); }
  }
  throw new Error('unexpected fetch ' + m + ' ' + u);
};
async function post(payload) {
  const body = JSON.stringify(payload), jobs = [];
  await w.fetch(new Request('https://x.test/whatsapp', { method: 'POST', headers: { 'X-Hub-Signature-256': 'sha256=' + createHmac('sha256', SECRET).update(body).digest('hex') }, body }), env, { waitUntil: p => jobs.push(p) });
  await Promise.all(jobs);
}
const msg = (id, text, from) => ({ entry: [{ changes: [{ value: { messages: [{ id, from, type: 'text', text: { body: text } }] } }] }] });
async function cron() { const jobs = []; await w.scheduled({ cron: '*/5 * * * *' }, env, { waitUntil: p => jobs.push(p) }); await Promise.all(jobs); }
const approve = (id, by = 'abas') => { board[id].list = 'OK'; board[id].movedBy = by; };

// 1. Parser
assert.deepEqual(parseQuote('x\n**QIIMAHA:** $450\nXUSUUS: 2 toddobaad'), { price: '$450', note: '2 toddobaad' });
assert.equal(parseQuote('QIIMAHA: $___'), null, 'template placeholder is not a price');
assert.equal(parseQuote('no price here'), null);
assert.match(quoteMessage('Website', '$450', ''), /Website.*\n\n💰 \*Qiimaha:\* \$450/s);

// 2. Bot brief → card in "Cusub" with how-to, quote recorded
geminiText = 'Mahadsanid! Kooxdu xigashada ayay kuu diyaarinaysaa.\n[[QUOTE]]{"service":"Website","business":"Jazeera","summary":"5 bog","details":"-"}';
await post(msg('m1', 'website rabaa', '252611111111'));
assert.equal(board.c1.list, 'NEW'); assert.match(board.c1.desc, /QIIMAHA: \$___/);
const sentAfterBrief = sent.length;

// 3. Card not approved yet → nothing sent
await cron(); assert.equal(sent.length, sentAfterBrief);

// 4. Approved but no price written → one warning comment, nothing sent, no repeat warning
approve('c1'); await cron(); await cron();
assert.equal(sent.length, sentAfterBrief); assert.equal(comments.length, 1); assert.match(comments[0][1], /QIIMAHA/);

// 5. Moved by someone other than Abas → warning, nothing sent
board.c1.desc += '\nQIIMAHA: $450\nXUSUUS: 2 toddobaad gudahood'; board.c1.movedBy = 'intern';
await cron(); assert.equal(sent.length, sentAfterBrief); assert.match(comments.at(-1)[1], /abas/);

// 6. Abas approves → customer gets the price once, card commented + moved to "La diray"
board.c1.movedBy = 'abas'; await cron(); await cron();
assert.equal(sent.length, sentAfterBrief + 1);
assert.equal(sent.at(-1).to, '252611111111'); assert.equal(sent.at(-1).type, 'text');
assert.match(sent.at(-1).text.body, /\$450/); assert.match(sent.at(-1).text.body, /2 toddobaad/);
assert.equal(board.c1.list, 'SENT'); assert.match(comments.at(-1)[1], /✅/);
// the bot remembers what it sent (so follow-up questions have context)
assert.ok(env.DB.db.prepare("SELECT 1 FROM wa_messages WHERE role='assistant' AND text LIKE '%$450%'").get());

// 7. Customer silent > 24h → no free-form text; team told to send manually (no template configured)
geminiText = 'Waan kuu diyaarinaynaa.\n[[QUOTE]]{"service":"Logo","business":"Bakery"}';
await post(msg('m2', 'logo rabaa', '252622222222'));
env.DB.db.prepare("UPDATE wa_messages SET created_at = created_at - 25*3600*1000 WHERE phone='252622222222'").run();
board.c2.desc += '\nQIIMAHA: $120'; approve('c2');
const b7 = sent.length; await cron();
assert.equal(sent.length, b7); assert.match(comments.at(-1)[1], /24 saac.*wa\.me\/252622222222/s);

// 8. …with an approved template configured → template message is used instead
env.DB.db.prepare("UPDATE wa_quotes SET status='pending' WHERE card_id='c2'").run();
env.WA_QUOTE_TEMPLATE = 'xigasho_diyaar'; await cron();
assert.equal(sent.at(-1).type, 'template'); assert.equal(sent.at(-1).template.name, 'xigasho_diyaar');
assert.deepEqual(sent.at(-1).template.components[0].parameters.map(p => p.text), ['Logo', '$120']);

// 9. Cards in the approved list that the bot didn't create are ignored
board.manual = { desc: 'QIIMAHA: $1', list: 'OK', movedBy: 'abas' }; const b9 = sent.length; await cron(); assert.equal(sent.length, b9);

// 10. With Abas's PRICE_GUIDE the bot drafts the price on the card; customer never sees it until approval
env.PRICE_GUIDE = 'Website: $60 bog kasta. Booking: $100. Domain+hosting: $50/sano.';
const draftSeen = sent.length;
geminiText = ['Mahadsanid! Kooxdu qiimaha ayay diyaarinaysaa, ansixin kadib ayaa laguu soo diri doonaa.\n[[QUOTE]]{"service":"Website","business":"Hotel Sahal","summary":"5 bog + booking","details":"5 bog, booking, domain ma haysto"}',
  '{"price":"$450","breakdown":"5 bog: $300; Booking: $100; Domain+hosting: $50","missing":""}'];
await post(msg('m3', 'haa waa sax', '252644444444'));
const c3 = Object.keys(board).at(-1);
assert.match(board[c3].desc, /^### 🤖 Qiyaas AI/m); assert.match(board[c3].desc, /^QIIMAHA: \$450$/m); assert.match(board[c3].desc, /Booking: \$100/);
assert.equal(sent.length, draftSeen + 1); assert.doesNotMatch(sent.at(-1).text.body, /450/, 'draft price must not reach the customer before approval');
approve(c3); await cron();
assert.match(sent.at(-1).text.body, /\$450/); assert.doesNotMatch(sent.at(-1).text.body, /Booking: \$100/, 'internal breakdown is not sent');
// 11. Abas edits the draft before approving → edited price is sent
geminiText = ['ok\n[[QUOTE]]{"service":"Website","business":"Cafe"}', '{"price":"$300","breakdown":"x"}'];
await post(msg('m4', 'haa', '252655555555'));
const c4 = Object.keys(board).at(-1);
board[c4].desc = board[c4].desc.replace('QIIMAHA: $300', 'QIIMAHA: $280'); approve(c4); await cron();
assert.match(sent.at(-1).text.body, /\$280/);
// 12. Bad AI output → falls back to the manual "QIIMAHA: $___" card
geminiText = ['ok\n[[QUOTE]]{"service":"Logo"}', 'sorry I cannot'];
await post(msg('m5', 'haa', '252666666666'));
assert.match(board[Object.keys(board).at(-1)].desc, /QIIMAHA: \$___/);

console.log('Quotes: 12 checks passed (parser, brief→card, waits for approval, missing price, wrong approver, send once+move, 24h window, template, foreign cards, AI draft hidden until approval, Abas edit wins, bad draft → manual)');

// 13. AI down → polite reply, only a short pause (bot returns by itself), no Trello card
{
  const cardsBefore = Object.keys(board).length, s0 = sent.length;
  geminiText = ''; // empty answer = AI unavailable
  await post(msg('m6', 'salaan', '252677777777'));
  assert.equal(sent.length, s0 + 1); assert.equal(Object.keys(board).length, cardsBefore);
  const until = env.DB.db.prepare("SELECT until FROM wa_pause WHERE phone='252677777777'").get().until;
  assert.ok(until - Date.now() < 16 * 60 * 1000, 'AI outage pause must be short');
}
// 14. Old messages (>24h) are not sent to the AI as context
{
  env.DB.db.prepare("INSERT INTO wa_messages VALUES ('old','252688888888','user','qof ila hadla u wareeji',?)").run(Date.now() - 48 * 3600 * 1000);
  let seenBody = '';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (u, o) => { if (String(u).includes('generativelanguage')) seenBody = o.body; return realFetch(u, o); };
  geminiText = 'Salaan! Sideen kuu caawin karaa?';
  await post(msg('m7', 'salaan', '252688888888'));
  globalThis.fetch = realFetch;
  assert.doesNotMatch(seenBody, /u wareeji/); assert.match(sent.at(-1).text.body, /Salaan/);
}
console.log('Quotes: +2 checks passed (AI outage short pause, 24h context window)');
