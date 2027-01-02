// Monthly accuracy check (Foundation Phase 4, Nov 9; .github/workflows/monthly.yml). Catches the grade slowly drifting.
// A model is trained only on games BEFORE the last CHECK_DAYS days (default 30), exactly as the daily run builds one; then the
// last CHECK_DAYS days (fewer in a new regulation's first weeks, see below) of tournament games are scored the way the site works (experiments/site-board.mjs), so every number is
// real later performance. Scoring only: nothing here tunes anything, and a regulation with sealed games is skipped (below). Fails (exit 1, GitHub emails the owner) when:
//   grade      picks the winner less than 53% of games, or log-loss above 0.688 (coin flip 0.693), or A teams don't beat C teams
//   battle     the one-opponent chance (Plan a Match) is worse than the grade alone by more than 0.002 log-loss
//   threats    the verdicts point the wrong way (95% upper bound below 0)
// Writes out/monthly.json. Usage: node monthly-check.mjs   (needs playwright and a built page: node app/build.mjs)
import fs from 'node:fs'; import {execSync} from 'node:child_process';
const DAYS = +(process.env.CHECK_DAYS || 30), T = 'out/', sh = (c, env = {}) => execSync(c, {stdio: 'inherit', env: {...process.env, ...env}});
const M = JSON.parse(fs.readFileSync(T + 'matches.json', 'utf8')), dayOf = g => M.events[g[3]][1], MIN_TRAIN = 2000;
const skip = (from, games, why) => { console.log(`::warning::monthly check: skipped, ${why}`); fs.writeFileSync(T + 'monthly.json', JSON.stringify({from, games, skipped: true, why})); process.exit(0); };
// Jan 2, 2027: a regulation with sealed games is not scored here: this check prints and publishes its numbers. Reg M-D's tournaments from
// Dec 19, 2026 are sealed (experiments/md-trial.md), and every 30-day window from Jan 1 on holds them. A new sealed trial adds its line here.
const SEALED_REG = {'M-D': '2026-12-19'};
if (!M.reg) skip(null, 0, 'matches.json does not say which regulation it holds, so sealed games cannot be ruled out');
if (SEALED_REG[M.reg]) skip(null, 0, `Reg ${M.reg}'s tournaments from ${SEALED_REG[M.reg]} are sealed (experiments/md-trial.md), so they are not scored or published`);
let FROM = new Date(Date.now() - DAYS * 864e5).toISOString().slice(0, 10), MIN_LATER = 500;
// Jan 2, 2027: matches.json holds this regulation only, so in its first weeks the last 30 days hold every game and nothing is left to
// train on (Jan 1: 0 training games, every team equal, site-board crashed). Then the scored days start later: on the first day with
// MIN_TRAIN games before it, and at least 5,000 games must be left to score (fewer can cross the limits by chance). Limits unchanged.
{ const want = FROM, before = d => M.m.filter(g => dayOf(g) < d).length;
  if (M.m.length && before(FROM) < MIN_TRAIN) { FROM = [...new Set(M.m.map(dayOf))].sort().find(d => d > want && before(d) >= MIN_TRAIN) || null; MIN_LATER = 5000;
    if (!FROM) skip(null, 0, `new regulation, only ${M.m.length} games so far; ${MIN_TRAIN} are needed to train on`);
    console.log(`monthly check: only ${before(want)} games before ${want} (new regulation), so the scored days start on ${FROM}`); } }
const nLater = M.m.filter(g => dayOf(g) >= FROM).length;
console.log(`monthly check: games from ${FROM} (${nLater}) scored by a model trained on games before it`);
if (nLater < MIN_LATER) skip(FROM, nLater, `only ${nLater} games from ${FROM}; ${MIN_LATER} are needed to judge`);
if (process.env.CHECK_PLAN === '1') process.exit(0); // experiments/monthly-window-test.mjs: the plan only
// games before FROM only, for the six records and learned matchups
fs.writeFileSync(T + 'matches_mtrain.json', JSON.stringify({...M, m: M.m.filter(g => M.events[g[3]][1] < FROM)}));
sh('node model.mjs', {MATCHES: T + 'matches.json', TEST_DATE: FROM, TRAIN_ONLY: '1', MODEL_OUT: T + 'model_month.json'});
sh('node six.mjs', {MODEL_FILE: T + 'model_month.json', MATCHES: T + 'matches_mtrain.json'});
sh('node ctr.mjs', {MODEL_FILE: T + 'model_month.json', MATCHES: T + 'matches_mtrain.json'});
sh(`node experiments/site-board.mjs ${T}monthly_pred.json ${T}monthly_board.json`, {SB_MODEL: T + 'model_month.json', BOARD_DATE: FROM, MATCHES: T + 'matches.json', SEALED: '1'});
sh('node experiments/threat-verdict-test.mjs 40000', {THR_MODEL: T + 'model_month.json', THR_FROM: FROM, THR_OUT: T + 'monthly_thr.json'});
const B = JSON.parse(fs.readFileSync(T + 'monthly_board.json', 'utf8')), TH = JSON.parse(fs.readFileSync(T + 'monthly_thr.json', 'utf8'));
const row = p => { const k = Object.keys(B.rows).find(x => x.startsWith(p)); return k ? B.rows[k] : null; }, site = row('site today'), battle = row('site + learned matchups against this opponent');
const won = l => { const m = String((B.lettersAll || {})[l] || '').match(/won ([\d.]+)%/); return m ? +m[1] : null; }, wA = won('A'), wC = won('C');
const bad = [];
if (!site) bad.push('no grade results'); else { if (site.pick < 53) bad.push(`grade picks only ${site.pick}% of winners`); if (site.ll > .688) bad.push(`grade log-loss ${site.ll}`); }
if (wA != null && wC != null && !(wA > wC)) bad.push(`A teams won ${wA}%, not more than C teams (${wC}%)`);
if (site && battle && battle.ll > site.ll + .002) bad.push(`Battle's one-opponent chance (log-loss ${battle.ll}) worse than the grade alone (${site.ll})`);
if (TH.level + TH.level95 < 0) bad.push(`threat verdicts point the wrong way (${TH.level.toFixed(1)} ± ${TH.level95.toFixed(1)} pts)`);
const out = {at: new Date().toISOString().slice(0, 10), from: FROM, games: B.games, grade: site, battle, letters: {A: wA, C: wC}, threats: TH, problems: bad};
fs.writeFileSync(T + 'monthly.json', JSON.stringify(out, null, 1)); for (const f of ['matches_mtrain.json', 'model_month.json', 'monthly_pred.json', 'monthly_board.json', 'monthly_thr.json']) try { fs.unlinkSync(T + f); } catch (e) {}
console.log(`grade: picks ${site && site.pick}% · log-loss ${site && site.ll} · A won ${wA}% vs C ${wC}% · battle log-loss ${battle && battle.ll} · threats ${TH.level.toFixed(1)} ± ${TH.level95.toFixed(1)} pts`);
if (bad.length) { console.log('::error::monthly check: ' + bad.join('; ')); process.exit(1); } console.log('monthly check: ok');
