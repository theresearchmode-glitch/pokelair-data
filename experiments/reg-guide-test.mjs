// The Reg M-D guide (/reg-m-d, Dec 2; app/reg-guide.mjs through app/static-pages.mjs). Run after a public build:
//   node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public && node experiments/reg-guide-test.mjs
// Checks: the page exists, is in the sitemap and _redirects, with its own title, description, canonical and JSON-LD; every new Pokémon
// (data/md-add.json) is linked to its page and that page exists; every new item (regmd-items minus regmc-items) is named with a picture
// that exists; dates from regulation.json; the new Abilities and the Dec 2 patch (the same list as experiments/apply-dec2-patch.mjs);
// no "M-C" outside the one note that says the ratings are still M-C's; no inline script the CSP doesn't hash; served like Cloudflare,
// no horizontal scroll, no page error and no missing file at 320/390/768/1024/1440 in light and dark; the new Pokémon start on the
// first screen at 1440x900 and the content stays within 4 screens there; the links are in the HTML (script off).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import crypto from 'node:crypto'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url))), D = path.join(ROOT, 'app/dist');
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) fails++; };
const rd = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : '';
const slug = n => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const unent = s => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const html = rd('app/dist/reg-m-d.html'), sm = rd('app/dist/sitemap.xml'), guide = JSON.parse(rd('app/shared/reg-md-guide.json') || '{}');
const reg = (JSON.parse(rd('regulation.json') || '{}').regs || {})['M-D'] || {};
ok(html.length > 1000, `dist/reg-m-d.html exists (${(html.length / 1024).toFixed(0)} KB)`);
if (!html) { console.log('reg-guide-test: no page, nothing more to check'); process.exit(1); }
const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '', text = unent(main.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

// 1. address, sitemap, head
ok(sm.includes('<loc>https://nastyplot.org/reg-m-d</loc>'), '/reg-m-d is in the sitemap');
ok(rd('app/dist/_redirects').includes('/reg-m-d/ /reg-m-d 301'), '/reg-m-d/ redirects to /reg-m-d');
ok((html.match(/<link rel="canonical"/g) || []).length === 1 && html.includes('<link rel="canonical" href="https://nastyplot.org/reg-m-d">') && html.includes('<meta property="og:url" content="https://nastyplot.org/reg-m-d">'), 'one canonical and og:url, both https://nastyplot.org/reg-m-d');
const title = unent((html.match(/<title>([^<]*)<\/title>/) || [])[1] || ''), desc = unent((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
ok(/^Pokémon Champions Regulation M-D\b/.test(title) && title.length <= 65 && !/<meta name="robots"/.test(html), `own title, indexable ("${title}")`);
ok(desc.length > 80 && desc.length <= 200 && /Reg M-D/.test(desc) && !/M-C/.test(desc), `own description, ${desc.length} characters ("${desc.slice(0, 60)}...")`);
let ld = null; try { ld = JSON.parse(unent((html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1] || '').replace(/\\u003c/g, '<')); } catch (e) {}
const types = ld && ld['@graph'] ? ld['@graph'].map(x => x['@type']) : [], list = ld && ld['@graph'] ? ld['@graph'].find(x => x['@type'] === 'ItemList') : null;
ok(['WebPage', 'BreadcrumbList', 'ItemList'].every(t => types.includes(t)), `JSON-LD: ${types.join(', ') || 'none'}`);
const wp = ld && ld['@graph'] ? ld['@graph'].find(x => x['@type'] === 'WebPage') : null, lastmod = ((sm.match(/<loc>https:\/\/nastyplot\.org\/reg-m-d<\/loc><lastmod>([^<]+)/) || [])[1]);
ok(wp && wp.url === 'https://nastyplot.org/reg-m-d' && wp.dateModified === lastmod, `JSON-LD WebPage url and dateModified match the sitemap (${wp && wp.dateModified} / ${lastmod})`);

// 2. the new Pokémon
const adds = JSON.parse(rd('data/md-add.json') || '[]').map(a => a.n), hrefs = new Set([...main.matchAll(/href="\/pokemon\/([a-z0-9-]+)"/g)].map(m => m[1]));
const notLinked = adds.filter(n => !hrefs.has(slug(n))), noPage = adds.filter(n => !fs.existsSync(path.join(D, 'pokemon', slug(n) + '.html')));
ok(adds.length >= 30 && !notLinked.length, `every new Pokémon (${adds.length}, data/md-add.json) is linked to its page (missing: ${notLinked.join(', ') || 'none'})`);
ok(!noPage.length, `every linked new Pokémon page exists (missing: ${noPage.join(', ') || 'none'})`);
const cards = [...main.matchAll(/<a href="\/pokemon\/([a-z0-9-]+)" class="k-card[^"]*"[^>]*>[\s\S]*?<img class="k-art" src="([^"]+)"/g)];
ok(cards.length === adds.length && cards.every(m => /\.webp$/.test(m[2])), `each new Pokémon is a card with its picture (${cards.length} cards)`);
ok(list && list.numberOfItems === adds.length && list.itemListElement.every(x => /^https:\/\/nastyplot\.org\/pokemon\/[a-z0-9-]+$/.test(x.url)), `JSON-LD ItemList lists the ${adds.length} new Pokémon pages`);
for (const m of ['Heatran-Mega', 'Tatsugiri-Curly-Mega', 'Tatsugiri-Droopy-Mega', 'Tatsugiri-Stretchy-Mega', 'Latias-Mega', 'Latios-Mega']) ok(hrefs.has(slug(m)), `the new Mega ${m} is linked`);

// 3. the new items, with pictures
const items = (f => f.split('\n').map(s => s.trim()).filter(Boolean))(rd(reg.items || 'data/regmd-items.txt')), was = new Set(rd('data/regmc-items.txt').split('\n').map(s => s.trim()));
const newItems = items.filter(n => !was.has(n)), imgOf = n => { const m = main.match(new RegExp(`<img class="rg-itp" src="([^"]+)"[^>]*>\\s*<div class="rg-itw"><h4 class="rg-itn u">${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h4>`)); return m ? m[1] : ''; };
const picFile = src => { const f = decodeURIComponent(src).replace(/^(\.\.\/src\/v2\/|\/)?art\//, ''); return [path.join(ROOT, 'app/src/v2/art', f), path.join(D, 'art', f)].some(x => fs.existsSync(x)); };
const noPic = newItems.filter(n => !imgOf(n) || !picFile(imgOf(n)));
ok(newItems.length >= 12 && !noPic.length, `every new item (${newItems.length}) is named with a picture file that exists (missing: ${noPic.join(', ') || 'none'})`);
for (const n of ['Choice Band', 'Choice Specs', 'Assault Vest', 'Weakness Policy', 'Heatranite', 'Tatsugirinite', 'Latiasite', 'Latiosite']) ok(newItems.includes(n) && text.includes(n), `${n} is on the page`);

// 4. dates, abilities, patch
ok(reg.since === '2026-12-02' && text.includes('Dec 2, 2026') && text.includes('Mar 3, 2027') && /Day \d+ of \d+|Starts soon/.test(text), 'dates from regulation.json (Dec 2, 2026 to Mar 3, 2027) and the Day N line');
for (const a of ['Special Order', 'Water Compaction', 'Battle Bond', 'Commander']) ok(text.includes(a), `new Ability ${a} is listed`);
const IT = (l => l ? JSON.parse(l.slice(16).replace(/;\s*$/, '')) : {ab: {}})(rd('app/src/data/info-text.js').split('\n').find(x => x.startsWith('const INFO_TEXT=')));
ok(['Special Order', 'Water Compaction', 'Flash Fire', 'Stalwart'].every(a => IT.ab[a] && text.includes(IT.ab[a])), 'Ability lines are the INFO_TEXT lines (Special Order, Water Compaction, Flash Fire, Stalwart)');
ok(/Rock Slide[\s\S]{0,120}90% → to 95%[\s\S]{0,80}30% → to 20%/.test(text.replace(/\s+/g, ' ')), 'Rock Slide: accuracy 90% → 95%, flinch 30% → 20%');
ok(['Screech', 'Steel Wing', 'Metal Sound', 'Frost Breath'].every(m => new RegExp(m + '[^%]{0,80}\\d+% → to 100%').test(text)), 'Screech, Steel Wing, Metal Sound and Frost Breath reach 100% accuracy');
const ap = rd('experiments/apply-dec2-patch.mjs'), nm = (ap.match(/const NEW_MOVES = (\{[\s\S]*?\n\});/) || [])[1];
let theirs = null; try { theirs = Function('return ' + nm)(); } catch (e) {}
ok(theirs && JSON.stringify(theirs) === JSON.stringify(guide.patch && guide.patch.learn), 'the guide\'s newly learned moves are apply-dec2-patch.mjs NEW_MOVES, word for word');

// 5. no M-C leftovers (only the one note that says ratings are still M-C's)
const noNote = unent(main.replace(/<p class="rg-note">[\s\S]*?<\/p>/, '').replace(/<[^>]+>/g, ' ')).replace(/\u2011/g, '-');
ok(!/M-C/.test(noNote) && !/M-C/.test(title), `no "M-C" outside the ratings note (found: ${(noNote.match(/.{0,30}M-C.{0,30}/) || ['none'])[0]})`);
ok(/<h1[^>]*>[^<]*M\u2011D/.test(main), 'the headline keeps "M-D" on one line (non-breaking hyphen)');

// 6. CSP
const csp = (rd('app/dist/_headers').match(/Content-Security-Policy: ([^\n]*)/) || [])[1] || '';
const unhashed = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m => !/\bsrc\s*=/i.test(m[1]) && !/type="application\/ld\+json"/i.test(m[1]))
  .filter(m => !csp.includes(`'sha256-${crypto.createHash('sha256').update(m[2], 'utf8').digest('base64')}'`)).length;
ok(!!csp && unhashed === 0 && !/<script src="\/v2\.js/.test(html), `no inline script the CSP doesn't hash (${unhashed}); the app script is not loaded`);

// 7. in a browser, served like Cloudflare
const isFile = f => fs.existsSync(f) && fs.statSync(f).isFile();
const T = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp'};
const srv = http.createServer((q, s) => { const p = decodeURIComponent(q.url.split('?')[0]).replace(/(.)\/+$/, '$1'); let f = path.join(D, p === '/' ? 'index.html' : p), st = 200;
  if (!f.startsWith(D)) f = ''; else if (!isFile(f)) f = isFile(f + '.html') ? f + '.html' : '';
  const am = p.match(/\/(?:src\/v2\/)?(art(?:-s)?)\/(.+)$/); if (!f && am) { const a = path.join(ROOT, 'app/src/v2', am[1], am[2]); if (isFile(a)) f = a; } /* the pictures: public-site.mjs copies art/ and art-s/ to the site; a test build reads them from src */
  if (!f) { st = 404; f = path.join(D, '404.html'); }
  s.writeHead(st, {'content-type': T[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}`;
const {chromium} = await import('playwright'); const b = await chromium.launch();
try {
  { const c = await b.newContext({javaScriptEnabled: false}), q = await c.newPage(); const r = await q.goto(U + '/reg-m-d');
    const n = await q.evaluate(() => new Set([...document.querySelectorAll('#main a[href^="/pokemon/"]')].map(a => a.getAttribute('href'))).size);
    ok(r.status() === 200 && n >= adds.length, `script off: status ${r.status()}, ${n} Pokémon links in the HTML`); await c.close(); }
  const bad = [];
  for (const w of [320, 390, 768, 1024, 1440]) for (const scheme of ['light', 'dark']) {
    const c = await b.newContext({viewport: {width: w, height: w >= 1000 ? 900 : 844}, colorScheme: scheme}), q = await c.newPage(), errs = [], miss = [];
    q.on('pageerror', e => errs.push(String(e).slice(0, 80))); q.on('response', r => { if (r.status() >= 400) miss.push(r.status() + ' ' + r.url().replace(U, '')); });
    await q.goto(U + '/reg-m-d', {waitUntil: 'networkidle'}); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(150);
    const m = await q.evaluate(() => { const de = document.documentElement, th = de.dataset.theme, out = [...document.querySelectorAll('#main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1) && !e.closest('.k-card') && getComputedStyle(e).position !== 'fixed'; }).length;
      return {sw: de.scrollWidth, cw: de.clientWidth, th, out}; });
    const want = scheme === 'dark' ? 'night' : 'day';
    if (m.sw > m.cw || m.out || errs.length || miss.length || m.th !== want) bad.push(`${w} ${scheme}: scroll ${m.sw}/${m.cw}, ${m.out} past the edge, theme ${m.th}${errs.length ? ', errors ' + errs.join(' | ') : ''}${miss.length ? ', missing ' + miss.slice(0, 3).join(' ') : ''}`);
    if (w === 1440 && scheme === 'light') { const g = await q.evaluate(() => { const h = document.querySelector('#rg-mons'), card = document.querySelector('.rg-mons .k-card'), rg = document.querySelector('.rg');
        return {h: h.getBoundingClientRect().top + scrollY, card: card.getBoundingClientRect().top + scrollY, end: rg.getBoundingClientRect().bottom + scrollY}; });
      ok(g.h < 900 && g.card < 900, `1440x900: the new Pokémon start on the first screen (heading at ${Math.round(g.h)}px, first card at ${Math.round(g.card)}px)`);
      ok(g.end <= 4 * 900, `1440x900: the page's content ends within 4 screens (${Math.round(g.end)}px of 3600)`); }
    await c.close(); }
  ok(!bad.length, `no horizontal scroll, nothing past the edge, no page error or missing file, right theme at 320/390/768/1024/1440, light and dark${bad.length ? ': ' + bad.join(' || ') : ''}`);
} finally { await b.close(); srv.close(); }
console.log(fails ? `reg-guide-test: ${fails} failed` : 'reg-guide-test: all passed'); process.exit(fails ? 1 : 0);
