/* ===== Two kinds of suggestions (focus plan Part 3, f3-lanes / f3-none, Nov 10) =====
   Measured before writing a line (Sim: honest numbers that still feel like real upgrades):
   - Real problems are big. On 10,575 real team sheets and 38,513 games, player skill taken out (experiments/lane-fixes.mjs):
     no Mega −23 win-chance points (−37 to −16); Protect on 0-1 of the six −15 (−21 to −10), on 2 −4 (−8 to −2), vs the usual 3.
     Ready for the top threats +3.5 (2.4 to 4.7, checks-real.mjs). Choice Scarf on a Trick Room team: no measurable harm (+0.9,
     −0.9 to +2.7), so it is not pushed as a fix.
   - Plain swaps are small. On real one-swap pairs judged on games the evidence never saw (experiments/lane-test.mjs), the model's
     value gap picks the better six 55% (57% when the gap is 4+ points) and really delivers about 0.35 of what it promises; the
     six's own record picks 50%, a coin flip, so real teams' records can't back a swap on their own.
   Preserve the ranking rules. Describe a score increase as an option because a
   historical association cannot tell a player how many wins a swap will add. */
const LANE = {
  PTS: {mega: 23, prot1: 15, prot2: 4, reach: 3.5}, // win-chance points at an even game (see above)
  SWAP_PTS: 4,  // the model gain a plain swap needs (lane-test.mjs: picks the better real six 57.3% at 4+)
  REAL: .35,    // what a model-picked swap really delivers per point it promises (lane-test.mjs slope)
  PROT: new Set(['Protect', 'Detect', 'Spiky Shield', "King's Shield", 'Baneful Bunker', 'Silk Trap', 'Burning Bulwark', 'Obstruct']),
  // the moves a member really runs: its own (custom) moves, else its popular set
  moves(m) { const mv = m && m.moves && m.moves.length ? m.moves : m && m.p ? popularMoves(m.p) : []; return (mv || []).map(x => x && (x.name || x)).filter(Boolean); },
  protCount(ms) { return ms.filter(m => LANE.moves(m).slice(0, 4).some(n => LANE.PROT.has(n))).length; },
  // win-chance points the Strength Score promises for a plan (the score is win chance against today's tournament teams)
  gain(pl, g0) { const g1 = typeof planGrade === 'function' ? planGrade(pl) : null; if (g0 == null || g1 == null) return null; const a = CH.eOfS(g0), b = CH.eOfS(g1); return a == null || b == null ? null : b - a; },
  of(pl, ms, g0) { if (pl._lane) return pl._lane; const fixes = [];
    try { if (itemClash(pl.team).length < itemClash(ms).length) fixes.push({k: 'clause'}); } catch (e) {}
    if (pl.team.length === 6 && !ms.some(m => m.mega) && pl.team.some(m => m.mega)) fixes.push({k: 'mega', pts: LANE.PTS.mega});
    try { const r = t => ((proChecks(t, true) || {items: []}).items.find(x => x.k === 'reach') || {}).ok; if (pl.team.length === 6 && r(ms) === false && r(pl.team)) fixes.push({k: 'reach', pts: LANE.PTS.reach}); } catch (e) {}
    const gain = LANE.gain(pl, g0);
    /* day one of a new regulation (Dec 2): no real teams of its own yet, so the score has no win-chance curve and gain() is null; every
       swap was an Option and Suggestions showed 0 cards. Then a swap is sized in Strength Score points instead (SC_PTS, sc: true). */
    const sc = gain == null ? LANE.scGain(pl, g0) : null;
    return pl._lane = fixes.length ? {k: 'fix', fixes, gain} : gain != null && gain >= LANE.SWAP_PTS ? {k: 'swap', gain, real: Math.max(1, Math.round(gain * LANE.REAL))}
      : sc != null && sc >= LANE.SC_PTS ? {k: 'swap', gain: null, sc: Math.round(sc)} : {k: 'option', gain}; },
  SC_PTS: 2, // day one only: the Strength Score points a plain swap needs when no win-chance curve exists (untested until results arrive)
  scGain(pl, g0) { try { if (typeof CH !== 'object' || CH.eOfS(g0) != null) return null; const g1 = typeof planGrade === 'function' ? planGrade(pl) : null; return g0 == null || g1 == null ? null : g1 - g0; } catch (e) { return null; } },
  // after the planner: fixes first, then swaps that clear the bar, then options that cover a check or note; plain swaps below the
  // bar move to the front of More ideas (still one tap away, never removed)
  apply(out, ms, g0) { if (!out || !ms || ms.length !== 6) return out; const keep = [], moved = [];
    for (const pl of out) { const L = LANE.of(pl, ms, g0); const forced = pl.gap && ((pl.gap.fix && pl.gap.fix.length) || (pl.gap.why || []).some(w => /^Meets the /.test(w)));
      if (L.k === 'fix' || L.k === 'swap' || forced) keep.push(pl); else moved.push(pl); }
    /* Dec 18 (Sim's yes, issue #64): a plan that sets the weather a teammate's Ability needs (rain for Swift Swim Mega Swampert) sorts
       level with swaps, so the planner's own order (29-fix-planner.js wxKey, Nov 24: weather need first) stands. In Early Score mode
       it was an Option (+1) and fell below two +3/+5 swaps; 78% of real Reg M-D Mega Swampert teams run Pelipper. Label unchanged.
       Only when it raises the score: the new site shows no cards at all when its first plan is ±0 (sugs.js A3), so a ±0 weather plan
       keeps its old place below the swaps. */
    const up = pl => { try { const g1 = typeof planGrade === 'function' ? planGrade(pl) : null; return g0 != null && g1 != null && Math.round(g1) > Math.round(g0); } catch (e) { return false; } };
    const wxNeed = pl => !!(pl.gap && (pl.gap.fix || []).includes('weather') && (pl.gap.why || []).some(w => /^Sets [a-z ]+ for /.test(w))) && up(pl);
    const rank = pl => pl._lane.k === 'fix' ? 0 : pl._lane.k === 'swap' || wxNeed(pl) ? 1 : 2; keep.sort((a, b) => rank(a) - rank(b));
    out.length = 0; out.push(...keep); if (Array.isArray(out.more)) out.more.unshift(...moved.filter(pl => !out.more.includes(pl)));
    out.nothing = !keep.some(pl => pl._lane.k !== 'option') && !LANE.protFix(ms); return out; },
  // Describe the suggested change independently of the planner’s internal ranking.
  // the same line as data, {k: 'fix' | 'swap' | 'opt', tag, text}, for the rebuild's own markup (R4, Nov 11); null when the plan has no lane
  lineParts(pl) { const x = LANE.lineParts0(pl); if (!x) return null; let w = ''; try { w = terrainLossLine(pl); } catch (e) {} if (w) x.warn = w; return x; },
  lineParts0(pl) { const L = pl && pl._lane; if (!L) return null;
    if (L.k === 'fix') { const f = L.fixes[0], w = {clause: 'two of your Pokémon hold the same item, so the team can’t be registered; this frees it',
        mega: 'adds a Mega to your team', reach: 'raises readiness to at least 75 against the top threats'}[f.k];
      return {k: 'fix', tag: 'Fix', text: w}; }
    if (L.k === 'swap') return {k: 'opt', tag: 'Option', text: 'raises the score on paper. Check the matchup trade-offs before swapping.'};
    // audit Nov 19 #3: a plan that fills an empty spot (a team of 1-5) is not a sideways swap: the Option words below compare one six with
    // another ("can't tell it apart from what you have", "no clear edge either way"), which is untrue of adding a Pokémon. No line until
    // Sim picks its words (a Fix line, e.g. "adds a Mega", stays: it is true of the six it makes). W1a (Sim, Nov 19): 'Add · fills your empty spot'
    if ((pl.ch || []).some(x => x && !x.out)) return {k: 'add', tag: 'Add', text: 'fills your empty spot'};
    const note = pl.gap && ((pl.gap.fix && pl.gap.fix.length) || (pl.gap.why || []).some(w => /^Meets the /.test(w)));
    return note ? {k: 'opt', tag: 'Option', text: 'covers a team note. Compare the matchups before swapping.'}
      : {k: 'opt', tag: 'Option', text: 'offers a different way to play this team.'}; },
  // plus a warning when the plan swaps out a terrain setter a teammate's move needs (terrainLoss, 29-fix-planner.js; Sim, Nov 18)
  line(pl) { const x = LANE.lineParts(pl); if (!x) return ''; const b = `<span class="chlane ln-${x.k}"><b>${x.tag}</b> ${x.text}</span>`; return x.warn ? `${b} <span class="chtloss">${x.warn}</span>` : b; },
  // too little Protect: a set fix, not a swap. Members whose popular set runs Protect but whose moves here don't.
  protFix(ms) { if (!ms || ms.length !== 6) return null; const n = LANE.protCount(ms); if (n > 2) return null;
    const who = ms.filter(m => !LANE.moves(m).slice(0, 4).some(x => LANE.PROT.has(x)) && (popularMoves(m.p) || []).slice(0, 4).some(x => LANE.PROT.has(x && (x.name || x))));
    return who.length ? {n, who: who.slice(0, 3 - n), pts: n <= 1 ? LANE.PTS.prot1 : LANE.PTS.prot2} : null; },
  // the card's words (shared with the rebuild, R4 Nov 11): the problem and what it costs, and who should run it
  protWords(f) { return {fix: `only ${f.n} of your six run${f.n === 1 ? 's' : ''} Protect: it can help stall out Tailwind or Trick Room, even if the score stays the same`, who: 'Their usual sets run it:', btn: 'Add Protect'}; },
  protCard(ms) { const f = LANE.protFix(ms); if (!f) return ''; const W = LANE.protWords(f);
    return `<div class="chlanecard fix"><p><span class="chlane ln-fix"><b>Fix</b> ${W.fix}</span></p>
      <p class="t2">${W.who} ${f.who.map(m => `<b>${esc(m.d)}</b>`).join(' and ')}.</p><button type="button" class="chghost" data-protfix>${W.btn}</button></div>`; },
  // the move swapped out for Protect: the one its popular set runs least (else the last one)
  protApply(ms) { const f = LANE.protFix(ms); if (!f) return; keepUndo(); /* known-bug SUGG-07b (Nov 17): the toast offered Undo with nothing saved */ for (const m of f.who) { const s = S.slots[m.i]; if (!s) continue;
      const pop = (popularMoves(m.p) || []).map(x => x && (x.name || x)), cur = LANE.moves(m).slice(0, 4); while (cur.length < 4) cur.push('');
      let j = -1, worst = -1; cur.forEach((n, k) => { const r = n ? pop.indexOf(n) : 99; const rr = r < 0 ? 98 : r; if (rr > worst) { worst = rr; j = k; } });
      if (j < 0) j = 3; cur[j] = 'Protect'; s.mv = s.mv || {}; s.mv[S.format] = cur; }
    persist(); render(); try { toast('Protect added: it’s in each set now, change it any time', true); } catch (e) {} },
  // nothing to fix: say so, and point to where this team still has a measured edge
  // its words, shared with the rebuild (R4, Nov 11)
  NONE: {head: 'Nothing to fix.', body: 'Your team covers the basics. The planner found no clear upgrade in this pool.', edge: 'Your edge now comes from how you play it.'},
  /* Sim, Dec 2 ("go for it all"): on a new regulation's day one (no results of its own yet: no top cut, no live usage; the same test as
     V2.scoreSrc) "no swap clearly beats it in real games" can't have been tested, so it says why instead. Else LANE.NONE, unchanged. */
  none() { try { const id = ((typeof regInfo === 'function' && regInfo()) || {}).id, snap = (typeof V2 === 'object' && V2.SNAP_REG) || 'M-C';
      if (!id || id === snap || (typeof dayOneStandIn === 'function' && !dayOneStandIn())) return LANE.NONE; /* the planner's own day-one bar: under 50 top-cut rows and under 30 Pokémon with usage (Dec 2) */
      const nb = x => String(x).replace('-', '\u2011');
      return {head: 'Nothing to fix yet.', body: `Your team has every basic. Reg\u00a0${nb(id)} doesn\u2019t have enough tournament results yet, so swaps can\u2019t be tested against real games.`, edge: LANE.NONE.edge};
    } catch (e) { return LANE.NONE; } },
  noneCard() { const N = LANE.none(); return `<div class="chlanecard none"><p><b>${N.head}</b> ${N.body}</p>
    <p class="t2">${N.edge}</p>
    <div class="chlanebtns"><button type="button" class="chghost" data-view="matchup">Battle</button><button type="button" class="chghost" data-view="sets">Sets</button></div></div>`; }
};
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-protfix]'); if (!b) return; try { LANE.protApply(members()); } catch (x) {} });
