// Catch-up (Dec 21, Sim: "running fully well in maintenance mode without all the problems"). GitHub starts the daily data job late
// (Dec 17-21: planned 9:07 UTC, started between 14:55 and 18:49) and a one-off fault (a browser download, a slow machine) used to
// hold the site's data until someone stepped in. A few times a day this asks where the newest data is and moves it ONE step:
//   1. the data on main is too old, or the newest update stopped before saving  -> start the data update
//   2. main's newest data is not on `live`                                      -> start its test, or run a failed test/promote again
//   3. it is on `live` but was never put on nastyplot.org                       -> start the deploy, or run a failed one again
// It judges by the data itself (the last commit of out/limitless.json on main and on live), not by whether a job said "success".
// It never changes code or data, never skips a check, leaves anything a person started alone, and each step gets two tries for one
// day's data: after that it says a person is needed, and the watchdog is red until the data moves again.
// Usage: GH_TOKEN=... node catch-up.mjs [--dry]      FAST_DATA=1 (repository variable): the data is due every 3.5 h, not 30
import path from 'node:path'; import {fileURLToPath} from 'node:url';
export const TRIES = 2;
const H = 36e5, GRACE = .5 * H, HUNG = 6 * H, BOT = 'github-actions[bot]', done = r => r.status === 'completed', born = r => Date.parse(r.created_at), end = r => Date.parse(r.updated_at || r.created_at);
const newest = l => l.slice().sort((a, b) => born(b) - born(a)), good = r => r.conclusion === 'success', real = r => r.conclusion !== 'skipped';
const byBot = r => (r.triggering_actor || r.actor || {}).login === BOT, auto = r => r.event === 'workflow_run' || r.event === 'schedule' || byBot(r);
// pure: the four run lists (main only), the two data commits ({sha, at}) and the time in; one action or none out
export function decide({now, main, live, updates, tests, promotes, deploys, fast = false}) {
  const DUE = (fast ? 3.5 : 30) * H, hrs = t => Math.round((now - t) / H), U = newest(updates.filter(real)), T = newest(tests.filter(real)), P = newest(promotes.filter(real)), D = newest(deploys);
  const none = why => ({do: 'nothing', why}), stuck = why => ({do: 'nothing', why: why + '; this needs a person', stuck: true}), start = (wf, why, inputs) => ({do: 'dispatch', wf, why, ...(inputs ? {inputs} : {})});
  const busy = [...U, ...T, ...P, ...D].filter(r => !done(r)); if (busy.length) { const old = busy.reduce((a, b) => born(a) < born(b) ? a : b), h = hrs(born(old));
    return now - born(old) > HUNG ? stuck(`${old.name || 'a run'} has been waiting or running for ${h} h`) : none(`${old.name || 'a run'} is still running`); }
  // run it again: only what started by itself, only once
  const again = (r, what) => !auto(r) ? none(`a person started the newest ${what} and it ended ${r.conclusion}: left alone`) : (r.run_attempt || 1) >= TRIES ? stuck(`${what} failed twice`) : {do: 'rerun', id: r.id, why: `${what} ended ${r.conclusion}`};
  // 1. the data itself. An update that only failed at the health step has saved its data, so it is not a failed try
  const at = main ? Date.parse(main.at) : 0, tries = U.filter(r => born(r) > at), late = now - at > DUE;
  if (late || tries.length) { if (tries.length >= TRIES) return stuck(`${tries.length} data updates in a row saved nothing`);
    return start('update.yml', tries.length ? 'the newest data update saved nothing' : main ? `the newest data is ${hrs(at)} h old` : 'no data found', {max_fetch: '40'}); }
  // 2. from main to live
  if (!live || live.sha !== main.sha) { if (now - at < GRACE) return none('the data was just saved');
    const mine = T.filter(r => born(r) >= at), t = mine[0], retest = why => mine.some(r => r.event === 'workflow_dispatch' && byBot(r)) ? stuck(why) : start('test.yml', why);
    if (!t) return retest('the newest data was never tested');
    if (!good(t)) return t.event === 'push' ? stuck('the newest test is of a code push and it failed') : again(t, 'data test');
    if (now - end(t) < GRACE) return none('the test just passed');
    const p = P.find(r => born(r) >= end(t) - 60e3); if (p && !good(p)) return again(p, 'promote');
    return retest(p ? 'promote ran but the newest data is not on live' : 'the test passed but promote never started'); }
  // 3. from live to nastyplot.org. A skipped deploy means deploys are switched off
  const p = P.find(good); if (!p || now - end(p) < GRACE) return none(p ? 'the data was just promoted' : 'all up to date');
  const d = D.find(r => born(r) >= end(p) - 60e3); if (!d) return start('deploy.yml', 'the newest data is on live but was never deployed');
  return good(d) || !real(d) ? none('all up to date') : again(d, 'deploy'); }
export async function main({fetchImpl = globalThis.fetch, repo = process.env.GITHUB_REPOSITORY || 'theresearchmode-glitch/pokelair-data', token = process.env.GH_TOKEN, now = Date.now(), dry = false, fast = process.env.FAST_DATA === '1'} = {}) {
  const api = async (p, o = {}) => { const r = await fetchImpl(`https://api.github.com/repos/${repo}/${p}`, {...o, headers: {Accept: 'application/vnd.github+json', 'User-Agent': 'nastyplot-catch-up', ...(token ? {Authorization: `Bearer ${token}`} : {})}, signal: AbortSignal.timeout(20000)});
    if (!r.ok) throw new Error(`${o.method || 'GET'} ${p}: HTTP ${r.status}`); return r.status === 204 || r.status === 201 ? null : r.json(); };
  const runs = async wf => (await api(`actions/workflows/${wf}/runs?branch=main&per_page=60`)).workflow_runs || [];
  const data = async b => { const c = (await api(`commits?sha=${b}&path=out/limitless.json&per_page=1`))[0]; return c ? {sha: c.sha, at: c.commit.committer.date} : null; };
  const [mainData, live, updates, tests, promotes, deploys] = await Promise.all([data('main'), data('live'), ...['update.yml', 'test.yml', 'promote.yml', 'deploy.yml'].map(runs)]);
  const a = decide({now, main: mainData, live, updates, tests, promotes, deploys, fast}); console.log(`catch-up: ${a.do}${a.wf ? ' ' + a.wf : ''}${a.id ? ' ' + a.id : ''} (${a.why})${dry ? ' [dry run]' : ''}`);
  if (a.stuck) console.log(`::warning::catch-up: ${a.why}`);
  if (dry) return a;
  if (a.do === 'dispatch') await api(`actions/workflows/${a.wf}/dispatches`, {method: 'POST', body: JSON.stringify({ref: 'main', ...(a.inputs ? {inputs: a.inputs} : {})})});
  if (a.do === 'rerun') await api(`actions/runs/${a.id}/rerun-failed-jobs`, {method: 'POST'});
  return a; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main({dry: process.argv.includes('--dry')});
