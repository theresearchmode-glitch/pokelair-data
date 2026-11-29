// Test for experiments/fields-audit.mjs and the Dec 2, 2026 balance patch (official news 877), run on a scratch copy, never the real tree.
// Why: once experiments/apply-dec2-patch.mjs is committed (Rock Slide 95; Steel Wing, Screech, Metal Sound, Frost Breath 100),
// fields-audit compares our accuracies with Showdown's champions mod. Showdown's patch (smogon/pokemon-showdown#12475) was still a
// draft on Nov 29, so the pinned reference says the OLD numbers, fields-audit fails, the "test" job goes red and Promote never moves
// live: the live data would freeze from the night Reg M-D starts. From the patch time the official numbers are the reference.
// Checks (fake clock injected with a preload; fields-audit itself unchanged by the test):
//   1. unpatched data, clock Nov 30: passes (nothing changes before the patch time)
//   2. patched data, clock Dec 3: passes (fails without the fix: "acc differs from the reference: Rock Slide 90 (ours 95/95)...")
//   3. patched data, clock Nov 30: fails (the patch values are not accepted early)
//   4. unpatched data, clock Dec 3: fails (after the patch time the old numbers are wrong)
// If the pinned Showdown already has the patch, 3 and 4 are reported as not applicable (the reference itself has moved).
// Run: node experiments/fields-audit-dec2-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, passes = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'fields-audit-dec2-'));
const clock = path.join(TMP, 'fake-clock.mjs');
fs.writeFileSync(clock, `const T = Date.parse(process.env.FAKE_NOW); if (Number.isNaN(T)) throw new Error('FAKE_NOW not set');\nDate.now = () => T;\n`);

function scratch(name) {
  const d = path.join(TMP, name);
  fs.mkdirSync(path.join(d, 'experiments'), {recursive: true}); fs.mkdirSync(path.join(d, 'app/test'), {recursive: true});
  for (const f of ['experiments/fields-audit.mjs', 'experiments/apply-dec2-patch.mjs', 'app/test/run.mjs', 'package.json']) fs.copyFileSync(path.join(ROOT, f), path.join(d, f));
  fs.cpSync(path.join(ROOT, 'app/src'), path.join(d, 'app/src'), {recursive: true});
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(d, 'node_modules'), 'dir');
  return d;
}
const audit = (d, when) => spawnSync(process.execPath, ['--import', 'file://' + clock, path.join(d, 'experiments/fields-audit.mjs')],
  {encoding: 'utf8', env: {...process.env, FAKE_NOW: when, FIELDS_OUT: path.join(ROOT, 'out')}});
const why = r => ((r.stdout + r.stderr).match(/acc differs[^\n]*/) || [(r.stdout + r.stderr).trim().split('\n').pop() || ''])[0].slice(0, 160);

try {
  let refPatched = false;
  try { const PS = createRequire(path.join(ROOT, 'package.json'))('pokemon-showdown'); refPatched = PS.Dex.mod('champions').moves.get('Rock Slide').accuracy === 95; } catch (e) {}
  const un = scratch('unpatched'), pa = scratch('patched');
  const ap = spawnSync(process.execPath, [path.join(pa, 'experiments/apply-dec2-patch.mjs'), '--root', pa, '--write', '--force'], {encoding: 'utf8'});
  ok(ap.status === 0, `0. apply-dec2-patch.mjs --write --force on the scratch copy (exit ${ap.status})`);
  const acc = fs.readFileSync(path.join(pa, 'app/src/data/move-acc.js'), 'utf8');
  ok(/"Rock Slide":95/.test(acc) && !/"Screech":/.test(acc), '0. the scratch copy is patched (Rock Slide 95, Screech left the under-100 list)');
  const a = audit(un, '2026-11-30T12:00:00Z'); ok(a.status === 0, `1. unpatched data, clock Nov 30: fields-audit passes (exit ${a.status}) ${a.status ? why(a) : ''}`);
  const b = audit(pa, '2026-12-03T12:00:00Z'); ok(b.status === 0, `2. patched data, clock Dec 3: fields-audit passes (exit ${b.status}) ${b.status ? why(b) : ''}`);
  if (refPatched) console.log('  N/A   3-4: the pinned Showdown already has the patch (Rock Slide 95), so the reference itself moved');
  else {
    const c = audit(pa, '2026-11-30T12:00:00Z'); ok(c.status !== 0 && /Rock Slide 90/.test(c.stdout + c.stderr), `3. patched data, clock Nov 30: fields-audit fails (exit ${c.status}) ${why(c)}`);
    const e = audit(un, '2026-12-03T12:00:00Z'); ok(e.status !== 0 && /Rock Slide 95/.test(e.stdout + e.stderr), `4. unpatched data, clock Dec 3: fields-audit fails (exit ${e.status}) ${why(e)}`);
  }
} finally { fs.rmSync(TMP, {recursive: true, force: true}); }
console.log(fails ? `fields-audit-dec2-test: ${fails} FAILED, ${passes} passed` : `fields-audit-dec2-test: ALL ${passes} PASSED`);
process.exit(fails ? 1 : 0);
