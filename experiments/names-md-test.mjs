// Reg M-D day one checks for names.mjs (Dec 1, Sim's maintenance rule: "if new names break formatting, design or code").
// Runs names.mjs in a scratch folder set up as the M-D day would be: out/reg.json says M-D, the roster has the new Pokémon and Megas,
// and data/regmd-items.txt is missing (regulation.json points to it, nobody has written it). Checks:
//   1. "Tatsugiri [Stretchy Form]" / "[Droopy Form]" map to Tatsugiri-Stretchy / -Droopy, and with Tatsugirinite to their Mega
//   2. the M-C item list fallback keeps a known Mega Stone and a stone for a roster Mega, logs each once, and still blanks junk
//   3. nothing that mapped before changes (a list of today's mappings)
// Fails on main before the fix (Tatsugiri forms fell back to plain Tatsugiri; Heatranite and Tatsugirinite became '').
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'np-names-md-'));
for (const f of ['names.mjs', 'formats.mjs', 'regulation.json']) fs.copyFileSync(path.join(ROOT, f), path.join(T, f));
fs.mkdirSync(path.join(T, 'data')); fs.copyFileSync(path.join(ROOT, 'data/regmc-items.txt'), path.join(T, 'data/regmc-items.txt'));
fs.mkdirSync(path.join(T, 'app/shared'), {recursive: true}); fs.copyFileSync(path.join(ROOT, 'app/shared/mega-stones.json'), path.join(T, 'app/shared/mega-stones.json'));
fs.mkdirSync(path.join(T, 'out'));
fs.writeFileSync(path.join(T, 'out/reg.json'), JSON.stringify({id: 'M-D', name: 'Regulation M-D', since: '2026-12-02', switched: '2026-12-02T02:00:00Z'}));
const roster = JSON.parse(fs.readFileSync(path.join(ROOT, 'roster.json'), 'utf8'));
const NEW = ['Heatran', 'Heatran-Mega', 'Dondozo', 'Tatsugiri', 'Tatsugiri-Droopy', 'Tatsugiri-Stretchy', 'Tatsugiri-Curly-Mega', 'Tatsugiri-Droopy-Mega', 'Tatsugiri-Stretchy-Mega'];
fs.writeFileSync(path.join(T, 'roster.json'), JSON.stringify([...new Set([...roster, ...NEW])]));
const probe = `import * as N from './names.mjs';
const map = [['Tatsugiri [Stretchy Form]'], ['Tatsugiri [Droopy Form]'], ['Tatsugiri [Curly Form]'], ['Tatsugiri'], ['Tatsugiri-Stretchy'],
  ['Tatsugiri [Stretchy Form]', 'Tatsugirinite'], ['Tatsugiri [Droopy Form]', 'Tatsugirinite'], ['Tatsugiri', 'Tatsugirinite'], ['Tatsugiri [Curly Form]', 'Tatsugirinite'],
  ['Heatran', 'Heatranite'], ['Heatran', 'Leftovers'], ['Charizard', 'Charizardite Y'], ['Arcanine [Hisuian Form]'], ['Tauros [Paldean Form (Aqua Breed)]'],
  ['Meowstic [Female]', 'Meowsticite'], ['Lycanroc [Dusk Form]'], ['Rotom [Wash Rotom]'], ['Floette [Eternal Flower]'], ['Garchomp', 'Eviolite']];
const out = {map: map.map(([s, i]) => [s, i || '', N.mapMon(s, i)]), items: ['Heatranite', 'Tatsugirinite', 'Charizardite Y', 'Leftovers', 'Sitrus Berry', 'Held Item:', 'Bananaite', 'Zzzzite', 'Made Up Thing', 'Eviolite'].map(x => [x, N.validItem(x)]), bad: N.bad.items, kept: [...(N.keptStones || [])]};
console.log('JSON' + JSON.stringify(out));`;
fs.writeFileSync(path.join(T, 'probe.mjs'), probe);
const r = spawnSync(process.execPath, ['probe.mjs'], {cwd: T, encoding: 'utf8'});
if (process.env.NAMES_DUMP) console.log(r.stdout);
let fails = 0; const ok = (c, m) => { console.log(`  ${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const line = (r.stdout || '').split('\n').find(l => l.startsWith('JSON'));
ok(r.status === 0 && line, `names.mjs loads on an M-D day with no M-D item list (exit ${r.status}${r.stderr ? ': ' + r.stderr.trim().split('\n').pop() : ''})`);
if (line) {
  const o = JSON.parse(line.slice(4)), M = Object.fromEntries(o.map.map(([s, i, n]) => [s + '|' + i, n])), I = Object.fromEntries(o.items);
  ok(M['Tatsugiri [Stretchy Form]|'] === 'Tatsugiri-Stretchy' && M['Tatsugiri [Droopy Form]|'] === 'Tatsugiri-Droopy', `1a official-sheet Tatsugiri forms map to their forms (${M['Tatsugiri [Stretchy Form]|']}, ${M['Tatsugiri [Droopy Form]|']})`);
  ok(M['Tatsugiri [Curly Form]|'] === 'Tatsugiri' && M['Tatsugiri|'] === 'Tatsugiri' && M['Tatsugiri-Stretchy|'] === 'Tatsugiri-Stretchy', '1b Curly (the base form) stays Tatsugiri; Showdown ids unchanged');
  ok(M['Tatsugiri [Stretchy Form]|Tatsugirinite'] === 'Tatsugiri-Stretchy-Mega' && M['Tatsugiri [Droopy Form]|Tatsugirinite'] === 'Tatsugiri-Droopy-Mega', '1c with Tatsugirinite each form maps to its own Mega');
  ok(M['Tatsugiri|Tatsugirinite'] === 'Tatsugiri-Curly-Mega' && M['Tatsugiri [Curly Form]|Tatsugirinite'] === 'Tatsugiri-Curly-Mega', `1d plain Tatsugiri + Tatsugirinite is the Curly Mega (${M['Tatsugiri|Tatsugirinite']})`);
  const before = {'Heatran|Heatranite': 'Heatran-Mega', 'Heatran|Leftovers': 'Heatran', 'Charizard|Charizardite Y': 'Charizard-Mega-Y', 'Arcanine [Hisuian Form]|': 'Arcanine-Hisui', 'Tauros [Paldean Form (Aqua Breed)]|': 'Tauros-Paldea-Aqua', 'Meowstic [Female]|Meowsticite': 'Meowstic-F-Mega', 'Lycanroc [Dusk Form]|': 'Lycanroc-Dusk', 'Rotom [Wash Rotom]|': 'Rotom-Wash', 'Floette [Eternal Flower]|': 'Floette-Eternal', 'Garchomp|Eviolite': 'Garchomp'};
  const diff = Object.entries(before).filter(([k, v]) => M[k] !== v); /* each value is what names.mjs gave before this change (checked Dec 1) */
  ok(!diff.length, `3 existing mappings unchanged${diff.length ? ': ' + diff.map(([k, v]) => `${k} -> ${M[k]} (was ${v})`).join(', ') : ''}`);
  ok(I['Heatranite'] === 'Heatranite' && I['Tatsugirinite'] === 'Tatsugirinite', `2a new Mega Stones kept on the M-C fallback list (Heatranite "${I['Heatranite']}", Tatsugirinite "${I['Tatsugirinite']}")`);
  ok(I['Charizardite Y'] === 'Charizardite Y' && I['Leftovers'] === 'Leftovers' && I['Sitrus Berry'] === 'Sitrus Berry', '2b M-C items still kept');
  ok(I['Held Item:'] === '' && I['Bananaite'] === '' && I['Zzzzite'] === '' && I['Made Up Thing'] === '', `2c junk still blanked (Bananaite "${I['Bananaite']}", Zzzzite "${I['Zzzzite']}")`);
  ok(/falling back to data\/regmc-items\.txt/.test(r.stdout) && (r.stdout.match(/kept Mega Stone "Heatranite"/g) || []).length === 1, '2d the fallback and each kept stone are logged (once)');
}
fs.rmSync(T, {recursive: true, force: true});
console.log(fails ? `names-md-test: ${fails} FAILED` : 'names-md-test: ALL PASSED');
process.exit(fails ? 1 : 0);
