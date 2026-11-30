// Sim's code review #25 (Nov 29, 2026): Victory Road's event list is read page by page, not just its first 100 results.
// Runs the real official.mjs offline (OFFICIAL_CACHE) in a temp folder: page 1 answers 100 pages, page 2 is in the cache only
// in run 2. Run 1 must try page 2 (its log says so); run 2 must read it. Fails on the old code (it never asks for page 2).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {seasonOf} from '../formats.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const VR = 'https://victoryroad.pro/wp-json/wp/v2/pages', season = seasonOf(new Date());
const key = u => crypto.createHash('sha1').update(u).digest('hex').slice(0, 24) + '.txt';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vr-paging-')), cache = path.join(tmp, 'cache'); fs.mkdirSync(cache); fs.mkdirSync(path.join(tmp, 'out'));
for (const f of ['roster.json']) if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(tmp, f));
const page = n => Array.from({length: n}, (_, i) => ({id: i, slug: `news-${n}-${i}`, modified: '2026-11-01T00:00:00', title: {rendered: `News item ${i}`}}));
fs.writeFileSync(path.join(cache, key(`${VR}?search=${season}&per_page=100&_fields=id,slug,modified,title`)), JSON.stringify(page(100)));
const run = () => spawnSync(process.execPath, [path.join(root, 'official.mjs')], {cwd: tmp, encoding: 'utf8', timeout: 120000, env: {...process.env, OFFICIAL_CACHE: cache, GAP: '0'}});
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
let r = run(), log = (r.stdout || '') + (r.stderr || '');
ok(/page 2 not read/.test(log), 'run 1 never asked for page 2 of the Victory Road list:\n' + log.slice(-600));
fs.writeFileSync(path.join(cache, key(`${VR}?search=${season}&per_page=100&page=2&_fields=id,slug,modified,title`)), JSON.stringify(page(3)));
r = run(); log = (r.stdout || '') + (r.stderr || '');
ok(!/page 2 not read/.test(log), 'run 2 did not read page 2 from the cache:\n' + log.slice(-600));
fs.rmSync(tmp, {recursive: true, force: true});
console.log(fail ? `vr-paging-test: ${fail} FAIL` : 'vr-paging-test: PASS'); process.exit(fail ? 1 : 0);
