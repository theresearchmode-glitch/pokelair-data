// Catch-up (catch-up.mjs, Dec 21): the one thing it may do in each state of the data chain, and all the times it must do nothing.
// Run: node experiments/catch-up-test.mjs
import fs from 'node:fs'; import {decide, main} from '../catch-up.mjs';
let fails = 0, id = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const now = Date.parse('2026-12-22T18:00:00Z'), t = h => new Date(now - h * 36e5).toISOString();
// a run: started h hours ago, took len hours
const run = (h, conclusion, o = {}) => ({id: ++id, status: conclusion ? 'completed' : 'in_progress', conclusion, event: 'workflow_run', created_at: t(h), updated_at: t(h - (o.len ?? .4)), run_attempt: 1, ...o});
const go = (updates, tests = [], promotes = [], deploys = [], o = {}) => decide({now, updates, tests, promotes, deploys, ...o}), says = a => a.do + (a.wf ? ' ' + a.wf : '') + (a.id ? ' #' + a.id : '');
const is = (a, want, m) => ok(says(a) === want, `${m} -> ${says(a)}${says(a) === want ? '' : ' (wanted ' + want + ')'}`);
const chain = h => [[run(h, 'success')], [run(h - .4, 'success')], [run(h - .8, 'success', {len: .01})], [run(h - .82, 'success', {len: .1})]];
is(go(...chain(5)), 'nothing', 'a normal day');
is(go(...chain(26)), 'dispatch update.yml', 'the daily update is late');
is(go([run(9, 'skipped'), run(5, 'skipped'), run(1, 'skipped'), ...chain(26)[0]], ...chain(26).slice(1)), 'dispatch update.yml', 'skipped times do not count as an update');
is(go([run(2, 'failure'), ...chain(26)[0]], ...chain(26).slice(1)), 'dispatch update.yml', 'the update failed once');
{ const a = go([run(2, 'failure'), run(4, 'failure'), ...chain(26)[0]], ...chain(26).slice(1)); is(a, 'nothing', 'the update failed twice'); ok(a.stuck === true, 'and it says a person is needed'); }
is(go([run(.2, null), ...chain(26)[0]], ...chain(26).slice(1)), 'nothing', 'an update is running');
is(go(chain(5)[0], [run(4.6, null)]), 'nothing', 'a test is running');
is(go(chain(5)[0], [run(20, 'success')], [], []), 'dispatch test.yml', 'the update was never tested');
is(go([run(.6, 'success')], [run(20, 'success')]), 'nothing', 'the update finished minutes ago: GitHub gets half an hour to start the test');
{ const T = run(4.6, 'failure'); is(go(chain(5)[0], [T]), `rerun #${T.id}`, 'the data test failed once'); is(go(chain(5)[0], [{...T, run_attempt: 2}]), 'nothing', 'the data test failed twice'); }
is(go(chain(5)[0], [run(3, 'failure', {event: 'push'}), run(4.6, 'success')]), 'nothing', 'a code push failed its test: never re-run');
is(go(chain(5)[0], [run(3, 'success', {event: 'push'}), run(4.6, 'failure')], [run(2.5, 'success')], [run(2.4, 'success')]), 'nothing', 'a passed code push after a failed data test');
{ const C = chain(5), P = run(4.2, 'failure'); is(go(C[0], C[1], [P], []), `rerun #${P.id}`, 'promote failed once'); is(go(C[0], C[1], [run(4.2, 'success')], [run(4.1, 'failure', {run_attempt: 2})]), 'nothing', 'deploy failed twice');
  const D = run(4.1, 'failure'); is(go(C[0], C[1], [run(4.2, 'success')], [D]), `rerun #${D.id}`, 'deploy failed once');
  is(go(C[0], C[1], [run(4.2, 'success')], [run(30, 'failure')]), 'nothing', 'an old deploy failure is history'); }
is(go(...chain(5), {fast: true}), 'dispatch update.yml', 'FAST_DATA: due after 3.5 hours'); is(go(...chain(3), {fast: true}), 'nothing', 'FAST_DATA: 3 hours old is fine');
is(go([]), 'dispatch update.yml', 'no update on record');
// the calls it makes: one, to the right address, and none on a dry run
{ const calls = [], lists = {update: chain(26)[0], test: chain(26)[1], promote: [], deploy: []}, fetchImpl = async (u, o = {}) => { calls.push((o.method || 'GET') + ' ' + u.split('/actions/')[1] + (o.body ? ' ' + o.body : '')); const w = /workflows\/(\w+)\.yml\/runs/.exec(u); return {ok: true, status: o.method ? 204 : 200, json: async () => ({workflow_runs: w ? lists[w[1]] : []})}; };
  await main({fetchImpl, now, token: 'x', dry: true}); ok(!calls.some(c => c.startsWith('POST')), 'a dry run starts nothing');
  await main({fetchImpl, now, token: 'x'}); ok(calls.filter(c => c.startsWith('POST')).join() === 'POST workflows/update.yml/dispatches {"ref":"main"}', 'a real run starts one update on main');
  calls.length = 0; lists.update = chain(5)[0]; lists.test = [run(4.6, 'failure', {id: 77})]; await main({fetchImpl, now, token: 'x'}); ok(calls.filter(c => c.startsWith('POST')).join() === 'POST runs/77/rerun-failed-jobs', 'a re-run asks only for the failed jobs'); }
{ const Y = f => fs.readFileSync(new URL('../.github/workflows/' + f, import.meta.url), 'utf8'), u = Y('update.yml'); ok((u.match(/- cron:/g) || []).length === 1, 'the data update has one planned time; catch-up covers the rest');
  ok(/workflow_dispatch:/.test(u) && /workflow_dispatch:/.test(Y('test.yml')), 'both can be started by hand or by catch-up'); ok(!/git push|contents: write/.test(Y('catch-up.yml').replace(/#.*$/gm, '')), 'catch-up cannot write to the code'); }
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
