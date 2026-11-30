// ---------- Outside performance data: raw source tables -> rating inputs ----------
// The daily refresh writes the raw tables to meta/perf exactly as each source prints them; the snapshot built into the
// page (PERF_RAW) has the same shape. Names are matched to the roster here, and Mega usage is split out of base names.
const PZ_FORM = {'Hisuian Form': 'Hisui', 'Alolan Form': 'Alola', 'Galarian Form': 'Galar', 'Female': 'F', 'Dusk Form': 'Dusk', 'Midnight Form': 'Midnight', 'Low Key Form': 'Low-Key',
  'Paldean Form (Aqua Breed)': 'Paldea-Aqua', 'Paldean Form (Blaze Breed)': 'Paldea-Blaze', 'Paldean Form (Combat Breed)': 'Paldea-Combat', 'Small Variety': 'Small', 'Large Variety': 'Large',
  'Jumbo Variety': 'Super', 'Yellow Plumage': 'Yellow', 'Family of Four': '', 'Fancy Pattern': '', 'Male': 'M'};
const PZ_ROTOM = {'Wash Rotom': 'Rotom-Wash', 'Heat Rotom': 'Rotom-Heat', 'Frost Rotom': 'Rotom-Frost', 'Fan Rotom': 'Rotom-Fan', 'Mow Rotom': 'Rotom-Mow'};
function srcName(raw) { let n = String(raw || '').trim(); if (!n) return null; if (byName.has(n)) return n;
  const mega = /^Mega /.test(n); n = n.replace(/^Mega /, '');
  const m = n.match(/^(.*?) \[(.*)\]$/); if (m) { const f = PZ_FORM[m[2]]; n = f ? m[1] + '-' + f : m[1]; }
  if (PZ_ROTOM[n]) n = PZ_ROTOM[n];
  if (n === 'Floette' && !mega) n = 'Floette-Eternal';
  if (mega) { const z = n.match(/^(.*) ([XYZ])$/); n = z ? `${z[1]}-Mega-${z[2]}` : n + '-Mega'; }
  // Megas of gendered species: "Mega Meowstic" alone means the female Mega (the one Limitless shows in use)
  if (mega && n === 'Meowstic-Mega') n = 'Meowstic-F-Mega';
  // A plain name only ever maps to a plain form ("Meowstic-F" used to pick up Meowstic-F-Mega here)
  for (const x of [n, n.replace(/'/g, '’'), n.replace(/’/g, "'"), ...(mega ? [n.replace(/-Mega$/, '') + '-Mega'] : [])]) if (byName.has(x) && (mega || !byName.get(x).m)) return x;
  // cosmetic forms (Sinistcha-Masterpiece, Maushold-Four, Vivillon-Pokeball) count as the base Pokémon
  const base = n.split('-')[0]; if (!mega && byName.has(base) && !byName.get(base).m) return base;
  return null; }
// In-game list names: Pokémon Champions Battle Data sends Showdown-style names ("Rotom-Wash"), which pass straight through;
// the older long style ("Alolan Ninetales", "Indeedee (Female)", a name listed twice for two forms) is still understood.
const OP_REGION = {Alolan: 'Alola', Galarian: 'Galar', Hisuian: 'Hisui', Paldean: 'Paldea'};
function ingameNames(list) { const seen = new Set(), out = [];
  for (const x0 of list || []) { let x = String(x0 || '').trim(), n = null; const m = x.match(/^(Alolan|Galarian|Hisuian|Paldean) (.*)$/); let reg = null; if (m) { reg = OP_REGION[m[1]]; x = m[2]; }
    const f = x.match(/^(.*?) \((.*)\)$/); let base = f ? f[1] : x, form = f ? f[2] : '';
    if (reg === 'Paldea' && /Breed/.test(form)) n = 'Tauros-Paldea-' + form.split(' ')[0];
    else if (reg) n = base + '-' + reg;
    else if (/^Female$/.test(form)) n = base + '-F';
    else if (/Dusk|Midnight/.test(form)) n = base + '-' + form.split(' ')[0];
    else if (/Low Key/.test(form)) n = base + '-Low-Key';
    else if (/Yellow Plumage/.test(form)) n = base + '-Yellow';
    else if (/Super Size/.test(form)) n = base + '-Super'; else if (/Small Size/.test(form)) n = base + '-Small'; else if (/Large Size/.test(form)) n = base + '-Large';
    else n = base;
    if (!reg && !form && ['Arcanine', 'Zoroark', 'Typhlosion', 'Samurott', 'Goodra', 'Decidueye', 'Avalugg'].includes(base) && !seen.has(base)) { seen.add(base); n = base + '-Hisui'; }
    out.push(srcName(n) || srcName(x0)); }
  return out; }
// code review B14: another site's list is shown only with an https:// link and a plain key; the name is trimmed
function outsideClean(o) { const lists = o.lists.filter(L => L && typeof L === 'object' && typeof L.url === 'string' && /^https:\/\/[^\s"'<>]+$/.test(L.url) && L.url.length <= 300 && typeof L.k === 'string' && /^[\w-]{1,40}$/.test(L.k))
  .map(L => Object.assign({}, L, {name: String(L.name || '').slice(0, 60)})); return lists.length ? Object.assign({}, o, {lists}) : null; }
function perfFromRaw(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const num = v => (typeof v === 'number' && isFinite(v)) ? v : +v;
  // tournament tables list base names that include their Mega users; split the plain form out
  // split: the table already lists Megas on their own rows (our daily Limitless table), so nothing is subtracted
  const pz = (rows, megas, split) => { const D = {}; for (const r of [...(rows || []), ...(megas || [])]) { if (!Array.isArray(r)) continue; const n = srcName(r[0]); if (!n) continue;
      const u = num(r[1]), w = num(r[2]), mt = num(r[3]); if (![u, w, mt].every(isFinite)) continue;
      // two rows for one Pokémon (cosmetic forms like Sinistcha-Masterpiece) add up instead of overwriting
      const o = D[n]; D[n] = o ? [+(o[0] + u).toFixed(2), o[2] + mt > 0 ? +((o[1] * o[2] + w * mt) / (o[2] + mt)).toFixed(1) : w, o[2] + mt] : [u, w, mt]; }
    if (!split) for (const p of ROSTER) { if (p.m || !D[p.n] || (p.n !== p.b && p.n !== 'Floette-Eternal')) continue;
      const ms = ROSTER.filter(q => q.m && q.b === p.b && D[q.n]); if (!ms.length) continue;
      let [u, w, mt] = D[p.n], wins = w / 100 * mt; for (const q of ms) { u -= D[q.n][0]; mt -= D[q.n][2]; wins -= D[q.n][1] / 100 * D[q.n][2]; }
      D[p.n] = [Math.max(0, +u.toFixed(2)), mt > 0 ? +Math.max(0, Math.min(100, wins / mt * 100)).toFixed(1) : 0, Math.max(0, Math.round(mt))]; }
    return D; };
  const usageMap = rows => { const D = {}; for (const r of rows || []) { if (!Array.isArray(r)) continue; const n = srcName(r[0]); if (n && isFinite(num(r[1]))) D[n] = +((D[n] || 0) + num(r[1])).toFixed(2); } return D; };
  const smogon = usageMap(raw.smogon && raw.smogon.rows);
  // ladder and in-game rows use species names that cover the plain form and its Megas together ("Garchomp" includes
  // Mega Garchomp and Mega Garchomp Z). Share each row out by how strong players split the species (Smogon's form usage,
  // else tournament usage), so a popular Mega isn't scored as unused and its base form isn't credited with its games.
  const tourU = (() => { const D = {}; for (const r of [...((raw.tour && raw.tour.rows) || []), ...((raw.tour && raw.tour.megas) || [])]) { if (Array.isArray(r)) { const n = srcName(r[0]); if (n && isFinite(num(r[1]))) D[n] = (D[n] || 0) + num(r[1]); } } return D; })();
  // A species row covers the plain form and its Megas. Regional forms (Alolan Raichu, Galarian Slowbro) have no Mega of
  // their own, so they are never split with the Kanto form's Megas.
  const formsOf = n => { const q = byName.get(n); if (!q) return [[n, 1]]; if (!q.m && q.n !== q.b && q.n !== 'Floette-Eternal') return [[n, 1]];
    const fam = ROSTER.filter(f => f.b === q.b && (f.n === q.n || f.m));
    for (const U of [smogon, tourU]) { const tot = fam.reduce((a, f) => a + (U[f.n] || 0), 0); if (tot > 0) return fam.filter(f => (U[f.n] || 0) > 0).map(f => [f.n, (U[f.n] || 0) / tot]); }
    return [[n, 1]]; };
  const ladder = {}; for (const r of (raw.ladder && raw.ladder.rows) || []) { if (!Array.isArray(r)) continue; const n = srcName(r[0]); if (!n) continue; const v = [num(r[1]), num(r[2]), num(r[3])]; if (!v.every(isFinite)) continue;
    for (const [k, sh] of formsOf(n)) { const o = ladder[k]; ladder[k] = o ? [+(o[0] + v[0] * sh).toFixed(2), o[1], o[2]] : [+(v[0] * sh).toFixed(2), v[1], v[2]]; } }
  // in-game ranked doubles (Pokémon Champions Battle Data): a full rank order, no percentages. Turn rank r into a usage figure by giving it the r-th
  // biggest usage on the 1760+ ladder (same shape of curve), then hand base names to the form strong players use.
  const ingame = {}, ig = ingameNames(raw.ingame && raw.ingame.names), curve = Object.values(smogon).sort((a, b) => b - a);
  const igSeen = new Set(); ig.forEach((n, i) => { if (!n || igSeen.has(n)) return; igSeen.add(n); const v = curve.length ? (curve[i] != null ? curve[i] : curve[curve.length - 1] * Math.pow(.97, i - curve.length + 1)) : 0;
    for (const [k, sh] of formsOf(n)) ingame[k] = (ingame[k] || 0) + v * sh; });
  const out = {updated: raw.updated || '', doubles: pz(raw.tour && raw.tour.rows, raw.tour && raw.tour.megas, !!(raw.tour && raw.tour.split)), official: pz(raw.official && raw.official.rows, raw.official && raw.official.megas, !!(raw.official && raw.official.split)),
    adj: (() => { const D = {}; for (const r of (raw.adj && raw.adj.rows) || []) { if (!Array.isArray(r)) continue; const n = srcName(r[0]); const b = num(r[1]), g = num(r[2]); if (!n || !isFinite(b) || !isFinite(g)) continue;
      const t = num(r[3]) || 0, w = isFinite(num(r[4])) ? num(r[4]) : null, o = D[n];
      // two rows for one Pokémon ("Floette|M" and "Eternal Flower Floette|M"): weighted merge by games
      D[n] = !o ? [b, g, t, w] : [+((o[0] * o[1] + b * g) / (o[1] + g || 1)).toFixed(3), o[1] + g, o[2] + t, o[3] == null || w == null ? (o[3] ?? w) : +((o[3] * o[1] + w * g) / (o[1] + g || 1)).toFixed(1)]; } return D; })(),
    ladder, smogon, ingame, ingameRank: (() => { const R = {}; ig.forEach((n, i) => { if (n) for (const [k] of formsOf(n)) if (!R[k]) R[k] = i + 1; }); return R; })(), ingameTotal: ig.length,
    sources: {tour: raw.tour && raw.tour.label, official: raw.official && raw.official.label, ladder: raw.ladder && raw.ladder.label, smogon: raw.smogon && raw.smogon.label, adj: raw.adj && raw.adj.label, ingame: raw.ingame && raw.ingame.label},
    // the date of each source's data, for the sheet ("Oct 30", "Sep 2026"), and the in-game season
    frozenOfficial: !!(raw.official && raw.official.frozen),
    dates: Object.fromEntries(PERF_KEYS.map(k => [k, perfDate(raw, k)]).filter(x => x[1])), season: (raw.ingame && (raw.ingame.season || ((raw.ingame.label || '').match(/season ([A-Z]-?\d+)/) || [])[1])) || '',
    outside: raw.outside && Array.isArray(raw.outside.lists) && raw.outside.data && typeof raw.outside.data === 'object' ? outsideClean(raw.outside) : null};
  return Object.keys(out.doubles).length >= 20 ? out : null;
}
// Outdated numbers are wrong numbers: every part of the outside data carries the date of its data, and a part older than its
// source's cadence is left out (daily sources 3 days, Showdowntier / tier lists 4, the in-game list 7 (its data date; it updates less often), Smogon's monthly stats
// 40 days past the end of their month). The parts are tour, adj, ingame, official, smogon, ladder and outside.
// A part marked frozen (the official-events table, kept from RK9 when its reads stopped on Nov 1: no permitted source has
// every match) is dated by its newest event and shown for 28 days after it, then left out.
// "2026-10-30" -> "Oct 30", "2026-09" -> "Sep 2026" (the one date format used for data dates)
function perfDateText(d) { const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], s = String(d || ''); let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${M[+m[2] - 1]} ${+m[3]}`; if ((m = s.match(/^(\d{4})-(\d{2})$/))) return `${M[+m[2] - 1]} ${m[1]}`; return s; }
/* Nov 7: the backups built into the page (PERF_RAW ratings inputs, RESULTS teams/cores, SETS in-game snapshot) were made
   from Reg M-C. They are only used while M-C is the active regulation; once the data job switches to a newer one, a thin
   first day of new data must not be topped up with the old regulation's numbers (the page says data is rebuilding). */
const BUILTIN_REG = 'M-C';
function builtinOk() { try { const r = META && ((META.perf && META.perf.reg) || META.reg); return !(r && typeof r === 'object' && /^[A-Z]-[A-Z]$/.test(r.id) && r.id !== BUILTIN_REG); } catch (e) { return true; } }
const PERF_KEYS = ['tour', 'adj', 'ingame', 'official', 'smogon', 'ladder', 'outside'], PERF_MAXAGE = {tour: 3, adj: 3, ingame: 7, official: 4, smogon: 40, ladder: 4, outside: 4}, PERF_FROZEN_MAXAGE = 28;
function perfDate(raw, k) { const x = raw && raw[k]; if (!x) return ''; return String(x.updated || raw.updated || '').slice(0, 10); }
function perfAgeDays(d) { const s = String(d || ''); let t;
  if (/^\d{4}-\d{2}$/.test(s)) { const [y, m] = s.split('-').map(Number); t = Date.UTC(y, m, 1); } else t = Date.parse(s.length === 10 ? s + 'T12:00:00Z' : s);
  return isNaN(t) ? Infinity : (Date.now() - t) / 864e5; }
/* Nov 7: frozen parts (the RK9 official-events table, read before Nov 1) are never used. RK9's terms forbid automated
   extraction, so since Nov 1 the data job leaves it out; the page's built-in snapshot still had it, and topped the ratings up
   with it until 28 days after its newest event. Now it's left out everywhere. */
function perfFreshParts(raw) { const o = {}; if (!raw) return o; for (const k of PERF_KEYS) if (raw[k] && !raw[k].frozen && perfAgeDays(perfDate(raw, k)) <= PERF_MAXAGE[k]) o[k] = raw[k]; return o; } /* frozen parts are left out above, so their age limit never applied (code review A2-M5) */
// The performance data in use: today's refresh (meta/perf), each part only while it is current, topped up with the
// snapshot built into the page (PERF_RAW) where that part of the snapshot is still current. Without the refresh at all
// (no database), the built-in snapshot is used as it is, and its dates are shown.
let perfCache = {key: null, val: null};
function activePerf() { const key = metaVersion + '|' + Math.floor(Date.now() / 864e5); /* the day too: a tab left open keeps no part past its age limit (code review A2-M5) */ if (perfCache.key === key) return perfCache.val;
  let v = null; try { const raw = META.perf; if (raw) { const fresh = Object.assign({}, typeof PERF_RAW === 'object' && builtinOk() ? perfFreshParts(PERF_RAW) : {}, perfFreshParts(raw));
      if (fresh.tour) { for (const k of PERF_KEYS) if (fresh[k] && !fresh[k].updated) fresh[k] = Object.assign({}, fresh[k], {updated: perfDate(raw[k] ? raw : PERF_RAW, k)}); v = perfFromRaw(Object.assign({updated: raw.updated}, fresh)); }
      /* Sim, Nov 15 (Q16): when the refresh is past its age limit but still newer than the built-in snapshot, keep the newest we have
         (its own parts and dates, shown plainly) instead of falling back to older ratings; frozen parts stay out (Nov 7 rule) */
      else if (raw.tour && !raw.tour.frozen && !(typeof PERF_RAW === 'object' && builtinOk() && perfDate(PERF_RAW, 'tour') > perfDate(raw, 'tour'))) {
        const own = {}; for (const k of PERF_KEYS) if (raw[k] && !raw[k].frozen) own[k] = Object.assign({}, raw[k], {updated: raw[k].updated || perfDate(raw, k)});
        v = perfFromRaw(Object.assign({updated: raw.updated}, own)); } } } catch (e) { v = null; }
  if (!v) { try { v = typeof PERF_RAW === 'object' && builtinOk() ? perfFromRaw(PERF_RAW) : null; } catch (e) { v = null; } }
  perfCache = {key, val: v}; return v; }
