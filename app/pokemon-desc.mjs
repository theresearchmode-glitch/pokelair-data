// Data-driven <meta name="description"> & og:description builder for the 346 Pokémon pages (Kip Job 126 / 126b).
// Uses the site's OWN rating(p), RS(), and lTier() from app/src/app/ in a Node vm against the exact
// daily META documents from out/ (zero re-implementation of the rating scale; 0 drift vs the page).
// Follows CLAUDE.md rule 19 ("Rating" + "tier", "usage", "set", "partners"; never win-rate claims),
// reads the active regulation from out/reg.json (works on Reg M-D day 1), and guarantees <= 155 chars.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {disp} from './shared/disp.mjs';
import {perfDoc} from './data-docs.mjs';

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

export function loadOutMetaDocs(rootDir) {
  const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(rootDir, 'out', f), 'utf8')); } catch { return null; } };
  const L = rd('limitless.json'), P = rd('perf.json');
  return {
    results: (L && L.results) || null,
    perf: perfDoc(L, P),
    doubles_tour: rd('meta_tour.json'),
    teams: rd('teams.json'),
    history: rd('history.json'),
    model: rd('model.json'),
    doubles: rd('meta_ladder.json'),
    doubles_ingame: rd('meta_ingame.json'),
    events: rd('events.json'),
    track: rd('track.json'),
    practice: rd('practice.json'),
    weekly: rd('weekly.json'),
    calendar: rd('calendar.json'),
    post: rd('post.json'),
    info: rd('info.json'),
    reg: rd('reg.json')
  };
}

export function hydrateMetaInVm(ctx, docs) {
  ctx.__IN_DOCS = docs;
  vm.runInContext(`(() => {
    const D = __IN_DOCS || {};
    for (const [k, v] of Object.entries(D)) {
      if (k === 'reg') continue;
      if (k === 'post') { try { if (typeof V2 === 'object' && V2 && typeof V2.postTake === 'function') V2.postTake(v); } catch {} continue; }
      if (k === 'weekly') { try { META.weekly = typeof cleanWeekly === 'function' ? cleanWeekly(v) : null; } catch { META.weekly = null; } continue; }
      if (k === 'calendar') { try { META.calendar = typeof cleanCalendar === 'function' ? cleanCalendar(v) : null; } catch { META.calendar = null; } continue; }
      if (k === 'perf') {
        META.reg = v && typeof v === 'object' && v.reg && typeof v.reg === 'object' && /^[A-Z]-[A-Z]$/.test(v.reg.id) ? v.reg : null;
        META.perf = typeof cleanPerf === 'function' ? cleanPerf(v) : v;
        continue;
      }
      if (k === 'practice') { META.practice = typeof cleanPractice === 'function' ? cleanPractice(v) : null; continue; }
      if (k === 'info') { META.info = v && typeof v === 'object' && v.mv && typeof v.N === 'number' && v.N > 0 ? v : null; continue; }
      if (k === 'model') { META.model = v && typeof v === 'object' && v.mons ? v : null; continue; }
      if (k === 'track') { META.track = typeof cleanTrack === 'function' ? cleanTrack(v) : null; continue; }
      if (k === 'results') {
        META.results = typeof cleanResults === 'function' ? cleanResults(v) : v;
        RES = META.results || (typeof RESULTS === 'object' && typeof builtinOk === 'function' && builtinOk() ? RESULTS : null);
        continue;
      }
      META[k] = k === 'status' ? cleanStatus(v)
        : k === 'teams' ? cleanTeams(v)
        : k === 'history' ? cleanHistory(v)
        : k === 'events' ? cleanEvents(v)
        : cleanMeta(v);
    }
    if (typeof usageCache !== 'undefined') usageCache = {};
    if (typeof metaVersion !== 'undefined') metaVersion++;
    if (typeof fixMetaSrc === 'function') fixMetaSrc();
    if (typeof clearCaches === 'function') clearCaches();
    if (typeof V2 === 'object' && V2) V2._nr = {};
  })()`, ctx);
}

export function computeSiteRatings(rootDir, docs, jsSource = null) {
  try {
    const mkEl = (tag = 'div') => ({
      tagName: tag.toUpperCase(), style: {}, checked: false, disabled: false, open: false,
      classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
      dataset: {}, attributes: {},
      setAttribute(k, v){ this.attributes[k] = String(v); }, getAttribute(k){ return this.attributes[k] ?? null; },
      removeAttribute(k){ delete this.attributes[k]; },
      appendChild(c){ return c; }, removeChild(){}, remove(){},
      addEventListener(){}, removeEventListener(){},
      querySelector(){ return null; }, querySelectorAll(){ return []; }, closest(){ return null; },
      focus(){}, blur(){}, getBoundingClientRect(){ return {top:0,left:0,width:100,height:40,right:100,bottom:40}; },
      innerHTML: '', textContent: '', value: ''
    });
    const ls = new Map(), els = new Map();
    const doc = {
      documentElement: mkEl('html'), head: mkEl('head'), body: mkEl('body'),
      title: '', hidden: false, readyState: 'complete', activeElement: null,
      fonts: { addEventListener(){}, ready: Promise.resolve() },
      createElement: mkEl, createTextNode: t => ({textContent: t}),
      getElementById: id => { if (!els.has(id)) els.set(id, mkEl('div')); return els.get(id); },
      querySelector: () => null, querySelectorAll: () => [], addEventListener(){}, removeEventListener(){}
    };
    const win = {
      __PL_TEST: true, document: doc,
      location: { hash: '#meta', pathname: '/meta', search: '', href: 'https://nastyplot.org/meta', origin: 'https://nastyplot.org' },
      history: { replaceState(){}, pushState(){} },
      localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
      navigator: { userAgent: 'node' }, innerWidth: 1280, innerHeight: 800,
      matchMedia: () => ({ matches: false, addEventListener(){}, addListener(){} }),
      requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
      setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
      scrollTo: () => {}, addEventListener(){}, removeEventListener(){},
      getComputedStyle: () => ({ getPropertyValue: () => '' }),
      URL, URLSearchParams, Intl, Date, Math, JSON, Map, Set, Array, Object, String, Number, Boolean, RegExp, Error, Promise,
      console: { log(){}, warn(){}, error(){} }, performance: { now: () => 0 }
    };
    win.window = win; win.self = win; win.globalThis = win;
    const ctx = vm.createContext(win);

    let v2Raw = typeof jsSource === 'string' && jsSource.length
      ? jsSource
      : fs.readFileSync(path.join(rootDir, 'app/dist/v2.js'), 'utf8');
    // Builds without --split-routes keep the (function(){ ... })(); IIFE around 00-main.js; unwrap in memory so META/ratings/RS/lTier are in vm scope.
    if (/^\(function\(\)\{\r?\n/m.test(v2Raw) && /\r?\n\}\)\(\);\s*$/.test(v2Raw)) {
      v2Raw = v2Raw.replace(/^\(function\(\)\{\r?\n/m, '').replace(/\r?\n\}\)\(\);\s*$/, '');
    }
    vm.runInContext(v2Raw, ctx, {filename: 'v2.js'});

    hydrateMetaInVm(ctx, docs);
    return vm.runInContext(`(() => {
      const R = ratings();
      let anyTc = false;
      for (const v of R.values()) if (v && v.tc) { anyTc = true; break; }
      if (!anyTc) return {noRatings: true, map: {}};
      const map = {};
      for (const p of ROSTER) {
        const r = R.get(p.n);
        if (r) map[p.n] = {shown: RS(r.total), tier: lTier(r.total).k, tc: !!r.tc};
      }
      return {noRatings: false, map};
    })()`, ctx);
  } catch (err) {
    console.warn(`pokemon-desc: ratings unavailable (${err && err.message ? err.message : err}); falling back to plain descriptions`);
    return {noRatings: true, map: {}};
  }
}

export function loadPokemonDescCtx(rootDir, jsSource = null) {
  const docs = loadOutMetaDocs(rootDir);
  const regDoc = docs.reg;
  const reg = {
    id: (regDoc && regDoc.id) || 'M-C',
    name: (regDoc && regDoc.name) || 'Reg M-C'
  };
  const computed = computeSiteRatings(rootDir, docs, jsSource);
  const ratings = computed.noRatings ? {} : computed.map;
  const mt = docs.doubles_tour;
  const tourMap = new Map();
  if (mt && (!mt.reg || mt.reg === reg.id) && Array.isArray(mt.top)) {
    for (const row of mt.top) if (row && row.n) tourMap.set(row.n, row);
  }
  return {reg, ratings, tourMap};
}

export function pokemonDesc(p, ctx = {}) {
  const name = disp(p.n);
  const reg = (ctx.reg && ctx.reg.name) || 'Reg M-C';
  const entry = ctx.ratings && ctx.ratings[p.n] ? ctx.ratings[p.n] : null;
  const sr = entry && entry.shown != null ? entry.shown : null;
  const tier = entry && entry.tier ? entry.tier : null;
  const tour = ctx.tourMap && ctx.tourMap.get(p.n);
  const types = Array.isArray(p.t) && p.t.length ? p.t.join('/') : '';
  const spe = p.sp != null ? p.sp : (Array.isArray(p.st) && p.st[5] != null ? p.st[5] : null);
  const hasTour = !!(tour && (tour.teams > 0 || tour.u > 0));

  // Rule 1: Played Pokémon with >= 0.5% usage and an active-regulation Rating
  if (sr != null && tier && hasTour && +tour.u >= 0.5) {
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

  // Rule 2: Low-usage Pokémon (< 0.5% usage) with an active-regulation Rating
  if (sr != null && tier && (hasTour || (ctx.tourMap && ctx.tourMap.size > 0))) {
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
