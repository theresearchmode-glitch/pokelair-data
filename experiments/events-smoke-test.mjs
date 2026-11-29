// Node-only smoke test for events.mjs (Kip Job 129, no network).
// Runs events.mjs in an isolated temp folder against fake inputs:
//   1. Writes out/events.json, stamps the active regulation (out/reg.json), repairs glued moves
//   2. Keeps the existing out/events.json untouched (and exits 1) when input drops below 50% of >=10 prior events
// Usage: node experiments/events-smoke-test.mjs   (set SCRIPT_OVERRIDE=/path/to/events.mjs for mutation check)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'np-events-smoke-'));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

try {
  // Stage script + local dependencies (zero writes to repo)
  const scriptSrc = process.env.SCRIPT_OVERRIDE || path.join(ROOT, 'events.mjs');
  fs.copyFileSync(scriptSrc, path.join(TMP, 'events.mjs'));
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

  // Active regulation M-D
  fs.writeFileSync(path.join(TMP, 'out/reg.json'), JSON.stringify({
    id: 'M-D', name: 'Reg M-D', since: '2026-12-02', site: 'M-D', checked: '2026-12-03'
  }));
  fs.writeFileSync(path.join(TMP, 'out/official.json'), JSON.stringify({source: 'Victory Road', events: []}));

  const six = [
    {n: 'Incineroar', i: 'Sitrus Berry', a: 'Intimidate', nt: 'Careful', mv: ['Fake Out', 'Flare Blitz', 'Parting Shot', 'Protect']},
    {n: 'Garchomp', i: 'Choice Scarf', a: 'Rough Skin', nt: 'Jolly', mv: ['Dragon Claw', 'Earthquake', 'Rock Slide', 'Stomping Tantrum']},
    {n: 'Rillaboom', i: 'Assault Vest', a: 'Grassy Surge', nt: 'Adamant', mv: ['Fake Out', 'Grassy Glide', 'Wood Hammer', 'U-turn']},
    {n: 'Kingambit', i: 'Black Glasses', a: 'Defiant', nt: 'Adamant', mv: ['Kowtow Cleave', 'Sucker Punch', 'Iron Head', 'Protect']},
    {n: 'Sneasler', i: 'White Herb', a: 'Unburden', nt: 'Adamant', mv: ['Close Combat', 'Dire Claw', 'Acrobatics', 'Protect']},
    {n: 'Dragonite', i: 'Loaded Dice', a: 'Multiscale', nt: 'Adamant', mv: ['Scale Shot', 'Extreme Speed', 'VoltSwitchFeint', 'Protect']}
  ];
  const entries = Array.from({length: 6}, (_, idx) => ({
    nm: `P100000000${idx}`, pl: idx + 1, w: 6 - idx, l: idx, ti: 0, dk: six
  }));
  const tid = 'ev-md-1';
  fs.writeFileSync(path.join(TMP, 'data/index.json'), JSON.stringify({
    tournaments: {[tid]: {name: 'Reg M-D Open', d: '2026-12-03T18:00:00Z', p: 64, f: 'M-D'}}
  }));
  const tRows = entries.map(e => [e.pl, e.w, e.l, e.dk.map(m => m.n)]);
  fs.writeFileSync(path.join(TMP, `data/t/${tid}.json`), JSON.stringify({
    name: 'Reg M-D Open', d: '2026-12-03T18:00:00Z', p: 64, e: tRows
  }));
  fs.writeFileSync(path.join(TMP, `data/t2/${tid}.json`), JSON.stringify({
    name: 'Reg M-D Open', d: '2026-12-03T18:00:00Z', p: 64, e: entries
  }));

  // 1. Happy path: writes out/events.json, stamps reg = M-D, repairs glued move
  const r1 = spawnSync(process.execPath, ['events.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r1.status === 0, `happy path exits 0 (status=${r1.status})`);
  const evPath = path.join(TMP, 'out/events.json');
  ok(fs.existsSync(evPath), 'writes out/events.json');
  const doc = fs.existsSync(evPath) ? JSON.parse(fs.readFileSync(evPath, 'utf8')) : null;
  ok(doc && doc.reg === 'M-D', `stamps active regulation M-D (got ${doc && doc.reg})`);
  ok(doc && Array.isArray(doc.events) && doc.events.length === 1 && doc.events[0].id === tid,
    `records qualifying event (${doc && doc.events && doc.events.length})`);
  ok(doc && Array.isArray(doc.dict) && !doc.dict.includes('VoltSwitchFeint') && doc.dict.includes('Volt Switch'),
    'repairs glued move "VoltSwitchFeint" -> "Volt Switch"');

  // 2. Failed/shrunk input: keeps previous out/events.json when count drops below 50% of >=10 prior events
  const sentinel = JSON.stringify({
    reg: 'M-D', updated: '2026-12-03T00:00:00Z', sentinel: 'keep-old-events',
    dict: [], events: Array.from({length: 12}, (_, i) => ({id: 'old-' + i, name: 'Old ' + i, date: '2026-12-02', players: 40, src: 'limitless', top: []}))
  });
  fs.writeFileSync(evPath, sentinel);
  fs.writeFileSync(path.join(TMP, 'data/index.json'), JSON.stringify({tournaments: {}}));
  const r2 = spawnSync(process.execPath, ['events.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r2.status === 1, `shrunk input exits 1 (status=${r2.status})`);
  ok(fs.readFileSync(evPath, 'utf8') === sentinel, 'keeps existing out/events.json untouched on failed/shrunk input');
} finally {
  fs.rmSync(TMP, {recursive: true, force: true});
}

console.log(`\nevents-smoke-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
