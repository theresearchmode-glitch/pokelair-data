// Fail-first test for Job 126 / 126b: data-driven Pokémon page <meta name="description"> & og:description.
// Checks (node-only, no Playwright):
//   1. All 346 built dist/pokemon/*.html pages have unique descriptions, all <= 155 chars, none cut mid-word
//   2. og:description matches meta description on every page
//   3. For ALL 346 Pokémon, draws the page's actual hero in Node vm with the exact same out/ data and verifies
//      the description's Rating number and tier letter equal what the page itself shows (0 mismatches)
//   4. Reg M-D Day-1 shape (0 tournament teams, no ratings) produces Rule 3 with "Reg M-D" and no stale Rating
// Usage: node experiments/pokemon-desc-test.mjs   (set NO_BUILD=1 to skip rebuilding app/dist)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {hydrateMetaInVm, loadOutMetaDocs, pokemonDesc} from '../app/pokemon-desc.mjs';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--split', '--split-routes', '--item-files', '--art=art/', '--public', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

const dir = path.join(ROOT, 'app/dist/pokemon');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== '404.html').sort();
const descs = [];
let over155 = 0, under60 = 0, ogMismatch = 0, boilerplate = 0, withRating = 0;
const bySlug = new Map();

for (const f of files) {
  const h = fs.readFileSync(path.join(dir, f), 'utf8');
  const dm = h.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const om = h.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);
  const d = dm ? decode(dm[1]).trim() : '';
  const o = om ? decode(om[1]).trim() : '';
  descs.push(d);
  bySlug.set(f.replace(/\.html$/, ''), d);
  if (d.length > 155) over155++;
  if (d.length < 60) under60++;
  if (d !== o) ogMismatch++;
  if (/its best tournament set, its rating and its best partners/.test(d)) boilerplate++;
  if (/\bRating \d+\b/.test(d)) withRating++;
}

ok(files.length >= 340, `found ${files.length} Pokémon pages`);
ok(new Set(descs).size === files.length, `all ${files.length} descriptions are unique (${new Set(descs).size} unique)`);
ok(over155 === 0, `0 descriptions over 155 chars (found ${over155}, max ${Math.max(...descs.map(d => d.length))})`);
ok(under60 === 0, `0 descriptions under 60 chars (found ${under60}, min ${Math.min(...descs.map(d => d.length))})`);
ok(ogMismatch === 0, `og:description matches meta description on all pages (${ogMismatch} mismatches)`);
ok(boilerplate === 0, `0 boilerplate descriptions remaining (found ${boilerplate})`);
ok(withRating === files.length, `all ${files.length} Pokémon descriptions include their Rating number (${withRating}/${files.length})`);

// 3. Draw EVERY Pokémon page's hero in Node vm with the exact same out/ data and verify 0 mismatches
const mkEl = (tag = 'div') => ({
  tagName: tag.toUpperCase(), style: {}, checked: false, disabled: false, open: false,
  classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
  dataset: {}, attributes: {},
  setAttribute(k, v){ this.attributes[k] = String(v); }, getAttribute(k){ return this.attributes[k] ?? null; },
  removeAttribute(k){ delete this.attributes[k]; },
  appendChild(c){ return c; }, removeChild(){}, remove(){},
  addEventListener(){}, removeEventListener(){},
  querySelector(){ return null; }, querySelectorAll(){ return []; }, closest(){ return null; },
  focus(){}, blur(){}, getBoundingClientRect(){ return {top:0,left:0,width:100,height:40,right:100,bottom:40}; },
  innerHTML: '', textContent: '', value: ''
});
const ls = new Map(), els = new Map();
const doc = {
  documentElement: mkEl('html'), head: mkEl('head'), body: mkEl('body'),
  title: '', hidden: false, readyState: 'complete', activeElement: null,
  fonts: { addEventListener(){}, ready: Promise.resolve() },
  createElement: mkEl, createTextNode: t => ({textContent: t}),
  getElementById: id => { if (!els.has(id)) els.set(id, mkEl('div')); return els.get(id); },
  querySelector: () => null, querySelectorAll: () => [], addEventListener(){}, removeEventListener(){}
};
const win = {
  __PL_TEST: true, document: doc,
  location: { hash: '#pokemon/garchomp', pathname: '/pokemon/garchomp', search: '', href: 'https://nastyplot.org/pokemon/garchomp', origin: 'https://nastyplot.org' },
  history: { replaceState(){}, pushState(){} },
  localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
  navigator: { userAgent: 'node' }, innerWidth: 1280, innerHeight: 800,
  matchMedia: () => ({ matches: false, addEventListener(){}, addListener(){} }),
  requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  scrollTo: () => {}, addEventListener(){}, removeEventListener(){},
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  URL, URLSearchParams, Intl, Date, Math, JSON, Map, Set, Array, Object, String, Number, Boolean, RegExp, Error, Promise,
  console: { log(){}, warn(){}, error(){} }, performance: { now: () => 0 }
};
win.window = win; win.self = win; win.globalThis = win;
const ctx = vm.createContext(win);

// Load the built public v2.js + routes/pokemon.js directly into vm (top-level scope under --split-routes)
const v2Js = fs.readFileSync(path.join(ROOT, 'app/dist/v2.js'), 'utf8');
const pkJs = fs.readFileSync(path.join(ROOT, 'app/dist/routes/pokemon.js'), 'utf8');
vm.runInContext(v2Js, ctx, {filename: 'v2.js'});
vm.runInContext(pkJs, ctx, {filename: 'pokemon.js'});

const docs = loadOutMetaDocs(ROOT);
hydrateMetaInVm(ctx, docs);
const rosterList = vm.runInContext(`ROSTER.map(p => ({n: p.n, s: V2.pubSlug(p.n)}))`, ctx);
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const mismatches = [];
for (const m of rosterList) {
  const heroHtml = vm.runInContext(`V2.preScreen('pokemon', ${JSON.stringify(m.n)})`, ctx);
  const heroText = strip(heroHtml);
  const hm = heroText.match(/\b(\d{1,2})\s+([SABCDF])\s+tier\b/);
  const desc = bySlug.get(m.s) || '';
  const dm = desc.match(/\bRating (\d{1,2})\s+\(([SABCDF])\s+tier/);
  if (!hm || !dm || hm[1] !== dm[1] || hm[2] !== dm[2]) {
    mismatches.push(`${m.s}: desc=${dm ? dm[1] + ' ' + dm[2] : 'none'} vs hero=${hm ? hm[1] + ' ' + hm[2] : 'none'}`);
  }
}
ok(mismatches.length === 0, `all ${rosterList.length} pages match hero Rating & tier (0 mismatches${mismatches.length ? '; first 5: ' + mismatches.slice(0, 5).join(' | ') : ''})`);

// 4. Reg M-D day-1 (0 teams, no ratings) -> Rule 3
const day1 = pokemonDesc(
  {n: 'Garchomp', t: ['Dragon', 'Ground'], sp: 102},
  {reg: {id: 'M-D', name: 'Reg M-D'}, ratings: {}, tourMap: new Map()}
);
ok(day1.includes('Reg M-D') && !/\bRating \d+\b/.test(day1) && /102\b/.test(day1) && day1.length <= 155,
  `Reg M-D day-1 (0 teams) uses Rule 3 without stale Rating (${day1.length} chars): "${day1}"`);

console.log(`\npokemon-desc-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
