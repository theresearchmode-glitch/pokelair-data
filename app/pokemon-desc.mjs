// Data-driven <meta name="description"> & og:description builder for the 346 Pokémon pages (Kip Job 126).
// Follows CLAUDE.md rule 19 ("Rating" + "tier", "usage", "set", "partners"; never win-rate claims),
// reads the active regulation from out/reg.json (works on Reg M-D day 1 without leaking M-C numbers),
// and guarantees <= 155 characters without ever cutting mid-word.
import fs from 'node:fs';
import path from 'node:path';
import {disp} from './shared/disp.mjs';

const LTIERS = [
  {k: 'S', min: 80}, {k: 'A', min: 70}, {k: 'B', min: 60},
  {k: 'C', min: 50}, {k: 'D', min: 35}, {k: 'F', min: 0}
];

export function shownRating(raw) {
  const t = Math.max(0, Math.min(99, +raw || 0));
  const B = [[80, 99, 90, 99], [70, 80, 80, 90], [60, 70, 70, 80], [50, 60, 60, 70], [35, 50, 50, 60], [0, 35, 1, 50]];
  for (const [a, b, c, d] of B) if (t >= a) return Math.round(c + (Math.min(t, b) - a) * (d - c) / (b - a));
  return 1;
}

export function tierOf(raw) {
  const t = +raw || 0;
  return (LTIERS.find(x => t >= x.min) || LTIERS[LTIERS.length - 1]).k;
}

function fit155(candidates) {
  for (const c of candidates) {
    const s = String(c || '').replace(/\s+/g, ' ').trim();
    if (s && s.length <= 155) return s;
  }
  const s = String(candidates[candidates.length - 1] || '').replace(/\s+/g, ' ').trim();
  if (s.length <= 155) return s;
  const cut = s.slice(0, 154).replace(/\s+\S*$/, '').replace(/[,:;(\-&]+$/, '').trim();
  return cut.endsWith('.') ? cut : cut + '.';
}

export function loadPokemonDescCtx(rootDir) {
  const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(rootDir, 'out', f), 'utf8')); } catch { return null; } };
  const regDoc = rd('reg.json');
  const reg = {
    id: (regDoc && regDoc.id) || 'M-C',
    name: (regDoc && regDoc.name) || 'Reg M-C'
  };
  const rl = rd('ratings_log.json');
  let ratings = {};
  if (rl) {
    const days = rl.byReg && Array.isArray(rl.byReg[reg.id]) ? rl.byReg[reg.id]
      : ((!rl.reg || rl.reg === reg.id) && Array.isArray(rl.days) ? rl.days : []);
    const last = days[days.length - 1];
    if (last && last.r && typeof last.r === 'object') ratings = last.r;
  }
  const mt = rd('meta_tour.json');
  const tourMap = new Map();
  if (mt && (!mt.reg || mt.reg === reg.id) && Array.isArray(mt.top)) {
    for (const row of mt.top) if (row && row.n) tourMap.set(row.n, row);
  }
  return {reg, ratings, tourMap};
}

export function pokemonDesc(p, ctx = {}) {
  const name = disp(p.n);
  const reg = (ctx.reg && ctx.reg.name) || 'Reg M-C';
  const raw = ctx.ratings && ctx.ratings[p.n] != null ? +ctx.ratings[p.n] : null;
  const tour = ctx.tourMap && ctx.tourMap.get(p.n);
  const types = Array.isArray(p.t) && p.t.length ? p.t.join('/') : '';
  const spe = p.sp != null ? p.sp : (Array.isArray(p.st) && p.st[5] != null ? p.st[5] : null);
  const hasTour = !!(tour && (tour.teams > 0 || tour.u > 0));

  // Rule 1: Played Pokémon with >= 0.5% usage and an active-regulation Rating
  if (raw != null && hasTour && +tour.u >= 0.5) {
    const sr = shownRating(raw), tier = tierOf(raw);
    const u = +tour.u >= 10 ? String(Math.round(+tour.u)) : (+tour.u).toFixed(1).replace(/\.0$/, '');
    const item = (tour.cs && tour.cs.it) || (Array.isArray(tour.it) && tour.it[0] && tour.it[0][0]) || '';
    const mvs = (tour.cs && Array.isArray(tour.cs.mv) && tour.cs.mv.length >= 2) ? tour.cs.mv.slice(0, 2)
      : (Array.isArray(tour.mv) && tour.mv.length >= 2 ? tour.mv.slice(0, 2).map(x => x[0]) : []);
    const partner = Array.isArray(tour.tm) && tour.tm[0] && tour.tm[0][0] ? disp(tour.tm[0][0]) : '';
    const cands = [];
    if (item && mvs.length === 2 && partner) {
      cands.push(`${name} in Pokémon Champions (${reg}): Rating ${sr} (${tier} tier, ${u}% usage). Top set: ${item} with ${mvs[0]} & ${mvs[1]}. Partner: ${partner}.`);
    }
    if (item && partner) {
      cands.push(`${name} in Pokémon Champions (${reg}): Rating ${sr} (${tier} tier, ${u}% usage). Top item: ${item}. Top partner: ${partner}.`);
      cands.push(`${name} in Pokémon Champions: Rating ${sr} (${tier} tier, ${u}% usage). Top item: ${item}. Partner: ${partner}.`);
    }
    cands.push(`${name} in Pokémon Champions (${reg}): Rating ${sr} (${tier} tier, ${u}% usage). Best tournament set & partners.`);
    cands.push(`${name} in Pokémon Champions: Rating ${sr} (${tier} tier, ${u}% usage). Best set & partners.`);
    return fit155(cands);
  }

  // Rule 2: Low-usage Pokémon (< 0.5% usage) with an active-regulation Rating (or rated with tournament data)
  if (raw != null && (hasTour || (ctx.tourMap && ctx.tourMap.size > 0))) {
    const sr = shownRating(raw), tier = tierOf(raw);
    const info = [types, spe != null ? `${spe} Speed` : ''].filter(Boolean).join(', ');
    return fit155([
      `${name} in Pokémon Champions (${reg}): Rating ${sr} (${tier} tier)${info ? `, ${info}` : ''}. Most common set, counters & partners.`,
      `${name} in Pokémon Champions: Rating ${sr} (${tier} tier)${info ? `, ${info}` : ''}. Best set & partners.`,
      `${name} in Pokémon Champions: Rating ${sr} (${tier} tier). Best set & partners.`
    ]);
  }

  // Rule 3: Unplayed / Reg M-D Day-1 (no tournament results or active-reg ratings yet)
  const info = [types, spe != null ? `${spe} base Speed` : ''].filter(Boolean).join(', ');
  const infoShort = [types, spe != null ? `${spe} Speed` : ''].filter(Boolean).join(', ');
  return fit155([
    `${name} in Pokémon Champions (${reg}): ${info ? info + '. ' : ''}VGC doubles set, damage calc & speed tiers, updated daily.`,
    `${name} in Pokémon Champions (${reg}): ${infoShort ? infoShort + '. ' : ''}VGC doubles set, damage calc & speed tiers.`,
    `${name} in Pokémon Champions: ${infoShort ? infoShort + '. ' : ''}VGC doubles set, damage calc & speed tiers.`
  ]);
}
