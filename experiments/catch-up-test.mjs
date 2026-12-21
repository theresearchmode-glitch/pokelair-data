// Catch-up (catch-up.mjs, Dec 21): the one thing it may do in each state of the data chain, and all the times it must do nothing.
// Run: node experiments/catch-up-test.mjs
import fs from 'node:fs'; import {decide, main} from '../catch-up.mjs';
let fails = 0, id = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const now = Date.parse('2026-12-22T18:00:00Z'), t = h => new Date(now - h * 36e5).toISOString(), bot = {triggering_actor: {login: 'github-actions[bot]'}}, sim = {triggering_actor: {login: 'someone'}};
// a run: started h hours ago, took len hours
const run = (h, conclusion, o = {}) => ({id: ++id, status: conclusion ? 'completed' : 'in_progress', conclusion, event: 'workflow_run', created_at: t(h), updated_at: t(h - (o.len ?? .3)), run_attempt: 1, ...o});
// a normal day whose data was saved h hours ago, then promoted and deployed; o changes any part
const day = (h, o = {}) => ({now, main: {sha: 'new', at: t(h)}, live: {sha: 'new', at: t(h)}, updates: [run(h + .3, 'success', {event: 'schedule', len: .4})], tests: [run(h - .1, 'success')], promotes: [run(h - .4, 'success', {len: .01})], deploys: [run(h - .41, 'success', {len: .1})], ...o});
const held = (h, o = {}) => day(h, {live: {sha: 'old', at: t(h + 24)}, promotes: [], deploys: [], ...o});
const is = (state, want, m, person) => { const a = decide(state), s = a.do + (a.wf ? ' ' + a.wf : '') + (a.id ? ' #' + a.id : ''); ok(s === want && !!a.stuck === !!person, `${m} -> ${s}${a.stuck ? ' (person)' : ''}${s === want ? '' : ' (wanted ' + want + ')'}`); return a; };
const U = 'dispatch update.yml', T = 'dispatch test.yml', D = 'dispatch deploy.yml', N = 'nothing';
console.log('\n== the data itself');
is(day(5), N, 'a normal day'); is(day(28), N, 'GitHub starts the daily job four hours late');
ok(is(day(31), U, 'no new data for 31 hours').inputs?.max_fetch === '40', 'and it reads the usual 40 events, not a person\'s 400');
is(day(31, {updates: [run(9, 'skipped'), run(5, 'skipped'), run(31.3, 'success')]}), U, 'skipped runs are not tries');
for (const c of ['failure', 'cancelled', 'timed_out']) { is(day(24, {updates: [run(2, c), run(24.3, 'success')]}), U, `the newest update ended ${c} without saving`);
  is(day(26, {updates: [run(2, c), run(4, c), run(26.3, 'success')]}), N, `two in a row ended ${c}`, 1); is(day(80, {updates: [run(30, c), run(60, c), run(80.3, 'success')]}), N, `and it stays stopped days later (${c})`, 1); }
is(day(24, {updates: [run(1, 'cancelled', {event: 'workflow_dispatch', ...sim}), run(24.3, 'success')]}), N, 'an update a person started and stopped: left alone');
{ const f = run(25, 'failure'), two = [run(2, 'failure'), run(4, 'failure'), run(26.3, 'success')]; is(held(26, {updates: two, tests: [f]}), `rerun #${f.id}`, 'two updates saved nothing, but older data still waits: move that first');
  is(held(26, {updates: two, tests: [{...f, run_attempt: 2}]}), N, 'and when that is stuck too', 1); is(day(26, {updates: two}), N, 'nothing left to move', 1); }
is(day(5, {updates: [run(5.3, 'failure', {len: .5})]}), N, 'an update that saved its data and failed only at the health check'); is(day(31, {updates: []}), U, 'no update on record');
is(day(24, {updates: [run(.2, null), run(24.3, 'success')]}), N, 'an update is running'); is(day(31, {updates: [run(7, null)]}), N, 'an update has hung for 7 hours', 1); is(held(9, {tests: [run(8, null, {status: 'waiting'})]}), N, 'a test has waited for 8 hours', 1);
is(day(5, {fast: true}), U, 'FAST_DATA: due after 3.5 hours'); is(day(3, {fast: true}), N, 'FAST_DATA: 3 hours old is fine');
console.log('\n== from main to live');
is(held(.2, {tests: []}), N, 'saved minutes ago: GitHub gets half an hour'); is(held(5, {tests: [run(20, 'success')]}), T, 'the data was never tested');
{ const f = run(4.6, 'failure'); is(held(5, {tests: [f]}), `rerun #${f.id}`, 'the data test failed once'); is(held(5, {tests: [{...f, run_attempt: 2}]}), N, 'the data test failed twice', 1); const c = run(4.6, 'cancelled'); is(held(5, {tests: [c]}), `rerun #${c.id}`, 'the data test was cancelled'); }
is(held(5, {tests: [run(3, 'failure', {event: 'push'}), run(4.6, 'success')]}), N, 'a code push failed its test and the data waits: for a person', 1);
is(day(5, {tests: [run(3, 'failure', {event: 'push'}), run(4.6, 'success')]}), N, 'a code push failed its test, the data is already live');
is(held(5, {tests: [run(3, 'failure', {event: 'workflow_dispatch', ...sim})]}), N, 'a test a person started failed: left alone');
{ const b = run(3, 'failure', {event: 'workflow_dispatch', ...bot}); is(held(5, {tests: [b]}), `rerun #${b.id}`, 'a test catch-up started failed once'); }
is(held(5, {tests: [run(.6, 'success')]}), N, 'the test passed minutes ago'); is(held(5), T, 'the test passed but promote never started: test again');
is(held(5, {tests: [run(3, 'success', {event: 'workflow_dispatch', ...bot}), run(4.9, 'success')]}), N, 'and once more is enough', 1);
{ const p = run(4.6, 'failure', {len: .01}); is(held(5, {promotes: [p]}), `rerun #${p.id}`, 'promote failed once'); is(held(5, {promotes: [{...p, run_attempt: 2}]}), N, 'promote failed twice', 1); is(held(5, {promotes: [run(28, 'failure')]}), T, 'an old promote failure is history'); }
is(held(5, {promotes: [run(4.6, 'success', {len: .01})]}), T, 'promote ran but moved nothing');
console.log('\n== from live to nastyplot.org');
is(day(5, {deploys: []}), D, 'promoted but never deployed'); is(day(5, {deploys: [run(28, 'failure')]}), D, 'only an old deploy on record'); is(day(.9, {deploys: []}), N, 'promoted minutes ago');
{ const d = run(4.5, 'failure'); is(day(5, {deploys: [d]}), `rerun #${d.id}`, 'deploy failed once'); is(day(5, {deploys: [{...d, run_attempt: 2}]}), N, 'deploy failed twice', 1); }
is(day(5, {deploys: [run(2, 'failure', {event: 'workflow_dispatch', ...sim}), run(4.5, 'success')]}), N, 'a rollback by hand failed: never run again by itself'); is(day(5, {deploys: [run(2, 'success', {event: 'workflow_dispatch', ...sim}), run(4.5, 'failure')]}), N, 'a rollback by hand worked: left as it is');
is(day(5, {deploys: [run(4.59, 'skipped', {len: .01})]}), N, 'deploys are switched off');
{ const d = run(4.5, 'failure'), sk = () => run(2, 'skipped', {len: .01}); is(day(5, {deploys: [sk(), d]}), `rerun #${d.id}`, 'a later skipped deploy does not hide a failed one'); is(day(5, {deploys: [sk()]}), D, 'nor a deploy that never started'); is(day(5, {deploys: [sk(), run(4.5, 'success')]}), N, 'nor does it undo a good one'); }
// however long a fault lasts, one day's data never gets more than two tries of a step (a week of checks, every 3 hours)
{ const s = held(1, {tests: [run(.9, 'failure')]}); let n = 0; for (let k = 0; k < 9; k++) { const a = decide({...s, now: now + k * 3 * 36e5}); if (a.do === 'rerun') { n++; s.tests[0] = {...s.tests[0], run_attempt: s.tests[0].run_attempt + 1}; } } ok(n === 1, `a test that always fails is run again once in a day (${n})`);
  const d = day(24); n = 0; for (let k = 0; k < 56; k++) { const at = now + k * 3 * 36e5, a = decide({...d, now: at}); if (a.do === 'dispatch') { n++; d.updates.push(run(-k * 3, 'cancelled')); } } ok(n === 2, `an update that always gets cancelled is started twice in a week (${n})`); }
// the calls it makes: one, to the right address, and none on a dry run
{ const calls = [], st = day(31), fetchImpl = async (u, o = {}) => { const p = u.split('/pokelair-data/')[1]; calls.push((o.method || 'GET') + ' ' + p + (o.body ? ' ' + o.body : '')); const w = /workflows\/(\w+)\.yml\/runs/.exec(p), c = /commits\?sha=(\w+)/.exec(p);
    return {ok: true, status: o.method ? 204 : 200, json: async () => c ? [{sha: st[c[1]].sha, commit: {committer: {date: st[c[1]].at}}}] : {workflow_runs: st[w[1] + 's']}}; }, posts = () => calls.filter(c => c.startsWith('POST')).join(), o = {fetchImpl, now, token: 'x', repo: 'theresearchmode-glitch/pokelair-data', fast: false};
  await main({...o, dry: true}); ok(!posts(), 'a dry run starts nothing');
  await main(o); ok(posts() === 'POST actions/workflows/update.yml/dispatches {"ref":"main","inputs":{"max_fetch":"40"}}', 'a real run starts one update on main');
  calls.length = 0; Object.assign(st, held(5, {tests: [run(4.6, 'failure', {id: 77})]})); await main(o); ok(posts() === 'POST actions/runs/77/rerun-failed-jobs', 'a re-run asks only for the failed jobs'); }
{ const Y = f => fs.readFileSync(new URL('../.github/workflows/' + f, import.meta.url), 'utf8'), u = Y('update.yml'); ok((u.match(/- cron:/g) || []).length === 1, 'the data update has one planned time; catch-up covers the rest');
  ok(['update', 'test', 'deploy'].every(f => /workflow_dispatch:/.test(Y(f + '.yml'))), 'all three can be started by catch-up'); ok(/max_fetch:/.test(u) && /MAX_FETCH: \$\{\{ inputs\.max_fetch \|\| '40' \}\}/.test(u), 'the update takes the number of events to read');
  ok(!/git push|contents: write/.test(Y('catch-up.yml').replace(/#.*$/gm, '')), 'catch-up cannot write to the code'); }
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
