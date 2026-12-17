// M-D prospective comparison. No tuning, promotion or reading future outcomes
// for training. The M-C seal and historical four-week review remain separate.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const trial = Object.freeze({
  id: 'md-2026-12-19-v1', reg: 'M-D', from: '2026-12-19',
  frozen: '6b6d257cf2b83ecac25ab7c1a94bb0c7eb79f848',
  minEvents: 20, minMatches: 2000
});
const day = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
export function cohort(data, baseline, now = Date.now()) {
  assert.equal(data.reg, trial.reg);
  assert.equal(baseline.reg, trial.reg);
  assert(baseline.events.length && baseline.events.every(e => day(e[1]) && e[1] < trial.from), 'Invalid frozen training dates');
  const age = now - Date.parse(data.updated);
  assert(age >= -3600000 && age <= 72 * 3600000, 'Invalid or stale matches snapshot');
  const end = new Date(Date.parse(data.updated)).toISOString().slice(0,10);
  const known = new Set(baseline.events.map(e => e[0])), ids = new Set(), eligible = new Set();
  assert(data.events.length && data.m.length, 'Empty matches snapshot');
  data.events.forEach(([id,date],i) => {
    assert(typeof id === 'string' && id && !ids.has(id) && day(date), 'Invalid or duplicate event');
    ids.add(id);
    if (date >= trial.from && date < end && !id.startsWith('sd-') && !known.has(id)) eligible.add(i);
  });
  const matches = [], events = new Set(), seen = new Set();
  for (const [a,b,result,i,u,v,round,d,f] of data.m) {
    assert(Number.isInteger(i) && data.events[i] && [0,.5,1].includes(result), 'Invalid event reference or result');
    if (!eligible.has(i) || result === .5 || a === b) continue;
    for (const [t,h] of [[a,d],[b,f]]) {
      assert(Number.isInteger(t) && new Set(data.teams[t]?.split('|')).size === 6 && data.teams[t].split('|').length === 6, 'Invalid roster');
      assert(Number.isInteger(h) && data.decks[h]?.length && data.decks[h].every(j => typeof data.feats[j] === 'string'), 'Missing team sheet');
    }
    assert(Number.isInteger(u) && Number.isInteger(v) && u !== v && round != null, 'Invalid pairing');
    const key = [i,round,Math.min(u,v),Math.max(u,v)].join('/');
    assert(!seen.has(key), 'Duplicate pairing');
    seen.add(key);
    events.add(i);
    matches.push({i,a,b,d,f,result});
  }
  return {matches, events: events.size, end, ready: events.size >= trial.minEvents && matches.length >= trial.minMatches};
}

// Append only features to the frozen fit. No holdout results, players or
// events enter the training matrix, including the fitted set frequencies.
export function predictionInput(base, data, matches) {
  const m = structuredClone(base);
  const index = new Map(m.feats.map((name,i) => [name,i])), sheets = new Map();
  function sheet(t,d) {
    const key = t + '/' + d;
    if (!sheets.has(key)) {
      const roster = data.teams[t];
      const deck = data.decks[d].map(j => {
        const name = data.feats[j];
        if (!index.has(name)) index.set(name,m.feats.push(name)-1);
        return index.get(name);
      });
      sheets.set(key,[m.teams.push(roster)-1, m.decks.push(deck)-1]);
    }
    return sheets.get(key);
  }
  const pairs = matches.map(({a,b,d,f}) => [sheet(a,d),sheet(b,f)]);
  return {m,pairs,sheets:[...sheets.values()]};
}
export function calculate(pred, rows) {
  assert(pred.length && pred.length === rows.length, 'Missing predictions');
  const byEvent = new Map();
  const scored = rows.map(({i,result},j) => {
    const {locked,raw,readiness,early} = pred[j];
    assert([locked,raw,readiness,early].every(Number.isFinite) && [0,1].includes(result));
    const blend = (locked+raw)/2 + .003*readiness;
    const hit = x => x === 0 ? .5 : Number((x > 0) === (result === 1));
    const row = {early:hit(early)};
    for (const [name,x] of Object.entries({locked,raw,blend})) {
      const p = 1/(1+Math.exp(-x));
      row[name] = {accuracy:hit(x),logLoss:Math.log1p(Math.exp((1-2*result)*x)),brier:(p-result)**2};
    }
    if (!byEvent.has(i)) byEvent.set(i,[]);
    byEvent.get(i).push(row);
    return row;
  });
  const mean = f => scored.reduce((s,r)=>s+f(r),0)/scored.length;
  const report = {events:byEvent.size, matches:rows.length, earlyAccuracy:mean(r=>r.early)};
  for (const k of ['locked','raw','blend']) report[k] = Object.fromEntries(['accuracy','logLoss','brier'].map(metric=>[metric,mean(r=>r[k][metric])]));
  // Paired bootstrap. Resample whole events with replacement, weighted by match count.
  for (const k of ['locked','raw']) {
    const blocks = [...byEvent.values()].map(g=>[g.reduce((s,r)=>s+r.blend.logLoss-r[k].logLoss,0),g.length]);
    let seed = 42;
    const draws = Array.from({length:10000},()=>{
      let total=0, n=0;
      for (let i=0;i<blocks.length;i++) {
        seed = seed * 16807 % 2147483647;
        const [v,len] = blocks[Math.floor(seed / 2147483647 * blocks.length)];
        total+=v; n+=len;
      }
      return total/n;
    }).sort((a,b)=>a-b);
    report[k].blendMinusBaseline95 = [draws[249],draws[9749]];
  }
  return report;
}
// Ignore floating-point roundoff across Node/Chromium platforms when
// verifying recomputed metrics. The source data hash remains exact.
export const numericDigest = values => digest(JSON.parse(JSON.stringify(values,(_,v)=>
  typeof v === 'number' ? Number(v.toFixed(10)) : v)));
export const digest = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
