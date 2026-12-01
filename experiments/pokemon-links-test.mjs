// Pokémon pages link to each other before any script runs (SEO, Dec 1, Sim approved): Google can walk from one Pokémon page to others.
// Reads a public build (no build of its own): node experiments/pokemon-links-test.mjs [dist folder, default app/dist]
// Checks, in each page's static HTML (scripts removed): every Pokémon page in the sitemap has at least 5 links to OTHER /pokemon/ pages,
// every such link points at a page in the sitemap, and no page links to itself. (The A-to-Z page /pokemon is not counted: it's not a Pokémon.)
// Failed on main d0d8156d8 (0 links per page); the links come from pages/pokemon.js V2.pkLinksBlock via app/build.mjs.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url))), D = path.resolve(process.argv[2] || path.join(ROOT, 'app/dist'));
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) fails++; };
const sm = fs.existsSync(path.join(D, 'sitemap.xml')) ? fs.readFileSync(path.join(D, 'sitemap.xml'), 'utf8') : '';
const pages = [...sm.matchAll(/<loc>https:\/\/nastyplot\.org\/pokemon\/([a-z0-9-]+)<\/loc>/g)].map(m => m[1]), inMap = new Set(pages);
ok(pages.length > 300, `the sitemap lists the Pokémon pages (${pages.length})`);
const few = [], bad = [], self = [], noFile = [], counts = [];
for (const s of pages) {
  const f = path.join(D, 'pokemon', s + '.html'); if (!fs.existsSync(f)) { noFile.push(s); continue; }
  const h = fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
  const to = [...new Set([...h.matchAll(/<a\b[^>]*\bhref="\/pokemon\/([^"#?]+)"/g)].map(m => m[1]))];
  if (to.includes(s)) self.push(s);
  for (const t of to) if (!inMap.has(t)) bad.push(`${s} -> ${t}`);
  const n = to.filter(t => t !== s && inMap.has(t)).length; counts.push(n); if (n < 5) few.push(`${s} (${n})`);
}
ok(!noFile.length, `every sitemap Pokémon has its page file (missing: ${noFile.slice(0, 5).join(', ') || 'none'})`);
ok(pages.length && !few.length, `every Pokémon page links to at least 5 other Pokémon pages (${pages.length - few.length} of ${pages.length}; fewest: ${counts.length ? Math.min(...counts) : 0}, most: ${counts.length ? Math.max(...counts) : 0}; short: ${few.slice(0, 5).join(', ') || 'none'})`);
ok(!bad.length, `every /pokemon/ link points at a page in the sitemap (bad: ${bad.slice(0, 5).join(', ') || 'none'})`);
ok(!self.length, `no page links to itself (${self.slice(0, 5).join(', ') || 'none'})`);
console.log(fails ? `pokemon-links-test: ${fails} FAILED` : 'pokemon-links-test: all passed');
process.exit(fails ? 1 : 0);
