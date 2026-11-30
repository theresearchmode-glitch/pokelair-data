// Sim's code review #23 (Nov 29, 2026): the "skipped two days in a row" alarm compares step names, so a step must be recorded
// under the same name whatever detail its message carries ("official partial outage (3 events)" vs "(1 event)").
// Runs the real skip.mjs in a temp folder. Fails on the old code.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skip-test-'));
fs.mkdirSync(path.join(tmp, 'out'));
const run = m => execFileSync(process.execPath, [path.join(root, 'skip.mjs'), m], {cwd: tmp, stdio: 'pipe'});
run('official partial outage (VR event page 3 failed)'); run('official partial outage (Liquipedia 503)'); run('source pika skipped (pika: 12 rows)');
const S = JSON.parse(fs.readFileSync(path.join(tmp, 'out/skips.json'), 'utf8')); fs.rmSync(tmp, {recursive: true, force: true});
const steps = S.runs[S.runs.length - 1].steps, ok = steps.length === 2 && steps.includes('official partial outage') && steps.includes('source pika');
console.log(ok ? 'skip-name-test: PASS' : `skip-name-test: FAIL  recorded step names: ${JSON.stringify(steps)}`); process.exit(ok ? 0 : 1);
