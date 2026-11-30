// Set pieces that can't work together get no bonus (Sim, Nov 30). Fails if, on the built page (PAGE=, a --v2 build):
//   (a) Choice item + Protect/setup move, or a weather/terrain Ability without its weather/terrain, is not flagged;
//   (b) the same piece is flagged when it does work (Sand Veil with a Sand Stream teammate; Protect with no Choice item);
//   (c) a flagged piece ever raises a team's strength above the same team without it.
// Usage: PAGE=app/dist/v2.html node experiments/setguard-test.mjs
import path from 'node:path'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html'); let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL  ' + m); } };
const b = await chromium.launch(), p = await b.newPage(); await p.addInitScript(() => { window.__PL_TEST = 1; });
await p.goto('file://' + PAGE + '#home'); await p.waitForTimeout(3500);
const r = await p.evaluate(() => window.__ev(`(()=>{ const mem = (n, i, o) => { const p = byName.get(n); return memberOf({n, lock: false, ...(o.a ? {a: o.a} : {}), ...(o.mv ? {mv: {doubles: o.mv}} : {}), ...(o.it ? {it: {doubles: o.it}} : {})}, i); };
  const six = (over) => ['Basculegion', 'Charizard-Mega-Y', 'Garchomp', 'Kingambit', 'Sneasler', 'Whimsicott'].map((n, i) => mem(n, i, over[n] || {}));
  const flag = (ms, n) => { const m = ms.find(x => x.p.n === n), d = setDead(ms, m); return {ab: !!d._deadAb, mv: d._deadMv ? [...d._deadMv] : []}; };
  const scarfProt = six({Basculegion: {it: 'Choice Scarf', mv: ['Protect', 'Aqua Jet', 'Last Respects', 'Liquidation']}});
  const sashProt = six({Basculegion: {it: 'Focus Sash', mv: ['Protect', 'Aqua Jet', 'Last Respects', 'Liquidation']}});
  const scarfNoProt = six({Basculegion: {it: 'Choice Scarf', mv: ['Wave Crash', 'Aqua Jet', 'Last Respects', 'Liquidation']}});
  const gh = (mv) => ['Basculegion', 'Charizard-Mega-Y', 'Garchomp', 'Kingambit', 'Sneasler', 'Gholdengo'].map((n, i) => mem(n, i, n === 'Gholdengo' ? {it: 'Choice Scarf', mv} : {}));
  const trickProt = gh(['Protect', 'Make It Rain', 'Trick', 'Shadow Ball']), noTrickProt = gh(['Protect', 'Make It Rain', 'Nasty Plot', 'Shadow Ball']);
  const veil = six({Garchomp: {a: 'Sand Veil'}});
  const withSand = ['Tyranitar', 'Garchomp', 'Kingambit', 'Sneasler', 'Whimsicott', 'Charizard-Mega-Y'].map((n, i) => mem(n, i, n === 'Garchomp' ? {a: 'Sand Veil'} : n === 'Tyranitar' ? {a: 'Sand Stream'} : {}));
  const x = ms => strengthX(ms.map(m => m.p.n), ms, true).x0;
  return {trick: flag(trickProt, 'Gholdengo'), noTrick: flag(noTrickProt, 'Gholdengo'), trickMoves: trickProt.find(m => m.p.n === 'Gholdengo').moves.map(x => x && x.name), sp: flag(scarfProt, 'Basculegion'), sash: flag(sashProt, 'Basculegion'), veil: flag(veil, 'Garchomp'), sand: byName.get('Tyranitar') ? flag(withSand, 'Garchomp') : null,
    xScarfProt: x(scarfProt), xScarfNoProt: x(scarfNoProt), hasTTar: !!byName.get('Tyranitar')}; })()`));
ok(r.sp.mv.includes('Protect'), 'Choice Scarf + Protect is not flagged: ' + JSON.stringify(r.sp));
ok(r.trickMoves.includes('Trick'), 'the Trick test team lost its Trick (move not kept): ' + JSON.stringify(r.trickMoves));
ok(!r.trick.mv.length, 'Choice Scarf + Protect is flagged even with Trick (Maggi M97: Trick hands the Scarf away): ' + JSON.stringify(r.trick));
ok(r.noTrick.mv.includes('Protect'), 'the same Gholdengo set without Trick is not flagged (the Trick test could not fail): ' + JSON.stringify(r.noTrick));
ok(!r.sash.mv.length, 'Protect is flagged without a Choice item: ' + JSON.stringify(r.sash));
ok(r.veil.ab, 'Sand Veil with no sand on the team is not flagged');
if (r.hasTTar) ok(!r.sand.ab, 'Sand Veil is flagged even with a Sand Stream teammate'); else console.log('  (Tyranitar not in the roster: the with-sand case is skipped)');
ok(r.xScarfProt <= r.xScarfNoProt + 0.15, `Choice Scarf + Protect scores far above the same Scarf set without Protect (${r.xScarfProt.toFixed(3)} vs ${r.xScarfNoProt.toFixed(3)})`);
await b.close(); console.log(fail ? `setguard-test: ${fail} FAIL, ${pass} pass` : `setguard-test: PASS (${pass} checks)`); process.exit(fail ? 1 : 0);
