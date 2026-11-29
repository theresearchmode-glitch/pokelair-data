// Team, Showdown paste, and My Box round-trip suite (Job S4).
// Verifies that teams and boxes survive every round trip on the device and via links/pastes:
//   1. #team= links & codes (teamCode / teamLink -> decodeTeam -> loadShared, including when META/SETS are empty on day 1 of a new reg)
//   2. Showdown paste export & import (exportPaste / slotsPaste -> parsePaste / importPaste, plus legal base-form abilities for Megas)
//   3. Device persistence & My Box (saveTeamAs / openSaved / renameSaved, cc2.state browser reload, fromDoc account sync, boxLink / decodeBox / applyBox / ownKey)
//   4. Awkward names (Flabébé NFC/NFD/ASCII, Farfetch’d/Sirfetch’d/Galarian Farfetch’d, Mr. Rime, Mega Raichu Y, Hisuian/Alolan/Galarian/Paldean forms,
//      Indeedee-F/Basculegion-F/Meowstic-F/Mega Meowstic M&F, parenthesized display names, bracketed official sheet forms, Urshifu Single/Rapid-Strike, nicknames)
//   5. Malformed input (empty lines between and inside blocks, Windows \r\n and \r line endings, extra spaces/tabs, lowercase/spaced/symbol genders,
//      Showdown === [...] === headers, Tera Type / IVs / Shiny lines, unknown moves, duplicate moves, illegal items, over-cap stat points)
// Usage: PAGE=app/dist/v2.html node experiments/team-roundtrip-test.mjs

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.resolve(process.env.PAGE || path.join(ROOT, 'app/dist/v2.html'));
if (!fs.existsSync(PAGE)) {
  console.error(`team-roundtrip-test: missing build at ${PAGE} (run: node app/build.mjs --v2 --preview-data)`);
  process.exit(1);
}

const fails = [];
let passed = 0;
const ok = (cond, msg) => {
  if (cond) { passed++; console.log('  PASS  ' + msg); }
  else { fails.push(msg); console.log('  FAIL  ' + msg); }
};

// Serve over localhost so localStorage survives page.reload() deterministically (file:// can drop storage on reload in Chromium)
const toUrl = f => '/' + f.replace(/\\/g, '/').replace(/^\/+/, '');
const srv = http.createServer((q, r) => {
  let f;
  try { f = decodeURIComponent(q.url.split('?')[0].split('#')[0]); } catch (e) { r.writeHead(400); r.end(); return; }
  f = path.resolve(/^\/[A-Za-z]:\//.test(f) ? f.slice(1) : f);
  if (!(f === PAGE || f.startsWith(ROOT + path.sep)) || !fs.existsSync(f) || !fs.statSync(f).isFile()) {
    r.writeHead(404); r.end(); return;
  }
  const ext = path.extname(f);
  const type = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2'}[ext] || 'application/octet-stream';
  r.writeHead(200, {'content-type': type});
  fs.createReadStream(f).pipe(r);
});
await new Promise(res => srv.listen(0, '127.0.0.1', res));
srv.unref();
const SRV = `http://127.0.0.1:${srv.address().port}`;

const browser = await chromium.launch();
const ctx = await browser.newContext({viewport: {width: 1280, height: 900}});
const page = await ctx.newPage();
const pageErrs = [];
page.on('pageerror', e => pageErrs.push(String(e.message || e)));
await page.addInitScript(() => { window.__PL_TEST = 1; });
await page.goto(SRV + encodeURI(toUrl(PAGE)) + '#team');
await page.waitForFunction(() => typeof window.__ev === 'function', null, {timeout: 15000});
await page.waitForTimeout(2000);

function inPageChecks() {
  const res = [];
  const check = (cond, msg) => res.push([!!cond, msg]);
  const snapTeam = () => members().map(m => {
    const sp = memberSpread(m);
    return {
      n: m.p.n,
      mega: !!m.p.m,
      ab: m.ability,
      it: m.p.m ? m.item : (m.heldItem || ''),
      mv: slotMoves(S.slots[m.i], m.p).names.filter(Boolean),
      nat: sp.nat || '',
      pts: sp.sp ? [sp.sp.hp, sp.sp.atk, sp.sp.def, sp.sp.spa, sp.sp.spd, sp.sp.spe] : null
    };
  });

  // --- 1. Full 6-Pokémon custom team across #team=, Showdown paste, Saved Teams, and account fromDoc ---
  const richSlots = [
    {n: 'Raichu-Mega-Y', a: null, lock: true, mv: {doubles: ['Thunderbolt', 'Volt Switch', 'Fake Out', 'Protect']}, sp: {doubles: {nat: 'Timid', v: [2, 0, 0, 32, 0, 32]}}},
    {n: 'Farfetch’d', a: 'Defiant', lock: false, it: {doubles: 'Leek'}, mv: {doubles: ['Brave Bird', 'Leaf Blade', 'Close Combat', 'Detect']}, sp: {doubles: {nat: 'Adamant', v: [2, 32, 0, 0, 0, 32]}}},
    {n: 'Mr. Rime', a: 'Screen Cleaner', lock: false, it: {doubles: 'Focus Sash'}, mv: {doubles: ['Fake Out', 'Freeze-Dry', 'Psychic', 'Protect']}, sp: {doubles: {nat: 'Modest', v: [32, 0, 0, 32, 2, 0]}}},
    {n: 'Arcanine-Hisui', a: 'Rock Head', lock: false, it: {doubles: 'Choice Scarf'}, mv: {doubles: ['Flare Blitz', 'Head Smash', 'Extreme Speed', '']}, sp: {doubles: {nat: 'Jolly', v: [0, 32, 2, 0, 0, 32]}}},
    {n: 'Ninetales-Alola', a: 'Snow Warning', lock: false, it: {doubles: 'Light Clay'}, mv: {doubles: ['Aurora Veil', 'Blizzard', '', '']}, sp: {doubles: {nat: 'Timid', v: [0, 0, 0, 0, 0, 0]}}},
    {n: 'Basculegion-F', a: 'Adaptability', lock: false, it: {doubles: 'Life Orb'}, mv: {doubles: ['Shadow Ball', 'Muddy Water', 'Ice Beam', 'Protect']}, sp: {doubles: {nat: 'Quiet', v: [32, 0, 2, 32, 0, 0]}}}
  ];
  S.teams = [];
  S.loadedId = null;
  S.slots = normSlots(richSlots);
  const saved = saveTeamAs('Awkward Six — Café \'26', false);
  const wantSnap = JSON.stringify(snapTeam());

  // 1a. #team= link & bare code round trip (including team name and importPaste(link) -> {shared})
  const link = teamLink();
  const code = teamCode();
  const decFull = decodeTeam(link);
  const decBare = decodeTeam('  ' + code + '\n');
  const viaImport = importPaste(link);
  check(decFull && decBare && JSON.stringify(decFull) === JSON.stringify(decBare), '1a #team= full URL and bare code decode identically');
  check(decFull && decFull.n === 'Awkward Six — Café \'26', `1a #team= preserves Unicode/apostrophe team name (got "${decFull && decFull.n}")`);
  check(viaImport && viaImport.shared && viaImport.shared.slots.length === 6, '1a importPaste(#team= link) returns {shared} without treating URL as Showdown prose');
  loadShared(decFull);
  check(JSON.stringify(snapTeam()) === wantSnap, '1a #team= -> loadShared preserves all 6 species, items, abilities, natures, 2/3/4 moves, and stat points (incl. 0/0/0/0/0/0)');

  // 1b. Explicitly chosen ability on #team= survives even when META/SETS are empty (e.g. Reg M-D day 1)
  {
    S.slots = normSlots([{n: 'Basculegion', a: 'Adaptability', lock: false, it: {doubles: 'Choice Scarf'}}]);
    const cLink = teamLink();
    const dLink = decodeTeam(cLink);
    const keepMeta = {dt: META.doubles_tour, di: META.doubles_ingame, d: META.doubles, s: META.singles, reg: META.reg};
    META.doubles_tour = {top: [], more: []}; META.doubles_ingame = {top: [], more: []}; META.doubles = {top: [], more: []}; META.singles = {top: [], more: []};
    META.reg = {id: 'M-Z', since: '2026-12-02'}; metaVersion++;
    const mEmpty = dLink && memberOf(normSlots(dLink.slots)[0], 0);
    META.doubles_tour = keepMeta.dt; META.doubles_ingame = keepMeta.di; META.doubles = keepMeta.d; META.singles = keepMeta.s; META.reg = keepMeta.reg; metaVersion++;
    check(dLink && dLink.slots[0].a === 'Adaptability' && mEmpty && mEmpty.ability === 'Adaptability',
      `1b #team= keeps explicitly chosen ability across empty/changed meta (got slot.a=${dLink && dLink.slots[0].a}, member.ability=${mEmpty && mEmpty.ability})`);
  }

  // 1c. Showdown paste export -> importPaste round trip
  openSaved(saved.id);
  const exported = exportPaste();
  const impRes = importPaste(exported);
  check(impRes && impRes.msg === 'Imported 6 Pokémon', `1c exportPaste -> importPaste imports cleanly with no warnings (got "${impRes && (impRes.msg || impRes.error)}")`);
  check(JSON.stringify(snapTeam()) === wantSnap, '1c exportPaste -> importPaste preserves all 6 species, items, abilities, natures, 2/3/4 moves, and stat points (incl. 0 HP)');

  // 1d. Saved Teams (saveTeamAs / openSaved / renameSaved / 40-char cap / fromDoc account round trip)
  clearTeam();
  check(members().length === 0, '1d clearTeam empties current slots');
  openSaved(saved.id);
  check(JSON.stringify(snapTeam()) === wantSnap && S.loadedId === saved.id, '1d openSaved restores exact 6-Pokémon team and loadedId');
  const longTeam = saveTeamAs('X'.repeat(55), false);
  const beforeFixLen = longTeam ? longTeam.name.length : -1;
  fixTeams();
  const afterFixLen = (S.teams.find(t => t.id === longTeam.id) || {}).name?.length ?? -2;
  check(beforeFixLen === 40 && afterFixLen === 40, `1d saveTeamAs enforces 40-char cap matching fixTeams on reload (before=${beforeFixLen}, after=${afterFixLen})`);
  renameSaved(longTeam.id, 'Y'.repeat(52));
  const renBefore = (S.teams.find(t => t.id === longTeam.id) || {}).name?.length;
  fixTeams();
  const renAfter = (S.teams.find(t => t.id === longTeam.id) || {}).name?.length;
  check(renBefore === 40 && renAfter === 40, `1d renameSaved enforces 40-char cap matching fixTeams on reload (before=${renBefore}, after=${renAfter})`);
  deleteSaved(longTeam.id);
  openSaved(saved.id);
  const accDoc = fromDoc(snapObj());
  check(JSON.stringify(normSlots(accDoc.slots)) === JSON.stringify(S.slots) && JSON.stringify(accDoc.teams[0].slots) === JSON.stringify(S.teams[0].slots),
    '1d snapshot() -> fromDoc() account sync round-trips slots and saved teams identically');

  // --- 2. Exhaustive ROSTER sweep (all 346 entries: #team=, paste, and legal base-form ability on Mega exports) ---
  let rosterPasteBad = [], rosterLinkBad = [], megaBaseAbBad = [];
  for (const mon of ROSTER) {
    const learn = (LEARN[mon.n] || []).map(k => MV[k] && MV[k].name).filter(Boolean);
    const mv = learn.slice(0, 4); while (mv.length < 4) mv.push('');
    const ab = mon.m ? mon.a[0] : (mon.a[mon.a.length - 1] || mon.a[0] || null);
    const slot = {n: mon.n, a: ab, lock: false, ...(mv.some(Boolean) ? {mv: {doubles: mv}} : {}), ...(!mon.m ? {it: {doubles: 'Sitrus Berry'}} : {}), sp: {doubles: {nat: 'Calm', v: [32, 0, 2, 0, 32, 0]}}};
    S.slots = normSlots([slot]);
    const ex = exportPaste();
    if (mon.m) {
      const sdSp = ex.split('\n')[0].split(' @ ')[0].trim();
      const baseMon = byName.get(sdSp);
      const abLine = (ex.split('\n').find(l => /^Ability:/i.test(l)) || '').replace(/^Ability:\s*/i, '').trim();
      if (!baseMon || !baseMon.a.includes(abLine)) megaBaseAbBad.push(`${mon.n} exported ${sdSp} w/ illegal Ability "${abLine}"`);
    }
    const pr = parsePaste(ex), ps = normSlots(pr.slots), mp = memberOf(ps[0], 0);
    if (!mp || mp.p.n !== mon.n || mp.ability !== (mon.m ? mon.a[0] : ab) || (!mon.m && mp.heldItem !== 'Sitrus Berry')) rosterPasteBad.push(mon.n);
    const dl = decodeTeam(teamLink()), ls = dl && normSlots(dl.slots), ml = ls && memberOf(ls[0], 0);
    if (!ml || ml.p.n !== mon.n || ml.ability !== (mon.m ? mon.a[0] : ab) || (!mon.m && ml.heldItem !== 'Sitrus Berry')) rosterLinkBad.push(mon.n);
  }
  check(!rosterPasteBad.length, `2a all ${ROSTER.length} ROSTER entries survive exportPaste -> parsePaste (bad: ${rosterPasteBad.join(', ') || 'none'})`);
  check(!rosterLinkBad.length, `2b all ${ROSTER.length} ROSTER entries survive teamLink -> decodeTeam (bad: ${rosterLinkBad.join(', ') || 'none'})`);
  check(!megaBaseAbBad.length, `2c all Mega exports carry a legal base-species ability for Showdown (bad: ${megaBaseAbBad.join('; ') || 'none'})`);

  // 2d. Every ROSTER display name (p.d) parses back to its exact species in parsePaste
  const dispBad = [];
  for (const mon of ROSTER) {
    const it = mon.m ? stoneFor(mon) : 'Leftovers';
    const r = parsePaste(`${mon.d} @ ${it}\nAbility: ${mon.a[0] || ''}\n- Protect`);
    if (!r.slots.length || r.slots[0].n !== mon.n) dispBad.push(`${mon.d}->${r.slots[0] ? r.slots[0].n : 'NONE'}`);
  }
  check(!dispBad.length, `2d all ${ROSTER.length} ROSTER display names (p.d) parse to their exact form (bad: ${dispBad.slice(0, 6).join(', ') || 'none'})`);

  // --- 3. Awkward names, nicknames, Tera Type, Mega forms, and expanded roster (Flabébé, Urshifu, Galarian Farfetch’d) ---
  const extraMons = [
    {n: 'Flabébé', b: 'Flabébé', m: 0, t: ['Fairy'], a: ['Flower Veil', 'Symbiosis'], st: [44, 38, 39, 61, 79, 42]},
    {n: 'Urshifu', b: 'Urshifu', m: 0, t: ['Fighting', 'Dark'], a: ['Unseen Fist'], st: [100, 130, 100, 63, 60, 97]},
    {n: 'Urshifu-Rapid-Strike', b: 'Urshifu', m: 0, t: ['Fighting', 'Water'], a: ['Unseen Fist'], st: [100, 130, 100, 63, 60, 97]},
    {n: 'Farfetch’d-Galar', b: 'Farfetch’d', m: 0, t: ['Fighting'], a: ['Steadfast', 'Scrappy'], st: [52, 95, 55, 58, 62, 55]}
  ];
  const protIdx = MV.findIndex(m => m.name === 'Protect');
  for (const fp of extraMons) { fp.d = disp(fp.n); ROSTER.push(fp); byName.set(fp.n, fp); LEARN[fp.n] = protIdx >= 0 ? [protIdx] : []; }
  try {
    const awkwardCases = [
      ['Flabébé NFC', 'Flabébé @ Sitrus Berry\nAbility: Flower Veil\nCalm Nature\n- Protect', 'Flabébé'],
      ['Flabébé Showdown NFD', 'Flabe\u0301be\u0301 @ Sitrus Berry\nAbility: Flower Veil\n- Protect', 'Flabébé'],
      ['Flabebe ASCII + nickname + (F)', 'Petal (Flabebe) (F) @ Sitrus Berry\nAbility: Symbiosis\n- Protect', 'Flabébé'],
      ['Farfetch’d curly + straight + nick', "Quack (Farfetch'd) (M) @ Leek\nAbility: Defiant\n- Protect", 'Farfetch’d'],
      ['Galarian Farfetch’d Showdown id', "Farfetch'd-Galar @ Leek\nAbility: Scrappy\n- Protect", 'Farfetch’d-Galar'],
      ['Galarian Farfetch’d display name', "Galarian Farfetch'd @ Leek\nAbility: Scrappy\n- Protect", 'Farfetch’d-Galar'],
      ['Mr. Rime + nickname + Tera Type', 'Chaplin (Mr. Rime) (M) @ Focus Sash\nAbility: Screen Cleaner\nTera Type: Stellar\nTimid Nature\n- Protect', 'Mr. Rime'],
      ['Mr Rime without period', 'Mr Rime @ Focus Sash\nAbility: Screen Cleaner\n- Protect', 'Mr. Rime'],
      ['Mega Raichu Y w/ paren in nickname', 'Sparky (Y) (Raichu) (M) @ Raichunite Y\nAbility: Lightning Rod\n- Protect', 'Raichu-Mega-Y'],
      ['Mega Raichu Y display name', 'Mega Raichu Y @ Raichunite Y\nAbility: No Guard\n- Protect', 'Raichu-Mega-Y'],
      ['Hisuian/Alolan/Galarian bracket sheet forms', 'Arcanine [Hisuian Form] @ Choice Scarf\nAbility: Intimidate\n- Protect', 'Arcanine-Hisui'],
      ['Paldean Tauros (Aqua) display name', 'Paldean Tauros (Aqua) @ Mirror Herb\nAbility: Intimidate\n- Protect', 'Tauros-Paldea-Aqua'],
      ['Eternal Flower Floette', 'Eternal Flower Floette @ Life Orb\nAbility: Flower Veil\n- Protect', 'Floette-Eternal'],
      ['Indeedee (F) & ♀', 'Indeedee (F) @ Psychic Seed\nAbility: Psychic Surge\n- Follow Me', 'Indeedee-F'],
      ['Indeedee ♀ symbol', 'Indeedee ♀ @ Psychic Seed\nAbility: Psychic Surge\n- Follow Me', 'Indeedee-F'],
      ['Basculegion (F)', 'Basculegion (F) @ Life Orb\nAbility: Adaptability\n- Shadow Ball', 'Basculegion-F'],
      ['Meowstic (F) + Meowsticite -> Mega F', 'Kitty (Meowstic) (F) @ Meowsticite\nAbility: Competitive\n- Psychic', 'Meowstic-F-Mega'],
      ['Urshifu-Single-Strike', 'Urshifu-Single-Strike @ Focus Sash\nAbility: Unseen Fist\n- Protect', 'Urshifu'],
      ['Urshifu (Single Strike)', 'Urshifu (Single Strike) @ Focus Sash\nAbility: Unseen Fist\n- Protect', 'Urshifu'],
      ['Urshifu-Rapid-Strike + nick', 'Po (Urshifu-Rapid-Strike) (M) @ Mystic Water\nAbility: Unseen Fist\n- Protect', 'Urshifu-Rapid-Strike'],
      ['Urshifu (Rapid Strike)', 'Urshifu (Rapid Strike) @ Mystic Water\nAbility: Unseen Fist\n- Protect', 'Urshifu-Rapid-Strike'],
    ];
    for (const [label, txt, want] of awkwardCases) {
      const r = parsePaste(txt);
      const got = r.slots[0] ? r.slots[0].n : 'NONE';
      check(got === want, `3 awkward name [${label}]: got ${got}, want ${want}`);
    }
    // Also check #team= and #box= with Flabébé + Urshifu-Rapid-Strike + Farfetch’d-Galar
    S.slots = normSlots([
      {n: 'Flabébé', a: 'Symbiosis', lock: false, it: {doubles: 'Sitrus Berry'}, sp: {doubles: {nat: 'Calm', v: [32, 0, 2, 0, 32, 0]}}},
      {n: 'Urshifu-Rapid-Strike', a: 'Unseen Fist', lock: false, it: {doubles: 'Mystic Water'}, sp: {doubles: {nat: 'Jolly', v: [2, 32, 0, 0, 0, 32]}}},
      {n: 'Farfetch’d-Galar', a: 'Scrappy', lock: false, it: {doubles: 'Leek'}, sp: {doubles: {nat: 'Brave', v: [32, 32, 2, 0, 0, 0]}}}
    ]);
    const xLink = decodeTeam(teamLink());
    check(xLink && xLink.slots.map(s => s.n).join(',') === 'Flabébé,Urshifu-Rapid-Strike,Farfetch’d-Galar' && xLink.slots[2]?.it?.doubles === 'Leek',
      '3 #team= round-trips Flabébé, Urshifu-Rapid-Strike, and Farfetch’d-Galar (with Leek)');
  } finally {
    for (const fp of extraMons) { ROSTER.pop(); byName.delete(fp.n); delete LEARN[fp.n]; }
  }

  // --- 4. Malformed Showdown paste inputs ---
  // 4a. Windows \r\n and classic \r-only line endings, leading/trailing/multiple empty lines, accidental empty line inside block, Showdown === header
  {
    const messy = '\r\n\r\n=== [gen9championsvgc2026regmc] Tourney Six ===\r\n\r\n' +
      '  Garchomp\t@\tLife   Orb  \r\n' +
      '  Ability:   Rough   Skin  \r\n\r\n' +
      '  EVs:  4  HP  /  252  Atk  /  252  Spe  \r\n' +
      '  jolly   nature  \r\n' +
      '  Tera Type: Steel  \r\n' +
      '  -   Earthquake  \r\n' +
      '  -   Astral Barrage  \r\n' +
      '  -   Protect  \r\n' +
      '  -   Dragon   Claw  \r\n' +
      '  -   Rock   Slide  \r\n\r\n\r\n' +
      'indeedee-f (f) @ psychic seed\r\n' +
      'ability: psychic   surge\r\n' +
      'serious nature\r\n' +
      '- follow me\r\n' +
      '- trick room\r\n\r\n' +
      'kingambit ( M ) @ black glasses\r\n' +
      'ability: defiant\r\n' +
      '- kowtow cleave\r\n';
    const r = parsePaste(messy);
    const g = r.slots[0], ind = r.slots[1], kg = r.slots[2];
    check(r.slots.length === 3 && g && g.n === 'Garchomp' && ind && ind.n === 'Indeedee-F' && kg && kg.n === 'Kingambit',
      `4a messy CRLF + === header + blank-in-block + tabs + (f)/( M ) imports all 3 mons (got ${r.slots.map(s => s.n).join(',')}; notes=${JSON.stringify(r.notes)})`);
    check(g && g.a === 'Rough Skin' && g.it && g.it.doubles === 'Life Orb' && g.sp && g.sp.doubles.nat === 'Jolly' && g.sp.doubles.v.join('/') === '1/32/0/0/0/32',
      `4a extra spaces/tabs + blank line inside block + classic 4/252/252 EVs preserve ability, item, Jolly, and 1/32/0/0/0/32 (got ${JSON.stringify(g)})`);
    check(g && g.mv && g.mv.doubles.join(',') === 'Earthquake,Protect,Dragon Claw,Rock Slide' && r.notes.some(n => /skipped move "Astral Barrage"/.test(n)),
      `4a unknown move "Astral Barrage" is skipped & noted while all 4 valid moves survive (${g && g.mv && g.mv.doubles.join(',')})`);
    check(ind && ind.a === 'Psychic Surge' && ind.sp && ind.sp.doubles.nat === 'Hardy' && ind.sp.doubles.assumed === true,
      `4a lowercase ability with extra spaces + neutral "serious nature" -> Hardy assumed (${JSON.stringify(ind && ind.sp)})`);

    // Classic Mac \r-only line endings
    const crOnly = 'Garchomp @ Life Orb\rAbility: Rough Skin\rJolly Nature\r- Earthquake\r- Protect\r\rIncineroar @ Sitrus Berry\rAbility: Intimidate\rCareful Nature\r- Fake Out\r- Parting Shot';
    const rCr = parsePaste(crOnly);
    check(rCr.slots.map(s => s.n).join(',') === 'Garchomp,Incineroar' && rCr.slots[0]?.mv?.doubles?.[0] === 'Earthquake',
      `4b classic \\r-only line endings parse all blocks & moves (got ${rCr.slots.map(s => s.n).join(',') || 'NONE'})`);
  }

  // --- 5. My Box round trips (ownKey, boxLink / decodeBox / applyBox, undo) ---
  {
    const wasBox = S.box.slice();
    check(ownKey(byName.get('Floette-Mega')) === 'Floette-Eternal' && ownKey(byName.get('Meowstic-F-Mega')) === 'Meowstic-F',
      `5a ownKey maps Floette-Mega -> Floette-Eternal (${ownKey(byName.get('Floette-Mega'))}) and Meowstic-F-Mega -> Meowstic-F (${ownKey(byName.get('Meowstic-F-Mega'))})`);
    const boxMons = ['Farfetch’d', 'Mr. Rime', 'Raichu-Alola', 'Arcanine-Hisui', 'Slowking-Galar', 'Tauros-Paldea-Aqua', 'Floette-Eternal', 'Meowstic-F', 'Indeedee-F', 'Basculegion-F'];
    S.box = boxMons.slice();
    const bLink = boxLink();
    const bDec = decodeBox(bLink);
    check(bDec && JSON.stringify(bDec.names) === JSON.stringify(boxMons) && bDec.skipped === 0,
      `5b boxLink -> decodeBox preserves all 10 awkward/form box Pokémon in exact order`);
    // Box link containing Mega names + out-of-regulation name maps Megas to their ownKey base forms and counts only unknown as skipped
    const mixedCode = tlB64(JSON.stringify({v: 1, b: ['Floette-Mega', 'Meowstic-F-Mega', 'Raichu-Mega-Y', "Farfetch'd", 'Zacian-Crowned']}));
    const bMixed = decodeBox('#box=' + mixedCode);
    check(bMixed && JSON.stringify(bMixed.names) === JSON.stringify(['Floette-Eternal', 'Meowstic-F', 'Raichu', 'Farfetch’d']) && bMixed.skipped === 1,
      `5c decodeBox maps Floette-Mega -> Floette-Eternal, Meowstic-F-Mega -> Meowstic-F, straight-quote Farfetch'd -> Farfetch’d, and skipped=1 (got ${JSON.stringify(bMixed)})`);
    S.box = ['Pikachu'];
    applyBox(bDec, 'replace');
    check(JSON.stringify(S.box) === JSON.stringify(boxMons), '5d applyBox("replace") sets exact box list');
    boxRestore();
    check(JSON.stringify(S.box) === JSON.stringify(['Pikachu']), '5d boxRestore undoes applyBox');
    applyBox(bDec, 'add');
    check(JSON.stringify(S.box) === JSON.stringify(['Pikachu', ...boxMons]), '5d applyBox("add") appends only new Pokémon in order');
    S.box = wasBox;
  }

  // --- 6. Seed state in localStorage for reload survival check ---
  S.teams = [];
  S.loadedId = null;
  S.slots = normSlots(richSlots);
  const sv = saveTeamAs('Reload Survival Six', false);
  S.box = ['Farfetch’d', 'Mr. Rime', 'Raichu-Alola', 'Arcanine-Hisui', 'Slowking-Galar', 'Tauros-Paldea-Aqua', 'Floette-Eternal', 'Meowstic-F', 'Indeedee-F', 'Basculegion-F'];
  persist();

  return {res, wantSnap, savedId: sv.id, wantBox: S.box.slice()};
}

const first = await page.evaluate(fn => window.__ev('(' + fn + ')()'), inPageChecks.toString());
for (const [cond, msg] of first.res) ok(cond, msg);

// Reload the browser tab and verify both the active 6-Pokémon team, Saved Teams entry, and My Box survived in cc2.state
await page.reload();
await page.waitForFunction(() => typeof window.__ev === 'function', null, {timeout: 15000});
await page.waitForTimeout(1500);

const afterReload = await page.evaluate(({savedId}) => window.__ev(`(() => {
  const snapTeam = () => members().map(m => {
    const sp = memberSpread(m);
    return {
      n: m.p.n,
      mega: !!m.p.m,
      ab: m.ability,
      it: m.p.m ? m.item : (m.heldItem || ''),
      mv: slotMoves(S.slots[m.i], m.p).names.filter(Boolean),
      nat: sp.nat || '',
      pts: sp.sp ? [sp.sp.hp, sp.sp.atk, sp.sp.def, sp.sp.spa, sp.sp.spd, sp.sp.spe] : null
    };
  });
  const curSnap = JSON.stringify(snapTeam());
  clearTeam();
  openSaved(${JSON.stringify(savedId)});
  const savedSnap = JSON.stringify(snapTeam());
  return {curSnap, savedSnap, loadedName: (S.teams.find(t => t.id === ${JSON.stringify(savedId)}) || {}).name, box: S.box};
})()`), {savedId: first.savedId});

ok(afterReload.curSnap === first.wantSnap, '6a browser reload (cc2.state) preserves active 6-Pokémon team exactly (species, item, ability, nature, moves, stat points, Mega)');
ok(afterReload.savedSnap === first.wantSnap && afterReload.loadedName === 'Reload Survival Six', '6b browser reload preserves Saved Teams slot sets and team name via openSaved');
ok(JSON.stringify(afterReload.box) === JSON.stringify(first.wantBox), '6c browser reload preserves My Box species, regional/gender forms, and exact order');

// --- 7. End-to-end V2 UI controls round trips (Export/Import sheets, #team= URL banner, #box= URL link bar) ---
const codes = await page.evaluate(() => window.__ev('({tCode: teamCode(), bCode: boxCode()})'));

// 7a. Export sheet textarea -> Clear Team -> Import sheet textarea -> Replace My Team button
await page.evaluate(() => window.__ev('V2.openExport()'));
await page.waitForSelector('[data-expout]', {timeout: 5000});
const expText = await page.$eval('[data-expout]', el => el.value);
await page.evaluate(() => window.__ev('V2.closeSheet(true); clearTeam(); render()'));
await page.evaluate(() => window.__ev('V2.openImport()'));
await page.waitForSelector('[data-impin]', {timeout: 5000});
await page.fill('[data-impin]', expText);
await page.click('[data-impgo]');
await page.waitForTimeout(400);
const uiPasteSnap = await page.evaluate(() => window.__ev(`JSON.stringify(members().map(m => { const sp = memberSpread(m); return {n: m.p.n, mega: !!m.p.m, ab: m.ability, it: m.p.m ? m.item : (m.heldItem || ''), mv: slotMoves(S.slots[m.i], m.p).names.filter(Boolean), nat: sp.nat || '', pts: sp.sp ? [sp.sp.hp, sp.sp.atk, sp.sp.def, sp.sp.spa, sp.sp.spd, sp.sp.spe] : null}; }))`));
ok(uiPasteSnap === first.wantSnap, '7a V2 UI Export sheet -> Clear Team -> Import sheet ("Replace My Team") preserves exact 6-Pokémon team');

// 7b. #team=<code> URL hash -> Shared team sheet -> click "Load Team" ([data-shdload])
await page.evaluate(() => window.__ev('clearTeam(); render()'));
await page.evaluate(c => { location.hash = '#team=' + c; }, codes.tCode);
await page.waitForSelector('[data-shdload]', {timeout: 5000});
await page.click('[data-shdload]');
await page.waitForTimeout(400);
const uiLinkSnap = await page.evaluate(() => window.__ev(`JSON.stringify(members().map(m => { const sp = memberSpread(m); return {n: m.p.n, mega: !!m.p.m, ab: m.ability, it: m.p.m ? m.item : (m.heldItem || ''), mv: slotMoves(S.slots[m.i], m.p).names.filter(Boolean), nat: sp.nat || '', pts: sp.sp ? [sp.sp.hp, sp.sp.atk, sp.sp.def, sp.sp.spa, sp.sp.spd, sp.sp.spe] : null}; }))`));
ok(uiLinkSnap === first.wantSnap, '7b V2 UI #team=<code> hash -> Shared Team dialog -> "Load Team" preserves exact 6-Pokémon team');

// 7c. #box=<code> URL hash -> My Box link bar -> click "Replace My Box" ([data-bxlink="replace"])
await page.evaluate(() => window.__ev('S.box = ["Pikachu"]; render()'));
await page.evaluate(c => { location.hash = '#box=' + c; }, codes.bCode);
await page.waitForSelector('[data-bxlink="replace"]', {timeout: 5000});
await page.click('[data-bxlink="replace"]');
await page.waitForTimeout(400);
const uiBoxAfter = await page.evaluate(() => window.__ev('S.box.slice()'));
ok(JSON.stringify(uiBoxAfter) === JSON.stringify(first.wantBox), '7c V2 UI #box=<code> hash -> My Box link bar -> "Replace My Box" preserves exact box list');

ok(pageErrs.length === 0, `7d zero page errors across all round trips (${pageErrs.join(' | ') || 'none'})`);

await browser.close();
srv.close();

console.log(`team-roundtrip-test: ${passed} passed, ${fails.length} failed`);
process.exit(fails.length ? 1 : 0);
