// Issue #64 (Dec 18, Sim's yes): the final lane sort (36-lanes.js LANE.apply: Fix, then Swap, then Option) must keep a plan that sets
// the weather a teammate's Ability needs (rain for Swift Swim) level with swaps, so the planner's order (weather need first, Nov 24)
// stands. In Early Score mode that plan is an Option (+1 point) and fell to third behind two swaps on Dec 17's live data.
// Only a plan that raises the score moves up: the new site shows no cards when its first plan is ±0 (sugs.js A3).
// Synthetic plans, each with its lane and grade already set (LANE.of keeps pl._lane), so the check doesn't depend on the day's data.
// Uses the built page (run app/build.mjs first). Usage: node experiments/lane-weather-test.mjs   (exit 1 on any failure)
import fs from 'node:fs'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const APP = new URL('../app/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const page = APP + 'lane-weather-test.html';
fs.writeFileSync(page, '<!doctype html><meta charset="utf-8">' + fs.readFileSync(APP + 'dist/page.html', 'utf8').replace('render();setView(view,false);', 'window.__ev=c=>eval(c);render();setView(view,false);'));
const b = await chromium.launch(), fails = [], ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails.push(m); };
const pg = await (await b.newContext({viewport: {width: 1280, height: 900}})).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(() => { localStorage.setItem('cc2.welcomed', '"1"'); window.claude = {use: async () => null}; });
await pg.goto('file://' + page); await pg.waitForTimeout(2500);
const r = JSON.parse(await pg.evaluate(() => window.__ev(`(()=>{
  S.slots=['Gholdengo','Swampert-Mega','Sylveon','Indeedee-F','Staraptor-Mega','Tinkaton'].map(n=>({n,a:null,lock:false}));fixSlots();const ms=members();
  const P=(id,k,gap,g)=>({id,_lane:{k,gain:null},gap:gap||{fix:[],why:[]},ch:[],team:ms,_g:g==null?92:g});
  const rain=(g)=>P('rain','option',{fix:['weather'],why:['Sets rain for Mega Swampert (Swift Swim) with Drizzle']},g==null?90:g); /* +1 over the 89 base, as on Dec 17 */
  const run=(plans)=>{const out=[...plans];out.more=[];LANE.apply(out,ms,89);return {shown:out.map(p=>p.id),more:out.more.map(p=>p.id)}};
  return JSON.stringify({
    six: ms.length,
    a: run([rain(),P('swapA','swap'),P('swapB','swap')]),
    b: run([P('swapA','swap'),rain(),P('swapB','swap')]),
    c: run([rain(),P('fix','fix'),P('swapA','swap')]),
    d: run([P('meets','option',{fix:[],why:['Meets the "Speed control" check']}),P('swapA','swap')]),
    e: run([P('wxNoNeed','option',{fix:['weather'],why:['Covers weather']}),P('swapA','swap')]),
    f: run([P('plain','option'),P('swapA','swap')]),
    g: run([rain(89),P('swapA','swap'),P('swapB','swap')])})})()`)));
ok(r.six === 6, `a full six for LANE.apply (${r.six})`);
ok(r.a.shown.join() === 'rain,swapA,swapB', `a rain setter the planner put first stays first ahead of two swaps (${r.a.shown})`);
ok(r.b.shown.join() === 'swapA,rain,swapB', `the planner's order among swaps and the rain setter is kept (${r.b.shown})`);
ok(r.c.shown[0] === 'fix' && r.c.shown[1] === 'rain', `a real fix (Mega, item clash, readiness) still comes first (${r.c.shown})`);
ok(r.d.shown.join() === 'swapA,meets', `an Option that only meets a checklist item still sorts after swaps, as before (${r.d.shown})`);
ok(r.e.shown.join() === 'swapA,wxNoNeed', `a weather Option no teammate's Ability needs still sorts after swaps, as before (${r.e.shown})`);
ok(!r.f.shown.includes('plain') && r.f.more[0] === 'plain', `a plain Option still moves to More ideas (shown ${r.f.shown}; more ${r.f.more})`);
ok(r.g.shown.join() === 'swapA,swapB,rain', `a ±0 rain setter keeps its old place below the swaps (the new site shows no cards when its first plan is ±0) (${r.g.shown})`);
ok(!errs.length, `no page errors${errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''}`);
await b.close(); fs.unlinkSync(page);
console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASSED'); process.exitCode = fails.length ? 1 : 0;
