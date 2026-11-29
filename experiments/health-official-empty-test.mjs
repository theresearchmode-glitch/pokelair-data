// Gemini review M-2 (Nov 28): after a regulation switch reg-guard empties out/official.json (no events in the new regulation yet,
// ~0.1 KB). health.mjs's size floor (1 KB) let that pass only in the first 14 days (inLaunch), so from day 15 every daily run would
// fail with "size 0.1 KB" whenever no official event of the new regulation has finished yet. An empty but well-formed event list is
// a real state, not a broken file: it must pass. Control: a broken official.json (no event list) must still fail.
// Run: node experiments/health-official-empty-test.mjs
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
import {emptyFor} from '../reg-guard.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };
const reg = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/reg.json'), 'utf8')).id;
const day = new Date(Date.parse(JSON.parse(fs.readFileSync(path.join(ROOT, 'out/reg.json'), 'utf8')).since + 'T12:00:00Z') + 40 * 864e5).toISOString().slice(0, 10); // day 41 of the regulation
const run = official => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'health-off-')), out = path.join(tmp, 'out'); fs.mkdirSync(out);
  for (const f of fs.readdirSync(path.join(ROOT, 'out'))) if (f !== 'official.json') fs.symlinkSync(path.join(ROOT, 'out', f), path.join(out, f));
  fs.writeFileSync(path.join(out, 'official.json'), JSON.stringify(official));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'health.mjs'), `--root=${tmp}`, `--now=${day}`], {encoding: 'utf8', env: {...process.env, GITHUB_STEP_SUMMARY: '', HEALTH_REPORT: ''}});
  fs.rmSync(tmp, {recursive: true, force: true});
  return (r.stdout + r.stderr).split('\n').filter(l => /official\.json/.test(l) && /::error::|broken|size/.test(l));
};
const empty = emptyFor('official.json', reg, '', day + 'T12:00:00Z');
ok(JSON.stringify(empty).length < 1000, `the empty official.json is under the old 1 KB floor (${JSON.stringify(empty).length} bytes)`);
const e1 = run(empty); ok(e1.length === 0, `day 41, empty official.json (events: []): no official.json problem${e1.length ? ' (got: ' + e1[0].slice(0, 160) + ')' : ''}`);
const e2 = run({reg, updated: day + 'T12:00:00Z', source: ''}); ok(e2.length > 0, 'control: official.json with no event list still flagged');
console.log(bad ? `health-official-empty-test: ${bad} failed` : 'health-official-empty-test: all passed'); process.exit(bad ? 1 : 0);
