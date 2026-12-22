// Words guard (Kip Job 142): catches removed/changed UI phrases in app/src/** that tests assert on.
// Derives the tested phrase list at run time from app/test/** and experiments/** (never a hardcoded copy).
// Usage: node experiments/words-guard.mjs [git-range]   (default: origin/claude/design6..HEAD)
// Prints "phrase | test file:line | source file:line" for every removed/changed line in app/src/**
// that contained a tested phrase; exits 1 if any such phrase no longer exists anywhere in app/src/**.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = process.cwd();
const RANGE = process.argv[2] || 'origin/claude/design6..HEAD';

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, out);
    else if (exts.some(x => e.name.endsWith(x))) out.push(path.relative(ROOT, p));
  }
  return out;
}

function isPhrase(s) {
  if (!s || s.length < 6 || s.length > 110) return false;
  if (!/\s/.test(s)) return false;
  if (/^(https?:|file:|data:|\/|\.|#|SELECT|INSERT|CREATE|node |git |npm |timeout |PASS|FAIL|ok |error|warning)/i.test(s)) return false;
  if (/[{}<>=$;`\\]/.test(s)) return false;
  if (/^\d+\s+(passed|failed|errors|mismatches|files|pages)/i.test(s)) return false;
  if (/\.(mjs|js|css|html|json|webp|png|xml|txt)\b/.test(s)) return false;
  return /[A-Za-z]{3,}\s+[A-Za-z]{2,}/.test(s);
}

// 1. Discover test files at run time (from .github/workflows/test.yml if present, else all app/test & experiments/*.mjs)
const SKIP_TESTS = new Set(['experiments/syntax-check.mjs', 'app/test/v2-guard.mjs', 'app/test/no-names.mjs', 'experiments/words-guard.mjs', 'experiments/words-guard-test.mjs']);
function discoverTests() {
  const ymlPath = path.join(ROOT, '.github/workflows/test.yml');
  if (fs.existsSync(ymlPath)) {
    const yml = fs.readFileSync(ymlPath, 'utf8');
    const set = new Set();
    for (const ln of yml.split('\n')) {
      if (!/\bnode\s+/.test(ln)) continue;
      for (const m of ln.matchAll(/(?:app\/test\/[A-Za-z0-9_./-]+\.mjs|experiments\/[A-Za-z0-9_./-]+\.mjs)/g)) {
        if (fs.existsSync(path.join(ROOT, m[0]))) set.add(m[0]);
      }
    }
    const behDir = path.join(ROOT, 'app/test/behaviour');
    if (fs.existsSync(behDir)) {
      for (const f of fs.readdirSync(behDir)) if (f.endsWith('.mjs')) set.add('app/test/behaviour/' + f);
    }
    return [...set].filter(f => !SKIP_TESTS.has(f)).sort();
  }
  return [...walk(path.join(ROOT, 'app/test'), ['.mjs']), ...walk(path.join(ROOT, 'experiments'), ['.mjs'])]
    .filter(f => !SKIP_TESTS.has(f)).sort();
}

// 2. Extract tested phrases -> first test file:line
const phrases = new Map(); // lower -> {phrase, tests: []}
function addPhrase(raw, loc) {
  const p = raw.replace(/\s+/g, ' ').trim();
  if (!isPhrase(p)) return;
  const k = p.toLowerCase();
  if (!phrases.has(k)) phrases.set(k, {phrase: p, tests: []});
  if (!phrases.get(k).tests.includes(loc)) phrases.get(k).tests.push(loc);
}
for (const tf of discoverTests()) {
  const lines = fs.readFileSync(path.join(ROOT, tf), 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (ln.trimStart().startsWith('//') || ln.trimStart().startsWith('*')) continue;
    const loc = `${tf}:${i + 1}`;
    for (const m of ln.matchAll(/\.includes\(\s*(['"])([^'"\\]{6,100})\1\s*\)/g)) addPhrase(m[2], loc);
    for (const m of ln.matchAll(/\bhas\s*\([^,]+,\s*(['"])([^'"\\]{6,100})\1/g)) addPhrase(m[2], loc);
    for (const m of ln.matchAll(/\bhasAll\s*\([^,]+,\s*\[([^\]]+)\]/g)) {
      for (const s of m[1].matchAll(/(['"])([^'"\\]{6,100})\1/g)) addPhrase(s[2], loc);
    }
    for (const m of ln.matchAll(/\/([A-Za-z0-9 ,.'’:&\-?!%–—|]+)\/[gimsu]*\.(?:test|exec)\(/g)) {
      // !/old text/.test(x) asserts the text is GONE (Dec 1: "!/30% chance to flinch/" after the Rock Slide patch): not a tested phrase
      if (/!\s*$/.test(ln.slice(0, m.index))) continue;
      for (const alt of m[1].split('|')) addPhrase(alt, loc);
    }
    for (const m of ln.matchAll(/\.match\(\s*\/([A-Za-z0-9 ,.'’:&\-?!%–—|]+)\/[gimsu]*\s*\)/g)) {
      for (const alt of m[1].split('|')) addPhrase(alt, loc);
    }
    for (const m of ln.matchAll(/\bhas\s*\([^,]+,\s*\/([A-Za-z0-9 ,.'’:&\-?!%–—|]+)\/[gimsu]*/g)) {
      for (const alt of m[1].split('|')) addPhrase(alt, loc);
    }
    for (const m of ln.matchAll(/(?:getByText|hasText|name\s*:)\s*\(?\s*(['"])([^'"\\]{6,100})\1/g)) addPhrase(m[2], loc);
  }
}

// 3. Read target app/src/** non-comment text per app tree (app/src/v2 vs app/src/app)
//    so a leftover string in legacy app/src/app/ never masks a deletion in app/src/v2/.
const mRange = RANGE.match(/\.\.\.?(.+)$/);
const targetRef = mRange ? mRange[1].trim() : '';
function readTreeLower(subDir) {
  let text = '';
  if (targetRef) {
    try {
      text = execFileSync('git', ['grep', '-I', '-h', '-e', '', targetRef, '--', `${subDir}/*.js`, `${subDir}/**/*.js`],
        {cwd: ROOT, encoding: 'utf8', maxBuffer: 50e6});
    } catch (err) {
      if (err.status !== 1) {
        console.error(`words-guard: git grep failed for ref "${targetRef}" in ${subDir}: ${err.message}`);
        process.exit(2);
      }
    }
  } else {
    const files = walk(path.join(ROOT, subDir), ['.js']).sort();
    text = files.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  }
  return text.split('\n')
    .filter(l => !l.trimStart().startsWith('//') && !l.trimStart().startsWith('*'))
    .join('\n')
    .toLowerCase();
}
const treeCache = new Map();
function treeFor(file) {
  const m = file.match(/^(app\/src\/(?:v2|app))\//);
  const sub = m ? m[1] : 'app/src';
  if (!treeCache.has(sub)) treeCache.set(sub, readTreeLower(sub));
  return treeCache.get(sub);
}

// 4. Parse removed lines in git diff -U0 <RANGE> -- app/src/
let diffOut = '';
try {
  diffOut = execFileSync('git', ['diff', '-U0', RANGE, '--', 'app/src/'], {cwd: ROOT, encoding: 'utf8', maxBuffer: 50e6});
} catch (err) {
  console.error(`words-guard: git diff failed for range "${RANGE}": ${err.message}`);
  process.exit(2);
}

// Words moved out of app/src/v2/ into today's logic that the v2 build carries (app/parts-v2.json "logic") are still on the page (Dec 22:
// "results not in yet" went from pages/events.js to the shared CAL.noResults). Only a line this same range ADDED to one of those files
// counts, so an old leftover there still can't hide a deletion.
// And the phrase must have been in none of them when the range began: an old copy on a line edited for another reason shows as "added" (Wren).
const sharedLogic = (() => {
  try {
    const P = JSON.parse(targetRef ? execFileSync('git', ['show', `${targetRef}:app/parts-v2.json`], {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})
      : fs.readFileSync(path.join(ROOT, 'app/parts-v2.json'), 'utf8'));
    return (P.logic || []).map(f => f.replace(/^.*app\/src\//, '').replace(/^src\//, ''));
  } catch (err) { return []; }
})();
const noComments = t => t.replace(/\/\*.*?(\*\/|$)/g, '').replace(/(^|[\s;{}(,])\/\/.*$/, '$1'); // on one line; "https://" is kept
const fromRef = (RANGE.match(/^(.+?)\.\.\.?/) || [, RANGE])[1].trim();
let sharedBefore = '';
for (const f of sharedLogic) try { sharedBefore += execFileSync('git', ['show', `${fromRef}:app/src/${f}`], {cwd: ROOT, encoding: 'utf8', maxBuffer: 50e6, stdio: ['ignore', 'pipe', 'ignore']}).toLowerCase() + '\n'; } catch (err) { /* a new file */ }
let movedToShared = '';
{
  let f = '';
  for (const ln of diffOut.split('\n')) {
    if (ln.startsWith('+++ ')) { f = ln.replace(/^\+\+\+ (b\/)?/, '').trim(); continue; }
    if (!ln.startsWith('+') || !sharedLogic.some(x => f === 'app/src/' + x)) continue;
    const t = ln.slice(1).trimStart();
    if (!t.startsWith('//') && !t.startsWith('*')) movedToShared += noComments(ln.slice(1)).toLowerCase() + '\n';
  }
}

let curFile = '', oldLine = 0;
const touched = []; // {phrase, testLoc, srcLoc, missing}
const seen = new Set();

for (const ln of diffOut.split('\n')) {
  if (ln.startsWith('--- a/')) { curFile = ln.slice(6).trim(); continue; }
  if (ln.startsWith('@@ ')) {
    const m = ln.match(/@@ -(\d+)/);
    oldLine = m ? +m[1] : 0;
    continue;
  }
  if (ln.startsWith('-') && !ln.startsWith('---')) {
    const body = ln.slice(1);
    const trimmed = body.trimStart();
    if (!trimmed.startsWith('//') && !trimmed.startsWith('*')) {
      const low = body.toLowerCase();
      for (const [k, info] of phrases) {
        if (!low.includes(k)) continue;
        const sig = `${k}|${curFile}:${oldLine}`;
        if (seen.has(sig)) continue;
        seen.add(sig);
        const missing = !treeFor(curFile).includes(k) && !(curFile.startsWith('app/src/v2/') && movedToShared.includes(k) && !sharedBefore.includes(k));
        touched.push({phrase: info.phrase, testLoc: info.tests[0], srcLoc: `${curFile}:${oldLine}`, missing});
      }
    }
    oldLine++;
  }
}

let missingCount = 0;
for (const t of touched) {
  console.log(`${t.missing ? 'MISSING  ' : 'kept     '}${t.phrase} | ${t.testLoc} | ${t.srcLoc}`);
  if (t.missing) missingCount++;
}

console.log(`words-guard (${RANGE}): ${touched.length} tested phrase line(s) touched, ${missingCount} missing from app/src`);
process.exit(missingCount ? 1 : 0);
