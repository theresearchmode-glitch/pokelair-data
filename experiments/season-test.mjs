// Sim's code review #28 (Nov 29, 2026): every script names the season the same way (September to August). Fails if
// official.mjs or calendar.mjs works out the season by its own rule, or if seasonOf() puts August in the next season.
import fs from 'node:fs';
import {seasonOf} from '../formats.mjs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
ok(seasonOf(new Date('2027-08-20T12:00:00Z')) === 2027, 'August 2027 (World Championships) is not in the 2027 season');
ok(seasonOf(new Date('2026-09-01T00:00:00Z')) === 2027, 'September 2026 does not start the 2027 season');
ok(seasonOf(new Date('2026-11-30T12:00:00Z')) === 2027, 'Nov 30, 2026 is not in the 2027 season');
for (const f of ['official.mjs', 'calendar.mjs']) { const t = fs.readFileSync(f, 'utf8');
  ok(/season = seasonOf\(now\)/.test(t), `${f} does not use seasonOf()`); ok(!/getUTCMonth\(\) >= [0-9]/.test(t), `${f} still has its own season-month rule`); }
console.log(fail ? `season-test: ${fail} FAIL` : 'season-test: PASS'); process.exit(fail ? 1 : 0);
