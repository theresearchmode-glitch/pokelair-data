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
// three sound models that order teams differently: every third game is decided by one of them, so each calls about 2 in 3 games right
const alt = k => model({mons: k ? Object.fromEntries(names.map((n, i) => [n, +Math.sin(i * k + k).toFixed(4)])) : model().mons}), KS = [0, 2.3, 4.7], TR = KS.map(k => { const m = alt(k).mons; return t => t.split('|').reduce((a, n) => a + m[n], 0); });
const GM = Array.from({length: 2100}, (_, i) => { const a = i % 210, b = (i * 7 + 3 + Math.floor(i / 210)) % 210, st = TR[i % 3]; return [a, b, st(teams[a]) > st(teams[b]) ? 1 : 0, 0]; }).filter(g => g[0] !== g[1]);
const games = d => fs.writeFileSync(T + '/out/matches.json', JSON.stringify({updated: `2026-12-${d}T09:00:00Z`, reg: 'M-D', teams, m: GM}));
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
{ reset(model()); const f = () => alt(2.3); let r = day(21, f()); ok(r.code === 1 && r.m.updated.startsWith('2026-12-20'), 'reordered once: refused'); r = day(22, f()); ok(r.code === 1, 'twice: refused');
  r = day(23, f()); ok(r.code === 0 && r.m.updated.startsWith('2026-12-23'), 'three runs in a row the same way: taken (no deadlock)'); }
{ reset(model()); const c = [day(21, alt(2.3)), day(22, alt(4.7)), day(23, alt(2.3)), day(24, alt(4.7))].map(r => r.code);
  ok(c.every(x => x === 1), `a sound model that orders teams differently every day is never taken (${c.join()})`); }

{ const worse = () => model({eval: {calibrated_logloss: {with_sets: .6955 - .005}}}); reset(model({eval: {calibrated_logloss: {with_sets: .68}}})); const c = [21, 22, 23].map(d => day(d, worse())); ok(c.map(r => r.code).join() === '1,1,0' && c[2].m.updated.startsWith('2026-12-23'), 'a little less accurate than one lucky day: refused twice, then taken');
  const small = () => { const m = model(); for (const n of names.slice(200)) delete m.mons[n]; return m; }; reset(model()); const k = [21, 22, 23].map(d => day(d, small()).code); ok(k.join() === '1,1,0', 'a lasting drop in Pokémon is taken on the third day too');
  reset(model()); const z = [21, 22, 23, 24].map(d => day(d, model({eval: {calibrated_logloss: {with_sets: .6999}}})).code); ok(z.every(x => x === 1), 'worse than a coin flip is never taken, however long it lasts');
  reset(model()); const m = [21, 22, 23, 24].map(d => day(d, model({team: {noMega: .4, protectLow: -.1}})).code); ok(m.every(x => x === 1), 'nor is a clear reward for having no Mega'); }
{ reset(model()); const f = () => alt(2.3); let r; const seen = []; for (const d of [21, 23, 25]) { r = day(d, f()); seen.push(r.code); if (r.code) { const kept = JSON.parse(JSON.stringify(prev)), at = kept.updated; fs.writeFileSync(T + '/out/model.json', JSON.stringify(kept)); games(d + 1); fs.writeFileSync(T + '/prev.json', JSON.stringify(kept));
      const q = spawnSync(process.execPath, [path.join(ROOT, 'model-guard.mjs')], {cwd: T, encoding: 'utf8', env: {...process.env, GUARD_PREV: T + '/prev.json', GUARD_STATE: T + '/state.json'}}); if (q.status !== 0 || !/no new model today/.test(q.stdout) || rd('out/model.json').updated !== at) seen.push('bad'); } }
  ok(seen.join() === '1,1,0', `a day without a new model in between does not wipe the count (${seen.join()})`); }

console.log('\n== a model that is wrong in itself');
{ const base = model(), st = t => t.split('|').reduce((a, n) => a + base.mons[n], 0), real = d => fs.writeFileSync(T + '/out/matches.json', JSON.stringify({updated: `2026-12-${d}T09:00:00Z`, reg: 'M-D', teams, m: Array.from({length: 2000}, (_, i) => { const a = i % 210, b = (i * 7 + 3) % 210; return [a, b, (st(teams[a]) > st(teams[b])) === (i % 10 < 6) ? 1 : 0, 0]; })}));
  const go = (d, m) => { m.updated = `2026-12-${d}T10:00:00Z`; real(d); fs.writeFileSync(T + '/out/model.json', JSON.stringify(m)); fs.writeFileSync(T + '/prev.json', JSON.stringify(prev)); const r = spawnSync(process.execPath, [path.join(ROOT, 'model-guard.mjs')], {cwd: T, encoding: 'utf8', env: {...process.env, GUARD_PREV: T + '/prev.json', GUARD_STATE: T + '/state.json'}}); prev = rd('out/model.json'); return {code: r.status, out: r.stdout, m: prev}; };
  reset(empty()); let c = [20, 21, 22, 23].map(d => go(d, flip(model()))); ok(c.every(r => r.code === 1 && !r.m.ships && /pick the winner in only/.test(r.out)), 'a first model with every number reversed never turns on');
  reset(model()); c = [21, 22, 23, 24].map(d => go(d, flip(model()))); ok(c.every(r => r.code === 1 && r.m.updated.startsWith('2026-12-20')), 'and never replaces a working one, however many days it repeats');
  reset(empty()); c = [20, 21, 22].map(d => go(d, model())); ok(c.every(r => r.code === 0) && c[2].m.ships, 'the same games with the right numbers turn on after three days'); }
{ reset(empty()); day(20, model()); day(21, model()); const r = day(22, alt(2.3)); ok(!r.m.ships && /qualified 1 of 3/.test(r.out), 'a first model that suddenly orders teams differently starts the count again'); }
{ const zero = () => model({mons: Object.fromEntries(names.map(n => [n, 0])), pairs: {}}); reset(empty()); let c = [20, 21, 22, 23].map(d => day(d, zero())); ok(c.every(r => r.code === 1 && !r.m.ships && /only 0 games/.test(r.out)), 'a model with every number at zero never turns on');
  reset(model()); c = [21, 22, 23, 24].map(d => day(d, zero())); ok(c.every(r => r.code === 1 && r.m.updated.startsWith('2026-12-20')), 'and never replaces a working one');
  reset(empty()); day(20, model()); day(21, model()); const kept = JSON.parse(JSON.stringify(prev)); fs.writeFileSync(T + '/out/model.json', JSON.stringify(kept)); games(22); fs.writeFileSync(T + '/prev.json', JSON.stringify(kept));
  const q = spawnSync(process.execPath, [path.join(ROOT, 'model-guard.mjs')], {cwd: T, encoding: 'utf8', env: {...process.env, GUARD_PREV: T + '/prev.json', GUARD_STATE: T + '/state.json'}}), r = day(23, model()); ok(q.status === 0 && r.m.ships, 'model.mjs crashing one day does not wipe two good days'); }

console.log('\n== broken files never get through');
{ const raw = (now, before, m = true) => { if (m) games(21); else fs.rmSync(T + '/out/matches.json', {force: true}); fs.writeFileSync(T + '/out/model.json', now); fs.writeFileSync(T + '/prev.json', before); fs.rmSync(T + '/state.json', {force: true});
    const r = spawnSync(process.execPath, [path.join(ROOT, 'model-guard.mjs')], {cwd: T, encoding: 'utf8', env: {...process.env, GUARD_PREV: T + '/prev.json', GUARD_STATE: T + '/state.json'}}); return {code: r.status, m: rd('out/model.json')}; };
  const good = JSON.stringify(model()), next = JSON.stringify(model({updated: '2026-12-21T10:00:00Z'})), cut = next.slice(0, 900);
  let r = raw(cut, good); ok(r.code === 1 && r.m.ships && r.m.updated.startsWith('2026-12-20'), "a cut-off file today: yesterday's model stays");
  r = raw(cut, JSON.stringify(empty())); ok(r.code === 1 && !r.m.ships && !Object.keys(r.m.mons).length, 'a cut-off file and no working model: the empty not-ready file');
  r = raw(JSON.stringify(model({mons: {Mon000: 1}, calib: 9})), cut); ok(r.code === 1 && !r.m.ships, "a cut-off committed file does not let a bad model through");
  r = raw(JSON.stringify(flip(model({updated: '2026-12-21T10:00:00Z'}))), good, false); ok(r.code === 1 && r.m.updated.startsWith('2026-12-20'), 'no match file to check against: refused');
  { const full = GM.slice(); GM.length = 0; r = raw(JSON.stringify(flip(model({updated: '2026-12-21T10:00:00Z'}))), good); GM.push(...full); ok(r.code === 1 && r.m.updated.startsWith('2026-12-20'), 'a match file with no games in it: refused'); }
  r = raw(JSON.stringify({...model(), mons: {a: 1}, team: null, dist: 5, eval: null, calib: 'x'}), good); ok(r.code === 1 && r.m.updated.startsWith('2026-12-20'), 'a file with the wrong shape: refused'); }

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
