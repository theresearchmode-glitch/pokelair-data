// Reg M-D day one: Suggestions and the item list must work with no usage of the new regulation yet (Sim, Dec 2: "why am i getting 0
// suggestions?", "i cant change the item?", "just bc theres no game data doesnt mean we shouldnt then still be able to give suggestions
// based on what OUR DATA SAYS IS BEST"). On live (Dec 2) the planner had 0 of 378 candidates (U() refuses the Reg M-C snapshot, so every
// Pokémon read 0%), the Strength Score had no win-chance curve (no M-D teams, META.model.dist missing) so every swap was an Option, and
// the item list (built from usage rows only) was empty. This test makes today's page look like that day one and checks:
//   1. the planner finds candidates and gives at least one plan for a six with no Mega (a Fix: adds a Mega)
//   2. a plain swap is sized in Strength Score points when there is no win-chance curve (LANE.scGain, lane sc, its line text)
//   3. Edit Set's item list is every legal held item, not empty, and holds no Mega Stone
//   4. ratings: a Pokémon rated in Reg M-C keeps that rating, labelled; one never rated there gets a labelled Estimate (Sim's pick)
// Can fail: on origin/main dcb4fbf1c (before the fix) checks 1, 2, 3 and 4 fail.
// Exit 1 on any failure.   PAGE=app/dist/v2.html node app/test/v2-dayone-sugs.mjs   (a --v2 --preview-data build)
import {chromium} from 'playwright'; import path from 'node:path';
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
const b = await chromium.launch(); const fails = [], ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) fails.push(m); };
const c = await b.newContext({viewport: {width: 1440, height: 900}}), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { window.__PL_TEST = 1; });
await p.goto('file://' + PAGE + '#home', {timeout: 90000}); await p.waitForTimeout(2500);
/* day one: a new regulation id, no live usage, no top cut, no usage rows for items, no score distribution */
const DAY1 = `(() => { META.reg = {id: 'M-D'}; if (META.perf) META.perf.reg = {id: 'M-D'}; liveUsage = () => null; for (const k in usageCache) delete usageCache[k];
  try { RES.tc = null; } catch (e) {} for (const k of ['doubles_ingame', 'doubles', 'singles', 'doubles_tour']) META[k] = null;
  if (META.perf) for (const k of ['tour', 'adj', 'ingame', 'official', 'smogon', 'ladder', 'outside']) delete META.perf[k]; if (META.model) delete META.model.dist; metaVersion++; if (typeof clearCaches === 'function') clearCaches();
  S.slots = S.slots.map(() => null); ['Zangoose', 'Incineroar', 'Garchomp', 'Sinistcha', 'Kingambit', 'Whimsicott'].forEach((n, i) => { const q = byName.get(n); if (q) addMon(i, q); });
  if (typeof clearCaches === 'function') clearCaches(); })()`;
await p.evaluate(s => window.__ev(s), DAY1);
const r = await p.evaluate(() => window.__ev(`(() => { const o = {}; o.d1 = builtinOk() === false; o.eNull = CH.eOfS(70) == null; const ms = members(); o.n = ms.length;
  o.cands = suggestPool().filter(q => evidPct(q) >= 2).length; const pl = planFixes(ms, suggestPool()); o.plans = pl.length; o.lanes = pl.map(x => x._lane && x._lane.k);
  const g0 = gradeTeam(ms); o.g0 = g0; const fake = {team: ms.slice(0, 5).concat([members()[5]]), _g: g0 + 5}; o.sc = LANE.scGain ? LANE.scGain(fake, g0) : null;
  const L = LANE.of({team: fake.team, _g: g0 + 5, ch: [{c: {p: ms[5].p}, out: ms[5]}]}, ms, g0); o.lk = L.k; o.lsc = L.sc;
  const lp = LANE.lineParts0({_lane: L, ch: [{out: ms[5]}]}); o.text = lp && lp.text;
  /* a thin first results file (10 top-cut rows) and a few usage rows (12 Pokémon) keep the stand-in on (review finding 4) */
  RES = RES || {}; RES.tc = {rows: Object.fromEntries(ROSTER.slice(0, 10).map(q => [q.n, [1, 1, 1, 50, 10]]))}; const lu0 = liveUsage; liveUsage = () => new Map(ROSTER.slice(0, 12).map(q => [q.n, 5]));
  o.thin = dayOneStandIn(); RES.tc = {rows: Object.fromEntries(ROSTER.slice(0, 60).map(q => [q.n, [1, 1, 1, 50, 10]]))}; o.full = dayOneStandIn(); RES.tc = null; liveUsage = lu0;
  const ip = itemPool(); o.items = ip.length; o.stone = ip.filter(n => !notStone(n)); o.lefties = ip.includes('Leftovers');
  const C = itemChoices(S.slots[0], 0, ms[0]); o.edit = C.pop.length + C.rest.length;
  const inc = byName.get('Incineroar'), ri = rating(inc); o.inc = [ri.total, ri.standIn, typeof RATINGS_MC === 'object' ? RATINGS_MC.r.Incineroar : null, V2.unrated(inc), V2.standInWord ? V2.standInWord(inc) : '', V2.standInLead ? V2.standInLead(inc) : ''];
  const RM = typeof RATINGS_MC === 'object' ? RATINGS_MC.r : {}, nw = ROSTER.find(q => RM[q.n] == null && !q.m), rn = nw && rating(nw); o.nw = nw ? [nw.n, rn.total, rn.standIn, V2.unrated(nw), V2.standInWord ? V2.standInWord(nw) : ''] : null;
  /* a few Pokémon with thin results of their own (fewer than 30): they take a stand-in too; at 30 none does (review findings 1 and 3) */
  const cp = () => new Map([...ratings()].map(([k, v]) => [k, {...v}])), few = new Map(ROSTER.slice(0, 10).map(q => [q.n, {}])), m1 = cp(), a1 = typeof rateStandIn === 'function' && rateStandIn(m1, few);
  const m30 = cp(), a30 = typeof rateStandIn === 'function' && rateStandIn(m30, new Map(ROSTER.slice(0, 30).map(q => [q.n, {}])));
  o.few = [a1, ROSTER.slice(0, 10).every(q => m1.get(q.n).standIn), a30];
  o.rated = V2.ratedRows().length; o.roster = ROSTER.length; return o; })()`));
console.log(JSON.stringify(r));
ok(r.d1 && r.eNull && r.n === 6, `day one is simulated (builtinOk false, no win-chance curve, six members): ${r.d1}/${r.eNull}/${r.n}`);
ok(r.cands >= 20, `1a. the planner has candidates on day one (Reg M-C stand-in usage): ${r.cands}`);
ok(r.plans >= 1, `1b. Suggestions give at least one plan for a six with no Mega: ${r.plans} (${r.lanes})`);
ok(r.sc === 5, `2a. with no win-chance curve a swap is sized in Strength Score points: ${r.sc}`);
ok(r.lk === 'swap' && r.lsc === 5, `2b. +5 points clears the day-one bar and is a swap card: ${r.lk} ${r.lsc}`);
ok(/^\+5 Strength Score; not tested against real games$/.test(r.text || '') && !/in 100 games/.test(r.text || ''), `2c. its line says Strength Score points, not wins in 100: "${r.text}"`);
ok(r.thin === true && r.full === false, `1c. the stand-in stays on with a thin first results file and a few usage rows, and goes off at 50 top-cut rows: ${r.thin}/${r.full}`);
ok(r.items >= 50 && r.lefties && !r.stone.length, `3a. the item list is every legal held item (${r.items}, Leftovers ${r.lefties}, stones ${r.stone.length})`);
ok(r.edit >= 50, `3b. Edit Set offers those items for Zangoose: ${r.edit}`);
ok(r.inc[1] === 'mc' && r.inc[0] === Math.round(r.inc[2]) && r.inc[3] === false, `4a. a Pokémon rated in Reg M-C keeps its last M-C rating on day one, and is rated: ${r.inc.slice(0, 4)}`);
ok(/^Reg\u00a0M\u2011C rating$/.test(r.inc[4]) && /its Reg\u00a0M\u2011C rating stands in/.test(r.inc[5]), `4b. its card and lead say so: "${r.inc[4]}" / "${r.inc[5]}"`);
ok(r.nw && r.nw[2] === 'est' && r.nw[3] === false && r.nw[1] >= 1 && r.nw[1] <= 95 && r.nw[4] === 'Estimate', `4c. a Pokémon never rated in Reg M-C gets a labelled estimate: ${r.nw}`);
ok(r.rated === r.roster, `4d. every Pokémon is rated on day one (no "Not rated yet"): ${r.rated} of ${r.roster}`);
ok(r.few[0] === true && r.few[1] === true && r.few[2] === false, `4e. with thin results for 10 Pokémon they take a stand-in too; at 30 with results there are none: ${r.few}`);
ok(!errs.length, `no page errors: ${errs.slice(0, 2).join(' | ')}`);
await b.close();
if (fails.length) { console.log(`v2-dayone-sugs: ${fails.length} FAILED`); process.exit(1); } console.log('v2-dayone-sugs: all passed');
