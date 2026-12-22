// Nov 15: every event name shown here goes through the shared cleaner V2.evTitle (raw names had emoji and prize text, up to 9 lines at 320)
// ---------- Meta > Tournaments > Events (Nov 15): Sim's pick "The Ticket Wall" (docs/rebuild/mocks/tournaments-tickets-weather/BRIEF.md) ----------
// Everything today's Events tab does (49-events.js renderEvents + 63-weekly.js calendarHTML), from the same shared helpers and data:
// META.events (evDate, placeTxt, evTeam, sheetSlots, sdNames), META.calendar (CAL), teamWho, teamPlanLabel. The three counts and
// "What counts as an event?", Next Events, the All / Official / 100+ players filter, every event with its date, player count, name and
// winner's six, an event opened to its placings, and Show More. Same order (newest first), same numbers.
// Each event is a ticket stub (V2.ticket, shared with This Week's winners): its colours are the type colours of the winner's first
// Pokémon (our --ty-* tokens, each measured 4.6:1 or better with white text), an official event's ticket is gold.
V2.evUi = V2.evUi || {open: null, filter: 'all', more: 0, sure: null, sets: {}, cal: false};
V2.evSrc = x => { x = String(x || ''); const m = x.match(/Limitless \((\d+)\+ players, last (\d+) days, top (\d+)\)/), o = x.match(/official events \(top (\d+)\)/);
  return m ? `Online tournaments with ${m[1]}+ players from the last ${m[2]} days (top ${m[3]})${o ? ` and official events (top ${o[1]})` : ''}.` : x; }; // today's evSourceText words
V2.evTy = n => { const p = byName.get(n), t = (p && p.t) || [], a = V2.TYPES.includes(t[0]) ? t[0] : 'Normal', b = V2.TYPES.includes(t[1]) ? t[1] : a; return `--ta:var(--ty-${a});--tb:var(--ty-${b})`; };
V2.evMonth = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {month: 'short'}); } catch (e) { return ''; } };
V2.evDay = d => { try { return new Date(d + 'T12:00:00').getDate(); } catch (e) { return ''; } };
// one ticket. big: the latest result across the wall. The five other Pokémon are pictures here; their names are in the label and the placings.
V2.ticket = (ev, big) => { const E = V2.esc, w = ev.top[0], ns = w ? w.mons.map(m => m.n) : [], off = ev.src === 'official', lead = ns[0], rest = ns.slice(1);
  const say = `${V2.evTitle(ev.name)}, ${evDate(ev.date)}, ${homeNum(ev.players)} players${off ? ', official event' : ''}. Winner's team: ${ns.map(n => V2.disp(n)).join(', ')}.`;
  const k = `<span class="tk-k">${off ? '<b>Official\u00a0event</b> · ' : ''}Winner's\u00a0team</span>`; /* Sim Q34 B: under 360 an official label may wrap, only after the '·' */
  const stub = `<span class="tk-stub" aria-hidden="true"><small class="tk-mo">${E(V2.evMonth(ev.date))}</small> <b class="u">${V2.evDay(ev.date)}</b> <small>${homeNum(ev.players)} players</small><i class="tk-bar"></i></span>`;
  const hero = `<span class="tk-hero" aria-hidden="true">${lead ? V2.mon(lead, {bare: true}) : ''}<b class="tk-seal u">1st</b>${big && lead ? ` <span class="tk-ln u">${E(V2.disp(lead))}</span>` : ''}</span>`;
  if (!big) return `<button type="button" class="tk${off ? ' off' : ''}" style="${V2.evTy(lead)}" data-evgo="${E(ev.id)}" aria-label="1st ${off ? 'Official event · ' : ''}Winner's team ${E(V2.evTitle(ev.name))} ${E(V2.evMonth(ev.date))} ${V2.evDay(ev.date)} ${homeNum(ev.players)} players — ${E(say)} Open the placings.">${hero}
    <span class="tk-mid" aria-hidden="true">${k} <b class="tk-name u">${E(V2.evTitle(ev.name)).replace(/\b([A-Z])-([A-Z])\b/g, '$1-⁠$2')}</b></span><span class="tk-five" aria-hidden="true">${rest.map(n => V2.mon(n, {bare: true})).join('')}</span> ${stub}</button>`;
  return `<article class="tk big${off ? ' off' : ''}" style="${V2.evTy(lead)}" data-evgo="${E(ev.id)}" aria-label="Latest result. ${E(say)}">${hero}
    <div class="tk-mid"><span class="tk-tag u">Latest result</span>${k}<h3 class="tk-name u">${E(V2.evTitle(ev.name))}</h3>
      <ul class="tk-five">${rest.map(n => `<li>${V2.mon(n, {bare: true})}<span>${E(V2.disp(n)).replace(/ (\S{1,2})$/, '\u00a0$1')}</span></li>`).join('')}</ul>
      <button type="button" class="tk-go" data-evgo="${E(ev.id)}">See the placings, 1st to ${placeTxt(ev.top.length)} ›</button></div>${stub}</article>`; };
// Next Events (today's calendarHTML: the next events with a countdown, Show all, the recent official ones with results, the source).
// On the kit (Nov 22): each upcoming event is a small calendar ticket (ink date stub, name, dates and place); a live one wears the kit's pink
// LIVE NOW tag. Two show (two across on desktop); "All N ›" is the step's one link and lists them all.
V2.evCal = () => { const C = META.calendar, E = V2.esc;
  if (!C || !Array.isArray(C.ev) || typeof CAL === 'undefined') return '<p class="ev-none k-none">The event calendar appears after the next data refresh.</p>';
  const t = CAL.today(), next = C.ev.filter(e => e.e >= t && e.t !== 'national'), past = C.ev.filter(e => e.e < t && ['regional', 'sc', 'international', 'worlds'].includes(e.t)).slice(-3).reverse();
  const shown = V2.evUi.cal ? next : next.slice(0, 2), age = C.checked ? CAL.days(t, C.checked) : 0;
  const row = e => { const [k, w] = CAL.when(e), d = new Date(e.s + 'T12:00:00'), place = e.t === 'online' ? '' : [e.city !== e.n ? e.city : '', CAL.country(e.cc)].filter(Boolean).join(', ');
    const kind = e.n.toLowerCase().includes(CAL.type[e.t].toLowerCase()) ? '' : CAL.type[e.t], mo = d.toLocaleDateString('en-US', {month: 'short'});
    const inner = `<span class="ev-cd" aria-hidden="true"><b class="u">${d.getDate()}</b> <small>${mo}</small></span> <span class="ev-cm"><span class="ev2-ckw"><small class="ev2-ck">${E(CAL.range(e))}${kind ? ' · ' + E(kind) : ''}</small> <span class="ev-cw ${k}${k === 'live' ? ' k-tag u k-live' : ''}">${w}</span></span> <b class="u">${E(e.n)}</b>${place ? ` <small>${E(place)}</small>` : ''}</span>`;
    return `<li>${V2.safeUrl(e.url) ? `<a class="ev-crow" href="${E(V2.safeUrl(e.url))}" target="_blank" rel="noopener" aria-label="${d.getDate()} ${E(mo)} ${E(CAL.range(e))}${kind ? ' · ' + E(kind) : ''} ${E(w)} ${E(e.n)}${place ? ' ' + E(place) : ''} — details (opens a new tab)">${inner}</a>` : `<span class="ev-crow">${inner}</span>`}</li>`; };
  const pastH = past.length ? `<p class="ev-cpast"><span>Recent:</span> ${past.map(e => { const r = CAL.results(e); return r ? `<button type="button" class="np-link k-link" data-evgo="${E(r.id)}">${E(e.n)} Results&nbsp;›</button>` : `<span>${E(e.n)} · ${E(CAL.noResults(e))}</span>`; }).join('')}</p>` : '';
  const src = C.src || {};
  return `${shown.length ? `<ul class="ev-cal${shown.length % 2 ? ' odd' : ''}">${shown.map(row).join('')}</ul>` : '<p class="ev-none k-none">No upcoming events listed right now.</p>'}${pastH}
    <p class="fine ev-csrc">From <a href="${E(V2.safeUrl(src.url) || 'https://victoryroad.pro/') /* https only (Kip job 36 C #2) */}" target="_blank" rel="noopener">${E(src.name || 'Victory Road')}</a>${C.checked ? `, checked ${E(evDate(C.checked))}${age > 2 ? ` (${age} days ago)` : ''}` : ''}. VGC days, in each event's local dates.</p>`; };
V2.evCalBtn = () => { const C = META.calendar; if (!C || !Array.isArray(C.ev) || typeof CAL === 'undefined') return ''; const t = CAL.today(), n = C.ev.filter(e => e.e >= t && e.t !== 'national').length;
  return n > 2 || V2.evUi.cal ? `<button type="button" class="np-link k-link ev-call" data-evcal aria-expanded="${V2.evUi.cal}">${V2.evUi.cal ? 'Show Fewer' : `All ${n}&nbsp;›`}</button>` : ''; };
// plan step 2: Coming up (the step itself carries .ev-plate, its title .ev-ph: dispatch.js scrolls to it, the tests read it)
V2.evPlate = n => `<section class="k-step ev-plate" aria-label="Next events"><span class="k-n" aria-hidden="true">${n}</span><div class="k-sec"><h2 class="k-h2 u ev-ph">Coming up.</h2><span class="k-note">from the Victory Road calendar</span>${V2.evCalBtn()}</div>${V2.evCal()}</section>`;
/* say it once (Nov 16, re-verify #2): the counts sit under the headline. On the kit: the kit's facts row (big slanted numbers, small words) */
V2.evCounts = () => { const E = META.events, ev = E && Array.isArray(E.events) ? E.events : [], on = ev.filter(e => e.src !== 'official').length, off = ev.length - on;
  const cell = (v, l) => `<span class="ev-n"><b class="u">${homeNum(v)}</b><small>${l}</small></span>`;
  return E ? `<div class="ev-counts"><p class="ev-ns" role="group" aria-label="Events counted this regulation">${cell(ev.length, 'events')}${off ? cell(on, 'online') + cell(off, 'official') : ''}<span class="ev-reg">this regulation</span></p>
    <details class="ev-what"><summary>What counts as an event?</summary><p>${V2.esc(V2.evSrc(E.source))}</p></details></div>` : ''; };
// a wall ticket on the kit (Nov 22): ink date stub on the left (the mock's), the player count, the name slanted, the winner's six as small
// pictures (the winner's first Pokémon first). The whole ticket opens the placings. This Week keeps V2.ticket.
V2.evTk = ev => { const E = V2.esc, w = ev.top[0], ns = w ? w.mons.map(m => m.n) : [], off = ev.src === 'official';
  const say = `${V2.evTitle(ev.name)}, ${evDate(ev.date)}, ${homeNum(ev.players)} players${off ? ', official event' : ''}. Winner's team: ${ns.map(n => V2.disp(n)).join(', ')}.`;
  return `<button type="button" class="ev2-tk${off ? ' off' : ''}" data-evgo="${E(ev.id)}" aria-label="${V2.evDay(ev.date)} ${E(V2.evMonth(ev.date))} ${off ? 'Official event · ' : ''}${homeNum(ev.players)} players ${E(V2.evTitle(ev.name))} — Winner's team: ${E(ns.map(n => V2.disp(n)).join(', '))}. Open the placings."><span class="ev2-stub" aria-hidden="true"><b class="u">${V2.evDay(ev.date)}</b> <small>${E(V2.evMonth(ev.date))}</small></span>
    <span class="ev2-body" aria-hidden="true"><small class="ev2-k">${off ? '<b>Official\u00a0event</b> · ' : ''}${homeNum(ev.players)}&nbsp;players</small> <b class="ev2-name u">${E(V2.evTitle(ev.name)).replace(/\b([A-Z])-([A-Z])\b/g, '$1-⁠$2')}</b>
    <span class="ev2-six">${ns.map(n => V2.mon(n, {bare: true})).join('')}</span></span></button>`; };
// plan step 1: the latest result's winning six as the kit's roster cards, the page's one pink move (USE THIS TEAM.: today's Load Team of
// the winner, asking first when a team is already there) and the way into the placings
V2.evLatest = (ev, after = '') => { const E = V2.esc, U = V2.evUi, w = ev.top[0], ns = w ? w.mons.map(m => m.n).filter(n => byName.get(n)) : [], off = ev.src === 'official', key = ev.id + '#0';
  const note = `${V2.evTitle(ev.name)} · ${evDate(ev.date)} · ${homeNum(ev.players)} players${off ? ' · official event' : ''}`;
  const cards = V2.kRoster(ns.map(n => V2.kCard(n, {attrs: {'data-v2mon': n, 'aria-label': `${V2.disp(n)}: open its page`}})));
  const who = w ? teamWho(w) : '', go = U.sure === key ? V2.evActs(key)
    : `<div class="ev2-go">${V2.kGo('USE THIS TEAM.', {'data-evask': key, 'aria-label': `Use This Team: ${who.replace(/^Challenger · /, '')} team, ${V2.evTitle(ev.name)}`})}<button type="button" class="np-link k-link ev2-pl" data-evgo="${E(ev.id)}">See the placings, 1st to ${placeTxt(ev.top.length)}&nbsp;›</button></div>`;
  return `<article class="ev2-latest">${V2.kStep(1, 'The latest win.', note, `${cards}<p class="k-hint ev2-tap">Tap a card for its page.</p>${go}${after}`)}</article>`; };
// an event opened: its placings, each with today's actions (Load Team, Sets, Set as Opponent, Compare, Copy for Showdown)
V2.evActs = key => { const E = V2.esc, U = V2.evUi, sure = U.sure === key, open = !!U.sets[key];
  return sure ? `<div class="wt-acts wt-sure" role="group" aria-label="Load this team"><span class="wt-q">Replace your current team?</span><button type="button" class="np-btn" data-evload="${E(key)}"><span>Replace</span></button><button type="button" class="np-btn2 k-btn" data-evx><span>Cancel</span></button></div>`
    : `<div class="wt-acts"><button type="button" class="np-btn2 k-btn" data-evask="${E(key)}"><span>Load Team</span></button><button type="button" class="np-btn2 k-btn" data-evcopy="${E(key)}"><span>Copy for Showdown</span></button><button type="button" class="np-link" data-evsets="${E(key)}" aria-expanded="${open}">${open ? 'Hide Sets' : 'Sets'}</button><button type="button" class="np-link" data-evvs="${E(key)}">Set as Opponent ›</button><button type="button" class="np-link" data-cxgo2="cur|e:${E(key)}">Compare ›</button></div>`; };
V2.evRow = (ev, t, i) => { const E = V2.esc, key = ev.id + '#' + i, ns = t.mons.map(m => m.n), open = !!V2.evUi.sets[key];
  const sets = open ? `<ul class="ev-sets">${t.mons.map(m => { const p = byName.get(m.n); return p ? `<li>${V2.mon(m.n, {iw: 56, bare: true})}<div><b>${E(p.d)}</b>${m.i ? ` @ ${E(m.i)}` : ''}<small>${E(m.a || '')}${m.nt ? ' · ' + E(m.nt) : ''}</small><span>${(m.mv || []).map(E).join(' · ')}</span></div></li>` : ''; }).join('')}</ul>` : '';
  return `<article class="wt-row ev-row" aria-label="${E(placeTxt(t.place || i + 1))}: ${E(teamWho(t))}"><span class="wt-no u ev-pl p${Math.min(t.place || i + 1, 4)}" aria-hidden="true">${E(placeTxt(t.place || i + 1))}</span>
    <div class="wt-six">${ns.map((n, j) => V2.wtCard(n, 64, j)).join('')}</div>
    <div class="wt-rt"><p class="wt-rh"><b class="u">${E(teamWho(t))}</b></p><p class="wt-names">${ns.map(n => E(V2.disp(n))).join(' · ')}</p><p class="wt-meta">${V2.wtChips(ns)}</p>${sets}${V2.evActs(key)}</div></article>`; };
V2.evOpen = ev => { const E = V2.esc, off = ev.src === 'official';
  const field = ev.field && ev.field.length ? `<section class="ev-field"><h3 class="u">Most brought by the whole field</h3><p class="fine">Of ${homeNum(ev.players)} players</p><ul>${ev.field.map(([n, pc]) => { const p = byName.get(n); return p ? `<li><button type="button" class="ev-fm" data-v2mon="${E(n)}" aria-label="${E(p.d)}, ${E(pctTxt(pc))} of players: open its page">${V2.mon(n, {iw: 48, bare: true})}<span>${E(p.d)}</span><b class="u">${E(pctTxt(pc))}</b></button></li>` : ''; }).join('')}</ul></section>` : '';
  return `<section class="ev-open wt"><button type="button" class="np-link ev-back" data-evback>‹ All Events</button>
    <header class="ev-oh" style="${V2.evTy(ev.top[0] && ev.top[0].mons[0] && ev.top[0].mons[0].n)}"><div><p class="tk-k">${off ? '<b>Official event</b> · ' : ''}${E(evDate(ev.date))} · ${homeNum(ev.players)} players</p><h2 class="u">${E(V2.evTitle(ev.name))}</h2>
      <p class="ev-osub">${off ? 'Official Pokémon event (Victory Road)' : 'Online (Limitless)'} · top ${ev.top.length}</p></div></header>${field}
    <h3 class="u ev-plh">The Placings, 1st to ${placeTxt(ev.top.length)}</h3><div class="wt-rows ev-rows">${ev.top.map((t, i) => V2.evRow(ev, t, i)).join('')}</div></section>`; };
V2.pages.events = {place: 'meta', draw() { const E = V2.esc, D = META.events, U = V2.evUi;
  const tabs = `${V2.tourTabs('events')}`;
  const ev = D && Array.isArray(D.events) ? D.events : [], opened = D && U.open && ev.find(e => e.id === U.open);
  /* Sim Q33 B (Nov 19): on phones the latest winner comes first, so the counts move under it (the end of step 1); 700 and up they sit in the header */
  const lead = D && !opened && innerWidth < 700;
  /* on the kit (Nov 22, HH's events2 mock "THE JOBS"): the Meta pages' shared header with the kit's kicker chip, the counts as the kit's facts
     row, then the plot sentence (the All / Official / 100+ players filter) and the plan line: 1 the latest score (Sim Q33 B: the latest
     winner first), 2 coming up (Next Events), 3 the ticket wall. One column at every width, so the markup order is the screen order */
  const head = `<section class="ra-h"><p class="k-kicker np-eyebrow ra-kk"><span>META · THE JOBS</span></p><h1 class="k-h1 u"><span>Every event.</span> <span class="pl">Every winning crew.</span></h1>
    <div class="ev2-intro"><p class="ra-lede">Recent tournaments and who won them, with every top-cut team sheet inside.</p>${D && ev.length && !lead ? V2.evCounts() : ''}</div>${tabs}</section>`;
  const top = `<div class="gs-top wt-top ev-top">${head}${tabs}</div>`;
  if (!D || !ev.length) return `<div class="ra gsp ev ev2">${top}<div class="gs-body"><p class="tm-sub">Tournament results appear here after the next data refresh.</p>${V2.dayDog()}</div></div>`;
  if (opened) return `<div class="ra gsp ev ev2">${top}<div class="gs-body">${V2.evOpen(opened)}</div></div>`;
  let list = ev; if (U.filter === 'official') list = list.filter(e => e.src === 'official'); else if (U.filter === 'big') list = list.filter(e => e.players >= 100);
  const cap = (innerWidth < 700 ? 7 : 13) + U.more * 12 /* Sim Q31 (Nov 19): phones open on the latest plus 6 (desktop 12); Show More adds 12 */, shown = list.slice(0, cap), small = shown.slice(1);
  const n = {all: ev.length, official: ev.filter(e => e.src === 'official').length, big: ev.filter(e => e.players >= 100).length};
  const seg = `<div class="k-sent u ev-f ev2-f" role="group" aria-label="Which events"><span>Show me</span> ${[['all', 'all'], ['official', 'official'], ['big', '100+ players']].map(([k, t]) => `<button type="button" class="k-w ev-fc" data-evf="${k}" aria-pressed="${U.filter === k}"><span>${t}<small class="ev2-n">${n[k]}</small></span></button>`).join(' ')}</div><p class="k-hint">Blue words are buttons.</p>`;
  /* no lone ticket and no half row: three across from 1100 (a last row of one or two runs the full width), two across from 800 */
  const r3 = small.length % 3, r2 = small.length % 2;
  const wall = small.length ? `<div class="ev2-wall${r3 ? ' m3-' + r3 : ''}${r2 ? ' m2-1' : ''}">${small.map(V2.evTk).join('')}</div>` : '';
  const more = list.length > cap ? V2.kMore(list.length - cap, {attrs: {class: 'ev-more', 'data-evmore': ''}}) /* Wave 2 (Sim chose A, Nov 22): the kit show-more */ : '';
  const s1 = shown.length ? V2.evLatest(shown[0], lead ? V2.evCounts() : '') : V2.kStep(1, 'The latest win.', '', `<p class="tm-sub">No events here yet.</p>${lead ? V2.evCounts() : ''}`);
  const s3 = small.length ? V2.kStep(3, 'The ticket wall.', 'newest first · tap a ticket for its placings', `<div class="ev-wall">${wall}${more}</div>`) : '';
  return `<div class="ra gsp ev ev2">${top}<div class="gs-body"><div class="ev2-ctl">${seg}</div>${V2.kPlan(s1 + V2.evPlate(2) + s3)}</div></div>`; }};
/* Sim Q31: the phone cap follows the window across 700 (the wall redraws once when the band changes) */
(() => { const band = () => innerWidth < 700 ? 0 : 1; let b = band(), tm = 0; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (band() === b) return; b = band(); if (document.querySelector('.ev2')) V2.redraw(); }, 150); }); })();
// bring an opened event (or, on the way back, its card) just under the sticky header, once the page has drawn
V2.evScrollTo = sel => { let n = 0; const go = () => { const el = document.querySelector(sel); if (!el) { if (++n < 20) requestAnimationFrame(go); return; } const h = (document.querySelector('.np-head') || {}).offsetHeight || 0; scrollTo({top: Math.max(0, el.getBoundingClientRect().top + scrollY - h - 16)});
  const f = el.matches('button,a[href]') ? el : el.querySelector('[data-evback], button, a[href]'); if (f) f.focus({preventScroll: true}); }; requestAnimationFrame(go); }; /* focus follows: '‹ All Events' when an event opens, the card's button on the way back (sweep, Nov 15) */
document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-evgo],[data-evback],[data-evf],[data-evmore],[data-evcal],[data-evask],[data-evload],[data-evx],[data-evcopy],[data-evsets],[data-evvs]'); if (!b) return; const d = b.dataset, U = V2.evUi;
  if (d.evgo) { U.open = d.evgo; U.sure = null; if (location.hash !== '#events') location.hash = '#events'; else V2.redraw(); V2.evScrollTo('.ev-open'); return; } /* function sweep, Nov 15: was scrollTo top, which left the opened results off screen on phones */
  if (d.evback != null) { const was = U.open; U.open = null; U.sure = null; V2.redraw(); if (was) V2.evScrollTo(`[data-evgo="${CSS.escape(was)}"]`); return; }
  if (d.evf) { U.filter = d.evf; U.more = 0; }
  else if (d.evmore != null) U.more++;
  else if (d.evcal != null) U.cal = !U.cal;
  else if (d.evsets) U.sets[d.evsets] = !U.sets[d.evsets];
  else if (d.evx != null) U.sure = null;
  else if (d.evask || d.evload) { const x = evTeam(d.evask || d.evload); if (!x) return;
    if (d.evask && members().length) { U.sure = d.evask; V2.redraw(); const r = document.querySelector('[data-evload]'); if (r) r.focus({preventScroll: true}); return; }
    U.sure = null; keepUndo(); S.slots = sheetSlots(x.t); S.format = 'doubles'; S.loadedId = null; location.hash = '#team'; render(); toast(`${teamWho(x.t).split(' · ')[0]}'s team loaded with its moves and items`, true); return; }
  else if (d.evcopy) { const x = evTeam(d.evcopy); if (!x) return; const r = sdNames(x.t.mons.map(m => m.n), x.t.player); toast((await V2.copy(r.text)) ? (r.note ? 'Team copied for Showdown. ' + r.note : 'Team copied for Showdown') : 'Copy failed. Try again.'); return; }
  else if (d.evvs) { const x = evTeam(d.evvs); if (!x) return; const ns = x.t.mons.map(m => m.n); V2.btSetOpp(ns, {who: x.t.player, label: teamWho(x.t), key: ns.slice().sort().join('|'), ev: evShort(x.ev.name)}); location.hash = '#battle'; toast(`Opponent set: ${teamWho(x.t)}`); return; }
  V2.redraw(); });
// a ticket is a button except the latest result, which is an article with its own button; a tap anywhere on it opens the placings too
/* code review C8: a tap on a ticket's body is handled by the [data-evgo] listener above (the card carries it); a second listener here clicked its button too: two redraws, two scrolls */
