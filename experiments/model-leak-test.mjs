// Job 81 (audit H-5): fail-first test proving model.mjs computes feature selection (pairIx >= 30,
// set keep >= 40) and centering (freq[j]) from training games only during evaluation / TRAIN_ONLY,
// and from all games only for the final shipped refit.
// Run: node experiments/model-leak-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0;
const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };

const curReg = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/reg.json'), 'utf8')).id;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'job81-leak-'));

// Build 5 events: 4 train (80%) + 1 test (20%).
// Incineroar@Sitrus Berry: 50/100 decks in train (freq=0.50), 0/100 decks in test (all-G freq=0.25).
// Garchomp@Life Orb: 10 decks in train (<40), 45 decks in test (all-G=55 >=40).
const feats = ['Incineroar@Sitrus Berry', 'Incineroar@Safety Goggles', 'Garchomp@Life Orb', 'Garchomp@Clear Amulet'];
const teamA = ['Charizard-Mega-Y', 'Incineroar', 'Garchomp', 'Rillaboom', 'Sneasler', 'Whimsicott'].sort().join('|');
const teamB = ['Salamence-Mega', 'Kingambit', 'Gholdengo', 'Farigiraf', 'Basculegion', 'Volcarona'].sort().join('|');
const decks = [];
const games = [];

// Make 100 distinct train decks for teamA (50 Sitrus, 50 Goggles; first 10 also have Garchomp@Life Orb)
// Plus 1 dummy distinct feature per deck so decks stay distinct
const addFeat = s => { const i = feats.indexOf(s); if (i >= 0) return i; feats.push(s); return feats.length - 1; };
const deckB = [addFeat('Kingambit@Black Glasses')];
decks.push(deckB); // index 0

for (let i = 0; i < 100; i++) {
  const f = [
    i < 50 ? 0 : 1, // Incineroar@Sitrus Berry vs Safety Goggles
    i < 10 ? 2 : 3, // Garchomp@Life Orb (only 10 in train) vs Clear Amulet
    addFeat(`Whimsicott:Move${i}`)
  ];
  const dIdx = decks.length;
  decks.push(f);
  const ev = i % 4; // events 0..3 = train
  // Make Sitrus Berry win strongly so withSets beats species_only and ships!
  const win = i < 50 ? (i % 5 !== 0 ? 1 : 0) : (i % 5 === 0 ? 1 : 0);
  games.push([0, 1, win, ev, i % 10, 10 + (i % 10), 1, dIdx, 0]);
}

// Make 100 distinct test decks for teamA (0 Sitrus, 100 Goggles; 45 have Garchomp@Life Orb)
for (let i = 0; i < 100; i++) {
  const f = [
    1,              // Incineroar@Safety Goggles (0 Sitrus in test -> all-G freq drops to 0.25)
    i < 45 ? 2 : 3, // Garchomp@Life Orb (45 in test -> 10+45=55 >=40 in all-G!)
    addFeat(`Sneasler:Move${i}`)
  ];
  const dIdx = decks.length;
  decks.push(f);
  const win = i % 5 === 0 ? 1 : 0; // Goggles loses mostly, matching train
  games.push([0, 1, win, 4, i % 10, 10 + (i % 10), 1, dIdx, 0]);
}

const matches = {
  reg: curReg,
  events: [
    ['e0', '2026-10-01', 64],
    ['e1', '2026-10-08', 64],
    ['e2', '2026-10-15', 64],
    ['e3', '2026-10-22', 64],
    ['e4', '2026-10-29', 64]
  ],
  teams: [teamA, teamB],
  players: 20,
  feats,
  decks,
  m: games
};

const mf = path.join(tmp, 'matches.json');
const outTr = path.join(tmp, 'model_train.json');
const outFull = path.join(tmp, 'model_full.json');
fs.writeFileSync(mf, JSON.stringify(matches));

const envBase = { ...process.env, MATCHES: mf, FAST: '10,0,1,40', ITERS: '40', TEAM_FEATS: '0' };
const r1 = spawnSync(process.execPath, [path.join(ROOT, 'model.mjs')], { cwd: ROOT, encoding: 'utf8', env: { ...envBase, TRAIN_ONLY: '1', MODEL_OUT: outTr } });
const mTr = fs.existsSync(outTr) ? JSON.parse(fs.readFileSync(outTr, 'utf8')) : null;

ok(r1.status === 0 && mTr && mTr.ships, `TRAIN_ONLY run succeeded and shipped (status=${r1.status}, ships=${mTr && mTr.ships})`);
const hasLeaked = !!(mTr && mTr.sets && 'Garchomp@Life Orb' in mTr.sets);
ok(!hasLeaked, `train-only evaluation excludes test-leaked feature Garchomp@Life Orb (10 train + 45 test decks; present=${hasLeaked})`);
const trFreq = mTr && mTr.setFreq && mTr.setFreq['Incineroar@Sitrus Berry'];
ok(trFreq != null && Math.abs(trFreq - 0.5) < 0.01, `train-only setFreq['Incineroar@Sitrus Berry'] is 0.50, not leaked 0.25 (got ${trFreq})`);

const r2 = spawnSync(process.execPath, [path.join(ROOT, 'model.mjs')], { cwd: ROOT, encoding: 'utf8', env: { ...envBase, MODEL_OUT: outFull } });
const mFull = fs.existsSync(outFull) ? JSON.parse(fs.readFileSync(outFull, 'utf8')) : null;
const hasFull = !!(mFull && mFull.sets && 'Garchomp@Life Orb' in mFull.sets);
const fullFreq = mFull && mFull.setFreq && mFull.setFreq['Incineroar@Sitrus Berry'];
ok(r2.status === 0 && hasFull && fullFreq != null && Math.abs(fullFreq - 0.25) < 0.01,
  `final shipped refit still uses all games (Garchomp@Life Orb present=${hasFull}, fullFreq=${fullFreq})`);

fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `model-leak-test: ${bad} failed` : 'model-leak-test: all passed');
process.exit(bad ? 1 : 0);
