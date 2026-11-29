// Results board (step 7, after the model): one place that scores every model the same way each day, and keeps the history,
// so a change that makes anything worse shows up the next morning instead of weeks later.
//  - Win model: its own held-out test (accuracy, calibrated log-loss, events where it beat a coin flip).
//  - Team strength on real events: within each recent event's top cut, how often the team the model rates stronger
//    finished higher (the same model numbers as the page's Team Score, without the page's checklist cut).
//  - Showdown replays: how many games we hold, and how many from 1300+ rated players.
// Writes out/scoreboard.json (today + up to a year of daily history) and warns when a number falls clearly below its
// recent level. Never fails the job: it only reports.
import fs from 'node:fs'; import {activeReg, sdReg, SITE_REG} from './formats.mjs';
const rd = (f, d = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const reg = activeReg().id, same = d => d && (!d.reg || d.reg === reg);
const M = rd('out/model.json'), E = rd('out/events.json'), R = rd('out/replays.json'), today = new Date().toISOString().slice(0, 10), row = {date: today, reg};
if (M && M.eval && same(M)) { const e = M.eval;
  row.model = {heldOutAcc: e.model_teams_only.acc, calibratedLogloss: e.calibrated_logloss && (e.calibrated_logloss.with_sets ?? e.calibrated_logloss.species_only),
    eventsBeatCoinFlip: e.events_beating_coin_flip ? `${e.events_beating_coin_flip.beat_coin_flip}/${e.events_beating_coin_flip.events}` : null, rawWinRateAcc: e.raw_win_rates.acc, games: M.games}; }
// team strength x the way the page computes it (species + pairs + clamped set effects incl. #Ability + MD.team, two strongest Megas, untried-mix cut)
if (M && M.ships && same(M) && E && Array.isArray(E.events) && E.events.length && same(E)) { const {makeTeamX, monsToFeats} = await import('./team-x.mjs'); const D = E.dict, evalX = makeTeamX(M);
  const x = mons => evalX(mons.map(m => m.n), monsToFeats(mons), {capMegas: true, mixCredit: true, requireCenter: true});
  let right = 0, pairs = 0, evs = 0;
  for (const ev of E.events) { const ts = (ev.top || []).map(t => ({place: t[1], mons: (t[3] || []).map(m => ({n: D[m[0]], it: D[m[1]], ab: D[m[2]], mv: (m[4] || []).map(i => D[i])}))})).filter(t => t.mons.length === 6 && t.mons.every(m => m.n));
    if (ts.length < 2) continue; evs++; const xs = ts.map(t => ({p: t.place, x: x(t.mons)}));
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) { if (xs[i].p === xs[j].p || xs[i].x === xs[j].x) continue; pairs++; if ((xs[i].x > xs[j].x) === (xs[i].p < xs[j].p)) right++; } }
  row.teamStrengthOnEvents = {acc: pairs ? +(right / pairs).toFixed(4) : null, pairs, events: evs}; }
// Ratings, forward test: each saved snapshot 14+ days old, judged on the Limitless games played after it was taken
// (team with the higher total rating should win). The oldest such snapshot gives the longest look ahead.
{ const RL = rd('out/ratings_log.json'), MM = rd('out/matches.json');
  const rlDays = RL ? (RL.byReg ? (RL.byReg[reg] || []) : (same(RL) ? (RL.days || []) : [])) : [];
  if (rlDays.length && MM && same(MM)) { const teams = MM.teams.map(k => k.split('|')), evD = MM.events.map(e => e[1]), now = Date.now(), outs = [];
    for (const snap of rlDays) { if ((now - Date.parse(snap.d)) / 864e5 < 14) continue; let right = 0, n = 0;
      for (const g of MM.m) { if (g[2] === .5 || evD[g[3]] <= snap.d) continue; const s = t => teams[t].reduce((a, m) => a + (snap.r[m] || 0), 0), a = s(g[0]), b = s(g[1]); if (a === b) continue; n++; if ((a > b) === (g[2] === 1)) right++; }
      if (n >= 300) outs.push({d: snap.d, acc: +(right / n).toFixed(4), games: n}); }
    if (outs.length) row.ratingsForward = {snapshot: outs[0].d, acc: outs[0].acc, games: outs[0].games, snapshots: outs.length, avgAcc: +(outs.reduce((a, x) => a + x.acc, 0) / outs.length).toFixed(4)}; } }
const rReg = R && (R.reg || sdReg(R.format) || SITE_REG.id);
if (R && Array.isArray(R.games) && rReg === reg) row.replays = {games: R.games.length, rated1300: R.games.filter(g => Math.min(g.r[0] || 0, g.r[1] || 0) >= 1300).length};
const board = rd('out/scoreboard.json', {history: []}), byReg = board.byReg && typeof board.byReg === 'object' ? {...board.byReg} : {};
if (!Object.keys(byReg).length && Array.isArray(board.history) && board.history.length) byReg[board.reg || SITE_REG.id] = board.history;
const hist = (Array.isArray(byReg[reg]) ? byReg[reg] : []).filter(h => h.date !== today);
// warn when today is clearly below the median of the last 14 days
const med = a => { const s = a.filter(v => v != null).sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; }, recent = hist.slice(-14), warns = [];
const cmp = (label, now, past, worseIfLower, tol) => { const m = med(past); if (now == null || m == null) return; if (worseIfLower ? now < m - tol : now > m + tol) warns.push(`${label}: ${now} vs ${m} recently`); };
cmp('Win model held-out accuracy', row.model && row.model.heldOutAcc, recent.map(h => h.model && h.model.heldOutAcc), true, .01);
cmp('Win model calibrated log-loss', row.model && row.model.calibratedLogloss, recent.map(h => h.model && h.model.calibratedLogloss), false, .003);
cmp('Team strength on real events', row.teamStrengthOnEvents && row.teamStrengthOnEvents.acc, recent.map(h => h.teamStrengthOnEvents && h.teamStrengthOnEvents.acc), true, .015);
row.warnings = warns;
byReg[reg] = [...hist, row].slice(-365);
fs.writeFileSync('out/scoreboard.json', JSON.stringify({updated: new Date().toISOString(), reg, today: row, byReg, history: byReg[reg]}, null, 1));
console.log('scoreboard', JSON.stringify(row)); for (const w of warns) console.log(`::warning::${w}`);
