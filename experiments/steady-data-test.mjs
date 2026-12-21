// The daily data job without false alarms (Dec 21): the model guard's first-model rule and way out of a reorder deadlock, the health
// check's kept-model rule, and the data watch (checks that follow the metagame are reported on a new day, too many at once hold the data).
// Run: node experiments/steady-data-test.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url))), T = fs.mkdtempSync(path.join(os.tmpdir(), 'steady-'));
let fails = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const names = Array.from({length: 240}, (_, i) => 'Mon' + String(i).padStart(3, '0'));
const model = (o = {}) => ({reg: 'M-D', updated: '2026-12-20T10:00:00Z', ships: true, games: 4500, events: 40, v: 3, calib: .95, dist: {q: Array.from({length: 101}, (_, i) => i / 100)}, team: {noMega: -.3, protectLow: -.1},
  mons: Object.fromEntries(names.map((n, i) => [n, +Math.sin(i * 1.7).toFixed(4)])), pairs: {}, sets: {'Mon000@X': .1}, sixes: {a: 1}, ctr: {b: 1}, eval: {calibrated_logloss: {with_sets: .688}}, ...o});
const empty = (o = {}) => model({ships: false, mons: {}, pairs: {}, sets: {}, team: {}, dist: null, sixes: undefined, ctr: undefined, ...o});
fs.mkdirSync(T + '/out', {recursive: true});
const teams = Array.from({length: 210}, (_, i) => [0, 1, 2, 3, 4, 5].map(k => names[(i + k * 31) % 240]).sort().join('|'));
const games = d => fs.writeFileSync(T + '/out/matches.json', JSON.stringify({updated: `2026-12-${d}T09:00:00Z`, reg: 'M-D', teams, m: teams.map((_, i) => [i, (i + 1) % 210, 1, 0])}));
const rd = f => JSON.parse(fs.readFileSync(path.join(T, f), 'utf8'));
let prev = empty({updated: '2026-12-19T10:00:00Z'});
const reset = p => { prev = p; fs.rmSync(T + '/state.json', {force: true}); };
const day = (d, m, gamesDay = d) => { games(gamesDay); m.updated = `2026-12-${d}T10:00:00Z`; fs.writeFileSync(T + '/out/model.json', JSON.stringify(m)); fs.writeFileSync(T + '/prev.json', JSON.stringify(prev));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'model-guard.mjs')], {cwd: T, encoding: 'utf8', env: {...process.env, GUARD_PREV: T + '/prev.json', GUARD_STATE: T + '/state.json'}});
  prev = rd('out/model.json'); return {code: r.status, out: r.stdout + r.stderr, m: prev}; };
const flip = m => ({...m, mons: Object.fromEntries(Object.entries(m.mons).map(([k, v]) => [k, -v]))});

console.log('\n== the first model of a regulation');
{ let r = day(20, model()); ok(r.code === 0 && !r.m.ships && /qualified 1 of 3/.test(r.out), 'day 1: qualifies, not on yet, and the run is healthy (exit 0)');
  ok(!Object.keys(r.m.mons).length && !Object.keys(r.m.sets).length && r.m.dist === null && !('sixes' in r.m) && !('ctr' in r.m), 'the not-ready file holds no model numbers at all');
  ok(r.m.updated.startsWith('2026-12-20'), "the not-ready file carries the day's date, so nothing reads as stale");
  r = day(20, model()); ok(/qualified 1 of 3/.test(r.out), 'a second run on the same day does not count twice');
  r = day(21, model()); ok(!r.m.ships, 'day 2: still not on');
  r = day(22, model()); ok(r.code === 0 && r.m.ships && Object.keys(r.m.mons).length === 240 && r.m.sixes, 'day 3 in a row: the model is kept whole and turns on'); }
{ reset(empty()); day(20, model()); day(21, model()); let r = day(22, empty()); ok(r.code === 0 && !r.m.ships, 'a day that does not ship is healthy');
  r = day(23, model()); ok(/qualified 1 of 3/.test(r.out) && !r.m.ships, 'and the count starts again');
  r = day(24, model({team: {noMega: .04, protectLow: -.1}})); ok(r.code === 0 && !r.m.ships && /noMega/.test(r.out), 'a model that rewards having no Mega does not qualify');
  r = day(25, model()); ok(/qualified 1 of 3/.test(r.out), 'and that resets the count too');
  r = day(26, model({mons: {Mon000: 1}})); ok(r.code === 1 && !r.m.ships && !Object.keys(r.m.mons).length, 'a broken first model fails the step and is never saved as working'); }
{ reset(empty()); day(20, model()); day(21, model(), 20); let r = day(22, model(), 20); ok(r.code === 0 && !r.m.ships && /qualified 1 of 3/.test(r.out), 'the same match data trained again on later days counts once');
  r = day(22, model()); ok(/qualified 2 of 3/.test(r.out), 'one missed day between two data days keeps the count');
  r = day(26, model()); ok(!r.m.ships && /qualified 1 of 3/.test(r.out), 'a longer gap starts it again'); }

console.log('\n== a working model');
{ const good = model({updated: '2026-12-19T10:00:00Z'}); reset(good); let r = day(20, model()); ok(r.code === 0 && r.m.updated.startsWith('2026-12-20'), 'a steady new model is taken the same day');
  r = day(21, empty()); ok(r.code === 1 && r.m.ships && r.m.updated.startsWith('2026-12-20'), 'a day that does not ship keeps the working one');
  r = day(22, model({mons: Object.fromEntries(names.slice(0, 200).map(n => [n, .1]))})); ok(r.code === 1 && /only 200/.test(r.out) && r.m.updated.startsWith('2026-12-20'), 'losing more than 10% of its Pokémon is refused');
  r = day(23, model({eval: {calibrated_logloss: {with_sets: .6925}}})); ok(r.code === 0, 'log-loss up by less than 0.005 is fine');
  r = day(24, model({eval: {calibrated_logloss: {with_sets: .6999}}})); ok(r.code === 1, 'log-loss at a coin flip is refused'); }
{ reset(model()); const f = () => flip(model()); let r = day(21, f()); ok(r.code === 1 && r.m.updated.startsWith('2026-12-20'), 'reordered once: refused'); r = day(22, f()); ok(r.code === 1, 'twice: refused');
  r = day(23, f()); ok(r.code === 0 && r.m.updated.startsWith('2026-12-23'), 'three runs in a row the same way: taken (no deadlock)'); }
{ reset(model()); const mix = k => model({mons: Object.fromEntries(names.map((n, i) => [n, +Math.sin(i * k + k).toFixed(4)]))}); const c = [day(21, mix(2.3)), day(22, mix(3.1)), day(23, mix(4.7)), day(24, mix(5.9))].map(r => r.code);
  ok(c.every(x => x === 1), `a model that jumps around differently every day is never taken (${c.join()})`); }

console.log('\n== health: a kept model is not an alarm');
{ const src = fs.readFileSync(path.join(ROOT, 'health.mjs'), 'utf8'), H = fs.mkdtempSync(path.join(os.tmpdir(), 'steady-h-')); fs.mkdirSync(H + '/out');
  const w = (f, o) => fs.writeFileSync(path.join(H, 'out', f), JSON.stringify(o)); w('reg.json', {id: 'M-D', since: '2026-12-02', checked: '2026-12-21'}); w('skips.json', {runs: [{day: '2026-12-20', steps: ['new model', 'events']}, {day: '2026-12-21', steps: ['new model', 'events']}]});
  const go = m => { w('model.json', m); const r = spawnSync(process.execPath, [path.join(ROOT, 'health.mjs'), '--root=' + H, '--now=2026-12-21'], {encoding: 'utf8', env: {...process.env, GITHUB_STEP_SUMMARY: '', HEALTH_REPORT: ''}}); return r.stdout; };
  const big = d => model({updated: d + 'T10:00:00Z', pad: 'x'.repeat(6000)});
  let o = go(big('2026-12-18')); ok(!/"new model" step was skipped/.test(o) && !/Win model: data from/.test(o), 'a working model kept 3 days: no alarm'); ok(/"events" step was skipped two days in a row/.test(o), 'another step skipped two days in a row still alarms');
  o = go(big('2026-12-10')); ok(/"new model" step was skipped/.test(o) && /Win model: data from 2026-12-10/.test(o), 'kept 11 days: both alarms');
  o = go({...big('2026-12-21'), ships: false}); ok(/"new model" step was skipped/.test(o), 'no working model and the step fails two days: alarm');
  ok(src.includes("'Win model', 7") && fs.readFileSync(path.join(ROOT, 'app/src/app/43-data-health.js'), 'utf8').includes("'Win model', 7"), "the page's note and the daily check use the same limit"); fs.rmSync(H, {recursive: true, force: true}); }

console.log('\n== data watch');
{ const F = path.join(T, 'watch.jsonl'), mod = path.join(ROOT, 'app/test/data-watch.mjs'), env = f => ({...process.env, GITHUB_STEP_SUMMARY: '', DATA_WATCH: f});
  const miss = (f, list) => spawnSync(process.execPath, ['--input-type=module', '-e', `import {watched} from ${JSON.stringify('file://' + mod)}; console.log(${JSON.stringify(list)}.map(m => watched(m)).join())`], {encoding: 'utf8', env: env(f)}).stdout.trim().split('\n').pop();
  const gate = () => spawnSync(process.execPath, [mod, 'gate'], {encoding: 'utf8', env: env(F)}).status;
  ok(miss('', ['a']) === 'false', 'frozen data (DATA_WATCH not set): a miss still counts as a failure'); ok(gate() === 0, 'no misses: the gate passes');
  ok(miss(F, ['cores: 7 pairs', 'cores: 6 pairs']) === 'true,true' && gate() === 0, "today's data: a miss is reported, not failed");
  miss(F, 'abcdefg'.split('').map(x => 'check ' + x)); ok(gate() === 0, '8 different misses: still passes (the same check at two widths counts once)');
  miss(F, ['check h']); ok(gate() === 1, '9 different misses: the data is held');
  const y = fs.readFileSync(path.join(ROOT, '.github/workflows/test.yml'), 'utf8'); ok(y.split('DATA_WATCH: ').length === 2 && y.indexOf('DATA_WATCH: ') > y.indexOf("name: data checks (today's data)") && y.indexOf('data-watch.mjs gate') > 0, 'only the job on today\'s data uses it, and it ends with the gate'); }
fs.rmSync(T, {recursive: true, force: true});
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
