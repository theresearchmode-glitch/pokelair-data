// Showdown replays (step 4b): public Champions VGC Reg M-C replays from replay.pokemonshowdown.com.
// For each game: both teams from team preview, the four each side brought, the two leads, Megas used, ladder ratings and
// the winner. Limitless records only who won; replays also show what was brought and led, which nothing else gives us.
// Writes out/replays.json (newest 20,000 games kept). Polite: one request at a time with a pause, capped per run.
// If the replay server is down the step just stops and the existing file stays (the workflow treats it as optional).
import fs from 'node:fs';
import {politeFetch} from './http.mjs';
import {activeReg} from './formats.mjs';
import {stampReg} from './reg-stamp.mjs';
// the active regulation's Showdown format (formats.mjs); Reg M-C is gen9championsvgc2026regmc
// REPLAY_FMT=bo3 collects Showdown's best-of-3 Champions format instead (forced open team sheets; each game is still ONE
// game, Sim Nov 8: single games first) into out/replays_bo3.json, with each side's full sets from the team sheet.
const BO3 = process.env.REPLAY_FMT === 'bo3';
export const FMT = activeReg().sd + (BO3 ? 'bo3' : '');
const FILE = process.env.REPLAY_FILE || (BO3 ? 'out/replays_bo3.json' : 'out/replays.json');
const BASE = 'https://replay.pokemonshowdown.com', KEEP = +(process.env.REPLAY_KEEP || 20000), MAX_NEW = +(process.env.MAX_REPLAYS || 600), PAUSE = 350;
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
const ROSTER = new Set(readJSON('roster.json', []));
// Mega Stone -> Mega form lookup (read from 19-showdown-paste.js so there is one source of truth; M20, audit M-9)
const normKey = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const STONE_TO_MEGA = (() => {
  const m = new Map();
  try {
    const src = fs.readFileSync(new URL('./app/src/app/19-showdown-paste.js', import.meta.url), 'utf8');
    const obj = JSON.parse((src.match(/const MEGA_STONE = (\{[^;]+\});/) || [])[1] || '{}');
    for (const [mega, stone] of Object.entries(obj)) { const k = normKey(stone); if (!m.has(k)) m.set(k, []); m.get(k).push(mega); }
  } catch (e) {}
  return m;
})();
function megaFromItem(monName, rawName, item) {
  const cands = STONE_TO_MEGA.get(normKey(item)); if (!cands) return null;
  if (cands.length === 1) {
    const m = cands[0], base = m.replace(/-Mega.*$/, '');
    if (monName === base || (m === 'Floette-Mega' && monName === 'Floette-Eternal')) return m;
    return null;
  }
  if (/Meowstic-F/i.test(String(rawName || monName))) return cands.find(c => c.includes('-F-')) || null;
  if (monName === 'Meowstic' || /Meowstic-M/i.test(String(rawName || ''))) return cands.find(c => c.includes('-M-')) || null;
  return null;
}
// Showdown species -> roster name (the roster mostly uses Showdown's own spelling)
export function mapMon(n) { if (!n) return null; n = String(n).replace(/'/g, '’').trim(); if (ROSTER.has(n)) return n;
  for (const c of [n.replace(/-\*$/, ''), n.replace(/-(F|M)$/, ''), n.split('-')[0]]) if (ROSTER.has(c)) return c; return null; }
// "p1a: Nick" -> "p1";  "Incineroar, L50, M" -> "Incineroar"
const side = s => String(s).slice(0, 2), species = d => String(d).split(',')[0].trim();
// Parse one replay log (Showdown battle protocol). Returns null for logs we can't use (not 4-of-6 doubles, unknown Pokémon, no winner).
export function parseLog(log) {
  const L = String(log).split('\n'), names = {}, rating = {}, team = {p1: [], p2: []}, brought = {p1: [], p2: []}, leads = {p1: [], p2: []}, mega = {p1: null, p2: null};
  let started = false, winner = null, doubles = false, preview = 0; const sets = {p1: null, p2: null}, rawSets = {p1: null, p2: null};
  // what happened in the game (Focus plan, Sim Nov 10): the turn each side's Tailwind / Trick Room first went up, Fake Outs used,
  // Speed drops and paralysis each side inflicted, and how many turns the game lasted, so speed control can be measured inside games
  let turn = 0, lastMoveSide = -1; const F = {tw: [null, null], tr: [null, null], fo: [0, 0], sp: [0, 0], pa: [0, 0]}, ix = s => s === 'p1' ? 0 : s === 'p2' ? 1 : -1;
  const bring = (sd, sp) => { const n = mapMon(sp); if (!n || !brought[sd]) return; const base = n.replace(/-Mega.*$/, '');
    if (!brought[sd].some(x => x.replace(/-Mega.*$/, '') === base)) { brought[sd].push(n); if (!started && leads[sd].length < 2) leads[sd].push(n); } };
  for (const line of L) { const p = line.split('|'); const t = p[1];
    if (t === 'gametype') doubles = p[2] === 'doubles';
    else if (t === 'player' && p[2] && p[3]) { names[p[2]] = p[3]; if (p[5] && /^\d+$/.test(p[5])) rating[p[2]] = +p[5]; }
    else if (t === 'poke' && team[p[2]]) team[p[2]].push(species(p[3]));
    // open team sheet (packed team): NICK|SPECIES|ITEM|ABILITY|MOVES|NATURE|… per Pokémon, Pokémon separated by ]
    else if (t === 'showteam' && sets[p[2]] !== undefined) {
      const parsed = p.slice(3).join('|').split(']').map(x => { const f = x.split('|'); const raw = f[1] || f[0]; return {raw, entry: {n: mapMon(raw), i: f[2] || '', a: f[3] || '', mv: (f[4] || '').split(',').filter(Boolean), nt: f[5] || ''}}; });
      rawSets[p[2]] = parsed; sets[p[2]] = parsed.map(x => x.entry);
    }
    else if (t === 'teampreview') preview = +p[2] || 4;
    else if (t === 'switch' || t === 'drag') { lastMoveSide = -1; bring(side(p[2]), species(p[3])); }
    else if (t === 'detailschange' && /-Mega/.test(p[3] || '')) { const sd = side(p[2]), n = mapMon(species(p[3])); if (n) mega[sd] = n; }
    else if (t === 'turn') { started = true; turn = +p[2] || turn + 1; lastMoveSide = -1; }
    else if (t === 'upkeep') { lastMoveSide = -1; }
    else if (t === 'move') { const i = ix(side(p[2])); lastMoveSide = i; if (p[3] === 'Fake Out' && i >= 0) F.fo[i]++; }
    else if (t === '-sidestart' && /Tailwind/.test(p[3] || '')) { const i = ix(side(p[2])); if (i >= 0 && F.tw[i] == null) F.tw[i] = turn; }
    else if (t === '-fieldstart' && /Trick Room/.test(p[2] || '')) { const i = ix(side(String(p[3] || '').replace('[of] ', ''))); if (i >= 0 && F.tr[i] == null) F.tr[i] = turn; }
    else if (t === '-unboost' && p[3] === 'spe') {
      const i = ix(side(p[2]));
      if (i >= 0) {
        const tags = p.slice(5), ofTag = tags.find(x => x.startsWith('[of] ')), fromTag = tags.find(x => x.startsWith('[from] '));
        const byOpp = ofTag ? ix(side(ofTag.slice(5))) === 1 - i : fromTag ? /Sticky Web/i.test(fromTag) : lastMoveSide === 1 - i;
        if (byOpp) F.sp[1 - i]++;
      }
    }
    else if (t === '-status' && p[3] === 'par') { const i = ix(side(p[2])); if (i >= 0) F.pa[1 - i]++; }
    else if (t === 'win') winner = p[2]; }
  if (!doubles || preview !== 4 || !winner) return null;
  const out = {};
  for (const sd of ['p1', 'p2']) { let six = team[sd].map(mapMon); if (six.length !== 6 || six.some(x => !x)) return null;
    // Upgrade Mega Stone holders: from |showteam| items when available (open-sheet replays), plus any Pokémon that Mega Evolved via detailschange
    const up = new Map();
    if (rawSets[sd]) for (const {raw, entry} of rawSets[sd]) { if (!entry.n || !entry.i) continue; const m = megaFromItem(entry.n, raw, entry.i); if (m && entry.n !== m) up.set(entry.n, m); }
    if (mega[sd]) {
      const base = mega[sd] === 'Floette-Mega' ? 'Floette-Eternal' : /^Meowstic-[MF]-Mega$/.test(mega[sd]) ? 'Meowstic' : mega[sd].replace(/-Mega.*$/, '');
      up.set(base, mega[sd]);
    }
    if (up.size) { six = six.map(x => up.get(x) || x); brought[sd] = brought[sd].map(x => up.get(x) || x); leads[sd] = leads[sd].map(x => up.get(x) || x); }
    out[sd] = {team: six.sort(), brought: brought[sd], leads: leads[sd], mega: mega[sd], rating: rating[sd] || null}; }
  const w = winner === names.p1 ? 0 : winner === names.p2 ? 1 : null; if (w == null) return null;
  const o = {p: [out.p1.team, out.p2.team], b: [out.p1.brought, out.p2.brought], l: [out.p1.leads, out.p2.leads], m: [out.p1.mega, out.p2.mega], r: [out.p1.rating, out.p2.rating], w}; if (sets.p1 && sets.p2) o.s = [sets.p1, sets.p2]; o.f = {n: turn, ...F}; return o; }
async function get(url) { const c = new AbortController(), to = setTimeout(() => c.abort(), 30000);
  try { const r = await politeFetch(url, {signal: c.signal}); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(to); } }
const sleep = ms => new Promise(r => setTimeout(r, ms));
// the replay server is sometimes slow or briefly down: try a list page up to 5 times, waiting longer each time
async function getRetry(url) { for (let k = 0; ; k++) { try { return await get(url); } catch (e) { if (k >= 4) throw e; await sleep(5000 * (k + 1)); } } }
// BACKFILL=1 walks all the way back through the search pages, skipping games we already have (a one-off catch-up
// run; list pages are cheap, only new games are downloaded). The daily run stops when it reaches games it already has.
const BACKFILL = process.env.BACKFILL === '1', MAX_PAGES = BACKFILL ? 100000 : 60;
function save(prev, fresh) {
  const byId = new Map(); for (const g of [...fresh, ...prev.games]) if (!byId.has(g.id)) byId.set(g.id, g);
  const games = [...byId.values()].sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, KEEP);
  fs.writeFileSync(FILE, JSON.stringify(stampReg({updated: new Date().toISOString(), format: FMT, source: 'Showdown replays (replay.pokemonshowdown.com)', games})));
  return games.length; }
async function main() {
  const prev = readJSON(FILE, {games: []});
  // a different regulation's games are never kept alongside this one's: after a switch the file starts over
  if (prev.format && prev.format !== FMT) { console.log(`replays: regulation changed (${prev.format} → ${FMT}); starting a new file`); prev.games = []; }
  const seen = new Set(prev.games.map(g => g.id)), fresh = [];
  let before = '', pages = 0, skipped = 0;
  // newest first; stop at replays we already have, or the per-run cap
  outer: while (fresh.length < MAX_NEW && pages < MAX_PAGES) {
    let list; try { list = await getRetry(`${BASE}/search.json?format=${FMT}${before ? '&before=' + before : ''}`); } catch (e) { console.log('replays: list page failed (' + e.message + '), saving what we have'); break; } pages++;
    if (!Array.isArray(list) || !list.length) break;
    for (const s of list) { if (!/^[a-z0-9-]{1,100}$/i.test(String(s && s.id || ''))) { skipped++; continue; } /* the id becomes a URL part (Kip job 36 A #8) */ if (seen.has(s.id)) { if (pages > 1 && !BACKFILL) break outer; continue; }
      await sleep(PAUSE); let j; try { j = await get(`${BASE}/${s.id}.json`); } catch (e) { skipped++; continue; }
      const g = parseLog(j.log); if (!g) { skipped++; continue; }
      seen.add(s.id); fresh.push({id: s.id, t: j.uploadtime || s.uploadtime || null, ...g}); if (fresh.length >= MAX_NEW) break;
      if (fresh.length % 250 === 0) { save(prev, fresh); console.log(`replays: ${fresh.length} so far`); } }
    before = list[list.length - 1].uploadtime; if (list.length < 51) break; await sleep(PAUSE); }
  const kept = save(prev, fresh);
  console.log(`replays: ${fresh.length} new, ${skipped} skipped (not usable), ${kept} kept`); }
if (process.argv[1] && process.argv[1].endsWith('replays.mjs')) main().catch(e => { console.log('replays: stopped (' + e.message + '); kept the existing file'); process.exit(0); });
