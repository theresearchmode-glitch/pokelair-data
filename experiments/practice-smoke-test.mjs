// Node-only smoke test for practice.mjs (Kip Job 129, no network).
// Runs practice.mjs in an isolated temp folder against fake inputs:
//   1. Writes out/practice.json, stamps the regulation from out/replays.json, produces opp + rounds
//   2. Keeps the existing out/practice.json untouched on empty or malformed out/replays.json
// Usage: node experiments/practice-smoke-test.mjs   (set SCRIPT_OVERRIDE=/path/to/practice.mjs for mutation check)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'np-practice-smoke-'));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

try {
  const scriptSrc = process.env.SCRIPT_OVERRIDE || path.join(ROOT, 'practice.mjs');
  fs.copyFileSync(scriptSrc, path.join(TMP, 'practice.mjs'));
  fs.copyFileSync(path.join(ROOT, 'reg-stamp.mjs'), path.join(TMP, 'reg-stamp.mjs'));
  fs.copyFileSync(path.join(ROOT, 'formats.mjs'), path.join(TMP, 'formats.mjs'));
  // main's formats.mjs (regulation profile, Nov 24) reads regulation.json beside it: copy it when the tree has one
  if (fs.existsSync(path.join(ROOT, 'regulation.json'))) fs.copyFileSync(path.join(ROOT, 'regulation.json'), path.join(TMP, 'regulation.json'));
  fs.mkdirSync(path.join(TMP, 'out'), {recursive: true});

  const sixA = ['Incineroar', 'Garchomp', 'Rillaboom', 'Flutter Mane', 'Sneasler', 'Tornadus'];
  const sixB = ['Pelipper', 'Basculegion', 'Archaludon', 'Amoonguss', 'Urshifu', 'Chien-Pao'];
  const games = Array.from({length: 14}, (_, i) => ({
    t: 1796256000 + i * 600,
    p: [sixA, sixB],
    b: [sixA.slice(0, 4), sixB.slice(0, 4)],
    l: [sixA.slice(0, 2), sixB.slice(0, 2)],
    r: [1520 + i, 1510 + i],
    w: i % 2
  }));
  fs.writeFileSync(path.join(TMP, 'out/replays.json'), JSON.stringify({
    reg: 'M-D', format: 'gen9championsvgc2026regmd', games
  }));

  // 1. Happy path: writes out/practice.json, stamps reg = M-D, builds opp + rounds
  const r1 = spawnSync(process.execPath, ['practice.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r1.status === 0, `happy path exits 0 (status=${r1.status})`);
  const prPath = path.join(TMP, 'out/practice.json');
  ok(fs.existsSync(prPath), 'writes out/practice.json');
  const doc = fs.existsSync(prPath) ? JSON.parse(fs.readFileSync(prPath, 'utf8')) : null;
  ok(doc && doc.reg === 'M-D', `stamps regulation M-D (got ${doc && doc.reg})`);
  ok(doc && Array.isArray(doc.opp) && doc.opp.length >= 1 && Array.isArray(doc.rounds) && doc.rounds.length >= 1,
    `builds opp (${doc && doc.opp && doc.opp.length}) and rounds (${doc && doc.rounds && doc.rounds.length})`);

  // 2. Failed/empty input: keeps existing out/practice.json untouched
  const regNow = spawnSync(process.execPath, ['--input-type=module', '-e', "import('./formats.mjs').then(m => console.log(m.activeReg().id))"], {cwd: TMP, encoding: 'utf8'}).stdout.trim() || 'M-D'; // the regulation practice.mjs sees today
  const sentinel = JSON.stringify({reg: regNow, sentinel: 'keep-old-practice', opp: [], rounds: [{r: 1}]}); // main's practice.mjs (Nov 29) keeps only a same-reg file with rounds in it; an empty one is rewritten
  fs.writeFileSync(prPath, sentinel);
  fs.writeFileSync(path.join(TMP, 'out/replays.json'), JSON.stringify({reg: 'M-D', games: []}));
  const r2 = spawnSync(process.execPath, ['practice.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r2.status === 0, `empty replays exits 0 cleanly (status=${r2.status})`);
  ok(fs.readFileSync(prPath, 'utf8') === sentinel, 'keeps existing out/practice.json untouched on empty replays');

  // 3. Malformed JSON input: also keeps existing out/practice.json untouched
  fs.writeFileSync(path.join(TMP, 'out/replays.json'), '{broken json');
  const r3 = spawnSync(process.execPath, ['practice.mjs'], {cwd: TMP, encoding: 'utf8'});
  ok(r3.status === 0, `malformed replays exits 0 cleanly (status=${r3.status})`);
  ok(fs.readFileSync(prPath, 'utf8') === sentinel, 'keeps existing out/practice.json untouched on malformed replays');
} finally {
  fs.rmSync(TMP, {recursive: true, force: true});
}

console.log(`\npractice-smoke-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
