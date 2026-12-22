// ---------- data health: say plainly when a source stops updating ----------
// Each data document carries its own date. A source past its usual age (the same limits as the daily job's health gate,
// health.mjs) gets a calm amber note on Home and the Meta pages (CSS shows #healthBar only there), naming it and the day it
// was last updated, so stale numbers are never shown as if they were fresh. A missing document is simply not listed.
// In-game rankings: 4 days (Pokémon Champions Battle Data, daily, dated by THEIR data date; Nov 29). cbd.mjs removes the list
// once their data is over 7 days old, so it is never shown out of date; between 4 and 7 days this note says how old it is.
// Win model: 7 days (Dec 21): the daily job keeps the last working model on days a new one misses its bar.
const HEALTH = [['doubles_tour', 'Tournament sets', 2], ['perf', 'Tournament win rates', 2], ['teams', 'Top teams', 2], ['model', 'Win model', 7], ['events', 'Events', 3], ['doubles_ingame', 'In-game rankings', 4], ['practice', 'Team preview practice', 4], ['track', 'Ratings track record', 2], ['doubles', 'Showdown ladder stats', 45]];
const healthDay = t => { try { return new Date(t).toLocaleDateString('en-US', {month: 'short', day: 'numeric'}); } catch (e) { return ''; } };
function healthStale(now) { now = now || Date.now(); const out = []; const at = typeof DATA_AT === 'object' ? DATA_AT : {};
  for (const [k, label, days] of HEALTH) { const t = at[k]; if (!t || (k === 'model' && modelOff)) continue; /* a win model that isn't on yet: nothing on the page uses it (Dec 21) */
    /* the in-game list from before Pokémon Champions Battle Data (no via) is replaced at the next data run; no banner for it */
    if (k === 'doubles_ingame' && typeof META === 'object' && META && META.doubles_ingame && META.doubles_ingame.via !== 'cbd') continue; const age = Math.floor((now - t) / 864e5); if (age > days) out.push({k, label, age, day: healthDay(t)}); }
  return out; }
function renderHealth() { try { renderReg(); } catch (e) {} const el = $('healthBar'); if (!el) return; const stale = healthStale();
  el.hidden = !stale.length;
  el.innerHTML = stale.length ? `<b>Some data is older than usual:</b> ${stale.map(x => `${esc(x.label)}, last updated ${esc(x.day)}`).join('; ')}.<span class="t2">Everything else is current.</span>` : ''; }
/* ---------- regulation banner (Nov 1) ----------
   meta/perf.reg (reg.mjs → perf.json): the regulation every number is built from, and a newer one being played. The data job
   never mixes two regulations; while a new one is short of data the page keeps the old numbers and says so calmly on Home
   and the Meta pages (CSS shows #regBar only there). PAGE_REG is the regulation this page's rules are built for. */
/* PAGE_REG and regInfo live in 24-sheet-data.js (Nov 11) */
const regDay = d => { try { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}); } catch (e) { return d; } };
function renderReg() { const el = $('regBar'); if (!el) return; const r = regInfo(); let h = '';
  if (r && r.now) h = `<b>New regulation (Reg ${esc(r.now.id)}) started ${esc(regDay(r.now.since))}</b> — data is rebuilding; numbers below are from Reg ${esc(r.id)} until there's enough.`
    + `<span class="t2">${r.now.events ? `${r.now.events.toLocaleString('en-US')} Reg ${esc(r.now.id)} event${r.now.events === 1 ? '' : 's'} so far${r.now.need ? `, switches at ${r.now.need}` : ''}` : `Seen on the Showdown ladder; no Reg ${esc(r.now.id)} tournaments yet`}. The two are never mixed.</span>`;
  /* only when the data is on a NEWER regulation than this page (as V2.dataNote): data still on the older one after the page switched
     read "Reg M-D results are no longer counted. Anything new in Reg M-C ..." (Dec 2) */
  else if (r && r.id !== PAGE_REG && r.id > PAGE_REG) h = `<b>Numbers are from Reg ${esc(r.id)}</b>${r.since ? ` (started ${esc(regDay(r.since))})` : ''}.<span class="t2">Reg ${esc(PAGE_REG)} results are no longer counted. Anything new in Reg ${esc(r.id)} may be missing until NastyPlot is updated for it.</span>`;
  el.hidden = !h; el.innerHTML = h; }
