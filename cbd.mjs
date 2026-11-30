// In-game ranked doubles usage order from Pokémon Champions Battle Data (championsbattledata.com), replacing op.gg (Sim, Sun Nov 29).
// Their API rules (https://championsbattledata.com/api-rules/, read Nov 29, 2026; quoted in docs/legal-sources.md) allow use in
// commercial and community projects with credit ("Battle data provided by Pokémon Champions Battle Data", with a link), allow
// reasonable caching, and forbid a competing API, data dump or mirror. So: one polite read a day (politeFetch: our User-Agent and
// pacing), and we keep only the rank order of names (no raw responses, no sets), credited on every page that shows it.
// Writes out/meta_ingame.json in the shape the pages already read: {format, kind, source, period, updated, top:[{r,n,rank}], more}.
// "updated" is THEIR data date (generatedAt), not the time of our read, so the page shows how old the list really is.
// Freshness (Sim: no out-of-date information): if their data is older than MAX_AGE_DAYS, the file is removed instead of kept,
// so the page shows no in-game list rather than an old one. Any failure keeps yesterday's file (if still fresh) and exits 1,
// which update.yml turns into a skip line; it never blocks the rest of the daily data.
// Usage: node cbd.mjs   (CBD_FILE=<path to a saved /api/rankings response> reads that instead of the network, for tests)
import fs from 'node:fs';
import {politeFetch} from './http.mjs';
import {activeReg} from './formats.mjs';

export const CBD_URL = 'https://championsbattledata.com';
export const CBD_CREDIT = 'Pokémon Champions Battle Data';
export const MAX_AGE_DAYS = 7, MIN_NAMES = 50;
const OUT = process.env.CBD_OUT || 'out/meta_ingame.json';
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };

// CBD names are Showdown-style ("Rotom-Wash", "Ninetales-Alola"); cosmetic forms count as the base Pokémon on our roster.
const COSMETIC = {'Maushold-Four': 'Maushold', 'Vivillon-Fancy': 'Vivillon', 'Meowstic-F': 'Meowstic'};
export function mapName(x, roster) {
  for (const t of [x.name, x.battleName, COSMETIC[x.name], COSMETIC[x.battleName], String(x.name || '').split('-')[0]]) if (t && roster.has(t)) return t;
  return null; }

// rankings response -> our file (or an Error saying why not). now: ms clock; reg: {id, since} of the active regulation.
// Never mix regulations (CLAUDE.md, reg-guard.mjs): the file is stamped with the active regulation, and a list whose data date
// is before that regulation's first day is not used (after the Reg M-D switch, a list made from the M-C season waits for new data).
export function build(api, roster, now = Date.now(), reg = null) {
  if (!api || !Array.isArray(api.rankings)) return new Error('no rankings list in the response');
  const at = Date.parse(api.generatedAt || '');
  if (!isFinite(at)) return new Error('no data date (generatedAt) in the response');
  const ageDays = (now - at) / 864e5;
  if (ageDays > MAX_AGE_DAYS) return Object.assign(new Error(`their data is ${Math.floor(ageDays)} days old (limit ${MAX_AGE_DAYS})`), {stale: true});
  if (reg && reg.since && new Date(at).toISOString().slice(0, 10) < String(reg.since).slice(0, 10)) return Object.assign(new Error(`their data (${new Date(at).toISOString().slice(0, 10)}) is from before ${reg.id} started (${reg.since})`), {stale: true});
  const seen = new Set(), top = [], miss = [];
  for (const x of [...api.rankings].sort((a, b) => (a.position || 0) - (b.position || 0))) {
    const n = mapName(x, roster); if (!n) { miss.push(x.name); continue; } if (seen.has(n)) continue; seen.add(n);
    top.push({r: top.length + 1, n, rank: x.position || top.length + 1}); }
  if (top.length < MIN_NAMES) return new Error(`only ${top.length} names matched our roster (need ${MIN_NAMES})`);
  const season = String(api.seasonName || api.season || '');
  return {file: {...(reg && reg.id ? {reg: reg.id} : {}), format: 'doubles', kind: 'ingame', via: 'cbd', source: `${CBD_CREDIT} · in-game Ranked Doubles${season && season !== 'Current' ? ', season ' + season : ''}`,
    credit: `Battle data provided by ${CBD_CREDIT} (${CBD_URL})`, url: CBD_URL, period: season === 'Current' ? '' : season, updated: new Date(at).toISOString(),
    note: 'Usage order from in-game ranked battles, as published by Pokémon Champions Battle Data (a fan site, not official). Moves, items and natures shown come from tournament and ladder data.',
    top: top.slice(0, 60), more: top.slice(60)}, miss}; }

async function getJSON(path) { const r = await politeFetch(CBD_URL + path, {headers: {Accept: 'application/json'}}); if (!r.ok) throw new Error(`${path} answered ${r.status}`); return r.json(); }

if (import.meta.url === `file://${process.argv[1]}`) {
  const roster = new Set(readJSON('roster.json', []));
  try {
    const api = process.env.CBD_FILE ? readJSON(process.env.CBD_FILE, null) : await getJSON('/api/rankings?format=Doubles');
    /* "Current" is their name for the season being played; their index names it (newest battle-data folder, e.g. "M7") */
    if (api && api.season === 'Current' && !process.env.CBD_FILE) { try { const ix = await getJSON('/api'); if (Array.isArray(ix.battleDataFolders) && /^M\d+$/.test(ix.battleDataFolders[0] || '')) api.seasonName = ix.battleDataFolders[0]; } catch (e) { console.log(`cbd: season name not read (${e.message}); shown without it`); } }
    let reg = null; try { const r = activeReg(); reg = {id: r.id, since: r.since}; } catch (e) {}
    const res = build(api, roster, Date.now(), reg);
    if (res instanceof Error) {
      if (res.stale && fs.existsSync(OUT)) { fs.rmSync(OUT); console.log(`::warning::cbd: ${res.message}; in-game list removed so the page never shows it out of date`); }
      throw res; }
    fs.writeFileSync(OUT, JSON.stringify(res.file));
    console.log(`cbd: ${res.file.top.length + res.file.more.length} Pokémon ranked (season ${res.file.period || 'current'}, data of ${res.file.updated.slice(0, 10)})${res.miss.length ? '; not on our roster: ' + res.miss.join(', ') : ''}`);
  } catch (e) {
    /* yesterday's file stays only if it is ours and still fresh; an op.gg file or an old one is removed */
    const old = readJSON(OUT, null);
    if (old && (old.via !== 'cbd' || !(Date.now() - Date.parse(old.updated) <= MAX_AGE_DAYS * 864e5))) { fs.rmSync(OUT); console.log('cbd: old in-game file removed (not ours, or too old)'); }
    console.log(`::warning::cbd: ${e.message}`); process.exit(1); }
}
