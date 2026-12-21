// Catch-up (Dec 21, Sim: "running fully well in maintenance mode without all the problems"). GitHub starts the daily data job late
// (Dec 17-21: planned 9:07 UTC, started between 14:55 and 18:49) and a one-off fault (a browser download, a slow machine) used to
// hold the site's data until someone stepped in. A few times a day this looks at the chain that puts data on nastyplot.org
// (Update Limitless data -> Test NastyPlot page -> Promote to live -> Deploy nastyplot.org) and does at most ONE of these:
//   1. no successful data update for DUE_H hours            -> start the data update (at most TRIES starts in that time)
//   2. an update worked but its test never started          -> start the tests
//   3. the newest data test, promote or deploy failed once  -> run its failed jobs again, once
// It never changes code or data, never skips a check, and never runs the same thing a third time: a second failure in a row is a real
// problem and stays red for the watchdog. Tests of code pushes are left alone (a failure there is for a person to read).
// Usage: GH_TOKEN=... node catch-up.mjs [--dry]      FAST_DATA=1 (repository variable): the update is due every 3.5 h, not 25
import path from 'node:path'; import {fileURLToPath} from 'node:url';
export const TRIES = 2;
const H = 36e5, done = r => r.status === 'completed', real = r => !(done(r) && (r.conclusion === 'skipped' || r.conclusion === 'cancelled'));
const newest = l => l.slice().sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
// pure: the four run lists (main only) and the time in, one action or none out
export function decide({now, updates, tests, promotes, deploys, fast = false}) {
  const DUE = (fast ? 3.5 : 25) * H, U = newest(updates.filter(real)), T = newest(tests.filter(real)), P = newest(promotes.filter(real)), D = newest(deploys.filter(real));
  const busy = [...U, ...T, ...P, ...D].find(r => !done(r)); if (busy) return {do: 'nothing', why: `${busy.name || 'a run'} is still running`};
  const at = r => Date.parse(r.updated_at || r.created_at), good = U.find(r => r.conclusion === 'success'), recent = r => now - at(r) < 20 * H;
  if (!good || now - at(good) > DUE) { const tries = U.filter(r => now - Date.parse(r.created_at) < DUE).length;
    if (tries >= TRIES) return {do: 'nothing', why: `the data update has not worked in ${tries} tries; this needs a person`, stuck: true};
    return {do: 'dispatch', wf: 'update.yml', why: good ? `last good data update ${Math.round((now - at(good)) / H)} h ago` : 'no good data update found'}; }
  // from here the data is fresh; follow it down the chain. Half an hour's grace for GitHub to start the next step by itself
  const test = T[0]; if (now - at(good) > .5 * H && (!test || Date.parse(test.created_at) < at(good) - 60e3)) return {do: 'dispatch', wf: 'test.yml', why: 'the last data update was never tested'};
  const once = (r, what) => { if (!r || r.conclusion === 'success' || !recent(r)) return null;
    return (r.run_attempt || 1) > 1 ? {do: 'nothing', why: `${what} failed twice; this needs a person`, stuck: true} : {do: 'rerun', id: r.id, why: `${what} failed once`}; };
  if (test && test.event === 'push' && test.conclusion !== 'success') return {do: 'nothing', why: 'the newest test is of a code push and failed; that is for a person'};
  const t = once(test, 'the data test'); if (t) return t;
  const after = (r, x) => r && x && Date.parse(r.created_at) >= Date.parse(x.created_at) ? r : null; // a failure older than the step before it is history
  return once(after(P[0], test), 'promote') || once(after(D[0], P[0]), 'deploy') || {do: 'nothing', why: 'all up to date'}; }
export async function main({fetchImpl = globalThis.fetch, repo = process.env.GITHUB_REPOSITORY || 'theresearchmode-glitch/pokelair-data', token = process.env.GH_TOKEN, now = Date.now(), dry = false, fast = process.env.FAST_DATA === '1'} = {}) {
  const api = async (p, o = {}) => { const r = await fetchImpl(`https://api.github.com/repos/${repo}/${p}`, {...o, headers: {Accept: 'application/vnd.github+json', 'User-Agent': 'nastyplot-catch-up', ...(token ? {Authorization: `Bearer ${token}`} : {})}, signal: AbortSignal.timeout(20000)});
    if (!r.ok) throw new Error(`${o.method || 'GET'} ${p}: HTTP ${r.status}`); return r.status === 204 || r.status === 201 ? null : r.json(); };
  const runs = async wf => (await api(`actions/workflows/${wf}/runs?branch=main&per_page=60`)).workflow_runs || [];
  const [updates, tests, promotes, deploys] = await Promise.all(['update.yml', 'test.yml', 'promote.yml', 'deploy.yml'].map(runs));
  const a = decide({now, updates, tests, promotes, deploys, fast}); console.log(`catch-up: ${a.do}${a.wf ? ' ' + a.wf : ''}${a.id ? ' ' + a.id : ''} (${a.why})${dry ? ' [dry run]' : ''}`);
  if (a.stuck) console.log(`::warning::catch-up: ${a.why}`);
  if (dry) return a;
  if (a.do === 'dispatch') await api(`actions/workflows/${a.wf}/dispatches`, {method: 'POST', body: JSON.stringify({ref: 'main'})});
  if (a.do === 'rerun') await api(`actions/runs/${a.id}/rerun-failed-jobs`, {method: 'POST'});
  return a; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main({dry: process.argv.includes('--dry')});
