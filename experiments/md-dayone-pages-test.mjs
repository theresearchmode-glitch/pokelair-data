// Fail-first test for Job 130 (Sky's Reg M-D day-1 findings; node-only, no Playwright).
// Builds app/dist/v2.html (--v2 --preview-data --no-static), sets Reg M-D day-1 state in Node vm
// (META.reg.id = 'M-D', builtinOk() = false, empty usage/teams/results), and checks:
//   1. U(p) honours builtinOk(): returns 0 on M-D day 1 (no M-C top-20/30 threats on /speed, /calc, /pokemon)
//   2. /usage with {top: [], more: []} shows empty state + Today's underdog, not a blank "The top ten" card
//   3. /winning-teams empty shows Today's underdog
//   4. /sets on "Best data" with no set data yet does NOT name Nov 17 op.gg and does NOT tell you to pick "Best data"
// Usage: node experiments/md-dayone-pages-test.mjs   (set NO_BUILD=1 to reuse existing app/dist/v2.html)
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--preview-data', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

const html = fs.readFileSync(ROOT + 'app/dist/v2.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());

const mkEl = (tag = 'div') => ({
  tagName: tag.toUpperCase(), style: {}, checked: false, disabled: false, open: false,
  classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
  dataset: {}, attributes: {},
  setAttribute(k, v){ this.attributes[k] = String(v); },
  getAttribute(k){ return this.attributes[k] ?? null; },
  removeAttribute(k){ delete this.attributes[k]; },
  appendChild(c){ return c; }, removeChild(){}, remove(){},
  addEventListener(){}, removeEventListener(){},
  querySelector(){ return null; }, querySelectorAll(){ return []; },
  closest(){ return null; }, focus(){}, blur(){},
  getBoundingClientRect(){ return {top:0,left:0,width:100,height:40,right:100,bottom:40}; },
  innerHTML: '', textContent: '', value: ''
});
const lsStore = new Map(), els = new Map();
const doc = {
  documentElement: mkEl('html'), head: mkEl('head'), body: mkEl('body'),
  title: '', hidden: false, readyState: 'complete', activeElement: null,
  fonts: { addEventListener(){}, ready: Promise.resolve() },
  createElement: mkEl, createTextNode: t => ({textContent: t}),
  getElementById: id => { if (!els.has(id)) els.set(id, mkEl('div')); return els.get(id); },
  querySelector: () => null, querySelectorAll: () => [],
  addEventListener(){}, removeEventListener(){}
};
const win = {
  __PL_TEST: true, document: doc,
  location: { hash: '#home', pathname: '/', search: '', href: 'https://nastyplot.org/', origin: 'https://nastyplot.org' },
  history: { replaceState(){}, pushState(){} },
  localStorage: {
    getItem: k => lsStore.has(k) ? lsStore.get(k) : null,
    setItem: (k, v) => lsStore.set(k, String(v)),
    removeItem: k => lsStore.delete(k)
  },
  navigator: { userAgent: 'node', clipboard: { writeText: async () => {} } },
  innerWidth: 1280, innerHeight: 800,
  matchMedia: () => ({ matches: false, addEventListener(){}, addListener(){} }),
  requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
  setTimeout: () => 0, clearTimeout: () => {},
  setInterval: () => 0, clearInterval: () => {},
  scrollTo: () => {}, addEventListener(){}, removeEventListener(){},
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  URL, URLSearchParams, Intl, Date, Math, JSON, Map, Set, Array, Object, String, Number, Boolean, RegExp, Error, Promise,
  console: { log(){}, warn(){}, error(){} },
  performance: { now: () => 0 }
};
win.window = win; win.self = win; win.globalThis = win;
const ctx = vm.createContext(win);
for (const s of scripts) { try { vm.runInContext(s, ctx); } catch {} }
const ev = code => ctx.__ev(code);

// Switch VM state to Reg M-D day 1 (exact reg-guard.mjs empty shapes)
ev(`(() => {
  const emptyMeta = (src, kind) => ({reg:'M-D', format:'doubles', kind, source:src, period:'', note:'', battles:0, updated:'2026-12-02', top:[], more:[]});
  META.reg = {id:'M-D', name:'Reg M-D', since:'2026-12-02', site:'M-D', checked:'2026-12-02'};
  META.perf = {updated:'2026-12-02', reg: META.reg};
  META.results = null;
  RES = null;
  META.doubles_tour = emptyMeta('Limitless', 'tour');
  META.doubles_ingame = emptyMeta('op.gg', 'ingame');
  META.doubles = emptyMeta('Showdown', 'ladder');
  META.teams = {reg:'M-D', updated:'2026-12-02', source:'Limitless', teams:[]};
  META.events = {reg:'M-D', updated:'2026-12-02', events:[]};
  META.weekly = {reg:'M-D', updated:'2026-12-02'};
  META.practice = {reg:'M-D', updated:'2026-12-02', opp:[], rounds:[]};
  usageCache = {};
  metaVersion++;
  if (typeof clearCaches === 'function') clearCaches();
  V2._nr = {};
  V2._dcKB = null;
  V2._dcGr = null;
  V2._pkKO = null;
})()`);

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// 1. U(p) honours builtinOk() -> 0 M-C threats on /speed, /calc, /pokemon
const uGarchomp = ev(`U(byName.get('Garchomp'))`);
const thCount = ev(`metaThreats(30).length`);
ok(uGarchomp === 0, `U(Garchomp) === 0 on Reg M-D day 1 (got ${uGarchomp})`);
ok(thCount === 0, `metaThreats(30) is empty on Reg M-D day 1 (got ${thCount})`);

const spdText = strip(ev(`V2.pages.speed.draw()`));
ok(!/\btop (?:0|20|30)\b/i.test(spdText) && !/NaN|undefined/.test(spdText),
  `/speed has no stale "top 20/30" or "top 0" or NaN on day 1`);

const calcText = strip(ev(`V2.pages.calc.draw()`));
ok(!/NaN|undefined/.test(calcText), `/calc renders cleanly on day 1 without NaN/undefined`);

const pkText = strip(ev(`(() => { location.hash = '#pokemon=garchomp'; return V2.pages.pokemon.draw(); })()`));
ok(!/It takes down|It goes down to/.test(pkText) && !/NaN|undefined/.test(pkText),
  `/pokemon/garchomp shows no Reg M-C Hit list threats on day 1`);

// 2. /usage with {top:[], more:[]} shows empty state + Today's underdog, not blank "The top ten"
const usageHtml = ev(`V2.pages.usage.draw()`);
const usageText = strip(usageHtml);
ok(!/The top ten/.test(usageText) && /dd-dog/.test(usageHtml) && /Today(?:&#39;|'|’)s underdog/i.test(usageHtml),
  `/usage with empty {top:[], more:[]} shows Today's underdog and no blank "The top ten" card`);

// 3. /winning-teams empty shows Today's underdog
const winHtml = ev(`V2.pages.tournaments.draw()`);
const winText = strip(winHtml);
ok(/dd-dog/.test(winHtml) && /Today(?:&#39;|'|’)s underdog/i.test(winHtml) && /Top teams appear here after the next data refresh/i.test(winText),
  `/winning-teams empty state includes Today's underdog`);

// 4. /sets on "Best data" with no set data yet: no Nov 17 op.gg and no contradictory "Best data" prompt
const setsHtml = ev(`(() => { ui.setMon = 'Garchomp'; ui.setSrc = 'ingame'; return V2.pages.sets.draw(); })()`);
const setsText = strip(setsHtml);
ok(!/Nov 17|op\.gg/i.test(setsText), `/sets on day 1 does not mention Nov 17 op.gg snapshot`);
ok(!/"Best data" covers every/i.test(setsText), `/sets on day 1 does not tell user to pick "Best data" when already picked`);
ok(/after the first Reg M-D data refresh/i.test(setsText), `/sets on day 1 says set data appears after the first Reg M-D data refresh`);

// 5 & 6 (Job 133 / Sky S8): with a team loaded on Reg M-D day 1:
//   - /speed: V2.spCutParts returns null (no "moves first against 0 of the 0 here")
//   - /calc Step 4 (V2.pcKoStep): shows "Top threats for Reg M-D appear after the next data refresh." without "0 down in one hit" or "OPEN THE KO BOARD."
ev(`(() => {
  S.slots = ['Garchomp', 'Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Whimsicott'].map(n => ({n, a: null, lock: false}));
  V2._dcKB = null; V2._dcGr = null;
})()`);
const spdTeamText = strip(ev(`V2.pages.speed.draw()`));
ok(!/moves first against 0 of the 0/i.test(spdTeamText), `/speed with a team on day 1 has no "moves first against 0 of the 0 here"`);

const calcTeamHtml = ev(`V2.pages.calc.draw()`);
const calcTeamText = strip(calcTeamHtml);
ok(/Top threats for Reg M-D appear after the next data refresh\./.test(calcTeamText)
  && !/0 down in one hit/i.test(calcTeamText)
  && !/OPEN THE KO BOARD/i.test(calcTeamText),
  `/calc Step 4 with a team on day 1 shows Reg M-D refresh message without 0/0/0 facts or OPEN THE KO BOARD`);

console.log(`\nmd-dayone-pages-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
