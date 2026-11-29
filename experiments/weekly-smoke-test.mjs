// Node-only smoke test for weekly.mjs (Kip Job 129, no network).
// Runs weekly.mjs in an isolated temp folder against fake inputs:
//   1. Writes out/weekly.json, stamps the active regulation (out/reg.json), counts teams in both weeks
//   2. Keeps the existing out/weekly.json untouched when input has 0 qualifying sheets
// Usage: node experiments/weekly-smoke-test.mjs   (set SCRIPT_OVERRIDE=/path/to/weekly.mjs for mutation check)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'np-weekly-smoke-'));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

try {
  const scriptSrc = process.env.SCRIPT_OVERRIDE || path.join(ROOT, 'weekly.mjs');
  fs.copyFileSync(scriptSrc, path.join(TMP, 'weekly.mjs'));
  for (const f of ['formats.mjs', 'reg-stamp.mjs', 'names.mjs', 'roster.json']) {
    fs.copyFileSync(path.join(ROOT, f), path.join(TMP, f));
  }
  // main's formats.mjs (regulation profile, Nov 24) reads regulation.json beside it: copy it when the tree has one
  if (fs.existsSync(path.join(ROOT, 'regulation.json'))) fs.copyFileSync(path.join(ROOT, 'regulation.json'), path.join(TMP, 'regulation.json'));
  fs.mkdirSync(path.join(TMP, 'app/src/data'), {recursive: true});
  fs.copyFileSync(path.join(ROOT, 'app/src/data/data.js'), path.join(TMP, 'app/src/data/data.js'));
  fs.mkdirSync(path.join(TMP, 'out'), {recursive: true});
  fs.mkdirSync(path.join(TMP, 'data/t'), {recursive: true});
  fs.mkdirSync(path.join(TMP, 'data/t2'), {recursive: true});

  fs.writeFileSync(path.join(TMP, 'out/reg.json'), JSON.stringify({
    id: 'M-D', name: 'Reg M-D', since: '2026-12-02', site: 'M-D', checked: '2026-12-16'
  }));
  fs.writeFileSync(path.join(TMP, 'out/official.json'), JSON.stringify({events: []}));

  const six = [
    {n: 'Incineroar', i: 'Sitrus Berry', a: 'Intimidate', nt: 'Careful', mv: ['Fake Out', 'Flare Blitz', 'Parting Shot', 'Protect']},
    {n: 'Garchomp', i: 'Choice Scarf', a: 'Rough Skin', nt: 'Jolly', mv: ['Dragon Claw', 'Earthquake', 'Rock Slide', 'Stomping Tantrum']},
    {n: 'Rillaboom', i: 'Assault Vest', a: 'Grassy Surge', nt: 'Adamant', mv: ['Fake Out', 'Grassy Glide', 'Wood Hammer', 'U-turn']},
    {n: 'Kingambit', i: 'Black Glasses', a: 'Defiant', nt: 'Adamant', mv: ['Kowtow Cleave', 'Sucker Punch', 'Iron Head', 'Protect']},
    {n: 'Sneasler', i: 'White Herb', a: 'Unburden', nt: 'Adamant', mv: ['Close Combat', 'Dire Claw', 'Acrobatics', 'Protect']},
    {n: 'Whimsicott', i: 'Covert Cloak', a: 'Prankster', nt: 'Timid', mv: ['Tailwind', 'Moonblast', 'Encore', 'Protect']}
  ];
  const entries = Array.from({length: 8}, (_, i) => ({nm: `P200000000${i}`, pl: i + 1, dk: six}));
  const evs = [
    {id: 'wk-b', name: 'Reg M-D Week 1', d: '2026-12-06T18:00:00Z', p: 40},
    {id: 'wk-a', name: 'Reg M-D Week 2', d: '2026-12-13T18:00:00Z', p: 40}
  ];
  fs.writeFileSync(path.join(TMP, 'data/index.json'), JSON.stringify({
    tournaments: Object.fromEntries(evs.map(e => [e.id, {name: e.name, d: e.d, p: e.p, f: 'M-D'}]))
  }));
  const tRows = entries.map(e => [e.pl, 4, 2, e.dk.map(m => m.n)]);
  for (const e of evs) {
    fs.writeFileSync(path.join(TMP, `data/t/${e.id}.json`), JSON.stringify({name: e.name, d: e.d, p: e.p, e: tRows}));
    fs.writeFileSync(path.join(TMP, `data/t2/${e.id}.json`), JSON.stringify({name: e.name, d: e.d, p: e.p, e: entries}));
  }

  // 1. Happy path: writes out/weekly.json, stamps reg = M-D, counts both weeks
  const r1 = spawnSync(process.execPath, ['weekly.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r1.status === 0, `happy path exits 0 (status=${r1.status})`);
  const wkPath = path.join(TMP, 'out/weekly.json');
  ok(fs.existsSync(wkPath), 'writes out/weekly.json');
  const doc = fs.existsSync(wkPath) ? JSON.parse(fs.readFileSync(wkPath, 'utf8')) : null;
  ok(doc && doc.reg === 'M-D', `stamps active regulation M-D (got ${doc && doc.reg})`);
  ok(doc && doc.a && doc.a.n === 8 && doc.b && doc.b.n === 8,
    `counts week A & B teams (a=${doc && doc.a && doc.a.n}, b=${doc && doc.b && doc.b.n})`);

  // 2. Failed/empty input: keeps existing out/weekly.json untouched
  const sentinel = JSON.stringify({reg: 'M-D', sentinel: 'keep-old-weekly', updated: '2026-12-13T00:00:00Z', a: {n: 8}}); // main's weekly.mjs (Nov 29) keeps only a same-reg file with teams in it (a.n > 0); an empty one is rewritten
  fs.writeFileSync(wkPath, sentinel);
  fs.writeFileSync(path.join(TMP, 'data/index.json'), JSON.stringify({tournaments: {}}));
  const r2 = spawnSync(process.execPath, ['weekly.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r2.status === 0, `empty input exits 0 cleanly (status=${r2.status})`);
  ok(fs.readFileSync(wkPath, 'utf8') === sentinel, 'keeps existing out/weekly.json untouched on failed/empty input');
} finally {
  fs.rmSync(TMP, {recursive: true, force: true});
}

console.log(`\nweekly-smoke-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
