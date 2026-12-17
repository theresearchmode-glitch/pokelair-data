// Reg M-D day one: new names and data must not break the pages (Dec 1, Sim's maintenance rule: "if new names break formatting, design or
// code"). A day-one simulation (apply-dec2-patch + md-roster-step with Mega Heatran and the three Tatsugiri Megas, no M-D set data yet)
// found these; this test adds the same day-one Pokémon to today's page (as md-roster-step / gen-roster.mjs write them, Ability of an
// unannounced Mega = "not announced yet") and checks each:
//   1. names: "Tatsugiri-Stretchy-Mega" reads "Mega Tatsugiri (Stretchy)" (it read "Mega Tatsugiri-Stretchy", which never wraps and ran
//      84-125px past the screen); the page's disp() and app/shared/disp.mjs agree on every name; every other Mega keeps its name
//   2. a Mega Stone we have no real name for is never made up: no "Heatranite"/"Tatsugiriite" guess; the page says "its Mega Stone" and
//      Copy for Showdown leaves the item line out; My Team says "Its Mega Stone", not "No item"
//   3. a Mega with no set data says "Too few complete sets to identify a typical build", not "Typical set: the one players run most" (its fixed stone
//      counted as a set); Megas with real sets (Mega Charizard Y, Mega Gengar) still say "Typical set"
//   4. an Ability not announced yet is plain text, capitalised, never a link or a "tool" in the verdict line
//   5. the Pokémon page h1 fits at 320-414 for EVERY name (Squawkabilly (Yellow), Crabominable, Meowscarada ran 5-58px past): the h1
//      steps down the type scale (V2.pkNameFit); names that fit keep the display size
//   6. (Dec 2) Greninja-Bond reads "Greninja (Battle Bond)" and can't Mega Evolve (no "Has a Mega", Greninjite leaves it as it is)
// Can fail: on origin/main 89615ccf7 (before the fix) checks 1, 2, 3, 4 and 5 each fail (run Dec 1); on 280690345 checks 1b, 1f, 6a, 6b, 6d fail (run Dec 2).
// Exit 1 on any failure.   PAGE=app/dist/v2.html node app/test/v2-mdnames.mjs   (a --v2 --preview-data build)
import {chromium} from 'playwright'; import path from 'node:path'; import {fileURLToPath, pathToFileURL} from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
const {disp: sharedDisp} = await import(pathToFileURL(path.join(ROOT, 'app/shared/disp.mjs')).href);
const b = await chromium.launch(); const fails = [], ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) fails.push(m); };
/* the day-one Pokémon, as experiments/md-roster-step.mjs adds them (stats and types from Showdown's data; Tatsugiri Megas' Ability unannounced) */
const DAY1 = [
  {n: 'Heatran', t: ['Fire', 'Steel'], a: ['Flash Fire', 'Flame Body'], m: 0, b: 'Heatran', st: [91, 90, 106, 130, 106, 77]},
  {n: 'Heatran-Mega', t: ['Fire', 'Steel'], a: ['Water Compaction'], m: 1, b: 'Heatran', st: [91, 120, 106, 175, 141, 67]},
  {n: 'Tatsugiri', t: ['Dragon', 'Water'], a: ['Commander', 'Storm Drain'], m: 0, b: 'Tatsugiri', st: [68, 50, 60, 120, 95, 82]},
  {n: 'Tatsugiri-Stretchy', t: ['Dragon', 'Water'], a: ['Commander', 'Storm Drain'], m: 0, b: 'Tatsugiri', st: [68, 50, 60, 120, 95, 82]},
  {n: 'Tatsugiri-Curly-Mega', t: ['Dragon', 'Water'], a: ['not announced yet'], m: 1, b: 'Tatsugiri', st: [68, 65, 90, 135, 125, 92]},
  {n: 'Tatsugiri-Droopy-Mega', t: ['Dragon', 'Water'], a: ['not announced yet'], m: 1, b: 'Tatsugiri', st: [68, 65, 90, 135, 125, 92]},
  {n: 'Tatsugiri-Stretchy-Mega', t: ['Dragon', 'Water'], a: ['not announced yet'], m: 1, b: 'Tatsugiri', st: [68, 65, 90, 135, 125, 92]}];
const ADD = `(D => { for (const x of D) { if (byName.has(x.n)) continue; const p = {...x, u: 0, s: x.st.reduce((a, c) => a + c, 0), us: 0, sp: x.st[5]}; p.d = disp(p.n);
  p.k = norm(p.d) + ' ' + norm(p.n) + (p.m ? ' mega' : ''); p.tok = [norm(p.d), norm(p.n)]; ROSTER.push(p); byName.set(p.n, p); V2.byName.set(p.n, p); }
  if (typeof ABIL === 'object' && !ABIL['not announced yet']) ABIL['not announced yet'] = 'Not announced yet.'; })(${JSON.stringify(DAY1)})`;
const open = async (W, hash) => { const c = await b.newContext({viewport: {width: W, height: 900}, ...(W < 700 ? {isMobile: true, hasTouch: true} : {})}), p = await c.newPage();
  await p.addInitScript(() => { window.__PL_TEST = 1; }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + PAGE + '#home', {timeout: 90000}); await p.waitForTimeout(2500); await p.evaluate(s => window.__ev(s), ADD);
  if (hash) { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(1500); }
  return {p, c, errs}; };
/* the h1's widest line against the h1's own right edge, and the page's sideways scroll */
const h1 = p => p.evaluate(() => { const h = document.querySelector('.pkf .k-h1'); if (!h) return null; const rg = document.createRange(); rg.selectNodeContents(h);
  const right = Math.max(...[...rg.getClientRects()].map(r => r.right)); return {txt: h.textContent.trim(), over: Math.round(right - h.getBoundingClientRect().right), fs: getComputedStyle(h).fontSize, side: document.documentElement.scrollWidth - innerWidth}; });

// 1. names
{ const {p, c, errs} = await open(390);
  const names = await p.evaluate(() => window.__ev('ROSTER').map(q => [q.n, window.__ev('disp')(q.n)]));
  const differ = names.filter(([n, d]) => sharedDisp(n) !== d);
  ok(!differ.length, `1a the page's disp() and app/shared/disp.mjs agree on all ${names.length} names${differ.length ? ': ' + differ.slice(0, 5).map(x => x.join(' -> ')).join(', ') : ''}`);
  const want = {'Tatsugiri-Stretchy-Mega': 'Mega Tatsugiri (Stretchy)', 'Tatsugiri-Droopy-Mega': 'Mega Tatsugiri (Droopy)', 'Tatsugiri-Curly-Mega': 'Mega Tatsugiri (Curly)', 'Tatsugiri-Stretchy': 'Tatsugiri (Stretchy)',
    'Heatran-Mega': 'Mega Heatran', 'Charizard-Mega-Y': 'Mega Charizard Y', 'Absol-Mega-Z': 'Mega Absol Z', 'Meowstic-M-Mega': 'Mega Meowstic (M)', 'Meowstic-F-Mega': 'Mega Meowstic (F)', 'Floette-Mega': 'Mega Floette', 'Kommo-o': 'Kommo-o', 'Porygon-Z': 'Porygon-Z', 'Latias-Mega': 'Mega Latias', 'Tauros-Paldea-Combat': 'Paldean Tauros (Combat)', 'Squawkabilly-Yellow': 'Squawkabilly (Yellow)', 'Greninja-Bond': 'Greninja (Battle Bond)', 'Greninja-Mega': 'Mega Greninja', 'Lycanroc-Midnight': 'Lycanroc (Midnight)'};
  const got = Object.fromEntries(Object.keys(want).map(n => [n, sharedDisp(n)])), bad = Object.keys(want).filter(n => got[n] !== want[n]);
  ok(!bad.length, `1b names: ${bad.length ? bad.map(n => `${n} -> "${got[n]}" (want "${want[n]}")`).join(', ') : Object.values(want).slice(0, 4).join(', ') + ', and the other Megas unchanged'}`);
  const kn = await p.evaluate(() => ['Tatsugiri-Stretchy-Mega', 'Tatsugiri-Stretchy', 'Greninja-Bond'].map(n => V2.kName(n)));
  ok(kn[2].name === 'Greninja' && kn[2].form === 'Battle Bond', `1f Greninja (Battle Bond) groups under Greninja with the form "Battle Bond" (form "${kn[2].form}", name "${kn[2].name}")`);
  ok(kn[0].name === 'Tatsugiri' && kn[0].form === 'Mega · Stretchy' && kn[1].name === 'Tatsugiri', `1c the A-to-Z groups Mega Tatsugiri (Stretchy) under Tatsugiri (form "${kn[0].form}", name "${kn[0].name}")`);
  ok(!errs.length, `1d no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }

// 2-4. Mega Stone, set line and Ability on the day-one pages
for (const W of [320, 390]) {
  { const {p, c, errs} = await open(W, '#pokemon=heatran-mega'); const x = await p.evaluate(() => ({stone: window.__ev('stoneFor')(window.__ev('byName').get('Heatran-Mega')), basics: (document.querySelector('.pk-basics') || {}).textContent || '', kv: (document.querySelector('.pk-kv') || {}).textContent || '', sub: (document.querySelector('.pk-sub') || {}).textContent || '', paste: window.__ev('slotsPaste')([{n: 'Heatran-Mega', a: null, lock: false}])}));
    // Dec 1, 11 PM ET: the stones' real names are known (Heatranite, Tatsugirinite: Serebii ItemDex, PokéAPI, the 1.3.0 item list)
    ok(x.stone === 'Heatranite' && /Heatranite/.test(x.basics), `2a ${W}: Mega Heatran holds Heatranite (stoneFor "${x.stone}"; "${x.basics.trim().slice(-30)}")`);
    ok(/ @ Heatranite/.test(x.paste.split('\n')[0]), `2b ${W}: Copy for Showdown names the stone ("${x.paste.split('\n')[0]}")`);
    // M-D now has Heatran sets. Keep exercising the stone-only case even on a fresh snapshot.
    const heat = await p.evaluate(() => window.__ev(`(() => {
      const mon = byName.get('Heatran-Mega'), real = defSet, st = real(mon);
      try {
        defSet = p => p === mon ? {mv: [], it: [['Heatranite',100]], src: {it:'mega'}} : real(p);
        const el = document.createElement('div'); el.innerHTML = V2.pkBuild(mon);
        return {moves: st?.mv?.length || 0, sub: el.querySelector('.pk-sub').textContent.trim()};
      } finally { defSet = real; }
    })()`));
    ok(/^Too few complete sets to identify a typical build/.test(heat.sub), `3a ${W}: a fixed stone alone never establishes a set`);
    ok((heat.moves ? /^Typical set: the one players run most/ : /^Too few complete sets to identify a typical build/).test(x.sub.trim()), `3a ${W}: Mega Heatran reflects the current move data ("${x.sub.trim().slice(0, 50)}")`);
    const t = await h1(p); ok(t && t.over <= 1 && t.side <= 0, `5a ${W}: "${t && t.txt}" fits (${t && t.over}px past at ${t && t.fs})`);
    const nw = await p.evaluate(() => !V2.noItemWord ? ['No item (no V2.noItemWord)', 'No item'] : [V2.noItemWord({p: window.__ev('byName').get('Heatran-Mega')}), V2.noItemWord({p: window.__ev('byName').get('Heatran')})]);
    ok(nw[0] === 'Its Mega Stone' && nw[1] === 'No item', `2e ${W}: My Team says "${nw[0]}" for a Mega with no stone name ("${nw[1]}" for others)`);
    ok(!errs.length, `2c ${W}: no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
  { const {p, c, errs} = await open(W, '#pokemon=tatsugiri-stretchy-mega'); const x = await p.evaluate(() => ({stone: window.__ev('stoneFor')(window.__ev('byName').get('Tatsugiri-Stretchy-Mega')), basics: (document.querySelector('.pk-basics') || {}).textContent || '', verdict: (document.querySelector('.pk-verdict') || {}).textContent || '', abil: (document.querySelector('.pk-abil') || {}).textContent || '', link: !!document.querySelector('[data-v2infon="not announced yet"]'), sub: (document.querySelector('.pk-sub') || {}).textContent || ''}));
    const t = await h1(p);
    ok(t && /Mega Tatsugiri \(Stretchy\)/.test(t.txt) && t.over <= 1 && t.side <= 0, `1e ${W}: "${t && t.txt}" fits (${t && t.over}px past at ${t && t.fs}; page ${t && t.side}px sideways)`);
    ok(x.stone === 'Tatsugirinite' && /Tatsugirinite/.test(x.basics) && !/Tatsugiriite/.test(x.basics), `2d ${W}: Mega Tatsugiri (Stretchy) holds Tatsugirinite ("${x.basics.trim().slice(-30)}")`);
    { const mf = await p.evaluate(() => { const f = window.__ev('megaFormFor'), g = n => window.__ev('byName').get(n), st = it => ({it: [[it, 100]]});
        return [f(g('Tatsugiri'), st('Tatsugirinite')).n, f(g('Tatsugiri-Droopy'), st('Tatsugirinite')).n, f(g('Tatsugiri-Stretchy'), st('Tatsugirinite')).n,
          f(g('Heatran'), st('Heatranite')).n, f(g('Heatran'), st('Garchompite')).n, f(g('Garchomp'), st('Garchompite Z')).n, f(g('Garchomp'), st('Garchompite')).n,
          f(g('Charizard'), st('Charizardite X')).n, f(g('Greninja-Bond'), st('Greninjite')).n]; });
      ok(mf.join() === 'Tatsugiri-Curly-Mega,Tatsugiri-Droopy-Mega,Tatsugiri-Stretchy-Mega,Heatran-Mega,Heatran,Garchomp-Mega-Z,Garchomp-Mega,Charizard-Mega-X,Greninja-Mega', `2f ${W}: each stone makes the right Mega (${mf.join(', ')})`); }
    ok(/^Too few complete sets to identify a typical build/.test(x.sub.trim()), `3b ${W}: Mega Tatsugiri (Stretchy) with no sets says so ("${x.sub.trim().slice(0, 50)}")`);
    // Dec 1, 10:45 PM ET: the Ability was announced (Special Order, Serebii AbilityDex), so the real data now carries it; the
    // check becomes: the page shows it, with its text, and "not announced yet" appears nowhere.
    ok(!/not announced yet/i.test(x.verdict + x.abil) && /Special Order/.test(x.abil) && /Sp\. Atk/.test(x.abil), `4 ${W}: Mega Tatsugiri shows its announced Ability Special Order (verdict "${x.verdict.trim()}"; "${x.abil.trim().slice(0, 60)}")`);
    ok(!errs.length, `4b ${W}: no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
}
// 6. Battle Bond Greninja can't Mega Evolve (Dec 2): its page says "No Mega", not "Has a Mega"; Greninjite doesn't turn it into Mega Greninja;
//    no Mega Stone line or "Could Mega" for it. Plain Greninja keeps "Has a Mega" and its Mega. Fails before NO_MEGA (00-main.js).
for (const W of [390, 1440]) {
  const {p, c, errs} = await open(W, '#pokemon=greninja-bond');
  const x = await p.evaluate(() => { const E = window.__ev, B = E('byName'), g = B.get('Greninja-Bond'), g0 = B.get('Greninja'), st = {it: [['Greninjite', 100]]};
    return {basics: ((document.querySelector('.pk-basics') || {}).textContent || '').trim(), h: ((document.querySelector('.pkf .k-h1') || {}).textContent || '').trim(),
      ff: E('megaFormFor')(g, st).n, ff0: E('megaFormFor')(g0, st).n, lm: E('lairStones')(g, {it: []}).megas.length, lm0: E('lairStones')(g0, {it: []}).megas.length,
      mo: (() => { try { return E('megasOf')(g).length; } catch (e) { return 'no megasOf'; } })(), mo0: (() => { try { return E('megasOf')(g0).map(q => q.n).join(); } catch (e) { return 'no megasOf'; } })()}; });
  /* Dec 2, 4:45 AM ET: Showdown 0f3a631 lets Greninja-Bond Mega Evolve (Greninjite -> Greninja-Mega); the earlier "No Mega" was our guess */
  ok(/Has a Mega$/.test(x.basics), `6a ${W}: Greninja (Battle Bond) page says "Has a Mega" ("${x.basics.slice(-24)}")`);
  ok(x.ff === 'Greninja-Mega' && x.lm === 1 && x.mo === 1, `6b ${W}: Greninjite makes Greninja-Bond Mega Greninja (${x.ff}); a Mega Stone line (${x.lm} Megas); megasOf (${x.mo})`);
  ok(x.ff0 === 'Greninja-Mega' && x.lm0 === 1 && x.mo0 === 'Greninja-Mega', `6c ${W}: plain Greninja keeps its Mega (Greninjite -> ${x.ff0}; megasOf ${x.mo0})`);
  const t = await h1(p); ok(t && /Greninja \(Battle Bond\)/.test(t.txt) && t.over <= 1 && t.side <= 0, `6d ${W}: "${t && t.txt}" fits (${t && t.over}px past at ${t && t.fs}; page ${t && t.side}px sideways)`);
  await p.evaluate(h => { location.hash = h; }, '#pokemon=greninja'); await p.waitForTimeout(1200);
  const b0 = await p.evaluate(() => ((document.querySelector('.pk-basics') || {}).textContent || '').trim()); ok(/Has a Mega$/.test(b0), `6e ${W}: plain Greninja still says "Has a Mega" ("${b0.slice(-24)}")`);
  ok(!errs.length, `6f ${W}: no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
// 6g. (Dec 2) Alolan Raichu and Galarian Slowbro can't Mega Evolve (Champions' canMegaEvo uses the exact species name; the stones list
//    only Raichu / Slowbro): their pages say "No Mega" and a stone leaves them as they are; plain Raichu and Slowbro keep "Has a Mega".
//    Fails before NO_MEGA has them (both pages said "Has a Mega").
for (const W of [390, 1440]) {
  const {p, c, errs} = await open(W, '#pokemon=raichu-alola'); const bas = () => p.evaluate(() => ((document.querySelector('.pk-basics') || {}).textContent || '').trim());
  const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(1200); return bas(); };
  const r = {ra: await bas(), sg: await go('#pokemon=slowbro-galar'), r0: await go('#pokemon=raichu'), s0: await go('#pokemon=slowbro')};
  const ff = await p.evaluate(() => { const E = window.__ev, B = E('byName'), f = (n, st) => E('megaFormFor')(B.get(n), {it: [[st, 100]]}).n;
    return [f('Raichu-Alola', 'Raichunite Y'), f('Slowbro-Galar', 'Slowbronite'), f('Raichu', 'Raichunite Y'), f('Slowbro', 'Slowbronite')].join(); });
  ok(/No Mega$/.test(r.ra) && /No Mega$/.test(r.sg), `6g ${W}: Alolan Raichu and Galarian Slowbro say "No Mega" ("${r.ra.slice(-12)}", "${r.sg.slice(-12)}")`);
  ok(/Has a Mega$/.test(r.r0) && /Has a Mega$/.test(r.s0), `6h ${W}: plain Raichu and Slowbro keep "Has a Mega" ("${r.r0.slice(-12)}", "${r.s0.slice(-12)}")`);
  ok(ff === 'Raichu-Alola,Slowbro-Galar,Raichu-Mega-Y,Slowbro-Mega', `6i ${W}: a stone doesn't turn the regional forms into Megas; it still does for the plain ones (${ff})`);
  ok(!errs.length, `6j ${W}: no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
// 7. (Dec 2) the 8 items newly allowed in Reg M-D (Serebii): a pasted team keeps them (Choice Band, Choice Specs, Assault Vest were
//    skipped as "not in Champions"); they get an item sheet; the calc offers Choice Band, Choice Specs, Assault Vest; Covert Cloak still refused
{ const {p, c, errs} = await open(390);
  const NEW8 = ['Choice Band', 'Toxic Orb', 'Flame Orb', 'Choice Specs', 'Weakness Policy', 'Assault Vest', 'Adrenaline Orb', 'Mirror Herb'];
  const x = await p.evaluate(N8 => { const E = window.__ev, mons = ['Garchomp', 'Incineroar', 'Sneasler', 'Kingambit', 'Whimsicott', 'Basculegion'];
    const r = [0, 6].map(o => E('parsePaste')(N8.slice(o, o + 6).map((n, i) => mons[i] + ' @ ' + n).join('\n\n')));
    return {its: r.flatMap(q => q.slots.map(s => s.it && s.it.doubles).filter(Boolean)), notes: r.flatMap(q => q.notes), notIn: V2.IS_NOT_IN, calc: E('CALC_ITEMS'),
      sheet: N8.filter(n => !(E('INFO_TEXT').it[n])), legal: N8.filter(n => !E('itemLegal')(n)), cloak: E('pasteItemOK')('Covert Cloak')}; }, NEW8);
  ok(NEW8.every(n => x.its.includes(n)) && !x.notes.length, `7a a pasted team keeps all 8 new items (${NEW8.filter(n => !x.its.includes(n)).join(', ') || 'kept'}; notes: ${x.notes.join(' | ') || 'none'})`);
  ok(!x.sheet.length && !x.legal.length && !NEW8.some(n => x.notIn.includes(n)), `7b each new item is legal and has its sheet text (missing: ${[...x.sheet, ...x.legal].join(', ') || 'none'}; not-in list: ${x.notIn.join(', ')})`);
  ok(['Choice Band', 'Choice Specs', 'Assault Vest'].every(n => x.calc.includes(n)) && x.cloak === false, `7c the calc offers Choice Band, Choice Specs, Assault Vest; Covert Cloak still refused (${x.cloak})`);
  ok(!errs.length, `7d no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
// 3c. Megas with real set data are unchanged
{ const {p, c} = await open(1440);
  for (const n of ['Charizard-Mega-Y', 'Gengar-Mega']) { await p.evaluate(h => { location.hash = h; }, '#pokemon=' + n.toLowerCase()); await p.waitForTimeout(1200);
    const sub = await p.evaluate(() => ((document.querySelector('.pk-sub') || {}).textContent || '').trim()); ok(/^Typical set: the one players run most/.test(sub), `3c ${n} keeps its set line ("${sub.slice(0, 60)}")`); }
  await c.close(); }
// 5. every name's h1 fits, at phone widths (the page's own h1 with each name in turn, fitted as the page fits it)
for (const W of [320, 340, 360, 375, 390, 414]) { const {p, c} = await open(W, '#pokemon=squawkabilly-yellow');
  const t = await h1(p); ok(t && t.over <= 1, `5b ${W}: "${t && t.txt}" fits (${t && t.over}px past at ${t && t.fs})`);
  const r = await p.evaluate(() => { const h = document.querySelector('.pkf .k-h1'), nm = h.querySelector('.pk-nm'), keep = nm.innerHTML, bad = [], sizes = {};
    for (const q of window.__ev('ROSTER')) { nm.innerHTML = V2.keepHy(V2.nameHtml(V2.disp(q.n))) + '.'; if (V2.pkNameFit) V2.pkNameFit(); const rg = document.createRange(); rg.selectNodeContents(h);
      const over = Math.max(...[...rg.getClientRects()].map(x => x.right)) - h.getBoundingClientRect().right; if (over > 1) bad.push(q.n + ' +' + Math.round(over)); const fs = getComputedStyle(h).fontSize; sizes[fs] = (sizes[fs] || 0) + 1; }
    nm.innerHTML = keep; if (V2.pkNameFit) V2.pkNameFit(); return {bad, sizes, n: window.__ev('ROSTER').length}; });
  ok(!r.bad.length, `5c ${W}: all ${r.n} names fit the h1 (${r.bad.length ? r.bad.join(', ') : 'sizes ' + JSON.stringify(r.sizes)})`); await c.close(); }
// 8. (Sim, Dec 2: "go for it all") on a new regulation's day one the "Nothing to fix" card says why swaps can't be tested yet;
//    with results of its own (a top cut), or on the snapshot's own regulation, it keeps the approved words (LANE.NONE)
{ const {p, c, errs} = await open(1440, '#team');
  const x = await p.evaluate(() => { const E = window.__ev, out = {};
    E('window.__ri = regInfo; window.__lu = typeof liveUsage === "function" ? liveUsage : null');
    E('window.__bo = builtinOk; window.__rt = RES ? RES.tc : undefined; if (RES) RES.tc = null; regInfo = () => ({id: "M-D"}); builtinOk = () => false; if (window.__lu) liveUsage = () => null'); out.d1 = E('LANE.none()'); out.card = E('V2.noneCard()');
    E('regInfo = () => ({id: "M-C"})'); out.snap = E('LANE.none()');
    E('regInfo = window.__ri; builtinOk = window.__bo; if (RES) RES.tc = window.__rt; if (window.__lu) liveUsage = window.__lu'); return out; });
  ok(x.d1.head === 'Nothing to fix yet.' && /Reg\u00a0M\u2011D doesn\u2019t have enough tournament results yet, so swaps can\u2019t be tested against real games\./.test(x.d1.body) && /Nothing to fix yet\./.test(x.card), `8a day one: "${x.d1.head} ${x.d1.body}"`);
  ok(x.snap.head === 'Nothing to fix.' && /no clear upgrade in this pool/.test(x.snap.body), `8b same regulation as the snapshot: the approved words ("${x.snap.head} ${x.snap.body}")`);
  ok(!errs.length, `8c no page errors (${errs.slice(0, 2).join(' | ')})`); await c.close(); }
await b.close();
console.log(fails.length ? `v2-mdnames: ${fails.length} FAILED` : 'v2-mdnames: all passed'); process.exit(fails.length ? 1 : 0);
