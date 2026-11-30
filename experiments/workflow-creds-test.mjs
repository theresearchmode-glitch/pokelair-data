// Sim's code review #36 (Nov 29, 2026): a job that never pushes must not keep GitHub's write token in .git/config while
// npm-installed packages run. Fails if a checkout step in such a workflow lacks "persist-credentials: false", or if a
// workflow listed as non-pushing starts running "git push" (then move it to PUSHES and review its token use).
import fs from 'node:fs';
const D = '.github/workflows/', PUSHES = new Set(['update.yml', 'monthly.yml', 'weekly.yml', 'promote.yml']);
let fail = 0, n = 0;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.yml'))) { const t = fs.readFileSync(D + f, 'utf8');
  if (PUSHES.has(f)) continue;
  if (/^\s*[^#\n]*\bgit push\b/m.test(t)) { fail++; console.log(`FAIL  ${f}: pushes, but is not in PUSHES`); }
  const L = t.split('\n');
  L.forEach((l, i) => { if (!/^\s*- uses: actions\/checkout@/.test(l)) return; n++; const ind = l.indexOf('-');
    let j = i + 1, ok = false; while (j < L.length && (L[j].trim() === '' || L[j].search(/\S/) > ind)) { if (/^\s+persist-credentials: false\b/.test(L[j])) ok = true; j++; }
    if (!ok) { fail++; console.log(`FAIL  ${f}:${i + 1}: checkout without persist-credentials: false`); } }); }
console.log(fail ? `workflow-creds-test: ${fail} FAIL` : `workflow-creds-test: PASS (${n} checkout steps)`); process.exit(fail ? 1 : 0);
