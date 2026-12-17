// Dead-link, redirect, asset, >500 KB report, expected-manifest count, and duplicate-asset check for the built public site (Job S6 / S6b).
// Builds via `node public-site.mjs site-link-test` (or inspects an existing folder passed as `argv[2]`), crawls from `/` through every
// `<a href>` and every asset reference (`img src/srcset`, `source srcset`, `link href`, `script src`, `url(...)` in CSS, `_redirects`,
// `sitemap.xml`), verifies zero 404s statically and in Playwright, verifies the file count against an independent expected manifest
// computed from repo sources (not tautologically against itself), verifies every `SPRITE_ID` AND `ITEM_IMG` file exists in both full
// and `-s` folders, and verifies no non-stub asset is duplicated under two names.
//   node experiments/public-link-asset-test.mjs [existing-site-dir]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GIVEN_DIR = process.argv[2] ? path.resolve(process.argv[2]) : null;
const SITE = GIVEN_DIR || path.join(ROOT, 'site-link-test');

let passed = 0, failed = 0;
function ok(cond, msg) {
  console.log(`  ${cond ? 'pass' : 'FAIL'}  ${msg}`);
  if (cond) passed++; else failed++;
}

let reportedCount = null;
if (!GIVEN_DIR) {
  fs.rmSync(SITE, {recursive: true, force: true});
  const buildRes = spawnSync(process.execPath, ['public-site.mjs', 'site-link-test'], {cwd: ROOT, encoding: 'utf8'});
  const buildLast = ((buildRes.stdout || '') + (buildRes.stderr || '')).trim().split('\n').pop() || '';
  ok(buildRes.status === 0, `public-site.mjs exits 0 (${buildLast.slice(0, 180)})`);
  const reportedMatch = buildLast.match(/public-site:\s*(\d+)\s+files\s+in\b/);
  reportedCount = reportedMatch ? +reportedMatch[1] : -1;
}

const allFiles = [];
function walk(d) {
  if (!fs.existsSync(d)) return;
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else allFiles.push(path.relative(SITE, p));
  }
}
walk(SITE);
allFiles.sort();
const fileSet = new Set(allFiles);

// 1. Independent expected file manifest computed directly from repo sources (never comparing a counter with itself!)
const helpSrc = fs.readFileSync(path.join(ROOT, 'app/src/app/15-visual-helpers.js'), 'utf8');
const sprObj = JSON.parse(helpSrc.match(/const SPRITE_ID = (\{[^\n]*?\});/)[1]);
const itemsJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/src/v2/art/items.json'), 'utf8'));
const metaKeys = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/shared/meta-keys.json'), 'utf8'));
const pubPathsObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/shared/pub-paths.json'), 'utf8'));
const rosterLine = fs.readFileSync(path.join(ROOT, 'app/src/data/data.js'), 'utf8').split('\n')[0];
const rosterArr = JSON.parse(rosterLine.slice(rosterLine.indexOf('['), rosterLine.lastIndexOf(']') + 1));
const slugOf = n => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const expectedSet = new Set([
  'index.html', 'v2.html', '404.html', 'pokemon/404.html', 'pokemon.html', 'reg-m-d.html' /* the Reg M-D guide (Dec 2) */,
  'v2.js', 'v2.css', 'static.css', 'fit.js', '_redirects', '_headers', 'robots.txt', 'sitemap.xml', 'og-image.png',
  'favicon.ico', 'favicon.svg', 'favicon-48.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'site.webmanifest' /* Add to Home Screen (Kip 173, Nov 29) */
]);
for (const sf of ['pokemon.html', '404.html', 'reg-m-d.html']) {
  if (fileSet.has(sf)) {
    for (const m of fs.readFileSync(path.join(SITE, sf), 'utf8').matchAll(/\/(brand\/[0-9a-f]{12}\.svg)\b/g)) expectedSet.add(m[1]);
  }
}
// Tool HTML pages (all 23 non-root PUB_PATHS entries get their own .html file)
for (const p of new Set(Object.values(pubPathsObj))) {
  if (p !== '/') expectedSet.add(p.slice(1) + '.html');
}
// All 346 Pokémon HTML pages
for (const p of rosterArr) expectedSet.add(`pokemon/${slugOf(p.n)}.html`);
// Fonts from app/src/v2/fonts/*.woff2
for (const f of fs.readdirSync(path.join(ROOT, 'app/src/v2/fonts'))) {
  if (f.endsWith('.woff2')) expectedSet.add(`fonts/${f}`);
}
// Route chunks declared in window.__NP_ROUTES inside index.html
if (fileSet.has('index.html')) {
  const idxHtml = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const rm = idxHtml.match(/window\.__NP_ROUTES=(\{[^;]+\});/);
  if (rm) {
    for (const u of Object.values(JSON.parse(rm[1]))) {
      expectedSet.add(String(u).split('?')[0].replace(/^\/+/, ''));
    }
  }
}
// Data JSON files from app/shared/meta-keys.json
for (const k of metaKeys) expectedSet.add(`data/${k}.json`);
// Sprites in art/ and art-s/: active SPRITE_ID values + literal V2.art(<id>) calls (e.g. 491.webp Darkrai)
const extraV2Art = [];
(function scanV2(d) {
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) scanV2(p);
    else if (e.name.endsWith('.js')) for (const m of fs.readFileSync(p, 'utf8').matchAll(/\bV2\.art\(\s*(\d+)\b/g)) extraV2Art.push(`${m[1]}.webp`);
  }
})(path.join(ROOT, 'app/src/v2'));
for (const f of new Set([...Object.values(sprObj).map(id => `${id}.webp`), '491.webp', ...extraV2Art])) {
  expectedSet.add(`art/${f}`);
  expectedSet.add(`art-s/${f}`);
}
// Item pictures in art/items/ and art-s/items/
for (const slug of new Set(Object.values(itemsJson))) {
  expectedSet.add(`art/items/${slug}.webp`);
  expectedSet.add(`art-s/items/${slug}.webp`);
}

const missingExpected = [...expectedSet].filter(f => !fileSet.has(f));
const unexpectedExtra = allFiles.filter(f => !expectedSet.has(f));
const countOk = allFiles.length === expectedSet.size && missingExpected.length === 0 && unexpectedExtra.length === 0 && (reportedCount === null || reportedCount === expectedSet.size);
ok(countOk, `built site matches independent expected file manifest (expected=${expectedSet.size}, actual=${allFiles.length}${reportedCount !== null ? `, reported=${reportedCount}` : ''}; missing=${missingExpected.slice(0, 4).join(', ') || 'none'}; extra=${unexpectedExtra.slice(0, 4).join(', ') || 'none'})`);

// 2. Parse _redirects and check every rule target resolves
const redirRules = [];
const redirMap = new Map();
if (fileSet.has('_redirects')) {
  for (const raw of fs.readFileSync(path.join(SITE, '_redirects'), 'utf8').split(/\r?\n/)) {
    const ln = raw.trim();
    if (!ln || ln.startsWith('#')) continue;
    const m = ln.match(/^(\S+)\s+(\S+)\s+(\d+)$/);
    if (m) {
      const rule = {from: m[1], to: m[2], code: +m[3]};
      redirRules.push(rule);
      redirMap.set(rule.from, rule);
    }
  }
}

function resolveSiteUrl(rawUrl, baseRoute = '/') {
  if (!rawUrl) return {kind: 'empty'};
  const s = rawUrl.trim();
  if (!s || s.startsWith('#') || s.startsWith('mailto:') || s.startsWith('tel:') || s.startsWith('javascript:') || s.startsWith('data:') || s.startsWith('blob:')) {
    return {kind: 'non-http'};
  }
  let u;
  try { u = new URL(s, 'https://nastyplot.org' + (baseRoute.startsWith('/') ? baseRoute : '/' + baseRoute)); }
  catch (e) { return {kind: 'invalid', url: s}; }
  if (u.origin !== 'https://nastyplot.org') return {kind: 'external', url: u.href};
  let pathname;
  try { pathname = decodeURIComponent(u.pathname); } catch (e) { return {kind: 'invalid', url: s}; }

  let cur = pathname;
  for (let hop = 0; hop < 4; hop++) {
    const rd = redirMap.get(cur);
    if (rd && (rd.code === 301 || rd.code === 302)) { cur = rd.to; continue; }
    const target = rd && rd.code === 200 ? rd.to : cur;
    const rel = target === '/' ? 'index.html' : target.replace(/^\/+/, '');
    if (fileSet.has(rel)) return {kind: 'ok', file: rel, pathname};
    if (!rel.endsWith('.html') && fileSet.has(rel + '.html')) return {kind: 'ok', file: rel + '.html', pathname};
    const idx = rel.replace(/\/+$/, '') + '/index.html';
    if (fileSet.has(idx)) return {kind: 'ok', file: idx, pathname};
    return {kind: '404', pathname, target};
  }
  return {kind: 'redirect-loop', pathname};
}

const badRedirs = redirRules.filter(r => resolveSiteUrl(r.to, '/').kind !== 'ok');
ok(redirRules.length > 0 && badRedirs.length === 0, `every _redirects rule resolves to an existing file (${redirRules.length} rules, ${badRedirs.length} broken)`);

// 3. Static BFS crawl from `/` + check all remaining HTML, CSS url(...), and sitemap.xml
function parseSrcset(val) {
  const v = val.trim();
  if (!v || v.startsWith('data:')) return [];
  const out = [];
  for (const part of v.split(/,\s+(?=(?:https?:\/\/|\/|[A-Za-z0-9._-]))/)) {
    const u = part.trim().split(/\s+/)[0];
    if (u && !u.startsWith('data:')) out.push(u);
  }
  return out;
}

function extractCssUrls(css) {
  const urls = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/gi)) {
    const u = (m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (u && !u.startsWith('data:') && !u.startsWith('#')) urls.push(u);
  }
  return urls;
}

function extractHtmlRefs(html) {
  const refs = [];
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    for (const u of extractCssUrls(m[1])) refs.push({type: 'style[url]', url: u});
  }
  const clean = html.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (_, a) => `<script${a}></script>`)
                    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  for (const tm of clean.matchAll(/<(a|img|source|link|script)\b([^>]*)>/gi)) {
    const tag = tm[1].toLowerCase(), attrs = tm[2];
    for (const am of attrs.matchAll(/\b(href|src|srcset|imagesrcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      const attr = am[1].toLowerCase();
      const val = (am[2] ?? am[3] ?? am[4] ?? '').replace(/&amp;/g, '&');
      if (attr === 'srcset' || attr === 'imagesrcset') {
        for (const u of parseSrcset(val)) refs.push({type: `${tag}[${attr}]`, url: u});
      } else {
        refs.push({type: `${tag}[${attr}]`, url: val});
      }
    }
  }
  return refs;
}

const visitedHtml = new Set(fileSet.has('index.html') ? ['index.html'] : []);
const bfs = fileSet.has('index.html') ? [{route: '/', file: 'index.html'}] : [];
const deadRefs = [];
let totalStaticRefs = 0;
let cssUrlCount = 0;

while (bfs.length) {
  const {route, file} = bfs.shift();
  const refs = extractHtmlRefs(fs.readFileSync(path.join(SITE, file), 'utf8'));
  for (const ref of refs) {
    totalStaticRefs++;
    if (ref.type === 'style[url]') cssUrlCount++;
    const r = resolveSiteUrl(ref.url, route);
    if (r.kind === '404' || r.kind === 'invalid' || r.kind === 'redirect-loop') {
      deadRefs.push(`${file} -> ${ref.type}="${ref.url}" (${r.kind})`);
    } else if (r.kind === 'ok' && ref.type === 'a[href]' && r.file.endsWith('.html') && !visitedHtml.has(r.file)) {
      visitedHtml.add(r.file);
      bfs.push({route: r.pathname, file: r.file});
    }
  }
}

for (const f of allFiles.filter(x => x.endsWith('.html') && !visitedHtml.has(x))) {
  const route = '/' + f.replace(/\.html$/, '').replace(/(^|\/)index$/, '');
  for (const ref of extractHtmlRefs(fs.readFileSync(path.join(SITE, f), 'utf8'))) {
    totalStaticRefs++;
    if (ref.type === 'style[url]') cssUrlCount++;
    const r = resolveSiteUrl(ref.url, route || '/');
    if (r.kind === '404' || r.kind === 'invalid' || r.kind === 'redirect-loop') {
      deadRefs.push(`${f} -> ${ref.type}="${ref.url}" (${r.kind})`);
    }
  }
}

for (const f of allFiles.filter(x => x.endsWith('.css'))) {
  for (const u of extractCssUrls(fs.readFileSync(path.join(SITE, f), 'utf8'))) {
    cssUrlCount++;
    const r = resolveSiteUrl(u, '/' + f);
    if (r.kind !== 'ok') deadRefs.push(`${f} -> url(${u}) (${r.kind})`);
  }
}

let smCount = 0;
if (fileSet.has('sitemap.xml')) {
  for (const m of fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    smCount++;
    const r = resolveSiteUrl(m[1].trim(), '/');
    if (r.kind !== 'ok') deadRefs.push(`sitemap.xml -> ${m[1].trim()} (${r.kind})`);
  }
}

ok(deadRefs.length === 0, `zero static dead links or missing assets across ${visitedHtml.size} crawled pages, ${cssUrlCount} CSS url()s, and ${smCount} sitemap URLs (${totalStaticRefs} refs; broken=${deadRefs.slice(0, 4).join('; ') || 'none'})`);

// 4a. Check every SPRITE_ID entry exists in both art/ and art-s/
const missingSprites = [];
for (const [mon, id] of Object.entries(sprObj)) {
  if (!fileSet.has(`art/${id}.webp`)) missingSprites.push(`art/${id}.webp (${mon})`);
  if (!fileSet.has(`art-s/${id}.webp`)) missingSprites.push(`art-s/${id}.webp (${mon})`);
}
ok(missingSprites.length === 0, `every SPRITE_ID entry exists in art/ and art-s/ (${Object.keys(sprObj).length} entries, missing=${missingSprites.slice(0, 4).join(', ') || 'none'})`);

// 4b. Check every ITEM_IMG entry (both from v2.js bundle and items.json) exists in both art/items/ and art-s/items/
const v2Js = fileSet.has('v2.js') ? fs.readFileSync(path.join(SITE, 'v2.js'), 'utf8') : '';
const imMatch = v2Js.match(/\bITEM_IMG\s*=\s*(\{[^}]*\})/);
const v2Items = imMatch ? JSON.parse(imMatch[1].replace(/([{,])\s*([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":')) : null;
const mergedItems = Object.assign({}, itemsJson, v2Items || {});
const missingItems = [];
for (const [itemName, slug] of Object.entries(mergedItems)) {
  if (!slug || String(slug).startsWith('data:')) { missingItems.push(`inline/empty (${itemName})`); continue; }
  if (!fileSet.has(`art/items/${slug}.webp`)) missingItems.push(`art/items/${slug}.webp (${itemName})`);
  if (!fileSet.has(`art-s/items/${slug}.webp`)) missingItems.push(`art-s/items/${slug}.webp (${itemName})`);
}
ok(v2Items !== null && Object.keys(mergedItems).length >= 160 && missingItems.length === 0, `every ITEM_IMG entry exists in art/items/ and art-s/items/ (${Object.keys(mergedItems).length} items, missing=${missingItems.slice(0, 4).join(', ') || 'none'})`);

// 5. Duplicate asset check: no non-stub asset (> 4 bytes, excluding the intentional 4-byte "null" META_KEYS JSON stubs) is shipped under two names
const byHash = new Map();
const over500k = [];
for (const f of allFiles) {
  const buf = fs.readFileSync(path.join(SITE, f));
  if (buf.length >= 500_000) over500k.push(`${f} (${(buf.length / 1024).toFixed(1)} KiB)`);
  if (buf.length <= 4 && f.startsWith('data/') && buf.toString('utf8') === 'null') continue;
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  if (!byHash.has(h)) byHash.set(h, {bytes: buf.length, files: []});
  byHash.get(h).files.push(f);
}
const dupAssets = [...byHash.values()].filter(g => g.files.length > 1);
ok(dupAssets.length === 0, `no duplicate asset shipped under two names (${dupAssets.length ? dupAssets.map(d => d.files.join(' == ') + ` [${d.bytes}B]`).join('; ') : '0 duplicates'})`);
console.log(`  info  assets >= 500 KB: ${over500k.join(', ') || 'none'}`);

// 6. Playwright live check on key public routes + Meowstic-F-Mega page (0 network 4xx/5xx, 0 broken rendered links/imgs)
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'};
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u.startsWith('/api/')) { res.writeHead(204); res.end(); return; }
  const rd = redirMap.get(u);
  if (rd && (rd.code === 301 || rd.code === 302)) { res.writeHead(rd.code, {Location: rd.to}); res.end(); return; }
  const target = rd && rd.code === 200 ? rd.to : u;
  let fp = path.join(SITE, target === '/' ? 'index.html' : target.replace(/^\/+/, ''));
  if (!fp.startsWith(SITE + path.sep) && fp !== SITE) { res.writeHead(400); res.end(); return; }
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {}
  else if (fs.existsSync(fp + '.html') && fs.statSync(fp + '.html').isFile()) fp = fp + '.html';
  else { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, {'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream'});
  fs.createReadStream(fp).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${srv.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1440, height: 900}});
const netBad = [], domBad = [], pageErrs = [];
let practiceRequests = 0;
page.on('request', r => { if (r.url() === origin + '/data/practice.json') practiceRequests++; });
page.on('pageerror', e => pageErrs.push(String(e.message || e)));
page.on('response', r => { if (r.status() >= 400) netBad.push(`${r.status()} ${r.url().replace(origin, '')}`); });

for (const route of ['/', '/team', '/build', '/battle', '/meta', '/pokemon', '/pokemon/garchomp', '/pokemon/meowstic-f-mega', '/compare']) {
  await page.goto(origin + route, {waitUntil: 'networkidle', timeout: 30000});
  await page.waitForTimeout(500);
  const hrefs = await page.evaluate(() => [
    ...[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
    ...[...document.querySelectorAll('img[src]')].map(i => i.getAttribute('src'))
  ]);
  for (const h of hrefs) {
    const r = resolveSiteUrl(h, route);
    if (r.kind === '404' || r.kind === 'invalid') domBad.push(`${route} -> ${h}`);
  }
}
ok(practiceRequests === 0, 'non-practice pages skip the ladder practice data');
await page.evaluate(() => { location.hash = 'practice'; });
const practice = JSON.parse(fs.readFileSync(path.join(SITE, 'data/practice.json'), 'utf8'));
if (practice?.opp?.length) await page.waitForSelector('[data-ppgo]', {timeout: 15000});
else await page.getByText('Practice games appear after the next data refresh.').waitFor({timeout: 15000});
ok(practiceRequests === 1, 'in-app practice loads its data once and renders the appropriate state');
await page.goto(origin + '/pokemon/meowstic-f-mega', {waitUntil: 'networkidle', timeout: 30000});
await page.waitForTimeout(500);
const meowImgOk = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll('#main img')];
  return imgs.length > 0 && imgs.every(im => !im.complete || im.naturalWidth > 0);
});
await browser.close();
srv.close();

ok(netBad.length === 0 && domBad.length === 0 && pageErrs.length === 0 && meowImgOk, `Playwright live crawl has 0 network 4xx/5xx, 0 broken DOM links/imgs, 0 pageerrors, and Mega Meowstic F art loads (net=${netBad.length}, dom=${domBad.length}, err=${pageErrs.length}, meow=${meowImgOk})`);

if (!GIVEN_DIR) fs.rmSync(SITE, {recursive: true, force: true});
console.log(`\npublic-link-asset-test: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
