// Keeps every daily data document under the page's storage limit (262,144 bytes per document) without dropping anything.
// Nov 10: meta/results grew past it (263,734 bytes, about +3 KB a day) and the morning refresh was refused, so the site kept
// yesterday's winning cores and proven teams. Model (229 KB) and events (232 KB) were close behind.
// For each document the refresh writes, if its JSON is over LIMIT (200,000 bytes, leaving room to grow) it is split in two:
// whole top-level keys, or the tail of the biggest array, move to part 2 until part 1 fits. Both parts carry the same
// _part stamp; the page (03-persistence.js metaJoin) joins them back in order. Writes out/split/<doc>.json + <doc>_2.json and
// out/split/index.json (which documents are split, their sizes). The source files are not changed (tests read them as they are).
// Exits 1 (and the Data health step reports it) if a document would need more than two parts.
import fs from 'node:fs';
import path from 'node:path';
const LIMIT = +(process.env.SPLIT_LIMIT || 200000), HARD = +(process.env.SPLIT_HARD || 262144), B = x => Buffer.byteLength(JSON.stringify(x));
const rd = f => { try { return JSON.parse(fs.readFileSync('out/' + f, 'utf8')); } catch (e) { return null; } };
// the page document <- the file the morning refresh reads (same list as the refresh's step 3; results = limitless.json "results")
const DOCS = {results: () => (rd('limitless.json') || {}).results, doubles_tour: () => rd('meta_tour.json'), teams: () => rd('teams.json'), history: () => rd('history.json'),
  model: () => rd('model.json'), doubles: () => rd('meta_ladder.json'), doubles_ingame: () => (d => d && d.via === 'cbd' ? d : null)(rd('meta_ingame.json')) /* Nov 29: Pokémon Champions Battle Data only; an op.gg file is never published */, events: () => rd('events.json'), track: () => rd('track.json'),
  practice: () => rd('practice.json'), weekly: () => rd('weekly.json'), calendar: () => rd('calendar.json'),
  post: () => rd('post.json') /* Nov 18: Mystery Gifts and news (post-news.mjs); about 22 KB, far under the limit */,
  info: () => rd('info.json') /* Nov 25 (Kip job 34 #6): who runs each move, item and Ability (the info sheets); the page asks for meta/info */};
export const DOC_SOURCES = DOCS; /* Nov 25: the public site's deploy (public-site.mjs) writes the same documents as files */
export function split(doc, limit = LIMIT) {
  const a = {...doc}, b = {}; let guard = 0;
  while (B(a) > limit && guard++ < 200) {
    const keys = Object.keys(a).filter(k => k !== '_part').sort((x, y) => B(a[y]) - B(a[x])); const k = keys[0]; if (!k) break;
    const over = B(a) - limit, v = a[k];
    if (Array.isArray(v) && v.length > 1 && B(v) > over) { // move the tail of this array, just enough (binary search: B(prefix) is monotonic in n)
      const target = B(v) - over - 2;
      let lo = Math.max(1, Math.ceil(v.length * over / B(v))), hi = v.length;
      if (lo < hi && B(v.slice(0, v.length - lo)) > target) {
        while (lo < hi) { const mid = (lo + hi) >> 1; if (B(v.slice(0, v.length - mid)) > target) lo = mid + 1; else hi = mid; }
      }
      const n = lo;
      b[k] = v.slice(v.length - n).concat(b[k] || []); a[k] = v.slice(0, v.length - n);
    } else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 1 && B(v) > over) { // move some keys of this object
      const inner = Object.keys(v).sort((x, y) => B(v[y]) - B(v[x])), keep = {...v}, mv = {}; for (const ik of inner) { if (B(keep) <= B(v) - over - 2) break; mv[ik] = keep[ik]; delete keep[ik]; }
      a[k] = keep; b[k] = {...(b[k] || {}), ...mv};
    } else { b[k] = v; delete a[k]; } }
  return {a, b};
}
// the page's join (kept identical to joinParts in app/src/app/03-persistence.js), used here to prove the split loses nothing
export function join(a, b) { const o = {...a}; for (const k of Object.keys(b)) { if (k === '_part' || k === '__proto__') continue; /* Kip job 36 A #9 */ const x = o[k], y = b[k]; o[k] = Array.isArray(x) && Array.isArray(y) ? x.concat(y) : x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) ? {...x, ...y} : y; } delete o._part; return o; }
// same content regardless of key order (moving a key to part 2 changes where it sits in the object, not what it holds)
export const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v);
if (process.argv[1] && process.argv[1].endsWith('split-docs.mjs')) {
  fs.mkdirSync('out/split', {recursive: true});
  let prevIndex = null; try { prevIndex = JSON.parse(fs.readFileSync('out/split/index.json', 'utf8')); } catch (e) {}
  const tmpDir = fs.mkdtempSync(path.join('out', '.split-tmp-'));
  const index = {limit: LIMIT, hard: HARD, made: new Date().toISOString(), split: {}, sizes: {}}; let bad = 0;
  try {
    for (const [name, get] of Object.entries(DOCS)) { const doc = get(); if (!doc || typeof doc !== 'object') continue; const n = B(doc); index.sizes[name] = n;
      if (n <= LIMIT) {
        fs.rmSync(`out/split/${name}.json`, {force: true}); fs.rmSync(`out/split/${name}_2.json`, {force: true});
        continue; }
      const {a, b} = split(doc), id = `${name}-${index.made}`; a._part = {id, n: 1}; b._part = {id, n: 2};
      const same = canon(join(a, b)) === canon(doc), sa = B(a), sb = B(b);
      if (!same || sa > HARD || sb > HARD) {
        bad++; console.log(`::error::split-docs: ${name} (${n} bytes) can't be split into two parts that fit (${sa} + ${sb}, joins back the same: ${same})`);
        if (fs.existsSync(`out/split/${name}.json`) && fs.existsSync(`out/split/${name}_2.json`) && prevIndex && prevIndex.split && prevIndex.split[name]) {
          index.split[name] = prevIndex.split[name]; }
        continue; }
      const p1 = path.join(tmpDir, `${name}.json`), p2 = path.join(tmpDir, `${name}_2.json`);
      fs.writeFileSync(p1, JSON.stringify(a)); fs.writeFileSync(p2, JSON.stringify(b));
      fs.renameSync(p1, `out/split/${name}.json`); fs.renameSync(p2, `out/split/${name}_2.json`);
      index.split[name] = {bytes: n, parts: [sa, sb]}; console.log(`split-docs: ${name} ${n} bytes -> ${sa} + ${sb} (joins back identical)`); }
    const idxTmp = path.join(tmpDir, 'index.json');
    fs.writeFileSync(idxTmp, JSON.stringify(index, null, 1));
    fs.renameSync(idxTmp, 'out/split/index.json');
  } finally { fs.rmSync(tmpDir, {recursive: true, force: true}); }
  if (!Object.keys(index.split).length) console.log('split-docs: every document fits in one part');
  process.exit(bad ? 1 : 0);
}
