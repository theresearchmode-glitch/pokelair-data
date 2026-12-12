// Fixture teams for Reg M-D day (reg-md-plan gap G11, Nov 24). Checks that read real tournament teams pass on nothing when a new
// regulation starts and out/ has no teams yet. withFixtures(docs) fills ONLY the team lists that are empty with the fixture teams
// (experiments/fixtures/md-teams.json: 12 real Reg M-C top-4 sheets + 2 made-up Mega Heatran teams), in each list's own shape, and
// prints one "fixture teams" line saying so. With today's data nothing is empty, so nothing changes and nothing is printed.
//   docs['meta/results'].records  [names, n, win rate, games]   (n / win rate / games are made-up, the same for every fixture team)
//   docs['meta/teams'].teams      {player, event, record, section, mons}   (player is "Fixture MC01": no real names)
//   docs['meta/events']           one Limitless-shaped event holding every fixture team, dict-encoded as out/events.json is
// A fixture team with a Pokémon the roster doesn't have (Heatran-Mega before the M-D data is in) is left out, and the line says so.
// Also: node experiments/md-fixtures.mjs --zero <out dir copy>   empties the team lists of an out/ copy (the M-D-day test).
import fs from 'node:fs'; import {fileURLToPath} from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const FIX = JSON.parse(fs.readFileSync(ROOT + 'experiments/fixtures/md-teams.json', 'utf8'));
const roster = () => { const s = fs.readFileSync(ROOT + 'app/src/data/data.js', 'utf8'); return new Set(JSON.parse(s.match(/const ROSTER=(\[[\s\S]*?\]);\n/)[1]).map(p => p.n)); };
const pick = () => { const have = roster(), use = FIX.teams.filter(t => t.mons.every(m => have.has(m.n))), skipped = FIX.teams.filter(t => !use.includes(t));
  return {use, note: skipped.length ? `; ${skipped.length} skipped (not in this roster: ${[...new Set(skipped.flatMap(t => t.mons.map(m => m.n).filter(n => !have.has(n))))].join(', ')})` : ''}; };
const say = (n, what, note) => console.log(`fixture teams: ${n} used (out/ has no real teams: ${what} empty), from experiments/fixtures/md-teams.json${note}`);
/* official.json (RK9 sheets, read directly by legality-check and threat-check): one fixture event when it has none */
export function withFixturesOfficial(O) { if (!O || (O.events || []).length) return O; const {use, note} = pick();
  O.events = [{name: 'Fixture teams (Reg M-D practice)', date: new Date(Date.now() - 864e5).toISOString().slice(0, 10), players: 64, teams: use.map((t, i) => ({player: 'Fixture ' + t.id, st: i + 1, mons: t.mons}))}];
  say(use.length, 'official.events', note); return O; }
/* matches.json decks (suggest-gaps reads real sheets from them) as 'Name@item', 'Name#Ability', 'Name:move' lists */
export function fixtureDecks() { const {use, note} = pick(); say(use.length, 'matches.decks', note);
  return use.map(t => t.mons.flatMap(m => [`${m.n}@${m.i}`, `${m.n}#${m.a}`, ...m.mv.map(x => `${m.n}:${x}`)])); }
/* a YOUNG regulation (Dec 3): its first 28 days with some real events but fewer than YOUNG_EVENTS (the first M-D event, 101 teams, failed
   every full-season check and held live back). regYoung() says so; withFixtures(docs, {young: true}) then ADDS the fixture event to the real
   ones (it never replaces real data), so checks calibrated on real winners (median readiness 75+, 10+ events) still have them */
export const YOUNG_EVENTS = 10;
/* Dec 11: young also while the PAGE still calls the results thin. 05-data-clean.js cleanResults keeps tournament results only from 100 proven
   teams AND 100 cores; under that the page drops them (no cores, no proven-team gauntlet, no evidence-backed suggestions). The 10th Reg M-D
   event (Dec 11 data: 10 events, 98 proven, 31 cores) ended young mode while the page still dropped its results, and every full-season check
   failed on lists the page doesn't have yet. Same numbers as the page, so the tests and the page agree on when the season is "full". */
export const resultsThin = r => !r || !Array.isArray(r.proven) || r.proven.length < 100 || !Array.isArray(r.cores) || r.cores.length < 100;
export function regYoung(outDir = ROOT + 'out/') { const d = outDir.replace(/\/?$/, '/'), rd = f => { try { return JSON.parse(fs.readFileSync(d + f, 'utf8')); } catch (e) { return null; } };
  const R = rd('reg.json'), E = rd('events.json'), no = why => ({on: false, reg: R && R.id, why});
  if (!R || !R.id || !R.since || !R.switched || R.switched.to !== R.id) return no('no regulation switch');
  const at = Date.parse(String(R.checked || '').slice(0, 10) + 'T12:00:00Z'), day = Math.floor((at - Date.parse(R.since + 'T00:00:00Z')) / 864e5) + 1;
  const ev = E && Array.isArray(E.events) && (!E.reg || E.reg === R.id) ? E.events.length : null, L = rd('limitless.json'), res = L && L.results, thin = resultsThin(res);
  const nP = res && Array.isArray(res.proven) ? res.proven.length : 0, nC = res && Array.isArray(res.cores) ? res.cores.length : 0;
  if (!(day >= 1 && day <= 28) || ev == null || ev < 1 || (ev >= YOUNG_EVENTS && !thin)) return no(`day ${day}, ${ev} events, ${nP} proven teams, ${nC} cores`);
  return {on: true, reg: R.id, day, events: ev, thin, why: `day ${day} of Reg ${R.id}, ${ev} event${ev === 1 ? '' : 's'} (young: ${ev < YOUNG_EVENTS ? `fewer than ${YOUNG_EVENTS} events` : `the page still calls its results thin: ${nP} proven teams, ${nC} cores, 100 of each needed`})`}; }
/* Dec 11: the Showdown ladder list (meta_ladder.json) comes from Smogon's MONTHLY stats, so a new regulation has none until its first month
   is published (Reg M-D, from Dec 2: early January), whatever its event count. ladderWait() is on while out/ holds the new regulation's empty
   ladder file and the regulation is at most 45 days old; past that an empty ladder is a real gap again and the full checks fail. */
export function ladderWait(outDir = ROOT + 'out/') { const d = outDir.replace(/\/?$/, '/'), rd = f => { try { return JSON.parse(fs.readFileSync(d + f, 'utf8')); } catch (e) { return null; } };
  const R = rd('reg.json'), Lad = rd('meta_ladder.json'); if (!R || !R.id || !R.since || !Lad) return {on: false, why: 'no regulation or ladder file'};
  const day = Math.floor((Date.parse(String(R.checked || '').slice(0, 10) + 'T12:00:00Z') - Date.parse(R.since + 'T00:00:00Z')) / 864e5) + 1;
  const empty = Lad.reg === R.id && !(Lad.top || []).length && !(Lad.more || []).length;
  return empty && day >= 1 && day <= 45 ? {on: true, day, why: `day ${day} of Reg ${R.id}: no Showdown ladder stats yet (Smogon publishes monthly; 45 days allowed)`} : {on: false, day, why: `day ${day}, ladder ${empty ? 'empty' : 'has rows'}`}; }
export function withFixtures(docs, opts = {}) {
  const R = docs['meta/results'], T = docs['meta/teams'], E = docs['meta/events'], empty = [];
  if (opts.young && E && (E.events || []).length) { const {use, note} = pick(), dict = E.dict = E.dict || [], ix = s => { let i = dict.indexOf(s); if (i < 0) { dict.push(s); i = dict.length - 1; } return i; };
    E.events.push({id: 'fixture-md', name: 'Fixture teams (Reg M-D practice)', date: opts.date || new Date(Date.now() - 864e5).toISOString().slice(0, 10), players: 64, src: 'limitless', field: [],
      top: use.map((t, i) => ['Fixture ' + t.id, Math.min(i + 1, 16), '0-0', t.mons.map(m => [ix(m.n), ix(m.i), ix(m.a), ix(m.nt), m.mv.map(ix)])])});
    console.log(`fixture teams: ${use.length} added beside ${E.events.length - 1} real event${E.events.length === 2 ? '' : 's'} (young regulation), from experiments/fixtures/md-teams.json${note}`); }
  if (R && !(R.records || []).length) empty.push('results.records'); if (T && !(T.teams || []).length) empty.push('teams.teams'); if (E && !(E.events || []).length) empty.push('events.events');
  if (!empty.length) return docs;
  const {use, note} = pick();
  const date = opts.date || new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (R && !(R.records || []).length) R.records = use.map(t => [t.mons.map(m => m.n), 20, 0.5, 40]);
  if (T && !(T.teams || []).length) T.teams = use.map((t, i) => ({player: 'Fixture ' + t.id, event: 'Fixture teams (Reg M-D practice)', record: '#' + (i + 1), section: 'Online tournaments', mons: t.mons.map(m => m.n)}));
  if (E && !(E.events || []).length) { const dict = [], ix = s => { let i = dict.indexOf(s); if (i < 0) { dict.push(s); i = dict.length - 1; } return i; };
    E.dict = dict; E.events = [{id: 'fixture-md', name: 'Fixture teams (Reg M-D practice)', date, players: 64, src: 'limitless', field: [],
      top: use.map((t, i) => ['Fixture ' + t.id, Math.min(i + 1, 16), '0-0', t.mons.map(m => [ix(m.n), ix(m.i), ix(m.a), ix(m.nt), m.mv.map(ix)])])}]; }
  say(use.length, empty.join(', '), note);
  return docs; }
if (process.argv[2] === '--zero') { const d = process.argv[3].replace(/\/?$/, '/'), rd = f => JSON.parse(fs.readFileSync(d + f, 'utf8')), wr = (f, v) => fs.writeFileSync(d + f, JSON.stringify(v));
  const L = rd('limitless.json'); L.results.records = []; L.results.proven = []; wr('limitless.json', L);
  const E = rd('events.json'); E.events = []; wr('events.json', E); const T = rd('teams.json'); T.teams = []; wr('teams.json', T);
  const M = rd('matches.json'); M.decks = []; M.m = []; wr('matches.json', M); const O = rd('official.json'); O.events = []; wr('official.json', O);
  console.log('emptied: limitless results.records + proven, events.events, teams.teams, matches.decks + m, official.events in ' + d); }
/* A regulation's first days with no results (Reg M-D, Dec 2, 2026): out/reg.json says the data switched regulation, the switch was
   at most 28 days before the data's own date (reg.checked; the page's V2.regDay counts the same 28 days) and out/events.json holds no
   event of that regulation. Then the usage lists, ladder and in-game lists, the model and the ratings are empty BY DESIGN (Sim, Nov 25:
   "Not rated yet"; the Strength Score is graded against the built-in Reg M-C teams), and the data checks test that day-one behaviour
   instead of full lists. Read from the files, never from the page, so a broken page can't turn the day-one checks on.
   Returns {on, reg, day, why}. node experiments/md-fixtures.mjs --day-one [out dir] prints it. */
export function regDayOne(outDir = ROOT + 'out/') { const d = outDir.replace(/\/?$/, '/'), rd = f => { try { return JSON.parse(fs.readFileSync(d + f, 'utf8')); } catch (e) { return null; } };
  const R = rd('reg.json'), E = rd('events.json'), no = why => ({on: false, reg: R && R.id, day: null, why});
  if (!R || !R.id || !R.since) return no('no regulation line'); if (!R.switched || R.switched.to !== R.id) return no(`no switch to ${R.id} in reg.json`);
  const at = Date.parse(String(R.checked || '').slice(0, 10) + 'T12:00:00Z'), day = Math.floor((at - Date.parse(R.since + 'T00:00:00Z')) / 864e5) + 1;
  if (!(day >= 1 && day <= 28)) return no(`day ${day} of Reg ${R.id} (past the first 28)`);
  const ev = E && Array.isArray(E.events) && (!E.reg || E.reg === R.id) ? E.events.length : null;
  if (ev !== 0) return no(`Reg ${R.id} day ${day} already has ${ev == null ? 'an unreadable events list' : ev + ' events'}`);
  return {on: true, reg: R.id, day, why: `day ${day} of Reg ${R.id}, no events yet`}; }
if (process.argv[2] === '--day-one') console.log(JSON.stringify(regDayOne(process.argv[3] ? path_(process.argv[3]) : undefined)));
function path_(p) { return p.startsWith('/') ? p : process.cwd() + '/' + p; }
