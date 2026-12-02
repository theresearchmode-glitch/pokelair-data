// Day-one ratings. Nov 25 (Sim): a Pokémon with no results in a new regulation showed "Not rated yet" (stats alone had Gyarados "97 S tier
// #1"). Dec 2 (Sim: "we should have some idea ... of how good a pokemon is so we can rate it now"; his pick: Estimate): it now shows a stand-in
// instead (rateStandIn, 13-rating.js): its last Reg M-C rating, or for one never rated there a labelled estimate. Two parts:
//  1. day one: the page is put in Reg M-D's first day with no results (META.reg / META.perf.reg = {id: 'M-D', since: '2026-12-02'}; the
//     built-in M-C snapshot is then refused by builtinOk(), and RES is emptied), then #meta, #home, #pokemon=Gyarados, #box and #sets are
//     visited at 390 and 1440. Fails on a page error, on "Not rated yet", on a claim of results that don't exist ("#N of M with results"),
//     or if Gyarados doesn't show its Reg M-C rating with its label (never the stats-led 97).
//  2. the page's own data: V2.unrated is false for every Pokémon, V2.noRatings is false, the Meta page still shows tiers and "#1 right now";
//     on an established regulation (Reg M-C since Sep 1) no Pokémon carries a stand-in.
//   PAGE=app/dist/v2.html node experiments/unrated-test.mjs   (a --v2 build; exit 1 on any failure)
import {chromium} from 'playwright'; import path from 'node:path';
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
let fails = 0; const ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) fails++; };
const b = await chromium.launch();
const DAY1 = `(() => { const R = {id: 'M-D', since: '2026-12-02'}; META.reg = R; META.perf = {reg: R}; META.results = null; RES = null; metaVersion++;
  S.box = ['Gyarados'].concat((S.box || []).filter(n => n !== 'Gyarados')); return 'ok'; })()`;
// what a rating looks like in words: "97", "S tier", "#1 right now", "#3 of 40", "Rated 97", "Why it rates 97"
const BAD = [[/\b[SABCDF]\s*tier\b/, 'a tier'], [/#\d+ right now/i, '"#N right now"'], [/right now\s*#?1\b/i, 'a #1'], [/#\d+ of \d+/, 'a rank "#N of M"'],
  [/\brated\s+(number\s+)?\d+(?!\s*[–-])/i, '"rated N"'], [/\brates\s+\d/i, '"rates N"'], [/\bThe top 10\b/i, 'the top 10'], [/\bThe four highest rated\b/i, 'the four highest rated']];
const scan = async q => q.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const main = document.querySelector('#main') || document.body;
  return {text: main.innerText, labels: [...main.querySelectorAll('[aria-label]')].filter(vis).map(e => e.getAttribute('aria-label')).join('\n')}; });
const open = async (w, hash, fake) => { const ctx = await b.newContext({viewport: {width: w, height: w < 700 ? 844 : 900}}); const q = await ctx.newPage();
  const errs = []; q.on('pageerror', e => errs.push(String(e.message || e)));
  await q.addInitScript(() => { window.__PL_TEST = 1; }); await q.goto('file://' + PAGE + '#about', {timeout: 90000}); await q.waitForTimeout(2500);
  if (fake) await q.evaluate(c => window.__ev(c), DAY1);
  await q.evaluate(h => { location.hash = h; }, hash); await q.waitForTimeout(1500); return {q, ctx, errs}; };

console.log('Day one of Reg M-D, no results:');
for (const w of [390, 1440]) for (const h of ['#meta', '#home', '#pokemon=Gyarados', '#box', '#sets']) {
  const {q, ctx, errs} = await open(w, h, true);
  const st = await q.evaluate(() => window.__ev(`JSON.stringify({none: typeof V2.noRatings === 'function' ? V2.noRatings() : 'missing', gy: (rating(byName.get('Gyarados')) || {}).total, reg: (regInfo() || {}).id})`));
  const {text} = await scan(q), gyR = JSON.parse(await q.evaluate(() => window.__ev(`JSON.stringify({mc: RATINGS_MC.r.Gyarados, si: (rating(byName.get('Gyarados')) || {}).standIn, rs: RS(rating(byName.get('Gyarados')).total)})`)));
  ok(!errs.length && !/Not rated yet/.test(text) && !/#\d+ of \d+ with/.test(text) && !/against the \d+ Pokémon with tournament results/.test(text),
    `${h} at ${w}: every Pokémon rated (no "Not rated yet"), no claim of results that don't exist, no page error ${st}${errs.length ? '\n          page error: ' + errs.slice(0, 2).join(' | ') : ''}`);
  if (h === '#pokemon=Gyarados') ok(gyR.si === 'mc' && new RegExp('\\b' + gyR.rs + '\\b').test(text) && /Reg\sM.C rating/.test(text) && /its Reg\sM.C rating stands in/.test(text) && !/\b97\b(?!%)/.test(text),
    `${h} at ${w}: Gyarados shows its Reg M-C rating ${gyR.mc} (${gyR.rs} shown), labelled, never the stats-led 97`);
  await ctx.close(); }

console.log('Today (the page\'s own Reg M-C data): unchanged');
{ const {q, ctx, errs} = await open(1440, '#meta', false);
  const r = JSON.parse(await q.evaluate(() => window.__ev(`JSON.stringify({has: typeof V2.unrated === 'function', none: typeof V2.noRatings === 'function' ? V2.noRatings() : null,
    young: typeof V2.regYoung === 'function' ? V2.regYoung() : null, unr: typeof V2.unrated === 'function' ? ROSTER.filter(p => V2.unrated(p)).map(p => p.n) : null, n: ROSTER.length,
    reg: regInfo(), rated: lairRows().length, si: ROSTER.filter(p => (rating(p) || {}).standIn).length, same: typeof V2.ratedRows === 'function' ? V2.ratedRows().map(x => x.p.n).join() === lairRows().map(x => x.p.n).join() : null})`)));
  ok(r.has && r.none === false && Array.isArray(r.unr) && r.unr.length === 0 && r.same === true, /* the built-in data is Reg M-D's own since Dec 2 (stand-ins there are expected; checked below on Reg M-C) */
    `every one of ${r.n} Pokémon is rated as before (${JSON.stringify({reg: r.reg, noRatings: r.none, regYoung: r.young, unrated: r.unr && r.unr.slice(0, 5), sameRows: r.same, standIns: r.si})})`);
  const {text} = await scan(q);
  ok(/#1 right now/.test(text) && /\b[SA] tier\b/.test(text), 'the Meta page still shows "#1 right now" and tiers (so the day-one checks can fail)');
  /* the live site's own regulation line (out/reg.json: M-C since Sep 1, day 86 today): still past the first 28 days, so nothing changes */
  const r2 = JSON.parse(await q.evaluate(() => window.__ev(`(() => { META.reg = {id: 'M-C', since: '2026-09-01'}; metaVersion++;
    return JSON.stringify({reg: regInfo(), young: typeof V2.regYoung === 'function' ? V2.regYoung() : null, unr: typeof V2.unrated === 'function' ? ROSTER.filter(p => V2.unrated(p)).length : null, si: ROSTER.filter(p => (rating(p) || {}).standIn).length}); })()`)));
  ok(r2.young === false && r2.unr === 0 && r2.si === 0, `with an established regulation line (Reg M-C since Sep 1) nobody is unrated and nobody carries a stand-in (${JSON.stringify(r2)})`);
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : ''));
  await ctx.close(); }
await b.close();
console.log(fails ? `unrated test: ${fails} FAILED` : 'unrated test: all passed');
process.exit(fails ? 1 : 0);
