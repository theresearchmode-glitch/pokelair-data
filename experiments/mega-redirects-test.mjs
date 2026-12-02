// Mega redirects (Dec 1, Sim OK): every Mega page has a "mega-first" address that moves for good (301) to it:
// /pokemon/mega-garchomp -> /pokemon/garchomp-mega. Reads the public build's dist/_redirects and dist/pokemon/.
// Run after: node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIST = path.join(ROOT, 'app/dist');
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const red = fs.readFileSync(path.join(DIST, '_redirects'), 'utf8').split('\n').filter(Boolean).map(l => l.split(/\s+/));
const pages = new Set(fs.readdirSync(path.join(DIST, 'pokemon')).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, '')));
const mega = red.filter(([from]) => /^\/pokemon\/mega-/.test(from));
const megaPages = [...pages].filter(s => /-mega(-|$)/.test(s));
const want = {'/pokemon/mega-garchomp': '/pokemon/garchomp-mega', '/pokemon/mega-garchomp-z': '/pokemon/garchomp-mega-z',
  '/pokemon/mega-charizard-x': '/pokemon/charizard-mega-x', '/pokemon/mega-gengar': '/pokemon/gengar-mega'};
for (const [f, t] of Object.entries(want)) { const r = mega.find(([a]) => a === f); ok(r && r[1] === t && r[2] === '301', `${f} -> ${t} 301 (got ${r ? r.slice(1).join(' ') : 'nothing'})`); }
ok(mega.length === megaPages.length, `one redirect per Mega page (${mega.length} redirects, ${megaPages.length} Mega pages)`);
ok(mega.every(([, t, c]) => c === '301' && pages.has(t.replace('/pokemon/', ''))), 'every redirect lands on a page that exists');
ok(mega.every(([f]) => !pages.has(f.replace('/pokemon/', ''))), 'no redirect hides a real page');
ok(new Set(mega.map(([f]) => f)).size === mega.length, 'no address is redirected twice');
console.log(`mega-redirects-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`); process.exit(fails ? 1 : 0);
