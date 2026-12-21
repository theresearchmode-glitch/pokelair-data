// Daily model guard (Foundation Phase 4, Nov 9; reworked Dec 21): runs after model.mjs, six.mjs and ctr.mjs and decides which
// out/model.json the day keeps. Two cases:
//   A. A working model of this regulation exists (the committed one has ships:true). Today's must be complete, accurate and steady:
//      1. complete: 90%+ as many Pokémon as the committed one, the team factors (noMega, protectLow) present and negative, calibration
//         0.6-1.2, the grade's reference distribution present
//      2. accuracy: held-out calibrated log-loss not worse by more than 0.005, and better than a coin flip (0.693)
//      3. steady: the 200 most-played real sixes keep their order (rank correlation 0.85+ against the committed model)
//      If not, the committed model is put back and the run exits 1 (recorded by skip.mjs). A model that is fine except for 3 and is
//      reordered against the committed one STEADY_DAYS runs in a row, each agreeing with the one before it, is taken: the metagame
//      really moved. Without that, the committed model only gets older and the gap wider, so no later model could ever pass.
//   B. No working model yet (a new regulation; the committed one is ships:false and holds no numbers). There is nothing to compare
//      with: the old check compared with the empty model, where every team ties, so its rank correlation was noise around 0 and no first
//      model could pass (Dec 21, Reg M-D: -0.103 needed 0.85). Instead the first model turns on after it qualifies on QUALIFY_DAYS data
//      days in a row: model.mjs says it ships, and it is complete (MIN_FIRST+ Pokémon) and passes 1's other checks and 2. Reg M-D
//      replayed day by day passed the ship test on Dec 16, 18 and 20 and failed on Dec 17 and 19: one good day is not enough.
//      Until then the day's file is a fresh, empty not-ready model (the site keeps its Early Score) and the run is healthy.
// The day counts live in data/model-guard.json (GUARD_STATE overrides). GUARD_PREV=<file> compares with that file instead of git's
// committed copy (for tests).
import fs from 'node:fs'; import path from 'node:path'; import {execSync} from 'node:child_process'; import {activeReg, SITE_REG} from './formats.mjs';
const QUALIFY_DAYS = 3, STEADY_DAYS = 3, MIN_FIRST = 150;
const F = 'out/model.json', SF = process.env.GUARD_STATE || 'data/model-guard.json', now = JSON.parse(fs.readFileSync(F, 'utf8'));
let prevTxt = null; try { prevTxt = process.env.GUARD_PREV ? fs.readFileSync(process.env.GUARD_PREV, 'utf8') : execSync('git show HEAD:' + F, {encoding: 'utf8', maxBuffer: 64e6}); } catch (e) {}
const rawPrev = prevTxt ? JSON.parse(prevTxt) : null, curReg = now.reg || activeReg().id, prevReg = rawPrev && (rawPrev.reg || SITE_REG.id);
const same = rawPrev && prevReg === curReg ? rawPrev : null, nMons = m => Object.keys((m && m.mons) || {}).length;
const prev = same && same.ships && nMons(same) ? same : null; // only a model that really works can be compared with
if (rawPrev && !same) console.log(`model guard: ignoring previous ${prevReg} model (active ${curReg})`);
let state = {}; try { state = JSON.parse(fs.readFileSync(SF, 'utf8')); } catch (e) {} if (state.reg !== curReg) state = {reg: curReg};
// a day is a day of match data, not of training: a day the match source was down retrains yesterday's games and must not count again.
// "In a row" allows one missed day (a late or skipped update) between two data days; a longer gap starts the count again.
let dataDay = null; try { dataDay = JSON.parse(fs.readFileSync('out/matches.json', 'utf8')).updated; } catch (e) {}
const day = String(dataDay || now.updated || new Date().toISOString()).slice(0, 10), GAP = 2 * 864e5;
const days = a => { const l = (Array.isArray(a) ? a : []).filter(d => d !== day), last = l[l.length - 1]; return last && Date.parse(day) > Date.parse(last) && Date.parse(day) - Date.parse(last) <= GAP ? l : []; };
const save = o => { fs.mkdirSync(path.dirname(SF), {recursive: true}); fs.writeFileSync(SF, JSON.stringify({reg: curReg, checked: day, ...o})); };
// the shape model.mjs writes when a model doesn't ship: no numbers at all, so nothing on the page can read half a model
const notReady = why => { const {sixes, sixesNote, ctr, ctrNote, ...m} = now;
  fs.writeFileSync(F, JSON.stringify({...m, ships: false, dist: null, setRange: {}, setFreq: {}, team: {}, mons: {}, pairs: {}, monSd: {}, pairSd0: null, pairSd: {}, sets: {}, pilot: {}, notReady: why})); };
if (!now.ships) { if (prev) { console.log(`::warning::model guard: ${curReg} model did not ship -> kept previous ${curReg} model`); fs.writeFileSync(F, prevTxt); save({qualified: [], reordered: []}); process.exit(1); }
  save({qualified: [], reordered: []});
  console.log(`model guard: ${curReg} not ready (${now.games || 0} games, ${now.events || 0} events); no previous ${curReg} model, accepted`); process.exit(0); }
const bad = [];
// 1. complete
const need = prev ? Math.ceil(nMons(prev) * .9) : MIN_FIRST; if (nMons(now) < need) bad.push(`only ${nMons(now)} Pokémon (${need} needed)`);
const broken = bad.length > 0;
for (const k of ['noMega', 'protectLow']) if (!(now.team && now.team[k] < 0)) bad.push(`team factor ${k} missing or not negative (${now.team && now.team[k]})`);
if (!(now.calib >= .6 && now.calib <= 1.2)) bad.push(`calibration ${now.calib} outside 0.6-1.2`);
if (!(now.dist && Array.isArray(now.dist.q) && now.dist.q.length > 10)) bad.push('grade reference distribution missing');
// 2. accuracy
const ll = m => m && m.eval && m.eval.calibrated_logloss ? m.eval.calibrated_logloss.with_sets : null, l1 = ll(now), l0 = ll(prev);
if (l1 == null || !(l1 < .693)) bad.push(`held-out log-loss ${l1} (coin flip 0.693)`);
else if (l0 != null && l1 > l0 + .005) bad.push(`held-out log-loss worse: ${l0} → ${l1}`);
// B. the first model of a regulation
if (!prev) { const q = bad.length ? [] : [...days(state.qualified), day].slice(-QUALIFY_DAYS);
  console.log(`model guard: first ${curReg} model · ${nMons(now)} Pokémon · log-loss ${l1} · calib ${now.calib} · qualified ${q.length} of ${QUALIFY_DAYS} days in a row${q.length ? ` (${q.join(', ')})` : ''}`);
  if (q.length >= QUALIFY_DAYS) { save({qualified: q, reordered: []}); console.log(`::notice::model guard: the ${curReg} Strength Score turns on (qualified ${q.join(', ')})`); console.log('model guard: ok'); process.exit(0); }
  const why = bad.length ? bad.join('; ') : `qualified ${q.length} of ${QUALIFY_DAYS} days in a row`; notReady(why); save({qualified: q, reordered: []});
  if (broken) { console.log(`::warning::model guard: ${why} (no previous model to fall back to; the Early Score stays)`); process.exit(1); }
  console.log(`model guard: ${curReg} not ready (${why}); the Early Score stays`); process.exit(0); }
// 3. steady
const top = (() => { const M = JSON.parse(fs.readFileSync('out/matches.json', 'utf8')), cnt = new Map();
  for (const g of M.m) for (const t of [g[0], g[1]]) cnt.set(t, (cnt.get(t) || 0) + 1);
  return [...cnt].sort((a, b) => b[1] - a[1]).map(([t]) => M.teams[t].split('|')).filter(t => t.length === 6).slice(0, 200); });
const strength = (m, ns) => { let v = 0; for (const n of ns) v += m.mons[n] || 0; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const k = ns[i] < ns[j] ? ns[i] + '|' + ns[j] : ns[j] + '|' + ns[i]; v += (m.pairs || {})[k] || 0; } return v; };
const ranks = a => { const o = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = new Array(a.length); o.forEach(([, i], k) => r[i] = k); return r; };
const corr = (a, c) => { const n = a.length; let d2 = 0; for (let i = 0; i < n; i++) d2 += (a[i] - c[i]) ** 2; return 1 - 6 * d2 / (n * (n * n - 1)); };
let rho = null, reordered = [], cand = null, moved = false;
try { const T = top(), a = ranks(T.map(t => strength(prev, t))), c = ranks(T.map(t => strength(now, t))); rho = corr(a, c);
  if (rho < .85) { cand = {mons: now.mons, pairs: now.pairs || {}}; // yesterday's refused model, so a run of refusals must agree with each other
    const agrees = state.cand && corr(ranks(T.map(t => strength(state.cand, t))), c) >= .85;
    reordered = bad.length ? [] : [...(agrees ? days(state.reordered) : []), day];
    if (reordered.length >= STEADY_DAYS) { moved = true; console.log(`::notice::model guard: the most-played sixes were reordered ${STEADY_DAYS} runs in a row the same way (rank correlation ${rho.toFixed(3)}); taking the new order`); }
    else bad.push(`the 200 most-played sixes reordered (rank correlation ${rho.toFixed(3)}, need 0.85+; ${reordered.length} of ${STEADY_DAYS} runs in a row)`); }
} catch (e) { console.log('stability check skipped: ' + e.message); }
console.log(`model guard: ${nMons(now)} Pokémon · log-loss ${l0} → ${l1} · calib ${now.calib} · rank correlation ${rho == null ? '—' : rho.toFixed(3)}`);
if (bad.length) { console.log('::warning::model guard: ' + bad.join('; ') + ' → kept yesterday\'s model'); fs.writeFileSync(F, prevTxt); save({qualified: [], reordered, ...(cand && reordered.length ? {cand} : {})}); process.exit(1); }
save({qualified: [], reordered: []}); console.log('model guard: ok' + (moved ? ' (reordered)' : ''));
