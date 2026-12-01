// Fail-first test for Job 127: schema.org structured data across all built public HTML pages.
// Checks (node-only, no Playwright):
//   1. Every built HTML page (except 404.html) carries valid JSON-LD with @context and @type / @graph
//   2. Home (index.html) includes WebSite + Organization (name, url, logo on https://nastyplot.org/)
//   3. Every Pokémon page (dist/pokemon/*.html) includes WebPage with dateModified (ISO date) and
//      primaryImageOfPage (ImageObject with absolute https://nastyplot.org/art/*.webp URL)
//   4. All JSON-LD URLs are absolute https://nastyplot.org/ and carry no personal data
// Usage: node experiments/jsonld-test.mjs   (set NO_BUILD=1 to reuse existing app/dist)
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--split', '--split-routes', '--item-files', '--art=art/', '--public', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function walkHtml(d, out = []) {
  for (const e of fs.readdirSync(d, {withFileTypes: true})) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

function parseNodes(html) {
  const blocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  const nodes = [];
  for (const raw of blocks) {
    const obj = JSON.parse(raw);
    if (!obj || obj['@context'] !== 'https://schema.org') throw new Error('missing @context');
    if (Array.isArray(obj['@graph'])) {
      for (const n of obj['@graph']) { if (!n || !n['@type']) throw new Error('graph node missing @type'); nodes.push(n); }
    } else {
      if (!obj['@type']) throw new Error('missing @type');
      nodes.push(obj);
    }
  }
  return {blocks: blocks.length, nodes};
}

const dist = path.join(ROOT, 'app/dist');
const allHtml = walkHtml(dist).sort();
let parseErrs = 0, badUrls = 0, personalHits = 0;
const collectUrls = (obj, out = []) => {
  if (!obj || typeof obj !== 'object') return out;
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string' && (k === 'url' || k === 'item' || k === '@id')) out.push(v);
    else if (typeof v === 'object') collectUrls(v, out);
  }
  return out;
};

const NON_PUBLIC = new Set(['404.html', 'page.html', 'test.html', 'v2.html', 'snapshot-ratings.html']);
for (const f of allHtml) {
  const rel = path.relative(dist, f);
  if (NON_PUBLIC.has(rel)) continue;
  const h = fs.readFileSync(f, 'utf8');
  try {
    const {blocks, nodes} = parseNodes(h);
    if (!blocks) parseErrs++;
    for (const n of nodes) {
      for (const u of collectUrls(n)) {
        if (!/^https:\/\/nastyplot\.org\//.test(u)) badUrls++;
      }
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(JSON.stringify(n))) personalHits++;
    }
  } catch (e) {
    parseErrs++;
  }
}

ok(allHtml.length >= 360, `scanned ${allHtml.length} built HTML pages`);
ok(parseErrs === 0, `all pages have valid JSON-LD (${parseErrs} errors)`);
ok(badUrls === 0, `all JSON-LD URLs are absolute https://nastyplot.org/... (${badUrls} bad)`);
ok(personalHits === 0, `0 personal emails/handles in JSON-LD (${personalHits} hits)`);

// Check Home (index.html / v2.html) has WebSite + Organization with logo & url
const homeFile = fs.existsSync(path.join(dist, 'index.html')) ? path.join(dist, 'index.html') : path.join(dist, 'v2.html');
const homeLd = parseNodes(fs.readFileSync(homeFile, 'utf8')).nodes;
const homeWs = homeLd.find(n => n['@type'] === 'WebSite');
const homeOrg = homeLd.find(n => n['@type'] === 'Organization');
ok(!!homeWs && homeWs.url === 'https://nastyplot.org/', 'Home JSON-LD includes WebSite');
ok(!!homeOrg && homeOrg.name === 'NastyPlot' && homeOrg.url === 'https://nastyplot.org/' && homeOrg.logo && /^https:\/\/nastyplot\.org\/.+\.png$/.test(homeOrg.logo.url || homeOrg.logo),
  `Home JSON-LD includes Organization with url + logo (${homeOrg ? JSON.stringify(homeOrg.logo) : 'missing'})`);

// Sim, Dec 1: brand signals: both spellings and our two official accounts (exact list, nothing else)
ok(!!homeOrg && homeOrg.alternateName === 'Nasty Plot' && JSON.stringify(homeOrg.sameAs) === JSON.stringify(['https://x.com/NastyPlotHQ', 'https://www.youtube.com/@NastyPlotHQ']),
  `Home Organization has alternateName "Nasty Plot" and sameAs = our X + YouTube (${homeOrg ? JSON.stringify([homeOrg.alternateName, homeOrg.sameAs]) : 'missing'})`);
ok(!!homeWs && Array.isArray(homeWs.alternateName) && homeWs.alternateName.includes('Nasty Plot'), `Home WebSite alternateName includes "Nasty Plot" (${homeWs ? JSON.stringify(homeWs.alternateName) : 'missing'})`);

// Check all 346 Pokémon pages have WebPage with dateModified + primaryImageOfPage
const pkDir = path.join(dist, 'pokemon');
const pkFiles = fs.readdirSync(pkDir).filter(f => f.endsWith('.html') && f !== '404.html').sort();
let wpOk = 0, dmOk = 0, imgOk = 0, bcOk = 0;
for (const f of pkFiles) {
  const nodes = parseNodes(fs.readFileSync(path.join(pkDir, f), 'utf8')).nodes;
  const wp = nodes.find(n => n['@type'] === 'WebPage');
  const bc = nodes.find(n => n['@type'] === 'BreadcrumbList');
  if (bc && Array.isArray(bc.itemListElement) && bc.itemListElement.length === 3) bcOk++;
  if (wp) {
    wpOk++;
    if (typeof wp.dateModified === 'string' && /^\d{4}-\d{2}-\d{2}/.test(wp.dateModified)) dmOk++;
    const imgUrl = wp.primaryImageOfPage && (wp.primaryImageOfPage.url || wp.primaryImageOfPage);
    if (typeof imgUrl === 'string' && /^https:\/\/nastyplot\.org\/art\/.+\.webp$/.test(imgUrl)) imgOk++;
  }
}
ok(pkFiles.length >= 340, `checked ${pkFiles.length} Pokémon pages`);
ok(wpOk === pkFiles.length, `all Pokémon pages have WebPage node (${wpOk}/${pkFiles.length})`);
ok(dmOk === pkFiles.length, `all Pokémon WebPage nodes have ISO dateModified (${dmOk}/${pkFiles.length})`);
ok(imgOk === pkFiles.length, `all Pokémon WebPage nodes have primaryImageOfPage on https://nastyplot.org/art/*.webp (${imgOk}/${pkFiles.length})`);
ok(bcOk === pkFiles.length, `all Pokémon pages keep valid 3-step BreadcrumbList (${bcOk}/${pkFiles.length})`);

console.log(`\njsonld-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
