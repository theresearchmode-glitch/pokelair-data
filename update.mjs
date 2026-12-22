// Daily PokéLair data job: pulls new Reg M-C tournaments from the Limitless public API (staying under its limit of
// 50 requests per 5 minutes), keeps every standing in data/, and rebuilds out/limitless.json:
//  - adj: each Pokémon's own share of team wins (one model over every team, so partners don't get credit)
//  - results: Pokémon win rates, proven pairs and cores, and the exact winning team lists ("proven teams")
// v2 (Oct 26): also keeps every player's full team sheet (moves, items, abilities), each tournament's pairings (who beat
// whom), and builds out/meta_tour.json (sets from real teams), out/teams.json (recent top finishes), out/history.json
// (daily usage ranks for trends) and out/matches.json (game-level results for the team model).
// PokéLair's daily refresh copies these files into the page's data. Run: node update.mjs
import {pid, hasKey} from './pid.mjs';
import {updateModes, roundMode, eventMode} from './tour-modes.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {topcut} from './topcut.mjs';
import {offFormat, oddEvents, activeReg, sameReg, REG_END, nextRegIds} from './formats.mjs';
import {stampReg, archiveMatches} from './reg-stamp.mjs';
import {politeFetch} from './http.mjs';
import {lkey, lmap, reportUnknown, canonSet, canonReport, canonNature} from './names.mjs';
import {primaryStatus, fetchBackupEvents} from './sources/fallback.mjs';
import {victoryRoadAdapter} from './sources/victoryroad.mjs';
import {showdownOtsAdapter} from './sources/showdown-ots.mjs';
// the regulation every number is built from (out/reg.json from reg.mjs; Reg M-C until a newer one has enough data)
const RG = activeReg(), SKIP_SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'skip.mjs');
const API = process.env.LIMITLESS_API || 'https://play.limitlesstcg.com/api', FORMAT = RG.id, MAX_FETCH = +(process.env.MAX_FETCH || 40), GAP_MS = process.env.GAP != null ? +process.env.GAP : 6500, USE_BACKUPS = process.env.BACKUP_SOURCES === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
fs.mkdirSync('data/t', {recursive: true}); fs.mkdirSync('data/t2', {recursive: true}); fs.mkdirSync('data/p', {recursive: true}); fs.mkdirSync('out', {recursive: true});
const index = readJSON('data/index.json', null) || {tournaments: {}};
if (!index.tournaments || typeof index.tournaments !== 'object') index.tournaments = {};
// Fail-safe (stress test, Oct 28): a missing or corrupt index.json used to make the job rebuild every output from nothing
// (0 teams) and commit it. The standings files on disk are the truth: put any tournament they hold back into the index.
{ let healed = 0; for (const f of fs.readdirSync('data/t')) { const id = f.replace(/\.json$/, ''); if (index.tournaments[id]) continue; const T = readJSON(`data/t/${f}`, null); if (!T || !T.d) continue;
    const T2 = readJSON(`data/t2/${f}`, null); index.tournaments[id] = {d: T.d, p: T.p, name: (T2 && T2.name) || '', f: T.f || undefined}; healed++; }
  if (healed) console.log(`index: restored ${healed} tournaments from data/t`); }
let calls = 0;
async function get(path) {
  for (let k = 0; k < 6; k++) {
    if (calls++) await sleep(GAP_MS);
    const r = await politeFetch(API + path);
    if (r.status === 429) { await sleep(((+r.headers.get('retry-after')) || 60) * 1000 + 2000); continue; }
    if (!r.ok) throw new Error(path + ' ' + r.status);
    return r.json();
  }
  throw new Error(path + ' kept hitting the rate limit');
}
// mega form from the held item: "Raichunite X" -> "Raichu|MX"
const key = lkey; // shared with weekly.mjs and events.mjs (names.mjs)

// 1) tournament list, then standings for new ones and for anything from the last 3 days (results can still change)
const list = [];
let primaryFailed = false;
try {
  for (let page = 1; page < 30; page++) { const r = await get(`/tournaments?game=VGC&format=${FORMAT}&limit=100&page=${page}`); if (!r.length) break; list.push(...r); }
  const prevF = Object.keys(REG_END).find(k => nextRegIds(k)[0] === FORMAT);
  if (prevF) { const seenIds = new Set(list.map(t => t.id)), cut = Date.parse(REG_END[prevF]);
    for (let page = 1; page <= 3; page++) { const r = await get(`/tournaments?game=VGC&format=${prevF}&limit=100&page=${page}`); if (!r.length) break;
      const kept = r.filter(t => !seenIds.has(t.id) && Date.parse(t.date) >= cut && sameReg({f: t.format || prevF, d: t.date}, FORMAT));
      for (const t of kept) { seenIds.add(t.id); list.push(t); }
      if (!r.some(t => Date.parse(t.date) >= cut)) break; } }
} catch (err) {
  if (!USE_BACKUPS) throw err;
  primaryFailed = true;
  console.log(`::warning::update: Limitless list failed (${err.message}); checking backup sources`);
}
// v2 files (full sheets + pairings) are backfilled for older tournaments too, newest first, within MAX_FETCH.
/* Sim's code review #9 (Nov 29): a failed pairings fetch used to write [] and the event then counted as done for good.
   Now a failed fetch writes nothing, and an empty pairings file counts as done only once the event is 30 days old (so an
   event that really has no pairings is not asked for every day forever, and one hit by an outage is fetched again). */
const now = Date.now(), hasP = (id, d) => { const P = readJSON(`data/p/${id}.json`, null); return Array.isArray(P) && (P.length > 0 || (d != null && now - new Date(d) >= 30 * 864e5)); };
const has2 = (id, d) => { const T = readJSON(`data/t2/${id}.json`, null); return !!(T && T.v === 3) && hasP(id, d); };
/* an event id becomes a file name and a URL part (Kip job 36 A #3): anything else than letters, digits, - and _ is skipped */
const safeId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
const todo = list.filter(t => safeId(t && t.id) && (!index.tournaments[t.id] || !has2(t.id, t.date) || (now - new Date(t.date)) < 3 * 864e5))
  .sort((a, b) => (index.tournaments[a.id] ? 1 : 0) - (index.tournaments[b.id] ? 1 : 0) || new Date(b.date) - new Date(a.date)).slice(0, MAX_FETCH);
let fetched = 0, logged = false, standingsFailed = 0, pairingsFailed = 0, freshPairings = 0, backupAdded = 0;
const mv = m => ({n: m.name || '', i: /^[mfMF]$/.test(m.item || '') ? '' : (m.item || ''), /* data audit Nov 8: one sheet had genders in the item field */ a: m.ability || '', mv: Array.isArray(m.attacks) ? m.attacks.map(String) : Array.isArray(m.moves) ? m.moves.map(String) : [], t: m.tera || '', nt: m.nature || ''});
for (const t of todo) {
  try { const s = await get(`/tournaments/${t.id}/standings`);
    // never replace standings we already have with an empty or much shorter list (a half-outage answers [] for a while)
    { const old = readJSON(`data/t/${t.id}.json`, null), n0 = old && Array.isArray(old.e) ? old.e.length : 0;
      if (!Array.isArray(s) || (n0 >= 4 && s.length < n0 * .5)) { standingsFailed++; console.log(`kept ${t.id}: standings came back with ${Array.isArray(s) ? s.length : 'no'} players (had ${n0})`); continue; } }
    if (!logged && s[0]) { console.log('sample standing fields:', Object.keys(s[0]).join(', ')); }  /* field names only: the Actions log is public */
    // player names become ID numbers here, before anything is saved (pid.mjs; Sim, Nov 10)
    const e = s.map(x => [pid(x.player || x.name || ''), x.record ? x.record.wins : 0, x.record ? x.record.losses : 0, (x.decklist || []).map(key)]);
    fs.writeFileSync(`data/t/${t.id}.json`, JSON.stringify({d: t.date, p: t.players, e, f: t.format || FORMAT}));
    const e2 = s.map(x => ({id: pid(x.player || ''), nm: pid(x.player || x.name || ''), pl: x.placing ?? null, w: x.record ? x.record.wins : 0, l: x.record ? x.record.losses : 0, ti: x.record ? (x.record.ties || 0) : 0, dk: (x.decklist || []).map(mv)}));
    fs.writeFileSync(`data/t2/${t.id}.json`, JSON.stringify({v: 3, d: t.date, p: t.players, name: t.name, f: t.format || FORMAT, e: e2}));
    let pr = [], prFailed = false;
    if (hasP(t.id, t.date) && (now - new Date(t.date)) >= 3 * 864e5) { logged = true; index.tournaments[t.id] = {d: t.date, p: t.players, name: t.name, f: t.format || FORMAT}; fetched++; continue; }
    try { const P = await get(`/tournaments/${t.id}/pairings`);
      if (!logged && P[0]) console.log('sample pairing fields:', Object.keys(P[0]).join(', '));
      // winner is an account (becomes its ID; accounts can be short numbers) or a result code ('0' a draw, '-1' no result), kept as is
      const W = w => w == null ? null : String(w) === '0' || String(w) === '-1' ? String(w) : pid(w);
      pr = (Array.isArray(P) ? P : []).map(x => x.phase != null ? [x.round ?? null, pid(x.player1 ?? ''), pid(x.player2 ?? ''), W(x.winner), +x.phase || null] : [x.round ?? null, pid(x.player1 ?? ''), pid(x.player2 ?? ''), W(x.winner)]); freshPairings++; } catch (err) { pairingsFailed++; prFailed = true; console.log('no pairings', t.id, err.message); }
    // a failed or shorter pairings fetch never overwrites the pairings already saved
    /* and a failed fetch writes nothing (#9) */
    if (!prFailed) { const old = readJSON(`data/p/${t.id}.json`, null); if (!(Array.isArray(old) && old.length > pr.length)) fs.writeFileSync(`data/p/${t.id}.json`, JSON.stringify(pr)); }
    logged = true;
    index.tournaments[t.id] = {d: t.date, p: t.players, name: t.name, f: t.format || FORMAT}; fetched++;
  } catch (err) { standingsFailed++; console.log('skip', t.id, err.message); }
}
if (USE_BACKUPS) {
  const st = primaryStatus({list: primaryFailed ? null : list, index, format: FORMAT});
  if (!st.ok) {
    console.log(`::warning::update: primary source ${st.reason} (newest ${st.newest || 'none'}); running backup adapters`);
    const bk = await fetchBackupEvents({format: FORMAT, sdFormat: RG.sd, index, adapters: [victoryRoadAdapter, showdownOtsAdapter], maxFetch: Math.max(1, MAX_FETCH - fetched)});
    const W = w => w == null ? null : String(w) === '0' || String(w) === '-1' ? String(w) : pid(w);
    for (const t of bk.tournaments) {
      if (!safeId(t && t.id)) continue;
      const s = bk.standingsById.get(t.id) || [], P = bk.pairingsById.get(t.id) || [];
      if (!s.length) continue;
      const e = s.map(x => [pid(x.player || x.name || ''), x.record ? x.record.wins : 0, x.record ? x.record.losses : 0, (x.decklist || []).map(key)]);
      fs.writeFileSync(`data/t/${t.id}.json`, JSON.stringify({d: t.date, p: t.players, e, f: t.format || FORMAT}));
      const e2 = s.map(x => ({id: pid(x.player || ''), nm: pid(x.player || x.name || ''), pl: x.placing ?? null, w: x.record ? x.record.wins : 0, l: x.record ? x.record.losses : 0, ti: x.record ? (x.record.ties || 0) : 0, dk: (x.decklist || []).map(mv)}));
      fs.writeFileSync(`data/t2/${t.id}.json`, JSON.stringify({v: 3, d: t.date, p: t.players, name: t.name, f: t.format || FORMAT, e: e2}));
      const pr = P.map(x => [x.round ?? null, pid(x.player1 ?? ''), pid(x.player2 ?? ''), W(x.winner)]);
      fs.writeFileSync(`data/p/${t.id}.json`, JSON.stringify(pr));
      index.tournaments[t.id] = {d: t.date, p: t.players, name: t.name, f: t.format || FORMAT}; fetched++; backupAdded++;
    }
    if (bk.used.length) console.log(`backup sources added: ${bk.used.join(', ')}`);
  }
}
fs.writeFileSync('data/index.json', JSON.stringify(index));
console.log(`list ${list.length} tournaments, fetched ${fetched}, cached ${Object.keys(index.tournaments).length}`);
// one try per event, 30 s at most, and a rate limit ends the step for today (review Nov 17: the main job must never wait on it)
const modeGet = async path => { if (calls++) await sleep(GAP_MS); const r = await politeFetch(API + path, {signal: AbortSignal.timeout(30e3)});
  if (r.status === 429) throw Object.assign(new Error('rate limited'), {stop: true}); if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); };
// 1b) round format per event (Sim, Nov 17: single games first): best-of-1 or best-of-3 per phase into data/tour-modes.json,
// asked once per event, newest first, up to MAX_MODES (120) a run: the first run backfills about 108 events (12 min), later runs a few (structural only; tour-modes.mjs, experiments/tour-modes-test.mjs)
{ const MODES = readJSON('data/tour-modes.json', {}), r = await updateModes(index, modeGet, {modes: MODES, max: +(process.env.MAX_MODES || 120), budgetMs: 20 * 60e3, log: m => console.log(m)});
  if (r.added) fs.writeFileSync('data/tour-modes.json', JSON.stringify(r.modes));
  console.log(`round formats: ${r.added} new of ${r.tried} asked, ${Object.keys(r.modes).length} events known`); }

// standard Reg M-C events only: themed and restricted cups are kept on disk but left out of every number below
// and only the active regulation's events: never two regulations in the same numbers (formats.mjs)
const KEEP0 = Object.keys(index.tournaments).filter(id => sameReg(index.tournaments[id], FORMAT) && !offFormat(index.tournaments[id].name)), ODD = oddEvents(KEEP0, id => readJSON(`data/t/${id}.json`, null));
const KEEP = KEEP0.filter(id => !ODD.has(id));
console.log(`off-format events left out: ${Object.keys(index.tournaments).length - KEEP.length}`);
// 2) all teams with a full six and 3+ games
const E = []; let first = null, last = null;
for (const id of KEEP) { const T = readJSON(`data/t/${id}.json`, null); if (!T) continue;
  first = !first || T.d < first ? T.d : first; last = !last || T.d > last ? T.d : last;
  for (const [pl, w, l, ks] of T.e) { const m = [...new Set(ks)]; if (m.length === 6 && w + l >= 3) E.push({m, w, l}); } }
const keys = [...new Set(E.flatMap(e => e.m))], ki = new Map(keys.map((k, i) => [k, i])); E.forEach(e => e.ix = e.m.map(k => ki.get(k)));
let W = 0, G = 0; for (const e of E) { W += e.w; G += e.w + e.l; } const base = G ? W / G : .5;
// Fail-safe: never write outputs built from far less data than yesterday's (or with a nonsense win rate). Exiting here
// stops the daily job before its commit, so the page keeps yesterday's data and the failed run emails a warning.
{ const prev = readJSON('out/limitless.json', null);
  // (a regulation switch starts over from the new regulation's teams, so yesterday's count doesn't apply then)
  const sameAsPrev = !prev || (prev.reg || 'M-C') === FORMAT;
  if ((G >= 100 && !(base > .4 && base < .6)) || (sameAsPrev && prev && prev.teams >= 100 && E.length < prev.teams * .8)) {
    console.log(`::error::update: only ${E.length} teams (yesterday ${prev ? prev.teams : '?'}), base ${base}; outputs left unchanged`); process.exit(1); } }

// 3) teammate-adjusted share of the win: logistic model over every team, ridge-shrunk (fit with Adam)
function fit(lb, iters) { const n = keys.length, b = new Float64Array(n), mb = new Float64Array(n), vb = new Float64Array(n); let a = 0, ma = 0, va = 0;
  for (let t = 1; t <= iters; t++) { const gb = new Float64Array(n); let ga = 0;
    for (const e of E) { let eta = a; for (const j of e.ix) eta += b[j]; const d = (e.w + e.l) / (1 + Math.exp(-eta)) - e.w; ga += d; for (const j of e.ix) gb[j] += d; }
    for (let j = 0; j < n; j++) gb[j] += 2 * lb * b[j];
    const c1 = 1 - .9 ** t, c2 = 1 - .999 ** t; ma = .9 * ma + .1 * ga; va = .999 * va + .001 * ga * ga; a -= .05 * (ma / c1) / (Math.sqrt(va / c2) + 1e-8);
    for (let j = 0; j < n; j++) { mb[j] = .9 * mb[j] + .1 * gb[j]; vb[j] = .999 * vb[j] + .001 * gb[j] ** 2; b[j] -= .05 * (mb[j] / c1) / (Math.sqrt(vb[j] / c2) + 1e-8); } }
  return b; }
const B = fit(30, 500);

// 4) Limitless names -> PokéLair names
const ROSTER = readJSON('roster.json', []), names = new Set(ROSTER), REG = {Hisuian: 'Hisui', Alolan: 'Alola', Galarian: 'Galar', Paldean: 'Paldea'};
/* lmap() now lives in names.mjs (shared) */
const nm = keys.map(lmap);
/* Sim's code review #26 (Nov 29): a missed roster step (a new regulation's Pokémon not added to roster.json) used to drop their
   teams with only a log warning. Now 3+ new names are recorded like a skipped step ("roster check"), so a second day in a row
   raises the "Daily data problem" issue (health.mjs); the warning line still names them the same day. */
{ const nUnknown = reportUnknown('update'); if (nUnknown >= 3) { try { execFileSync('node', [SKIP_SCRIPT, `roster check (${nUnknown} Pokémon names from Limitless are not on the roster; add them to roster.json)`], {stdio: 'inherit'}); } catch (e) {} } }

// 5) per-Pokémon numbers, pairs (25+ teams), cores (40+ teams), proven team lists
const shrink = (w, g, K) => Math.round(1000 * (w + K * base) / (g + K)) / 1000;
const mon = new Map();
keys.forEach((k, j) => { const n = nm[j]; if (!n) return; let w = 0, g = 0, t = 0; for (const e of E) if (e.ix.includes(j)) { w += e.w; g += e.w + e.l; t++; }
  const o = mon.get(n) || {w: 0, g: 0, t: 0, bs: 0}; o.w += w; o.g += g; o.t += t; o.bs += B[j] * g; mon.set(n, o); });
const P = new Map(), C3 = new Map(), comp = new Map(), MG = [0, 0, 0, 0]; // MG: full sixes with 0 / 1 / 2 / 3+ Mega options (Build's Megas tip, Q13d Nov 18; experiments/mega-share.mjs re-counts it)
for (const e of E) { const m = [...new Set(e.ix.map(j => nm[j]).filter(Boolean))].sort(); if (m.length < 6) continue; const g = e.w + e.l; MG[Math.min(3, m.filter(x => /-Mega/.test(x)).length)]++;
  const ck = m.join('|'), co = comp.get(ck) || {n: 0, w: 0, g: 0}; co.n++; co.w += e.w; co.g += g; comp.set(ck, co);
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const k = m[i] + '|' + m[j], o = P.get(k) || {n: 0, w: 0, g: 0}; o.n++; o.w += e.w; o.g += g; P.set(k, o);
    for (let l = j + 1; l < 6; l++) { const k3 = k + '|' + m[l], q = C3.get(k3) || {n: 0, w: 0, g: 0}; q.n++; q.w += e.w; q.g += g; C3.set(k3, q); } } }
const day = d => new Date(d).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const span = first ? `${day(first)} – ${day(last)}` : 'no events yet', nTeams = E.length || 1;
const src = `${E.length.toLocaleString('en-US')} ${RG.name} tournament teams, ${G.toLocaleString('en-US')} games (Limitless, ${KEEP.length} events, ${span})`;
// Job 102: never stamp cached data with today's date when Limitless downloads failed or BACKUP_SOURCES=1 returned nothing new
const staleData = (primaryFailed && backupAdded === 0) || (todo.length > 0 && fetched === 0 && (standingsFailed > 0 || pairingsFailed > 0));
const staleMatches = staleData || (pairingsFailed > 0 && freshPairings === 0);
const newestDataIso = last ? new Date(last).toISOString() : new Date().toISOString();
const keepIso = (prev, stale) => stale ? ((prev && (prev.reg || 'M-C') === FORMAT && prev.updated) || newestDataIso) : new Date().toISOString();
const prevLim = readJSON('out/limitless.json', null), limUpdated = keepIso(prevLim, staleData);
const tourUpdated = staleData ? ((prevLim && (prevLim.reg || 'M-C') === FORMAT && prevLim.tour && prevLim.tour.updated) || limUpdated.slice(0, 10)) : new Date().toISOString().slice(0, 10);
if (staleData || staleMatches) {
  const why = primaryFailed ? 'Limitless list failed (cached data kept)'
    : standingsFailed ? `Limitless standings failed (${standingsFailed}/${todo.length})`
    : `Limitless pairings failed (${pairingsFailed}/${todo.length})`;
  console.log(`::warning::update: ${why}; kept previous updated timestamps`);
  try { execFileSync('node', [SKIP_SCRIPT, `update download failed (${why})`], {stdio: 'inherit'}); } catch (e) {}
}
const out = {updated: limUpdated, apiOk: true, reg: FORMAT, tournaments: KEEP.length, teams: E.length, games: G, base: Math.round(base * 1e4) / 1e4,
  adj: {label: `Limitless · ${KEEP.length} ${RG.name} tournaments (${span}), ${E.length.toLocaleString('en-US')} teams, ${G.toLocaleString('en-US')} games · each Pokémon's own share of the win (teammates accounted for)`,
    rows: [...mon].map(([n, o]) => [n, Math.round(1000 * o.bs / (o.g || 1)) / 1000, o.g, o.t, Math.round(1000 * o.w / (o.g || 1)) / 10])},
  // the ratings' tournament input, rebuilt every day from these same teams (it used to be a hand-made Pokémon Zone snapshot):
  // [name, % of teams, game win %, games]. Megas are already their own rows (split: the page doesn't subtract them again).
  tour: {label: `Limitless · ${KEEP.length} ${RG.name} tournaments (${span}), ${E.length.toLocaleString('en-US')} teams · usage and game win rate`, split: true,
    updated: tourUpdated,
    rows: [...mon].filter(([n]) => !/-Mega/.test(n)).map(([n, o]) => [n, Math.round(1000 * o.t / nTeams) / 10, Math.round(1000 * o.w / (o.g || 1)) / 10, o.g]).sort((x, y) => y[1] - x[1]),
    megas: [...mon].filter(([n]) => /-Mega/.test(n)).map(([n, o]) => [n, Math.round(1000 * o.t / nTeams) / 10, Math.round(1000 * o.w / (o.g || 1)) / 10, o.g]).sort((x, y) => y[1] - x[1])},
  results: {source: src, teams: E.length, base: Math.round(base * 1e4) / 1e4, minCore: 40, megaN: MG,
    mons: Object.fromEntries([...mon].map(([n, o]) => [n, [o.t, shrink(o.w, o.g, 40)]])),
    pairs: Object.fromEntries([...P].filter(([, o]) => o.n >= 25).map(([k, o]) => [k, [o.n, shrink(o.w, o.g, 40)]])),
    cores: [...C3].filter(([, o]) => o.n >= 40).map(([k, o]) => [...k.split('|'), o.n, shrink(o.w, o.g, 40)]).sort((a, b) => b[4] - a[4]),
    proven: [...comp].map(([k, o]) => [k.split('|'), o.n, shrink(o.w, o.g, 20), o.g]).filter(x => x[2] >= base + .01 && (x[1] >= 2 || x[3] >= 8)).sort((a, b) => b[2] - a[2] || b[1] - a[1]),
    // every exact six with 30+ games, winning or not: the page grades a team on its real record (sweep, Oct 31: the most-played
    // six, 45.7% won over 2,119 games, was missing because proven keeps winners only)
    records: [...comp].filter(([, o]) => o.g >= 30).map(([k, o]) => [k.split('|'), o.n, shrink(o.w, o.g, 20), o.g]).sort((a, b) => b[3] - a[3])}};
fs.writeFileSync('out/limitless.json', JSON.stringify(out));
console.log(`teams ${E.length}, games ${G}, pokemon ${mon.size}, pairs ${Object.keys(out.results.pairs).length}, cores ${out.results.cores.length}, proven ${out.results.proven.length}`);

// ---------- v2 outputs ----------
// Two readings of the same sheets (Sim, Nov 18, morning question 8: split the one-spelling fix).
//  - V2T, as typed: the grade's input only (4) matches.json's set features, read by model.mjs and six.mjs). Folding them
//    made the walk-forward grade slightly worse beyond chance on best-of-3 (docs/rebuild/research/data-fixes-effect-nov18.md).
//  - V2, folded: what players see (1) sets page, 2) top finishes, 5) top-cut evidence). Every item, Ability and move in its
//    list spelling ("protect", "Protect " -> "Protect"; names.mjs canonSet), so one set no longer shows as several rows.
// The Mega Stone reading (lkey reads "raichunite y", "Lucarionite-Z") applies to both: nameOf below uses it either way.
// Read from the raw sheets each day; the files in data/t2 stay as fetched.
const V2T = KEEP.map(id => { const T = readJSON(`data/t2/${id}.json`, null); return T ? {id, ...T} : null; }).filter(Boolean)
  .sort((a, b) => new Date(a.d) - new Date(b.d));
const V2 = V2T.map(T => ({...T, e: (T.e || []).map(p => ({...p, dk: (p.dk || []).map(canonSet)}))}));
canonReport('update');
const nameOf = m => lmap(key({name: m.n, item: m.i}));
const pct = (c, n, k) => [...c].sort((a, b) => b[1] - a[1]).slice(0, k).map(([x, v]) => [x, Math.round(1000 * v / n) / 10]);
const DAY = 864e5, lastD = V2.length ? new Date(V2[V2.length - 1].d).getTime() : Date.now();
// 1) sets from real team sheets, last 28 days (sets drift; usage and win rates above use every event)
{ const S = new Map(); let nT = 0;
  for (const T of V2) { if (lastD - new Date(T.d) > 28 * DAY) continue;
    for (const p of T.e) { if (p.dk.length !== 6) continue; const ns = p.dk.map(nameOf); if (ns.some(n => !n)) continue; nT++;
      p.dk.forEach((m, i) => { const n = ns[i]; let o = S.get(n); if (!o) S.set(n, o = {t: 0, w: 0, g: 0, wt: 0, mv: new Map(), it: new Map(), ab: new Map(), tm: new Map(), na: new Map(), cs: new Map()});
        o.t++; if (p.w + p.l >= 3) { o.w += p.w; o.g += p.w + p.l; o.wt++; } /* Dec 21: win rates count teams with 3+ games, the same rule as every other win rate here (step 2); early drop-outs pulled this list's average down to 48% and it disagreed with the Ratings page */ if (m.nt) o.na.set(m.nt, (o.na.get(m.nt) || 0) + 1);
        for (const x of new Set(m.mv)) o.mv.set(x, (o.mv.get(x) || 0) + 1);
        if (m.i) o.it.set(m.i, (o.it.get(m.i) || 0) + 1); if (m.a) o.ab.set(m.a, (o.ab.get(m.a) || 0) + 1);
        /* the most common COMPLETE set (Sim, Nov 8: show the most popular moveset as one real build, not separate top picks) */
        { const mv = [...new Set(m.mv)].sort(); if (mv.length === 4) { const k = JSON.stringify([m.i || '', m.a || '', mv]); o.cs.set(k, (o.cs.get(k) || 0) + 1); } }
        ns.forEach((q, j) => { if (j !== i) o.tm.set(q, (o.tm.get(q) || 0) + 1); }); }); } }
  const rows = [...S].sort((a, b) => b[1].t - a[1].t).map(([n, o], i) => ({r: i + 1, n, u: Math.round(1000 * o.t / nT) / 10, teams: o.t, w: o.g ? Math.round(1000 * o.w / o.g) / 10 : null, wt: o.wt /* the teams its win rate counts */,
    mv: pct(o.mv, o.t, 12), it: pct(o.it, o.t, 6), ab: pct(o.ab, o.t, 4), na: pct(o.na, o.t, 4), tm: pct(o.tm, o.t, 10),
    cs: (() => { const b = [...o.cs].sort((x, y) => y[1] - x[1])[0]; if (!b) return undefined; const [it, ab, mv] = JSON.parse(b[0]); return {it, ab, mv, pct: Math.round(1000 * b[1] / o.t) / 10}; })()}));
  const recent = V2.filter(T => lastD - new Date(T.d) <= 28 * DAY);
  const prevMeta = readJSON('out/meta_tour.json', null);
  fs.writeFileSync('out/meta_tour.json', JSON.stringify(stampReg({format: 'doubles', kind: 'tour', source: `Limitless team sheets · ${nT.toLocaleString('en-US')} teams from ${recent.length} ${RG.name} tournaments`,
    period: recent.length ? `${day(recent[0].d)} – ${day(recent[recent.length - 1].d)}` : '', updated: keepIso(prevMeta, staleData), note: 'Moves, items, abilities and natures as players registered them.',
    top: rows.slice(0, 60), more: rows.slice(60, 100)}, FORMAT)));
  console.log(`meta_tour: ${nT} teams, ${rows.length} Pokémon`); }
// 1b) info sheets (Sim approved the design Nov 22, 11:29 AM; docs/rebuild/info-sheets/HANDOFF.md): for every move, item and Ability, how many
//     of the last 28 days' full team sheets run it and who runs it. Counted straight from the raw sheets, not from the top-12 lists above
//     (those double-count: Protect would read 409%, and hide 183 moves). Each entry: [teams, top 8 users [name, how many of its teams run it, its teams], how many different Pokémon run it].
//     Same KEEP filter, 28-day window, canonSet spelling and nameOf names as meta_tour. Writes out/info.json only.
//     Natures (Dossier step 3, Nov 23): counted the same way from the sheet's nature (names.mjs canonNature: misspellings folded, unreadable
//     ones left out); a nature belongs to one Pokémon, so each nature entry also carries how many Pokémon run it (4th field), and ntN is
//     how many Pokémon had a readable nature (the share on the Nature sheet is 'of tournament Pokémon').
{ const K = {mv: new Map(), it: new Map(), ab: new Map(), nt: new Map()}, per = new Map(); let N = 0, ntN = 0;
  for (const T of V2) { if (lastD - new Date(T.d) > 28 * DAY) continue;
    for (const p of T.e) { if (p.dk.length !== 6) continue; const ns = p.dk.map(nameOf); if (ns.some(n => !n)) continue; N++;
      const seen = {mv: new Set(), it: new Set(), ab: new Set(), nt: new Set()};
      p.dk.forEach((m, i) => { const n = ns[i]; per.set(n, (per.get(n) || 0) + 1);
        const add = (k, x) => { if (!x) return; let o = K[k].get(x); if (!o) K[k].set(x, o = {t: 0, m: 0, u: new Map()}); if (!seen[k].has(x)) { seen[k].add(x); o.t++; } o.m++; o.u.set(n, (o.u.get(n) || 0) + 1); };
        for (const x of new Set(m.mv)) add('mv', x); add('it', m.i); add('ab', m.a); const nt = canonNature(m.nt); if (nt) { ntN++; add('nt', nt); } }); } }
  const pack = (M, mons) => Object.fromEntries([...M].sort((a, b) => b[1].t - a[1].t).map(([x, o]) => [x, [o.t, [...o.u].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([n, c]) => [n, c, per.get(n)]), o.u.size, ...(mons ? [o.m] : [])]]));
  const recent = V2.filter(T => lastD - new Date(T.d) <= 28 * DAY);
  fs.writeFileSync('out/info.json', JSON.stringify(stampReg({N, source: `Limitless team sheets · ${N.toLocaleString('en-US')} teams from ${recent.length} ${RG.name} tournaments`,
    period: recent.length ? `${day(recent[0].d)} – ${day(recent[recent.length - 1].d)}` : '', mv: pack(K.mv), it: pack(K.it), ab: pack(K.ab), ntN, nt: pack(K.nt, true)}, FORMAT)));
  console.log(`info: ${N} teams, ${K.mv.size} moves, ${K.it.size} items, ${K.ab.size} Abilities, ${K.nt.size} natures (${ntN} of ${6 * N} Pokémon with a readable nature)`); }
// 2) recent top finishes (events with 32+ players, last 14 days): top 4 of each, newest first, up to 60 teams
{ const out = [];
  for (const T of [...V2].reverse()) { if (lastD - new Date(T.d) > 14 * DAY || (T.p || 0) < 32) continue;
    for (const p of T.e.filter(p => p.pl != null && p.pl <= 4 && p.dk.length === 6).sort((a, b) => a.pl - b.pl)) {
      const ns = p.dk.map(nameOf); if (ns.some(n => !n)) continue;
      out.push({player: p.nm, event: `${T.name} · ${T.p} players`, record: `${p.w}-${p.l}${p.ti ? '-' + p.ti : ''} · #${p.pl}`, section: lastD - new Date(T.d) <= 7 * DAY ? 'Last 7 days' : '8–14 days ago', mons: ns}); }
    if (out.length >= 60) break; }
  // keep yesterday's official-event teams (official.mjs refreshes them next; if its sources are down they'd otherwise vanish)
  const prevT = readJSON('out/teams.json', null), off = prevT && (prevT.reg || 'M-C') === FORMAT && Array.isArray(prevT.teams) ? prevT.teams.filter(t => t && t.section === 'Official events') : [];
  fs.writeFileSync('out/teams.json', JSON.stringify({reg: FORMAT, source: `Limitless · top 4 of ${RG.name} events with 32+ players` + (off.length ? ' + ' + ((prevT.source || '').match(/\+ ((?:RK9|Victory Road) official events.*)$/) || [, 'Victory Road official events (top 8)'])[1] : ''), updated: keepIso(prevT, staleData), teams: [...off, ...out.slice(0, 60)].slice(0, 90)}));
  console.log(`teams: ${out.length}`); }
// 3) usage-rank history for trends: one entry per day for the last 21 days, each from the 14 days before it
{ const days = [];
  for (let k = 20; k >= 0; k--) { const end = lastD - k * DAY, c = new Map(); let n = 0;
    for (const id of KEEP) { const T = readJSON(`data/t/${id}.json`, null); if (!T) continue; const t = new Date(T.d).getTime(); if (t > end || t <= end - 14 * DAY) continue;
      for (const [, w, l, ks] of T.e) { const ms = [...new Set(ks.map(lmap).filter(Boolean))]; if (ms.length !== 6) continue; n++; for (const m of ms) c.set(m, (c.get(m) || 0) + 1); } }
    if (!n) continue; days.push({d: new Date(end).toISOString().slice(0, 10), tour: Object.fromEntries([...c].sort((a, b) => b[1] - a[1]).slice(0, 80).map(([m], i) => [m, i + 1]))}); }
  fs.writeFileSync('out/history.json', JSON.stringify(stampReg({days, updated: limUpdated}, FORMAT))); console.log(`history: ${days.length} days`); }
// 4) game-level results: every pairing with both teams known (for the team model and player skill). Sheets AS TYPED (V2T):
// the grade's set features keep the players' own spellings (split of the one-spelling fix, Nov 18; see V2T above)
{ const teamIx = new Map(), teams = [], players = new Map(), plist = [], M = [], featIx = new Map(), feats = [], deckIx = new Map(), decks = [];
  // each player's exact sets as features ("Garchomp@Choice Scarf", "Garchomp#Rough Skin", "Garchomp:Earthquake") for the win model;
  // Abilities added Nov 8 (scoreboard: a small, steady gain at all three date cut-offs)
  const fix = f => { if (!featIx.has(f)) { featIx.set(f, feats.length); feats.push(f); } return featIx.get(f); };
  const dix = (ns, dk) => { const f = []; dk.forEach((m, i) => { if (m.i) f.push(fix(ns[i] + '@' + m.i)); if (m.a) f.push(fix(ns[i] + '#' + m.a.replace(/\b\w/g, c => c.toUpperCase()))); for (const x of new Set(m.mv)) f.push(fix(ns[i] + ':' + x)); }); const k = f.sort((a, b) => a - b).join(','); if (!deckIx.has(k)) { deckIx.set(k, decks.length); decks.push(f); } return deckIx.get(k); };
  const tix = ns => { const k = [...ns].sort().join('|'); if (!teamIx.has(k)) { teamIx.set(k, teams.length); teams.push(k); } return teamIx.get(k); };
  const pix = k => { if (!players.has(k)) { players.set(k, plist.length); plist.push(k); } return players.get(k); };
  const MODES = readJSON('data/tour-modes.json', {});
  V2T.forEach((T, ti) => { const P = readJSON(`data/p/${T.id}.json`, []); if (!P.length) return; const by = new Map();
    const ph = MODES[T.id] || null;
    for (const p of T.e) { if (p.dk.length !== 6) continue; const ns = p.dk.map(nameOf); if (ns.some(n => !n) || new Set(ns).size !== 6) continue; /* data audit Nov 8: a sheet listed a Pokémon twice */ by.set(p.id, {t: tix(ns), pl: pix(p.id ? 'id:' + String(p.id).toLowerCase() : p.nm.toLowerCase().trim()) /* the Limitless account, not the display name (sweep, Oct 31: 517 accounts showed under 2+ names) */, d: dix(ns, p.dk)}); }
    const seenG = new Set(); /* data audit Nov 8: skip repeated pairings (same round, same two players) and self-pairings */
    for (const row of P) { const [r, a, b, win, phase = null] = row; const A = by.get(a), B = by.get(b); if (!A || !B || a === b || A.pl === B.pl) continue; const gk = r + ':' + [a, b].sort().join(':'); if (seenG.has(gk)) continue; seenG.add(gk); const res = win === a ? 1 : win === b ? 0 : .5; M.push([A.t, B.t, res, ti, A.pl, B.pl, r, A.d, B.d, roundMode(ph, r, phase)]); } });
  const prevM = readJSON('out/matches.json', null);
  // the day the regulation switches: the old one's full game file is kept, for the win model's carry-over (model.mjs, Dec 22). Kept once.
  try { const kept = archiveMatches(prevM, FORMAT); if (kept) console.log(`kept ${prevM.m.length} ${prevM.reg} games in ${kept}`); } catch (e) { console.log(`::warning::the old regulation's games could not be archived (${e.message})`); }
  fs.writeFileSync('out/matches.json', JSON.stringify(stampReg({updated: keepIso(prevM, staleMatches), events: V2T.map(T => [T.id, T.d.slice(0, 10), T.p, eventMode(MODES[T.id])]), teams, players: plist.length, feats, decks, m: M}, FORMAT)));
  console.log(`matches: ${M.length} games, ${teams.length} distinct teams, ${plist.length} players`); }
// 5) top-cut evidence for the ratings (top-cut share, conversion, win rate, rating-weighted usage, bring/lead rates
// from replays), into results.tc of out/limitless.json. Runs last so it reads today's matches.json.
{ const R0 = readJSON('out/replays.json', null), R = R0 && R0.format && R0.format !== RG.sd ? null : R0, REP = /* another regulation's replays never reach the ratings (code review, Nov 24) */ Array.isArray(R) ? R : R ? (Object.values(R).find(Array.isArray) || []) : [];
  const tc = topcut(V2, nameOf, readJSON('out/matches.json', null), REP);
  if (tc) { out.results.tc = tc; fs.writeFileSync('out/limitless.json', JSON.stringify(out)); console.log(`topcut: ${Object.keys(tc.rows).length} Pokémon from ${tc.events} events`); } }
