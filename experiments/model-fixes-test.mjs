// Job 80 (audit H-3, M-10, L-5): fail-first tests for model/six/ctr/scoreboard/update fixes.
// 1. H-3a: six.mjs includes MD.team (noMega, protectLow) in xOf, so residuals don't double-count MD.team.
// 2. H-3b: ctr.mjs includes MD.team in xOf, so counter logits don't absorb MD.team.
// 3. H-3c: scoreboard.mjs splits set keys on /[@:#]/ (keeping #Ability) and includes MD.team.
// 4. M-10: model.mjs cache keys never collide when deck index >= 99999.
// 5. L-5: update.mjs drops '-1' (no result) pairings instead of turning them into 0.5 draws, while keeping '0' draws.
// Run: node experiments/model-fixes-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0;
const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };

const curReg = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/reg.json'), 'utf8')).id;

// --- 1 & 2. H-3a (six.mjs) & H-3b (ctr.mjs): MD.team included in xOf ---
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'job80-h3-'));
  const teamA = ['Charizard-Mega-Y', 'Incineroar', 'Rillaboom', 'Sneasler', 'Gholdengo', 'Whimsicott'];
  const teamB = ['Dragonite', 'Kingambit', 'Basculegion', 'Volcarona', 'Garchomp', 'Farigiraf'];
  // Deck 0 (teamA): 4 Protects + 16+ moves -> protectLow=0, noMega=0
  // Deck 1 (teamB): 0 Protects + 16+ moves -> protectLow=1, noMega=1
  const feats = [];
  const addF = s => { const i = feats.indexOf(s); if (i >= 0) return i; feats.push(s); return feats.length - 1; };
  const deckA = [], deckB = [];
  for (let i = 0; i < 6; i++) {
    const mA = teamA[i], mB = teamB[i];
    deckA.push(addF(`${mA}:Protect`), addF(`${mA}:Move1`), addF(`${mA}:Move2`), addF(`${mA}:Move3`));
    deckB.push(addF(`${mB}:Move1`), addF(`${mB}:Move2`), addF(`${mB}:Move3`), addF(`${mB}:Move4`));
  }
  // True logit diff: calib * (xA - xB) = 1.0 * (0 - (-2.0 + -1.0)) = +3.0 => P(A beats B) = sig(3.0) = 0.9526
  // Generate 100 games with 95 A wins, 5 B wins -> if MD.team is included, residual delta ~= 0 and ctr ~= 0.
  const games = [];
  for (let i = 0; i < 100; i++) {
    const win = i < 95 ? 1 : 0;
    games.push([0, 1, win, 0, i % 10, 10 + (i % 10), 1, 0, 1]);
  }
  const matches = {
    reg: curReg,
    events: [['ev1', '2026-11-01', 64]],
    teams: [teamA.slice().sort().join('|'), teamB.slice().sort().join('|')],
    players: 20,
    feats,
    decks: [deckA, deckB],
    m: games
  };
  const model = {
    reg: curReg,
    ships: true,
    calib: 1.0,
    mons: Object.fromEntries([...teamA, ...teamB].map(n => [n, 0])),
    pairs: {},
    sets: {},
    setFreq: {},
    setRange: {},
    team: { noMega: -2.0, protectLow: -1.0 }
  };
  const mf = path.join(tmp, 'matches.json'), mdf = path.join(tmp, 'model.json');
  fs.writeFileSync(mf, JSON.stringify(matches));
  fs.writeFileSync(mdf, JSON.stringify(model));

  const r1 = spawnSync(process.execPath, [path.join(ROOT, 'six.mjs')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, MATCHES: mf, MODEL_FILE: mdf } });
  const md1 = JSON.parse(fs.readFileSync(mdf, 'utf8'));
  const dA = (md1.sixes && md1.sixes[matches.teams[0]] && md1.sixes[matches.teams[0]][0]) ?? 99;
  const dB = (md1.sixes && md1.sixes[matches.teams[1]] && md1.sixes[matches.teams[1]][0]) ?? 99;
  ok(r1.status === 0 && Math.abs(dA) < 0.05 && Math.abs(dB) < 0.05,
    `H-3a six.mjs includes MD.team (residuals near 0 when wins match MD.team: dA=${dA}, dB=${dB})`);

  const r2 = spawnSync(process.execPath, [path.join(ROOT, 'ctr.mjs')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, MATCHES: mf, MODEL_FILE: mdf } });
  const md2 = JSON.parse(fs.readFileSync(mdf, 'utf8'));
  const maxCtr = md2.ctr && md2.ctr.v ? Math.max(...md2.ctr.v.map(Math.abs)) : 9999;
  ok(r2.status === 0 && maxCtr < 15,
    `H-3b ctr.mjs includes MD.team (max |counter| < 15 thousandths when wins match MD.team: maxCtr=${maxCtr})`);

  fs.rmSync(tmp, { recursive: true, force: true });
}

// --- 3. H-3c (scoreboard.mjs): keeps #Ability features and MD.team ---
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'job80-sb-'));
  const out = path.join(tmp, 'out');
  fs.mkdirSync(out);
  // Two identical-species teams differing ONLY by Incineroar's Ability (Intimidate vs Blaze).
  // Place 1 has Intimidate (+1.5), Place 2 has Blaze (0). If #Ability is kept, x(1) > x(2) => acc = 1.
  const dict = [
    'Charizard-Mega-Y', 'Incineroar', 'Rillaboom', 'Sneasler', 'Gholdengo', 'Whimsicott',
    'Charizardite Y', 'Sitrus Berry', 'Intimidate', 'Blaze', 'Jolly',
    'Protect', 'Fake Out', 'Flare Blitz', 'Parting Shot'
  ];
  const mkTeam = (abIdx) => [0, 1, 2, 3, 4, 5].map(m => [m, m === 0 ? 6 : 7, m === 1 ? abIdx : 9, 10, [11, 12, 13, 14]]);
  const events = {
    reg: curReg,
    dict,
    events: [{ id: 'e1', top: [[0, 1, 0, mkTeam(8)], [1, 2, 0, mkTeam(9)]] }]
  };
  const model = {
    reg: curReg,
    ships: true,
    center: true,
    calib: 1.0,
    meanX: 0,
    supK: 6,
    tested: [],
    mons: Object.fromEntries(dict.slice(0, 6).map(n => [n, 0])),
    pairs: {},
    sets: { 'Incineroar#Intimidate': 1.5 },
    setFreq: { 'Incineroar#Intimidate': 0.5 },
    setRange: { Incineroar: [-2, 2] },
    team: { noMega: -0.7, protectLow: -0.2 }
  };
  fs.writeFileSync(path.join(out, 'events.json'), JSON.stringify(events));
  fs.writeFileSync(path.join(out, 'model.json'), JSON.stringify(model));
  fs.writeFileSync(path.join(out, 'reg.json'), fs.readFileSync(path.join(ROOT, 'out/reg.json')));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scoreboard.mjs')], { cwd: tmp, encoding: 'utf8' });
  const sb = fs.existsSync(path.join(out, 'scoreboard.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'scoreboard.json'), 'utf8')) : null;
  const tse = sb && sb.today && sb.today.teamStrengthOnEvents;
  ok(r.status === 0 && tse && tse.pairs === 1 && tse.acc === 1,
    `H-3c scoreboard.mjs reads #Ability features (got ${JSON.stringify(tse)})`);
  fs.rmSync(tmp, { recursive: true, force: true });
}

// --- 4. M-10 (model.mjs): no * 100000 cache-key collision ---
{
  const src = fs.readFileSync(path.join(ROOT, 'model.mjs'), 'utf8');
  const has100k = /\*\s*100000/.test(src);
  const { cacheKey } = await import(path.join(ROOT, 'team-x.mjs'));
  ok(!has100k && cacheKey(0, 100000) !== cacheKey(1, 0) && cacheKey(0, null) !== cacheKey(0, 99999),
    `M-10 model.mjs has no t * 100000 + d cache key collision`);
}

// --- 5. L-5 (update.mjs): drops '-1' pairings instead of counting them as 0.5 draws ---
{
  const src = fs.readFileSync(path.join(ROOT, 'update.mjs'), 'utf8');
  const { pairingResult } = await import(path.join(ROOT, 'team-x.mjs'));
  const hasDrop = /String\(win\)\s*===\s*'-1'|pairingResult\(/.test(src);
  const unitOk = pairingResult('A', 'B', 'A') === 1 && pairingResult('A', 'B', 'B') === 0 &&
    pairingResult('A', 'B', '0') === 0.5 && pairingResult('A', 'B', '-1') === null && pairingResult('A', 'B', null) === null;
  ok(hasDrop && unitOk, `L-5 update.mjs drops '-1' (no result) pairings instead of recording them as 0.5 draws`);
}

console.log(bad ? `model-fixes-test: ${bad} failed` : 'model-fixes-test: all passed');
process.exit(bad ? 1 : 0);
