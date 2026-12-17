// Early score (Sim, Dec 9): while a new regulation's win model hasn't shipped (META.model.ships === false), every score's word is
// "Early score", not a band word ("Needs work" read wrong on a tournament winner's receipt), and the Home receipt shows the
// winner's real result ("Won 9–2", "1st/76") instead of a score. Once the model ships, the band words come back by themselves.
// Could fail: before the change CH.early didn't exist and a 68 always read "Needs work". Exit 1 on any failure.
//   PAGE=app/dist/v2.html node app/test/v2-early.mjs   (a --v2 --preview-data build)
import {chromium} from 'playwright'; import path from 'node:path';
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { window.__PL_TEST = 1; });
await p.goto('file://' + PAGE, {timeout: 90000}); await p.waitForTimeout(3000);
const r = await p.evaluate(() => window.__ev(`(() => { const M0 = META.model, out = {};
  META.model = {...(M0 || {}), ships: false};
  out.early = typeof CH.early === 'function' && CH.early(); out.w68 = CH.wordOf(68); out.w95 = CH.wordOf(95);
  out.res = typeof V2.f3Res === 'function' ? V2.f3Res({place: 1, record: '9-2', players: 76}) : null;
  out.res4 = typeof V2.f3Res === 'function' ? V2.f3Res({place: 4, record: '7-3', players: 76}) : 'none';
  out.band = typeof V2.f3Band === 'function' ? V2.f3Band({s: 68}) : null;
  // A qualifying record can arrive before the model has a conversion scale.
  const previous = RES, ms = members();
  try {
    RES = {records: [[ms.map(m => m.p.n), 10, .55, 60]]};
    META.model = {ships: false, mons: {}, dist: null};
    const grade = () => CH.gradeOf({score: 82, rows: []}, {items: []}, ms);
    const g = grade();
    out.beforeScale = ms.length === 6 && g.rec?.g === 60 && g.s === 82 && g.w === 0 && g.real === null;
    META.model = {ships: false, mons: {}, dist: {q: Array.from({length: 101}, (_, i) => (i - 50) / 100)}};
    const h = grade();
    out.withScale = Number.isFinite(h.real) && h.w === 60 / 160 && h.s === Math.round(82 * (1 - h.w) + h.real * h.w);
  } finally { RES = previous; }
  META.model = {...(M0 || {}), ships: true}; out.lateW68 = CH.wordOf(68); out.lateRes = typeof V2.f3Res === 'function' ? V2.f3Res({place: 1, record: '9-2', players: 76}) : 'none';
  delete META.model; out.loadingW68 = CH.wordOf(68);
  META.model = M0; return JSON.stringify(out); })()`));
const o = JSON.parse(r); let fails = 0; const ok = (c, t) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${t}`); if (!c) fails++; };
ok(o.beforeScale, 'keep the early score and real record when the conversion scale is missing');
ok(o.withScale, 'use the existing record blend when the conversion scale is available');
ok(o.early === true && o.w68 === 'Early score' && o.w95 === 'Early score', `model not shipped: every score reads "Early score" (68: ${o.w68}, 95: ${o.w95})`);
ok(o.res && o.res.rec === '9–2' && o.res.players === 76, `model not shipped: the winner's receipt shows its real result (${JSON.stringify(o.res)})`);
ok(o.res4 === null, `only a winner (1st) gets the result line (4th: ${JSON.stringify(o.res4)})`);
ok(o.band === 'solid', `model not shipped: the receipt's band colour is neutral (${o.band})`);
ok(o.lateW68 === 'Needs work' && o.lateRes === null, `model shipped: band words and the score come back by themselves (68: ${o.lateW68}, receipt result: ${JSON.stringify(o.lateRes)})`);
ok(o.loadingW68 === 'Needs work', `no model data yet (still loading) is not "early" (68: ${o.loadingW68})`);
ok(!errs.length, `no page errors (${errs.length}${errs.length ? ': ' + errs[0] : ''})`);
console.log(fails ? `v2-early: ${fails} failed` : 'v2-early: all passed'); await b.close(); process.exit(fails ? 1 : 0);
