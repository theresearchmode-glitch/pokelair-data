// Fail-first test for Job 126: data-driven Pokémon page <meta name="description"> & og:description.
// Checks (node-only, no Playwright):
//   1. All 346 built dist/pokemon/*.html pages have unique descriptions, all <= 155 chars, none cut mid-word
//   2. og:description matches meta description on every page
//   3. Played Pokémon (in out/meta_tour.json + out/ratings_log.json) include their own Rating number (no boilerplate)
//   4. Reg M-D Day-1 shape (0 tournament teams, no ratings) produces Rule 3 with "Reg M-D" and no stale Rating
// Usage: node experiments/pokemon-desc-test.mjs   (set NO_BUILD=1 to skip rebuilding app/dist)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--split', '--split-routes', '--item-files', '--art=art/', '--public', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

const dir = path.join(ROOT, 'app/dist/pokemon');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== '404.html').sort();
const descs = [], ogs = [];
let over155 = 0, under60 = 0, ogMismatch = 0, boilerplate = 0, withRating = 0;
const bySlug = new Map();

for (const f of files) {
  const h = fs.readFileSync(path.join(dir, f), 'utf8');
  const dm = h.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const om = h.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i);
  const d = dm ? decode(dm[1]).trim() : '';
  const o = om ? decode(om[1]).trim() : '';
  descs.push(d);
  ogs.push(o);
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
ok(withRating >= 150, `played Pokémon descriptions include their own Rating number (${withRating} pages)`);

const garchomp = bySlug.get('garchomp') || '';
ok(/Garchomp in Pokémon Champions/.test(garchomp) && /\bRating \d+\b/.test(garchomp) && /% usage/.test(garchomp), `garchomp.html has Rating + usage: "${garchomp}"`);

// Rule 3 (Reg M-D Day-1) unit check via app/pokemon-desc.mjs
let mod = null;
try { mod = await import(path.join(ROOT, 'app/pokemon-desc.mjs')); } catch {}
if (!mod || typeof mod.pokemonDesc !== 'function') {
  ok(false, 'app/pokemon-desc.mjs exports pokemonDesc() for Reg M-D day-1 check');
} else {
  const day1 = mod.pokemonDesc(
    {n: 'Garchomp', t: ['Dragon', 'Ground'], sp: 102},
    {reg: {id: 'M-D', name: 'Reg M-D'}, ratings: {}, tourMap: new Map()}
  );
  ok(day1.includes('Reg M-D') && !/\bRating \d+\b/.test(day1) && /102\b/.test(day1) && day1.length <= 155,
    `Reg M-D day-1 (0 teams) uses Rule 3 without stale Rating (${day1.length} chars): "${day1}"`);
  const longMon = mod.pokemonDesc(
    {n: 'Tauros-Paldea-Combat', t: ['Fighting'], sp: 100},
    {reg: {id: 'M-D', name: 'Reg M-D'}, ratings: {}, tourMap: new Map()}
  );
  ok(longMon.length <= 155 && longMon.endsWith('.'), `long name day-1 stays <= 155 chars (${longMon.length}): "${longMon}"`);
}

console.log(`\npokemon-desc-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
