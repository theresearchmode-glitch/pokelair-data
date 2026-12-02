// Never-get-worse gate (Accuracy Lab step 3, Nov 9, Sim approved). Replaces the fixed "75% of top-cut teams grade B or
// better" bar, which was set on a number that partly counted each team's own wins and swung 72-81% with the sample.
// Re-runs the walk-forward scoreboard on the last 2 weeks before the sealed set (each week scored by a model trained only on
// earlier events) and compares with the approved baseline (experiments/accuracy-baseline.json). Fails (exit 1) if:
//   1. the share of top-4 teams the score calls favoured before their event (at or above the 50%-win score: 80 before bands C, 73.33
//      under C; golden.mjs reads it from the page, Nov 25) is clearly below the baseline (more than 2 standard
//      errors), or below 60% at all (twice what chance gives: B or better is the top 30%);
//   2. the log-loss on those weeks' games is worse than the baseline by more than 0.005 (the daily model guard's tolerance).
// What it can't see: a change smaller than those margins (judge those with walk-forward.mjs + compare.mjs), and the sealed games.
// Usage: node experiments/accuracy-gate.mjs        (needs app/dist/page.html)
import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const B = JSON.parse(fs.readFileSync(ROOT + 'experiments/accuracy-baseline.json', 'utf8'));
/* A new regulation's first weeks (Reg M-D from Dec 2): the baseline weeks (B.cuts) are games of the previous regulation, and the data job
   empties out/matches.json when the regulation switches, so there was nothing to train on ("the model did not ship ... refusing to score
   the fallback") and every run failed. The gate judges the grade's CODE on those fixed weeks, so when today's out/matches.json has no
   game in them it scores them on the newest data commit of the previous regulation (out/reg.json's id differs from today's), in a
   temporary worktree: this checkout's out/ is never touched, even if the run crashes. That commit's games must cover the baseline
   weeks, or the gate fails and says so. Re-record the baseline on the new regulation (with Sim) and this stops being needed. */
import os from 'node:os'; import path from 'node:path';
const day = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const W0 = B.cuts[0], W1 = day(B.cuts[B.cuts.length - 1], 7);
const inWeeks = M => !!(M && Array.isArray(M.events) && M.events.some(e => e && e[1] >= W0 && e[1] < W1));
const git = (a, o = {}) => execFileSync('git', a, {cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...o});
const jsonAt = (c, f) => { try { return JSON.parse(git(['show', `${c}:${f}`])); } catch (e) { return null; } };
let WT = ROOT;
let todayM = null; try { todayM = JSON.parse(fs.readFileSync(ROOT + 'out/matches.json', 'utf8')); } catch (e) {}
if (!inWeeks(todayM)) {
  const cur = (() => { try { return JSON.parse(fs.readFileSync(ROOT + 'out/reg.json', 'utf8')).id; } catch (e) { return null; } })();
  let found = null;
  for (let tries = 0; !found && tries < 6; tries++) {
    for (const c of git(['log', '--format=%H', 'HEAD', '--', 'out/reg.json']).split('\n').filter(Boolean)) { const r = jsonAt(c, 'out/reg.json');
      if (r && r.id && r.id !== cur) { found = {c, reg: r.id}; break; } }
    if (found || git(['rev-parse', '--is-shallow-repository']).trim() !== 'true') break;
    git(['fetch', '-q', '--deepen=300', 'origin']); /* GitHub's checkout has one commit only */ }
  if (!found) { console.log(`  FAIL today's out/matches.json has no game in the baseline weeks (${W0} to ${W1}) and no data commit of a regulation before Reg ${cur} was found`); process.exit(1); }
  if (!inWeeks(jsonAt(found.c, 'out/matches.json'))) { console.log(`  FAIL the newest Reg ${found.reg} data (${found.c.slice(0, 9)}) has no game in the baseline weeks (${W0} to ${W1}): re-record the baseline (with Sim)`); process.exit(1); }
  console.log(`  note: today's out/ is Reg ${cur} with no game in the baseline weeks (${W0} to ${W1}); scoring them on the Reg ${found.reg} data of ${found.c.slice(0, 9)} (${git(['log', '-1', '--format=%cs %s', found.c]).trim()}), in a temporary worktree`);
  WT = fs.mkdtempSync(path.join(os.tmpdir(), 'np-gate-')) + '/';
  git(['worktree', 'add', '-q', '--detach', WT, 'HEAD']);
  /* this checkout's code as it stands (uncommitted changes and new files too), with the older regulation's out/ */
  const changed = git(['ls-files', '-m', '-o', '--exclude-standard']).split('\n').filter(f => f && !f.startsWith('out/') && fs.existsSync(ROOT + f) && fs.statSync(ROOT + f).isFile());
  for (const f of changed) { fs.mkdirSync(path.dirname(WT + f), {recursive: true}); fs.copyFileSync(ROOT + f, WT + f); }
  for (const f of git(['ls-files', '-d']).split('\n').filter(f => f && !f.startsWith('out/'))) fs.rmSync(WT + f, {force: true});
  execFileSync('git', ['checkout', '-q', found.c, '--', 'out/'], {cwd: WT, stdio: 'inherit'});
  fs.symlinkSync(ROOT + 'node_modules', WT + 'node_modules', 'dir');
  execFileSync('node', ['app/build.mjs'], {cwd: WT, stdio: ['ignore', 'ignore', 'inherit']}); }
let S;
try { execFileSync('node', ['experiments/walk-forward.mjs', 'gate', String(B.cuts.length)], {cwd: WT, stdio: 'inherit', env: process.env});
  S = JSON.parse(fs.readFileSync(WT + 'out/wf/gate/summary.json', 'utf8')); }
finally { if (WT !== ROOT) { try { git(['worktree', 'remove', '--force', WT]); } catch (e) { fs.rmSync(WT, {recursive: true, force: true}); try { git(['worktree', 'prune']); } catch (e2) {} } } }
const fails = [], ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails.push(m); };
if (JSON.stringify(S.cuts) !== JSON.stringify(B.cuts)) console.log(`  note: the weeks moved (${S.cuts.join(', ')} vs baseline ${B.cuts.join(', ')}): the sealed set changed; re-record the baseline with Sim`);
const p = B.topCut.share, se = Math.sqrt(p * (1 - p) / B.topCut.n), bar = Math.max(.6, p - 2 * se), T = S.topCut;
ok(T && T.n >= 40 && T.share >= bar, `top-4 teams favoured before their event (scoring ${T && T.even != null ? T.even : 80}+, a 50%+ win chance): ${T ? `${T.good} of ${T.n} (${(T.share * 100).toFixed(1)}%)` : 'none'} · baseline ${(p * 100).toFixed(1)}% · bar ${(bar * 100).toFixed(1)}% (2 standard errors below, never under 60%)`);
ok(S.ll <= B.ll + .005, `log-loss on ${S.games} later games: ${S.ll} · baseline ${B.ll} · allowed up to ${(B.ll + .005).toFixed(5)}`);
console.log(`  (higher grade wins ${S.pick}% · calibration gap ${S.calGap} pts)`);
console.log(fails.length ? `\n${fails.length} FAILED` : '\nGATE PASSED'); process.exit(fails.length ? 1 : 0);
