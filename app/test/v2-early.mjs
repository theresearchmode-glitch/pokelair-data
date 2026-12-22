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
    const partial = CH.gradeOf({score: 73, rows: []}, {items: [{k: 'w3', label: 'Weak spots spread out', ok: false}]}, ms.slice(0, 3));
    const explanation = V2.whyHtml(partial, {inline: true});
    out.partial = ['3 of 6', '67 out of 100', '73 points', '−6', 'Weak spots spread out'].every(t => explanation.includes(t));
    const incomplete = ms.map(m=>({...m,custom:true,moves:[{name:'Tackle'}],spread:null}));
    const note = V2.whyHtml(g,{ms:incomplete});
    out.inputs = ['Incomplete moves','1/4','Check assumed set details','stat points','Fewer than three'].every(t=>note.includes(t));
    const complete = incomplete.map(m=>({...m,moves:['Protect','Surf','Taunt','Rest'].map(name=>({name})),heldItem:'Berry',abChosen:true,spread:{mine:true}}));
    out.complete = V2.scoreInputs(complete) === '';
    const row = (n,level) => ({t:{n,d:n,w:1},level});
    const trade = V2.sgTrade({rows:[row('A',1),row('B',3)]},{rows:[row('B',0),row('A',2)]});
    out.trade = trade === 'Now handles A. Loses coverage against B.';
    const pair = ['Basculegion-F','Farigiraf','Golisopod-Mega','Incineroar','Pelipper','Raichu-Mega-Y'].map((n,i) => memberOf({n},i));
    const oldPick = ui.megaPick;
    try {
      const rate = team => CH.gradeOf({score: 90, rows: []}, proChecks(team,true),team).s;
      ui.megaPick = null;
      const first = rate(pair), reverse = rate(pair.slice().reverse());
      ui.megaPick = 'Raichu-Mega-Y';
      const preview = playForm(pair);
      out.stable = first === reverse && first === rate(pair) && preview[2]._base && !preview[5]._base;
    } finally { ui.megaPick = oldPick; }
    out.beforeScale = ms.length === 6 && g.rec?.g === 60 && g.s === 82 && g.w === 0 && g.real === null;
    META.model = {ships: false, mons: {}, dist: {q: Array.from({length: 101}, (_, i) => (i - 50) / 100)}};
    const h = grade();
    out.withScale = Number.isFinite(h.real) && h.w === 60 / 160 && h.s === Math.round(82 * (1 - h.w) + h.real * h.w);
  } finally { RES = previous; }
  META.model = {...(M0 || {}), ships: true}; out.lateW68 = CH.wordOf(68); out.lateRes = typeof V2.f3Res === 'function' ? V2.f3Res({place: 1, record: '9-2', players: 76}) : 'none';
  delete META.model; out.loadingW68 = CH.wordOf(68);
  // Dec 21: nothing stands out in real games: say so and list the hardest by damage calc, never a blank step
  { const real = CH.realVs, RD = lv => ({rows: ['Incineroar','Garchomp','Pelipper','Farigiraf','Archaludon','Sneasler','Amoonguss','Whimsicott','Kingambit','Dragonite','Tyranitar'].slice(0, lv.length).map((n, i) => ({t: {n, d: n, w: 1}, level: lv[i]}))}), view = (w, lv) => { CH.realVs = typeof w === 'function' ? w : () => w && {w, pts: 0}; const d = document.createElement('div'); d.innerHTML = V2.muOut(RD(lv)); return {a: [...d.querySelectorAll('.mu-evl [data-muthr]')].map(x => x.getAttribute('aria-label')).join('|'), n: [...d.querySelectorAll('.mu-evl .mu-lv')].map(x => x.textContent.replace(/[^a-z ]/gi, '')).join(), t: d.textContent}; };
    try { out.even = view('Even match', [3, 1, 0, 2, 1, 1]); out.even9 = view('Even match', Array(11).fill(0)).n.split(',').length; out.even1 = view('Even match', [3, 1, 2]).n; out.even0 = view('Even match', [3, 2]); out.noGames = view(null, [3, 1, 0]); out.part = view(n => n === 'Garchomp' ? {w: 'Even match', pts: 0} : null, [3, 1, 0]); out.stand = view('Favoured', [1, 0]); } finally { CH.realVs = real; } }
  { const keep = {...DATA_AT}, off = modelOff, at = m => { for (const k of Object.keys(DATA_AT)) delete DATA_AT[k]; for (const k of ['results', 'teams', 'events']) noteDataDate(k, {updated: '2026-12-21T19:15:00Z'}); noteDataDate('model', {updated: '2026-12-10T15:00:00Z', ...m}); return dataDateText(); };
    out.dOff = at({ships: false}); out.dOn = at({ships: true}); out.dKept = at({ships: false}) && DATA_AT.model < DATA_AT.results; out.dAgo = V2.freshAgo(Date.parse('2026-12-21T22:15:00Z')); for (const k of Object.keys(DATA_AT)) delete DATA_AT[k]; Object.assign(DATA_AT, keep); modelOff = off; }
  META.model = M0; return JSON.stringify(out); })()`));
const o = JSON.parse(r); let fails = 0; const ok = (c, t) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${t}`); if (!c) fails++; };
ok(o.inputs && o.complete, 'flag missing moves, defaults and limited protection only when applicable');
ok(o.trade, 'suggestions identify gained and lost coverage by opponent name');
ok(o.stable, 'slot order and the chart preview leave the score unchanged on a two-Mega team');
ok(o.partial, 'the explanation uses the scored team and lists its actual deductions');
ok(o.beforeScale, 'keep the early score and real record when the conversion scale is missing');
ok(o.withScale, 'use the existing record blend when the conversion scale is available');
ok(o.early === true && o.w68 === 'Early score' && o.w95 === 'Early score', `model not shipped: every score reads "Early score" (68: ${o.w68}, 95: ${o.w95})`);
ok(o.res && o.res.rec === '9–2' && o.res.players === 76, `model not shipped: the winner's receipt shows its real result (${JSON.stringify(o.res)})`);
ok(o.res4 === null, `only a winner (1st) gets the result line (4th: ${JSON.stringify(o.res4)})`);
ok(o.band === 'solid', `model not shipped: the receipt's band colour is neutral (${o.band})`);
ok(o.lateW68 === 'Needs work' && o.lateRes === null, `model shipped: band words and the score come back by themselves (68: ${o.lateW68}, receipt result: ${JSON.stringify(o.lateRes)})`);
ok(o.loadingW68 === 'Needs work', `no model data yet (still loading) is not "early" (68: ${o.loadingW68})`);
ok(o.even.n === 'No answer,Shaky,Shaky,Shaky' && /every top threat an even match.*hardest ones by damage calc/.test(o.even.t), `every threat even: the hardest by damage calc, worst first (${o.even.n})`);
ok(o.even9 === 8 && o.even1 === 'Shaky' && !o.even0.n && /even match/.test(o.even0.t), `at most 8, never an odd one out, and just the line when none is hard (${o.even9}, ${o.even1}, "${o.even0.n}")`);
ok(/Real-game verdicts aren.t ready yet/.test(o.noGames.t) && !/even match|Real games call/.test(o.noGames.t + o.noGames.a), `no verdicts yet (a new regulation): it says that, and claims no result to a screen reader either (${o.noGames.a})`);
ok(/No top threat stands out in real games so far/.test(o.part.t) && (o.part.a.match(/even match/g) || []).length === 1 && (o.even.a.match(/even match/g) || []).length === 4, `verdicts for some threats only: it doesn't say "every" (${o.part.a})`);
ok(!/even match for this team|aren.t ready|stands out/.test(o.stand.t), 'something stands out: no such line');
ok(/Dec 21/.test(o.dOff) && /Dec 10/.test(o.dOn) && o.dKept && o.dAgo === 'updated 3 h ago', `"Data as of" ignores a model that isn't on, and still counts one that is (${o.dOff}, ${o.dAgo} / ${o.dOn}); the stale-data note still knows its date`);
ok(!errs.length, `no page errors (${errs.length}${errs.length ? ': ' + errs[0] : ''})`);
console.log(fails ? `v2-early: ${fails} failed` : 'v2-early: all passed'); await b.close(); process.exit(fails ? 1 : 0);
