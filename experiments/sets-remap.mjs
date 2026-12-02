// SETS (the official in-game set data built into data.js, pulled Oct 22) stores teammates as ROSTER indexes and moves as MOVES
// indexes (02-set-data.js gameRow / sdRow read them as ROSTER[i] and MV[i]). gen-roster.mjs puts a new Pokémon in Dex order and numbers
// MOVES by first use, so adding to the roster moves both. Dec 2: the Reg M-D roster (29 entries, then Porygon-Z and Mega Latias/Latios)
// went in from index 97 and Lock-On from move 411 while SETS was copied as it was, so every teammate list from index 97 on named the
// wrong Pokémon (Charizard-Mega-Y's in-game teammates read Flamigo, Latios, Tatsugiri-Droopy, ...), which also moved the planner's
// pair synergy (behaviour B-build SUGG-01/03/06/08/09/19, AUTO-12, COV-01/03, SETS-07; A-team X-04).
// remapSets(SETS, old, now) re-points every index by name; a name the new lists don't have is dropped (with its share).
//   node experiments/sets-remap.mjs --from <git rev>   rewrites app/src/data/data.js's SETS from the ROSTER/MOVES at <rev> (the lists
//   SETS was last right for) to today's; --check only says whether anything would change. gen-roster.mjs calls remapSets itself.
import fs from 'node:fs'; import {execSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = fileURLToPath(new URL('..', import.meta.url)), DATA = ROOT + 'app/src/data/data.js';
export function remapSets(SETS, old, now) {
  const map = (oldList, newList) => { const at = new Map(newList.map((n, i) => [n, i])); return i => { const n = oldList[i]; return n != null && at.has(n) ? at.get(n) : -1; }; };
  const R = map(old.roster, now.roster), M = map(old.moves, now.moves), out = JSON.parse(JSON.stringify(SETS)), lost = new Set();
  const list = (a, f, what) => a.map(i => { const j = f(i); if (j < 0) lost.add(what + ' ' + i); return j; }).filter(j => j >= 0);
  const pairs = (a, f, what) => { const o = []; for (let i = 0; i + 1 < a.length; i += 2) { const j = f(a[i]); if (j < 0) { lost.add(what + ' ' + a[i]); continue; } o.push(j, a[i + 1]); } return o; };
  for (const k of ['D', 'S']) for (const r of Object.values(out[k] || {})) { r[0] = pairs(r[0], M, 'move'); r[4] = list(r[4], R, 'teammate'); }
  for (const k of ['MD', 'MS']) for (const r of Object.values(out[k] || {})) { r[0] = pairs(r[0], M, 'move'); r[2] = list(r[2], R, 'teammate'); }
  return {SETS: out, lost: [...lost]}; }
const val = (src, k) => { const m = src.match(new RegExp(`^const ${k}=([\\s\\S]*?);\\n`, 'm')); return JSON.parse(m[1]); };
export const listsOf = src => ({roster: val(src, 'ROSTER').map(p => p.n), moves: val(src, 'MOVES').map(m => m[0])});
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--from'), rev = i > 0 ? process.argv[i + 1] : null; if (!rev) { console.error('usage: node experiments/sets-remap.mjs --from <git rev> [--check]'); process.exit(2); }
  const src = fs.readFileSync(DATA, 'utf8'), oldSrc = execSync(`git show ${rev}:app/src/data/data.js`, {cwd: ROOT, maxBuffer: 1e9}).toString();
  if (JSON.stringify(val(oldSrc, 'SETS')) !== JSON.stringify(val(src, 'SETS'))) { console.error(`SETS differs from ${rev}'s: remap from the revision whose ROSTER/MOVES this SETS was built on`); process.exit(2); }
  const {SETS, lost} = remapSets(val(src, 'SETS'), listsOf(oldSrc), listsOf(src)), changed = JSON.stringify(SETS) !== JSON.stringify(val(src, 'SETS'));
  console.log(`sets-remap: ${changed ? 'indexes moved' : 'nothing to change'} (ROSTER ${listsOf(oldSrc).roster.length} -> ${listsOf(src).roster.length}, MOVES ${listsOf(oldSrc).moves.length} -> ${listsOf(src).moves.length}); dropped: ${lost.length ? lost.join(', ') : 'none'}`);
  if (changed && !process.argv.includes('--check')) { fs.writeFileSync(DATA, src.replace(/^const SETS=[\s\S]*?;\n/m, () => `const SETS=${JSON.stringify(SETS)};\n`)); console.log('sets-remap: wrote ' + DATA); }
  process.exit(changed && process.argv.includes('--check') ? 1 : 0); }
