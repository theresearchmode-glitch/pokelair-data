// Sim's code review #27 (Nov 29, 2026): player ID numbers keep names out of our files, but they can often be matched to players
// by lining our public event files up with the events' own published standings. So no file may promise more than that.
// Fails if pid.mjs, docs/legal-sources.md or any page source calls the player numbers anonymous or untraceable, or brings back the
// old claim. (The visitor's own storage ID on About is a different thing and is not checked here.)
import fs from 'node:fs';
import path from 'node:path';
const files = ['pid.mjs', 'docs/legal-sources.md', ...fs.readdirSync('app/src/app').filter(f => f.endsWith('.js')).map(f => path.join('app/src/app', f))];
const BAD = [/turn a public name into our number/i, /\buntraceable\b/i, /can(?:no|')t be traced/i, /anonymous player (?:ids?|numbers?)/i, /player (?:ids?|numbers?) (?:are|stay) anonymous/i];
let fail = 0;
for (const f of files) { const t = fs.readFileSync(f, 'utf8');
  for (const re of BAD) { const m = t.match(re); if (m) { fail++; console.log(`FAIL  ${f}: overstated player-ID privacy claim: "${m[0]}"`); } } }
/* the honest statement must be there, so deleting the paragraph can't pass either */
if (!/They are not anonymous/.test(fs.readFileSync('docs/legal-sources.md', 'utf8'))) { fail++; console.log('FAIL  docs/legal-sources.md: the player-ID limits paragraph is missing'); }
console.log(fail ? `privacy-claims: ${fail} FAIL` : `privacy-claims: PASS (${files.length} files)`); process.exit(fail ? 1 : 0);
