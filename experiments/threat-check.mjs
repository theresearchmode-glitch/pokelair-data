// Threat preparation check (permanent; exits 1 on failure). Runs the page's own engine (55-threats.js) in the built page.
// 1) 42 one-on-one verdicts, each written from VGC knowledge before the engine existed, plus the damage behind each verdict
//    compared with Smogon's Champions calc (@smogon/calc gen 0): verdict must match and damage must agree within 1 point of %.
// 2) Support threats judged by their job (Trick Room, screens, redirection), not by "can you KO it".
// 3) Real teams: the user's team that once scored 97 shows its real gaps; regional #1/#2 teams score high readiness.
// Needs playwright and @smogon/calc (npm install --no-save --no-package-lock playwright@1.49.1 @smogon/calc@0.12.0).
// Usage: node experiments/threat-check.mjs
// Dec 22: the verdicts are about the engine, so every case keeps the full sets it was written for (fixtures/threat-sets.json). By name alone a
// case took the day's most common spread, and the first month of Reg M-D ladder stats (about Jan 1) would have flipped three of them and held
// the daily data back. The damage is still compared with Smogon on the day's own sets as well (1a2). After adding or changing a case, run it
// once with --write-sets: it saves the sets of new cases only, and drops those no case uses.
import fs from 'node:fs'; import {createRequire} from 'node:module';
import {withFixtures, withFixturesOfficial, regDayOne, regYoung} from './md-fixtures.mjs';
import {watched} from '../app/test/data-watch.mjs';
const require = createRequire(import.meta.url), {chromium} = require('playwright'), SC = require('@smogon/calc'), {Generations, Pokemon, Move, Field, calculate} = SC, G0 = Generations.get(0);
const APP = new URL('../app/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), OUT = APP + '../out/', rd = f => { try { return JSON.parse(fs.readFileSync(OUT + f, 'utf8')); } catch (e) { return null; } };
const L = rd('limitless.json'), DOCS = {'meta/results': L.results, 'meta/perf': {adj: L.adj, updated: L.updated.slice(0, 10)}, 'meta/doubles_tour': rd('meta_tour.json'), 'meta/teams': rd('teams.json'), 'meta/history': rd('history.json'), 'meta/model': rd('model.json'), 'meta/doubles': rd('meta_ladder.json'), 'meta/doubles_ingame': rd('meta_ingame.json'), 'meta/events': rd('events.json')};
withFixtures(DOCS); /* Reg M-D day (gap G11): no real teams yet -> the fixture teams, with a "fixture teams" line (experiments/md-fixtures.mjs) */
const page = APP + 'verify-threats.html'; fs.writeFileSync(page, '<!doctype html><meta charset="utf-8">' + fs.readFileSync(APP + 'dist/page.html', 'utf8').replace('render();setView(view,false);', 'window.__ev=c=>eval(c);render();setView(view,false);'));
const b = await chromium.launch(), pg = await (await b.newContext({viewport: {width: 1200, height: 900}})).newPage(); const errs = [];
pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(D => { window.claude = {use: async n => n === 'db' ? {doc: p => ({onSnapshot: cb => { setTimeout(() => cb({exists: !!D[p], data: () => D[p]}), 5); return () => {}; }, get: async () => ({exists: false}), set: async () => {}})} : null}; }, DOCS);
await pg.goto('file://' + page); await pg.waitForTimeout(3500);
const ev = (c, a) => pg.evaluate(([c, a]) => window.__ev(`(${c})`)(a), [c, a]);
const SETS_FILE = new URL('./fixtures/threat-sets.json', import.meta.url), SETS = JSON.parse(fs.readFileSync(SETS_FILE, 'utf8')), WRITE = process.argv.includes('--write-sets'), usedSets = {};
const n = x => typeof x === 'string' ? {n: x} : x;
// the case's own full set (item, ability, nature, points, moves) for what the case names
const pin = async x => { const spec = n(x), k = JSON.stringify(spec); if (!SETS[k]) { if (!WRITE) throw new Error(`threat-check: no saved set for ${k}: run it once with --write-sets`);
    const {spe, ...set} = await ev(`(a) => THR.pair(a, a, {}).a`, spec); SETS[k] = set; }
  return usedSets[k] = SETS[k]; };
const pins = async t => t ? Promise.all(t.map(pin)) : null;
const SNEAS_SEED = {n: 'Sneasler', item: 'Psychic Seed', ability: 'Unburden', nat: 'Adamant', sp: {hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32}, moves: ['Close Combat', 'Dire Claw', 'Protect', 'Fake Out']};
const HYD = {n: 'Hydreigon', item: 'Choice Scarf', ability: 'Levitate', nat: 'Modest', sp: {hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32}, moves: ['Dark Pulse', 'Draco Meteor', 'Earth Power', 'Snarl']};
const TORK = {n: 'Torkoal'}, FARI = {n: 'Farigiraf'};
// [member, threat, team (null = alone), expected kind, note]
const C = [
  // Oct 28: Low Kick is calculated now (Kingambit 120-power Low Kick into 75 kg Incineroar: 50.5-59.4%, same as Smogon), so
  // Incineroar wins 1-on-1 (faster, both 2HKO) but no longer walls it: an answer, not a counter
  // Dec 8: these Kingambit cases were written for its Assault Vest set; on Dec 8 Life Orb passed it as the most used item (26.8% vs
  // 24.7%) and the verdicts changed with it, correctly. So each case names its set: Assault Vest as written, plus the Life Orb case.
  ['Incineroar', {n: 'Kingambit', item: 'Assault Vest'}, null, 'soft', 'Flare Blitz 2HKOs and Incineroar moves first; Kingambit\'s Low Kick 2HKOs back; Intimidate triggers Defiant'],
  ['Incineroar', {n: 'Kingambit', item: 'Life Orb'}, null, 'warn', 'Life Orb Low Kick plus the Defiant boost from Intimidate: Intimidate backfires'],
  [{n: 'Kingambit', moves: ['Low Kick']}, 'Tyranitar', null, 'any', 'Low Kick into 202 kg Tyranitar: 120 power, 4x'],
  [{n: 'Kingambit', moves: ['Low Kick']}, 'Archaludon', null, 'any', 'Low Kick into 60 kg Archaludon: 80 power, 2x'],
  [{n: 'Kingambit', moves: ['Low Kick']}, 'Tyranitar-Mega', null, 'any', 'Low Kick into Mega Tyranitar (its own Champions weight)'],
  ['Rillaboom', 'Charizard-Mega-Y', null, 'none', 'Zard OHKOs Rilla in its own sun, Rilla does little'],
  ['Charizard-Mega-Y', 'Rillaboom', null, 'solid', 'faster, sun Heat Wave/Weather Ball OHKOs'],
  ['Rillaboom', 'Basculegion', null, 'solid', 'Grassy Glide priority in its own terrain, SE'],
  ['Sneasler', 'Kingambit', null, 'solid', 'faster, Close Combat 4x'],
  ['Kingambit', 'Sneasler', null, 'none', 'Sneasler outspeeds and KOs; Kingambit has nothing SE'],
  ['Gholdengo', 'Floette-Mega', null, 'solid', 'Make It Rain SE, resists Fairy'],
  ['Floette-Mega', 'Gholdengo', null, 'none', 'Fairy resisted by Steel, Gholdengo hits it SE'],
  [{n: 'Archaludon'}, 'Pelipper', [{n: 'Archaludon'}, {n: 'Pelipper'}], 'solid', 'rain Electro Shot (no charge) 4x on Pelipper'],
  ['Farigiraf', 'Rillaboom', null, 'not-solid', 'no real answer: neutral both ways'],
  ['Sneasler', 'Incineroar', null, 'any', 'Close Combat SE but Incineroar is bulky; check numbers'],
  ['Charizard-Mega-Y', 'Incineroar', null, 'not-solid', 'Incineroar resists Fire; Zard is not an answer'],
  ['Garchomp', 'Raichu-Mega-Y', null, 'any', 'Earthquake SE; depends on speed and bulk'],
  ['Whimsicott', 'Kingambit', null, 'none', 'Fairy resisted, Whimsicott does nothing'],
  [TORK, 'Kingambit', [TORK, FARI, {n: 'Snorlax'}, {n: 'Incineroar'}], 'any', 'TR team: slow Torkoal moves first under TR'],
  ['Incineroar', 'Sneasler', null, 'soft', 'Sneasler wins with CC; Intimidate helps (Unburden does not block it)'],
  ['Primarina', 'Garchomp', null, 'any', 'Moonblast SE; Primarina bulky but slower'],
  ['Volcarona', 'Rillaboom', null, 'solid', 'Fire/Bug Heat Wave SE, faster, resists Grass'],
  ['Kingambit', 'Gholdengo', null, 'solid', 'Kowtow Cleave SE, Steel resists Make It Rain'],
  ['Gholdengo', 'Kingambit', null, 'none', 'Kingambit resists Steel and hits SE'],
  /* Nov 9: Pelipper's set is pinned. Its default became the most common complete tournament set (Helping Hand / Hurricane / Weather
     Ball / Wide Guard, no Tailwind), so the unpinned row flipped with the data. With Tailwind it moves first and OHKOs; without it
     Zard Y is faster and its Ancient Power does 86-102%, so a high roll KOs Pelipper first: soft */
  [{n: 'Pelipper', ability: 'Drizzle', item: 'Damp Rock', moves: ['Hurricane', 'Weather Ball', 'Tailwind', 'Protect']}, 'Charizard-Mega-Y', [{n: 'Pelipper', ability: 'Drizzle', item: 'Damp Rock', moves: ['Hurricane', 'Weather Ball', 'Tailwind', 'Protect']}], 'solid', 'your rain: Weather Ball SE on Zard, Tailwind first'],
  /* Dec 2: the team is this same no-Tailwind Pelipper. It was {n: 'Pelipper'} (the default set), which only lacked Tailwind while the
     default came from tournament sheets; on Reg M-D day one the default is the built-in Reg M-C set, which runs Tailwind, so the case
     no longer tested "no Tailwind". With Tailwind on the team it is solid (case above), so this still fails if speed order breaks. */
  [{n: 'Pelipper', ability: 'Drizzle', item: 'Damp Rock', moves: ['Helping Hand', 'Hurricane', 'Weather Ball', 'Wide Guard']}, 'Charizard-Mega-Y', [{n: 'Pelipper', ability: 'Drizzle', item: 'Damp Rock', moves: ['Helping Hand', 'Hurricane', 'Weather Ball', 'Wide Guard']}], 'soft', 'no Tailwind: Zard faster, Ancient Power 86-102% can KO first'],
  /* Nov 24: Basculegion's set is pinned, like Pelipper's. Its most-used item flipped from Choice Scarf (28%) to Life Orb (28.1%) on Nov 22,
     so the unpinned row flipped with the data. With Scarf it moves first and OHKOs; with Life Orb Zard Y is faster and Solar Beam OHKOs first */
  [{n: 'Basculegion', ability: 'Adaptability', item: 'Choice Scarf', moves: ['Wave Crash', 'Last Respects', 'Aqua Jet', 'Flip Turn']}, 'Charizard-Mega-Y', null, 'solid', 'Scarf: Wave Crash SE, Adaptability, faster'],
  [{n: 'Basculegion', ability: 'Adaptability', item: 'Life Orb', moves: ['Aqua Jet', 'Last Respects', 'Protect', 'Wave Crash']}, 'Charizard-Mega-Y', null, 'none', 'Life Orb: Zard Y faster, Solar Beam OHKOs first'],
  ['Charizard-Mega-Y', 'Kingambit', null, 'solid', 'sun Heat Wave 2x on Steel, Zard faster'],
  ['Kingambit', 'Charizard-Mega-Y', null, 'none', 'Zard faster and KOs with Fire'],
  ['Garchomp', 'Archaludon', null, 'any', 'Earthquake SE; Archaludon Draco back'],
  ['Rillaboom', 'Archaludon', null, 'answer', 'High Horsepower SE on Steel: Rillaboom wins the 1-on-1 but takes about half back (the original "none" expectation forgot High Horsepower)'],
  ['Archaludon', 'Rillaboom', null, 'any', 'resists Grass, hits neutral'],
  ['Farigiraf', 'Sneasler', null, 'solid', 'Psychic 4x on Poison/Fighting, Farigiraf resists Fighting'],
  ['Raichu-Mega-X', 'Pelipper', null, 'solid', 'Electric 4x on Water/Flying'],
  [HYD, 'Gholdengo', null, 'solid', 'Scarf, Dark Pulse/Earth Power SE'],
  [{n: 'Whimsicott', moves: ['Taunt', 'Tailwind', 'Moonblast', 'Encore']}, 'Gholdengo', null, 'none', 'Good as Gold blocks Taunt; Fairy resisted'],
  ['Sinistcha', 'Basculegion', null, 'any', 'Matcha Gotcha SE on Water'],
  ['Incineroar', 'Rillaboom', null, 'solid', 'Flare Blitz SE, resists Grass'],
  [TORK, 'Garchomp', [TORK], 'none', 'not a TR team: Torkoal is slower and weak to Ground'],
  ['Garchomp', 'Raichu-Mega-Y', [{n: 'Garchomp'}, {n: 'Whimsicott'}], 'any', 'with Tailwind Garchomp moves first'],
  [SNEAS_SEED, 'Raichu-Mega-Y', [SNEAS_SEED, {n: 'Indeedee-F'}], 'any', 'Psychic Surge partner pops the seed: Unburden 2x speed'],
  [SNEAS_SEED, 'Kingambit', [SNEAS_SEED, {n: 'Raichu-Mega-X'}], 'solid', 'no Psychic Terrain (seed dead) but Sneasler is faster anyway'],
  [HYD, 'Raichu-Mega-Y', null, 'any', 'user team: Scarf Hydreigon resists Psychic, Dark Pulse SE'],
  ['Venusaur', 'Basculegion', null, 'any', 'Grass SE on Water; Basculegion faster'],
  ['Arcanine-Hisui', 'Kingambit', null, 'any', 'Fighting-weak Rock/Fire; Intimidate vs Defiant'],
  ['Tyranitar-Mega', 'Charizard-Mega-Y', null, 'solid', 'Sand Stream overrides sun, Rock moves 4x'],
  ['Milotic', 'Charizard-Mega-Y', null, 'any', 'Water SE but sun halves Water when Zard sets it'],
];
const W = {sun: 'Sun', rain: 'Rain', sand: 'Sand', snow: 'Snow'}, T = {grassy: 'Grassy', electric: 'Electric', psychic: 'Psychic', misty: 'Misty'};
function smogon(aS, dS, mv, field) {
  try { const mk = s => new Pokemon(G0, s.n, {level: 50, nature: s.nat, evs: {hp: s.sp.hp, atk: s.sp.atk, def: s.sp.def, spa: s.sp.spa, spd: s.sp.spd, spe: s.sp.spe}, ability: s.ability, item: s.item || undefined});
    const r = calculate(G0, mk(aS), mk(dS), new Move(G0, mv), new Field({gameType: 'Doubles', weather: W[field.weather], terrain: T[field.terrain]}));
    const d = Array.isArray(r.damage) ? r.damage : [r.damage]; const hp = r.defender.maxHP(); return [+(100 * Math.min(...d) / hp).toFixed(1), +(100 * Math.max(...d) / hp).toFixed(1)]; }
  catch (e) { return null; } }
let pass = 0, nPass = 0, nCmp = 0, nNoItem = 0; const lines = [], fails = [], noItem = new Set();
// the damage behind a verdict against Smogon's calc, both ways: {num: the printed line, numOK}
const vsSmogon = async (ms, ts, r) => {
  const pr = await ev(`(a) => [THR.pair(a[0], a[1], a[2]), THR.pair(a[1], a[0], a[2])]`, [ms, ts, r.field]);
  let num = '', numOK = true;
  for (let [P, mv] of [[pr[0], r.o && (r.o.name || r.o.mv)], [pr[1], r.d && (r.d.name || r.d.mv)]]) { if (!mv) continue;
    /* Dec 3 (Reg M-D): Smogon's calc 0.12.0 (the newest, checked) doesn't know the items M-D added (Choice Specs, Assault Vest...), so it
       ignores them and every comparison with one differs. Then both sides are worked out again with that item taken off, so the damage
       math is still compared (the items themselves are checked against Showdown in calc-check.mjs) */
    const unk = it => !!it && !G0.items.get(SC.toID(it)), drop = s => unk(s.item) ? {...s, item: 'none'} : s;
    if (unk(P.a.item) || unk(P.d.item)) { const a2 = drop(P.a), d2 = drop(P.d); P = await ev(`(a) => THR.pair(a[0], a[1], a[2])`, [a2, d2, r.field]); P.a = P.a || a2; P.d = P.d || d2; for (const it of [pr[0].a.item, pr[0].d.item].filter(unk)) noItem.add(it); nNoItem++; }
    const mine = P.out.find(x => x.mv === mv); if (!mine) continue; const ref = smogon(P.a, P.d, mv, r.field); if (!ref) continue; nCmp++;
    const ok = Math.abs(ref[0] - mine.pct[0]) <= 1 && Math.abs(ref[1] - mine.pct[1]) <= 1; if (ok) nPass++; else numOK = false;
    num += ` | ${P.a.n} ${mv}: page ${mine.pct[0]}-${mine.pct[1]}% vs Smogon ${ref.join('-')}%`; }
  return {num, numOK}; };
for (const [m, t, team, exp, note] of C) {
  const ms = await pin(m), ts = await pin(t), tm = await pins(team);
  const r = await ev(`(a) => THR.one(a[0], a[1], a[2])`, [ms, ts, tm]);
  const {num, numOK} = await vsSmogon(ms, ts, r);
  const got = r.kind, verdictOK = exp === 'any' || (exp === 'answer' && (got === 'solid' || got === 'soft')) || (exp === 'not-solid' ? got !== 'solid' : exp === 'solid+warn' ? got === 'solid' : got === exp);
  if (verdictOK && numOK) pass++; else fails.push(`${ms.n} vs ${ts.n}: expected ${exp}, got ${got}${numOK ? '' : ' (damage differs from Smogon)'}`);
  lines.push(`${verdictOK && numOK ? 'PASS' : 'FAIL'} ${ms.n} vs ${ts.n}: expected ${exp}, got ${got}${r.why ? ' (' + r.why + ')' : ''} [field ${r.field.weather || '-'}/${r.field.terrain || '-'}; speed ${r.sm} vs ${r.st}${r.first ? ', first ' + r.how : ''}; hits ${r.nM} vs ${r.nT}]${num}`);
}
// 1a2) the same pairs on the day's own sets: only the damage is compared (which set is popular today decides who wins, not the engine)
let dayN = 0, dayOK = 0; for (const [m, t, team] of [...C]) { const ms = n(m), ts = n(t), r = await ev(`(a) => THR.one(a[0], a[1], a[2])`, [ms, ts, team ? team.map(n) : null]), {num, numOK} = await vsSmogon(ms, ts, r); dayN++;
  if (numOK) dayOK++; else { fails.push(`${ms.n} vs ${ts.n} on today's sets: damage differs from Smogon${num}`); lines.push(`FAIL ${ms.n} vs ${ts.n} on today's sets${num}`); } }
lines.push(`${dayOK === dayN ? 'PASS' : 'FAIL'} damage on today's own sets agrees with Smogon in ${dayOK} of ${dayN} pairs`);
// 1b) accuracy: a sub-85% move can't make a solid answer; No Guard and rain-Hurricane always hit
for (const [m, t, chk, note] of [
  [{n: 'Hydreigon', moves: ['Focus Blast']}, 'Kingambit', r => r.o && r.o.acc === 70 && r.kind !== 'solid', 'Focus Blast is 70%: never a solid answer'],
  [{n: 'Raichu-Mega-Y', moves: ['Focus Blast']}, 'Kingambit', r => r.o && r.o.acc === 100, 'No Guard: Focus Blast always hits'],
  [{n: 'Pelipper', ability: 'Drizzle', moves: ['Hurricane']}, 'Rillaboom', r => r.o && r.o.acc === 100, 'Hurricane always hits in rain']]) {
  const r = await ev(`(a) => THR.one(a[0], a[1], null)`, [await pin(m), await pin(t)]); const ok = !!chk(r);
  if (ok) pass++; else fails.push(`accuracy: ${note} (got ${r.kind}, ${r.o && r.o.mv})`); C.push(0);
  lines.push(`${ok ? 'PASS' : 'FAIL'} accuracy: ${note} (${r.kind}; ${r.o && r.o.mv})`); }
// 1c) mechanics from the move data: priority brackets, two-turn moves, guaranteed drops, ally-hitting spread moves
{ const M = await ev(`() => { const mv = n => mvByName.get(n);
    return {fake: movePrio(mv('Fake Out'), 'Intimidate'), twP: movePrio(mv('Tailwind'), 'Prankster'), prot: movePrio(mv('Protect'), ''), hh: movePrio(mv('Helping Hand'), ''), fm: movePrio(mv('Follow Me'), ''), tr: movePrio(mv('Trick Room'), ''),
      es: movePrio(mv('Extreme Speed'), ''), ggT: movePrio(mv('Grassy Glide'), '', {terrain: 'grassy'}), gg: movePrio(mv('Grassy Glide'), '', {terrain: ''}), wg: movePrio(mv('Wide Guard'), ''),
      eqAlly: allyHit(mv('Earthquake'), {p: byName.get('Incineroar'), ability: 'Intimidate'}), eqFly: allyHit(mv('Earthquake'), {p: byName.get('Charizard-Mega-Y'), ability: 'Drought'}),
      eqLev: allyHit(mv('Earthquake'), {p: byName.get('Hydreigon'), ability: 'Levitate'}), eqBal: allyHit(mv('Earthquake'), {p: byName.get('Incineroar'), ability: 'Intimidate', item: 'Air Balloon'}),
      dcAlly: allyHit(mv('Discharge'), {p: byName.get('Garchomp'), ability: 'Rough Skin'}), hvFoes: allyHit(mv('Hyper Voice'), {p: byName.get('Incineroar'), ability: 'Intimidate'}) }; }`);
  for (const [ok, note] of [[M.fake === 3 && M.twP === 1 && M.fake > M.twP, `Fake Out +3 goes before Prankster Tailwind +1 (${M.fake} vs ${M.twP})`],
    [M.prot === 4 && M.hh === 5 && M.fm === 2 && M.tr === -7 && M.es === 2 && M.wg === 3, `brackets: Protect ${M.prot}, Helping Hand ${M.hh}, Follow Me ${M.fm}, Trick Room ${M.tr}, Extreme Speed ${M.es}, Wide Guard ${M.wg}`],
    [M.ggT === 1 && M.gg === 0, `Grassy Glide +1 only in Grassy Terrain (${M.ggT} / ${M.gg})`],
    [M.eqAlly && !M.eqFly && !M.eqLev && !M.eqBal && !M.dcAlly && !M.hvFoes, `Earthquake hits a grounded partner, not Flying / Levitate / Air Balloon; Discharge doesn't touch Ground types; Hyper Voice never hits the ally`]]) {
    if (ok) pass++; else fails.push('mechanics: ' + note); C.push(0); lines.push(`${ok ? 'PASS' : 'FAIL'} mechanics: ${note}`); }
  const arch = await pin({n: 'Archaludon', moves: ['Electro Shot']}), tgt = await pin('Gyarados');
  const sun = await ev(`(a) => THR.one(a[0], a[1], a[2])`, [arch, tgt, [arch, await pin('Charizard-Mega-Y')]]), rain = await ev(`(a) => THR.one(a[0], a[1], a[2])`, [arch, tgt, [arch, await pin('Pelipper')]]);
  const okE = sun.o && sun.o.charge && rain.o && !rain.o.charge; if (okE) pass++; else fails.push(`mechanics: Electro Shot charges in sun, fires at once in rain (sun ${sun.o && sun.o.mv}, rain ${rain.o && rain.o.mv})`); C.push(0);
  lines.push(`${okE ? 'PASS' : 'FAIL'} mechanics: Electro Shot charges first next to sun (${sun.o && sun.o.mv}, ${sun.nM} hits), fires at once in rain (${rain.o && rain.o.mv}, ${rain.nM} hits)`);
  const gh = await pin({n: 'Primarina', moves: ['Moonblast']}), sn = await ev(`(a) => THR.one(a[0], a[1], null)`, [await pin({n: 'Incineroar', moves: ['Snarl']}), gh]), bi = await ev(`(a) => THR.one(a[0], a[1], null)`, [await pin({n: 'Incineroar', moves: ['Bite']}), gh]);
  const okS = sn.nT > bi.nT; if (okS) pass++; else fails.push(`mechanics: Snarl lowers its later hits (${sn.nT} vs ${bi.nT} hits to KO)`); C.push(0);
  lines.push(`${okS ? 'PASS' : 'FAIL'} mechanics: after Incineroar's Snarl, Primarina needs ${sn.nT} Moonblasts to KO it (${bi.nT} after a Bite)`); }
// 1c) fixed damage (Oct 28: Super Fang / Ruination returned 0 because the move data's fixed: 0 read as a fixed amount)
{ const r = await ev(`() => { const d = (a, t, m) => damage({atk: {p: byName.get(a), sp: 32, nat: 'Adamant', item: '', ability: byName.get(a).a[0]}, def: {p: byName.get(t), hpSp: 32, defSp: 0, spdSp: 0, nat: 'Careful', item: '', ability: byName.get(t).a[0]}, move: mvByName.get(m), spread: false, weather: '', terrain: ''});
    const sf = d('Maushold', 'Kingambit', 'Super Fang'), st = d('Incineroar', 'Kingambit', 'Seismic Toss'), ru = mvByName.get('Ruination') ? d('Kingambit', 'Incineroar', 'Ruination') : null;
    return {sf: [sf.min, sf.max, sf.hp], st: [st.min, st.max], ru: ru && [ru.min, ru.hp]}; }`, null);
  for (const [ok, note] of [[r.sf[0] === Math.floor(r.sf[2] / 2) && r.sf[1] === r.sf[0], `Super Fang = half the target's HP (${r.sf.join('/')})`], [r.st[0] === 50 && r.st[1] === 50, `Seismic Toss = 50 at level 50 (${r.st.join('-')})`], [!r.ru || r.ru[0] === Math.floor(r.ru[1] / 2), `Ruination = half HP (${r.ru && r.ru.join('/')})`]]) {
    if (ok) pass++; else fails.push('fixed damage: ' + note); C.push(0); lines.push(`${ok ? 'PASS' : 'FAIL'} fixed damage: ${note}`); } }
// 1d) mechanics found by the simulator / replay comparison (Oct 28): each must stay fixed
{ const r = await ev(`() => { const S = (n, it, ab, sp = 32) => ({p: byName.get(n), sp, spA: sp, spS: sp, nat: 'Hardy', item: it || '', ability: ab || byName.get(n).a[0]}), T = (n, it, ab) => ({p: byName.get(n), hpSp: 32, defSp: 0, spdSp: 0, nat: 'Hardy', item: it || '', ability: ab || byName.get(n).a[0]});
    const d = (a, t, m, x = {}) => damage({atk: a, def: t, move: mvByName.get(m), spread: false, weather: '', terrain: '', ...x});
    const lb = d(S('Pikachu', 'Light Ball', 'Static'), T('Incineroar'), 'Thunderbolt'), nb = d(S('Pikachu', '', 'Static'), T('Incineroar'), 'Thunderbolt');
    const dd = d(S('Dragapult', '', 'Clear Body'), T('Garchomp'), 'Dragon Darts'), dd2 = d(S('Dragapult', '', 'Clear Body'), T('Garchomp'), 'Dragon Darts', {dartsBoth: true});
    const fa0 = d(S('Whimsicott', '', 'Prankster'), T('Kingambit'), 'Moonblast'), fa = d(S('Whimsicott', '', 'Prankster'), T('Kingambit'), 'Moonblast', {auras: ['Fairy Aura']});
    const pg = byName.get('Charizard-Mega-Y') && mvByName.get('Poltergeist') ? d(S('Gengar'), T('Charizard-Mega-Y'), 'Poltergeist') : {max: 1};
    const gw = mvByName.get('Brave Bird') && byName.get('Talonflame') ? [d(S('Talonflame', '', 'Gale Wings'), T('Indeedee-F'), 'Brave Bird', {terrain: 'psychic'}).max, d(S('Talonflame', '', 'Gale Wings'), T('Indeedee-F'), 'Brave Bird', {terrain: 'psychic', atkFullHp: false}).max] : [0, 1];
    const ms = typeof WEATHER_OF === 'object' ? WEATHER_OF['Mega Sol'] : null, ms2 = typeof sideField === 'function' && byName.get('Meganium-Mega') ? sideField([memberOf({n: 'Meganium-Mega', a: null}, 0), memberOf({n: 'Venusaur', a: null}, 1)]).weather : '';
    return {lb: lb.max / nb.max, dd: dd2.max / dd.max, fa: fa.max / fa0.max, pg: pg.max, gw, ms, ms2}; }`, null);
  for (const [ok, note] of [[r.lb > 1.9, `Light Ball doubles Pikachu's damage (×${r.lb.toFixed(2)})`], [r.dd > 1.9, `Dragon Darts: one dart per foe, both only when asked (×${r.dd.toFixed(2)})`],
      [r.fa > 1.3, `a partner's Fairy Aura boosts Fairy moves (×${r.fa.toFixed(2)})`], [r.pg > 0, `Poltergeist hits a Mega (it holds its stone): ${r.pg}`],
      [r.gw[0] === 0 && r.gw[1] > 0, `Gale Wings Brave Bird is blocked by Psychic Terrain only at full HP (${r.gw.join(' / ')})`], [!r.ms && r.ms2 !== 'sun', `Mega Sol does not set sun for the team (${r.ms2 || 'no weather'})`]]) {
    if (ok) pass++; else fails.push('mechanics: ' + note); C.push(0); lines.push(`${ok ? 'PASS' : 'FAIL'} mechanics: ${note}`); } }
// 2) support threats, judged as a whole team
const BB = {n: 'Kingambit', moves: ['Kowtow Cleave', 'Sucker Punch', 'Brick Break', 'Protect']};
const S2 = [
  [[{n: 'Charizard-Mega-Y'}, BB, {n: 'Garchomp'}, {n: 'Whimsicott'}], 'Grimmsnarl', 'handled', 'Brick Break removes its screens'],
  [[{n: 'Charizard-Mega-Y'}, {n: 'Kingambit'}, {n: 'Garchomp'}, {n: 'Basculegion'}], 'Grimmsnarl', 'not-handled', 'no screen breaker, no Infiltrator'],
  // Oct 28 stress test, checked in the Showdown engine: Armor Tail blocks a Prankster (+1) Taunt ("cant ... ability: Armor
  // Tail"), but a normal-priority Taunt goes through
  [[{n: 'Whimsicott', moves: ['Taunt', 'Tailwind', 'Moonblast', 'Protect']}, {n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}], 'Farigiraf', 'not-handled', 'Armor Tail blocks Prankster Taunt'],
  [[{n: 'Kingambit', moves: ['Kowtow Cleave', 'Sucker Punch', 'Taunt', 'Protect']}, {n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}], 'Farigiraf', 'handled', 'a normal-priority Taunt stops its Trick Room (Armor Tail only blocks priority)'],
  [[{n: 'Garchomp'}, {n: 'Basculegion'}, {n: 'Kingambit', item: 'Assault Vest'}], 'Farigiraf', 'not-handled', 'no Taunt, no Trick Room of its own, nothing OHKOs it'],
  [[{n: 'Garchomp'}, {n: 'Basculegion'}, {n: 'Kingambit', item: 'Life Orb'}], 'Farigiraf', 'handled', 'Life Orb Kowtow Cleave OHKOs it before Trick Room goes up'],
  [[{n: 'Farigiraf'}, {n: 'Torkoal'}, {n: 'Snorlax'}, {n: 'Incineroar'}], 'Farigiraf', 'handled', 'a Trick Room team already plays under Trick Room'],
  [[{n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}, {n: 'Kingambit', item: 'Assault Vest'}], 'Indeedee-F', 'not-handled', 'spread attacks beat its Follow Me, but nothing stops its Trick Room'],
  [[{n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}, {n: 'Kingambit', item: 'Life Orb'}], 'Indeedee-F', 'handled', 'Life Orb Kowtow Cleave OHKOs it before Trick Room goes up'],
  [[{n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}, {n: 'Kingambit', moves: ['Kowtow Cleave', 'Sucker Punch', 'Taunt', 'Protect']}], 'Indeedee-F', 'handled', 'spread attacks beat Follow Me and a normal-priority Taunt stops Trick Room'],
  [[{n: 'Charizard-Mega-Y'}, {n: 'Garchomp'}, {n: 'Whimsicott', moves: ['Taunt', 'Tailwind', 'Moonblast', 'Protect']}], 'Indeedee-F', 'not-handled', 'Prankster Taunt fails into Indeedee-F in its own Psychic Terrain'],
];
/* Dec 21: the threat's own set is pinned to the job each case is about. By name alone it took the day's most common set, and when
   Indeedee-F's stopped carrying Trick Room (Dec 21 data) "nothing stops its Trick Room" had nothing to judge. The rule is what is
   tested here; which set players run today is not. */
const PIN = {'Indeedee-F': {ability: 'Psychic Surge', moves: ['Follow Me', 'Trick Room', 'Psychic', 'Helping Hand']},
  Farigiraf: {ability: 'Armor Tail', moves: ['Trick Room', 'Psychic', 'Helping Hand', 'Protect']},
  Grimmsnarl: {ability: 'Prankster', moves: ['Reflect', 'Light Screen', 'Spirit Break', 'Thunder Wave']}};
let p2 = 0; const l2 = [];
for (const [team, t, exp, note] of S2) { let r; try { r = await ev(`(a) => THR.teamVs(a[0], a[1])`, [await pins(team), await pin({n: t, ...(PIN[t] || {})})]); } catch (e) { r = {label: 'error: ' + e.message.slice(0, 80), level: -1}; }
  const ok = exp === 'handled' ? r.level >= 2 : r.level <= 1; if (ok) p2++; else fails.push(`support ${t} vs ${team.map(x => x.n).join('/')}: expected ${exp}, got ${r.label}`);
  l2.push(`${ok ? 'PASS' : 'FAIL'} ${t} vs ${team.map(x => x.n).join(', ')}: expected ${exp}, got ${r.label}${r.mode ? ' [judged by ' + r.mode.join(', ') + ']' : ''}${r.solid && r.solid.length ? ' — ' + r.solid[0] : r.soft && r.soft.length ? ' — ' + r.soft[0] : ''}  (${note})`); }
// Grimmsnarl's screens: Fake Out (+3) moves before its Prankster screens, so it is a partial answer (Shaky), not nothing
{ const r = await ev(`(a) => THR.teamVs(a[0], a[1])`, [[await pin({n: 'Incineroar', moves: ['Fake Out', 'Parting Shot', 'Flare Blitz', 'Protect']})], await pin({n: 'Grimmsnarl', ...PIN.Grimmsnarl})]);
  const ok = r.level === 1 && (r.soft || []).some(s => /Fake Out/.test(s)); l2.push(`${ok ? 'PASS' : 'FAIL'} Grimmsnarl vs Incineroar (Fake Out): expected Shaky via Fake Out, got ${r.label}${r.soft && r.soft.length ? ' — ' + r.soft[0] : ''}`);
  if (!ok) fails.push(`Grimmsnarl vs Fake Out Incineroar: expected Shaky via Fake Out, got ${r.label}`); }
// A threat holds its most common complete set's item, so every threat is one real build (Sim, Dec 9: "what is best for the
// long-term health of the website"). Before, the item was the most used one on its own: Sableye got Light Clay with no screens.
{ const r = await ev(`() => { const T = META.doubles_tour, bad = [], rows = [...(T.top || []), ...(T.more || [])]; let n = 0;
    for (const x of rows) { const p = byName.get(x.n); if (!p || p.m || !x.cs || !x.cs.it) continue; n++;
      const want = canonItem(x.cs.it), got = THR.side({n: x.n}).item; if (got !== want) bad.push(x.n + ': ' + got + ' (set: ' + want + ')'); }
    return {n, bad}; }`);
  const ok = r.n >= 20 && !r.bad.length; l2.push(`${ok ? 'PASS' : 'FAIL'} threats hold their complete set's item: ${r.n - r.bad.length}/${r.n}${r.bad.length ? ' — ' + r.bad.slice(0, 6).join('; ') : ''}`);
  if (!ok) fails.push(`threats should hold their complete set's item (${r.bad.length} of ${r.n} do not: ${r.bad.slice(0, 6).join('; ')})`); }
// 3) real teams
const USER = [
  {n: 'Raichu-Mega-X', item: 'Raichunite X', ability: 'Lightning Rod', nat: 'Jolly', sp: {hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32}, moves: ['Fake Out', 'Protect', 'Volt Tackle', 'Volt Switch']},
  SNEAS_SEED,
  {n: 'Primarina', item: 'Leftovers', ability: 'Liquid Voice', nat: 'Modest', sp: {hp: 32, atk: 0, def: 0, spa: 32, spd: 2, spe: 0}, moves: ['Hyper Voice', 'Protect', 'Moonblast', 'Calm Mind']},
  {n: 'Charizard-Mega-Y', item: 'Charizardite Y', ability: 'Blaze', nat: 'Timid', sp: {hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32}, moves: ['Heat Wave', 'Protect', 'Weather Ball', 'Solar Beam']},
  {n: 'Farigiraf', item: 'Sitrus Berry', ability: 'Armor Tail', nat: 'Bold', sp: {hp: 27, atk: 0, def: 20, spa: 0, spd: 19, spe: 0}, moves: ['Trick Room', 'Helping Hand', 'Psychic', 'Thunderbolt']}, HYD];
const OFF = withFixturesOfficial(rd('official.json')), REG = [];
/* each event's two best-placed teams with a readable sheet: #1 and #2, or the next ones when a winner's sheet could not be read (Dec 22; with one
   event and both missing there was nothing to compare, and the check failed with nothing wrong) */
for (const e of OFF.events) for (const t of e.teams.filter(t => t.mons.length === 6).sort((a, b) => a.st - b.st).slice(0, 2)) if (REG.length < 10) REG.push({who: `${t.player} #${t.st} · ${e.name}`, team: t.mons.map(m => ({n: m.n, item: m.i, ability: m.a, nat: m.nt, moves: m.mv}))});
const rep = async team => ev(`(a) => { const r = THR.report(a); return {score: r.score, un: r.rows.filter(x => x.level === 0).map(x => x.t.n), shaky: r.rows.filter(x => x.level === 1).map(x => x.t.n)} }`, team);
const user = await rep(USER), regs = []; for (const r of REG) { try { regs.push({who: r.who, ...(await rep(r.team))}); } catch (e) { regs.push({who: r.who, error: e.message.slice(0, 80)}); } }
const regScores = regs.filter(r => r.score != null).map(r => r.score).sort((a, b) => a - b), med = regScores[regScores.length >> 1];
// Oct 28: was 2+ (Grimmsnarl and Excadrill). Grimmsnarl is now shaky for this team (2HKOs into it count as a partial answer to
// screens, backed by 20,000 replays: breaking screens barely changes results, KOing the setter does), so 1+ unanswered remains.
// Dec 4: in a young regulation (experiments/md-fixtures.mjs regYoung) the threat list moves with each new event (Sylveon, Dec 3's one
// unanswered threat, left the list on Dec 4); there the weak team must still show named weak spots (unanswered or shaky).
const DAY1 = regDayOne(OUT), YOUNG = regYoung(OUT);
/* these three follow the day's threat list and results (app/test/data-watch.mjs): they block on the frozen data, and are reported on a new day's */
const drift = m => { if (!watched(m)) fails.push(m); };
if (!(user.score != null && med != null)) fails.push(`the user team and the regional teams must get a readiness score (got ${user.score} and ${med})`);
if (DAY1.on || YOUNG.on) { if (!(user.un.length + user.shaky.length >= 1)) drift(`user team should show 1+ weak spots while the regulation is young (got none)`); }
else if (!(user.un.length >= 1)) drift(`user team should show 1+ unanswered threats (got ${user.un.join(', ') || 'none'})`);
if (!(med >= 80)) drift(`best-placed readable regional teams, median readiness should be 80+ (got ${med})`);
if (!(user.score < med)) drift(`user team (${user.score}) should be below the regional median (${med})`);
const report = [...lines, '', `one-on-one verdict+numbers pass: ${pass}/${C.length}; damage within 1% of Smogon: ${nPass}/${nCmp}${nNoItem ? ` (${nNoItem} compared with an item Smogon's calc doesn't know taken off both sides: ${[...noItem].join(', ')})` : ''}`, '', ...l2, `support threats pass: ${p2}/${S2.length}`, '',
  `user team readiness ${user.score}%: unanswered ${user.un.join(', ') || '-'}; shaky ${user.shaky.join(', ') || '-'}`,
  ...regs.map(r => `${r.who}: ${r.error || r.score + '%' + (r.un.length ? ' (unanswered ' + r.un.join(', ') + ')' : '')}`), `best-placed readable regional teams, median readiness: ${med}%`,
  ...(errs.length ? ['page errors: ' + errs.slice(0, 3).join(' | ')] : [])];
fs.writeFileSync(APP + '../threat-check.out.txt', report.join('\n') + '\n'); console.log(report.join('\n'));
await b.close(); fs.unlinkSync(page);
if (WRITE) { fs.writeFileSync(SETS_FILE, '{\n' + Object.keys(usedSets).map(k => `${JSON.stringify(k)}: ${JSON.stringify(usedSets[k])}`).join(',\n') + '\n}\n'); console.log(`\nsaved ${Object.keys(usedSets).length} sets`); }
if (pass < C.length || p2 < S2.length || fails.length || errs.length) { console.log('\nFAIL:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('\nPASS');
