// Node vm unit test for the 4 highest-impact untested helper modules (Kip Job 140, no Playwright):
//   1. app/src/v2/pages/team-frame.js  (My Team frame & detail helpers)
//   2. app/src/v2/pages/calc-plot.js   (Damage Calc verdict, damage/pct formatting & KO Board step)
//   3. app/src/v2/pages/build-sheet.js (Build ordering, Mega share, empty/day-1 blueprint)
//   4. app/src/v2/pages/record.js      (Your Games log summary & modal HTML)
// Each module is tested on: normal input, empty input, and Reg M-D day-1 shape.
// Usage: node experiments/helper-modules-test.mjs   (set NO_BUILD=1 to reuse app/dist/v2.html;
//        set MUTATE=team|calc|build|record to prove the suite fails when that module is broken)
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
if (process.env.NO_BUILD !== '1') {
  execFileSync('node', ['app/build.mjs', '--v2', '--preview-data', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
}

const html = fs.readFileSync(ROOT + 'app/dist/v2.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]).filter(s => s.trim());

function makeVm() {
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
    location: { hash: '#team', pathname: '/team', search: '', href: 'https://nastyplot.org/team', origin: 'https://nastyplot.org' },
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
  return code => ctx.__ev(code);
}

const ev = makeVm();
const MUT = process.env.MUTATE || '';
if (MUT === 'team') ev(`V2.mtfTy = () => 'Broken'; V2.mtfDetail = () => 'should-be-empty';`);
if (MUT === 'calc') ev(`V2.pcDmg = () => '0'; V2.pcVerdict = () => ({big:'wrong'});`);
if (MUT === 'build') ev(`V2.bpOrder = m => m; V2.bpMegaTip = () => 'leaked-mega-tip';`);
if (MUT === 'record') ev(`V2.ygSec = () => 'leaked-on-empty';`);

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const clean = s => !/\bNaN\b|\bundefined\b|Invalid Date/.test(String(s || ''));
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// Seed a valid 6-mon team for normal tests
ev(`S.slots = ['Garchomp','Incineroar','Rillaboom','Sneasler','Kingambit','Whimsicott'].map(n => ({n, a:null, lock:false}));`);

// ---------- 1. team-frame.js ----------
const splitMega = ev(`V2.mtfSplit('Mega Charizard Y')`);
ok(splitMega.includes('q mega">Mega</span>') && splitMega.includes('Charizard\u00a0Y'), `team-frame normal: mtfSplit('Mega Charizard Y')`);
ok(ev(`V2.mtfTy('Fire')`) === 'Fire' && ev(`V2.mtfTy('NotAType')`) === 'Normal', `team-frame normal: mtfTy valid + fallback`);
const tfNorm = ev(`(() => { const ms = members(); return V2.mtfFrame({ms}, ms[0]); })()`);
ok(tfNorm.includes('Garchomp') && clean(strip(tfNorm)), `team-frame normal: mtfFrame renders 6-mon team cleanly`);
ok(ev(`V2.mtfDetail({ms:[]}, null)`) === '' && ev(`V2.mtfPlan({ms:[]}, '')`) === '', `team-frame empty: mtfDetail & mtfPlan return ''`);
const tfEmpty = ev(`V2.mtfFrame({ms:[]}, null)`);
ok((tfEmpty.match(/data-v2addto=/g) || []).length === 6 && clean(strip(tfEmpty)), `team-frame empty: mtfFrame renders 6 Add slots`);

// ---------- 2. calc-plot.js ----------
ok(ev(`V2.pcVerdict({min:0, max:0, hp:180}).big`) === 'No effect', `calc-plot normal: pcVerdict 0 dmg -> No effect`);
ok(ev(`!!V2.pcVerdict({min:200, max:240, hp:180}).big`), `calc-plot normal: pcVerdict OHKO returns non-empty verdict`);
ok(ev(`V2.pcDmg({min:90, max:110})`) === '90–110' && ev(`V2.pcDmg({min:100, max:100})`) === '100', `calc-plot normal: pcDmg range + exact`);
ok(ev(`V2.pcPct({min:90, max:108, hp:180})`) === '50–60%' && ev(`V2.pcLeft(90, 90, 180)`) === '50%', `calc-plot normal: pcPct & pcLeft`);
ok(ev(`V2.pcLeft(1, 1, 207)`) === 'under 1%' && ev(`V2.pcLeft(1, 25, 207)`) === 'up to 12%' && ev(`V2.pcLeft(99, 100, 200)`) === '50%' && ev(`V2.pcLeft(40, 80, 200)`) === '20–40%', 'calc-plot: a survivor never "hangs on with 0%", and a range never repeats a number');
ok(ev(`V2.pcVerdict(null)`) === null, `calc-plot empty: pcVerdict(null) === null`);
const koEmpty = ev(`V2.pcKoStep({ms:[]}).body`);
ok(/My Team/i.test(strip(koEmpty)) && clean(strip(koEmpty)), `calc-plot empty: pcKoStep with 0 mons shows My Team prompt`);

// ---------- 3. build-sheet.js ----------
const ord = ev(`(() => { ui.abLock = 'Garchomp'; return V2.bpOrder([{n:'Incineroar'},{n:'Garchomp'}]).map(x => x.n); })()`);
ok(ord[0] === 'Garchomp' && ord[1] === 'Incineroar', `build-sheet normal: bpOrder moves locked mon first`);
ok(ev(`V2.bpOrder([]).length`) === 0, `build-sheet empty: bpOrder([]) === []`);
ok(ev(`(() => { ui.ab = null; return V2.bpModel(); })()`) === null, `build-sheet empty: bpModel() === null when ui.ab is null`);

// ---------- 4. record.js ----------
const ygEmptyList = ev(`V2.ygSec([])`);
ok(ygEmptyList === '' && ev(`V2.ygSec(null)`) === '', `record empty: ygSec([]) & ygSec(null) return ''`);
const ygNone = ev(`(() => { S.log = []; return V2.ygSec(members()); })()`);
ok(/None logged yet/i.test(strip(ygNone)) && clean(strip(ygNone)), `record empty: ygSec with 0 games shows "None logged yet"`);
const ygWithGames = ev(`(() => { S.log = [{t:Date.now(), r:'W', leads:['Garchomp','Incineroar'], opp:['Rillaboom','Sneasler'], tm:members().map(m=>m.p.n)}]; return V2.ygSec(members()); })()`);
ok(/1–0|1-0|1 win/i.test(strip(ygWithGames)) && clean(strip(ygWithGames)), `record normal: ygSec renders logged game cleanly`);
const ygModal = ev(`V2.ygHtml()`);
ok(ygModal.includes('Garchomp') && clean(strip(ygModal)), `record normal: ygHtml renders lead picker cleanly`);

// ---------- Reg M-D day-1 shape across all 4 modules ----------
ev(`(() => {
  const emptyMeta = (src, kind) => ({reg:'M-D', format:'doubles', kind, source:src, period:'', note:'', battles:0, updated:'2026-12-02', top:[], more:[]});
  META.reg = {id:'M-D', name:'Reg M-D', since:'2026-12-02', site:'M-D', checked:'2026-12-02'};
  META.perf = {updated:'2026-12-02', reg: META.reg};
  META.results = null; RES = null;
  META.doubles_tour = emptyMeta('Limitless', 'tour');
  META.doubles_ingame = emptyMeta('op.gg', 'ingame');
  META.doubles = emptyMeta('Showdown', 'ladder');
  META.teams = {reg:'M-D', updated:'2026-12-02', source:'Limitless', teams:[]};
  usageCache = {}; metaVersion++;
  if (typeof clearCaches === 'function') clearCaches();
  V2._nr = {}; V2._dcKB = null; V2._dcGr = null;
  S.log = [];
})()`);

const tfDay1 = ev(`(() => { const ms = members(); return V2.mtfFrame({ms}, ms[0]); })()`);
ok(clean(strip(tfDay1)) && tfDay1.includes('Garchomp'), `team-frame day-1: mtfFrame renders cleanly on Reg M-D day 1`);

const koDay1 = ev(`V2.pcKoStep({ms: members()}).body`);
ok(/Top threats for Reg M-D appear after the next data refresh\./.test(strip(koDay1)) && clean(strip(koDay1)),
  `calc-plot day-1: pcKoStep shows Reg M-D refresh message with 0 threats`);

const bpTipDay1 = ev(`V2.bpMegaTip()`);
const bpPage0Day1 = ev(`V2.bpPage0()`);
ok(bpTipDay1 === '' && clean(strip(bpPage0Day1)), `build-sheet day-1: bpMegaTip === '' & bpPage0 renders cleanly`);

const ygDay1 = ev(`V2.ygSec(members()) + V2.ygHtml()`);
ok(clean(strip(ygDay1)) && /None logged yet/i.test(strip(ygDay1)), `record day-1: ygSec & ygHtml render cleanly on Reg M-D day 1`);

console.log(`\nhelper-modules-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
