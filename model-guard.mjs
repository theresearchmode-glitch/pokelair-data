// Daily model guard (Foundation Phase 4, Nov 9; reworked Dec 21): runs after model.mjs, six.mjs and ctr.mjs and decides which
// out/model.json the day keeps. Every model must be SOUND: complete (the team factors and the grade's reference distribution present,
// calibration 0.6-1.2), better than a coin flip on held-out games, and its own numbers must pick the winner in more than DIRECTION of
// all games (real models: 0.557-0.569; the same models with every number reversed: 0.43-0.44, which the held-out figure written inside
// the file cannot show). Then two cases:
//   A. A working model of this regulation exists (the committed one has ships:true). Today's must also be STEADY against it: 90%+ as many
//      Pokémon, held-out log-loss not worse by more than 0.005, team factors still negative, and the 200 most-played real sixes in the
//      same order (rank correlation 0.85+). If not, the committed model is put back and the run exits 1 (recorded by skip.mjs). But a
//      sound model that is unsteady in STEADY_DAYS data days in a row, each agreeing with the one before it, is taken: the metagame
//      really moved. Without that the committed model only gets older and the gap wider, so no later model could ever pass.
//   B. No working model yet (a new regulation; the committed one is ships:false and holds no numbers). There is nothing to compare
//      with: the old check compared with the empty model, where every team ties, so its rank correlation was noise around 0 and no first
//      model could pass (Dec 21, Reg M-D: -0.103 needed 0.85). Instead the first model turns on after it qualifies on QUALIFY_DAYS data
//      days in a row: model.mjs says it ships, it is sound, has MIN_FIRST+ Pokémon and negative team factors, and agrees with the day
//      before (rank correlation 0.85+). One good day is not enough: Reg M-D passed the ship test on some days and failed on the next.
//      Until then the day's file is a fresh, empty not-ready model (the site keeps its Early Score) and the run is healthy.
// If anything here crashes, the committed working model is put back (or the empty not-ready one written) and the run exits 1: a day's
// model never goes through unchecked. The day counts live in data/model-guard.json (GUARD_STATE overrides). GUARD_PREV=<file> compares
// with that file instead of git's committed copy (for tests).
import fs from 'node:fs'; import path from 'node:path'; import {execSync} from 'node:child_process'; import {activeReg, SITE_REG} from './formats.mjs';
const QUALIFY_DAYS = 3, STEADY_DAYS = 3, MIN_FIRST = 150, DIRECTION = .52, MIN_GAMES = 300, AGREE = .85;
const F = 'out/model.json', SF = process.env.GUARD_STATE || 'data/model-guard.json';
const write = (f, txt) => { fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f + '.tmp', txt); fs.renameSync(f + '.tmp', f); }; // never half a file
const parse = t => { try { return JSON.parse(t); } catch (e) { return null; } }, read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
let prevTxt = null; try { prevTxt = process.env.GUARD_PREV ? fs.readFileSync(process.env.GUARD_PREV, 'utf8') : execSync('git show HEAD:' + F, {encoding: 'utf8', maxBuffer: 64e6}); } catch (e) {}
const rawPrev = prevTxt ? parse(prevTxt) : null; if (prevTxt && !rawPrev) console.log('::warning::model guard: the committed model file cannot be read; treated as no model');
const now = read(F), curReg = (now && now.reg) || activeReg().id, prevReg = rawPrev && (rawPrev.reg || SITE_REG.id), nMons = m => { const old = new Set((m && m.oldMons) || []); return Object.keys((m && m.mons) || {}).filter(n => !old.has(n)).length; }; // carry-over: only Pokémon with games in this regulation count
const prev = rawPrev && prevReg === curReg && rawPrev.ships && nMons(rawPrev) ? rawPrev : null; // only a model that really works can be compared with
// the shape model.mjs writes when a model doesn't ship: no numbers at all, so nothing on the page can read half a model
const notReady = why => { const {sixes, sixesNote, ctr, ctrNote, ...m} = now || {v: 3, updated: new Date().toISOString(), games: 0, events: 0};
  write(F, JSON.stringify({...m, reg: curReg, ships: false, dist: null, setRange: {}, setFreq: {}, team: {}, mons: {}, pairs: {}, monSd: {}, pairSd0: null, pairSd: {}, sets: {}, pilot: {}, notReady: why})); };
const keepOld = why => { if (prev) write(F, prevTxt); else notReady(why); };
function guard() {
  if (!now) { keepOld('the day\'s model file cannot be read'); console.log(`::warning::model guard: the day's model file cannot be read -> ${prev ? 'kept the previous model' : 'the Early Score stays'}`); return 1; }
  if (rawPrev && prevReg !== curReg) console.log(`model guard: ignoring previous ${prevReg} model (active ${curReg})`);
  const M = read('out/matches.json');
  // a day is a day of match data, not of training: a day the match source was down retrains yesterday's games and must not count again.
  // "In a row" allows one missed day (a late or skipped update) between two data days; a longer gap starts the count again.
  const day = String((M && M.updated) || now.updated || new Date().toISOString()).slice(0, 10), GAP = 2 * 864e5;
  const s0 = read(SF), state = s0 && s0.reg === curReg ? s0 : {reg: curReg}, save = o => write(SF, JSON.stringify({reg: curReg, checked: day, ...o}));
  const days = a => { const l = (Array.isArray(a) ? a : []).filter(d => d !== day), last = l[l.length - 1]; return last && Date.parse(day) > Date.parse(last) && Date.parse(day) - Date.parse(last) <= GAP ? l : []; };
  // model.mjs did not ship today and left the committed file in place: nothing new to judge, and the day counts stay as they are
  if (prev && now.ships && now.updated === prev.updated && JSON.stringify([now.mons, now.pairs, now.team, now.dist]) === JSON.stringify([prev.mons, prev.pairs, prev.team, prev.dist])) { console.log(`model guard: no new model today; the ${curReg} model of ${String(prev.updated).slice(0, 10)} stays`); return 0; }
  if (!prev && !now.ships && rawPrev && prevReg === curReg && now.updated && now.updated === rawPrev.updated && nMons(now) === 0) { console.log(`model guard: no new model today; the Early Score stays`); return 0; }
  if (!now.ships) { if (prev) { console.log(`::warning::model guard: ${curReg} model did not ship -> kept previous ${curReg} model`); write(F, prevTxt); return 1; }
    save({qualified: [], unsteady: []});
    console.log(`model guard: ${curReg} not ready (${now.games || 0} games, ${now.events || 0} events); no previous ${curReg} model, accepted`); return 0; }
  const strength = (m, ns) => { let v = 0; for (const n of ns) v += m.mons[n] || 0; for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) { const k = ns[i] < ns[j] ? ns[i] + '|' + ns[j] : ns[j] + '|' + ns[i]; v += (m.pairs || {})[k] || 0; } return v; };
  const teams = M && Array.isArray(M.teams) && Array.isArray(M.m) ? M.teams.map(t => t.split('|')) : null;
  const top = (() => { if (!teams) return []; const cnt = new Map(); for (const g of M.m) for (const t of [g[0], g[1]]) cnt.set(t, (cnt.get(t) || 0) + 1);
    return [...cnt].sort((a, b) => b[1] - a[1]).map(([t]) => teams[t]).filter(t => t && t.length === 6).slice(0, 200); })();
  const ranks = a => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length); o.forEach(([, i], k) => r[i] = k); return r; };
  const agree = (m1, m2) => { const a = ranks(top.map(t => strength(m1, t))), c = ranks(top.map(t => strength(m2, t))), n = a.length; if (n < 10) return null; let d2 = 0; for (let i = 0; i < n; i++) d2 += (a[i] - c[i]) ** 2; return 1 - 6 * d2 / (n * (n * n - 1)); };
  // sound (no way around these)
  const bad = [], tf = k => now.team && typeof now.team[k] === 'number' ? now.team[k] : null;
  if (!teams) bad.push('the match file cannot be read, so the model cannot be checked');
  else { const s = teams.map(t => strength(now, t)); let n = 0, right = 0;
    for (const g of M.m) { if (g[2] === .5 || g[0] === g[1] || s[g[0]] === s[g[1]]) continue; n++; if ((s[g[0]] > s[g[1]]) === (g[2] === 1)) right++; }
    console.log(`model guard: its own numbers pick the winner in ${n ? (right / n * 100).toFixed(1) : '—'}% of ${n} games`);
    if (n < MIN_GAMES) bad.push(`only ${n} games its numbers can judge (${MIN_GAMES} needed)`); // no games, or numbers that call every game a tie
    else if (right / n <= DIRECTION) bad.push(`its own numbers pick the winner in only ${(right / n * 100).toFixed(1)}% of games (more than ${DIRECTION * 100}% needed)`); }
  if (nMons(now) < MIN_FIRST) bad.push(`only ${nMons(now)} Pokémon (${MIN_FIRST} needed)`);
  const broken = bad.length > 0;
  for (const k of ['noMega', 'protectLow']) if (tf(k) == null || tf(k) >= .1) bad.push(`team factor ${k} missing or clearly positive (${tf(k)})`);
  if (!(now.calib >= .6 && now.calib <= 1.2)) bad.push(`calibration ${now.calib} outside 0.6-1.2`);
  // carry-over: the stretch is fixed at 1, so the check above can't fail; the measured slope must still be clearly positive. It is noisy in a
  // young regulation (0.46 on a good Reg M-C model), so this only stops a model whose numbers say almost nothing
  if (now.carry) { const sl = now.eval && now.eval.model_teams_only_calibrated ? now.eval.model_teams_only_calibrated.slope : null; if (!(sl >= .3)) bad.push(`measured stretch ${sl} (0.3 needed with the carry-over)`); }
  if (!(now.dist && Array.isArray(now.dist.q) && now.dist.q.length > 10)) bad.push('grade reference distribution missing');
  const ll = m => m && m.eval && m.eval.calibrated_logloss ? m.eval.calibrated_logloss.with_sets : null, l1 = ll(now), l0 = ll(prev);
  if (l1 == null || !(l1 < .693)) bad.push(`held-out log-loss ${l1} (coin flip 0.693)`);
  // steady (a lasting change gets through after STEADY_DAYS data days)
  const soft = []; for (const k of ['noMega', 'protectLow']) if (tf(k) >= 0 && tf(k) < .1) soft.push(`team factor ${k} not negative (${tf(k)})`);
  const cand = {mons: now.mons, pairs: now.pairs || {}}, withLast = state.cand ? agree(state.cand, now) : null, agrees = withLast != null && withLast >= AGREE;
  // B. the first model of a regulation
  if (!prev) { bad.push(...soft); const before = days(state.qualified), jumped = before.length && !agrees, q = bad.length ? [] : [...(jumped ? [] : before), day].slice(-QUALIFY_DAYS);
    console.log(`model guard: first ${curReg} model · ${nMons(now)} Pokémon · log-loss ${l1} · calib ${now.calib} · agrees with the last one ${withLast == null ? '—' : withLast.toFixed(3)} · qualified ${q.length} of ${QUALIFY_DAYS} days in a row${q.length ? ` (${q.join(', ')})` : ''}`);
    if (jumped && !bad.length) console.log('model guard: it orders teams differently from the last one, so the count starts again');
    if (q.length >= QUALIFY_DAYS) { save({qualified: q, unsteady: []}); console.log(`::notice::model guard: the ${curReg} Strength Score turns on (qualified ${q.join(', ')})`); console.log('model guard: ok'); return 0; }
    const why = bad.length ? bad.join('; ') : `qualified ${q.length} of ${QUALIFY_DAYS} days in a row`; notReady(why); save({qualified: q, unsteady: [], ...(q.length ? {cand} : {})});
    if (broken) { console.log(`::warning::model guard: ${why} (no previous model to fall back to; the Early Score stays)`); return 1; }
    console.log(`${bad.length ? '::notice::' : ''}model guard: ${curReg} not ready (${why}); the Early Score stays`); return 0; }
  // A. a working model exists
  const rho = agree(prev, now), need = Math.ceil(nMons(prev) * .9);
  if (nMons(now) < need) soft.push(`only ${nMons(now)} Pokémon (${need} needed)`);
  if (l0 != null && l1 != null && l1 > l0 + .005) soft.push(`held-out log-loss worse: ${l0} → ${l1}`);
  if (rho != null && rho < AGREE) soft.push(`the 200 most-played sixes reordered (rank correlation ${rho.toFixed(3)}, need ${AGREE}+)`);
  console.log(`model guard: ${nMons(now)} Pokémon · log-loss ${l0} → ${l1} · calib ${now.calib} · rank correlation ${rho == null ? '—' : rho.toFixed(3)}`);
  const run = bad.length || !soft.length ? [] : [...(agrees ? days(state.unsteady) : []), day];
  if (!bad.length && (!soft.length || run.length >= STEADY_DAYS)) { save({qualified: [], unsteady: []});
    if (soft.length) console.log(`::notice::model guard: ${soft.join('; ')}: the same on ${STEADY_DAYS} data days in a row (${run.join(', ')}), so the new model is taken`);
    console.log('model guard: ok'); return 0; }
  console.log(`::warning::model guard: ${[...bad, ...soft].join('; ')}${run.length ? ` (${run.length} of ${STEADY_DAYS} data days in a row)` : ''} → kept yesterday's model`);
  write(F, prevTxt); save({qualified: [], unsteady: run, ...(run.length ? {cand} : {})}); return 1; }
let code = 1; try { code = guard(); } catch (e) { console.log(`::warning::model guard: stopped (${e.message}) → ${prev ? "kept yesterday's model" : 'the Early Score stays'}`); keepOld('the model could not be checked'); }
process.exit(code);
