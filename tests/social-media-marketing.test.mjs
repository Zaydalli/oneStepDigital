// Run with BASE_URL=http://localhost:3000 node --test tests/social-media-marketing.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
const base = process.env.BASE_URL || 'http://localhost:3000';
const canonical = 'https://www.onestepdigital.co';
const en = '/social-media-marketing';
const so = '/so/social-media-marketing';
async function get(path) { const response = await fetch(base + path); return {status:response.status, html:await response.text()}; }
for (const [path, lang, heading] of [[en,'en','Social Media Marketing in Mogadishu'],[so,'so','Suuqgeynta Baraha Bulshada ee Muqdisho']]) {
  test(`renders ${lang} service page with crawlable content, local canonical and language equivalents`, async()=>{
    const {status,html}=await get(path);
    assert.equal(status,200);
    assert.match(html,new RegExp(`<h1[^>]*>[^<]*${heading}`,'i'));
    assert.ok(html.includes(`rel="canonical" href="${canonical}${path}"`),'self canonical missing');
    for (const [code, target] of [['en',en],['so',so]]) {
      assert.ok(html.includes(`hrefLang="${code}" href="${canonical}${target}"`) || html.includes(`hreflang="${code}" href="${canonical}${target}"`),'missing '+code+' alternate');
    }
    const other = lang === 'en' ? so : en;
    assert.ok(new RegExp(`<a[^>]*href="${other}"`).test(html), 'missing crawlable language switch link');
    assert.ok(html.includes('href="/work"'),'missing portfolio link');
    assert.ok(html.includes('href="/#pricing"'),'missing package link');
    assert.ok(html.includes('binu-hp15.jpg'), 'new Binu Khalifa poster missing');
    assert.ok(!/ugbaad/i.test(html), 'unapproved client material remains');
    assert.ok(html.includes('marketing-tigaadsan'), 'user supplied poster missing');
    assert.ok(!html.includes('id="marketing-work"'), 'duplicate work section remains');
    assert.ok(html.includes('marketing-hero-visual'), 'visual hero missing');
    assert.ok(html.includes('https://wa.me/252615894875'));
  });
}
test('both public language equivalents are discoverable in sitemap',async()=>{
  const {status,html}=await get('/sitemap.xml'); assert.equal(status,200);
  assert.ok(html.includes(`<loc>${canonical}${en}</loc>`)); assert.ok(html.includes(`<loc>${canonical}${so}</loc>`));
  assert.ok(html.includes(`<loc>${canonical}/work</loc>`));
});
test('homepage links directly to service and retains original hero',async()=>{
  const {status,html}=await get('/'); assert.equal(status,200);
  assert.ok(html.includes(`href="${en}"`)); assert.match(html,/Stop Losing Customers/);
});

test('withdrawn client has no public portfolio page, asset, sitemap entry or link', async()=>{
  for (const path of ['/work/ugbaad-mall','/media/work/ugbaad-mall.jpg','/media/work/marketing-ugbaad.png']) {
    const {status}=await get(path); assert.equal(status,404,path);
  }
  for (const path of ['/','/work','/sitemap.xml','/social-media-marketing','/so/social-media-marketing']) {
    const {status,html}=await get(path); assert.equal(status,200,path); assert.ok(!/ugbaad/i.test(html),path);
  }
});
test('Binu uses supplied HP 15 artwork and identifies historical offer', async()=>{
  const {status,html}=await get('/work/binu-khalifa-computers');
  assert.equal(status,200);
  assert.ok(html.includes('/media/work/binu-hp15.jpg'));
  assert.ok(html.includes('Historical promotional artwork'));
  assert.ok(html.includes('not a current offer'));
  assert.equal((await fetch(base+'/media/work/binu-hp15.jpg')).status,200);
});
