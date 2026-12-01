// Sim's code review #33 + #34 (Nov 29). Fails if:
//   (a) a known-marked behaviour test that fails in a NEW way is still called "known", or a passing one (FIXED?) doesn't fail the run;
//   (b) a known-v2.json entry has no reason or no expected error text (an unchecked mark can hide a new bug);
//   (c) run.mjs stops using classify/runFails;
//   (d) a deploy smoke test goes back to a fixed sleep instead of waiting for this build's /build.txt.
// Usage: node experiments/known-test.mjs
import fs from 'node:fs'; import path from 'node:path';
import {classify, runFails, knownWhy, knownExpect} from '../app/test/behaviour/classify.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL  ' + m); } };
const K = {why: 'wording differs on purpose', expect: 'No matches'};
// (a)
ok(classify('', null).r === 'pass', 'an unmarked passing test is not "pass"');
ok(classify('', new Error('boom')).r === 'FAIL', 'an unmarked failing test is not FAIL');
ok(classify(K, new Error('expected "No matches. Try" got "No Pokémon called"')).r === 'known', 'a marked test failing its expected way is not "known"');
ok(classify(K, new Error('timed out after 60s')).r === 'FAIL', 'a marked test failing a NEW way is hidden as "known"');
ok(classify(K, null).r === 'FIXED?', 'a marked test that passes is not FIXED?');
ok(classify('old string reason', new Error('anything')).r === 'known', 'a plain-string mark (old form) no longer reads as known');
ok(runFails([{r: 'pass'}, {r: 'FIXED?'}]), 'FIXED? does not fail the run');
ok(runFails([{r: 'FAIL'}]), 'FAIL does not fail the run');
ok(!runFails([{r: 'pass'}, {r: 'known'}, {r: 'skip'}]), 'a clean run (pass/known/skip) fails');
// (b)
const kv = JSON.parse(fs.readFileSync(path.join(root, 'app/test/behaviour/known-v2.json'), 'utf8')); let n = 0;
for (const [g, o] of Object.entries(kv)) for (const [id, k] of Object.entries(o)) { n++;
  ok(knownWhy(k).length >= 10, `${g}:${id} has no reason`);
  ok(knownExpect(k).length >= 6, `${g}:${id} has no expected error text (expect), so any failure would read as known`); }
ok(n > 0, 'known-v2.json is empty or unreadable');
// (c)
const run = fs.readFileSync(path.join(root, 'app/test/behaviour/run.mjs'), 'utf8');
ok(/classify\(knownOf\(T\), err\)/.test(run) && /process\.exit\(runFails\(res\)/.test(run), 'run.mjs does not use classify() and runFails()');
// (d)
for (const f of ['deploy.yml', 'practice-deploy.yml']) { const y = fs.readFileSync(path.join(root, '.github/workflows', f), 'utf8');
  ok(!/^\s*sleep \d+/m.test(y), `${f} still starts its smoke test with a fixed sleep`);
  ok(/> site\/build\.txt/.test(y), `${f} does not write this build's mark (site/build.txt) after public-site.mjs`);
  ok(/--max-time \d+/.test(y) && /build\.txt\?t=/.test(y) && /grep -qE '\^\[0-9\]\+-\[0-9\]\+\$' \|\| \{/.test(y), `${f}: the /build.txt wait lacks the token check, the 10 s read limit or the cache-buster (Maggi M95)`);
  ok(/build\.txt/.test(y) && (y.match(/BUILD_TOKEN: \$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/g) || []).length === 2, `${f} does not wait for this build's /build.txt (BUILD_TOKEN on the build and smoke steps)`); }

console.log(fail ? `known-test: ${fail} FAIL, ${pass} pass` : `known-test: PASS (${pass} checks)`); process.exit(fail ? 1 : 0);
