// Team strength model trained on real games: every pairing where both teams are known.
// P(A beats B) = σ( skillA − skillB + x(A) − x(B) ),
// x(team) = Σ mon strength + Σ pair synergy (pairs on 30+ teams) + Σ set features (items and moves seen on 40+ teams).
// Player skill is fitted alongside, so a strong player's wins don't inflate their Pokémon. Ridge-shrunk, fitted with Adam.
// Tested on held-out recent events before anything ships: set features are kept only if they beat the species-only model,
// and the model ships only if it beats raw win rates. Writes out/model.json with the numbers and the test scores.
// v2 (Oct 26): set features are centered within each species (has feature − how often that species' decks have it), so a
// Pokémon's strength lives in one shrunk number and sets only say how a build differs from the usual one. Before this, a
// rarely used Pokémon with one fixed set could pile up credit across 5 set features (Mega Camerupt rated as the best
// Pokémon in the game). Also ships the held-out calibration slope and the spread of real teams, so the page can score a
// team against real tournament teams instead of a fixed range that any odd team could max out.
import fs from 'node:fs'; import os from 'node:os'; import {execFileSync} from 'node:child_process'; import {fileURLToPath} from 'node:url'; import {pilotTest} from './pilot.mjs'; import {deckBasics} from './team-basics.mjs'; import {activeReg, SITE_REG} from './formats.mjs';
const M = JSON.parse(fs.readFileSync(process.env.MATCHES || 'out/matches.json', 'utf8')); // MATCHES=file: experiments (e.g. out/matches_ab.json)
const curReg = M.reg || activeReg().id, M0 = {...M};
// v9 carry-over (Dec 22, docs/rebuild/research/strength-breakthrough-dec22.md): a regulation doesn't start from zero. The last regulation's
// games (out/archive/<id>/matches.json, kept by update.mjs at the switch) stay in the fit, each at a fixed small weight (CARRY below,
// 0 = off; written here because the sealed Reg M-D trial freezes model-settings.json), beside this regulation's own games at their usual recency weight. Measured on later games at three
// regulation changes: about 3 more games in 100 called right in the first weeks, smaller later; the same with coin-flip old results: none.
// Players are kept apart (their skill is fitted per regulation). Everything shown or judged (held-out tests, games, events, the average and
// spread of real teams, build ranges, tested pairs) still comes from this regulation only.
const CARRY = process.env.CARRY != null && process.env.CARRY !== '' ? +process.env.CARRY || 0 : .3;
const nEv = (M.events || []).length; let OLD = CARRY > 0 && nEv ? lastRegulation(M) : null, GO = [];
if (OLD) { const O = OLD.doc, ti = new Map(M.teams.map((t, i) => [t, i])), fi = new Map((M.feats || []).map((t, i) => [t, i])), nD = (M.decks || []).length, nPl = M.players;
  M.teams = M.teams.slice(); M.feats = M.feats.slice(); const put = (ix, list, k) => { if (!ix.has(k)) { ix.set(k, list.length); list.push(k); } return ix.get(k); };
  const tm = O.teams.map(t => put(ti, M.teams, t)), fm = O.feats.map(x => put(fi, M.feats, x));
  M.decks = M.decks.concat(O.decks.map(d => d.map(x => fm[x]).sort((a, b) => a - b))); M.events = M.events.concat(O.events); M.players = nPl + O.players;
  GO = O.m.filter(g => g[2] !== .5 && g[0] !== g[1]).map(g => [tm[g[0]], tm[g[1]], g[2], g[3] + nEv, g[4] + nPl, g[5] + nPl, g[6], g[7] + nD, g[8] + nD]);
  console.log(`carry-over: ${GO.length} ${OLD.reg} games kept at weight ${CARRY}`); }
/* the newest archived regulation that ended before this one's games began, with the full game file; null = none (the model as before) */
function lastRegulation(M) { const dir = process.env.CARRY_DIR || 'out/archive', days = M.events.map(e => e[1]).sort(), first = days[Math.ceil(.1 * (days.length - 1))]; let best = null;
  if (!Array.isArray(M.decks) || !Array.isArray(M.feats) || !M.feats.length) return null;
  let ids = []; try { ids = fs.readdirSync(dir); } catch (e) { return null; }
  for (const id of ids) { let doc; try { doc = JSON.parse(fs.readFileSync(`${dir}/${id}/matches.json`, 'utf8')); } catch (e) { continue; }
    if (id === (M.reg || '') || ![doc.m, doc.events, doc.teams, doc.decks, doc.feats].every(a => Array.isArray(a) && a.length) || !(doc.players > 0) || doc.m[0].length < 9) continue;
    /* ended before this one: at least 9 in 10 of its events come first (one late old
       event, or one early new one, must not switch the carry-over off, Wren), counted before this one's own first tenth */
    const ds = doc.events.map(e => e[1]).sort(), last = ds[Math.floor(.9 * (ds.length - 1))];
    if (last > first) { console.log(`carry-over: ${id} left out (most of its events are not before ${first})`); continue; } if (!best || last > best.last) best = {reg: id, doc, last}; }
  return best; }
const teams = (M.teams || []).map(k => k.split('|')), G = (M0.m || []).filter(g => g[2] !== .5 && g[0] !== g[1]);
// On early days of a new regulation (0 games or too few events to split/fit), write a stamped not-ready model instead of keeping an old regulation's model
{ const dest = process.env.MODEL_OUT || (process.env.TRAIN_ONLY === '1' ? 'out/model_train.json' : 'out/model.json');
  let prev = null; try { prev = JSON.parse(fs.readFileSync(dest, 'utf8')); } catch (e) {}
  const prevReg = prev && (prev.reg || SITE_REG.id);
  if (G.length === 0 || (M.events || []).length < 5) {
    if (prev && prev.ships && prev.mons && prevReg === curReg) { console.log(`model: NOT shipped today (${G.length} games), so ${dest} keeps the previous ${curReg} model`); process.exit(1); }
    const emptyModel = {reg: curReg, updated: new Date().toISOString(), ships: false, games: G.length, events: (M.events || []).length, v: 3, mons: {}, pairs: {}, sets: {}, note: 'too few games to fit model yet'};
    fs.writeFileSync(dest, JSON.stringify(emptyModel));
    if (process.env.MODEL_SHADOW === '1') {
      const sDest = process.env.MODEL_SHADOW_OUT || 'out/model_shadow.json';
      let sPrev = null; try { sPrev = JSON.parse(fs.readFileSync(sDest, 'utf8')); } catch (e) {}
      const sPrevReg = sPrev && (sPrev.reg || SITE_REG.id);
      if (!(sPrev && sPrev.ships && sPrev.mons && sPrevReg === curReg)) fs.writeFileSync(sDest, JSON.stringify({...emptyModel, shadow: 'combo'}));
    }
    console.log(`model: ${curReg} not ready (${G.length} games, ${(M.events || []).length} events); wrote stamped not-ready model`); process.exit(0); } }
const monIx = new Map(), mons = [];
teams.flat().forEach(n => { if (!monIx.has(n)) { monIx.set(n, mons.length); mons.push(n); } });
// Job 81 (audit H-5): build pair/set feature selection (pairIx >= 30, keep >= 40) and centering (freq) from a given game slice
// so validation/evaluation never leaks held-out games, while the final shipped refit uses all games.
const hasSets = Array.isArray(M.decks) && G.length && G[0].length >= 9;
function buildFeatures(srcGames) {
  const pc = new Map(), seen = new Set();
  for (const g of srcGames) for (const t of [g[0], g[1]]) { if (seen.has(t)) continue; seen.add(t); const m = teams[t];
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const k = m[i] + '|' + m[j]; pc.set(k, (pc.get(k) || 0) + 1); } }
  const pairIx = new Map([...pc].filter(([, n]) => n >= 30).map(([k], i) => [k, i])), pairs = [...pairIx.keys()];
  const tf = teams.map(m => { const f = m.map(n => monIx.get(n)), p = [];
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const q = pairIx.get(m[i] + '|' + m[j]); if (q != null) p.push(q); } return {f, p}; });
  let setNames = [], deckF = [];
  if (hasSets) { const cnt = new Map(), used = new Set(); for (const g of srcGames) { used.add(g[7]); used.add(g[8]); }
    for (const d of used) if (d != null && M.decks[d]) for (const f of M.decks[d]) cnt.set(f, (cnt.get(f) || 0) + 1);
    const keep = new Map([...cnt].filter(([, n]) => n >= 40).map(([f], i) => [f, i])); setNames = [...keep.keys()].map(f => M.feats[f]);
    deckF = M.decks.map(fs_ => fs_.map(f => keep.get(f)).filter(j => j != null)); }
  const featSp = setNames.map(f => f.split(/[@:#]/)[0]), spFeats = new Map(), freq = new Float64Array(setNames.length);
  if (hasSets) { const spDecks = new Map(), fd = new Float64Array(setNames.length), used = new Set(); for (const g of srcGames) { used.add(g[7]); used.add(g[8]); }
    for (const d of used) { if (d == null || !M.decks[d]) continue; for (const sp of new Set(M.decks[d].map(f => M.feats[f].split(/[@:#]/)[0]))) spDecks.set(sp, (spDecks.get(sp) || 0) + 1); for (const j of deckF[d]) fd[j]++; }
    // carry-over: "the usual build" (freq, shipped as setFreq) is this regulation's once 20 of its sheets have the Pokémon, else both together's
    const nD0 = (M0.decks || []).length, spNow = new Map(), fdNow = new Float64Array(setNames.length);
    if (GO.length) for (const d of used) { if (d == null || d >= nD0 || !M.decks[d]) continue; for (const sp of new Set(M.decks[d].map(f => M.feats[f].split(/[@:#]/)[0]))) spNow.set(sp, (spNow.get(sp) || 0) + 1); for (const j of deckF[d]) fdNow[j]++; }
    setNames.forEach((f, j) => { const now = spNow.get(featSp[j]) || 0; freq[j] = now >= 20 ? fdNow[j] / now : fd[j] / (spDecks.get(featSp[j]) || 1); if (!spFeats.has(featSp[j])) spFeats.set(featSp[j], []); spFeats.get(featSp[j]).push(j); }); }
  return {pairIx, pairs, tf, setNames, deckF, featSp, spFeats, freq};
}
// pair bonuses pulled 4× harder toward 0 (Deep Check, Nov 8: pairs add no accuracy on later games; Sim chose "shrunk"),
// locked in model-settings.json like the other settings
const PAIR_SHRINK_LOCK = (() => { try { return +JSON.parse(fs.readFileSync('model-settings.json', 'utf8')).pairShrink || 1; } catch (e) { return 1; } })();
const nP = M.players;
// v6 (Deep Check, Nov 8): team-wide basics, learned from the same rounds, so each one's size comes from real results.
// Sim, Nov 8: a no-Mega team graded 98 while real no-Mega teams win 34%; the grade only ever counted Pokémon, pairs and sets.
// On by default since Sim approved the preview (Nov 9); TEAM_FEATS=0 turns them off for experiments. Move-based ones count only
// on sheets that list 16+ moves (else unknown = 0).
// Kept: the two that expert guides AND real results agree on (broken-team tests, Nov 8). 'no speed control' and 'no Fake Out'
// came out as small bonuses; the grade never rewards lacking a basic, so they're left out.
const TEAMF = process.env.TEAM_FEATS === '0' ? [] : ['noMega', 'protectLow', ...(process.env.TR_FEAT === '1' ? ['trNoSlow'] : [])];
// Nov 9 (Sim: Farigiraf kept being suggested for fast teams): Trick Room on the sheet but fewer than 2 slow teammates (base Speed
// 60 or less, not counting the Trick Room users). Real Farigiraf-with-Trick-Room teams won 46.6% with 0 slow teammates, 49.1% with 1,
// 50.8% with 2+ (all games, in-sample). TESTED Nov 9 on later games (dev, before/after Oct 27): it made predictions worse (log-loss
// +0.0005, 95% range +0.0002 to +0.0009, both halves); in those later games Farigiraf Trick Room teams with <2 slow teammates won 49.7%
// while today's grade expected 47.0%, so the grade already rates them lower and real results don't support a bigger penalty.
// Kept as an experiment only: TR_FEAT=1 turns it on. Speeds from the site's roster (app/src/data/data.js).
// the basics of each sheet: team-basics.mjs (shared with the page's check, experiments/suggest-gaps.mjs)
const deckTF = !TEAMF.length || !hasSets ? [] : M.decks.map(fs_ => deckBasics(fs_.map(f => M.feats[f])));
const DECK_STRIDE = (M.decks ? M.decks.length : 0) + 1;
const tvCache = new Map(), teamVec = (t, d) => { if (!TEAMF.length) return []; const key = t * DECK_STRIDE + (d == null ? DECK_STRIDE - 1 : d); let v = tvCache.get(key); if (v) return v;
  v = TEAMF.map(k => k === 'noMega' ? (teams[t].some(n => /-Mega/.test(n)) ? 0 : 1) : (d != null && deckTF[d] ? deckTF[d][k] : 0)); tvCache.set(key, v); return v; };
// time split: last 20% of events (by date) held out
const evDates = M.events.map(e => e[1]); const order = [...evDates.keys()].filter(i => i < nEv).sort((a, b) => evDates[a] < evDates[b] ? -1 : 1);
// TEST_FROM / TEST_TO (experiments only): hold out an earlier slice instead, training only on events before it
const TF = +(process.env.TEST_FROM || .8), TT = +(process.env.TEST_TO || 1), lo = Math.floor(order.length * TF), hi = Math.floor(order.length * TT);
// TEST_DATE (experiments, Nov 8 item 5): split by date instead; held out = tournament events on or after it, trained on every
// event before it. Ladder-game "events" (id sd-…, experiments/matches-rp.mjs) are never held out, and those after it are dropped.
const TD = process.env.TEST_DATE, isSD = i => String(M.events[i][0]).startsWith('sd-');
const cut = TD ? new Set(order.filter(i => evDates[i] >= TD && !isSD(i))) : new Set(order.slice(lo, hi)), before = TD ? new Set(order.filter(i => evDates[i] < TD)) : new Set(order.slice(0, lo));
const train = G.filter(g => before.has(g[3])), test = G.filter(g => cut.has(g[3])), isOld = g => g[3] >= nEv; // train/test: this regulation's games only; the old ones join in fit()'s calls
if (OLD && !train.length) { console.log('carry-over: off, no games of this regulation to train on'); OLD = null; GO = []; }
// v3 (Oct 27): recent games count more. A game's weight halves every `half` days before the newest game in the fit
// (0 = all games equal); the half-life is picked on the validation slice. Tested on held-out events: recency plus
// set features called 56.0% of games vs 54.9%, beat 50% in 56 of 66 events vs 52, and lowered calibrated log-loss.
const day = s => new Date(s + 'T00:00:00Z').getTime() / 864e5;
// v5 (Oct 27): evidence shrink. After fitting, each Pokémon's effect is scaled by n/(n+1000) and each pair's by
// n/(n+300), n = its team appearances in the games fitted, so a Pokémon a few strong players brought can't carry a team
// on a big number from a small sample. Tested on held-out events (TRAIN_ONLY + experiments/ts-audit.mjs, Oct 27):
// log-loss 0.6828 vs 0.6830 without it, the same separation of top-8 teams from the rest (AUC 0.60), and a six of rare
// high-number Pokémon (Annihilape, Kommo-o, Scrafty, Mega Venusaur, Hydreigon, Mega Charizard Y) fell from 68 to 28.
// EVID_K / EVID_KP env vars override (0 = off).
// v8 (Nov 25, Kip job 35, Sim approved): the shrink is off (model-settings.json evidK 0, evidKp 0); the stronger ridge (lb, lp) and
// zero-centering (zeroCenter) below do its job. Each env var still overrides the locked setting.
const SETTINGS = (() => { try { return JSON.parse(fs.readFileSync('model-settings.json', 'utf8')); } catch (e) { return {}; } })();
const envNum = (k, locked, dflt) => process.env[k] != null ? +process.env[k] : (locked != null ? +locked : dflt);
const EVID_K = envNum('EVID_K', SETTINGS.evidK, 1000), EVID_KP = envNum('EVID_KP', SETTINGS.evidKp, 300);
// v8 zero-centering: after the fit, the Pokémon numbers are shifted so their appearance-weighted mean (team appearances in the games
// fitted) is 0. Every team in the games has 6 Pokémon, so this moves every real team's x by the same amount: odds between two real teams
// do not change, but a Pokémon with no games (number 0) now sits at the field average instead of below it. ZERO_CENTER=0/1 overrides.
const ZERO_CENTER = process.env.ZERO_CENTER != null && process.env.ZERO_CENTER !== '' ? process.env.ZERO_CENTER === '1' : SETTINGS.zeroCenter === true;
// v7 (Nov 18): steady team-wide basics. 'noMega' is learned from only about 200 no-Mega-vs-Mega games; with the 14-day recency of
// the rest of the model a handful of new games moved it from -0.62 to -0.49 in a day (Nov 17 to 18), and the weakest six crossed 60.
// TEAM_HALF = the recency half-life (days) used for the team-wide basics only (players, Pokémon, pairs and sets keep `half`):
// unset = the same as the rest (the model before Nov 18), 0 = every game counts the same. Locked in model-settings.json (teamHalf).
// TEAM_PRIOR = K (experiments): keep the recency fit for the basics but pull them toward their no-recency value with the weight of
// K games (a minimum amount of evidence). Each env var overrides the locked setting.
const TEAM_HALF = process.env.TEAM_HALF != null && process.env.TEAM_HALF !== '' ? +process.env.TEAM_HALF : (SETTINGS.teamHalf != null ? +SETTINGS.teamHalf : null);
const TEAM_PRIOR = +(process.env.TEAM_PRIOR || 0);
function fit(games, opt, feat) { const {pairs, tf, setNames, deckF, spFeats, freq} = feat; let {useSkill = true, usePairs = true, useSets = false, iters = +(process.env.ITERS || 250), lb = 4, lp = 15, ls = 1.5, lc = 40, half = 0, teamHalf, teamPrior, evidK = EVID_K, evidKp = EVID_KP, zeroCenter = ZERO_CENTER} = opt || {};
  if (teamHalf == null) teamHalf = TEAM_HALF != null ? TEAM_HALF : half;
  // TEAM_PRIOR: the long-run (no-recency) value of the basics first, then the recency fit is pulled toward it
  if (TEAM_PRIOR > 0 && TEAMF.length && teamPrior == null && teamHalf > 0) teamPrior = {T0: Array.from(fit(games, {...opt, teamHalf: 0, teamPrior: false}, feat).T), lam: TEAM_PRIOR * .1};
  // experiments (Deep Check, Nov 8): NO_PAIRS=1 fits without pair bonuses; PAIR_SHRINK=k pulls pair bonuses k× harder toward 0
  if (process.env.NO_PAIRS === '1') usePairs = false; lp *= +(process.env.PAIR_SHRINK || PAIR_SHRINK_LOCK);
  const b = new Float64Array(mons.length), q = new Float64Array(pairs.length), s = new Float64Array(nP), c = new Float64Array(setNames.length), T = new Float64Array(TEAMF.length);
  const P = [b, q, s, c, T], Mm = P.map(a => new Float64Array(a.length)), V = P.map(a => new Float64Array(a.length)), L = [lb, lp, ls, lc, 1];
  // weights are scaled to average 1, so the shrinkage means the same thing with or without recency
  let last = -Infinity; for (const g of games) last = Math.max(last, day(evDates[g[3]]));
  const nNew = (GO.length && games.filter(g => !isOld(g)).length) || games.length, W = games.map(g => half ? Math.pow(.5, (last - day(evDates[g[3]])) / half) : 1), Wn = nNew / (W.reduce((a, x, i) => a + (GO.length && isOld(games[i]) ? 0 : x), 0) || 1);
  if (GO.length && Wn) games.forEach((g, i) => { if (isOld(g)) W[i] = CARRY / Wn; }); // so W × Wn is exactly CARRY for an old game
  // the team-wide basics' own game weights (v7): the same as W unless teamHalf differs from half
  const WT = teamHalf === half ? W : games.map(g => teamHalf ? Math.pow(.5, (last - day(evDates[g[3]])) / teamHalf) : 1), WTn = teamHalf === half ? Wn : nNew / (WT.reduce((a, x, i) => a + (GO.length && isOld(games[i]) ? 0 : x), 0) || 1);
  if (GO.length && WT !== W) games.forEach((g, i) => { if (isOld(g)) WT[i] = CARRY / WTn; });
  // a deck's set features as [feature, value]: 1 − freq when the deck has it, −freq when the species is there without it
  const dv = new Map(), deckVec = (t, d) => { if (!useSets || d == null) return []; const key = t * DECK_STRIDE + d; let v = dv.get(key); if (v) return v; v = []; const has = new Set(deckF[d]);
    for (const n of teams[t]) for (const j of (spFeats.get(n) || [])) v.push([j, (has.has(j) ? 1 : 0) - freq[j]]); dv.set(key, v); return v; };
  const x = (t, d) => { let v = 0; for (const j of tf[t].f) v += b[j]; if (usePairs) for (const j of tf[t].p) v += q[j]; for (const [j, w] of deckVec(t, d)) v += c[j] * w; const tv = teamVec(t, d); for (let k = 0; k < tv.length; k++) v += T[k] * tv[k]; return v; };
  for (let it = 1; it <= iters; it++) { const Gr = P.map(a => new Float64Array(a.length));
    for (let gi = 0; gi < games.length; gi++) { const [A, B, r, , pa, pb, , dA, dB] = games[gi]; const eta = x(A, dA) - x(B, dB) + (useSkill ? s[pa] - s[pb] : 0), e0 = 1 / (1 + Math.exp(-eta)) - r, d = e0 * W[gi] * Wn, dT = e0 * WT[gi] * WTn;
      for (const j of tf[A].f) Gr[0][j] += d; for (const j of tf[B].f) Gr[0][j] -= d;
      if (usePairs) { for (const j of tf[A].p) Gr[1][j] += d; for (const j of tf[B].p) Gr[1][j] -= d; }
      if (useSkill) { Gr[2][pa] += d; Gr[2][pb] -= d; }
      for (const [j, w] of deckVec(A, dA)) Gr[3][j] += d * w; for (const [j, w] of deckVec(B, dB)) Gr[3][j] -= d * w;
      if (TEAMF.length) { const ta = teamVec(A, dA), tb = teamVec(B, dB); for (let k = 0; k < ta.length; k++) Gr[4][k] += dT * (ta[k] - tb[k]); } }
    const c1 = 1 - .9 ** it, c2 = 1 - .999 ** it;
    for (let k = 0; k < P.length; k++) { const a = P[k], g = Gr[k], m = Mm[k], v = V[k];
      for (let j = 0; j < a.length; j++) { const gg = g[j] + 2 * L[k] * a[j] + (k === 4 && teamPrior ? 2 * teamPrior.lam * (a[j] - teamPrior.T0[j]) : 0); m[j] = .9 * m[j] + .1 * gg; v[j] = .999 * v[j] + .001 * gg * gg; a[j] -= .03 * (m[j] / c1) / (Math.sqrt(v[j] / c2) + 1e-8); } } }
  // how sure each number is (Nov 8, step 5 "show how sure the grade is"): the spread a ridge fit implies, 1/(Σ w·p(1−p) + 2λ)
  // over the games it appears in (the diagonal of the curvature; partners' overlap is ignored, so it is checked on later games)
  const hb = new Float64Array(b.length), hq = new Float64Array(q.length);
  for (let gi = 0; gi < games.length; gi++) { const [A, B, , , pa, pb, , dA, dB] = games[gi], eta = x(A, dA) - x(B, dB) + (useSkill ? s[pa] - s[pb] : 0), pp = 1 / (1 + Math.exp(-eta)), h = pp * (1 - pp) * W[gi] * Wn;
    for (const t of [A, B]) { for (const j of tf[t].f) hb[j] += h; if (usePairs) for (const j of tf[t].p) hq[j] += h; } }
  const vb = Array.from(hb, (h, j) => 1 / (h + 2 * lb)), vq = Array.from(hq, (h, j) => 1 / (h + 2 * lp));
  // evidence shrink: each Pokémon's / pair's effect scaled by n/(n+K), n = its team appearances in the games fitted
  if (evidK > 0 || evidKp > 0) { const nb = new Float64Array(mons.length), nq = new Float64Array(pairs.length);
    for (const [A, B] of games) for (const t of [A, B]) { for (const j of tf[t].f) nb[j]++; for (const j of tf[t].p) nq[j]++; }
    if (evidK > 0) for (let j = 0; j < b.length; j++) b[j] *= nb[j] / (nb[j] + evidK);
    if (evidKp > 0) for (let j = 0; j < q.length; j++) q[j] *= nq[j] / (nq[j] + evidKp); }
  // v8 zero-centering (see ZERO_CENTER): Pokémon with no team appearances in these games stay 0
  if (zeroCenter) { const nb = new Float64Array(mons.length), any = new Uint8Array(mons.length); for (const g of games) for (const t of [g[0], g[1]]) for (const j of tf[t].f) { any[j] = 1; if (!GO.length || !isOld(g)) nb[j]++; }
    let sw = 0, sb = 0; for (let j = 0; j < b.length; j++) { sw += nb[j]; sb += nb[j] * b[j]; } const mu = sb / (sw || 1); for (let j = 0; j < b.length; j++) if (any[j]) b[j] -= mu; }
  return {b, q, s, c, T, x, useSets, vb, vq}; }
function score(model, games, skillToo) { let ll = 0, acc = 0;
  for (const [A, B, r, , pa, pb, , dA, dB] of games) { const eta = model.x(A, dA) - model.x(B, dB) + (skillToo ? model.s[pa] - model.s[pb] : 0), p = 1 / (1 + Math.exp(-eta));
    ll -= r * Math.log(p) + (1 - r) * Math.log(1 - p); acc += (p > .5) === (r === 1) ? 1 : 0; }
  return {logloss: +(ll / games.length).toFixed(4), acc: +(acc / games.length).toFixed(4), n: games.length}; }
// baseline like the old score: each Pokémon's raw team win rate
function rawBaseline(games, feat) { const {tf} = feat, w = new Float64Array(mons.length), g = new Float64Array(mons.length);
  for (const [A, B, r] of games) { for (const j of tf[A].f) { w[j] += r; g[j]++; } for (const j of tf[B].f) { w[j] += 1 - r; g[j]++; } }
  const lg = j => Math.log((w[j] + 10) / (g[j] - w[j] + 10)); return {x: t => tf[t].f.reduce((a, j) => a + lg(j), 0) / 2, s: new Float64Array(nP)}; }
const t0 = Date.now();
// pick the shrinkage on a validation slice (the latest 15% of training events), never on the test events
const trEv = [...new Set(train.map(g => g[3]))].filter(i => !isSD(i)).sort((a, b) => evDates[a] < evDates[b] ? -1 : 1), vcut = new Set(trEv.slice(Math.floor(trEv.length * .85)));
const fitPart = train.filter(g => !vcut.has(g[3])), val = train.filter(g => vcut.has(g[3]));
// FAST=K,HALF,SKILL,SETS (experiments): skip the validation grid and use these settings
// ITERS=n (training steps per fit, default 250) and K_GRID=1,3,5,… (shrink values to try): Nov 8 "train our models more" tests
// Settings are LOCKED (model-settings.json, Nov 8: stability): the daily run uses them as is. RETUNE=1 (or K_GRID) searches the
// grid again, for the monthly check; FAST=… still overrides for experiments.
const LOCK = (() => { if (process.env.RETUNE === '1' || process.env.K_GRID) return null; try { const L = JSON.parse(fs.readFileSync('model-settings.json', 'utf8')); return [L.shrink, L.half, L.skill, L.sets]; } catch (e) { return null; } })();
const FAST = process.env.FAST ? process.env.FAST.split(',').map(Number) : LOCK;
// v8 (Nov 25, HH + Sim): the Pokémon and pair ridge (lb, lp) are LOCKED in model-settings.json, in the daily run AND in the re-tune
// (RETUNE=1 / K_GRID): every fit below takes them from there, so a monthly re-tune can't quietly undo the Strength Score fix. The grid
// still searches the player-skill, recency and set settings. FAST=… is locked too: weekly-recheck.mjs and walk-forward.mjs build
// "today's settings" with FAST, and without the lock they would score the old 4K / 15K ridge, not the model the site runs.
// LB / LP env override (LB=40 LP=150 gives the ridge before Nov 25). lp is the value before pairShrink (x4 in the fit: 225 -> 900).
const fitFeat = FAST ? null : buildFeatures(GO.concat(fitPart)), trFeat = buildFeatures(GO.concat(train));
const RIDGE_LOCK = SETTINGS.lb != null && SETTINGS.lp != null;
const lbOf = k => envNum('LB', RIDGE_LOCK ? SETTINGS.lb : null, 4 * k), lpOf = k => envNum('LP', RIDGE_LOCK ? SETTINGS.lp : null, 15 * k);
let bestL = FAST ? {k: FAST[0], sc: 0} : null; if (!FAST) for (const k of (process.env.K_GRID ? process.env.K_GRID.split(',').map(Number) : [1, 3, 10, 30, 100])) { const m = fit(GO.concat(fitPart), {lb: lbOf(k), lp: lpOf(k), ls: 1.5 * k}, fitFeat); const sc = score(m, val, false).logloss; console.log('shrink', k, sc); if (!bestL || sc < bestL.sc) bestL = {k, sc}; }
// recency half-life, picked on the validation slice (0 = no recency, kept if nothing beats it)
let bestH = {half: FAST ? FAST[1] : 0, sc: bestL.sc}; if (!FAST) for (const half of [14, 21, 30]) { const m = fit(GO.concat(fitPart), {lb: lbOf(bestL.k), lp: lpOf(bestL.k), ls: 1.5 * bestL.k, half}, fitFeat); const sc = score(m, val, false).logloss; console.log('recency half-life', half, sc); if (sc < bestH.sc) bestH = {half, sc}; }
// v4 (Oct 27): how much of a result to put down to the player rather than the team, picked on the validation slice.
// Fitting player skill stops a top player's wins inflating their Pokémon, but strong players also pick strong teams, so
// separating them too hard throws away real signal. 0 = no player term at all. The full adjustment stays unless another
// setting is clearly better (by 0.002 log-loss): tested Oct 27, a 10x lighter one gained only 0.0009 (noise) while letting
// rare Pokémon that strong players brought rate higher (an odd six rose from below 90 to 92), so it was not shipped.
let bestS = {sm: FAST ? FAST[2] : 1, sc: bestH.sc}; if (!FAST) for (const sm of [.3, 3, 10, 0]) { const m = fit(GO.concat(fitPart), {lb: lbOf(bestL.k), lp: lpOf(bestL.k), ls: 1.5 * bestL.k * sm, useSkill: sm > 0, half: bestH.half}, fitFeat); const sc = score(m, val, false).logloss; console.log('player-skill shrink', sm, sc); if (sc < bestH.sc - .002 && sc < bestS.sc) bestS = {sm, sc}; }
const K = bestL.k, HALF = bestH.half, LAM = {lb: lbOf(K), lp: lpOf(K), ls: 1.5 * K * (bestS.sm || 1), useSkill: bestS.sm > 0, half: HALF};
console.log(`ridge lb ${LAM.lb} lp ${LAM.lp} (x pairShrink ${+(process.env.PAIR_SHRINK || PAIR_SHRINK_LOCK)} in the fit)${RIDGE_LOCK ? ', locked in model-settings.json' : ''}`);
bestH.sc = bestS.sc;
let LC = FAST && FAST[3] ? {lc: FAST[3], sc: 0} : null; if (!FAST && hasSets && fitFeat.setNames.length) for (const lc of [20, 60, 200]) { const m = fit(GO.concat(fitPart), {...LAM, useSets: true, lc}, fitFeat); const sc = score(m, val, false).logloss; console.log('sets shrink', lc, sc); if (sc < bestH.sc && (!LC || sc < LC.sc)) LC = {lc, sc}; }
const species = FAST && LC ? null : fit(GO.concat(train), LAM, trFeat), withSets = LC ? fit(GO.concat(train), {...LAM, useSets: true, lc: LC.lc}, trFeat) : null;
// calibrated log-loss: the page always stretches or shrinks the model's edges by the held-out calibration slope, so
// whether set features help is judged on the odds the page will actually show
const calibOf = (model, games) => { const pts = games.map(([A, B, r, , , , , dA, dB]) => [model.x(A, dA) - model.x(B, dB), r]); let w = 1;
  for (let k = 0; k < 30; k++) { let g = 0, h = 0; for (const [e, r] of pts) { const p = 1 / (1 + Math.exp(-w * e)); g += (p - r) * e; h += p * (1 - p) * e * e; } w -= g / (h || 1); }
  const ll = pts.reduce((a, [e, r]) => { const p = 1 / (1 + Math.exp(-w * e)); return a - (r * Math.log(p) + (1 - r) * Math.log(1 - p)); }, 0) / (pts.length || 1); return {w, ll: +ll.toFixed(5)}; };
// EXPORT_SPLITS=1: also save Pokémon strengths fitted only on older data (the validation-fit part, and all training events),
// so the ratings can be tested on events nothing in them has seen (experiments/rating-fit.mjs)
if (process.env.EXPORT_SPLITS === '1') { const fp = fit(GO.concat(fitPart), LAM, fitFeat || buildFeatures(fitPart)), mm = m => Object.fromEntries(mons.map((n, j) => [n, +m.b[j].toFixed(4)]));
  fs.writeFileSync('out/model_splits.json', JSON.stringify({fitPart: mm(fp), train: mm(species)})); console.log('wrote out/model_splits.json'); }
const evS = species ? score(species, test, false) : null, evW = withSets ? score(withSets, test, false) : null, cS = species ? calibOf(species, test) : {ll: 9}, cW = withSets ? calibOf(withSets, test) : null;
const useSets = !!(cW && cW.ll < cS.ll), full = useSets ? withSets : species;
// Locked runs skip expensive ablations. An unmeasured result must stay unavailable.
const noSkill = FAST ? null : fit(GO.concat(train), {...LAM, useSkill: false, useSets, lc: LC ? LC.lc : 40}, trFeat), noPairs = FAST ? null : fit(GO.concat(train), {...LAM, usePairs: false, useSets, lc: LC ? LC.lc : 40}, trFeat), raw = rawBaseline(train, trFeat);
// how many held-out events the model calls better than a coin flip (so one big event can't carry the result)
const evWins = (() => { const by = new Map(); for (const g of test) { const p = 1 / (1 + Math.exp(-(full.x(g[0], g[7]) - full.x(g[1], g[8])))); const e = by.get(g[3]) || [0, 0]; e[0] += (p > .5) === (g[2] === 1) ? 1 : 0; e[1]++; by.set(g[3], e); }
  const v = [...by.values()]; return {beat_coin_flip: v.filter(([a, n]) => a / n > .5).length, events: v.length}; })();
const ev = {train_games: train.length, test_games: test.length, test_events: cut.size, recency_half_life_days: HALF || null, player_skill_shrink: bestS.sm,
  // with the carry-over the page shows the odds unstretched (calib 1), so they are judged unstretched too, here, below and in model-guard.mjs
  calibrated_logloss: {species_only: species ? (OLD ? evS.logloss : cS.ll) : null, with_sets: cW ? (OLD ? evW.logloss : cW.ll) : null}, events_beating_coin_flip: evWins,
  model_teams_only: score(full, test, false), species_only: evS, with_sets: evW, model_with_known_players: score(full, test, true),
  without_player_skill: noSkill ? score(noSkill, test, false) : null, without_pairs: noPairs ? score(noPairs, test, false) : null, raw_win_rates: score(raw, test, false), coin_flip: {logloss: .6931, acc: .5}};
console.log('held-out test', JSON.stringify(ev));
// ship only if it beats the raw win-rate score on held-out games; then refit on everything
// (Nov 8, foundation plan: stability) judged on the CALIBRATED log-loss, the way the page uses the model (it always scales the
// edges by calib). Raw log-loss failed the Oct 28 dev cut by .0006 while the model picked 56.4% vs 54.9% for raw win rates, and
// an unshipped model makes every grade on the site fall back to the old check overnight.
// Dec 9 (Sim chose): it must also beat a coin flip, not only raw win rates. On Dec 9 data the model passed the old rule while calling
// 49.1% of held-out games right (1 of 4 events better than a coin flip), only because raw win rates did even worse (log-loss 0.6955,
// above a coin flip's 0.6931); the guard caught it. Later the same day (more games) it called 51.3% of 269 right: still within
// chance (about ±3%). Now: right more often than chance can explain (one-sided 95%: 50% + 1.645 × √(0.25/n)), log-loss under a
// coin flip's, and better than a coin flip in at least half the held-out events. Reg M-C's full data passes easily (57.0%).
const calFull = calibOf(full, test), bestLL = OLD ? ev.model_teams_only.logloss : Math.min(ev.model_teams_only.logloss, calFull.ll),
  beatsRaw = bestLL < ev.raw_win_rates.logloss, nT = ev.model_teams_only.n || test.length,
  accBar = .5 + 1.645 * Math.sqrt(.25 / Math.max(1, nT)),
  beatsCoin = ev.model_teams_only.acc > accBar && bestLL < ev.coin_flip.logloss && evWins.beat_coin_flip * 2 >= evWins.events,
  ships = beatsRaw && beatsCoin;
ev.ship_checks = {beats_raw_win_rates: beatsRaw, beats_coin_flip: beatsCoin, accuracy_needed: +accBar.toFixed(4)};
ev.model_teams_only_calibrated = {logloss: +calFull.ll.toFixed(4), slope: +calFull.w.toFixed(3)};
// TRAIN_ONLY=1 (experiments): fit the shipped-style model on the training events only and write out/model_train.json,
// so Team Scores can be checked on held-out events the model never saw
const TRAIN_ONLY = process.env.TRAIN_ONLY === '1', GF = TRAIN_ONLY ? train : G;
const finalFeat = TRAIN_ONLY ? trFeat : buildFeatures(GO.concat(G));
const {pairs, tf, setNames, deckF, spFeats, freq} = finalFeat;
const F = ships ? fit(GO.concat(GF), {...LAM, useSets, lc: LC ? LC.lc : 40}, finalFeat) : null;
if (F && TRAIN_ONLY) { ev.train_only_fit = {...score(F, test, false), calib: +calibOf(F, test).w.toFixed(3), calib_ll: calibOf(F, test).ll}; console.log('train-only fit on held-out', JSON.stringify(ev.train_only_fit)); }
let meanX = 0; if (F) { let n = 0; for (const [A, B, , , , , , dA, dB] of GF) { meanX += F.x(A, dA) + F.x(B, dB); n += 2; } meanX /= n; }
// calibration on the held-out events: how far the train-only model's edges should be stretched or shrunk (1 = right as is)
// With the last regulation carried over the stretch stays 1: measured on a young regulation's few held-out games it swung from 0.46 to 1.28 in
// two weeks (Reg M-C), and 1 predicted better there and as well later. The measured one is kept in eval.model_teams_only_calibrated.
const calib = OLD ? 1 : (() => { const pts = test.map(([A, B, r, , , , , dA, dB]) => [full.x(A, dA) - full.x(B, dB), r]); let w = 1;
  for (let k = 0; k < 30; k++) { let g = 0, h = 0; for (const [e, r] of pts) { const p = 1 / (1 + Math.exp(-w * e)); g += (p - r) * e; h += p * (1 - p) * e * e; } w -= g / (h || 1); } return w; })();
// how far a build can move a Pokémon. Down: to its weakest real deck. Up: only as far as the best build that real players
// actually run on 5+ decks (Nov 8 scoreboard: the old 10th-percentile floor and 20-deck ceiling threw away real signal;
// this range scored as well as no cap at all at three date cut-offs); hand-picking the four moves with the biggest numbers
// can't beat that. The page clamps every build to this range, and the real-team spread below uses the same clamp.
const setRange = (() => { if (!F || !useSets) return {}; const vals = new Map(), sig = new Map(), seenTD = new Set();
  for (const [A, B, , , , , , dA, dB] of GF) for (const [t, d] of [[A, dA], [B, dB]]) { const k = t + ',' + d; if (seenTD.has(k) || d == null) continue; seenTD.add(k); const has = new Set(deckF[d]);
    for (const n of teams[t]) { const fj = spFeats.get(n) || []; let v = 0; for (const j of fj) v += F.c[j] * ((has.has(j) ? 1 : 0) - freq[j]);
      if (!vals.has(n)) { vals.set(n, []); sig.set(n, new Map()); } vals.get(n).push(v); const key = fj.filter(j => has.has(j)).join(','); const g = sig.get(n).get(key) || {c: 0, v}; g.c++; sig.get(n).set(key, g); } }
  const out = {}; for (const [n, a] of vals) { if (!spFeats.has(n)) continue; a.sort((x, y) => x - y); const builds = [...sig.get(n).values()], need = 5;
    const common = builds.filter(b => b.c >= need); const top = (common.length ? common : [builds.sort((x, y) => y.c - x.c)[0]]).reduce((m, b) => Math.max(m, b.v), -1e9);
    const lo = a.length ? a[0] : Math.min(0, top); out[n] = [+Math.min(lo, top).toFixed(4), +top.toFixed(4)]; } return out; })();
// tested pairs: two Pokémon brought together on 15+ distinct tournament teams. A team whose pairs are mostly untested gets
// its above-average edge cut: the model knows each Pokémon's results, but not how an untried mix plays together.
// (Only upside is cut; a weak team is not pulled up.)
// Credit = 0.5 + 0.5 × min(1, tested pairs / 6); a quarter of real teams have fewer than 6, most have 10+.
const SUP_K = 6, tested = new Set(), teamSup = new Map();
{ const pcAll = new Map(); for (const m of new Set(GF.flatMap(g => [g[0], g[1]]))) { const t = teams[m]; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const k = t[i] < t[j] ? t[i] + '|' + t[j] : t[j] + '|' + t[i]; pcAll.set(k, (pcAll.get(k) || 0) + 1); } }
  for (const [k, n] of pcAll) if (n >= 15) tested.add(k); }
const supOf = t => { if (teamSup.has(t)) return teamSup.get(t); const m = teams[t]; let k = 0; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (tested.has(m[i] < m[j] ? m[i] + '|' + m[j] : m[j] + '|' + m[i])) k++; teamSup.set(t, k); return k; };
const credit = t => .5 + .5 * Math.min(1, supOf(t) / SUP_K);
// a team's x the way the page computes it: species + pairs + each member's set effect clamped to its real range
const xClamp = (t, d) => { let v = 0; for (const j of tf[t].f) v += F.b[j]; for (const j of tf[t].p) v += F.q[j]; { const tv = teamVec(t, d); for (let k = 0; k < tv.length; k++) v += F.T[k] * tv[k]; } if (!useSets || d == null) return v; const has = new Set(deckF[d]);
  for (const n of teams[t]) { let u = 0; for (const j of (spFeats.get(n) || [])) u += F.c[j] * ((has.has(j) ? 1 : 0) - freq[j]); const r = setRange[n]; v += r ? Math.max(r[0], Math.min(r[1], u)) : u; } return v; };
// the average tournament team, measured the same way
if (F) { let n = 0; meanX = 0; for (const [A, B, , , , , , dA, dB] of GF) { meanX += xClamp(A, dA) + xClamp(B, dB); n += 2; } meanX /= n; }
// the spread of real teams: x for each distinct team + set played in the last 45 days, as 101 percentile points
const dist = (() => { if (!F) return null; const last = GF.reduce((a, g) => evDates[g[3]] > a ? evDates[g[3]] : a, ''), since = new Date(new Date(last).getTime() - 45 * 864e5).toISOString().slice(0, 10);
  const seenTD = new Set(), xs = []; for (const [A, B, , ev, , , , dA, dB] of GF) { if (evDates[ev] < since) continue; for (const [t, d] of [[A, dA], [B, dB]]) { const k = t + ',' + d; if (seenTD.has(k)) continue; seenTD.add(k); { const dv = xClamp(t, d) - meanX; xs.push(meanX + (dv > 0 ? dv * credit(t) : dv)); } } }
  xs.sort((a, b) => a - b); return {since, n: xs.length, q: Array.from({length: 101}, (_, i) => +xs[Math.round(i / 100 * (xs.length - 1))].toFixed(4))}; })();
const out = {reg: curReg, updated: new Date().toISOString(), ships, shrink: K, setShrink: useSets ? LC.lc : null, eval: ev, games: G.length, events: nEv,
  ...(OLD ? {carry: {reg: OLD.reg, games: GO.length, weight: CARRY}} : {}), note: 'x(team) = sum of mons + sum of pairs + sum over each member\'s set features of coef * (has − setFreq) ("Mon@Item", "Mon:Move"); P(A beats B) = 1/(1+exp(-calib*(x(A)-x(B)))). Player skill removed. meanX = average tournament team; dist = percentiles of x over real teams in the last 45 days.',
  meanX: +meanX.toFixed(4), v: 3, half: HALF || null, teamHalf: TEAM_HALF != null ? TEAM_HALF : (HALF || null), ...(TEAM_PRIOR ? {teamPrior: TEAM_PRIOR} : {}), center: !!useSets, calib: +calib.toFixed(3), dist, setRange, supK: SUP_K, tested: [...tested].sort(),
  setFreq: F && useSets ? Object.fromEntries(setNames.map((k, j) => [k, +freq[j].toFixed(3)])) : {},
  // team-wide basics (v6): added to x when the team lacks the basic
  team: F && TEAMF.length ? Object.fromEntries(TEAMF.map((k, i) => [k, +F.T[i].toFixed(4)])) : {},
  mons: F ? Object.fromEntries(mons.map((n, j) => [n, +F.b[j].toFixed(4)])) : {},
  pairs: F ? Object.fromEntries(pairs.map((k, j) => [k, +F.q[j].toFixed(4)]).filter(([, v]) => Math.abs(v) >= .005)) : {},
  // carry-over: Pokémon known only from the last regulation's games (the page's ratings rank the others only, 13-rating.js)
  ...(GO.length ? {oldMons: (now => mons.filter(n => !now.has(n)))(new Set((M0.teams || []).flatMap(k => k.split('|'))))} : {}),
  // spread of each Pokémon's and each shipped pair's number (standard deviation, model units), for the grade's likely range
  monSd: F ? Object.fromEntries(mons.map((n, j) => [n, +Math.sqrt(F.vb[j]).toFixed(3)])) : {},
  pairSd0: F ? +Math.sqrt(1 / (2 * LAM.lp)).toFixed(3) : null, // spread of a pair with no shipped number (little or no evidence)
  pairSd: F ? Object.fromEntries(pairs.map((k, j) => [k, Math.abs(F.q[j]) >= .005 ? +Math.sqrt(F.vq[j]).toFixed(3) : null]).filter(([, v]) => v != null)) : {},
  sets: F && useSets ? Object.fromEntries(setNames.map((k, j) => [k, +F.c[j].toFixed(4)])) : {},
  // the "same players without it" test for each Pokémon (pilot.mjs): [games with, win % with, games without, win % without, players]
  pilot: TRAIN_ONLY ? {} : pilotTest(M0)};
// never replace a working model with an unshipped one (the daily job keeps yesterday's; update.yml reports the skip)
{ const dest = process.env.MODEL_OUT || (TRAIN_ONLY ? 'out/model_train.json' : 'out/model.json'); let prev = null; try { prev = JSON.parse(fs.readFileSync(dest, 'utf8')); } catch (e) {}
  const prevReg = prev && (prev.reg || SITE_REG.id);
  if (!ships && prev && prev.ships && prev.mons && prevReg === curReg) { console.log(`model: NOT shipped today, so ${dest} keeps the previous ${curReg} model (from ${String(prev.updated || '').slice(0, 10)})`); process.exit(1); }
  fs.writeFileSync(dest, JSON.stringify(out)); }
console.log(`calibration slope ${calib.toFixed(3)} · real-team spread p50 ${dist && dist.q[50]} p99 ${dist && dist.q[99]}`);
console.log(`model: ${ships ? 'ships' : `NOT shipped (${!beatsRaw ? 'no better than raw win rates' : 'no better than a coin flip'})`}, ${mons.length} Pokémon, ${pairs.length} pairs, ${useSets ? Object.keys(out.sets).length + ' set features' : 'no set features (they did not help)'}, ${((Date.now() - t0) / 1000).toFixed(0)}s`);

// Opt-in shadow mode (Kip job 24, Part 3; rule 21 gate 3): when MODEL_SHADOW=1, also fit the lab-winning "combo"
// (no-evid-hier + Blade-Chest d=4) and write out/model_shadow.json (same shape + "bc" + "sixDelta"), never touching out/model.json.
if (process.env.MODEL_SHADOW === '1' && !GO.length && (!ships || !F)) {
  const sDest = process.env.MODEL_SHADOW_OUT || 'out/model_shadow.json';
  let sPrev = null; try { sPrev = JSON.parse(fs.readFileSync(sDest, 'utf8')); } catch (e) {}
  const sPrevReg = sPrev && (sPrev.reg || SITE_REG.id);
  if (!(sPrev && sPrev.ships && sPrev.mons && sPrevReg === curReg)) {
    fs.writeFileSync(sDest, JSON.stringify({reg: curReg, updated: new Date().toISOString(), ships: false, games: G.length, events: (M.events || []).length, v: 3, shadow: 'combo', mons: {}, pairs: {}, sets: {}, note: 'model did not ship yet'}));
  }
}
// With the carry-over on, the combo is fitted by a run of its own without it: the shadow stays what it was, and its numbers can't land on the
// wrong names (its features come from this regulation only, the main model's from both; Wren, Dec 22)
if (process.env.MODEL_SHADOW === '1' && GO.length) {
  const tmp = `${os.tmpdir()}/shadow-${process.pid}.json`;
  try { execFileSync(process.execPath, [fileURLToPath(import.meta.url)], {env: {...process.env, CARRY: '0', MODEL_OUT: tmp}, stdio: ['ignore', 'inherit', 'inherit']}); } finally { fs.rmSync(tmp, {force: true}); }
} else if (process.env.MODEL_SHADOW === '1' && ships && F) {
  const sig = z => 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
  const makeRng = (seed = 99) => { let st = seed >>> 0; return () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; }; };
  const fitCombo = (games, D = 4, lbc = 15) => {
    const base = fit(games, {...LAM, lb: RIDGE_LOCK ? LAM.lb : LAM.lb * 2.5, lp: RIDGE_LOCK ? LAM.lp : LAM.lp * 1.5, useSets, lc: LC ? LC.lc : 40, evidK: 0, evidKp: 0}, buildFeatures(games)); // (merge into main, Nov 29: fit takes its features since Kip job 81) the combo's base = the v8 ridge (LAM.lb x 2.5 / LAM.lp x 1.5 without the lock, as before Nov 25)
    let last = -Infinity; for (const g of games) last = Math.max(last, day(evDates[g[3]]));
    const W = games.map(g => HALF ? Math.pow(.5, (last - day(evDates[g[3]])) / HALF) : 1), Wn = games.length / (W.reduce((a, x) => a + x, 0) || 1);
    const dl = new Float64Array(teams.length), md = new Float64Array(teams.length), vd = new Float64Array(teams.length), tau2 = .01;
    const baseX = games.map(g => [base.x(g[0], g[7]), base.x(g[1], g[8])]);
    for (let it = 1; it <= 120; it++) {
      const gd = new Float64Array(teams.length);
      for (let i = 0; i < games.length; i++) {
        const g = games[i], e = (sig(baseX[i][0] + dl[g[0]] - baseX[i][1] - dl[g[1]] + base.s[g[4]] - base.s[g[5]]) - g[2]) * W[i] * Wn;
        gd[g[0]] += e; gd[g[1]] -= e;
      }
      const c1 = 1 - .9 ** it, c2 = 1 - .999 ** it;
      for (let j = 0; j < dl.length; j++) {
        if (!gd[j] && !dl[j]) continue;
        const gr = gd[j] + dl[j] / tau2;
        md[j] = .9 * md[j] + .1 * gr; vd[j] = .999 * vd[j] + .001 * gr * gr;
        dl[j] -= .04 * (md[j] / c1) / (Math.sqrt(vd[j] / c2) + 1e-8);
      }
    }
    const ng = new Int32Array(teams.length);
    for (const g of games) { ng[g[0]]++; ng[g[1]]++; }
    for (let j = 0; j < dl.length; j++) if (ng[j] < 10) dl[j] = 0;
    const rng = makeRng(99), U = new Float64Array(mons.length * D), Vc = new Float64Array(mons.length * D);
    for (let i = 0; i < U.length; i++) { U[i] = (rng() - .5) * .03; Vc[i] = (rng() - .5) * .03; }
    const P = [U, Vc], Mm = P.map(a => new Float64Array(a.length)), Vv = P.map(a => new Float64Array(a.length));
    const baseEta = games.map(([A, B, , , pa, pb, , dA, dB]) => (base.x(A, dA) + dl[A]) - (base.x(B, dB) + dl[B]) + base.s[pa] - base.s[pb]);
    const bcDot = (A, B) => {
      let val = 0;
      for (let d = 0; d < D; d++) {
        let uA = 0, vA = 0, uB = 0, vB = 0;
        for (const j of tf[A].f) { uA += U[j * D + d]; vA += Vc[j * D + d]; }
        for (const j of tf[B].f) { uB += U[j * D + d]; vB += Vc[j * D + d]; }
        val += (uA * vB - uB * vA) / 6;
      }
      return val;
    };
    const bcIters = Math.min(150, +(process.env.ITERS || 250));
    for (let it = 1; it <= bcIters; it++) {
      const gU = new Float64Array(U.length), gV = new Float64Array(Vc.length);
      for (let gi = 0; gi < games.length; gi++) {
        const [A, B, r] = games[gi], dW = ((sig(baseEta[gi] + bcDot(A, B)) - r) * W[gi] * Wn) / 6;
        for (let d = 0; d < D; d++) {
          let uA = 0, vA = 0, uB = 0, vB = 0;
          for (const j of tf[A].f) { uA += U[j * D + d]; vA += Vc[j * D + d]; }
          for (const j of tf[B].f) { uB += U[j * D + d]; vB += Vc[j * D + d]; }
          for (const j of tf[A].f) { gU[j * D + d] += dW * vB; gV[j * D + d] -= dW * uB; }
          for (const j of tf[B].f) { gU[j * D + d] -= dW * vA; gV[j * D + d] += dW * uA; }
        }
      }
      const c1 = 1 - .9 ** it, c2 = 1 - .999 ** it;
      for (const [k, gr] of [[0, gU], [1, gV]]) {
        const a = P[k], m = Mm[k], v = Vv[k];
        for (let j = 0; j < a.length; j++) {
          const gg = gr[j] + 2 * lbc * a[j];
          m[j] = .9 * m[j] + .1 * gg; v[j] = .999 * v[j] + .001 * gg * gg;
          a[j] -= .02 * (m[j] / c1) / (Math.sqrt(v[j] / c2) + 1e-8);
        }
      }
    }
    return {...base, dl, U, Vc, D, lbc, predictLogit: (A, B, dA, dB) => (base.x(A, dA) + dl[A]) - (base.x(B, dB) + dl[B]) + bcDot(A, B)};
  };
  const sTrain = fitCombo(train, 4, 15);
  const sCalib = (() => { const pts = test.map(([A, B, r, , , , , dA, dB]) => [sTrain.predictLogit(A, B, dA, dB), r]); let w = 1;
    for (let k = 0; k < 30; k++) { let g = 0, h = 0; for (const [e, r] of pts) { const p = sig(w * e); g += (p - r) * e; h += p * (1 - p) * e * e; } w -= g / (h || 1); } return w; })();
  let sLl = 0, sAcc = 0, sCalLl = 0;
  for (const [A, B, r, , , , , dA, dB] of test) {
    const eta = sTrain.predictLogit(A, B, dA, dB), p = sig(eta), pc = sig(sCalib * eta);
    sLl -= r * Math.log(p) + (1 - r) * Math.log(1 - p);
    sCalLl -= r * Math.log(pc) + (1 - r) * Math.log(1 - pc);
    sAcc += (p > .5) === (r === 1) ? 1 : 0;
  }
  const sFull = fitCombo(GF, 4, 15);
  const sSetRange = (() => { if (!useSets) return {}; const vals = new Map(), sigM = new Map(), seenTD = new Set();
    for (const [A, B, , , , , , dA, dB] of GF) for (const [t, d] of [[A, dA], [B, dB]]) { const k = t + ',' + d; if (seenTD.has(k) || d == null) continue; seenTD.add(k); const has = new Set(deckF[d]);
      for (const n of teams[t]) { const fj = spFeats.get(n) || []; let v = 0; for (const j of fj) v += sFull.c[j] * ((has.has(j) ? 1 : 0) - freq[j]);
        if (!vals.has(n)) { vals.set(n, []); sigM.set(n, new Map()); } vals.get(n).push(v); const key = fj.filter(j => has.has(j)).join(','); const g = sigM.get(n).get(key) || {c: 0, v}; g.c++; sigM.get(n).set(key, g); } }
    const res = {}; for (const [n, a] of vals) { if (!spFeats.has(n)) continue; a.sort((x, y) => x - y); const builds = [...sigM.get(n).values()];
      const common = builds.filter(b => b.c >= 5); const top = (common.length ? common : [builds.sort((x, y) => y.c - x.c)[0]]).reduce((m, b) => Math.max(m, b.v), -1e9);
      const lo = a.length ? a[0] : Math.min(0, top); res[n] = [+Math.min(lo, top).toFixed(4), +top.toFixed(4)]; } return res; })();
  const sxClamp = (t, d) => { let v = 0; for (const j of tf[t].f) v += sFull.b[j]; for (const j of tf[t].p) v += sFull.q[j]; { const tv = teamVec(t, d); for (let k = 0; k < tv.length; k++) v += sFull.T[k] * tv[k]; } if (!useSets || d == null) return v; const has = new Set(deckF[d]);
    for (const n of teams[t]) { let u = 0; for (const j of (spFeats.get(n) || [])) u += sFull.c[j] * ((has.has(j) ? 1 : 0) - freq[j]); const r = sSetRange[n]; v += r ? Math.max(r[0], Math.min(r[1], u)) : u; } return v; };
  let sMeanX = 0; { let n = 0; for (const [A, B, , , , , , dA, dB] of GF) { sMeanX += sxClamp(A, dA) + sxClamp(B, dB); n += 2; } sMeanX /= n; }
  const sDist = (() => { const last = GF.reduce((a, g) => evDates[g[3]] > a ? evDates[g[3]] : a, ''), since = new Date(new Date(last).getTime() - 45 * 864e5).toISOString().slice(0, 10);
    const seenTD = new Set(), xs = []; for (const [A, B, , evi, , , , dA, dB] of GF) { if (evDates[evi] < since) continue; for (const [t, d] of [[A, dA], [B, dB]]) { const k = t + ',' + d; if (seenTD.has(k)) continue; seenTD.add(k); const dv = sxClamp(t, d) - sMeanX; xs.push(sMeanX + (dv > 0 ? dv * credit(t) : dv)); } }
    xs.sort((a, b) => a - b); return {since, n: xs.length, q: Array.from({length: 101}, (_, i) => +xs[Math.round(i / 100 * (xs.length - 1))].toFixed(4))}; })();
  const bcVecs = arr => Object.fromEntries(mons.map((n, j) => [n, Array.from({length: 4}, (_, d) => +arr[j * 4 + d].toFixed(4))]));
  const sixDelta = {}; for (let j = 0; j < sFull.dl.length; j++) if (Math.abs(sFull.dl[j]) >= .0005) sixDelta[M.teams[j]] = +sFull.dl[j].toFixed(4);
  const shadowOut = {
    ...out,
    shadow: 'combo',
    eval: {...ev, shadow_combo: {logloss: +(sLl / test.length).toFixed(4), acc: +(sAcc / test.length).toFixed(4), calibrated_logloss: +(sCalLl / test.length).toFixed(4), slope: +sCalib.toFixed(3), n: test.length}},
    meanX: +sMeanX.toFixed(4),
    calib: +sCalib.toFixed(3),
    dist: sDist,
    setRange: sSetRange,
    team: TEAMF.length ? Object.fromEntries(TEAMF.map((k, i) => [k, +sFull.T[i].toFixed(4)])) : {},
    mons: Object.fromEntries(mons.map((n, j) => [n, +sFull.b[j].toFixed(4)])),
    pairs: Object.fromEntries(pairs.map((k, j) => [k, +sFull.q[j].toFixed(4)]).filter(([, v]) => Math.abs(v) >= .005)),
    monSd: Object.fromEntries(mons.map((n, j) => [n, +Math.sqrt(sFull.vb[j]).toFixed(3)])),
    pairSd: Object.fromEntries(pairs.map((k, j) => [k, Math.abs(sFull.q[j]) >= .005 ? +Math.sqrt(sFull.vq[j]).toFixed(3) : null]).filter(([, v]) => v != null)),
    sets: useSets ? Object.fromEntries(setNames.map((k, j) => [k, +sFull.c[j].toFixed(4)])) : {},
    bc: {d: 4, lbc: 15, u: bcVecs(sFull.U), v: bcVecs(sFull.Vc)},
    sixDelta
  };
  const sDest = process.env.MODEL_SHADOW_OUT || 'out/model_shadow.json';
  fs.writeFileSync(sDest, JSON.stringify(shadowOut));
  console.log(`model_shadow (combo): acc ${(sAcc / test.length).toFixed(4)} cal_ll ${(sCalLl / test.length).toFixed(4)} slope ${sCalib.toFixed(3)} -> ${sDest}`);
}
