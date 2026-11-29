// Reg M-D day-1 and empty-data page guards test (Kip job 117; node-only, no Playwright).
// Draws each fixed public page in Node vm with the exact day-1 shapes written by the data jobs
// (track.mjs:23, practice {opp:[], rounds:[]}, events {events:[]}, weekly {}, meta docs {})
// and verifies none throw, none render NaN / Invalid Date / undefined, and pages with V2.dayDog()
// show it on their empty/day-1 paths.
// Usage: node experiments/day-one-pages-test.mjs   (set NO_BUILD=1 to reuse existing app/dist/v2.html)
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--preview-data'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

const html = fs.readFileSync(ROOT + 'app/dist/v2.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());

function makeCtx() {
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
    createElement: mkEl, createTextNode: (t) => ({ textContent: t }),
    getElementById: (id) => { if (!els.has(id)) els.set(id, mkEl('div')); return els.get(id); },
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
    console: { log(){}, warn(){}, error(){} }, performance: { now: () => 0 }
  };
  win.window = win; win.self = win; win.globalThis = win;
  const ctx = vm.createContext(win);
  for (let i = 0; i < scripts.length; i++) {
    try { vm.runInContext(scripts[i], ctx, {filename: `s${i}.js`}); } catch {}
  }
  return ctx;
}

const stripHtml = h => String(h || '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const hasDog = h => /dd-dog|nf-dog|underdog|flapple/i.test(String(h || ''));

let pass = 0, fail = 0;
function check(name, setupJs, route, assertFn) {
  const ctx = makeCtx();
  try {
    ctx.__ev(setupJs);
    ctx.__ev(`try { fixMetaSrc(); clearCaches(); V2._nr = {}; } catch {}`);
    ctx.location.hash = '#' + route;
    const htmlOut = ctx.__ev(`V2.pages[${JSON.stringify(route)}].draw()`);
    const text = stripHtml(htmlOut);
    if (/\bNaN\b|\bundefined\b|Invalid Date/.test(text)) {
      throw new Error(`rendered bad token in text: ${text.match(/\bNaN\b|\bundefined\b|Invalid Date/)[0]}`);
    }
    assertFn(htmlOut, text);
    console.log(`  ok   ${name}`);
    pass++;
  } catch (e) {
    console.log(`  FAIL ${name}: ${e.message}`);
    fail++;
  }
}

const TRACK_DAY1 = JSON.stringify({v:1, reg:'M-D', bands:[80,70,60], updated:'2026-12-02T12:00:00Z', since:null, snaps:0, last:null, top:8, ev:[], mons:[], mb:[[0,0],[0,0],[0,0],[0,0]], fw:[], mv:null});

// 1. track.js (HIGH): Reg M-D day-1 track.mjs output + empty {}
check('track: day-1 track.mjs shape (since:null, last:null, ev:[])', `META.track = ${TRACK_DAY1};`, 'track', (h, t) => {
  if (!/Collecting/.test(t)) throw new Error('expected Collecting empty state');
});
check('track: empty {} object', `META.track = {};`, 'track', (h, t) => {
  if (!/Collecting/.test(t)) throw new Error('expected Collecting empty state');
});
check('track: since set with last:null (cleanTrack -> last:"") shows 1 day, no NaN', `META.track = cleanTrack({v:1, reg:'M-D', since:'2026-12-02', snaps:1, last:null, top:8, ev:[], mons:[], mb:[[0,0],[0,0],[0,0],[0,0]], fw:[], mv:null});`, 'track', (h, t) => {
  if (!/\b1 day of ratings saved\b/.test(t)) throw new Error('expected "1 day of ratings saved", got: ' + t.slice(0, 200));
});

// 2. method.js (HIGH): Reg M-D day-1 track.mjs output (since:null)
check('method: day-1 track.mjs shape (no Invalid Date)', `META.track = ${TRACK_DAY1};`, 'method', (h, t) => {
  if (/Tracking since/.test(t)) throw new Error('should omit Tracking since when T.since is null');
});

// 3. events.js (MEDIUM): day-1 {events:[]} + calendar without src + empty {}
check('events: day-1 {events:[]} shows V2.dayDog()', `META.events = {reg:'M-D', events:[]}; META.calendar = {ev:[]};`, 'events', (h) => {
  if (!hasDog(h)) throw new Error('expected V2.dayDog() on empty events[]');
});
check('events: empty {} docs do not throw', `META.events = {}; META.calendar = {};`, 'events', (h) => {
  if (!hasDog(h)) throw new Error('expected V2.dayDog() on empty events {}');
});
check('events: non-empty events + calendar without src does not throw', `META.events = {reg:'M-D', events:[{id:'e1',name:'Cup',date:'2026-12-02',players:32,top:[]}]}; META.calendar = {ev:[]};`, 'events', () => {});

// 4. practice.js (MEDIUM): day-1 {opp:[], rounds:[]} + empty {}
check('practice: day-1 {opp:[], rounds:[]} shows V2.dayDog() and no Start button', `META.practice = {reg:'M-D', opp:[], rounds:[]};`, 'practice', (h) => {
  if (!hasDog(h)) throw new Error('expected V2.dayDog() on empty opp[]');
  if (/data-ppgo/.test(h)) throw new Error('should not render Start button with 0 opponents');
});
check('practice: empty {} shows V2.dayDog()', `META.practice = {};`, 'practice', (h) => {
  if (!hasDog(h)) throw new Error('expected V2.dayDog() on empty practice {}');
});

// 5. thisweek.js (MEDIUM): empty {}
check('weekly: empty {} shows V2.dayDog() without throwing', `META.weekly = {};`, 'weekly', (h) => {
  if (!hasDog(h)) throw new Error('expected V2.dayDog() on empty weekly {}');
});

// 6. meta.js (MEDIUM): all META docs empty {}
check('meta: empty {} docs do not throw', `for (const k of ['doubles','doubles_ingame','doubles_tour','singles','status','teams','history','perf','results','model','events','track','practice','weekly','calendar','post','info']) META[k] = {};`, 'meta', () => {});

console.log(`\nday-one-pages-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
