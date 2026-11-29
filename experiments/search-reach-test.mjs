// Fail-first test for M22 (CLAUDE.md rule 16: Search reaches every page, tool, view, and named feature).
// Runs against dist/v2.html by default, or against a public site URL via URL=http://... node experiments/search-reach-test.mjs.
// Usage: node experiments/search-reach-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.resolve(ROOT, process.env.PAGE || 'app/dist/v2.html');
const URL_ARG = process.env.URL || '';

if (!URL_ARG && !fs.existsSync(PAGE)) {
  const b = spawnSync(process.execPath, [path.join(ROOT, 'app/build.mjs'), '--v2', '--preview-data'], {cwd: ROOT, encoding: 'utf8'});
  if (b.status !== 0) { console.error('search-reach-test: build failed:\n' + (b.stderr || b.stdout)); process.exit(1); }
}

const CHECKS = [
  ['home', 'Home'],
  ['build', 'Build'],
  ['my team', 'My Team'],
  ['battle', 'Battle'],
  ['meta', 'Meta'],
  ['my box', 'My Box'],
  ['compare teams', 'Compare Teams'],
  ['ratings', 'Ratings'],
  ['tier list', 'Ratings'],
  ['usage', 'Usage'],
  ['popular sets', 'Popular Sets'],
  ['natures', 'Natures'],
  ['winning teams', 'Winning Teams'],
  ['events', 'Events'],
  ['archetypes', 'Archetypes'],
  ['this week', 'This Week'],
  ['speed tiers', 'Speed Tiers'],
  ['damage calculator', 'Damage Calculator'],
  ['type chart', 'Type Chart'],
  ['team preview practice', 'Team Preview Practice'],
  ['test run', 'Test Run'],
  ['track record', 'Track Record'],
  ['how we calculate', 'How We Calculate'],
  ['how it works', 'How We Calculate'],
  ['mystery gifts', 'Mystery Gifts'],
  ['champions news', 'Champions News'],
  ['about', 'About & Legal'],
  ['privacy', 'About & Legal'],
  ['contact', 'About & Legal'],
  ['sources', 'About & Legal'],
  ['saved teams', 'Saved Teams'],
  ['team sheet', 'Team Sheet'],
  ['all suggestions', 'All Suggestions'],
  ['spicy picks', 'Spicy Picks'],
  ['build me a team', 'Build Me a Team'],
  ['build around a core', 'Build Around a Core'],
  ['cores', 'Build Around a Core'],
  ['build for me', 'Build Me a Team'],
  ['battle a team', 'Battle'],
  ['pokémon ratings', 'Ratings'],
  ['garchomp', 'Garchomp'],
  ['protect', 'Protect'],
  ['focus sash', 'Focus Sash'],
  ['intimidate', 'Intimidate'],
  ['adamant', 'Adamant'],
  ['fire', 'Fire'],
  ['trick room', 'Trick Room'],
];
if (URL_ARG) CHECKS.push(['send feedback', 'Send Feedback']);

let passes = 0, fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

const b = await chromium.launch({headless: true});
try {
  const ctx = await b.newContext({viewport: {width: 1280, height: 900}});
  const p = await ctx.newPage();
  await p.goto(URL_ARG || ('file://' + PAGE + '#home'), {waitUntil: 'networkidle', timeout: 30000});
  await p.waitForFunction(() => typeof window.V2 === 'object' && typeof V2.openSearch === 'function', null, {timeout: 15000});
  await p.waitForTimeout(800);
  await p.evaluate(() => V2.openSearch());
  await p.waitForTimeout(800);
  for (const [q, want] of CHECKS) {
    await p.fill('[data-v2q]', q);
    await p.waitForTimeout(100);
    const first = await p.evaluate(() => {
      const out = document.querySelector('[data-v2hits]');
      if (!out || out.querySelector('.miss-k')) return null;
      const h = out.querySelector('.np-hit b');
      return h ? h.textContent.replace(/\s+/g, ' ').trim() : null;
    });
    ok(first === want, `query ${JSON.stringify(q)} -> first hit ${JSON.stringify(first)} (want ${JSON.stringify(want)})`);
  }
  await ctx.close();
} finally {
  await b.close();
}

console.log(`\nsearch-reach-test: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
