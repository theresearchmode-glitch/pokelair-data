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
// Works before AND after the patch commit: in post-patch mode the unpatched copy is rebuilt from git (Kip job 87).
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
  // Kip job 87 (Nov 28): after the patch commit the repo's own files ARE patched, so a copy of them is no longer "unpatched" and checks 1/4
  // would fail on the night. Post-patch mode (as apply-dec2-patch-test): the unpatched copy gets the pre-patch files from git (978d8213).
  const probe = spawnSync(process.execPath, [path.join(ROOT, 'experiments/apply-dec2-patch.mjs'), '--root', ROOT], {encoding: 'utf8'});
  if (probe.status === 0 && /nothing to change/.test(probe.stdout + probe.stderr)) {
    const PRE = '978d82138db6d8f0d3863bdb86d51a9fe2c5e906' /* full id: a shallow CI checkout can fetch a full commit id, not a short one */, T = ['app/src/data/data.js', 'app/src/data/info-text.js', 'app/src/data/move-acc.js', 'app/src/data/move-meta.js', 'app/src/v2/pages/infosheet.js', 'app/test/run.mjs'];
    const load = ref => { const o = {}; for (const f of T) { const g = spawnSync('git', ['-C', ROOT, 'show', `${ref}:${f}`], {encoding: 'utf8', maxBuffer: 1 << 28}); if (g.status !== 0) return null; o[f] = g.stdout; } return o; };
    let pre = load(PRE); if (!pre) { spawnSync('git', ['-C', ROOT, 'fetch', '--depth=1', 'origin', PRE], {encoding: 'utf8'}); pre = load(PRE); }
    ok(!!pre, `0. post-patch mode: the repo is already patched; the unpatched copy uses the pre-patch files from ${PRE}`);
    if (pre) for (const [f, txt] of Object.entries(pre)) fs.writeFileSync(path.join(un, f), txt);
  }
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
