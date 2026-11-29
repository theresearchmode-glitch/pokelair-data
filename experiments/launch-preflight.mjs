// Launch-morning go/no-go preflight check (Job 103).
// Usage:
//   node experiments/launch-preflight.mjs [--site-dir=site] [--out-dir=out] [--skip-build] [--now=ISO]
// Steps:
//   (1) Builds the public site via `node public-site.mjs <site-dir>` (unless --skip-build)
//   (2) Checks robots.txt, sitemap.xml URL count & built pages, _headers CSP on every .html,
//       and ensures no page.html / test.html / *-test.html / *.map / preview.json exist in site/
//   (3) Prints the age in hours of every out/*.json 'updated' stamp and flags any over its health.mjs limit
//   (4) Prints GO (exit 0) or NO-GO with reasons (exit 1).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const argVal = pfx => { const a = args.find(x => x.startsWith(pfx)); return a ? a.slice(pfx.length) : null; };
const SKIP_BUILD = args.includes('--skip-build');
const SITE_DIR = path.resolve(ROOT, argVal('--site-dir=') || 'site');
const OUT_DIR = path.resolve(ROOT, argVal('--out-dir=') || 'out');
const NOW_ARG = argVal('--now=');
const NOW = NOW_ARG ? Date.parse(NOW_ARG) : Date.now();
if (isNaN(NOW)) { console.error(`launch-preflight: invalid --now value "${NOW_ARG}"`); process.exit(1); }

const HOUR = 3600e3;
const reasons = [];

// 1) Build public site (unless --skip-build)
if (!SKIP_BUILD) {
  console.log(`1. Building public site -> ${path.relative(ROOT, SITE_DIR) || SITE_DIR} ...`);
  const env = {...process.env};
  if (!SITE_DIR.startsWith(ROOT + path.sep)) env.PUBLIC_SITE_ANYWHERE = '1';
  const r = spawnSync(process.execPath, [path.join(ROOT, 'public-site.mjs'), SITE_DIR], {cwd: ROOT, env, encoding: 'utf8'});
  if (r.status !== 0) {
    reasons.push(`public-site build failed (exit ${r.status}): ${((r.stderr || r.stdout || '').trim().split('\n').pop() || 'unknown error')}`);
  } else {
    console.log('   ' + ((r.stdout || '').trim().split('\n').pop() || 'public-site ok'));
  }
} else {
  console.log(`1. Build skipped (--skip-build); checking ${SITE_DIR}`);
}

// Helper: recursively walk a directory returning POSIX relative paths
function walkFiles(dir, base = dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(full, base, acc);
    else acc.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return acc;
}

// Helper: parse Cloudflare _headers into [{pattern, headers: Map<lowerKey, val>}]
function parseHeaders(txt) {
  const rules = [];
  let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { cur = {pattern: line.trim(), headers: new Map()}; rules.push(cur); }
    else if (cur) {
      const idx = line.indexOf(':');
      if (idx > 0) cur.headers.set(line.slice(0, idx).trim().toLowerCase(), line.slice(idx + 1).trim());
    }
  }
  return rules;
}

function matchHeaderPattern(pattern, urlPath) {
  if (pattern === '/*' || pattern === '*') return true;
  if (pattern.endsWith('/*')) return urlPath.startsWith(pattern.slice(0, -1));
  if (pattern.includes('*')) {
    const re = new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
    return re.test(urlPath);
  }
  return urlPath === pattern;
}

function cspFor(rules, relHtml) {
  const urlPath = '/' + relHtml;
  const altPath = relHtml === 'index.html' ? '/' : '/' + relHtml.replace(/\.html$/, '');
  let csp = '';
  for (const r of rules) {
    if (matchHeaderPattern(r.pattern, urlPath) || matchHeaderPattern(r.pattern, altPath)) {
      if (r.headers.has('content-security-policy')) csp = r.headers.get('content-security-policy');
    }
  }
  return csp;
}

// 2) Check site/ files
console.log('2. Checking public site files ...');
if (!fs.existsSync(SITE_DIR)) {
  reasons.push(`site directory missing: ${SITE_DIR}`);
} else {
  const allFiles = walkFiles(SITE_DIR);
  const fileSet = new Set(allFiles);
  const htmlFiles = allFiles.filter(f => f.endsWith('.html')).sort();

  // 2a. robots.txt
  const robotsPath = path.join(SITE_DIR, 'robots.txt');
  if (!fs.existsSync(robotsPath)) {
    reasons.push('robots.txt missing in site/');
  } else {
    const rb = fs.readFileSync(robotsPath, 'utf8');
    if (!/User-agent:\s*\*/i.test(rb)) reasons.push('robots.txt missing "User-agent: *"');
    if (!/Allow:\s*\//i.test(rb)) reasons.push('robots.txt missing "Allow: /"');
    if (/^\s*Disallow:\s*\/\s*$/im.test(rb)) reasons.push('robots.txt blocks crawlers with "Disallow: /"');
    if (!/Sitemap:\s*https:\/\/nastyplot\.org\/sitemap\.xml/i.test(rb)) reasons.push('robots.txt missing "Sitemap: https://nastyplot.org/sitemap.xml"');
    console.log('   robots.txt: checked');
  }

  // 2b. sitemap.xml
  const smPath = path.join(SITE_DIR, 'sitemap.xml');
  if (!fs.existsSync(smPath)) {
    reasons.push('sitemap.xml missing in site/');
  } else {
    const sm = fs.readFileSync(smPath, 'utf8');
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
    let missingPages = 0;
    for (const loc of locs) {
      let p = '';
      try { p = new URL(loc).pathname; } catch (e) { missingPages++; continue; }
      const clean = p.replace(/^\/+/, '').replace(/\/+$/, '');
      const candidates = !clean ? ['index.html'] : [clean, `${clean}.html`, `${clean}/index.html`];
      if (!candidates.some(c => fileSet.has(c))) {
        missingPages++;
        if (missingPages <= 5) reasons.push(`sitemap.xml URL missing built page: ${loc}`);
      }
    }
    if (!locs.length) reasons.push('sitemap.xml has 0 <loc> URLs');
    else if (missingPages > 5) reasons.push(`sitemap.xml has ${missingPages} URLs missing built pages`);
    console.log(`   sitemap.xml: ${locs.length} URLs (${missingPages} missing)`);
  }

  // 2c. _headers CSP on every .html
  const hdrPath = path.join(SITE_DIR, '_headers');
  if (!fs.existsSync(hdrPath)) {
    reasons.push('_headers missing in site/');
  } else {
    const rules = parseHeaders(fs.readFileSync(hdrPath, 'utf8'));
    let noCsp = 0, badHash = 0;
    for (const f of htmlFiles) {
      const csp = cspFor(rules, f);
      if (!csp) {
        noCsp++;
        if (noCsp <= 5) reasons.push(`_headers missing Content-Security-Policy for ${f}`);
        continue;
      }
      const html = fs.readFileSync(path.join(SITE_DIR, f), 'utf8');
      for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const attrs = m[1] || '', body = m[2] || '';
        if (/\bsrc\s*=/i.test(attrs)) continue;
        const tm = attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i);
        if (tm && !/^(text\/javascript|application\/javascript|module)$/i.test(tm[1])) continue;
        if (!body) continue;
        const hash = `'sha256-${crypto.createHash('sha256').update(body).digest('base64')}'`;
        if (!csp.includes(hash)) {
          badHash++;
          if (badHash <= 5) reasons.push(`_headers CSP missing inline script hash ${hash} for ${f}`);
        }
      }
    }
    console.log(`   _headers CSP: ${htmlFiles.length} HTML files checked (${noCsp} without CSP, ${badHash} missing inline script hashes)`);
  }

  // 2d. No stray test/internal HTML or source maps in site/
  const stray = allFiles.filter(f => {
    const base = path.basename(f);
    return base === 'page.html' || base === 'test.html' || /-test\.html$/i.test(base) || base.endsWith('.map') || base === 'preview.json';
  });
  for (const s of stray) reasons.push(`stray file in site/: ${s}`);
  console.log(`   stray files check: ${stray.length} found`);
}

// 3) Age in hours of every out/*.json 'updated' stamp vs health.mjs limits
console.log('3. Checking out/*.json freshness (age in hours vs health.mjs limits) ...');
// [relPath, maxAgeDays, dateExtractor, optional]
const DATA_CHECKS = [
  ['limitless.json', 2, d => d.updated, false],
  ['meta_tour.json', 2, d => d.updated, false],
  ['teams.json', 2, d => d.updated, false],
  ['matches.json', 2, d => d.updated, false],
  ['history.json', 2, d => Array.isArray(d.days) && d.days.length ? d.days[d.days.length - 1].d : d.updated, false],
  ['model.json', 2, d => d.updated, false],
  ['meta_ingame.json', 9999, d => d.updated, false],
  ['meta_ladder.json', 40, d => d.month || d.updated, false],
  ['events.json', 3, d => d.updated, false],
  ['official.json', 3, d => d.updated, false],
  ['perf.json', 2, d => d.updated, false],
  ['practice.json', 4, d => d.updated, false],
  ['replays.json', 4, d => d.updated, true],
  ['replays_bo3.json', 4, d => d.updated, true],
  ['weekly.json', 2, d => d.updated, false],
  ['calendar.json', 3, d => d.checked || d.updated, false],
  ['track.json', 2, d => d.updated, false],
  ['sources.json', 2, d => d.updated, false],
  ['crosscheck.json', 2, d => d.updated, false],
  ['ratings_log.json', 2, d => d.updated, false],
  ['scoreboard.json', 3, d => d.updated, false],
  ['reg.json', 2, d => d.checked, true],
  ['regstate.json', 2, d => d.updated, true],
  ['post.json', 2, d => d.ran, true],
  ['split/index.json', 2, d => d.made, true]
];

function ageHours(v) {
  const s = String(v || '');
  if (!s) return NaN;
  if (/^\d{4}-\d{2}$/.test(s)) {
    const [y, m] = s.split('-').map(Number);
    return (NOW - Date.UTC(y, m, 1)) / HOUR; // matches health.mjs:26 (age past end of month)
  }
  const t = Date.parse(s.length === 10 ? s + 'T12:00:00Z' : s);
  return isNaN(t) ? NaN : (NOW - t) / HOUR;
}

const checkedSet = new Set();
for (const [rel, maxDays, pick, optional] of DATA_CHECKS) {
  checkedSet.add(rel);
  const fp = path.join(OUT_DIR, rel);
  if (!fs.existsSync(fp)) {
    if (!optional) {
      reasons.push(`out/${rel}: missing`);
      console.log(`   ${rel.padEnd(22)} MISSING (limit ${maxDays * 24}h)`);
    }
    continue;
  }
  let doc;
  try { doc = JSON.parse(fs.readFileSync(fp, 'utf8')); } catch (e) {
    reasons.push(`out/${rel}: unreadable JSON (${e.message})`);
    console.log(`   ${rel.padEnd(22)} UNREADABLE`);
    continue;
  }
  const stamp = pick(doc);
  const h = ageHours(stamp);
  const limH = maxDays * 24;
  const ok = !isNaN(h) && h <= limH;
  const hStr = isNaN(h) ? 'no-date' : `${h.toFixed(1)}h`;
  const limStr = maxDays >= 9999 ? 'paused' : `${limH}h`;
  console.log(`   ${rel.padEnd(22)} ${String(stamp || '-').slice(0, 19).padEnd(20)} ${hStr.padStart(8)} / ${limStr.padEnd(7)} ${ok ? 'OK' : 'STALE'}`);
  if (!ok) reasons.push(`out/${rel}: ${isNaN(h) ? 'no date' : `${h.toFixed(1)}h old (limit ${limH}h)`}`);
  // out/post.json: 'ran' is the daily news run (checked above); 'checked' is the manual gift list check (> 7d = warning only, not NO-GO)
  if (rel === 'post.json' && doc && doc.checked) {
    const chH = ageHours(doc.checked);
    if (!isNaN(chH) && chH > 7 * 24) {
      console.log(`   WARNING: out/post.json gift list checked ${String(doc.checked).slice(0, 10)} (${(chH / 24).toFixed(1)}d / ${chH.toFixed(1)}h old; > 7d)`);
    }
  }
}

// Also report any extra out/*.json files with a top-level 'updated' stamp (informational)
if (fs.existsSync(OUT_DIR)) {
  for (const e of fs.readdirSync(OUT_DIR)) {
    if (!e.endsWith('.json') || checkedSet.has(e)) continue;
    try {
      const d = JSON.parse(fs.readFileSync(path.join(OUT_DIR, e), 'utf8'));
      if (d && typeof d.updated === 'string') {
        const h = ageHours(d.updated);
        console.log(`   ${e.padEnd(22)} ${d.updated.slice(0, 19).padEnd(20)} ${(isNaN(h) ? '?' : h.toFixed(1) + 'h').padStart(8)} / info`);
      }
    } catch (err) {}
  }
}

// 4) Verdict
if (reasons.length) {
  console.log('\nReasons:');
  for (const r of reasons) console.log('  - ' + r);
  console.log(`NO-GO (${reasons.length} issue${reasons.length === 1 ? '' : 's'})`);
  process.exit(1);
}
console.log('GO');
process.exit(0);
