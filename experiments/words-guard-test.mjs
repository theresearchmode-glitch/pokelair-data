// Self-test for experiments/words-guard.mjs using a temporary git repo (Kip Job 142, node-only).
// Checks:
//   1. Rewording around "No meta data loaded yet" while keeping it -> exits 0
//   2. Removing "No meta data loaded yet" from app/src -> exits 1 and prints "phrase | test file:line | source file:line"
//   3. Moving the phrase to another file in app/src -> exits 0
// Usage: node experiments/words-guard-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GUARD = path.join(ROOT, 'experiments/words-guard.mjs');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'np-words-guard-'));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

const git = (...args) => execFileSync('git', args, {cwd: TMP, encoding: 'utf8', stdio: 'pipe'});

try {
  git('init');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');

  fs.mkdirSync(path.join(TMP, 'app/src/v2/pages'), {recursive: true});
  fs.mkdirSync(path.join(TMP, 'app/test'), {recursive: true});

  const usageFile = path.join(TMP, 'app/src/v2/pages/usage.js');
  const otherFile = path.join(TMP, 'app/src/v2/pages/other.js');
  const testFile = path.join(TMP, 'app/test/usage-copy-test.mjs');

  fs.writeFileSync(usageFile, `const msg = 'No meta data loaded yet. Usage appears after the next data refresh.';\n`);
  fs.writeFileSync(testFile, `const ok = text => text.includes('No meta data loaded yet');\n`);
  git('add', '.');
  git('commit', '-m', 'base');
  const baseSha = git('rev-parse', 'HEAD').trim();

  // 1. Reword around the tested phrase while keeping "No meta data loaded yet" -> exits 0
  fs.writeFileSync(usageFile, `const msg = 'No meta data loaded yet. Check back after the next refresh.';\n`);
  git('add', '.');
  git('commit', '-m', 'reword around phrase');
  const r1 = spawnSync(process.execPath, [GUARD, `${baseSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r1.status === 0, `rewording around "No meta data loaded yet" passes (exit=${r1.status})`);
  ok(/No meta data loaded yet \| app\/test\/usage-copy-test\.mjs:1 \| app\/src\/v2\/pages\/usage\.js:1/.test(r1.stdout),
    `prints "phrase | test file:line | source file:line" format`);

  // 2. Remove "No meta data loaded yet" from app/src/v2 (even while legacy app/src/app still has it) -> exits 1
  fs.mkdirSync(path.join(TMP, 'app/src/app'), {recursive: true});
  fs.writeFileSync(path.join(TMP, 'app/src/app/legacy.js'), `const old = 'No meta data loaded yet.';\n`);
  fs.writeFileSync(testFile, `const ok = text => has(text, 'No meta data loaded yet') && /No meta data loaded yet|Plotting/.test(text);\n`);
  fs.writeFileSync(usageFile, `const msg = 'Usage appears after the next data refresh.';\n`);
  git('add', '.');
  git('commit', '-m', 'remove tested phrase from v2');
  const removedSha = git('rev-parse', 'HEAD').trim();
  const r2 = spawnSync(process.execPath, [GUARD, `${baseSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r2.status === 1, `removing "No meta data loaded yet" from v2 fails even if app/src/app has it (exit=${r2.status})`);
  ok(/MISSING\s+No meta data loaded yet \| app\/test\/usage-copy-test\.mjs:1 \| app\/src\/v2\/pages\/usage\.js:1/.test(r2.stdout),
    `flags MISSING phrase with exact test & source locations`);

  // 3. Move the phrase to another file in app/src/v2 -> exits 0, and historical range base..removedSha STILL exits 1
  fs.writeFileSync(otherFile, `const fallback = 'No meta data loaded yet.';\n`);
  git('add', '.');
  git('commit', '-m', 'move phrase to other.js');
  const r3 = spawnSync(process.execPath, [GUARD, `${baseSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r3.status === 0, `moving phrase to another app/src/v2 file passes (exit=${r3.status})`);
  const rHist = spawnSync(process.execPath, [GUARD, `${baseSha}..${removedSha}`], {cwd: TMP, encoding: 'utf8'});
  ok(rHist.status === 1, `historical range base..removedSha still fails after later restore (exit=${rHist.status})`);

  // 4. A test that asserts a phrase is GONE (!/.../.test) doesn't make that phrase "tested": removing it passes
  fs.writeFileSync(usageFile, `const msg = 'Each one hit has a 30% chance to flinch.';\n`);
  fs.writeFileSync(testFile, `const ok = text => has(text, 'No meta data loaded yet') && !/30% chance to flinch/.test(text);\n`);
  git('add', '.'); git('commit', '-m', 'negated check');
  const negSha = git('rev-parse', 'HEAD').trim();
  fs.writeFileSync(usageFile, `const msg = 'Each one hit has a 20% chance to flinch.';\n`);
  git('add', '.'); git('commit', '-m', 'patch the number');
  const r4 = spawnSync(process.execPath, [GUARD, `${negSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r4.status === 0, `removing a phrase that a test asserts is absent (!/.../.test) passes (exit=${r4.status}; ${r4.stdout.trim().split('\n').pop()})`);

  // 5. (Dec 22) The phrase moves from app/src/v2 into today's logic: passes only when the v2 build carries that file AND the move is in the range
  fs.writeFileSync(testFile, `const ok = text => has(text, 'results not in yet');\n`);
  fs.writeFileSync(usageFile, `const msg = 'results not in yet';\n`); fs.rmSync(otherFile, {force: true});
  fs.writeFileSync(path.join(TMP, 'app/parts-v2.json'), JSON.stringify({logic: ['src/app/shared.js']}));
  git('add', '.'); git('commit', '-m', 'phrase in v2');
  const movSha = git('rev-parse', 'HEAD').trim(), move = (file, msg) => {
    git('checkout', '-q', movSha); fs.writeFileSync(usageFile, `const msg = CAL.noResults();\n`);
    fs.writeFileSync(path.join(TMP, file), `const noResults = () => 'results not in yet';\n`); git('add', '.'); git('commit', '-m', msg);
    return spawnSync(process.execPath, [GUARD, `${movSha}..HEAD`], {cwd: TMP, encoding: 'utf8'}); };
  const r5 = move('app/src/app/shared.js', 'move to a shared file');
  ok(r5.status === 0, `moving a phrase into logic the v2 build carries passes (exit=${r5.status})`);
  const afterMove = git('rev-parse', 'HEAD').trim();
  const r6 = move('app/src/app/not-shared.js', 'move to a file v2 does not carry');
  ok(r6.status === 1, `moving it into a file the v2 build does not carry still fails (exit=${r6.status})`);
  git('checkout', '-q', afterMove); fs.writeFileSync(usageFile, `const msg = 'results not in yet';\n`); git('add', '.'); git('commit', '-m', 'both'); const bothSha = git('rev-parse', 'HEAD').trim();
  fs.writeFileSync(usageFile, `const msg = '';\n`); git('add', '.'); git('commit', '-m', 'delete from v2');
  const r7 = spawnSync(process.execPath, [GUARD, `${bothSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r7.status === 1, `a copy already in the shared file doesn't hide a deletion from v2 (exit=${r7.status})`);
  git('checkout', '-q', bothSha); fs.writeFileSync(usageFile, `const msg = '';\n`); fs.writeFileSync(path.join(TMP, 'app/src/app/shared.js'), `const a = 2, noResults = () => 'results not in yet';\n`); git('add', '.'); git('commit', '-m', 'delete from v2, edit the old copy');
  const r8 = spawnSync(process.execPath, [GUARD, `${bothSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
  ok(r8.status === 1, `an old shared copy whose line is edited doesn't hide it either (exit=${r8.status})`);
  for (const c of [`const a = 2; // was: results not in yet`, `/* results not in yet */ const a = 2;`]) {
    git('checkout', '-q', movSha); fs.writeFileSync(usageFile, `const msg = '';\n`); fs.writeFileSync(path.join(TMP, 'app/src/app/shared.js'), c + '\n'); git('add', '.'); git('commit', '-m', 'comment only');
    const r9 = spawnSync(process.execPath, [GUARD, `${movSha}..HEAD`], {cwd: TMP, encoding: 'utf8'});
    ok(r9.status === 1, `the phrase only in a comment doesn't count: ${c} (exit=${r9.status})`); }
} finally {
  fs.rmSync(TMP, {recursive: true, force: true});
}

console.log(`\nwords-guard-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
