// Fail-first tests for M19 (audit L-8):
// 1) official.mjs does not write `pk` into out/official.json; scrub-names.mjs strips `pk` from out/official.json.
// 2) scrub-names.mjs scans all 16 shipped out/*.json files (not only 4).
// 3) app/test/no-names.mjs --out fails on a planted player name in any shipped out/*.json file.
// 4) .github/workflows/update.yml runs app/test/no-names.mjs before the Commit step.
// Usage: node experiments/m19-privacy-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRUB = path.join(ROOT, 'scrub-names.mjs');
const NONAMES = path.join(ROOT, 'app/test/no-names.mjs');
const ENV = {...process.env, NP_PID_KEY: 'test-key-m19-only'};

let passes = 0, fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

// 1. official.mjs does not write pk to out/official.json
{
  const src = fs.readFileSync(path.join(ROOT, 'official.mjs'), 'utf8');
  const writesPkInOut = /events:\s*evs\.map\([\s\S]*?\bpk:\s*okeys/.test(src);
  ok(!writesPkInOut, `official.mjs omits pk from out/official.json teams (writesPkInOut=${writesPkInOut})`);
}

// 2. Fixture with pk in out/official.json comes out without pk after scrub-names.mjs
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm19-pk-'));
  try {
    fs.mkdirSync(path.join(tmp, 'out'), {recursive: true});
    const fx = {
      events: [{
        name: 'Test Regional', date: '2026-11-20', players: 128,
        teams: [{player: 'P1234567890', pk: ['abcd1234', 'ef567890'], st: 1, mons: [{n: 'Garchomp'}]}],
      }],
    };
    fs.writeFileSync(path.join(tmp, 'out/official.json'), JSON.stringify(fx));
    const chkBefore = spawnSync(process.execPath, [SCRUB, '--check'], {cwd: tmp, env: ENV, encoding: 'utf8'});
    ok(chkBefore.status === 1, `scrub-names --check flags pk in out/official.json (status=${chkBefore.status})`);
    const run = spawnSync(process.execPath, [SCRUB], {cwd: tmp, env: ENV, encoding: 'utf8'});
    const after = JSON.parse(fs.readFileSync(path.join(tmp, 'out/official.json'), 'utf8'));
    const hasPk = 'pk' in after.events[0].teams[0];
    ok(run.status === 0 && !hasPk, `scrub-names strips pk from out/official.json (status=${run.status}, hasPk=${hasPk})`);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

// 3. scrub-names.mjs scans shipped out/*.json beyond the original 4 (e.g. out/limitless.json, out/practice.json)
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm19-allout-'));
  try {
    fs.mkdirSync(path.join(tmp, 'out'), {recursive: true});
    fs.writeFileSync(path.join(tmp, 'out/practice.json'), JSON.stringify({games: [{player: 'Real Name Here'}]}));
    fs.writeFileSync(path.join(tmp, 'out/limitless.json'), JSON.stringify({results: {top: [{who: 'Another Player'}]}}));
    const r = spawnSync(process.execPath, [SCRUB], {cwd: tmp, env: ENV, encoding: 'utf8'});
    const p1 = JSON.parse(fs.readFileSync(path.join(tmp, 'out/practice.json'), 'utf8')).games[0].player;
    const p2 = JSON.parse(fs.readFileSync(path.join(tmp, 'out/limitless.json'), 'utf8')).results.top[0].who;
    ok(r.status === 0 && /^P\d{10}$/.test(p1) && /^P\d{10}$/.test(p2),
      `scrub-names converts names in out/practice.json and out/limitless.json (p1=${p1}, p2=${p2})`);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

// 4. app/test/no-names.mjs --out fails on a planted name in ANY shipped out/*.json file, passes when clean
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm19-nonames-'));
  try {
    fs.mkdirSync(path.join(tmp, 'out'), {recursive: true});
    // Plant a real name in out/track.json (one of the shipped files not in the old 4)
    fs.writeFileSync(path.join(tmp, 'out/track.json'), JSON.stringify({rows: [{player: 'Ash Ketchum'}]}));
    const badRun = spawnSync(process.execPath, [NONAMES, '--out'], {cwd: tmp, encoding: 'utf8'});
    ok(badRun.status === 1, `no-names.mjs --out fails on planted name in out/track.json (status=${badRun.status}, out=${(badRun.stdout || '').trim().split('\n').pop()})`);

    fs.writeFileSync(path.join(tmp, 'out/track.json'), JSON.stringify({rows: [{player: 'P1234567890'}]}));
    const okRun = spawnSync(process.execPath, [NONAMES, '--out'], {cwd: tmp, encoding: 'utf8'});
    ok(okRun.status === 0, `no-names.mjs --out passes when shipped out/*.json has only IDs (status=${okRun.status})`);
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

// 5. .github/workflows/update.yml runs app/test/no-names.mjs before Commit
{
  const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/update.yml'), 'utf8');
  const idxNoNames = yml.indexOf('app/test/no-names.mjs');
  const idxCommit = yml.indexOf('name: Commit');
  ok(idxNoNames > 0 && idxCommit > idxNoNames, `update.yml runs app/test/no-names.mjs before Commit (noNames=${idxNoNames}, commit=${idxCommit})`);
}

console.log(`\nm19-privacy-test: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
