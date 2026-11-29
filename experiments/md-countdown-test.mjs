// Reg M-D countdown line on Home (readiness check, Nov 29): the two holes found with Playwright clocks.
//  A. The public build prerenders Home's first screen at build time (build.mjs, V2.preBlock screenOnly). The line used to be built
//     there in the build machine's zone (UTC on GitHub) with no label and a relative day ("M-C ends Dec 2, 1:59 AM (in 3 days)"),
//     which Google and the first paint saw, and which went stale between deploys. Now the prerender says a fixed, zone-labelled
//     time ("M-C ends Dec 1, 8:59 PM ET"); the script puts the visitor's local form in once it runs.
//     Check: build the public site with its prerender clock set to Nov 29 (NP_PRERENDER_NOW), then read every built .html page
//     (scripts left out): no "(in N days)", "(today)", "(tomorrow)", "arrives today/tomorrow", "in N days." in that line, and every
//     "M-C ends <time>" carries a zone label; and Home does carry the labelled line (so the check can fail).
//  B. A page left open across 02:00 UTC switches by itself: opened at 01:58:30Z, 3 minutes later the line says "Reg M-D has started"
//     and the headline "for Reg M-D."; at 01:59:30Z (the minute after M-C's last minute) the "coming ... (today)" line still shows.
//     Claude build (--v2 --preview-data, test hook on), browser clock by page.clock, zone America/New_York.
// app/dist is put back as it was at the end (other CI steps read it).
//   node experiments/md-countdown-test.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DIST = path.join(ROOT, 'app/dist');
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };
const build = (args, env = {}) => { const r = spawnSync(process.execPath, ['app/build.mjs', ...args], {cwd: ROOT, encoding: 'utf8', env: {...process.env, ...env}});
  if (r.status !== 0) { console.log(r.stdout, r.stderr); throw new Error('build failed: ' + args.join(' ')); } return r.stdout; };
const keep = fs.existsSync(DIST) ? fs.mkdtempSync(path.join(os.tmpdir(), 'np-mdc-dist-')) : null;
if (keep) fs.cpSync(DIST, keep, {recursive: true});
try {
  // ---- A. the public prerender
  console.log('A. public build, prerender clock Nov 29 15:00 UTC');
  build(['--v2', '--split', '--one-art-size', '--art=../src/v2/art/', '--public'], {NP_PRERENDER_NOW: '2026-11-29T15:00:00Z'});
  const pages = []; const walk = d => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) pages.push(p); } }; walk(DIST);
  const rel = /\((?:in \d+ days?|today|tomorrow)\)|Reg M-D (?:arrives (?:today|tomorrow)|in \d+ days?)\./, bare = /M-C ends ([A-Z][a-z]{2} \d{1,2}, \d{1,2}:\d{2}\s?[AP]M)(?! (?:ET|EST|EDT|UTC|PT|PST|GMT)\b)/;
  const hits = []; let labelled = 0;
  for (const f of pages) { const t = fs.readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
    const m = t.match(rel) || t.match(bare); if (m) hits.push(`${path.relative(DIST, f)}: "${t.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')}"`);
    if (/M-C ends Dec 1, 8:59\s?PM ET\b/.test(t)) labelled++; }
  ok(pages.length > 10, `read ${pages.length} built pages`);
  ok(!hits.length, `no built page says a relative day or an unlabelled time in the Reg M-D line (${hits.length ? hits.slice(0, 3).join(' | ') : 'none'})`);
  const home = fs.existsSync(path.join(DIST, 'index.html')) ? fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '') : '';
  const line = (home.match(/<p class="f3-md">[\s\S]*?<\/p>/) || [''])[0].replace(/<[^>]+>/g, ' | ');
  ok(/M-C ends Dec 1, 8:59\s?PM ET\b/.test(line), `Home's prerendered line is the fixed, zone-labelled one (${line.slice(0, 160) || 'no line'}; ${labelled} pages carry it)`);

  // ---- B. an open page across 02:00 UTC
  console.log('B. Claude build, browser clock at the switch');
  build(['--v2', '--preview-data']);
  const {chromium} = await import('playwright'); const b = await chromium.launch();
  const R = "{id: 'M-C', name: 'Reg M-C', since: '2026-09-01', now: null}";
  const open = async iso => { const ctx = await b.newContext({viewport: {width: 1440, height: 900}, timezoneId: 'America/New_York'}), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
    await p.addInitScript(() => { window.__PL_TEST = 1; }); await p.clock.install({time: new Date(iso)});
    await p.goto('file://' + path.join(DIST, 'v2.html') + '#home');
    await p.waitForFunction(() => window.V2 && V2.dataReady && V2.dataReady() && document.querySelector('#main .f3-words'), null, {timeout: 30000});
    /* the data's regulation as on the evening of Dec 1 (M-C, nothing about M-D yet), whatever the test data says */
    await p.evaluate(R => window.__ev(`(() => { const r = ${R}; META.reg = r; if (META.perf) META.perf.reg = r; V2.redraw(); })()`), R);
    return {ctx, p, errs}; };
  const read = p => p.evaluate(() => ({md: (document.querySelector('#main .f3-md-l') || {}).textContent || '', mds: (document.querySelector('#main .f3-md-s') || {}).textContent || '',
    h1: (document.querySelector('#main .f3-h1s') || {}).textContent || ''}));
  { const {ctx, p, errs} = await open('2026-12-02T01:58:30Z'); const a = await read(p);
    ok(/^Reg M-D is coming: M-C ends Dec 1, 8:59\s?PM \(today\), with the Dec 2 balance patch\.$/.test(a.md) && /before Reg M-D\.$/.test(a.h1), `01:58:30Z (8:58 PM ET): "coming ... (today)" and "before Reg M-D." (${a.md} / ${a.h1})`);
    await p.clock.fastForward('03:00'); await p.waitForTimeout(300); const z = await read(p);
    ok(z.md === 'Reg M-D has started: our numbers switch to it at the next data update.' && z.mds === 'Reg M-D has started.', `left open 3 minutes (02:01:30Z): the line flips to "has started" by itself (${z.md} / ${z.mds})`);
    ok(/for Reg M-D\.$/.test(z.h1), `left open 3 minutes: the headline says "for Reg M-D." (${z.h1})`);
    ok(!errs.length, `no page errors (${errs.join(' | ') || 'none'})`); await ctx.close(); }
  { const {ctx, p, errs} = await open('2026-12-02T01:59:30Z'); const a = await read(p);
    ok(/^Reg M-D is coming: M-C ends Dec 1, 8:59\s?PM \(today\)/.test(a.md) && a.mds === 'Reg M-D arrives today.' && /before Reg M-D\.$/.test(a.h1), `01:59:30Z (the minute after M-C's last): the "coming ... (today)" line still shows, no gap (${a.md || 'no line'} / ${a.mds || '-'})`);
    /* a tab in the background misses its timer: coming back to it after the switch re-checks the line */
    await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'hidden'}); });
    await p.clock.setSystemTime(new Date('2026-12-02T02:10:00Z'));
    await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'visible'}); document.dispatchEvent(new Event('visibilitychange')); });
    await p.waitForTimeout(300); const v = await read(p);
    ok(v.md.startsWith('Reg M-D has started') && /for Reg M-D\.$/.test(v.h1), `back to a background tab at 02:10Z (clock jumped, no timer fired): the line and headline are re-checked (${v.md} / ${v.h1})`);
    ok(!errs.length, `no page errors (${errs.join(' | ') || 'none'})`); await ctx.close(); }
  await b.close();
} catch (e) { ok(false, 'test run: ' + String(e && e.message || e).slice(0, 300)); }
finally { if (keep) { fs.rmSync(DIST, {recursive: true, force: true}); fs.cpSync(keep, DIST, {recursive: true}); fs.rmSync(keep, {recursive: true, force: true}); } }
console.log(bad ? `md-countdown: ${bad} FAILED` : 'md-countdown: all pass');
process.exit(bad ? 1 : 0);
