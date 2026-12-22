// Fail-first test for Job 134: sitemap.xml <lastmod> parity with JSON-LD dateModified, robots.txt, and canonical URLs.
// Checks (node-only, no Playwright):
//   1. robots.txt declares Sitemap: https://nastyplot.org/sitemap.xml
//   2. Every <url> in sitemap.xml has a valid YYYY-MM-DD <lastmod> matching the real data date (not a constant)
//   3. Every Pokémon page's JSON-LD WebPage dateModified equals its sitemap.xml <lastmod>
//   4. Every indexable public HTML page's <link rel="canonical"> uses https://nastyplot.org and matches sitemap.xml <loc>
//      with zero trailing-slash mismatches
// Usage: node experiments/sitemap-seo-test.mjs   (set NO_BUILD=1 to reuse existing app/dist)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--split', '--split-routes', '--item-files', '--art=art/', '--public', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

const dist = path.join(ROOT, 'app/dist');

// 1. robots.txt
const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
ok(/^Sitemap:\s*https:\/\/nastyplot\.org\/sitemap\.xml\s*$/m.test(robots),
  'robots.txt names Sitemap: https://nastyplot.org/sitemap.xml');

// 2. sitemap.xml: every <url> has valid YYYY-MM-DD <lastmod> equal to the real data date
const sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const entries = [...sm.matchAll(/<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?\s*<\/url>/g)]
  .map(m => ({loc: m[1].trim(), lastmod: (m[2] || '').trim()}));
const byLoc = new Map(entries.map(e => [e.loc, e.lastmod]));
const missingMod = entries.filter(e => !/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod));
const badLocs = entries.filter(e => !/^https:\/\/nastyplot\.org(\/|$)/.test(e.loc) || (e.loc !== 'https://nastyplot.org/' && e.loc.endsWith('/')));

// Compute expected real data date the same way build.mjs does
const dataDates = [];
for (const k of ['limitless', 'teams', 'events', 'model']) {
  for (const f of [`out/${k}.json`, `out/split/${k}.json`]) {
    try {
      const v = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
      const t = v && (v.updated || v.pulled || v.date); if (k === 'model' && v && v.ships === false) break; /* not on yet: its date doesn't count */
      if (t && !isNaN(Date.parse(t))) {
        dataDates.push(new Date(Date.parse(String(t).length === 10 ? t + 'T12:00:00Z' : t)).toISOString().slice(0, 10));
        break;
      }
    } catch {}
  }
}
const expectedDate = dataDates.sort()[0] || null;
const wrongMod = expectedDate ? entries.filter(e => e.lastmod !== expectedDate) : [];

ok(entries.length >= 360, `sitemap.xml has ${entries.length} URLs`);
ok(missingMod.length === 0, `every sitemap URL has a YYYY-MM-DD <lastmod> (${missingMod.length} missing)`);
ok(expectedDate && wrongMod.length === 0, `all sitemap <lastmod> values equal real data date ${expectedDate} (${wrongMod.length} mismatched)`);
ok(badLocs.length === 0, `all sitemap <loc> URLs use https://nastyplot.org with no extra trailing slash (${badLocs.length} bad)`);

// 3. Every Pokémon page's JSON-LD dateModified equals its sitemap.xml <lastmod>
const pkDir = path.join(dist, 'pokemon');
const pkFiles = fs.readdirSync(pkDir).filter(f => f.endsWith('.html') && f !== '404.html').sort();
const dateMismatches = [];
for (const f of pkFiles) {
  const slug = f.replace(/\.html$/, '');
  const loc = `https://nastyplot.org/pokemon/${slug}`;
  const smMod = byLoc.get(loc);
  const h = fs.readFileSync(path.join(pkDir, f), 'utf8');
  const m = h.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
  const obj = m ? JSON.parse(m[1]) : null;
  const nodes = obj && Array.isArray(obj['@graph']) ? obj['@graph'] : (obj ? [obj] : []);
  const wp = nodes.find(n => n && n['@type'] === 'WebPage');
  if (!smMod || !wp || wp.dateModified !== smMod) {
    dateMismatches.push(`${slug}: jsonld=${wp && wp.dateModified} vs sitemap=${smMod}`);
  }
}
ok(dateMismatches.length === 0,
  `all ${pkFiles.length} Pokémon pages have JSON-LD dateModified === sitemap <lastmod> (${dateMismatches.length} mismatches${dateMismatches.length ? '; e.g. ' + dateMismatches[0] : ''})`);

// 4. Every indexable public HTML page's canonical uses https://nastyplot.org and matches sitemap.xml <loc> (no trailing-slash mismatch)
const NON_PUBLIC = new Set(['404.html', 'pokemon/404.html', 'page.html', 'test.html', 'v2.html', 'snapshot-ratings.html']);
const SITEMAP_EXEMPT = new Set(['https://nastyplot.org/box', 'https://nastyplot.org/compare']);
const walk = (d, out = []) => {
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
};
const canonBad = [];
let checkedCanon = 0;
for (const f of walk(dist).sort()) {
  const rel = path.relative(dist, f);
  if (NON_PUBLIC.has(rel)) continue;
  const h = fs.readFileSync(f, 'utf8');
  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(h);
  const cm = h.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const c = cm ? cm[1].trim() : '';
  checkedCanon++;
  if (!/^https:\/\/nastyplot\.org(\/|$)/.test(c)) {
    canonBad.push(`${rel}: non-https or wrong host (${c || 'missing'})`);
    continue;
  }
  if (c !== 'https://nastyplot.org/' && c.endsWith('/')) {
    canonBad.push(`${rel}: trailing slash on canonical (${c})`);
    continue;
  }
  if (!noindex && !SITEMAP_EXEMPT.has(c) && !byLoc.has(c)) {
    canonBad.push(`${rel}: indexable canonical ${c} not in sitemap.xml`);
  }
}
ok(canonBad.length === 0,
  `all ${checkedCanon} public pages have valid https canonicals matching sitemap.xml with 0 trailing-slash mismatches (${canonBad.length} bad${canonBad.length ? '; e.g. ' + canonBad.slice(0, 3).join(' | ') : ''})`);

console.log(`\nsitemap-seo-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
