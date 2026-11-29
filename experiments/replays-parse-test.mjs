// Fail-first tests for M20 (audit M-9): replays.mjs parseLog() speed-drop source attribution and showteam Mega Stone mapping.
// Usage: node experiments/replays-parse-test.mjs
import {parseLog} from '../replays.mjs';

let passes = 0, fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

function makeLog({extra = [], p1Showteam = '', p2Showteam = ''} = {}) {
  const lines = [
    '|gametype|doubles',
    '|player|p1|Alice|1|1600',
    '|player|p2|Bob|1|1600',
    '|poke|p1|Garchomp, L50, M|',
    '|poke|p1|Charizard, L50, M|',
    '|poke|p1|Incineroar, L50, M|',
    '|poke|p1|Rillaboom, L50, M|',
    '|poke|p1|Sneasler, L50, M|',
    '|poke|p1|Floette-Eternal, L50, F|',
    '|poke|p2|Kingambit, L50, M|',
    '|poke|p2|Pelipper, L50, M|',
    '|poke|p2|Archaludon, L50, M|',
    '|poke|p2|Gholdengo, L50, M|',
    '|poke|p2|Whimsicott, L50, F|',
    '|poke|p2|Meowstic-F, L50, F|',
  ];
  if (p1Showteam) lines.push('|showteam|p1|' + p1Showteam);
  if (p2Showteam) lines.push('|showteam|p2|' + p2Showteam);
  lines.push(
    '|teampreview|4',
    '|start',
    '|switch|p1a: Garchomp|Garchomp, L50, M|100/100',
    '|switch|p1b: Incineroar|Incineroar, L50, M|100/100',
    '|switch|p2a: Kingambit|Kingambit, L50, M|100/100',
    '|switch|p2b: Pelipper|Pelipper, L50, M|100/100',
    '|turn|1',
    ...extra,
    '|switch|p1a: Rillaboom|Rillaboom, L50, M|100/100',
    '|switch|p1b: Sneasler|Sneasler, L50, M|100/100',
    '|switch|p2a: Archaludon|Archaludon, L50, M|100/100',
    '|switch|p2b: Gholdengo|Gholdengo, L50, M|100/100',
    '|win|Alice',
  );
  return lines.join('\n');
}

// 1. Self-inflicted Speed drops (Hammer Arm, Curse, Room Service) must NOT credit the opponent
{
  const g = parseLog(makeLog({extra: [
    '|move|p1a: Garchomp|Hammer Arm|p2a: Kingambit',
    '|-unboost|p1a: Garchomp|spe|1',
    '|move|p1b: Incineroar|Curse|p1b: Incineroar',
    '|-unboost|p1b: Incineroar|spe|1',
    '|-unboost|p2a: Kingambit|spe|1|[from] item: Room Service',
  ]}));
  ok(!!g && g.f.sp[0] === 0 && g.f.sp[1] === 0,
    `self-inflicted speed drops (Hammer Arm, Curse, Room Service) credit neither side (got sp=${JSON.stringify(g && g.f.sp)})`);
}

// 2. Ally-inflicted Speed drop ([of] same side) must NOT credit the opponent
{
  const g = parseLog(makeLog({extra: [
    '|-unboost|p1a: Garchomp|spe|1|[from] ability: Cotton Down|[of] p1b: Incineroar',
  ]}));
  ok(!!g && g.f.sp[0] === 0 && g.f.sp[1] === 0,
    `ally-inflicted Cotton Down does not credit opponent (got sp=${JSON.stringify(g && g.f.sp)})`);
}

// 3. Opponent-inflicted Speed drops (Icy Wind, Gooey [of] opp, Sticky Web) MUST credit the opponent
{
  const g = parseLog(makeLog({extra: [
    '|move|p2b: Pelipper|Icy Wind|p1a: Garchomp|[spread] p1a,p1b',
    '|-unboost|p1a: Garchomp|spe|1',
    '|-unboost|p1b: Incineroar|spe|1',
    '|move|p1a: Garchomp|Dragon Claw|p2a: Kingambit',
    '|-unboost|p1a: Garchomp|spe|1|[from] ability: Gooey|[of] p2a: Kingambit',
    '|-unboost|p2b: Pelipper|spe|1|[from] Sticky Web',
  ]}));
  ok(!!g && g.f.sp[0] === 1 && g.f.sp[1] === 3,
    `opponent speed drops counted accurately (want [1,3], got ${JSON.stringify(g && g.f.sp)})`);
}

// 4. Open-team-sheet (|showteam|) Mega Stone holders that did NOT Mega Evolve map to -Mega
{
  const p1st = [
    'Garchomp|Garchomp|Garchompite|RoughSkin|Earthquake,Protect|Jolly',
    'Charizard|Charizard|CharizarditeY|Blaze|HeatWave,Protect|Timid',
    'Incineroar|Incineroar|SafetyGoggles|Intimidate|FakeOut|Careful',
    'Rillaboom|Rillaboom|AssaultVest|GrassySurge|FakeOut|Adamant',
    'Sneasler|Sneasler|FocusSash|Unburden|FakeOut|Jolly',
    'Floette|Floette-Eternal|Floettite|FlowerVeil|Moonblast|Timid',
  ].join(']');
  const p2st = [
    'Kingambit|Kingambit|BlackGlasses|Defiant|SuckerPunch|Adamant',
    'Pelipper|Pelipper|FocusSash|Drizzle|Hurricane|Modest',
    'Archaludon|Archaludon|AssaultVest|Stamina|ElectroShot|Modest',
    'Gholdengo|Gholdengo|ChoiceSpecs|GoodAsGold|MakeItRain|Timid',
    'Whimsicott|Whimsicott|CovertCloak|Prankster|Tailwind|Timid',
    'Meowstic|Meowstic-F|Meowsticite|Competitive|Psychic|Timid',
  ].join(']');
  const g = parseLog(makeLog({p1Showteam: p1st, p2Showteam: p2st}));
  const hasGarchompM = g && g.p[0].includes('Garchomp-Mega') && g.b[0].includes('Garchomp-Mega') && g.l[0].includes('Garchomp-Mega');
  const hasCharY = g && g.p[0].includes('Charizard-Mega-Y');
  const hasFloetteM = g && g.p[0].includes('Floette-Mega');
  const hasMeowFM = g && g.p[1].includes('Meowstic-F-Mega');
  ok(hasGarchompM && hasCharY && hasFloetteM && hasMeowFM,
    `showteam Mega Stone holders map to -Mega without Mega Evolving (p1=${JSON.stringify(g && g.p[0])}, p2=${JSON.stringify(g && g.p[1])})`);
}

// 5. Closed-team-sheet (no |showteam|): un-Mega'd stays base; detailschange still maps to -Mega
{
  const g = parseLog(makeLog({extra: ['|detailschange|p1a: Garchomp|Garchomp-Mega, L50, M']}));
  ok(!!g && g.p[0].includes('Garchomp-Mega') && g.p[0].includes('Charizard'),
    `closed-sheet maps Mega Evolved Garchomp and keeps un-Mega'd Charizard (p1=${JSON.stringify(g && g.p[0])})`);
}

console.log(`\nreplays-parse-test: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
