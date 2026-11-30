// Sim's code review #10 (Nov 29, 2026): every request the data job makes names NastyPlot (User-Agent) and is paced
// (docs/legal-sources.md). Fails if a top-level *.mjs calls the plain fetch() instead of http.mjs politeFetch.
// Allowed: http.mjs itself; files that import politeFetch AS fetch; official.mjs (sends http.mjs's UA and paces each site itself).
import fs from 'node:fs';
const ALLOW = {'http.mjs': 'defines politeFetch', 'official.mjs': "sends http.mjs's UA and its own per-site GAP pacing"};
let fail = 0, n = 0;
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.mjs'))) { const t = fs.readFileSync(f, 'utf8'); n++;
  if (ALLOW[f]) { if (f === 'official.mjs' && !/import \{UA as HTTP_UA\} from '\.\/http\.mjs'/.test(t)) { fail++; console.log(`FAIL  ${f}: allowed only while it sends http.mjs's UA`); } continue; }
  if (/import \{[^}]*politeFetch as fetch[^}]*\} from '\.\/http\.mjs'/.test(t)) continue;
  const code = t.replace(/^\s*\/\/.*$/gm, ''); /* line comments only: a '/*' inside a string must not hide code */
  for (const m of code.matchAll(/(^|[^\w.])fetch\(/g)) { fail++; const line = code.slice(0, m.index).split('\n').length; console.log(`FAIL  ${f}:${line}: plain fetch() (use politeFetch from http.mjs)`); } }
console.log(fail ? `polite-fetch-test: ${fail} FAIL` : `polite-fetch-test: PASS (${n} files)`); process.exit(fail ? 1 : 0);
