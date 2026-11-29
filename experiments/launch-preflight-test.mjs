// Job 103 test: verifies experiments/launch-preflight.mjs prints GO (exit 0) on a clean
// copy and NO-GO (exit 1) on purpose for a stale out/*.json file, a stray test.html/page.html,
// and missing CSP / broken robots.txt / missing sitemap page. Pure Node (no browser).
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'experiments/launch-preflight.mjs');
const NOW_ISO = '2026-12-01T15:00:00.000Z';
const FRESH_ISO = '2026-12-01T12:00:00.000Z'; // 3h old
const FRESH_DAY = '2026-12-01';
const STALE_ISO = '2026-11-28T12:00:00.000Z'; // 75h old (> 48h limit)

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function makeCleanCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'preflight-test-'));
  const siteDir = path.join(dir, 'site');
  const outDir = path.join(dir, 'out');
  fs.mkdirSync(path.join(siteDir, 'pokemon'), {recursive: true});
  fs.mkdirSync(path.join(outDir, 'split'), {recursive: true});

  const inlineBody = 'window.__ok=1;';
  const hash = `'sha256-${crypto.createHash('sha256').update(inlineBody).digest('base64')}'`;
  const html = `<!doctype html><html><head><title>NastyPlot</title></head><body><script>${inlineBody}</script></body></html>`;
  fs.writeFileSync(path.join(siteDir, 'index.html'), html);
  fs.writeFileSync(path.join(siteDir, '404.html'), '<!doctype html><html><body>404</body></html>');
  fs.writeFileSync(path.join(siteDir, 'pokemon/garchomp.html'), '<!doctype html><html><body>Garchomp</body></html>');
  fs.writeFileSync(path.join(siteDir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://nastyplot.org/sitemap.xml\n');
  fs.writeFileSync(path.join(siteDir, 'sitemap.xml'),
    '<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>https://nastyplot.org/</loc></url><url><loc>https://nastyplot.org/pokemon/garchomp</loc></url></urlset>\n');
  fs.writeFileSync(path.join(siteDir, '_headers'),
    `/*\n  Content-Security-Policy: default-src 'self'; script-src 'self' ${hash}\n`);

  const updatedFiles = [
    'limitless.json', 'meta_tour.json', 'teams.json', 'matches.json', 'model.json',
    'meta_ingame.json', 'events.json', 'official.json', 'perf.json', 'practice.json',
    'replays.json', 'replays_bo3.json', 'weekly.json', 'track.json', 'sources.json',
    'crosscheck.json', 'ratings_log.json', 'scoreboard.json', 'regstate.json'
  ];
  for (const f of updatedFiles) fs.writeFileSync(path.join(outDir, f), JSON.stringify({updated: FRESH_ISO}));
  fs.writeFileSync(path.join(outDir, 'history.json'), JSON.stringify({days: [{d: FRESH_DAY}]}));
  fs.writeFileSync(path.join(outDir, 'meta_ladder.json'), JSON.stringify({month: '2026-11', updated: FRESH_ISO}));
  fs.writeFileSync(path.join(outDir, 'calendar.json'), JSON.stringify({checked: FRESH_DAY, updated: FRESH_ISO}));
  fs.writeFileSync(path.join(outDir, 'reg.json'), JSON.stringify({checked: FRESH_DAY}));
  fs.writeFileSync(path.join(outDir, 'post.json'), JSON.stringify({ran: FRESH_ISO}));
  fs.writeFileSync(path.join(outDir, 'split/index.json'), JSON.stringify({made: FRESH_ISO}));

  return {dir, siteDir, outDir};
}

function runPreflight(siteDir, outDir) {
  return spawnSync(process.execPath, [
    SCRIPT, '--skip-build', `--site-dir=${siteDir}`, `--out-dir=${outDir}`, `--now=${NOW_ISO}`
  ], {cwd: ROOT, encoding: 'utf8', timeout: 15000});
}

const dirs = [];
try {
  // 1. Clean copy -> GO (exit 0)
  {
    const {dir, siteDir, outDir} = makeCleanCopy(); dirs.push(dir);
    const r = runPreflight(siteDir, outDir);
    const last = (r.stdout || '').trim().split('\n').pop();
    ok(r.status === 0 && last === 'GO', `1. clean copy prints GO (exit=${r.status}, last=${JSON.stringify(last)})`);
  }

  // 2. Stale file (out/limitless.json 75h old > 48h limit) -> NO-GO (exit 1)
  {
    const {dir, siteDir, outDir} = makeCleanCopy(); dirs.push(dir);
    fs.writeFileSync(path.join(outDir, 'limitless.json'), JSON.stringify({updated: STALE_ISO}));
    const r = runPreflight(siteDir, outDir);
    const last = (r.stdout || '').trim().split('\n').pop();
    ok(r.status === 1 && /^NO-GO/.test(last) && /out\/limitless\.json:.*75\.0h old/.test(r.stdout),
      `2. stale out/limitless.json triggers NO-GO (exit=${r.status}, last=${JSON.stringify(last)})`);
  }

  // 3. Stray test.html and page.html in site/ -> NO-GO (exit 1)
  {
    const {dir, siteDir, outDir} = makeCleanCopy(); dirs.push(dir);
    fs.writeFileSync(path.join(siteDir, 'test.html'), '<!doctype html><html><body>test</body></html>');
    fs.writeFileSync(path.join(siteDir, 'page.html'), '<!doctype html><html><body>old</body></html>');
    fs.writeFileSync(path.join(siteDir, 'calc-test.html'), '<!doctype html><html><body>calc</body></html>');
    const r = runPreflight(siteDir, outDir);
    const last = (r.stdout || '').trim().split('\n').pop();
    ok(r.status === 1 && /^NO-GO/.test(last) && /stray file in site\/: test\.html/.test(r.stdout) && /stray file in site\/: page\.html/.test(r.stdout) && /stray file in site\/: calc-test\.html/.test(r.stdout),
      `3. stray test.html / page.html / calc-test.html triggers NO-GO (exit=${r.status}, last=${JSON.stringify(last)})`);
  }

  // 4. Missing inline CSP hash, broken robots.txt, and missing sitemap page -> NO-GO (exit 1)
  {
    const {dir, siteDir, outDir} = makeCleanCopy(); dirs.push(dir);
    fs.writeFileSync(path.join(siteDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
    fs.writeFileSync(path.join(siteDir, '_headers'), '/*\n  Content-Security-Policy: default-src \'self\'\n');
    fs.unlinkSync(path.join(siteDir, 'pokemon/garchomp.html'));
    const r = runPreflight(siteDir, outDir);
    const last = (r.stdout || '').trim().split('\n').pop();
    ok(r.status === 1 && /^NO-GO/.test(last) && /Disallow: \//.test(r.stdout) && /missing built page/.test(r.stdout) && /missing inline script hash/.test(r.stdout),
      `4. broken robots.txt + missing sitemap page + missing CSP hash triggers NO-GO (exit=${r.status}, last=${JSON.stringify(last)})`);
  }

  // 5. out/post.json: fresh ran + checked > 7 days old -> WARNING only (still GO); stale ran -> NO-GO
  {
    const {dir, siteDir, outDir} = makeCleanCopy(); dirs.push(dir);
    fs.writeFileSync(path.join(outDir, 'post.json'), JSON.stringify({ran: FRESH_ISO, checked: '2026-11-18T02:21:50Z'}));
    const rWarn = runPreflight(siteDir, outDir);
    const lastW = (rWarn.stdout || '').trim().split('\n').pop();
    ok(rWarn.status === 0 && lastW === 'GO' && /WARNING: out\/post\.json gift list checked/.test(rWarn.stdout),
      `5a. post.json with fresh ran and checked > 7d warns but stays GO (exit=${rWarn.status}, last=${JSON.stringify(lastW)})`);

    fs.writeFileSync(path.join(outDir, 'post.json'), JSON.stringify({ran: STALE_ISO, checked: FRESH_ISO}));
    const rStale = runPreflight(siteDir, outDir);
    const lastS = (rStale.stdout || '').trim().split('\n').pop();
    ok(rStale.status === 1 && /^NO-GO/.test(lastS) && /out\/post\.json:.*75\.0h old/.test(rStale.stdout),
      `5b. post.json with stale ran triggers NO-GO (exit=${rStale.status}, last=${JSON.stringify(lastS)})`);
  }
} finally {
  for (const d of dirs) fs.rmSync(d, {recursive: true, force: true});
}

console.log(`launch-preflight-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
