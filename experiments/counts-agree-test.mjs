// Cross-page count agreement test (M23): verifies that team, event, and Pokémon counts
// shown across Home, Meta, Winning Teams, Events, Archetypes, Battle, Usage, Natures,
// Build, How We Calculate, and Pokémon pages agree on the same underlying numbers.
// Usage:
//   node experiments/counts-agree-test.mjs                         (Claude build: app/dist/v2.html)
//   URL=http://127.0.0.1:18723/ node experiments/counts-agree-test.mjs  (Public build)
import { chromium } from 'playwright';
import path from 'node:path';

const url = process.env.URL || ('file://' + path.resolve('app/dist/v2.html'));
const num = s => Number(String(s || '').replace(/,/g, ''));

let pass = 0, fail = 0;
function check(label, got, want) {
  if (got === want && got != null && got !== 0) {
    console.log(`  PASS  ${label}: ${got}`);
    pass++;
  } else {
    console.log(`  FAIL  ${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
    fail++;
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof V2 === 'object' && V2.byName && V2.byName.size > 0, { timeout: 15000 });
await page.waitForTimeout(500);

async function grab(hash, fn) {
  await page.evaluate(h => { location.hash = h; }, hash);
  await page.waitForTimeout(300);
  return page.evaluate(fn);
}

// 1. Total tournament teams (RES.teams) across Home, Meta, Build, Method
const homeNums = await grab('#home', () => {
  const txt = document.querySelector('#main').innerText;
  return {
    teamsHero: (txt.match(/([\d,]+)\s+real tournament teams/i) || [])[1] || null,
    teamsMethod: (txt.match(/([\d,]+)\s+tournament teams/i) || [])[1] || null,
    events: (txt.match(/([\d,]+)\s+events tracked/i) || [])[1] || null,
    rated: (txt.match(/([\d,]+)\s+rated Pokémon/i) || [])[1] || null,
  };
});

const metaNums = await grab('#meta', () => {
  const txt = document.querySelector('#main').textContent;
  const leg = document.querySelector('.ra-legend')?.textContent || '';
  return {
    teams: (txt.match(/([\d,]+)\s+tournament teams/i) || [])[1] || null,
    rated: (leg.match(/([\d,]+)\s+rated,\s+ranked among/i) || [])[1] || null,
    rankedOf: (leg.match(/ranked among\s+([\d,]+)\s+with tournament results/i) || [])[1] || null,
    trackEvents: (txt.match(/in\s+([\d,]+)\s+recent events/i) || [])[1] || null,
  };
});

const buildNums = await grab('#build', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/From\s+([\d,]+)\s+tournament teams/i) || [])[1] || null,
  };
});

const methodNums = await grab('#method', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/([\d,]+)\s*tournament teams/i) || [])[1] || null,
    rankedOf: (txt.match(/of\s+([\d,]+)\s*Pokémon/i) || [])[1] || null,
  };
});

const eventsNums = await grab('#events', () => {
  const txt = document.querySelector('.ev-counts')?.textContent || '';
  const allBtn = document.querySelector('[data-evf="all"] .ev2-n')?.textContent || '';
  return {
    total: (txt.match(/([\d,]+)\s*events/i) || [])[1] || null,
    online: (txt.match(/([\d,]+)\s*online/i) || [])[1] || null,
    official: (txt.match(/([\d,]+)\s*official/i) || [])[1] || null,
    allFilter: allBtn.trim() || null,
  };
});

const winNums = await grab('#tournaments', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/([\d,]+)\s+top-cut teams/i) || [])[1] || null,
  };
});

const archNums = await grab('#archetypes', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/([\d,]+)\s+top tournament teams/i) || [])[1] || null,
  };
});

const usageNums = await grab('#usage', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/([\d,]+)\s+teams\s+from/i) || [])[1] || null,
  };
});

const naturesNums = await grab('#natures', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    teams: (txt.match(/([\d,]+)\s+teams/i) || [])[1] || null,
    mons: (txt.match(/([\d,]+)\s+Pokémon/i) || [])[1] || null,
  };
});

const pokeNums = await grab('#pokemon=garchomp', () => {
  const txt = document.querySelector('#main').textContent;
  return {
    rankedOf: (txt.match(/\d+\s+of\s+([\d,]+)/i) || [])[1] || null,
  };
});

await browser.close();

// Assertions
const T = num(homeNums.teamsHero);
check('Home hero teams == Meta kicker teams', num(metaNums.teams), T);
check('Home hero teams == Home method tile teams', num(homeNums.teamsMethod), T);
check('Home hero teams == How We Calculate teams', num(methodNums.teams), T);
if (buildNums.teams) check('Home hero teams == Build cores teams', num(buildNums.teams), T);

const EV = num(eventsNums.total);
check('Events total == online + official', num(eventsNums.online) + num(eventsNums.official), EV);
check('Events total == All filter chip', num(eventsNums.allFilter), EV);
check('Events total == Home events tracked', num(homeNums.events), EV);
check('Events total == Meta About recent events', num(metaNums.trackEvents), EV);

const WT = num(winNums.teams);
check('Winning Teams == Archetypes top teams', num(archNums.teams), WT);

const R = num(metaNums.rated);
check('Meta rated == Home rated Pokémon', num(homeNums.rated), R);

const RK = num(metaNums.rankedOf);
check('Meta ranked-of == Pokémon page ranked-of', num(pokeNums.rankedOf), RK);

const U28 = num(usageNums.teams);
check('Usage 28d teams == Natures 28d teams', num(naturesNums.teams), U28);
check('Natures Pokémon == 6 * 28d teams', num(naturesNums.mons), U28 * 6);

console.log(`\ncounts-agree-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
