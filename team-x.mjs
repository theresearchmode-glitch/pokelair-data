// Shared team-strength x evaluator (Job 80, audit H-3 / M-10 / L-5).
// Imported by six.mjs, ctr.mjs, scoreboard.mjs, model.mjs, and update.mjs so every consumer
// agrees on mons, pairs, sets (@ item, # ability, : move), team basics (MD.team), cache keys,
// and pairing outcomes.
import { deckBasics } from './team-basics.mjs';

export function cacheKey(t, d) {
  return `${t}:${d == null ? -1 : d}`;
}

// Convert a Limitless pairing outcome to a numeric match result:
//   win === a -> 1, win === b -> 0, win === '0' (real draw) -> 0.5,
//   win === '-1' (no result) or null/unknown -> null (caller drops it).
export function pairingResult(a, b, win) {
  if (win == null || String(win) === '-1') return null;
  if (win === a) return 1;
  if (win === b) return 0;
  if (String(win) === '0') return 0.5;
  return null;
}

// Convert [{n, it, ab, mv}] (from events.json) into matches.json-style feature strings.
export function monsToFeats(mons) {
  const out = [];
  for (const m of mons || []) {
    if (!m || !m.n) continue;
    if (m.it) out.push(`${m.n}@${m.it}`);
    if (m.ab) out.push(`${m.n}#${m.ab}`);
    if (Array.isArray(m.mv)) for (const mv of new Set(m.mv)) if (mv) out.push(`${m.n}:${mv}`);
  }
  return out;
}

export function makeTeamX(MD) {
  const mons = MD.mons || {};
  const pairs = MD.pairs || {};
  const sets = MD.sets || {};
  const setFreq = MD.setFreq || {};
  const setRange = MD.setRange || {};
  const teamW = MD.team && typeof MD.team === 'object' ? MD.team : null;
  const tested = new Set(MD.tested || []);
  const spF = new Map();
  for (const f of Object.keys(sets)) {
    const sp = f.split(/[@:#]/)[0];
    if (!spF.has(sp)) spF.set(sp, []);
    spF.get(sp).push(f);
  }

  return function xOf(names, featNames, opts = {}) {
    const { capMegas = false, mixCredit = false, requireCenter = false } = opts;
    const hasFeats = Array.isArray(featNames) && featNames.length > 0;
    let exactSet = null, abSet = null;
    if (hasFeats && (!requireCenter || MD.center)) {
      exactSet = new Set();
      abSet = new Set();
      for (const f of featNames) {
        exactSet.add(f);
        const hi = f.indexOf('#');
        if (hi > 0) abSet.add(f.slice(0, hi + 1) + f.slice(hi + 1).toLowerCase());
      }
    }

    const setVal = n => {
      if (!exactSet) return 0;
      let u = 0;
      for (const f of spF.get(n) || []) {
        const sep = f[n.length];
        const has = sep === '#'
          ? (exactSet.has(f) || abSet.has(n + '#' + f.slice(n.length + 1).toLowerCase()))
          : exactSet.has(f);
        u += sets[f] * ((has ? 1 : 0) - (setFreq[f] || 0));
      }
      const r = setRange[n];
      return r ? Math.max(r[0], Math.min(r[1], u)) : u;
    };

    const monVal = n => (mons[n] || 0) + setVal(n);
    let drop = null;
    if (capMegas) {
      const megas = names.filter(n => /-Mega/.test(n)).sort((a, b) => monVal(b) - monVal(a));
      if (megas.length > 2) drop = new Set(megas.slice(2));
    }

    let v = 0;
    for (const n of names) {
      if (!drop || !drop.has(n)) v += monVal(n);
    }

    let testedN = 0;
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const k = names[i] < names[j] ? names[i] + '|' + names[j] : names[j] + '|' + names[i];
        v += pairs[k] || 0;
        if (mixCredit && tested.has(k)) testedN++;
      }
    }

    if (teamW) {
      if (teamW.noMega && !names.some(n => /-Mega/.test(n))) v += teamW.noMega;
      if (hasFeats) {
        const b = deckBasics(featNames);
        if (b) {
          for (const k of Object.keys(teamW)) {
            if (k !== 'noMega' && b[k]) v += teamW[k];
          }
        }
      }
    }

    if (mixCredit) {
      const mx = MD.meanX || 0;
      const d = v - mx;
      return d > 0 ? mx + d * (0.5 + 0.5 * Math.min(1, testedN / (MD.supK || 6))) : v;
    }
    return v;
  };
}
