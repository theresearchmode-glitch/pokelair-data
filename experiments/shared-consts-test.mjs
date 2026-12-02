// Tests for M25 (audit L-6): build scripts read shared constants from app/shared/ instead of
// fragile regexes / new Function over page source files, and post-news.mjs validates POST loudly.
// Run: node experiments/shared-consts-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {disp} from '../app/shared/disp.mjs';
import {load, writeNews} from '../post-news.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

let pass = 0, fail = 0;
const ok = (cond, name, detail = '') => {
  if (cond) { console.log(`  PASS  ${name}`); pass++; }
  else { console.log(`  FAIL  ${name}${detail ? ': ' + detail : ''}`); fail++; }
};

// 1. public-site.mjs reads app/shared/meta-keys.json (no regex over 03-persistence.js)
{
  const ps = rd('public-site.mjs');
  ok(ps.includes('app/shared/meta-keys.json'), '1a public-site.mjs reads app/shared/meta-keys.json');
  ok(!/03-persistence\.js/.test(ps.replace(/\/\/.*/g, '')), '1b public-site.mjs does not scrape 03-persistence.js');
  const shared = JSON.parse(rd('app/shared/meta-keys.json'));
  ok(Array.isArray(shared) && shared.length >= 15 && shared.includes('post'), '1c app/shared/meta-keys.json is a valid array');
}

// 2. app/build.mjs reads app/shared/pub-paths.json & app/shared/disp.mjs (no new Function)
{
  const bm = rd('app/build.mjs');
  ok(bm.includes('shared/pub-paths.json'), '2a app/build.mjs reads shared/pub-paths.json');
  ok(bm.includes('shared/disp.mjs'), '2b app/build.mjs imports shared/disp.mjs');
  ok(!/new Function/.test(bm), '2c app/build.mjs has zero new Function calls');
  const pp = JSON.parse(rd('app/shared/pub-paths.json'));
  ok(pp && pp.home === '/' && pp.team === '/team' && Object.keys(pp).length >= 20, '2d app/shared/pub-paths.json is valid');
  ok(disp('Charizard-Mega-Y') === 'Mega Charizard Y' && disp('Raichu-Alola') === 'Alolan Raichu' && disp('Tauros-Paldea-Aqua') === 'Paldean Tauros (Aqua)' && disp('Kommo-o') === 'Kommo-o', '2e shared disp() formats forms');
}

// 3. app/static-pages.mjs reads app/shared/kfit.js (no regex over kit.js)
{
  const sp = rd('app/static-pages.mjs');
  ok(sp.includes('shared/kfit.js'), '3a app/static-pages.mjs reads shared/kfit.js');
  ok(!/src\/v2\/kit\.js/.test(sp.replace(/\/\/.*/g, '')), '3b app/static-pages.mjs does not regex kit.js');
  const kf = rd('app/shared/kfit.js');
  ok(kf.includes('V2.kFit = root =>'), '3c app/shared/kfit.js defines V2.kFit');
}

// 4. app/shared/mega-stones.json has all 88 Mega Stones (82 + Latiasite, Latiosite, Heatranite and Tatsugirinite x3, Dec 2)
{
  const ms = JSON.parse(rd('app/shared/mega-stones.json'));
  ok(ms && Object.keys(ms).length === 88 && ms['Heatran-Mega'] === 'Heatranite' && ms['Tatsugiri-Droopy-Mega'] === 'Tatsugirinite' && ms['Latias-Mega'] === 'Latiasite' && ms['Charizard-Mega-Y'] === 'Charizardite Y' && ms['Garchomp-Mega-Z'] === 'Garchompite Z', '4a app/shared/mega-stones.json has 84 entries');
}

// 5. post-news.mjs load() validates POST structure loudly & writeNews tolerates reformatted indentation
{
  let threw = false;
  try { load('const POST = {gifts: []};'); } catch (e) { threw = /POST\.news/i.test(e.message); }
  ok(threw, '5a post-news.mjs load() throws loudly if POST.news is missing');
  const reformatted = "const POST = {\n    news: [\n    ]\n};\n";
  let okWrite = false;
  try {
    const out = writeNews(reformatted, [{id: 'n1', date: '2026-11-28', type: 'News', kind: "'news'", title: 'Test', url: 'https://champions.pokemon.com/en-us/news/1'}]);
    const p = load(out);
    okWrite = p.news.length === 1 && p.news[0].id === 'n1';
  } catch (e) {}
  ok(okWrite, '5b post-news.mjs writeNews tolerates reformatted indentation around news: [');
}

console.log(`\nshared-consts-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
