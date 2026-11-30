// Daily ratings snapshot (step 8, after the data and model): every Pokémon's NastyPlot rating as the page computes it
// today, kept for 120 days in out/ratings_log.json. scoreboard.mjs later checks each snapshot against the tournament
// games played AFTER it was taken, which the ratings could not have seen: the fairest test of whether they're right.
// Needs Playwright (installed by the browser step in update.yml); if it's missing the step just skips.
import fs from 'node:fs'; import {execFileSync} from 'node:child_process'; import {activeReg, SITE_REG} from './formats.mjs';
const rd = f => { try { return JSON.parse(fs.readFileSync('out/' + f, 'utf8')); } catch (e) { return null; } };
let chromium; try { ({chromium} = await import('playwright')); } catch (e) { console.log('ratings snapshot: playwright not installed, skipped'); process.exit(0); }
execFileSync('node', ['app/build.mjs'], {stdio: 'ignore'});
const page = 'app/dist/snapshot-ratings.html';
fs.writeFileSync(page, '<!doctype html><meta charset="utf-8">' + fs.readFileSync('app/dist/page.html', 'utf8').replace('render();setView(view,false);', 'window.__ev=c=>eval(c);render();setView(view,false);'));
// meta/perf as the morning refresh writes it: all of perf.json (tour, adj, ingame, official, smogon, ladder, outside)
const L = rd('limitless.json'), P = rd('perf.json'), D = {'meta/results': L && L.results, 'meta/perf': L && Object.assign({adj: L.adj}, P || {}, {updated: L.updated.slice(0, 10)}), 'meta/doubles_tour': rd('meta_tour.json'), 'meta/teams': rd('teams.json'),
  'meta/history': rd('history.json'), 'meta/model': rd('model.json'), 'meta/doubles': rd('meta_ladder.json'), 'meta/doubles_ingame': (d => d && d.via === 'cbd' ? d : null)(rd('meta_ingame.json')) /* Pokémon Champions Battle Data only (Nov 29) */, 'meta/events': rd('events.json')};
const b = await chromium.launch(), pg = await (await b.newContext()).newPage();
await pg.addInitScript(D => { window.claude = {use: async n => n === 'db' ? {doc: p => ({onSnapshot: cb => { setTimeout(() => cb({exists: !!D[p], data: () => D[p]}), 5); return () => {}; }, get: async () => ({exists: false}), set: async () => {}})} : null}; }, D);
await pg.goto('file://' + process.cwd() + '/' + page); await pg.waitForTimeout(4000);
const r = await pg.evaluate(() => window.__ev('Object.fromEntries(ROSTER.filter(p => rating(p).tc != null).map(p => [p.n, rating(p).total]))')); await b.close(); fs.unlinkSync(page);
const reg = activeReg().id, log = rd('ratings_log.json') || {}, d = new Date().toISOString().slice(0, 10);
const byReg = log.byReg && typeof log.byReg === 'object' ? {...log.byReg} : {};
if (!Object.keys(byReg).length && Array.isArray(log.days) && log.days.length) byReg[log.reg || SITE_REG.id] = log.days;
const prevDays = Array.isArray(byReg[reg]) ? byReg[reg] : [];
const ratedCount = Object.keys(r).length;
byReg[reg] = ratedCount > 0 ? [...prevDays.filter(x => x.d !== d), {d, r}].slice(-120) : prevDays;
fs.writeFileSync('out/ratings_log.json', JSON.stringify({reg, updated: new Date().toISOString(), byReg}));
console.log(ratedCount > 0 ? `ratings snapshot (${reg}): ${ratedCount} Pokémon saved for ${d} (${byReg[reg].length} days kept)` : `ratings snapshot (${reg}): 0 rated Pokémon yet for ${d}; kept ${byReg[reg].length} days`);
