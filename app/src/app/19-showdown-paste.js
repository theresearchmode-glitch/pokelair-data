// ---------- Showdown paste import / export ----------
// Showdown writes a Mega as its base species holding the Mega Stone, with the base form's ability.
// Every Mega's stone, matched from the official item list (the names are irregular, so never guessed).
const MEGA_STONE = {"Venusaur-Mega":"Venusaurite","Charizard-Mega-X":"Charizardite X","Charizard-Mega-Y":"Charizardite Y","Blastoise-Mega":"Blastoisinite","Beedrill-Mega":"Beedrillite","Pidgeot-Mega":"Pidgeotite","Raichu-Mega-X":"Raichunite X","Raichu-Mega-Y":"Raichunite Y","Clefable-Mega":"Clefablite","Alakazam-Mega":"Alakazite","Victreebel-Mega":"Victreebelite","Slowbro-Mega":"Slowbronite","Gengar-Mega":"Gengarite","Steelix-Mega":"Steelixite","Kangaskhan-Mega":"Kangaskhanite","Starmie-Mega":"Starminite","Scizor-Mega":"Scizorite","Pinsir-Mega":"Pinsirite","Gyarados-Mega":"Gyaradosite","Aerodactyl-Mega":"Aerodactylite","Dragonite-Mega":"Dragoninite","Meganium-Mega":"Meganiumite","Feraligatr-Mega":"Feraligite","Ampharos-Mega":"Ampharosite","Heracross-Mega":"Heracronite","Skarmory-Mega":"Skarmorite","Houndoom-Mega":"Houndoominite","Tyranitar-Mega":"Tyranitarite","Sceptile-Mega":"Sceptilite","Blaziken-Mega":"Blazikenite","Swampert-Mega":"Swampertite","Gardevoir-Mega":"Gardevoirite","Gallade-Mega":"Galladite","Sableye-Mega":"Sablenite","Mawile-Mega":"Mawilite","Aggron-Mega":"Aggronite","Medicham-Mega":"Medichamite","Manectric-Mega":"Manectite","Sharpedo-Mega":"Sharpedonite","Camerupt-Mega":"Cameruptite","Altaria-Mega":"Altarianite","Banette-Mega":"Banettite","Chimecho-Mega":"Chimechite","Absol-Mega":"Absolite","Absol-Mega-Z":"Absolite Z","Glalie-Mega":"Glalitite","Froslass-Mega":"Froslassite","Salamence-Mega":"Salamencite","Metagross-Mega":"Metagrossite","Latias-Mega":"Latiasite","Latios-Mega":"Latiosite","Staraptor-Mega":"Staraptite","Lopunny-Mega":"Lopunnite","Garchomp-Mega":"Garchompite","Garchomp-Mega-Z":"Garchompite Z","Lucario-Mega":"Lucarionite","Lucario-Mega-Z":"Lucarionite Z","Abomasnow-Mega":"Abomasite","Emboar-Mega":"Emboarite","Excadrill-Mega":"Excadrite","Audino-Mega":"Audinite","Scolipede-Mega":"Scolipite","Scrafty-Mega":"Scraftinite","Eelektross-Mega":"Eelektrossite","Chandelure-Mega":"Chandelurite","Golurk-Mega":"Golurkite","Chesnaught-Mega":"Chesnaughtite","Delphox-Mega":"Delphoxite","Greninja-Mega":"Greninjite","Pyroar-Mega":"Pyroarite","Floette-Mega":"Floettite","Meowstic-M-Mega":"Meowsticite","Meowstic-F-Mega":"Meowsticite","Malamar-Mega":"Malamarite","Barbaracle-Mega":"Barbaracite","Dragalge-Mega":"Dragalgite","Hawlucha-Mega":"Hawluchanite","Crabominable-Mega":"Crabominite","Golisopod-Mega":"Golisopite","Drampa-Mega":"Drampanite","Falinks-Mega":"Falinksite","Scovillain-Mega":"Scovillainite","Baxcalibur-Mega":"Baxcalibrite","Glimmora-Mega":"Glimmoranite","Heatran-Mega":"Heatranite","Tatsugiri-Curly-Mega":"Tatsugirinite","Tatsugiri-Droopy-Mega":"Tatsugirinite","Tatsugiri-Stretchy-Mega":"Tatsugirinite"};
function stoneFor(p) {
  const base = byName.get(p.b) || p;
  const fits = it => STONE_RE.test(it) && megaFormFor(base, {it: [[it, 100]]}).n === p.n;
  for (const doc of [META.doubles_ingame, META.doubles, META.singles, META.doubles_tour]) {
    if (!doc || !doc.top) continue;
    const t = doc.top.find(x => x.n === p.n || x.n === p.b);
    if (t && t.it) { const hit = t.it.find(([it]) => fits(it)); if (hit) return hit[0]; }
  }
  // the official in-game data lists the stones under the base form
  if (typeof SETS === 'object') for (const f of ['D', 'S']) { const r = SETS[f][gameKey(p)]; if (!r) continue;
    for (let i = 0; i < r[1].length; i += 2) { const it = SETS.IT[r[1][i]]; if (it && fits(it)) return it; } }
  if (MEGA_STONE[p.n]) return MEGA_STONE[p.n];   // the game's own stone names (Dragoninite, Heracronite, Sablenite...)
  /* Dec 1 (Reg M-D day one): a stone we have no real name for is unknown (''), never made up (base + 'ite' showed "Holds Tatsugiriite");
     pages then say "its Mega Stone" and Copy for Showdown leaves the item line out */
  return '';
}
function exportPaste() {
  return members().map(m => {
    const p = m.p, species = typeof sdSpecies === 'function' ? sdSpecies(p) : p.n === 'Meowstic-F-Mega' ? 'Meowstic-F' : p.m ? ((byName.get(p.b) || p).n) : p.n;
    const base = byName.get(species) || byName.get(p.b) || p, ti = topItems(p), item = m.item || (ti ? ti.it[0][0] : '');
    const ability = p.m ? (metaAbility(base) || bestAbility(base)) : m.ability;
    const mv = slotMoves(S.slots[m.i], p).names.filter(Boolean);
    // stat points: the most common real spread from the Showdown ladder (Champions stores them as EVs, 0-32 each)
    const cs = m.spread || (typeof commonSpread === 'function' ? commonSpread(p) : null), nat = cs && cs.nat ? cs.nat : (setFor(p).na[0] || [])[0];
    let ev = cs ? [['HP', cs.hp], ['Atk', cs.atk], ['Def', cs.def], ['SpA', cs.spa], ['SpD', cs.spd], ['Spe', cs.spe]].filter(x => x[1] > 0).map(([k, v]) => `${v} ${k}`).join(' / ') : '';
    // your own all-zero spread is written out, so re-importing it doesn't fall back to the assumed common spread
    if (!ev && cs && cs.mine && !cs.assumed) ev = '0 HP';
    return `${species}${item ? ' @ ' + item : ''}\nAbility: ${ability}\nLevel: 50${ev ? '\nEVs: ' + ev : ''}${nat ? '\n' + nat + ' Nature' : ''}\n${mv.map(x => '- ' + x).join('\n')}`.trim();
  }).join('\n\n');
}
// Nature and stat points from a paste: 'EVs: 2 HP / 32 Atk / 32 Spe' (Champions stat points, 0-32 each) and 'Jolly Nature'.
// Classic EVs (any value over 32) are converted at 8 EVs per stat point. Returns {nat, v: [hp, atk, def, spa, spd, spe]} or null.
const okNat0 = nat => { if (!nat || typeof NATURES === 'undefined') return null; const s = String(nat).trim(), c = s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : ''; return NATURES.includes(c) ? c : ['Docile', 'Serious', 'Bashful', 'Quirky'].includes(c) && NATURES.includes('Hardy') ? 'Hardy' : null; }; /* 'jolly Nature' works too (Kip job 5) */
function pasteSpread(lines) { const ev = (lines.find(l => /^EVs:/i.test(l)) || '').replace(/^EVs:\s*/i, ''), natL = lines.find(l => /^\w+\s+Nature\s*$/i.test(l));
  const nat = natL ? natL.replace(/\s+Nature\s*$/i, '').trim() : null, K = {hp: 0, atk: 1, def: 2, spa: 3, spd: 4, spe: 5}, v = [0, 0, 0, 0, 0, 0]; let any = false;
  for (const part of ev.split('/')) { const m = part.trim().match(/^(\d+)\s+(HP|Atk|Def|SpA|SpD|Spe)$/i); if (!m) continue; v[K[m[2].toLowerCase()]] = +m[1]; any = true; }
  // classic EVs (0-252) → stat points: 252 → 32, 4 → 1 (round to nearest), never over the total (Oct 30 audit: 252 became 31)
  /* code review A2-M3: one stat over 32 used to make the whole line read as classic EVs ("EVs: 33 HP" -> 4 HP points); classic EVs only
     when the total is also over what stat points allow; otherwise the line is stat points with a value too big, and it is skipped */
  const capSP = typeof SP_TOTAL === 'number' ? SP_TOTAL : 66; if (v.some(x => x > 32) && v.reduce((a, b) => a + b, 0) <= capSP) return {nat: okNat0(nat), v, ev: true, over32: true};
  if (v.some(x => x > 32)) { for (let i = 0; i < 6; i++) v[i] = Math.min(32, Math.floor((v[i] + 4) / 8));
    const cap = typeof SP_TOTAL === 'number' ? SP_TOTAL : 66; let over = v.reduce((a, b) => a + b, 0) - cap;
    while (over > 0) { let k = -1; for (let i = 0; i < 6; i++) if (v[i] > 0 && v[i] < 32 && (k < 0 || v[i] < v[k])) k = i; if (k < 0) k = v.indexOf(Math.max(...v)); v[k]--; over--; } }
  /* the four other neutral natures (Docile, Serious, Bashful, Quirky) read as Hardy: the same stats, and the calc's list has Hardy (Nov) */
  const okNat = okNat0(nat);
  // ev: false when the paste has no readable EVs line (none at all, as on tournament team sheets, or one with nothing
  // parseable in it): the stat points are then assumed, not 0. "EVs: 0 HP" is a readable line, so it means 0.
  return any || okNat ? {nat: okNat, v, ev: any} : null; }
// An item from a paste is kept only if Champions has it: any item players run (usage data) or one the calc knows.
// Choice Band, Choice Specs and Assault Vest weren't in Champions before Reg M-D; Dec 2: they are refused only while the
// regulation's item list (items-list.js) leaves them out (M-D adds them). With no usage data loaded yet, anything is kept.
function pasteItemOK(it) { const legal = typeof REGMC_ITEMS === 'object' ? REGMC_ITEMS : [], NOT = ['Choice Band', 'Choice Specs', 'Assault Vest'].filter(n => !legal.includes(n)); if (NOT.includes(it)) return false;
  // Covert Cloak, Safety Goggles and Clear Amulet are not in Champions (Showdown's Champions data marks them "Past")
  const extra = ['White Herb', 'Mental Herb', 'Lum Berry'];
  // before usage data arrives (a team link opened on load), the Reg M-C item list decides (stress test, Oct 28: anything was kept)
  let pool = []; try { pool = itemPool(); } catch (e) {} if (!pool.length) return legal.includes(it) || extra.includes(it);
  const known = new Set([...pool, ...legal, ...(typeof CALC_ITEMS !== 'undefined' ? CALC_ITEMS : []), ...extra]);
  return known.has(it); }
const pnorm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/* pre-launch check 6a (Nov 17): a typo ("Garchmp") was reported as "not on the M-C roster"; the closest roster name is offered instead,
   when it is close enough (edit distance at most 2, or 3 for long names) and only one name is that close */
function pasteSuggest(name) { const k = pnorm(name); if (k.length < 4) return null; const lim = k.length >= 9 ? 3 : 2; let best = null, bd = 99, tie = false;
  const ed = (a, b) => { if (Math.abs(a.length - b.length) > lim) return 99; let prev = Array.from({length: b.length + 1}, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const cur = [i]; for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[b.length]; };
  const seen = new Set(); for (const p of ROSTER) { if (p.m) continue; const d = p.d; if (seen.has(d)) continue; seen.add(d); const x = ed(k, pnorm(d));
    if (x < bd) { bd = x; best = d; tie = false; } else if (x === bd && d !== best) tie = true; }
  return bd <= lim && !tie ? best : null; }
/* pre-launch check 6b: a block that reads like a sentence (no "@", no Ability or move lines, and a first line of 5+ words or over 30
   characters) is not a Pokémon at all */
const pasteProse = lines => lines.length && !lines.some(l => /^(-|Ability:|EVs:|IVs:|Level:|Tera Type:)/i.test(l) || / @ /.test(l)) && (lines[0].split(/\s+/).length >= 5 || lines[0].length > 30);
function speciesFromPaste(name) {
  let s = String(name || '').replace(/\s+/g, ' ').trim();
  const bm = s.match(/^(.*?)\s*\[(.*)\]$/);
  if (bm) {
    const b0 = bm[1].trim(), f0 = bm[2].toLowerCase();
    if (/female/.test(f0)) s = b0 + '-F';
    else if (/alolan/.test(f0)) s = b0 + '-Alola'; else if (/galarian/.test(f0)) s = b0 + '-Galar'; else if (/hisuian/.test(f0)) s = b0 + '-Hisui';
    else if (/paldean/.test(f0)) s = 'Tauros-Paldea' + (/aqua/.test(f0) ? '-Aqua' : /blaze/.test(f0) ? '-Blaze' : '-Combat');
    else if (/(wash|heat|frost|fan|mow)\s+rotom/.test(f0)) s = 'Rotom-' + f0.match(/(wash|heat|frost|fan|mow)/)[1];
    else if (/dusk/.test(f0)) s = b0 + '-Dusk'; else if (/midnight/.test(f0)) s = b0 + '-Midnight'; else if (/low\s*key/.test(f0)) s = b0 + '-Low-Key';
    else if (/eternal/.test(f0)) s = b0 + '-Eternal'; else if (/rapid[\s-]*strike/.test(f0)) s = b0 + '-Rapid-Strike'; else if (/single[\s-]*strike/.test(f0)) s = b0;
  }
  const k = pnorm(s); if (!k) return null;
  for (const p of ROSTER) if (pnorm(p.n) === k) return p;
  const alias = {meowsticf: 'Meowstic-F', meowsticm: 'Meowstic', meowsticmale: 'Meowstic', meowsticfemale: 'Meowstic-F', megameowstic: 'Meowstic-M-Mega', indeedeefemale: 'Indeedee-F', indeedeem: 'Indeedee', indeedeemale: 'Indeedee', basculegionfemale: 'Basculegion-F', basculegionm: 'Basculegion', basculegionmale: 'Basculegion', floette: 'Floette-Eternal', floetteeternalflower: 'Floette-Eternal', eternalflowerfloette: 'Floette-Eternal', aegislashshield: 'Aegislash', aegislashblade: 'Aegislash', palafinzero: 'Palafin', palafinhero: 'Palafin', urshifusinglestrike: 'Urshifu', urshifusinglestrikestyle: 'Urshifu', urshifurapidstrikestyle: 'Urshifu-Rapid-Strike', taurospaldeacombatbreed: 'Tauros-Paldea-Combat', paldeantauroscombatbreed: 'Tauros-Paldea-Combat', taurospaldeablazebreed: 'Tauros-Paldea-Blaze', paldeantaurosblazebreed: 'Tauros-Paldea-Blaze', taurospaldeaaquabreed: 'Tauros-Paldea-Aqua', paldeantaurosaquabreed: 'Tauros-Paldea-Aqua', toxtricityamped: 'Toxtricity', ampedtoxtricity: 'Toxtricity', lowkeytoxtricity: 'Toxtricity-Low-Key', lycanrocmidday: 'Lycanroc', middaylycanroc: 'Lycanroc', dusklycanroc: 'Lycanroc-Dusk', midnightlycanroc: 'Lycanroc-Midnight', gourgeistaverage: 'Gourgeist'};
  if (alias[k]) return byName.get(alias[k]) || null;
  for (const p of ROSTER) if (pnorm(p.d) === k) return p;
  return null;
}
// Returns {slots, notes}. Unknown Pokémon and moves are skipped and reported, never guessed.
// Moves from the paste become that Pokémon's moves for the current format.
function parsePaste(text) {
  const notes = [], slots = [], assumed = [];
  const raw = String(text || '').replace(/\r\n?/g, '\n').replace(/^\s*===\s*\[[^\n]*===\s*$/gm, '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  const isCont = b => { const l = b.split('\n')[0].replace(/\s+/g, ' ').trim(); return /^-\s*\S/.test(l) || /^(?:Ability|EVs|IVs|Level|Shiny|Happiness|Tera Type|Gigantamax|Dynamax Level|Pokeball)\s*:/i.test(l) || (/^[A-Za-z]+\s+Nature$/i.test(l) && !!okNat0(l.split(/\s+/)[0])); };
  const all = []; for (const b of raw) { if (all.length && isCont(b)) all[all.length - 1] += '\n' + b; else all.push(b); }
  const pickHead = rawHead => {
    let h = rawHead.replace(/\s+/g, ' ').trim();
    const gm = h.match(/\s*(?:\(\s*([MF])\s*\)|([♀♂]))\s*$/i), female = !!(gm && (gm[1] ? gm[1].toUpperCase() === 'F' : gm[2] === '♀'));
    if (gm) h = h.slice(0, gm.index).trim();
    const paren = h.match(/\(([^()]+)\)\s*$/), pIn = paren ? speciesFromPaste(paren[1]) : null, pWhole = speciesFromPaste(h);
    const speciesName = pIn ? paren[1].trim() : pWhole ? h : paren ? paren[1].trim() : h;
    let p = pIn || pWhole;
    if (p && female && !p.m && byName.get(p.n + '-F')) p = byName.get(p.n + '-F');
    if (p && female && p.n === 'Meowstic-M-Mega' && byName.get('Meowstic-F-Mega')) p = byName.get('Meowstic-F-Mega');
    return {speciesName, p, female};
  };
  // more than six in the paste (Sim, Nov 12: say so): the names of the ones left out, read from each extra block's first line
  const nameOf = b => { const h = b.split('\n')[0].replace(/\s+/g, ' ').split(' @ ')[0].trim(); return pickHead(h).speciesName; };
  /* stress test (Nov 16): blocks are read until six different Pokémon are in (a repeat no longer uses up one of the six), then the rest are "over" */
  const over = [];
  for (const b of all) { if (slots.length >= 6) { const n = nameOf(b); if (n) over.push(n); continue; }
    const lines = b.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean); if (!lines.length) continue;
    let head = lines[0], item = '';
    const at = head.lastIndexOf(' @ '); if (at >= 0) { item = head.slice(at + 3).trim(); head = head.slice(0, at).trim(); if (typeof canonItem === 'function') item = canonItem(item); }
    const hd = pickHead(head), speciesName = hd.speciesName, female = hd.female; let p = hd.p;
    if (!p) { if (pasteProse(lines)) { notes.push(`Skipped "${lines[0].slice(0, 30)}${lines[0].length > 30 ? '…' : ''}": not a team`); continue; }
      const sug = pasteSuggest(speciesName); notes.push(sug ? `Skipped "${speciesName}": did you mean ${sug}?` : `Skipped "${speciesName}": not on the ${regId()} roster`); continue; }
    /* code review A2-M2: "Charizard-Mega-Y @ Charizardite X" kept Mega Y without a word; the form named wins, and the paste is told */
    if (item && p.m && STONE_RE.test(item) && byName.get(p.b)) { const mf = megaFormFor(byName.get(p.b), {it: [[item, 100]]}); if (mf && mf.m && mf.n !== p.n) notes.push(`${p.d}: kept as named (${item} is for ${mf.d})`); }
    if (item && !p.m && STONE_RE.test(item)) { const mf = megaFormFor(p, {it: [[item, 100]]}); if (mf !== p) p = mf;
      // Meowstic has a Mega for each gender: Showdown writes the female as "Meowstic-F" (stress test, Oct 28)
      if (p.n === 'Meowstic-M-Mega' && (female || pnorm(speciesName) === 'meowsticf' || pnorm(speciesName) === 'meowsticfemale') && byName.get('Meowstic-F-Mega')) p = byName.get('Meowstic-F-Mega'); }
    const abl = (lines.find(l => /^Ability:/i.test(l)) || '').replace(/^Ability:\s*/i, '').trim();
    // a Mega's ability is fixed by its form (Showdown pastes write the base form's), so it is filled in on import
    const ability = p.m ? (p.a[0] || null) : (p.a.find(x => x.toLowerCase() === abl.toLowerCase() || (pnorm(abl) && pnorm(x) === pnorm(abl))) || null); /* 'Ability: intimidate' works too (Kip job 5) */
    if (abl && !p.m && !ability) notes.push(`${p.d}: skipped ability "${abl}"`); /* stress test (Nov 16): a wrong Ability was dropped without a word; listed like a bad item or move */
    const learn = new Set((LEARN[p.n] || []).map(k => MV[k].name)), mv = [];
    for (const l of lines.filter(l => l.startsWith('-'))) { const name = l.replace(/^-\s*/, '').replace(/\s*\[.*\]$/, '').trim();
      const m = [...mvByName.values()].find(x => pnorm(x.name) === pnorm(name));
      if (m && learn.has(m.name) && mv.includes(m.name)) notes.push(`${p.d}: a second "${m.name}" left out`); /* code review A2-M1 */
      else if (m && learn.has(m.name) && mv.length >= 4) notes.push(`${p.d}: only 4 moves fit, "${m.name}" left out`); /* NP-01: a fifth legal move was dropped without a word */
      else if (m && learn.has(m.name)) mv.push(m.name); else notes.push(`${p.d}: skipped move "${name}"`); }
    if (slots.some(s => byName.get(s.n).b === p.b)) { notes.push(`Skipped a second ${p.b} (one per species)`); continue; }
    const slot = {n: p.n, a: ability, lock: false};
    if (mv.length) { const c = mv.slice(0, 4); while (c.length < 4) c.push(''); slot.mv = {doubles: c}; }
    // the held item you registered (a Mega's stone is implied by the form), your nature and stat points
    if (item && !p.m && !STONE_RE.test(item) && item.length <= 40) { if (pasteItemOK(item)) slot.it = {doubles: item}; else notes.push(`${p.d}: skipped item "${item}" (not in Champions)`); }
    const sp = pasteSpread(lines), spSum = sp ? sp.v.reduce((a, x) => a + x, 0) : 0;
    // a nature with no EVs line (team sheets list none): your nature with the most common stat points, marked as assumed (stress test, Oct 28)
    if (sp && !sp.ev) { slot.sp = {doubles: {nat: sp.nat, assumed: true}}; assumed.push(p.d); }
    else if (sp && sp.over32) notes.push(`${p.d}: skipped stat points (one stat over 32)`);
    else if (sp && spSum > SP_TOTAL) notes.push(`${p.d}: skipped stat points (${spSum} in total; Champions allows ${SP_TOTAL})`); else if (sp) slot.sp = {doubles: {nat: sp.nat, v: sp.v}};
    slots.push(slot);
  }
  if (assumed.length) notes.push(`No stat points in the paste for ${assumed.join(', ')}: using the most common spread with your nature`);
  return {slots, notes, over};
}
// Import (paste), the data step shared by today's page and the new build (R4, Nov 11): {shared} for a NastyPlot team link (not loaded
// yet), {error} when nothing could be read, or {msg} once the team was replaced (Undo kept).
function importPaste(raw) { const sh = typeof decodeTeam === 'function' ? decodeTeam(raw) : null; if (sh) return {shared: sh};
  const r = parsePaste(raw);
  if (!r.slots.length) return {error: r.notes.length && r.notes.every(n => /: not a team$/.test(n)) ? "This doesn't look like a team. Paste the team text from Showdown or a team sheet, one Pokémon per block." /* 6b */
    : r.notes.length ? (r.notes.join('. ') + '.').replace(/\?\./g, '?') : 'No Pokémon found. Paste the team text, one Pokémon per block.'};
  keepUndo(); S.slots = normSlots(r.slots); S.loadedId = null; ui.paste = null;
  const sk = r.notes.map(n => { const x = n.match(/^(.+?): skipped (item|move|ability) "(.+?)"/); return x ? `${x[3]} (${x[1]})` : null; }).filter(Boolean);
  const skm = r.notes.map(n => { const x = n.match(/^Skipped "(.+?)": not on the [A-Z]-[A-Z] roster/); return x ? x[1] : null; }).filter(Boolean);
  const typo = r.notes.map(n => { const x = n.match(/^Skipped "(.+?)": did you mean (.+?)\?$/); return x ? `${x[1]} (did you mean ${x[2]}?)` : null; }).filter(Boolean); /* 6a */
  /* 6c (Nov 17): Item Clause: the same held item on two or more Pokémon is said at import (Team Checks also catches it later) */
  const itc = {}; r.slots.forEach(sl => { const it = sl.it && sl.it.doubles; if (it) (itc[it] = itc[it] || []).push(byName.get(sl.n).d); });
  const clash = Object.entries(itc).filter(([, a]) => a.length > 1);
  /* stress test (Nov 16): a repeated Pokémon was dropped without a word (6 Incineroar: "Imported 1 Pokémon"), and a repeat past the sixth
     block was blamed on "Only 6 fit"; repeats are now named as repeats, and "Only 6 fit" lists only the different Pokémon left out */
  const got = new Set(r.slots.map(s => byName.get(s.n).b)), sp = n => { const p = speciesFromPaste(n); return p ? p.b : null; };
  const dup = r.notes.map(n => { const x = n.match(/^Skipped a second (.+?) \(one per species\)/); return x ? ((byName.get(x[1]) || {}).d || x[1]) : null; }).filter(Boolean).concat((r.over || []).filter(n => got.has(sp(n))).map(n => (byName.get(sp(n)) || {}).d || n));
  const over = (r.over || []).filter(n => !got.has(sp(n))), dupN = [...new Set(dup)];
  const misc = r.notes.filter(n => /: a second "|: only 4 moves fit, "|: kept as named \(|: skipped stat points \(one stat over 32\)/.test(n)), megas = r.slots.filter(s => (byName.get(s.n) || {}).m).length;
  return {msg: `Imported ${r.slots.length} Pokémon` + (typo.length ? `. Not found: ${typo.slice(0, 3).join(', ')}${typo.length > 3 ? ` and ${typo.length - 3} more` : ''}` : '') + (clash.length ? `. Item Clause: ${clash.map(([it, a]) => `${a.length} hold ${it} (${a.join(', ')})`).join('; ')}; only one of each item per team` : '') + (skm.length ? `. Not in ${regName()}, left out: ${skm.slice(0, 3).join(', ')}${skm.length > 3 ? ` and ${skm.length - 3} more` : ''}` : '')
    + (sk.length ? `. Not in Champions, skipped: ${sk.slice(0, 3).join(', ')}${sk.length > 3 ? ` and ${sk.length - 3} more` : ''}` : '')
    + (dup.length ? `. One of each Pokémon per team: left out ${dup.length} more ${dupN.slice(0, 3).join(', ')}${dupN.length > 3 ? ` and ${dupN.length - 3} others` : ''}` : '')
    + (over.length ? `. Only 6 fit: left out ${over.slice(0, 3).join(', ')}${over.length > 3 ? ` and ${over.length - 3} more` : ''}` : '')
    /* code review A2-M1..M4: a repeated move, a stone for another form, a stat over 32, more than one Mega: said, never silent */
    + (misc.length ? `. ${misc.slice(0, 3).join('; ')}${misc.length > 3 ? ` and ${misc.length - 3} more` : ''}` : '')
    + (megas > 1 ? `. ${megas} Megas: you can only Mega one per game` : '')}; }
function renderPastePanel() {
  const el = $('pastePanel'); if (!ui.paste) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  if (ui.paste === 'export') {
    el.innerHTML = `<div class="plan"><div class="ph"><span class="pt">Export to Showdown</span><button class="x" type="button" data-pastex="1" aria-label="Close">×</button></div>
      <textarea class="field paste" id="pasteOut" readonly rows="10">${esc(exportPaste())}</textarea>
      <div class="row"><button class="btn sm primary" type="button" id="pasteCopy">Copy</button><span class="t2">Paste into Showdown's teambuilder with Import from text. Items, natures and stat points are yours where you set them, otherwise the most common ones from real play (never two Pokémon on one item).</span></div></div>`;
  } else {
    el.innerHTML = `<div class="plan"><div class="ph"><span class="pt">Import a team</span><button class="x" type="button" data-pastex="1" aria-label="Close">×</button></div>
      <textarea class="field paste" id="pasteIn" rows="10" placeholder="Paste a NastyPlot team link, or a Showdown team (from Showdown, Pokémon Zone, Pikalytics or Victory Road)."></textarea>
      <div class="row"><button class="btn sm primary" type="button" id="pasteLoad">Replace my team</button><span class="t2">Pokepaste links can't be opened from here; copy the team text instead.</span></div>
      <div id="pasteNotes" class="t2"></div>${typeof regNote === 'function' ? regNote() : ''}</div>`;
  }
}
// any list of slots (a saved team, a built team, six names): exported exactly as if it were your team, then put back
function slotsPaste(slots) { const keep = S.slots, kf = S.format;
  try { S.slots = normSlots(slots); S.format = 'doubles'; return exportPaste(); } finally { S.slots = keep; S.format = kf; } }

// ---------- team sheets as Showdown text (moved unchanged from 56-showdown-copy.js, Nov 12: shared with the new build's Home) ----------
const SD_NOTE_TOUR = "Some details weren't published — filled with the most common set";
const SD_NOTE_BUILT = 'Moves, items and natures are the most common sets from real play';
// one Pokémon block in Showdown's text format
function sdBlock(x) { return [`${x.species}${x.item ? ' @ ' + x.item : ''}`, x.ability ? 'Ability: ' + x.ability : '', 'Level: 50', x.ev ? 'EVs: ' + x.ev : '', x.nature ? x.nature + ' Nature' : '', ...x.moves.filter(Boolean).map(m => '- ' + m)].filter(Boolean).join('\n'); }
// the name Showdown wants: a Mega as its base form (Meowstic-F's Mega as Meowstic-F)
function sdSpecies(p) { if (p.n === 'Meowstic-F-Mega') return 'Meowstic-F'; if (!p.m) return p.n;
  /* a form with its own Mega (Reg M-D: Tatsugiri-Droopy-Mega comes from Tatsugiri-Droopy): that form, so re-importing keeps the form */
  const own = byName.get(p.n.replace(/-Mega(-[XYZ])?$/, '')); if (own && !own.m && own.n !== p.n) return own.n;
  const base = byName.get(p.b); if (base && !base.m) return base.n;
  /* a Mega whose base has another name on the roster (Mega Floette comes from Floette-Eternal): the form that turns into it with its stone */
  const st = stoneFor(p), q = ROSTER.find(x => !x.m && megaFormFor(x, {it: [[st, 100]]}).n === p.n); return q ? q.n : p.n; }
// a team sheet (from meta/events: {n, i, a, nt, mv}) as Showdown text; filled = a missing move or item came from common sets
function sheetPaste(mons) { let filled = false;
  const text = mons.map(m => { const p = byName.get(m.n); if (!p) return ''; const sp = sdSpecies(p), base = byName.get(sp) || byName.get(p.b) || p;
    let item = m.i || '';
    // a Mega's stone is fixed by its form, so it is known even when the sheet left the item blank
    if (!item && p.m) item = stoneFor(p);
    if (!item) { const ti = topItems(p); if (ti && ti.it[0]) { item = ti.it[0][0]; filled = true; } }
    // a Mega's paste carries the base form's ability (some sheets write the Mega's own; Showdown would reject that)
    /* an ability the Pokémon can't have (a typo on the sheet) is treated as missing */
    let ability = m.a && (p.m || p.a.includes(m.a)) ? m.a : '';
    if (p.m && !base.a.includes(ability)) ability = metaAbility(base) || bestAbility(base);
    if (!ability) { ability = metaAbility(p) || bestAbility(p); filled = true; }
    /* a move the Pokémon can't learn in Champions (a typo on the sheet) is treated as missing, so Showdown accepts the team */
    const learn = new Set((LEARN[p.n] || []).map(k => MV[k].name)), moves = (m.mv || []).filter(x => x && (!learn.size || learn.has(x))).slice(0, 4);
    if (moves.length < 4) { for (const x of slotMoves({}, p).names.filter(Boolean)) if (moves.length < 4 && !moves.includes(x)) { moves.push(x); filled = true; } }
    return sdBlock({species: sp, item, ability, nature: String(m.nt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), moves}); }).filter(Boolean).join('\n\n');
  return {text, filled}; }
function sdSheetFor(names, player) { const E = META.events && META.events.events || [], key = names.filter(Boolean).slice().sort().join('|'); let any = null;
  for (const ev of E) for (const t of ev.top || []) if (t.mons.map(m => m.n).sort().join('|') === key) { if (!player || t.player === player) return t; any = any || t; }
  return player ? null : any; }
function sdNames(names, player) { const t = sdSheetFor(names, player); if (t) { const r = sheetPaste(t.mons); return {text: r.text, note: r.filled ? SD_NOTE_TOUR : ''}; }
  return {text: slotsPaste(names.filter(n => byName.get(n)).map(n => ({n, a: null, lock: false}))), note: SD_NOTE_TOUR}; }
