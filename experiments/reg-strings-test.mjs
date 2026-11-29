// Job 106 fail-first test: verifies no visible UI file in app/src/**, app/build.mjs,
// app/static-pages.mjs, or public-site.mjs hard-codes "Reg M-C" / "Regulation M-C"
// where it would fail to switch when out/reg.json says M-D; and verifies regInfo()/regName()/regId()
// switch cleanly to Reg M-D when META.reg comes from an M-D out/reg.json. Pure Node (no browser).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (/\.(js|mjs|html)$/.test(e.name)) acc.push(p);
  }
  return acc;
}

// Strip block and line comments for JS files while preserving line numbers
function stripJsComments(src) {
  let out = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  out = out.replace(/(^|[^:\\])\/\/[^\n]*/g, (m, p) => p + ' '.repeat(m.length - p.length));
  return out;
}

const files = [
  ...walk(path.join(ROOT, 'app/src/app')),
  ...walk(path.join(ROOT, 'app/src/v2')),
  path.join(ROOT, 'app/src/body.html'),
  path.join(ROOT, 'app/build.mjs'),
  path.join(ROOT, 'app/static-pages.mjs'),
  path.join(ROOT, 'public-site.mjs')
];

// Pattern for visible regulation labels hard-coded to M-C (ASCII or Unicode hyphen, any case)
const HARDCODED_RE = /\bReg(?:ulation(?:\s+Set)?)?\s+M[-‑–]C\b/i;

// Known non-bug exceptions:
// - app/src/body.html:59 (#sideFoot) and :71 (#eyebrow): initial SSR placeholders overwritten at runtime by 02-set-data.js:143 and 08-render-all.js:111
// - app/src/body.html:277 (<span id="ratingRegHint">Regulation M-C</span>): initial placeholder overwritten at runtime by 08-render-all.js
// - app/src/v2/shell.js:332,337: M-C -> M-D countdown banner ("M-C ends ..."), gated on r.id === 'M-C' && now < stMs
const DYNAMIC_HTML_IDS = new Set(['sideFoot', 'eyebrow', 'ratingRegHint']);

const hits = [];
for (const fp of files) {
  const rel = path.relative(ROOT, fp).split(path.sep).join('/');
  const raw = fs.readFileSync(fp, 'utf8');
  const text = fp.endsWith('.html') ? raw : stripJsComments(raw);
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    if (!HARDCODED_RE.test(line)) return;
    if (rel === 'app/src/body.html') {
      const m = line.match(/id="(sideFoot|eyebrow|ratingRegHint)"/);
      if (m && DYNAMIC_HTML_IDS.has(m[1])) return;
    }
    hits.push(`${rel}:${idx + 1}: ${line.trim().slice(0, 110)}`);
  });
}

ok(hits.length === 0, `1. no hard-coded non-switching "Reg M-C" / "Regulation M-C" in UI/build files (found ${hits.length})`);
for (const h of hits) console.log('        -> ' + h);

// 2. Verify regInfo()/regId()/regName() switch to M-D when out/reg.json has id: 'M-D'
{
  const src = fs.readFileSync(path.join(ROOT, 'app/src/app/24-sheet-data.js'), 'utf8');
  const fnBlock = src.slice(src.indexOf('const PAGE_REG'), src.indexOf('// ---------- moved from 25-ratings-page.js'));
  const ctx = {META: {reg: {id: 'M-D', since: '2026-12-02'}, perf: {reg: {id: 'M-D', since: '2026-12-02'}}}, esc: s => String(s)};
  vm.createContext(ctx);
  vm.runInContext(fnBlock, ctx);
  ok(ctx.regId() === 'M-D' && ctx.regName() === 'Reg M-D' && /Reg M-D/.test(ctx.regNote()),
    `2. regId()/regName()/regNote() switch to Reg M-D from M-D out/reg.json (got ${ctx.regName()})`);
}

// 3. Verify 08-render-all.js updates #ratingRegHint alongside #eyebrow when rendering with M-D
{
  const renderSrc = fs.readFileSync(path.join(ROOT, 'app/src/app/08-render-all.js'), 'utf8');
  const bodySrc = fs.readFileSync(path.join(ROOT, 'app/src/body.html'), 'utf8');
  const hasSpan = /id="ratingRegHint"/.test(bodySrc);
  const updatesSpan = /ratingRegHint/.test(renderSrc);
  ok(hasSpan && updatesSpan, `3. body.html ratings hint uses #ratingRegHint updated dynamically by 08-render-all.js (span=${hasSpan}, updater=${updatesSpan})`);
}

console.log(`reg-strings-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
