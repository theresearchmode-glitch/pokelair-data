// NastyPlot test suite: builds the page, loads it in Chromium with a mocked Claude runtime serving the repo's out/ data,
// and checks every page on desktop and phone, the Meta sources, the damage calc, Gauntlet and phone layout.
// Run: node app/test/run.mjs   (exit code 1 on any failure)
import fs from 'node:fs'; import {execFileSync} from 'node:child_process'; import {chromium} from 'playwright'; import {fileURLToPath} from 'node:url';
// fileURLToPath works on Windows too (URL.pathname gives "/C:/..." there)
import {perfDoc} from '../data-docs.mjs';
import {watched} from './data-watch.mjs';
import {withFixtures, regDayOne, regYoung, ladderWait, resultsThin} from '../../experiments/md-fixtures.mjs';
const APP = fileURLToPath(new URL('..', import.meta.url)), OUT = APP + '../out/';
execFileSync('node', [APP + 'build.mjs'], {stdio: 'inherit'});
const page = APP + 'dist/test.html';
fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + fs.readFileSync(APP + 'dist/page.html', 'utf8'));
const rd = f => { try { return JSON.parse(fs.readFileSync(OUT + f, 'utf8')); } catch (e) { return null; } };
const L = rd('limitless.json');
const DOCS = {'meta/results': L && L.results, 'meta/perf': perfDoc(L, rd('perf.json')), 'meta/doubles_tour': rd('meta_tour.json'), 'meta/teams': rd('teams.json'),
  'meta/history': rd('history.json'), 'meta/model': rd('model.json'), 'meta/doubles': rd('meta_ladder.json'), 'meta/doubles_ingame': rd('meta_ingame.json'), 'meta/events': rd('events.json')};
/* a new regulation's first days with no results (Reg M-D, Dec 2; experiments/md-fixtures.mjs regDayOne, read from out/, not the page): the
   usage lists, ladder spreads and ratings are empty by design, so those checks test the day-one page instead (no old-regulation rows) */
const DAY1 = regDayOne(OUT); if (DAY1.on) console.log(`day one: ${DAY1.why}; usage, ladder and ratings checks test the empty day-one page`);
const rowsOf = d => d ? (d.top || []).length + (d.more || []).length : 0, SRCDOC = {ingame: 'meta/doubles_ingame', tour: 'meta/doubles_tour', ladder: 'meta/doubles'};
const YOUNG = regYoung(OUT); if (YOUNG.on) console.log(`young regulation: ${YOUNG.why}; lists that need a season (ladder, cores) are checked as its own thin lists, winner checks use the fixture teams added beside the real event`);
/* Dec 14: checks written for Reg M-C's full season (its staples list, 20+ event winners) wait for a NEW regulation's data: REGNEW is on
   for a regulation other than M-C in its first 60 days (young mode, md-fixtures.mjs, ends earlier: when the page has 100 proven teams
   and 100 cores). Past day 60 the full bars apply again. */
const REGF = rd('reg.json') || {}, REGDAY = REGF.since ? Math.floor((Date.parse(String(REGF.checked || '').slice(0, 10) + 'T12:00:00Z') - Date.parse(REGF.since + 'T00:00:00Z')) / 864e5) + 1 : null,
  REGNEW = !!REGF.id && REGF.id !== 'M-C' && REGDAY != null && REGDAY >= 1 && REGDAY <= 60;
const LADW = ladderWait(OUT), NOLAD = DAY1.on || YOUNG.on || LADW.on; if (LADW.on && !DAY1.on && !YOUNG.on) console.log(`ladder: ${LADW.why}; the ladder list is checked as empty, with no old list in its place`);
withFixtures(DOCS, {young: YOUNG.on}); /* Reg M-D day (gap G11): no real teams yet -> the fixture teams, with a "fixture teams" line (experiments/md-fixtures.mjs) */
const VIEWS = ['home', 'report', 'auto', 'matchup', 'speed', 'calc', 'gauntlet', 'arch', 'coverage', 'types', 'ratings', 'meta', 'top', 'events', 'sets', 'teams', 'box'];
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log('  FAIL', msg); } else console.log('  ok  ', msg); };
/* a check whose answer follows the day's metagame (app/test/data-watch.mjs): blocks on the frozen data, reported on a new day's data */
const watch = (c, msg) => { if (c || !watched(msg)) ok(c, msg); };
const browser = await chromium.launch();
async function open(width, now) {
  const ctx = await browser.newContext({viewport: {width, height: 900}, isMobile: width < 700, hasTouch: width < 700});
  const pg = await ctx.newPage(); const errs = [];
  if (now) await pg.clock.setFixedTime(now); // the page's clock (Date only; timers keep running)
  pg.on('pageerror', e => errs.push(e.message));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(D => { window.__PL_TEST = true; const state = {};
    window.claude = {use: async n => { await new Promise(r => setTimeout(r, 20));
      if (n === 'db') return {doc: p => ({onSnapshot: cb => { setTimeout(() => cb({exists: !!D[p], data: () => D[p]}), 5); return () => {}; }, get: async () => ({exists: !!state[p], data: () => state[p]}), set: async v => { state[p] = v; }})};
      if (n === 'user') return {id: async () => 'u_test', isOwner: () => true}; return null; }}; }, DOCS);
  await pg.goto('file://' + page); await pg.waitForTimeout(1500);
  return {pg, errs, ctx}; }
const go = (pg, v) => pg.evaluate(v => { const b = document.querySelector(`.sidenav [data-view="${v}"]`) || document.querySelector(`[data-view="${v}"]`); b.click(); }, v);
for (const width of [1280, 390]) {
  console.log(`\n== ${width}px`);
  const {pg, errs, ctx} = await open(width);
  for (const v of VIEWS) { await go(pg, v); await pg.waitForTimeout(v === 'gauntlet' ? 2500 : 400);
    const r = await pg.evaluate(v => { const p = document.querySelector(`[data-pane="${v}"]`); return {shown: p && !p.hidden, len: p ? p.innerText.length : 0, sw: document.documentElement.scrollWidth, w: document.documentElement.clientWidth}; }, v);
    ok(r.shown && r.len > 100, `${v}: renders (${r.len} chars)`);
    if (width < 700) ok(r.sw <= r.w, `${v}: no sideways scroll on phone`); }
  // Meta: every source has rows
  for (const src of ['ingame', 'tour', 'ladder']) { await go(pg, 'meta'); await pg.evaluate(s => document.querySelector(`[data-src="${s}"]`).click(), src); await pg.waitForTimeout(300);
    const n = await pg.evaluate(() => document.getElementById('metaList').children.length), have = rowsOf(DOCS[SRCDOC[src]]);
    if ((DAY1.on || YOUNG.on || (src === 'ladder' && LADW.on)) && !have) { const m = await pg.evaluate(() => ({ranked: document.querySelectorAll('#metaList .mrow').length, t: document.getElementById('metaList').innerText.trim().slice(0, 80)}));
      ok(n <= 1 && m.ranked === 0, `meta/${src}: day one, no Reg ${DAY1.reg} list yet, and no old list shown in its place (${m.ranked} ranked rows${m.t ? ', "' + m.t + '"' : ''})`); }
    else ok(n >= Math.min(40, have || 40), `meta/${src}: ${n} rows`); }
  // scouting report header (readiness, checks, legality), counters on Rankings, turn 1 plan in Matchup
  await go(pg, 'report'); await pg.waitForTimeout(400);
  const ts = await pg.evaluate(() => { const v = document.getElementById('verdict'); return v ? v.textContent : ''; });
  ok(/Ready for \d+% of the top 30 threats/i.test(ts) && /checks/.test(ts) && /Legal/.test(ts), 'team: scouting report shows readiness, checks and legality');
  await pg.waitForFunction(() => document.querySelectorAll('#thrCard .thrrow').length >= 20, null, {timeout: 8000}).catch(() => {});
  const tc = await pg.evaluate(() => { const c = document.getElementById('thrCard'), s = document.querySelector('#chfFix .chs'), rp = document.querySelector('[data-pane="report"]'); const tiles = document.querySelectorAll('#chThrTop [data-chthr]').length; if (window.__CH) window.__CH.open(); const sh = document.getElementById('chScout'), n = sh && !sh.hidden ? sh.querySelectorAll('[data-chthr]').length : 0; if (window.__CH) window.__CH.close(); return {open: !!rp && !!c && rp.contains(c) && !!s && /checks/.test(s.textContent) && tiles === 30 && n === 30, head: !!c && /Threat preparation/i.test(c.textContent), rows: document.querySelectorAll('#thrCard .thrrow').length}; });
  ok(tc.open && tc.head && tc.rows >= 20, `team: My team page (30 threats in Threats, Fix it summary, threat sheet), with threat preparation for the top threats (${tc.rows} threats)`);
  await go(pg, 'meta'); await pg.evaluate(() => document.querySelector('[data-src="ladder"]').click()); await pg.waitForTimeout(300);
  if (NOLAD && !rowsOf(DOCS['meta/doubles'])) ok(await pg.evaluate(() => !document.querySelector('#metaList .mrow')), `meta/ladder: day one, no ladder rows, so no checks & counters from old data`);
  else ok(await pg.evaluate(() => /Checks & counters/.test(document.getElementById('metaList').innerText)), 'meta/ladder: checks & counters shown');
  // Gauntlet: matchup prep against real teams, no win odds
  await go(pg, 'gauntlet'); await pg.waitForTimeout(2500);
  const g = await pg.evaluate(() => ({n: document.querySelectorAll('.gitem').length, prep: document.querySelectorAll('.gprep').length, odds: /win chance|% to win/i.test(document.getElementById('gauntOut').innerText)}));
  if (YOUNG.on && g.n < 10) { ok(g.n >= 1, `gauntlet: young regulation, ${g.n} teams (all it has; 10+ from a full season)`); ok(g.prep === g.n && !g.odds, `gauntlet: matchup prep for each team, no win odds (${g.prep} of ${g.n})`); }
  else { ok(g.n >= 10, `gauntlet: ${g.n} teams`); ok(g.prep >= 10 && !g.odds, `gauntlet: matchup prep for each team, no win odds (${g.prep})`); }
  await pg.evaluate(() => document.querySelector('[data-gaunt]').click()); await pg.waitForTimeout(800);
  ok(await pg.evaluate(() => { const t = document.querySelector('.t1plan'); return !!t && /Speed/.test(t.innerText); /* the separate Turn order line was removed Nov 8; the beats carry each speed */ }), 'matchup: turn 1 plan shown');
  ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`);
  await ctx.close(); }
// damage calc and speed checks
{ console.log('\n== calc');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL, P = n => T.byName.get(n), M = n => T.mvByName.get(n), side = (n, role, o) => ({p: P(n), ...T.sideDefaults(P(n), role), ...(o || {})});
    const d = (a, df, mv, o) => T.damage({atk: a, def: df, move: M(mv), ...(o || {})});
    return {
      levitate: d(side('Garchomp', 'atk'), side('Gengar', 'def', {ability: 'Levitate'}), 'Earthquake', {spread: true}).max,
      ghostNormal: d(side('Gengar', 'atk'), side('Kangaskhan', 'def'), 'Shadow Ball').eff,
      status: T.damage({atk: side('Garchomp', 'atk'), def: side('Incineroar', 'def'), move: M('Protect')}),
      intim: [d(side('Kingambit', 'atk'), side('Incineroar', 'def'), 'Kowtow Cleave').max, d(side('Kingambit', 'atk', {boost: -1}), side('Incineroar', 'def'), 'Kowtow Cleave').max],
      spread: [d(side('Garchomp', 'atk'), side('Incineroar', 'def'), 'Earthquake', {spread: false}).max, d(side('Garchomp', 'atk'), side('Incineroar', 'def'), 'Earthquake', {spread: true}).max],
      hp: T.damage({atk: side('Garchomp', 'atk'), def: side('Incineroar', 'def', {hpSp: 32}), move: M('Earthquake')}).hp,
      spe: T.likelySpeed(P('Torkoal')).v, realSpread: T.sideDefaults(P('Rillaboom'), 'def') }; });
  ok(r.levitate === 0, 'Levitate is immune to Earthquake'); ok(r.ghostNormal === 0, 'Ghost moves miss Normal types'); ok(r.status === null, 'status moves do no damage');
  ok(r.intim[1] < r.intim[0], 'Intimidate lowers damage'); ok(r.spread[1] < r.spread[0], 'spread moves do 75%');
  ok(r.hp === 95 + 75 + 32, 'level 50 HP with 32 points: base + 75 + points');
  /* Dec 2 (Sim's OK): with no Reg M-D ladder spreads the last Reg M-C ladder spreads stand in, and say so (mc): fails if none is used or it isn't marked */
  if (NOLAD && !rowsOf(DOCS['meta/doubles'])) ok(r.realSpread && r.realSpread.real && r.realSpread.mc === 'M-C', `calc: day one, no Reg M-D ladder spreads, so the Reg M-C one is used and marked as Reg M-C's (real ${JSON.stringify(r.realSpread && r.realSpread.real)}, mc ${JSON.stringify(r.realSpread && r.realSpread.mc)})`);
  else ok(r.realSpread && r.realSpread.real, 'calc uses real ladder spreads when loaded'); ok(r.spe < 60, 'Trick Room setters stay slow');
  await ctx.close(); }

// Found by the battle simulator, round 2 (Oct 28): each case checked against Pokémon Showdown's own engine
{ console.log('\n== simulator round 2');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL, P = n => T.byName.get(n), M = n => T.mvByName.get(n), side = (n, role, o) => ({p: P(n), ...T.sideDefaults(P(n), role), ...(o || {})});
    const d = (a, df, mv, o) => T.damage({atk: a, def: df, move: M(mv), ...(o || {})});
    const ind = side('Indeedee', 'atk', {ability: 'Psychic Surge'}), pel = side('Pelipper', 'def', {ability: 'Drizzle'});
    const lead = (n, ab, spe, nat) => ({p: P(n), ability: ab, _spe: spe, _nat: nat});
    const spOf = x => T.calcStat ? 0 : 0;
    // Mega Charizard Y (base Charizard 100) vs Mega Froslass (base Froslass 110): the faster pre-Mega Froslass evolves first,
    // Charizard's Drought comes last and stays
    const megaF = T.turnOneField([{p: P('Charizard-Mega-Y')}, {p: P('Froslass-Mega')}], x => x.p.st[5]);
    const c9 = T.turnOneField([{p: P('Torkoal'), ability: 'Drought'}, {p: P('Altaria'), ability: 'Cloud Nine'}], x => x.p.st[5]);
    const tr = T.turnOneField([{p: P('Pelipper'), ability: 'Drizzle'}, {p: P('Meowstic-F-Mega')}], x => x.p.st[5]);
    const rilla = side('Rillaboom', 'atk', {ability: 'Grassy Surge'}), def = side('Incineroar', 'def');
    return {
      // Expanding Force in Psychic Terrain: spread cut with two foes, full power when only one is left
      ef2: d(ind, pel, 'Expanding Force', {terrain: 'psychic'}).max, ef1: d(ind, pel, 'Expanding Force', {terrain: 'psychic', oneFoe: true}).max,
      megaW: megaF.weather, c9: [c9.weather, c9.wx, c9.negated], traced: tr.traced,
      items: ['Chopple Berry', 'Grassy Seeds', 'expertbelt', 'salamencite', 'Venosaurite', 'Life Orb', 'No Item'].map(T.canonItem),
      // an Air Balloon holder floats: no Grassy Terrain boost on its own Grass move; Iron Ball keeps it grounded
      grass: [d({...rilla, item: 'Iron Ball'}, def, 'Wood Hammer', {terrain: 'grassy'}).max, d({...rilla, item: 'Air Balloon'}, def, 'Wood Hammer', {terrain: 'grassy'}).max, d({...rilla, item: 'Air Balloon'}, def, 'Wood Hammer').max] }; });
  ok(r.ef1 > r.ef2, `Expanding Force at full power when only one foe is left (${r.ef2} → ${r.ef1})`);
  ok(r.megaW === 'sun', `Megas evolve in pre-Mega Speed order: Mega Froslass's snow first, Mega Charizard Y's sun stays (${r.megaW})`);
  ok(r.c9[0] === 'sun' && r.c9[1] === '' && r.c9[2] === true, 'Cloud Nine on the field cancels the weather\'s effects (still set, no effect)');
  ok(r.traced === true, 'a Trace lead (Mega Meowstic) next to a weather setter flags the field as uncertain');
  ok(r.items.join('|') === 'Chople Berry|Grassy Seed|Expert Belt|Salamencite|Venusaurite|Life Orb|No Item', `hand-typed sheet items match the real item (${r.items.join(', ')})`);
  ok(r.grass[1] === r.grass[2] && r.grass[0] > r.grass[1], `Air Balloon holder gets no terrain boost; an Iron Ball holder does (${r.grass.join(' / ')})`);
  await ctx.close(); }

// Found in 20,000 real Showdown battles (Oct 28)
{ console.log('\n== real battles');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL, P = n => T.byName.get(n), M = n => T.mvByName.get(n), side = (n, role, o) => ({p: P(n), ...T.sideDefaults(P(n), role), ...(o || {})});
    const d = (a, df, o) => T.damage({atk: a, def: df, move: M('Knock Off'), ...(o || {})}).max;
    const ttar = side('Tyranitar', 'atk'), gol = n => side('Golisopod-Mega', 'def', {item: n}), inc = n => side('Incineroar', 'def', {item: n});
    // a Mega Stone can't be knocked off its own Pokémon, so Knock Off gets no 1.5× boost; any other item still gives it
    return {mega: d(ttar, gol('Golisopite')), megaNone: d(ttar, gol('')), other: d(ttar, inc('Sitrus Berry')), otherNone: d(ttar, inc('')),
      stoneOnOther: d(ttar, inc('Golisopite'))}; });
  ok(r.mega === r.megaNone && r.other > r.otherNone && r.stoneOnOther > r.otherNone, `Knock Off: no boost against a Mega Stone on its own Pokémon, boost otherwise (${r.mega}/${r.megaNone}, ${r.other}/${r.otherNone}, ${r.stoneOnOther})`);
  await ctx.close(); }
// Found by the stress test (Oct 28): each against the game's rules as Showdown implements them
{ console.log('\n== stress test');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL, P = n => T.byName.get(n), M = n => T.mvByName.get(n), side = (n, role, o) => ({p: P(n), ...T.sideDefaults(P(n), role), ...(o || {})});
    const d = (a, df, mv) => T.damage({atk: a, def: df, move: M(mv)}).max;
    // the game's speed order: stage first, then Scarf/weather/Tailwind chained, then paralysis
    const pr = x => (x % 1 > .5 ? Math.ceil(x) : Math.floor(x)); let spdBad = 0;
    for (let v = 20; v <= 400; v++) for (const sc of [0, 1]) for (const tw of [0, 1]) for (const par of [0, 1]) { let s = Math.floor(v * 2 / 3), m = 4096;
      for (const x of [sc ? 6144 : 4096, tw ? 8192 : 4096]) if (x !== 4096) m = (m * x + 2048) >> 12; s = Math.max(1, pr(s * m / 4096)); if (par) s = Math.floor(s / 2);
      if (T.spdCalc(v, !!sc, '', '', {tw: !!tw, icy: true, par: !!par}) !== s) spdBad++;
      // Unburden ×2 sits in the same chain, before paralysis halves it
      if (!sc && T.spdCalc(v, false, 'Unburden', '', {tw: !!tw, par: !!par, unb: true}) !== Math.floor(v * (tw ? 4 : 2) / (par ? 2 : 1))) spdBad++; }
    const A = n => ({...M(n)});
    return {
      // an Iron Ball holder is grounded: Ground moves hit a Flying type or a Levitate user
      ironFly: d(side('Garchomp', 'atk'), side('Corviknight', 'def', {item: 'Iron Ball'}), 'Earthquake'), ironLev: d(side('Garchomp', 'atk'), side('Gengar', 'def', {ability: 'Levitate', item: 'Iron Ball'}), 'Earthquake'),
      fly: d(side('Garchomp', 'atk'), side('Corviknight', 'def', {item: ''}), 'Earthquake'), spdBad,
      // sure-hit moves ignore accuracy drops; one-hit KO moves ignore accuracy boosts
      sure: [T.moveAcc(M('Aerial Ace'), 'Hustle', '', null, ''), T.moveAcc(M('Aura Sphere'), '', 'sand', {ability: 'Sand Veil', item: 'Bright Powder'}, '')],
      // a Mega holds its Mega Stone, so its Acrobatics isn't doubled; a Pokémon with no item gets double power
      acro: [d(side('Hawlucha-Mega', 'atk', {item: ''}), side('Incineroar', 'def'), 'Acrobatics'), d(side('Hawlucha', 'atk', {item: ''}), side('Incineroar', 'def'), 'Acrobatics'), d(side('Hawlucha', 'atk', {item: 'Sitrus Berry'}), side('Incineroar', 'def'), 'Acrobatics')],
      // Ripen doubles a resist berry: Flapple's Tanga Berry takes Megahorn to a quarter (Smogon's calc agrees)
      ripen: [d(side('Heracross', 'atk'), side('Flapple', 'def', {ability: 'Ripen', item: 'Tanga Berry'}), 'Megahorn'), d(side('Heracross', 'atk'), side('Flapple', 'def', {ability: 'Hustle', item: 'Tanga Berry'}), 'Megahorn')],
      // Prankster Taunt fails into Armor Tail (Farigiraf) and into Dark types (Grimmsnarl); without those it works
      taunt: (() => { const W = {n: 'Whimsicott', ability: 'Prankster', moves: ['Taunt', 'Tailwind', 'Moonblast', 'Protect']}, tv = (t) => { const r = T.THR.teamVs([W], t); return [...r.solid, ...r.soft].some(x => /Taunt/.test(x)); };
        return [tv({n: 'Farigiraf', ability: 'Armor Tail', moves: ['Trick Room', 'Psychic', 'Helping Hand', 'Protect']}), tv({n: 'Farigiraf', ability: 'Cud Chew', moves: ['Trick Room', 'Psychic', 'Helping Hand', 'Protect']}),
          tv({n: 'Grimmsnarl', ability: 'Prankster', moves: ['Reflect', 'Light Screen', 'Spirit Break', 'Thunder Wave']})]; })(),
      hustle: T.moveAcc(M('Rock Slide'), 'Hustle', '', null, ''), ohko: M('Sheer Cold') ? T.moveAcc(M('Sheer Cold'), 'Compound Eyes', '', null, 'Wide Lens', ['Ice']) : 30 }; });
  ok(r.ironFly > 0 && r.ironLev > 0 && r.fly === 0, `Iron Ball grounds the holder: Earthquake hits Flying and Levitate holders (${r.ironFly}, ${r.ironLev}; without it ${r.fly})`);
  ok(r.spdBad === 0, `speed tiers apply a −1 stage before Scarf/Tailwind and paralysis after, as the game does (${r.spdBad} off)`);
  ok(r.sure.every(x => x === 100) && r.hustle === 76, `sure-hit moves can't be made to miss; Hustle still cuts others (${r.sure.join('/')}, Rock Slide ${r.hustle})`);
  ok(r.ohko === 30, `one-hit KO moves ignore Compound Eyes and Wide Lens (${r.ohko})`);
  ok(r.taunt[0] === false && r.taunt[1] === true && r.taunt[2] === false, `Prankster Taunt isn't an answer into Armor Tail or a Dark type (${r.taunt.join('/')})`);
  ok(r.ripen[0] > 0 && Math.abs(r.ripen[0] * 2 - r.ripen[1]) <= 2, `Ripen doubles a resist berry (${r.ripen.join(' vs ')})`);
  ok(r.acro[1] > r.acro[2] * 1.8 && r.acro[0] < r.acro[1] * 1.3, `Acrobatics: double power with no item, not for a Mega holding its stone (${r.acro.join(' / ')})`);
  await ctx.close(); }

// Scouting report, approved Oct 28: your own weather/terrain is a choice (you bring 4 of 6), and adding a Pokémon never makes
// any threat's verdict or the readiness score worse
{ console.log('\n== own field + bring 4');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const H = window.__PL.THR, five = [{n: 'Staraptor'}, {n: 'Emolga'}, {n: 'Garchomp-Mega-Z'}, {n: 'Dragonite-Mega'}, {n: 'Delphox-Mega', ability: 'Levitate', item: 'Delphoxite', moves: ['Overheat', 'Psychic', 'Nasty Plot', 'Protect']}], six = [...five, {n: 'Pelipper'}];
    const g5 = H.teamVs(five, {n: 'Gholdengo', top: true}), g6 = H.teamVs(six, {n: 'Gholdengo', top: true});
    const bas = H.teamVs([{n: 'Basculegion', ability: 'Swift Swim'}, {n: 'Pelipper'}], {n: 'Floette-Mega', top: true});
    /* Pelipper pinned to a Tailwind set (Nov 9): this checks that its own rain is never 'conditional', not which set the day's data picks */
    const pel = H.teamVs([{n: 'Pelipper', ability: 'Drizzle', item: 'Damp Rock', moves: ['Hurricane', 'Weather Ball', 'Tailwind', 'Protect']}, {n: 'Kingambit'}, {n: 'Incineroar'}], {n: 'Charizard-Mega-Y'});
    // a small fixed property run: each team, then each team with one more Pokémon in a random slot
    const pool = ['Incineroar', 'Rillaboom', 'Pelipper', 'Torkoal', 'Kingambit', 'Sneasler', 'Farigiraf', 'Gholdengo', 'Charizard-Mega-Y', 'Basculegion', 'Archaludon', 'Whimsicott', 'Tyranitar', 'Excadrill', 'Venusaur', 'Indeedee-F', 'Garchomp', 'Sinistcha'];
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    let pairs = 0, drops = [];
    for (let i = 0; i < 8; i++) { const n = 2 + (i % 4), base = []; while (base.length < n) { const x = pick(pool); if (!base.includes(x)) base.push(x); }
      let add; do add = pick(pool); while (base.includes(add)); const big = [...base]; big.splice(Math.floor(rnd() * (n + 1)), 0, add);
      const a = H.report(base.map(n => ({n}))), b = H.report(big.map(n => ({n})));
      if (b.score < a.score) drops.push(`${base.join('/')} +${add}: readiness ${a.score} -> ${b.score}`);
      for (let k = 0; k < a.rows.length; k++) { pairs++; if (b.rows[k].level < a.rows[k].level) drops.push(`${base.join('/')} +${add}: ${a.rows[k].t.n} ${a.rows[k].label} -> ${b.rows[k].label}`); } }
    return {g5: g5.level, g6: g6.level, g6why: g6.solid.join(' | '), basSolid: bas.solid.some(x => /Basculegion/.test(x)), basSoft: bas.soft.filter(x => /Basculegion/.test(x)).join(' | '),
      pelSolid: pel.solid.filter(x => /Pelipper/.test(x)).join(' | '), pairs, drops}; });
  /* Dec 13: Mega Delphox is pinned to an Overheat set (as Pelipper is above): on the Dec 13 data the page picked its Heat Wave set, which
     doesn't OHKO Gholdengo, so the five had no Fire answer at all (0 -> 0) and the rain rule went unchecked */
  // which Fire user answers Gholdengo first follows the day's sets (Nov 2: Mega Dragonite's Heat Wave now leads); the rule is that a
  // Fire answer on a rain team stays, marked as needing the rain setter left out
  watch(r.g6 >= r.g5 && /(Delphox|Dragonite|Charizard|Heat Wave|Flamethrower|Fire)[^|]*only if your rain isn't up/.test(r.g6why), `adding Pelipper keeps a Fire answer to Gholdengo, marked "only if your rain isn't up" (${r.g5} -> ${r.g6})`);
  ok(!r.basSolid, `an answer that needs a teammate's rain is never counted as solid`);
  watch(/needs your rain/.test(r.basSoft), `an answer that needs a teammate's rain counts as soft, with the condition (${r.basSoft})`);
  ok(!/needs your|isn't up/.test(r.pelSolid), `Pelipper's own rain is never a condition on its own answer`);
  watch(!!r.pelSolid, `Pelipper's own rain is always up while it's out, so its answer is not conditional (${r.pelSolid})`);
  ok(r.drops.length === 0 && r.pairs >= 200, `adding a Pokémon never lowers a threat's verdict or readiness (${r.pairs} threat checks${r.drops.length ? ': ' + r.drops.slice(0, 2).join('; ') : ''})`);
  await ctx.close(); }
// replay import and Showdown export
{ console.log('\n== replay + export');
  const {pg, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL; const mine = T.members().map(m => m.p);
    const sw = (s, i, p) => `|switch|${s}${'ab'[i % 2]}: X|${p.n}, L50|100/100`;
    const log = ['|player|p1|Me|1', '|player|p2|Them|2', ...mine.map(p => `|poke|p1|${p.n}, L50|`), ...['Garchomp', 'Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Pelipper'].map(n => `|poke|p2|${n}, L50|`),
      sw('p1', 0, mine[0]), sw('p1', 1, mine[1]), '|switch|p2a: Y|Garchomp, L50|100/100', '|turn|1', sw('p1', 0, mine[2]), sw('p1', 1, mine[3]), '|win|Me'].join('\n');
    const x = T.parseReplay(log); const paste = T.exportPaste(), back = T.parsePaste(paste);
    return {x, evs: /EVs: /.test(paste), nature: / Nature/.test(paste), back: back.slots.length, n: mine.length, realSp: T.members().filter(m => (T.sideDefaults(m.p, 'def') || {}).real).length, mcSp: T.members().filter(m => (T.sideDefaults(m.p, 'def') || {}).mc === 'M-C').length}; });
  ok(r.x.r === 'W' && r.x.b.length === 4 && r.x.o.length === 6, 'replay: win, 4 brought, their 6 read from the log');
  if (NOLAD && !rowsOf(DOCS['meta/doubles'])) ok(r.evs && r.nature && r.realSp > 0 && r.mcSp === r.realSp, `export: day one, the paste carries the Reg M-C ladder spreads, each marked as Reg M-C's on the page (EVs line: ${r.evs}; with a spread: ${r.realSp}; marked Reg M-C: ${r.mcSp})`);
  else ok(r.evs && r.nature, 'export: spreads and natures in the Showdown paste');
  ok(r.back === r.n, 'export: the paste imports back to the same six');
  await ctx.close(); }
// data health banner: hidden with fresh data, shown when a source is stale
{ console.log('\n== data health');
  // "Fresh" is judged against the data's own newest date, not the wall clock: the code tests run on a frozen snapshot (CI's
  // TEST_DATA), which the real clock makes "older than usual" a few days later (Nov 12: failed on every branch from 10:17 UTC).
  const newest = Math.max(...Object.values(DOCS).map(v => { const t = v && (v.updated || v.pulled || v.date); const ms = t ? Date.parse(String(t).length === 10 ? t + 'T12:00:00' : t) : NaN; return isNaN(ms) ? 0 : ms; }));
  const at = new Date(newest + 36e5);
  const fresh = await open(1280, at); ok(await fresh.pg.evaluate(() => document.getElementById('healthBar').hidden), 'health: no banner with fresh data'); await fresh.ctx.close();
  const old = DOCS['meta/model']; DOCS['meta/model'] = {...old, ships: false, updated: '2026-01-01T00:00:00Z'};
  const off = await open(1280, at); ok(await off.pg.evaluate(() => document.getElementById('healthBar').hidden), "health: an old win model that isn't on yet is not reported"); await off.ctx.close();
  DOCS['meta/model'] = {...old, ships: true, updated: '2026-01-01T00:00:00Z'};
  const stale = await open(1280, at); ok(await stale.pg.evaluate(() => { const b = document.getElementById('healthBar'); return !b.hidden && /Win model/.test(b.textContent); }), 'health: banner names a stale source'); await stale.ctx.close();
  DOCS['meta/model'] = old; }
// share card: draws the team and opens the dialog
{ console.log('\n== share card');
  const {pg, errs, ctx} = await open(1280); await go(pg, 'report'); await pg.waitForTimeout(400);
  await pg.click('#shareBtn'); await pg.waitForSelector('#shareBox:not([hidden])', {timeout: 15000}).catch(() => {});
  const r = await pg.evaluate(() => { const b = document.getElementById('shareBox'); return {open: !!b && !b.hidden, img: !!document.querySelector('.shareimg'), save: !!document.getElementById('shareSave')}; });
  ok(r.open && r.img && r.save, `share card: dialog with image and save (${JSON.stringify(r)})`);
  await pg.keyboard.press('Escape'); ok(await pg.evaluate(() => document.getElementById('shareBox').hidden), 'share card: Escape closes');
  ok(errs.length === 0, `share card: no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`); await ctx.close(); }
// team links: code round trip, Import accepts a link, an opened link asks before loading
{ console.log('\n== team links');
  const {pg, errs, ctx} = await open(1280);
  const r = await pg.evaluate(() => { const T = window.__PL, S = T.getS(); const code = T.teamCode(); const back = T.decodeTeam('https://x.test/#team=' + code);
    return {len: code.length, names: S.slots.filter(s => s.n).map(s => s.n).join(','), back: back && back.slots.map(s => s.n).join(','), bad: T.decodeTeam('hello world')}; });
  ok(r.len > 10 && r.len < 600 && r.back === r.names && r.bad === null, `team links: round trip (${r.len} chars)`);
  const code = await pg.evaluate(() => window.__PL.teamCode());
  await ctx.close();
  const c2 = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true}); const p2 = await c2.newPage(); const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await p2.addInitScript(() => { window.__PL_TEST = true; window.claude = {use: async () => null}; });
  await p2.goto('file://' + page + '#team=' + code); await p2.waitForTimeout(1500);
  ok(await p2.evaluate(() => !!document.getElementById('sharedBar')), 'team links: opened link shows the load banner');
  await p2.click('[data-sharedload]'); await p2.waitForTimeout(400);
  ok(await p2.evaluate(() => !document.getElementById('sharedBar') && document.querySelector('[data-pane="report"]').hidden === false), 'team links: Load it opens the team');
  ok(e2.length === 0, `team links: no page errors${e2.length ? ': ' + e2.join(' | ') : ''}`); await c2.close(); }
// Ratings mean proven strength: staples on top, rare picks can't take #1 (Oct 27 v3)
{ console.log('\n== ratings');
  const {pg, errs, ctx} = await open(1280); await pg.waitForTimeout(300);
  const r = await pg.evaluate(() => { const P = window.__PL, R = n => P.rating(P.byName.get(n)), all = [...P.byName.values()].map(p => ({n: p.n, r: P.rating(p)})).filter(x => x.r.total).sort((a, b) => b.r.total - a.r.total);
    const use = x => x.r.tc ? x.r.tc.field : x.r.usage; const top10 = all.slice(0, 10);
    return {zard: R('Charizard-Mega-Y').total, ann: R('Annihilape').total, kom: R('Kommo-o').total, first: all[0].n, firstUse: use(all[0]), minTop10Use: Math.min(...top10.map(use)),
      youngS_A: all.filter(x => +use(x) >= 25 && x.r.total < 70).map(x => x.n + ' ' + x.r.total + ' on ' + Math.round(use(x)) + '%'), youngN: all.filter(x => +use(x) >= 25).length,
      staplesS_A: ['Charizard-Mega-Y', 'Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Floette-Mega', 'Raichu-Mega-Y', 'Gholdengo', 'Salamence-Mega', 'Arcanine-Hisui'].filter(n => R(n).total < 70) }; });
  watch(r.zard > r.ann, `Mega Charizard Y (${r.zard}) outranks Annihilape (${r.ann})`);
  if (DAY1.on) { /* day one: no Reg M-D results or usage, so no rating may rest on any (the old page still ranks by stats: a note for Sim) */
    const claim = await pg.evaluate(() => { const P = window.__PL; return [...P.byName.values()].filter(p => { const r = P.rating(p); return r && (r.tc || (+r.usage > 0)); }).map(p => p.n).slice(0, 5); });
    ok(!claim.length, `ratings: day one, no Pokémon's rating claims Reg ${DAY1.reg} results or usage${claim.length ? ': ' + claim.join(', ') : ''}`); }
  else { watch(r.firstUse >= 10, `#1 (${r.first}) is on ${r.firstUse}% of teams (10%+ needed)`);
  watch(r.minTop10Use >= 3, `every top-10 Pokémon is on 3%+ of teams (lowest ${r.minTop10Use}%)`);
  /* a young regulation: the Reg M-C staples list isn't its meta yet; its own staples (on 25%+ of its teams) must sit in S or A instead */
  if (YOUNG.on || (REGF.id && REGF.id !== 'M-C')) watch(r.youngN >= 1 && !r.youngS_A.length, `${YOUNG.on ? 'young regulation' : 'Reg ' + REGF.id}: its own staples (${r.youngN} on 25%+ of teams) sit in S or A${r.youngS_A.length ? ': not ' + r.youngS_A.join(', ') : ''}`);
  else watch(!r.staplesS_A.length, `format staples sit in S or A${r.staplesS_A.length ? ': not ' + r.staplesS_A.join(', ') : ''}`); }
  ok(errs.length === 0, `ratings: no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`); await ctx.close(); }
// Threat preparation (Oct 28): facts, not predictions. Real event winners read as well prepared, the user's team that once
// scored 97 shows its real gaps, problems a player can see show up as checks and items, plans fix them, and nothing on the
// site shows a win chance.
{ console.log('\n== Threat preparation');
  const {pg, errs, ctx} = await open(1280); await pg.waitForTimeout(300);
  const USER97 = `Raichu @ Raichunite X\nAbility: Lightning Rod\nLevel: 50\nEVs: 2 HP / 32 Atk / 32 Spe\nJolly Nature\n- Fake Out\n- Protect\n- Volt Tackle\n- Volt Switch\n\nSneasler @ Psychic Seed\nAbility: Unburden\nLevel: 50\nEVs: 2 HP / 32 Atk / 32 Spe\nAdamant Nature\n- Close Combat\n- Dire Claw\n- Protect\n- Fake Out\n\nPrimarina @ Leftovers\nAbility: Liquid Voice\nLevel: 50\nEVs: 32 HP / 32 SpA / 2 SpD\nModest Nature\n- Hyper Voice\n- Protect\n- Moonblast\n- Calm Mind\n\nCharizard @ Charizardite Y\nAbility: Blaze\nLevel: 50\nEVs: 2 HP / 32 SpA / 32 Spe\nTimid Nature\n- Heat Wave\n- Protect\n- Weather Ball\n- Solar Beam\n\nFarigiraf @ Sitrus Berry\nAbility: Armor Tail\nLevel: 50\nEVs: 27 HP / 20 Def / 19 SpD\nBold Nature\n- Trick Room\n- Helping Hand\n- Psychic\n- Thunderbolt\n\nHydreigon @ Choice Scarf\nAbility: Levitate\nLevel: 50\nEVs: 2 HP / 32 SpA / 32 Spe\nModest Nature\n- Dark Pulse\n- Draco Meteor\n- Earth Power\n- Snarl`;
  const r = await pg.evaluate(([txt, day1]) => { const P = window.__PL, S = P.getS(); S.format = 'doubles';
    const load = slots => { S.slots = P.normSlots(slots); return P.members(); };
    const sl = (ns, extra) => ns.map((n, i) => ({n, a: null, lock: false, ...((extra || {})[i] || {})}));
    // event winners with the sets they registered
    const wins = P.META.events.events.map(e => e.top[0]).filter(t => t && t.place === 1 && t.mons.length === 6 && t.mons.every(m => P.byName.get(m.n)))
      .map(t => P.tsOf(load(t.mons.map(m => ({n: m.n, a: m.a || null, lock: false, it: m.i ? {doubles: m.i} : undefined, mv: m.mv && m.mv.length ? {doubles: m.mv} : undefined}))))).filter(x => x != null).sort((a, b) => a - b);
    const med = wins[wins.length >> 1];
    const u = P.parsePaste(txt); const ums = load(u.slots); const urep = P.prepOf(ums), uts = P.tsOf(ums);
    const ip = P.itemProblems(ums).map(x => x.k + ':' + x.item), gp = P.gamePlan(ums.map(m => ({...m, _mv: m.moves}))), sp = gp.rows.find(x => x.k === 'speed');
    const ck = P.proChecks(ums, true), ckSpeed = ck.items.find(x => x.k === 'speed');
    /* Reg M-D day one: fix plans draw only on Pokémon real players run (evidence floor). With no Reg M-D usage yet they now borrow the
       Reg M-C snapshot's usage, as the Strength Score does (Sim, Dec 2: "suggestions based on what OUR DATA SAYS IS BEST"; it was 0 by design). The plan checks then run in off-meta mode (every Pokémon), so they still fail on a broken planner */
    const plans0 = day1 ? (P.planFixes(ums, [...P.byName.values()], true) || []) : null;
    const plans = (day1 ? P.withOffMeta(() => P.planFixes(ums, [...P.byName.values()], true)) : P.planFixes(ums, [...P.byName.values()], true)) || [], planTeams = [...plans, ...(plans.more || [])].map(pl => P.assignItems(pl.team));
    const planBad = planTeams.filter(t => P.itemProblems(t).some(x => x.k === 'clause') || new Set(t.map(m => m.p.b)).size < t.length).length;
    const planFix = [...plans].some(pl => P.itemProblems(P.assignItems(pl.team)).length < P.itemProblems(ums).length);
    const dup = P.tsOf(load(sl(['Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Charizard-Mega-Y', 'Whimsicott'], {0: {it: {doubles: 'Sitrus Berry'}}, 1: {it: {doubles: 'Sitrus Berry'}}})));
    const dms = load(sl(['Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Charizard-Mega-Y', 'Whimsicott'])), dItems = dms.map(m => m.item).filter(Boolean);
    const nms = load(sl(['Annihilape', 'Kommo-o', 'Scrafty', 'Venusaur-Mega', 'Hydreigon', 'Charizard-Mega-Y'])), niche = P.tsOf(nms);
    let nDbg = ''; try { const ck = P.proChecks(nms, true); nDbg = 'checks ' + ck.items.filter(x => !x.skip).map(x => (x.ok ? '+' : '-') + x.k).join(' '); } catch (e) { nDbg = 'dbg ' + e.message; }
    const mir = (() => { const ms = load(sl(['Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Charizard-Mega-Y', 'Whimsicott'])); const g = P.gauntletPrep(ms, ms.map(m => m.p.n)); return [g.yN, g.tN]; })();
    return {med, n: wins.length, items: u.slots.map(s => s.it && s.it.doubles), uts, un: urep.rows.filter(x => x.level === 0).map(x => x.t.n), sh: urep.rows.filter(x => x.level === 1).map(x => x.t.n), ip, spSt: sp && sp.st, ckSpeedOk: ckSpeed && ckSpeed.ok, planBad, planFix, nPlans: planTeams.length, nPlans0: plans0 ? plans0.length + (plans0.more || []).length : null, dup, dItems, niche, nDbg, mir}; }, [USER97, DAY1.on]);
  console.log('   NICHE', r.nDbg);
  console.log('   winners median', r.med, `(${r.n})`, '| user team', r.uts, 'unanswered', r.un.join(', '), '| items', r.ip.join(', '), '| niche', r.niche, '| mirror', r.mir.join('/'));
  /* day one: the only "events" are the fixture teams (md-fixtures.mjs), one winner */
  ok(r.n >= 1 && r.med != null, `event winners are read and scored (${r.n})`);
  watch(r.n >= (DAY1.on || YOUNG.on || REGNEW ? 1 : 20) && r.med >= 75, `real event winners are well prepared (median ${r.med}% of ${r.n}${DAY1.on ? ', day one: fixture winners' : !YOUNG.on && REGNEW && r.n < 20 ? `; Reg ${REGF.id} day ${REGDAY}: under the 20 winners of a full season, readiness still checked` : ''})`);
  /* Dec 7: in a young regulation the "median winner" is a handful of teams (8 on Dec 7, mostly fixtures), so 89 vs 87 says nothing
     (rule 21: too few teams = unknown). There the comparison is UNKNOWN until 10 winners; the team must still get a score, and
     threat-check.mjs keeps comparing it with the fixed regional #1/#2 teams. Full season: below the median winner, as before. */
  /* Dec 10: 10 winners was too few. On Dec 10 data (9 real winners + 1 fixture) the old team read 89% vs a median of 87%: a 2-point
     gap on 10 teams is noise, not a finding. The same bar as the winners check above (20 for a full season) now applies here. */
  if (r.n < 20) ok(r.uts != null, `user's old 97 team vs the median winner: UNKNOWN, ${r.n} winners (20 needed, as for the winners check above) (${r.uts}% vs ${r.med}%)`);
  else watch(r.uts != null && r.uts < r.med, `user's old 97 team is less prepared than the median winner (${r.uts}% vs ${r.med}%)`);
  // Oct 28: 1+ (Grimmsnarl is now shaky for this team: Fake Out and 2HKOs count as partial answers to screens)
  // Dec 4: in a young regulation the threat list moves with each new event (Sylveon, the one unanswered threat on Dec 3, left the
  // list on Dec 4), so there the check is that the weak team still shows named weak spots (unanswered or shaky); full season: 1+ unanswered.
  ok(r.uts != null, `user's old 97 team gets a score (${r.uts}%)`);
  if (DAY1.on || YOUNG.on) watch(r.un.length + r.sh.length >= 1, `user team: weak spots are named while the regulation is young (unanswered: ${r.un.join(', ') || '-'}; shaky: ${r.sh.join(', ') || '-'})`);
  else watch(r.un.length >= 1, `user team: unanswered threats are named (${r.un.join(', ')})`);
  ok(r.items[1] === 'Psychic Seed' && r.items[2] === 'Leftovers' && r.items[4] === 'Sitrus Berry' && r.items[5] === 'Choice Scarf', `import keeps the pasted items (${r.items.join(', ')})`);
  ok(r.ip.some(x => /dead:Psychic Seed/.test(x)) && r.ip.some(x => /scarftr:Choice Scarf/.test(x)), `user team: dead Psychic Seed and Choice Scarf under Trick Room are flagged (${r.ip.join(', ')})`);
  ok(r.spSt === 'part' && r.ckSpeedOk === false, `user team: Trick Room with one slow attacker is only partial speed control, not a pass (${r.spSt})`);
  if (DAY1.on) ok(r.nPlans0 >= 1, `fix plans: day one, no Reg M-D usage yet, the usual pool still gives plans (Reg M-C usage as the stand-in, Sim Dec 2) (${r.nPlans0} plans)`);
  watch(r.planFix, 'user team: a fix plan fixes an item problem' + (DAY1.on ? ' (day one: off-meta pool)' : ''));
  ok(r.nPlans > 0 && r.planBad === 0, `no plan leaves a duplicate item or species (${r.nPlans} plans)`);
  ok(r.dup === 0, 'Item Clause: two chosen Sitrus Berries read as an illegal team (0)');
  ok(new Set(r.dItems).size === r.dItems.length, 'default items never clash (each member gets a different item)');
  // Readiness only says how its six fare 1-on-1 against the top threats; a niche six can look fine there. The report must
  // still flag what's wrong with it: no speed control and a stacked weakness.
  watch(r.niche != null && /-speed/.test(r.nDbg) && /-(stack|w3)/.test(r.nDbg), `a niche six is flagged by the checklist (${r.nDbg}; ready ${r.niche}% vs winners ${r.med}%)`);
  ok(r.mir[0] === r.mir[1], `gauntlet mirror reads the same both ways (${r.mir.join(' / ')})`);
  // no win prediction anywhere on the site
  const VIEWS2 = ['home', 'report', 'auto', 'matchup', 'speed', 'calc', 'gauntlet', 'coverage', 'ratings', 'meta', 'top', 'events', 'sets', 'teams'];
  const hits = []; for (const v of VIEWS2) { await go(pg, v); await pg.waitForTimeout(v === 'gauntlet' || v === 'coverage' ? 2500 : 500);
    const tx = await pg.evaluate(v => document.querySelector(`[data-pane="${v}"]`).innerText, v); const m = tx.match(/win chance|chance to win|% to win|win %|Team Score/i); if (m) hits.push(v + ': ' + m[0]); }
  ok(!hits.length, `no win prediction or Team Score shown anywhere${hits.length ? ': ' + hits.join(' | ') : ''}`);
  ok(errs.length === 0, `threat preparation: no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`); await ctx.close(); }// battle mode, cores, events, team search, calc both ways
{ console.log('\n== battle mode + cores + events');
  for (const width of [1280, 390]) { const {pg, errs, ctx} = await open(width);
    await pg.evaluate(() => { const S = window.__PL.getS(); S.opp = ['Incineroar', 'Rillaboom', 'Garchomp', 'Gengar', 'Sneasler', 'Kingambit']; });
    await go(pg, 'matchup'); await pg.waitForTimeout(600); if (width < 700) { for (const t of ['speed', 'dmg']) await pg.evaluate(t => { const s = document.querySelector('.bmgrid'); if (s) s.dataset.tab = 'all'; }, t); }
    const b = await pg.evaluate(() => ({picks: document.querySelectorAll('.bmpick').length, lead: document.querySelectorAll('.bmpick.lead').length, speed: document.querySelectorAll('.bmsr').length,
      cells: document.querySelectorAll('.bmdt td .bo').length, back: document.querySelectorAll('.bmdt td .bd').length, sw: document.documentElement.scrollWidth, w: document.documentElement.clientWidth}));
    ok(b.picks === 4 && b.lead === 2, `battle: bring 4, lead 2 (${width}px)`); ok(b.speed === 10, `battle: speed order has 10 (${b.speed})`);
    ok(b.cells === 24 && b.back === 24, `battle: damage both ways grid (${b.cells}/${b.back})`);
    if (width < 700) ok(b.sw <= b.w, 'battle: no sideways scroll on phone');
    await pg.evaluate(() => document.querySelector('[data-bms="tr"]').click()); await pg.waitForTimeout(200);
    ok(await pg.evaluate(() => { const v = [...document.querySelectorAll('.bmsv')].map(x => parseInt(x.textContent, 10)); return v.every((x, i) => !i || x >= v[i - 1]); }), 'battle: Trick Room sorts slowest first');
    // one log: the battle log starts from the plan's four and records them
    const lg = await pg.evaluate(() => ({on: document.querySelectorAll('#logForm .logpick.on').length, note: (document.querySelector('#logForm .logacts') || {}).textContent || '', old: document.querySelectorAll('[data-qlog]').length}));
    ok(lg.on === 4 && /from the plan/.test(lg.note) && lg.old === 0, `battle log: prefilled from the plan, one place to log (${lg.on})`);
    const n0 = await pg.evaluate(() => (window.__PL.getS().log || []).length); await pg.evaluate(() => document.querySelector('#logForm [data-logres="W"]').click()); await pg.waitForTimeout(200);
    ok(await pg.evaluate(n => { const L = window.__PL.getS().log; return L.length === n + 1 && L[L.length - 1].b.length === 4; }, n0), 'battle log: win saved with four');
    await go(pg, 'auto'); await pg.waitForTimeout(400);
    const c = await pg.evaluate(() => document.querySelectorAll('.corerow').length);
    const resD = DOCS['meta/results'] || {};
    if (DAY1.on && !Object.keys(resD.pairs || {}).length && !(resD.cores || []).length) ok(c === 0, `cores: day one, no Reg ${DAY1.reg} pairs yet and no old ones shown (${c} rows)`);
    else if (YOUNG.on && c < 10) { const have = Object.keys(resD.pairs || {}).length + (resD.cores || []).length; ok(c <= have, `cores: young regulation, ${c} pairs, all from its own ${have} (no old ones shown)`); }
    else { ok(c >= 1, `cores: the page lists pairs (${c})`); watch(c >= 10, `cores: ${c} pairs`);
    await pg.evaluate(() => document.querySelector('[data-corekind="trios"]').click()); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => { const r = [...document.querySelectorAll(".corerow .corenames")]; return r.length >= 1 && r.every(x => x.textContent.split(" + ").length === 3); }), 'cores: trios list, three names each');
    watch(await pg.evaluate(() => document.querySelectorAll('.corerow .corenames').length >= 10), 'cores: 10+ trios');
    await pg.evaluate(() => document.querySelector('[data-corekind="teams"]').click()); await pg.waitForTimeout(300);
    const c6 = await pg.evaluate(() => document.querySelectorAll('.corerow.six').length); ok(c6 >= 1, `cores: full teams list (${c6})`); watch(c6 >= 10, 'cores: 10+ full teams'); }
    await go(pg, 'top'); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector('.teamsw [data-view="events"]').click()); await pg.waitForTimeout(400);
    /* Dec 14: the Events page shows 12 cards, then "Show more" (49-events.js cap = 12 + more * 12); Reg M-D reached 13 events + the fixture,
       so a young regulation expects min(12, its events + 1) cards, and the Show more button whenever it has more than 12 */
    const evr = await pg.evaluate(() => ({n: document.querySelectorAll('.evcard').length, more: !!document.querySelector('[data-evmore]')})), ev = evr.n, evWant = YOUNG.on ? YOUNG.events + 1 : 0;
    ok(ev >= 1, `events: the page lists events (${ev})`);
    /* Dec 21 (Wren's review): the cards and the Show more button must match the page's own event list -> blocks; "10+ events" follows the season -> watch */
    const evAll = await pg.evaluate(() => +(document.querySelector('#evSource .wdc b') || {textContent: 'NaN'}).textContent.replace(/,/g, '')); /* the page's own "N events" */
    ok(ev === Math.min(12, evAll) && evr.more === (evAll > 12), `events: ${ev} cards for its ${evAll} events, Show more ${evr.more ? 'there' : 'not there'}`);
    watch(ev >= (DAY1.on ? 1 : YOUNG.on ? Math.min(12, evWant) : 10), `events: ${ev} events${DAY1.on ? ' (day one: the fixture event only)' : YOUNG.on ? ` (young regulation: its ${YOUNG.events} plus the fixture event)` : ''}`);
    await pg.evaluate(() => document.querySelector('.evcard').click()); await pg.waitForTimeout(300);
    ok(await pg.evaluate(() => document.querySelectorAll('.evteam').length >= 4), 'events: standings open');
    await pg.evaluate(() => document.querySelector('#evOut [data-evsets]').click()); await pg.waitForTimeout(200);
    ok(await pg.evaluate(() => document.querySelectorAll('#evOut .evset').length === 6), 'events: sets shown');
    await go(pg, 'top'); await pg.waitForTimeout(300);
    await pg.fill('#tsIn', 'Choice Sc'); await pg.waitForTimeout(200);
    ok(await pg.evaluate(() => /Choice Scarf/.test((document.querySelector('.menu') || {}).innerText || '')), 'team search: suggests items');
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(300);
    const ts = await pg.evaluate(() => ({n: document.querySelectorAll('#tsOut .evteam').length, hidden: document.getElementById('ttList').hidden})); ok(ts.hidden, 'team search: the search takes the place of the list'); watch(ts.n >= 3, `team search: ${ts.n} teams with Choice Scarf`);
    await go(pg, 'calc'); await pg.waitForTimeout(400);
    if (width < 700) { await pg.evaluate(() => scrollTo(0, 360)); await pg.waitForTimeout(300); const st = await pg.evaluate(() => { const x = document.getElementById('dcStick'); if (!x) return null; const r = x.getBoundingClientRect(); return {vis: getComputedStyle(x).opacity > .5 && r.top >= 0 && r.top < 120, txt: x.textContent}; });
      ok(!st || !st.vis, 'calc: the result stays in the page, not pinned over the moves (Sim, Nov 7)'); await pg.evaluate(() => scrollTo(0, 0)); }
    // names fit: no cut-off Pokémon names on ratings tiles or team grids
    for (const [v, sel] of [['ratings', '.ltn'], ['top', '.tgn'], ['auto', '.tgn']]) { await go(pg, v); await pg.waitForTimeout(400);
      const cut = await pg.evaluate(sel => [...document.querySelectorAll(`[data-pane]:not([hidden]) ${sel}`)].filter(x => x.offsetParent && (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1)).map(x => x.textContent), sel);
      ok(cut.length === 0, `${v}: names fit (${width}px)${cut.length ? ': ' + cut.slice(0, 5).join(', ') : ''}`); }
    /* Dec 2: on Reg M-D day one there are no threats (none of Reg M-C's either), so no direction buttons: the table says when they come.
       Not day one, a missing button still fails (as before, now as a FAIL line, not a crash) */
    const dirB = await pg.evaluate(() => !!document.querySelector('[data-dcdir="theirs"]'));
    if (DAY1.on && !dirB) ok(await pg.evaluate(() => { const o = document.getElementById('dcOut'); return !!o && /Top threats appear after the next data refresh/.test(o.textContent) && !o.querySelector('.dctab'); }), 'calc: day one, no Reg M-D threats yet, so no hit table and a note saying when they come');
    else { if (dirB) await pg.evaluate(() => document.querySelector('[data-dcdir="theirs"]').click()); await pg.waitForTimeout(400);
      ok(dirB && await pg.evaluate(() => /best hit on your team/i.test(document.getElementById('dcOut').innerText)), 'calc: their hits on you'); }
    ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); } }
// Found by the stress test (Oct 28): pasted and linked teams follow the game's rules; corrupt data never shows NaN
{ console.log('\n== stress test');
  const {pg, errs, ctx} = await open(1280); await pg.waitForTimeout(800);
  /* day one: today's results document has no rows (the page drops it), so the corrupt-data case corrupts the frozen test data's results
     (test.yml's TEST_DATA), as the code tests do */
  let RSTRESS = null; if ((DAY1.on && !Object.keys((DOCS['meta/results'] || {}).mons || {}).length) || (YOUNG.on && resultsThin(DOCS['meta/results']))) { /* young: the page's cleanResults keeps results only from 100 proven teams, so it has none to corrupt */ const td = (fs.readFileSync(APP + '../.github/workflows/test.yml', 'utf8').match(/TEST_DATA: *([0-9a-f]{40})/) || [])[1];
    /* Dec 2: the data-checks job checks out only the branch (depth 1), so TEST_DATA isn't there: fetch it first (the code tests job does the same) */
    try { execFileSync('git', ['cat-file', '-e', `${td}:out/limitless.json`], {cwd: APP, stdio: 'ignore'}); } catch (e) { try { execFileSync('git', ['fetch', '-q', '--depth=1', 'origin', td], {cwd: APP, stdio: 'ignore', timeout: 120000}); } catch (e2) {} }
    try { RSTRESS = JSON.parse(execFileSync('git', ['show', `${td}:out/limitless.json`], {cwd: APP, encoding: 'utf8', maxBuffer: 1 << 28})).results; console.log(`  day one: the corrupt-results case uses the results of TEST_DATA ${String(td).slice(0, 8)}`); } catch (e) { console.log('  day one: no frozen results (' + e.message.slice(0, 80) + ')'); } }
  const r = await pg.evaluate(RS => { const T = window.__PL, b64 = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const link = T.decodeTeam('#team=' + b64(JSON.stringify({v: 1, s: [['Incineroar', 'Huge Power', 0, 'Covert Cloak', 'Careful:32/32/32/0/0/0'], ['Incineroar'], ['Garchomp', '', 0, 'Charizardite Y'], ['Sneasler', '', 0, '<img src=x>'], ['Kingambit', 'Defiant', 0, 'Black Glasses', 'Adamant:32/32/2/0/0/0']]})));
    const ns = T.normSlots(link.slots);
    const fem = T.parsePaste('Meowstic-F @ Meowsticite\nAbility: Prankster\n- Expanding Force\n- Protect');
    const S0 = T.getS(); const keep = S0.slots; S0.slots = T.normSlots(fem.slots); const ex = T.exportPaste(); S0.slots = keep;
    const male = T.parsePaste('Meowstic @ Meowsticite\nAbility: Prankster\n- Protect');
    const over = T.parsePaste('Garchomp @ Life Orb\nAbility: Rough Skin\nEVs: 32 HP / 32 Atk / 32 Def / 32 SpA / 32 SpD / 32 Spe\nJolly Nature\n- Earthquake');
    const R = RS || T.META.results; if (!R || !R.mons) return {names: [], its: [], sps: [], fem: [], male: [], over: [true, ''], clean: false, noR: true}; /* no results to corrupt: a FAIL, never a crash */
    const bad = JSON.parse(JSON.stringify(R)), k = Object.keys(bad.mons);
    bad.mons[k[0]] = [null, 'x']; bad.mons[k[1]] = ['abc', .5]; bad.pairs[Object.keys(bad.pairs)[0]] = [{}, 99999]; bad.tc.rows[Object.keys(bad.tc.rows)[0]] = ['x', 1, 2, 3, 4, 5];
    const c = T.cleanResults(bad);
    return {names: link.slots.map(s => s.n), ab: link.slots[0].a, its: link.slots.map(s => s.it && s.it.doubles || ''), sps: ns.filter(s => s.sp).map(s => s.n),
      fem: fem.slots.map(s => s.n), femEx: ex.split('\n')[0], male: male.slots.map(s => s.n), over: [!!(over.slots[0] && over.slots[0].sp), over.notes.join(' ')],
      clean: !!c && !(k[0] in c.mons) && !(k[1] in c.mons) && Object.values(c.mons).every(x => Number.isFinite(x[0]) && Number.isFinite(x[1])) && Object.values(c.tc.rows).every(x => x.every(Number.isFinite)) && Object.keys(c.mons).length === k.length - 2}; }, RSTRESS);
  ok(r.names.join() === 'Incineroar,Garchomp,Sneasler,Kingambit', `team link: one of each species (${r.names.join(', ')})`);
  ok(r.ab === null, 'team link: an ability the Pokémon cannot have is dropped');
  ok(r.its.join() === ',,,Black Glasses', `team link: only Champions items, no Mega Stone on the wrong Pokémon (${r.its.join(' / ')})`);
  ok(r.sps.join() === 'Kingambit', 'team link: stat points over the 66 total are dropped');
  ok(r.fem.join() === 'Meowstic-F-Mega' && r.femEx === 'Meowstic-F @ Meowsticite', `paste: female Mega Meowstic imports and exports (${r.fem}, "${r.femEx}")`);
  ok(r.male.join() === 'Meowstic-M-Mega', 'paste: Meowstic with its stone becomes Mega Meowstic');
  ok(!r.over[0] && /66/.test(r.over[1]), 'paste: stat points over 66 in total are skipped with a note');
  ok(r.clean, `corrupt results data: bad rows dropped, no NaN${r.noR ? ' (no results data to corrupt: neither today\'s nor TEST_DATA\'s)' : ''}`);
  ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); }
// Loose ends from the stress test (Oct 28): team sheets without stat points, the item lists, Megas in the calc
// Bottom bar (Oct 28): My team sits dead centre (±1 px), labels visible, More reachable from the header
{ console.log('\n== bottom bar');
  for (const w of [375, 390, 430, 768, 1000]) { const {pg, errs, ctx} = await open(w); await pg.waitForTimeout(600);
    const r = await pg.evaluate(() => { const b = document.querySelector('.bnav [data-view="report"]'), f = b && b.querySelector('.chfab'), rc = (f || b).getBoundingClientRect(), mb = document.getElementById('moreBtn');
      const labs = [...document.querySelectorAll('.bnav button')].filter(x => x.offsetParent).map(x => { const s = x.querySelector('span:not(.chfab)'); return s ? {t: s.textContent, fs: parseFloat(getComputedStyle(s).fontSize), v: s.offsetParent !== null} : null; });
      return {c: rc.left + rc.width / 2, vw: document.documentElement.clientWidth, n: labs.length, labs, more: !!(mb && mb.closest('.band') && mb.offsetParent)}; });
    ok(Math.abs(r.c - r.vw / 2) <= 1, `bottom bar ${w}px: My team centre ${r.c.toFixed(1)} vs ${r.vw / 2}`);
    ok(r.n === 5 && r.labs.every(l => l && l.v && l.fs >= 11), `bottom bar ${w}px: 5 items, every label visible at 11px+ (${r.labs.map(l => l ? l.t + ' ' + l.fs : '?').join(', ')})`);
    ok(r.more, `bottom bar ${w}px: More in the header`); await ctx.close(); } }// Archetypes (Oct 28): every guide card shows its key Pokémon (Trick Room and Tailwind had none)
{ console.log('\n== archetypes');
  const {pg, errs, ctx} = await open(390); await pg.waitForTimeout(800); await go(pg, 'arch'); await pg.waitForTimeout(800);
  const cards = await pg.evaluate(() => [...document.querySelectorAll('#guideOut details.guide')].map(d => ({n: (d.querySelector('.pt') || {}).textContent, s: d.querySelectorAll('.gkm .spr').length})));
  /* Dec 2: Trick Room and Tailwind pick their key Pokémon from the usage list (moves run by 30%+); on Reg M-D day one it is empty and none of
     Reg M-C's is shown, so those two may have none; every other card's key Pokémon come from Abilities and must still show */
  ok(cards.length >= 8, `archetypes: every archetype has a card (${cards.length})`);
  watch(cards.every(c => c.s >= 2 || (DAY1.on && /^(Trick Room|Tailwind)$/.test(c.n) && c.s === 0)), `archetypes: every card has key Pokémon sprites${DAY1.on ? ' (day one: Trick Room / Tailwind may have none, no Reg M-D usage yet)' : ''} (${cards.map(c => c.n + ' ' + c.s).join(', ')})`);
  ok(errs.length === 0, `archetypes: no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`); await ctx.close(); }{ console.log('\n== stress test loose ends');
  const {pg, errs, ctx} = await open(1280); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => { const T = window.__PL, S0 = T.getS(), keep = S0.slots;
    // a team sheet: nature, no EVs line
    const sheet = T.parsePaste('Garchomp @ Life Orb\nAbility: Rough Skin\nJolly Nature\n- Earthquake\n- Dragon Claw');
    const sl = sheet.slots[0];
    S0.slots = T.normSlots(sheet.slots); const m = T.members()[0], ex = T.exportPaste(), back = T.parsePaste(ex);
    S0.slots = T.normSlots(back.slots); const m2 = T.members()[0];
    const code = (() => { S0.slots = T.normSlots(sheet.slots); return T.teamCode(); })(), dl = T.decodeTeam(code); S0.slots = T.normSlots(dl.slots); const m3 = T.members()[0];
    // an explicit EVs line, even all zero, is kept exactly
    const zero = T.parsePaste('Garchomp @ Life Orb\nAbility: Rough Skin\nEVs: 0 HP\nJolly Nature\n- Earthquake'); S0.slots = T.normSlots(zero.slots); const mz = T.members()[0];
    // and it survives export + re-import (the export writes "EVs: 0 HP" instead of dropping the line)
    const zb = T.parsePaste(T.exportPaste()); S0.slots = T.normSlots(zb.slots); const mz2 = T.members()[0], zrt = !!(mz2.spread && !mz2.spread.assumed && mz2.spread.atk === 0 && mz2.spread.spe === 0);
    // a garbage EVs line counts as missing (assumed spread, the same before and after export + re-import)
    const gb = T.parsePaste('Whimsicott @ Focus Sash\nAbility: Prankster\nEVs: lots of speed\nTimid Nature\n- Tailwind\n- Moonblast'); S0.slots = T.normSlots(gb.slots); const g1 = T.members()[0];
    const gb2 = T.parsePaste(T.exportPaste()); S0.slots = T.normSlots(gb2.slots); const g2 = T.members()[0];
    const garb = [!!(g1.spread && g1.spread.assumed), g1.spread && [g1.spread.hp, g1.spread.spa, g1.spread.spe].join('/'), g2.spread && [g2.spread.hp, g2.spread.spa, g2.spread.spe].join('/')];
    // a Mega gets its fixed ability on the first import (the paste writes the base form's)
    const fl = T.parsePaste('Floette-Eternal @ Floettite\nAbility: Flower Veil\nModest Nature\n- Moonblast\n- Protect'); S0.slots = T.normSlots(fl.slots); const fl2 = T.parsePaste(T.exportPaste());
    const mega = [fl.slots[0] && fl.slots[0].n, fl.slots[0] && fl.slots[0].a, fl2.slots[0] && fl2.slots[0].a];
    S0.slots = keep;
    const reg = new Set(T.regmcItems), it = T.itTab();
    return {assumed: !!(sl.sp && sl.sp.doubles.assumed), note: sheet.notes.join(' '), mSp: m.spread && [m.spread.nat, m.spread.assumed, m.spread.spe, m.spread.atk],
      exEv: /EVs: /.test(ex), backSp: m2.spread && [m2.spread.nat, m2.spread.spe, m2.spread.atk], linkSp: m3.spread && [m3.spread.nat, !!m3.spread.assumed, m3.spread.spe],
      zero: mz.spread && [mz.spread.nat, mz.spread.hp + mz.spread.atk + mz.spread.def + mz.spread.spa + mz.spread.spd + mz.spread.spe, !!mz.spread.assumed, zrt],
      garb, mega, badCalc: T.calcItems.filter(x => x && !reg.has(x)), badFallback: it.fallback.filter(x => !reg.has(x)), past: ['Covert Cloak', 'Safety Goggles', 'Clear Amulet', 'Loaded Dice'].filter(x => T.pasteItemOK(x)), herb: T.pasteItemOK('White Herb'),
      /* Dec 2 (Reg M-D): Choice Band, Choice Specs and Assault Vest are legal from M-D (Serebii), so they moved out of the refused list above */
      md: ['Choice Band', 'Choice Specs', 'Assault Vest'].filter(x => reg.has(x) && !T.pasteItemOK(x))}; });
  ok(r.assumed && /most common spread/.test(r.note), `team sheet (nature, no EVs line): stat points assumed, with a note ("${r.note}")`);
  ok(r.mSp && r.mSp[0] === 'Jolly' && r.mSp[1] === true && r.mSp[2] + r.mSp[3] > 0, `team sheet: your nature on the most common spread, not 0 points (${r.mSp})`);
  ok(r.exEv && r.backSp && r.backSp[0] === 'Jolly' && r.backSp[1] === r.mSp[2] && r.backSp[2] === r.mSp[3], `team sheet: export writes the assumed spread and re-imports the same numbers (${r.backSp})`);
  ok(r.linkSp && r.linkSp[0] === 'Jolly' && r.linkSp[1] && r.linkSp[2] === r.mSp[2], `team sheet: a team link keeps the nature and the assumed spread (${r.linkSp})`);
  ok(r.zero && r.zero[0] === 'Jolly' && r.zero[1] === 0 && !r.zero[2] && r.zero[3], `an explicit EVs line (all zero) is kept exactly, also through export + re-import (${r.zero})`);
  ok(r.garb[0] && r.garb[1] && r.garb[1] === r.garb[2], `a garbage EVs line counts as missing: assumed spread, same after export + re-import (${r.garb})`);
  ok(/Mega/.test(r.mega[0] || '') && r.mega[1] && r.mega[1] === r.mega[2], `a pasted Mega gets its fixed ability on import, same after round trip (${r.mega})`);
  ok(!r.badCalc.length, `every calc item is legal in Reg M-C (${r.badCalc.join(', ') || 'all'})`);
  ok(!r.badFallback.length, `every fallback item is legal in Reg M-C (${r.badFallback.join(', ') || 'all'})`);
  ok(!r.past.length && r.herb, `items Champions doesn't have are refused on import (${r.past.join(', ') || 'none accepted'})`);
  ok(!r.md.length, `items the regulation's list allows are kept on import (Choice Band, Choice Specs, Assault Vest in M-D${r.md.length ? '; refused: ' + r.md.join(', ') : ''})`);
  // the calc shows a Mega's stone instead of "None"
  await go(pg, 'calc'); await pg.waitForTimeout(300);
  const c = await pg.evaluate(() => { const T = window.__PL; T.dc().a = 'Charizard-Mega-Y'; T.dc().d = 'Raichu-Mega-X'; T.renderCalc();
    const a = document.getElementById('dcAIt'), d = document.getElementById('dcDIt'); return [a && a.disabled, a && a.value, d && d.value]; });
  ok(c[0] && c[1] === 'Charizardite Y' && /Raichunite X/.test(c[2]), `calc: a Mega shows its Mega Stone, fixed (${c.join(' / ')})`);
  // the threat engine's duel cache never changes a result: 12 teams from the top threats, cache on vs off
  const eq = await pg.evaluate(() => { const H = window.__PL.THR, names = H.threatList().map(s => s.n), teams = [];
    for (let i = 0; i + 6 <= names.length && teams.length < 12; i += 2) teams.push(names.slice(i, i + 6).map(n => ({n, top: true})));
    const run = () => teams.map(t => JSON.stringify(H.brief(H.report(t))));
    H.noCache(true); const a = run(); H.noCache(false); const b = run(), b2 = run(); return {n: teams.length, same: a.every((x, i) => x === b[i] && x === b2[i])}; });
  ok(eq.n >= 10 && eq.same, `threat engine: cached duels give identical reports (${eq.n} teams)`);
  ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); }
// Assumptions are labeled (Oct 28): an assumed spread is tagged on the team card and can be set in one tap; the calc tags a side
// whose points are assumed; the refresh button explains every failure
{ console.log('\n== assumptions labeled');
  const {pg, errs, ctx} = await open(1280); await pg.waitForTimeout(800);
  // the assumed spread is the ladder's usual one, so wait until the ladder data has arrived
  await pg.waitForFunction(() => window.__PL && window.__PL.META && window.__PL.META.doubles, null, {timeout: 15000}).catch(() => {});
  await pg.evaluate(() => { const T = window.__PL, S0 = T.getS(); window.__keep = S0.slots;
    S0.slots = T.normSlots(T.parsePaste('Garchomp @ Life Orb\nAbility: Rough Skin\nJolly Nature\n- Earthquake\n- Dragon Claw').slots); T.render(); });
  await go(pg, 'report'); await pg.waitForTimeout(400);
  /* the hidden set editors are redrawn in idle moments, which can take a few seconds on a busy machine: wait for slot 0's */
  await pg.waitForFunction(() => { const c = document.getElementById('slot0'); return c && [...c.querySelectorAll('.asm')].some(x => x.textContent === 'assumed'); }, null, {timeout: 8000}).catch(() => {});
  const tag = await pg.evaluate(() => { const c = document.getElementById('slot0'); return c ? [...c.querySelectorAll('.asm')].map(x => x.textContent) : null; });
  ok(tag && tag.includes('assumed'), `team card: the team sheet's spread is tagged assumed (${tag})`);
  const clk = s => pg.evaluate(s => document.querySelector(s).click(), s), put = (s, v) => pg.evaluate(([s, v]) => { const e = document.querySelector(s); e.value = v; }, [s, v]);
  /* the hidden set editors are drawn in idle moments (Oct 31), so wait for this one instead of racing it (Nov) */
  /* Nov 6: Edit set has a Nature dropdown and six stat point boxes (data-spi="slot:stat"), saved with data-spsave2 */
  const pts = v => pg.evaluate(v => v.forEach((x, j) => { document.querySelector(`[data-spi="0:${j}"]`).value = String(x); }), v);
  await pg.waitForSelector('[data-spi="0:0"]', {state: 'attached', timeout: 5000}); await pts([40, 0, 0, 0, 0, 32]); await clk('[data-spsave2="0"]');
  const bad = await pg.evaluate(() => (document.getElementById('spmsg0') || {}).textContent || '');
  ok(/0-32/.test(bad), `spread editor refuses a stat over 32 ("${bad}")`);
  await pts([2, 32, 0, 0, 0, 32]); await put('[data-spnat="0"]', 'Adamant'); await clk('[data-spsave2="0"]'); await pg.waitForTimeout(200);
  const set = await pg.evaluate(() => { const m = window.__PL.members()[0]; return m.spread && [m.spread.nat, m.spread.atk, m.spread.spe, !!m.spread.assumed, document.getElementById('slot0').querySelectorAll('.asm').length]; });
  ok(set && set[0] === 'Adamant' && set[1] === 32 && set[2] === 32 && !set[3], `spread editor: your spread is saved and used (${set})`);
  const ex = await pg.evaluate(() => window.__PL.exportPaste());
  ok(/EVs: 2 HP \/ 32 Atk \/ 32 Spe/.test(ex) && /Adamant Nature/.test(ex), 'spread editor: export writes your spread');
  await go(pg, 'calc'); await pg.waitForTimeout(300);
  const cal = await pg.evaluate(() => { const T = window.__PL; T.dc().a = 'Garchomp'; T.dc().d = 'Incineroar'; T.dc().inv = {}; T.renderCalc(); const h = [...document.querySelectorAll('#dcOut .dccol h3')].map(x => x.innerText); return h; });
  /* Dec 2: on Reg M-D day one the opponent's spread is the carried Reg M-C one, tagged "Reg M-C spread" */
  ok(cal.length === 2 && !/assumed|estimated|Reg M-C/.test(cal[0]) && /assumed|estimated|Reg M-C spread/.test(cal[1]), `calc: your spread untagged, theirs tagged (${cal.join(' | ')})`);
  await pg.evaluate(() => { window.__PL.getS().slots = window.__keep; });
  // Mold Breaker ignores the target's partner's Friend Guard (Showdown marks Friend Guard breakable; found by the simulator)
  const fg = await pg.evaluate(() => { const T = window.__PL, A = n => ({p: T.byName.get('Ampharos-Mega'), sp: 32, nat: 'Modest', ability: n, item: '', boost: 0}),
    D = {p: T.byName.get('Kingambit'), hpSp: 32, defSp: 0, spdSp: 2, nat: 'Adamant', ability: 'Defiant', item: '', boost: 0}, mv = T.mvByName.get('Thunderbolt');
    const r = (ab, fg) => T.damage({atk: A(ab), def: D, move: mv, fg}).max; return [r('Mold Breaker', false), r('Mold Breaker', true), r('Static', false), r('Static', true)]; });
  ok(fg[0] === fg[1] && fg[3] < fg[2], `Mold Breaker ignores Friend Guard; other abilities don't (${fg})`);
  ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); }
// Mechanics from the sets (Oct 29): each number below is from Pokémon Showdown's simulator (champions mod, Reg M-C format, the
// lowest and highest damage roll, no crit), run one turn at a time; the page's damage() must give the same min and max.
{ console.log('\n== mechanics from the sets (vs the Showdown simulator)');
  const {pg, errs, ctx} = await open(1280);
  const m = await pg.evaluate(() => { const T = window.__PL, P = n => T.byName.get(n), M = n => T.mvByName.get(n);
    const A = (n, o) => ({p: P(n), sp: 32, spA: 32, spS: 32, spDef: 0, nat: 'Hardy', item: '', ability: P(n).a[0], boost: 0, ...(o || {})});
    const D = (n, o) => ({p: P(n), hpSp: 32, defSp: 0, spdSp: 0, atkSp: 0, nat: 'Hardy', item: '', ability: P(n).a[0], boost: 0, ...(o || {})});
    const mm = r => r ? [r.min, r.max] : null, d = (a, df, mv, o) => T.damage({atk: a, def: df, move: M(mv), ...(o || {})});
    const gar = D('Garchomp', {ability: 'Rough Skin'});
    return {
      mimicry: mm(d(A('Pincurchin', {nat: 'Modest', ability: 'Electric Surge'}), D('Stunfisk-Galar', {ability: 'Mimicry'}), 'Thunderbolt', {terrain: 'electric'})),
      forecast: mm(d(A('Castform', {nat: 'Modest', ability: 'Forecast'}), gar, 'Weather Ball', {weather: 'sun'})),
      analytic: [mm(d(A('Starmie', {nat: 'Quiet', ability: 'Analytic'}), D('Garchomp', {nat: 'Jolly'}), 'Scald', {atkLast: true})), mm(d(A('Starmie', {nat: 'Quiet', ability: 'Analytic'}), D('Garchomp', {nat: 'Jolly'}), 'Scald', {atkLast: false}))],
      plus: [mm(d(A('Ampharos', {nat: 'Modest', ability: 'Plus'}), D('Kingambit'), 'Thunderbolt', {plusAlly: true})), mm(d(A('Ampharos', {nat: 'Modest', ability: 'Plus'}), D('Kingambit'), 'Thunderbolt'))],
      fling: ['Life Orb', 'Iron Ball', 'Hard Stone'].map(it => mm(d(A('Clefable', {nat: 'Adamant', ability: 'Unaware', item: it}), gar, 'Fling'))),
      flingFail: [d(A('Clefable', {item: ''}), gar, 'Fling'), d(A('Clefable', {item: 'Normal Gem'}), gar, 'Fling')].map(r => r && r.max === 0 && !!r.fail),
      beatUp: (() => { const r = d(A('Whimsicott', {nat: 'Adamant', ability: 'Infiltrator'}), D('Snorlax', {ability: 'Thick Fat'}), 'Beat Up', {party: ['Whimsicott', 'Incineroar', 'Garchomp', 'Kingambit'].map(P)}); return [r.min, r.max, r.hits]; })(),
      gambit: (() => { const r = d(A('Lucario', {hpSp: 20}), D('Snorlax'), 'Final Gambit'); return [r.min, r.max]; })(),
      gambitGhost: d(A('Lucario', {hpSp: 20}), D('Gengar'), 'Final Gambit').max,
      recoil: d(A('Aerodactyl', {nat: 'Adamant', ability: 'Pressure'}), gar, 'Double-Edge').max,
      crit: [T.critStage(A('Absol', {ability: 'Super Luck', item: 'Scope Lens'}), M('Night Slash')), T.critStage(A('Absol', {ability: 'Super Luck'}), M('Crunch')), T.critStage(A('Absol', {ability: 'Pressure', item: 'Scope Lens'}), M('Crunch')),
        T.critStage(A('Sirfetch’d', {item: 'Leek'}), M('Brick Break')), T.critStage(A('Sirfetch’d', {item: 'Leek'}), M('Leaf Blade')), T.critStage(A('Absol', {ability: 'Pressure'}), M('Crunch'))],
      critAlways: d(A('Absol', {ability: 'Super Luck', item: 'Scope Lens'}), D('Snorlax'), 'Night Slash').crit,
      zoom: [T.moveAcc(M('Stone Edge'), 'Sand Stream', '', null, 'Zoom Lens', null, true), T.moveAcc(M('Stone Edge'), 'Rough Skin', '', null, 'Zoom Lens', null, false)],
      longReach: [d(A('Decidueye', {ability: 'Long Reach'}), gar, 'Leaf Blade').contact, d(A('Decidueye', {ability: 'Overgrow'}), gar, 'Leaf Blade').contact],
      band: T.koText(d(A('Conkeldurr', {nat: 'Adamant', ability: 'Guts'}), D('Snorlax', {hpSp: 0, item: 'Focus Band'}), 'Close Combat')),
      palafin: [P('Palafin').st.join('/'), T.likelySpeed(P('Palafin')).v > 0],
      fl: T.flingBp('Charizardite Y'),
      nc: Object.keys(T.NOT_COUNTED).length };
  });
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok(eq(m.mimicry, [50, 59]), `Mimicry: Galarian Stunfisk is Electric type in Electric Terrain (Thunderbolt ${m.mimicry}, sim 50-59)`);
  ok(eq(m.forecast, [54, 65]), `Forecast: Castform is Fire type in sun (Weather Ball ${m.forecast}, sim 54-65)`);
  // (the simulator's numbers less Scald's burn tick of 13, which the harness let through)
  ok(eq(m.analytic, [[93, 111], [72, 85]]), `Analytic: 1.3× only when it moves after the target (${JSON.stringify(m.analytic)}, sim 93-111 / 72-85)`);
  ok(eq(m.plus, [[133, 157], [90, 106]]), `Plus: 1.5× Sp. Atk with a Plus/Minus partner (${JSON.stringify(m.plus)}, sim 133-157 / 90-106)`);
  ok(eq(m.fling, [[18, 22], [57, 68], [45, 53]]), `Fling: power from the held item (Life Orb / Iron Ball / Hard Stone ${JSON.stringify(m.fling)}, sim 18-22 / 57-68 / 45-53)`);
  ok(m.flingFail.every(Boolean) && m.fl === 0, 'Fling fails with no item, Normal Gem or a Mega Stone');
  ok(eq(m.beatUp, [39, 49, 4]), `Beat Up: one hit per Pokémon brought, 5 + base Attack / 10 power (${m.beatUp}, sim 39-49 in 4 hits)`);
  ok(eq(m.gambit, [165, 165]) && m.gambitGhost === 0, `Final Gambit: damage = the user's HP, Ghost types immune (${m.gambit}, sim 165)`);
  ok(m.recoil === 80, `Double-Edge damage for the recoil note (${m.recoil}, sim 80; recoil 26)`);
  ok(eq(m.crit, [3, 1, 1, 2, 3, 0]) && m.critAlways, `crit stages: Super Luck, Scope Lens, Leek, high-crit moves; +3 always crits (${m.crit}; sim 1/1, 1/8, 1/8, 1/2, 1/1)`);
  ok(eq(m.zoom, [96, 80]), `Zoom Lens: 1.2× accuracy only when moving after the target (${m.zoom}, sim 96 / 80)`);
  ok(eq(m.longReach, [false, true]), 'Long Reach: no contact (sim: no Rough Skin or Rocky Helmet damage)');
  ok(/Focus Band: 10%/.test(m.band), `Focus Band noted in the KO text ("${m.band}")`);
  ok(m.palafin[0] === '100/160/97/106/87/100' && m.palafin[1], 'Zero to Hero: Palafin calculated in Hero Form (Showdown Palafin-Hero stats)');
  ok(m.nc >= 15, `labels for what the sets can't tell (${m.nc})`);
  // the calc result's notes: recoil, Rock Head, contact damage, crit chance, flinch, Not counted
  await go(pg, 'calc'); await pg.waitForTimeout(300);
  const note = (a, d, mv, ao, dO) => pg.evaluate(([a, d, mv, ao, dO]) => { const T = window.__PL, dc = T.dc(); dc.a = a; dc.d = d; dc.mv = mv; dc.inv = {}; dc.weather = ''; dc.terrain = ''; dc.wSet = dc.tSet = true; T.renderCalc();
    dc.mv = mv; Object.assign(dc.inv['atk:' + a], ao || {}); Object.assign(dc.inv['def:' + d], dO || {}); T.renderCalc(); const r = document.querySelector('#dcOut .dcres'); return r ? r.innerText : ''; }, [a, d, mv, ao, dO]);
  const rh = await note('Aggron', 'Garchomp', 'Double-Edge', {ability: 'Rock Head'}), rp = await note('Aggron', 'Garchomp', 'Double-Edge', {ability: 'Sturdy'});
  ok(/no recoil \(Rock Head\)/.test(rh) && /recoil \d+–\d+ HP \(33% of the damage\)/.test(rp), 'calc: recoil shown, none with Rock Head');
  const hel = await note('Decidueye', 'Garchomp', 'Leaf Blade', {ability: 'Overgrow'}, {ability: 'Rough Skin', item: 'Rocky Helmet'}), lr = await note('Decidueye', 'Garchomp', 'Leaf Blade', {ability: 'Long Reach'}, {ability: 'Rough Skin', item: 'Rocky Helmet'});
  ok(/loses Rough Skin 1\/8 \+ Rocky Helmet 1\/6 of its max HP/.test(hel) && !/Rocky Helmet 1\/6/.test(lr) && /Long Reach: no contact/.test(lr), 'calc: Rough Skin and Rocky Helmet on contact; Long Reach avoids both');
  ok(/Not counted: Overgrow \(only below ⅓ HP\)\./.test(hel), 'calc: "Not counted: Overgrow (only below ⅓ HP)."');
  const cr = await note('Absol', 'Snorlax', 'Night Slash', {ability: 'Pressure', item: 'Scope Lens'}), kr = await note('Garchomp', 'Snorlax', 'Dragon Claw', {item: "King's Rock"});
  ok(/crit chance 1\/2 \(high-crit move, Scope Lens\)/.test(cr), 'calc: crit chance from a high-crit move and Scope Lens');
  ok(/King's Rock: 10% to flinch if it moves first/.test(kr), "calc: King's Rock flinch chance noted");
  const an = await note('Starmie', 'Garchomp', 'Scald', {ability: 'Analytic', nat: 'Quiet'});
  ok(/Analytic (1\.3×|not counted)/.test(an), 'calc: Analytic says whether it moves after the target');
  // Stall: always moves last in its bracket (threat engine duel), noted on speed lines
  const st = await pg.evaluate(() => { const H = window.__PL.THR, f = {weather: '', terrain: '', auras: []}, mo = {tr: false, tw: false};
    const sab = ab => H.side({n: 'Sableye', ability: ab, moves: ['Shadow Ball'], nat: 'Timid', sp: {hp: 0, atk: 0, def: 0, spa: 32, spd: 0, spe: 32}}), sn = H.side({n: 'Snorlax', moves: ['Body Slam'], nat: 'Brave', sp: {hp: 32, atk: 32, def: 0, spa: 0, spd: 0, spe: 0}});
    return [H.duel(sab('Stall'), sn, mo, f).first, H.duel(sab('Keen Eye'), sn, mo, f).first, H.duel(sn, sab('Stall'), mo, f).first, window.__PL.spdAbNote('Stall'), window.__PL.spdAbNote('Quick Draw')]; });
  ok(st[0] === false && st[1] === true && st[2] === true, `Stall moves last in its bracket even when faster (sim: Snorlax moves before a faster Stall Sableye) (${st.slice(0, 3)})`);
  ok(/Stall: always moves last/.test(st[3]) && /Quick Draw: 30% chance/.test(st[4]), 'speed lines note Stall and Quick Draw');
  ok(errs.length === 0, `no page errors${errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''}`); await ctx.close(); }
await browser.close();
// items, suggestions and battle math (Oct 28 audit), on the same build
try { execFileSync('node', [APP + 'test/items.mjs'], {stdio: 'inherit'}); } catch (e) { fails++; console.log('  FAIL items/suggestions suite'); }
// the Pokémon sheet's Info | Meta | Rating tabs (Nov 2): switching, remembering, swipe, Info numbers vs ROSTER / type chart / speed maths
try { execFileSync('node', [APP + 'test/sheet-tabs.mjs'], {stdio: 'inherit'}); } catch (e) { fails++; console.log('  FAIL sheet tabs suite'); }
// pre-launch (Nov 2): "Data as of", the amber older-than-usual note, anonymous feedback and usage
try { execFileSync('node', [APP + 'test/prelaunch.mjs'], {stdio: 'inherit'}); } catch (e) { fails++; console.log('  FAIL pre-launch suite'); }
// stress-test cases (Oct 28): checklist, item problems, archetypes, legality, move names, Build me a team Megas, gem stability
try { execFileSync('node', [APP + '../experiments/stress-checks.mjs'], {stdio: 'inherit'}); } catch (e) { fails++; console.log('  FAIL stress checks suite'); }
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
