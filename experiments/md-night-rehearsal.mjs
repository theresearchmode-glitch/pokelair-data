// One-command rehearsal of THE NIGHT ORDER (Kip Job 145, node-only).
// Creates an isolated scratch git worktree (never touches the real checkout), loads frozen out/
// (default 0c992f6977bc1cecc4e03eb269969a82b99681cf), fakes the clock (--now, default 2026-12-02T02:30:00Z),
// runs THE NIGHT ORDER steps 3 and 6 mirroring docs/rebuild/md-start-night-plan.md (verified against the doc
// at startup) with a test --add file, then runs the switch checks (reg-guard, regstate, split-docs,
// md-day-one-test, health --now).
// Prints a checklist: step | command | exit | last line | PASS/FAIL; exits 1 on any FAIL.
//
// Usage:
//   node experiments/md-night-rehearsal.mjs [--now 2026-12-02T02:30:00Z] [--frozen <sha>] [--add <file>] [--keep]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readGenSpec} from './fetch-ps-raw.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
function getArg(flag, def = null) {
  const i = args.indexOf(flag);
  if (i >= 0 && i + 1 < args.length) return args[i + 1];
  const eq = args.find(a => a.startsWith(flag + '='));
  return eq ? eq.slice(flag.length + 1) : def;
}
const NOW = getArg('--now', '2026-12-02T02:30:00Z');
const NOW_DAY = NOW.slice(0, 10);
const FROZEN = getArg('--frozen', '0c992f6977bc1cecc4e03eb269969a82b99681cf');
const USER_ADD = getArg('--add', null);
const KEEP = args.includes('--keep');

const nowMs = Date.parse(NOW);
if (!Number.isFinite(nowMs)) {
  console.error(`md-night-rehearsal: invalid --now "${NOW}"`);
  process.exit(2);
}

// Verify docs/rebuild/md-start-night-plan.md contains the expected NIGHT ORDER commands we mirror
const PLAN_PATH = path.join(ROOT, 'docs/rebuild/md-start-night-plan.md');
const planText = fs.readFileSync(PLAN_PATH, 'utf8');
const EXPECTED_DOC_TOKENS = [
  'apply-dec2-patch.mjs --write',
  'md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add',
  'gen-move-meta.mjs',
  'fetch-ps-raw.mjs --out',
  'gen-info-text.mjs',
  'rules-fixes-test.mjs --src',
  'md-day-one-test',
];
const missingDoc = EXPECTED_DOC_TOKENS.filter(t => !planText.includes(t));
if (missingDoc.length) {
  console.error(`md-night-rehearsal: docs/rebuild/md-start-night-plan.md drifted; missing: ${missingDoc.join(', ')}`);
  process.exit(2);
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'np-md-rehearsal-'));
const WT = path.join(TMP, 'wt');
const PSRAW = path.join(TMP, 'psraw');
const CLOCK_CJS = path.join(TMP, 'fake-clock.cjs');
const ADD_FILE = USER_ADD ? path.resolve(USER_ADD) : path.join(TMP, 'test-add.json');
const rows = []; // {step, cmd, exit, last, ok}
let wtCreated = false;

function lastLine(s) {
  const lines = (s || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  return lines.length ? lines[lines.length - 1] : '(no output)';
}

function runStep(step, cmdDisplay, bin, binArgs, {cwd = WT, env = {}, allowNonZero = false} = {}) {
  const r = spawnSync(bin, binArgs, {
    cwd,
    encoding: 'utf8',
    env: {...process.env, ...env},
    maxBuffer: 50e6,
  });
  const code = r.status === null ? 1 : r.status;
  const out = (r.stdout || '') + (r.stderr ? '\n' + r.stderr : '');
  const ok = allowNonZero ? true : code === 0;
  rows.push({step, cmd: cmdDisplay, exit: code, last: lastLine(out), ok});
  return {code, out, ok};
}

try {
  // 1. Create isolated detached worktree at HEAD (real checkout untouched)
  execFileSync('git', ['worktree', 'add', '--detach', WT, 'HEAD'], {cwd: ROOT, stdio: 'pipe'});
  wtCreated = true;

  // 2. Link built node_modules into scratch worktree
  const rootNM = path.join(ROOT, 'node_modules');
  if (!fs.existsSync(path.join(rootNM, 'pokemon-showdown/dist'))) {
    console.error('md-night-rehearsal: node_modules/pokemon-showdown/dist missing. Run: npm ci && (cd node_modules/pokemon-showdown && node build)');
    process.exit(2);
  }
  fs.symlinkSync(rootNM, path.join(WT, 'node_modules'), 'dir');

  // 3. Load frozen out/ into scratch worktree only
  execFileSync('git', ['checkout', FROZEN, '--', 'out/'], {cwd: WT, stdio: 'pipe'});

  // 4. Write fake-clock preload (pins Date.now() and new Date() with 0 args to --now)
  fs.writeFileSync(CLOCK_CJS,
    `const FIXED = ${nowMs};\n` +
    `const RealDate = Date;\n` +
    `function FakeDate(...a) {\n` +
    `  if (!(this instanceof FakeDate)) return new RealDate(FIXED).toString();\n` +
    `  return a.length ? new RealDate(...a) : new RealDate(FIXED);\n` +
    `}\n` +
    `FakeDate.now = () => FIXED;\n` +
    `FakeDate.parse = RealDate.parse;\n` +
    `FakeDate.UTC = RealDate.UTC;\n` +
    `FakeDate.prototype = RealDate.prototype;\n` +
    `globalThis.Date = FakeDate;\n`
  );

  // 5. Write default 1-mon test --add file if caller didn't supply one (real Showdown species not in M-C so SPECIES_WT has its weight)
  if (!USER_ADD) {
    fs.writeFileSync(ADD_FILE, JSON.stringify([
      {n: 'Cresselia', b: 'Cresselia', sprite: 488, t: ['Psychic'], st: [120, 70, 110, 75, 120, 85], a: ['Levitate'], learnFrom: 'Heatran'},
    ], null, 2) + '\n');
  }

  // --- THE NIGHT ORDER Step 3: PATCH FIRST (mirrors docs/rebuild/md-start-night-plan.md:23) ---
  runStep('3a patch', `node experiments/apply-dec2-patch.mjs --write --now ${NOW}`,
    process.execPath, ['experiments/apply-dec2-patch.mjs', '--write', '--now', NOW]);

  // --- THE NIGHT ORDER Step 6: ROSTER SECOND (mirrors docs/rebuild/md-start-night-plan.md:26-36) ---
  runStep('6a roster', `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write`,
    process.execPath, ['experiments/md-roster-step.mjs', '--ps', 'node_modules/pokemon-showdown', '--reg', 'M-D', '--add', ADD_FILE, '--write']);

  runStep('6b move-meta', `node experiments/gen-move-meta.mjs "$PWD" "$PWD"`,
    process.execPath, ['experiments/gen-move-meta.mjs', WT, WT]);

  // 6c-fetch: try fetch-ps-raw.mjs first; if network is unavailable, stage the exact 5 readGenSpec() files from local node_modules/pokemon-showdown
  const fetchRes = spawnSync(process.execPath, ['experiments/fetch-ps-raw.mjs', '--out', PSRAW], {
    cwd: WT, encoding: 'utf8', maxBuffer: 50e6,
  });
  if (fetchRes.status === 0) {
    rows.push({step: '6c fetch-ps-raw', cmd: 'node experiments/fetch-ps-raw.mjs --out <psraw>', exit: 0, last: lastLine(fetchRes.stdout + '\n' + fetchRes.stderr), ok: true});
  } else {
    fs.mkdirSync(PSRAW, {recursive: true});
    const spec = readGenSpec(path.join(WT, 'experiments/gen-info-text.mjs'));
    let copied = 0;
    for (const rel of spec.files) {
      const src = path.join(WT, 'node_modules/pokemon-showdown', rel);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(PSRAW, rel.replace(/\//g, '_')));
        copied++;
      }
    }
    const ok = copied === spec.files.length;
    rows.push({
      step: '6c fetch-ps-raw',
      cmd: 'node experiments/fetch-ps-raw.mjs --out <psraw> (local PS fallback)',
      exit: ok ? 0 : 1,
      last: ok ? `staged ${copied}/${spec.files.length} raw .ts files from local node_modules/pokemon-showdown (fetch exit ${fetchRes.status})` : `fallback missing files (${copied}/${spec.files.length})`,
      ok,
    });
  }

  runStep('6c gen-info-text', 'PSDIR=<psraw> node experiments/gen-info-text.mjs',
    process.execPath, ['experiments/gen-info-text.mjs'], {env: {PSDIR: PSRAW}});

  runStep('6d patch-again', `node experiments/apply-dec2-patch.mjs --write --now ${NOW}`,
    process.execPath, ['experiments/apply-dec2-patch.mjs', '--write', '--now', NOW]);

  runStep('6e patch-test', 'node experiments/apply-dec2-patch-test.mjs',
    process.execPath, ['experiments/apply-dec2-patch-test.mjs']);

  runStep('6e fields-dec2', 'node experiments/fields-audit-dec2-test.mjs',
    process.execPath, ['experiments/fields-audit-dec2-test.mjs']);

  runStep('6e rules-fixes', 'node -r <clock> experiments/rules-fixes-test.mjs --src',
    process.execPath, ['-r', CLOCK_CJS, 'experiments/rules-fixes-test.mjs', '--src']);

  runStep('6e md-day-one', 'node experiments/md-day-one-test.mjs',
    process.execPath, ['experiments/md-day-one-test.mjs']);

  // --- Switch checks: flip out/reg.json to M-D (as step 4's data job does at 02:00Z), then reg-guard, regstate, split-docs, md-day-one-test, health ---
  fs.writeFileSync(path.join(WT, 'out/reg.json'), JSON.stringify({
    id: 'M-D', name: 'Regulation M-D', since: NOW_DAY, updated: NOW,
    sources: {limitless: {id: 'M-D', events: 0}, showdown: {id: 'M-D', replays: 0}},
  }, null, 2) + '\n');
  rows.push({step: 'sw reg.json->M-D', cmd: `write out/reg.json (id=M-D, since=${NOW_DAY})`, exit: 0, last: `out/reg.json set to M-D since ${NOW_DAY}`, ok: true});

  runStep('sw reg-guard', 'node -r <clock> reg-guard.mjs',
    process.execPath, ['-r', CLOCK_CJS, 'reg-guard.mjs']);

  runStep('sw regstate', 'node -r <clock> regstate.mjs',
    process.execPath, ['-r', CLOCK_CJS, 'regstate.mjs']);

  runStep('sw split-docs', 'node split-docs.mjs',
    process.execPath, ['split-docs.mjs']);

  runStep('sw md-day-one', 'node experiments/md-day-one-test.mjs',
    process.execPath, ['experiments/md-day-one-test.mjs']);

  runStep('sw health', `node health.mjs --now=${NOW_DAY}`,
    process.execPath, ['health.mjs', `--now=${NOW_DAY}`]);
} finally {
  if (!KEEP) {
    if (wtCreated) {
      try { execFileSync('git', ['worktree', 'remove', '--force', WT], {cwd: ROOT, stdio: 'pipe'}); } catch {}
    }
    fs.rmSync(TMP, {recursive: true, force: true});
  } else {
    console.log(`(kept scratch worktree at ${WT})`);
  }
}

console.log(`# Reg M-D Night Rehearsal (--now=${NOW}, frozen=${FROZEN.slice(0, 8)})`);
console.log('step | command | exit | last line | status');
console.log('---|---|---:|---|---');
let fails = 0;
for (const r of rows) {
  if (!r.ok) fails++;
  const cleanLast = r.last.replace(/\|/g, '/').slice(0, 140);
  console.log(`${r.step} | ${r.cmd} | ${r.exit} | ${cleanLast} | ${r.ok ? 'PASS' : 'FAIL'}`);
}
console.log(`\nmd-night-rehearsal: ${rows.length - fails}/${rows.length} PASSED${fails ? ` (${fails} FAILED)` : ''}`);
process.exit(fails ? 1 : 0);
