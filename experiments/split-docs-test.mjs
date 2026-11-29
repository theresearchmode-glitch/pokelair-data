// Fail-first test for M17 (outside audit M-11):
// 1) When a document fails to split (bad > 0), split-docs.mjs must keep yesterday's out/split/<name>*.json
//    instead of wiping out/split/ first, while still swapping in documents that succeeded.
// 2) Binary-search split() produces byte-identical output to linear n++ split() on today's out/ and on uneven arrays.
// Usage: node experiments/split-docs-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {split, join, canon} from '../split-docs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'split-docs.mjs');

let passes = 0, fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

// Reference linear n++ split (exact pre-M17 algorithm) to verify byte-identical output
const B = x => Buffer.byteLength(JSON.stringify(x));
function linearSplit(doc, limit = 200000) {
  const a = {...doc}, b = {}; let guard = 0;
  while (B(a) > limit && guard++ < 200) {
    const keys = Object.keys(a).filter(k => k !== '_part').sort((x, y) => B(a[y]) - B(a[x])); const k = keys[0]; if (!k) break;
    const over = B(a) - limit, v = a[k];
    if (Array.isArray(v) && v.length > 1 && B(v) > over) {
      let n = Math.max(1, Math.ceil(v.length * over / B(v)));
      while (n < v.length && B(v.slice(0, v.length - n)) > B(v) - over - 2) n++;
      b[k] = v.slice(v.length - n).concat(b[k] || []); a[k] = v.slice(0, v.length - n);
    } else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 1 && B(v) > over) {
      const inner = Object.keys(v).sort((x, y) => B(v[y]) - B(v[x])), keep = {...v}, mv = {};
      for (const ik of inner) { if (B(keep) <= B(v) - over - 2) break; mv[ik] = keep[ik]; delete keep[ik]; }
      a[k] = keep; b[k] = {...(b[k] || {}), ...mv};
    } else { b[k] = v; delete a[k]; }
  }
  return {a, b};
}

// 1. Failed document keeps yesterday's out/split/<name>*.json while succeeding doc swaps in
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'm17-split-'));
try {
  fs.mkdirSync(path.join(tmp, 'out/split'), {recursive: true});
  const oldP1 = '{"yesterday":1,"_part":{"id":"results-old","n":1}}';
  const oldP2 = '{"yesterday":2,"_part":{"id":"results-old","n":2}}';
  fs.writeFileSync(path.join(tmp, 'out/split/results.json'), oldP1);
  fs.writeFileSync(path.join(tmp, 'out/split/results_2.json'), oldP2);
  fs.writeFileSync(path.join(tmp, 'out/split/index.json'), JSON.stringify({
    limit: 200000, hard: 262144, made: '2026-11-27T00:00:00.000Z',
    split: {results: {bytes: 250000, parts: [150000, 100000]}}, sizes: {results: 250000},
  }));

  // Fake huge results (> 2 * 262144 bytes) that CANNOT fit in two parts
  const hugeArr = Array.from({length: 600}, (_, i) => ({id: i, pad: 'x'.repeat(1000)}));
  fs.writeFileSync(path.join(tmp, 'out/limitless.json'), JSON.stringify({results: {items: hugeArr}}));

  // Valid over-LIMIT doc (model.json ~250 KB) that CAN split cleanly into two parts
  const okArr = Array.from({length: 250}, (_, i) => ({id: i, pad: 'y'.repeat(1000)}));
  fs.writeFileSync(path.join(tmp, 'out/model.json'), JSON.stringify({rows: okArr}));

  const r = spawnSync(process.execPath, [SCRIPT], {cwd: tmp, encoding: 'utf8'});
  ok(r.status === 1, `split-docs exits 1 when a doc fails to split (status=${r.status})`);

  const p1Exists = fs.existsSync(path.join(tmp, 'out/split/results.json'));
  const p2Exists = fs.existsSync(path.join(tmp, 'out/split/results_2.json'));
  const p1Same = p1Exists && fs.readFileSync(path.join(tmp, 'out/split/results.json'), 'utf8') === oldP1;
  const p2Same = p2Exists && fs.readFileSync(path.join(tmp, 'out/split/results_2.json'), 'utf8') === oldP2;
  ok(p1Same && p2Same, `failed doc keeps yesterday's out/split/results*.json untouched (p1=${p1Same}, p2=${p2Same})`);

  const m1Exists = fs.existsSync(path.join(tmp, 'out/split/model.json'));
  const m2Exists = fs.existsSync(path.join(tmp, 'out/split/model_2.json'));
  ok(m1Exists && m2Exists, `succeeding doc model.json swapped into out/split/ (m1=${m1Exists}, m2=${m2Exists})`);

  const idx = JSON.parse(fs.readFileSync(path.join(tmp, 'out/split/index.json'), 'utf8'));
  ok(!!idx.split.results && !!idx.split.model, `index.json keeps failed doc's old split entry and adds succeeded doc (keys=${Object.keys(idx.split).join(',')})`);
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}

// 2. Binary search in split() matches linearSplit() byte-for-byte on uneven arrays and on all real out/ docs
const uneven = {items: Array.from({length: 400}, (_, i) => ({i, s: 'z'.repeat(i < 50 ? 2000 : 300)}))};
const sNew = split(uneven, 200000);
const sOld = linearSplit(uneven, 200000);
ok(JSON.stringify(sNew.a) === JSON.stringify(sOld.a) && JSON.stringify(sNew.b) === JSON.stringify(sOld.b) && canon(join(sNew.a, sNew.b)) === canon(uneven),
  'split() matches linear n++ split() byte-for-byte on uneven array and joins back identical');

let realChecked = 0, realDiffs = 0;
for (const f of ['limitless.json', 'meta_tour.json', 'teams.json', 'history.json', 'model.json', 'meta_ladder.json', 'meta_ingame.json', 'events.json', 'track.json', 'practice.json', 'weekly.json', 'calendar.json', 'post.json', 'info.json']) {
  const full = path.join(ROOT, 'out', f);
  if (!fs.existsSync(full)) continue;
  let doc = JSON.parse(fs.readFileSync(full, 'utf8'));
  if (f === 'limitless.json') doc = doc.results;
  if (!doc || typeof doc !== 'object') continue;
  const lim = Math.min(200000, Math.max(5000, Math.floor(B(doc) * 0.6)));
  const a1 = split(doc, lim), a2 = linearSplit(doc, lim);
  realChecked++;
  if (JSON.stringify(a1.a) !== JSON.stringify(a2.a) || JSON.stringify(a1.b) !== JSON.stringify(a2.b)) realDiffs++;
}
ok(realChecked > 0 && realDiffs === 0, `split() matches linear n++ split() byte-for-byte on ${realChecked} real out/ docs (diffs=${realDiffs})`);

// 3. Check binary search is actually used in split-docs.mjs (no linear n++ loop)
const src = fs.readFileSync(SCRIPT, 'utf8');
ok(!/while\s*\(\s*n\s*<\s*v\.length/.test(src), 'split-docs.mjs replaces linear while (n < v.length ...) n++ with binary search');

console.log(`\nsplit-docs-test: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
