// Gemini review H-4 (Nov 28): when the replay server is down on the very first list page, replays.mjs used to save the old games
// with a NEW "updated" time and exit 0, so the file looked fresh for weeks and skip.mjs never logged the outage. Now: the file is
// left exactly as it was and the run exits 1 (the daily job's `|| node skip.mjs` then records the skip).
// Run: node experiments/replays-outage-test.mjs   (uses a closed local port; ~1 s)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'replays-out-')), file = path.join(tmp, 'replays.json');
const r0 = spawnSync(process.execPath, ['-e', `import('${path.join(ROOT, 'replays.mjs').replace(/\\/g, '/')}').then(m => console.log(m.FMT))`], {cwd: ROOT, encoding: 'utf8'});
const FMT = (r0.stdout || '').trim();
const before = JSON.stringify({reg: 'X', updated: '2026-11-01T00:00:00.000Z', format: FMT, source: 'Showdown replays', games: [{id: 'old-1', t: 1, p: [[], []], w: 0}]});
fs.writeFileSync(file, before);
const r = spawnSync(process.execPath, [path.join(ROOT, 'replays.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 60000,
  env: {...process.env, REPLAY_FILE: file, REPLAY_BASE: 'http://127.0.0.1:9', REPLAY_RETRY_MS: '1'}});
ok(FMT.length > 0, `format read (${FMT})`);
ok(r.status === 1, `first list page down: exit 1 (got ${r.status}; ${String(r.stdout).trim().split('\n').pop()})`);
ok(fs.readFileSync(file, 'utf8') === before, 'replays.json left exactly as it was (old "updated" kept)');
fs.rmSync(tmp, {recursive: true, force: true});
console.log(bad ? `replays-outage-test: ${bad} failed` : 'replays-outage-test: all passed'); process.exit(bad ? 1 : 0);
