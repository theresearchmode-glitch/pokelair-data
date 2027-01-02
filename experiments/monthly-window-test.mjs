// Jan 2, 2027: the monthly accuracy check in a new regulation's first weeks (monthly-check.mjs). On Jan 1 the last 30 days held every
// Reg M-D game, so the model had nothing to train on and the check crashed. Made-up games in a scratch folder; no network, no browser.
// Usage: node experiments/monthly-window-test.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawnSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const SCRIPT = process.env.MONTHLY || fileURLToPath(new URL('../monthly-check.mjs', import.meta.url)), day = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
let bad = 0; const ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) bad++; };
// per: games a day, for the days from `first` days ago to yesterday
const plan = (first, per, env = {CHECK_PLAN: '1'}) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-')); fs.mkdirSync(dir + '/out'); const events = [], m = [];
  for (let n = first; n >= 1; n--) { events.push(['e' + n, day(n)]); for (let i = 0; i < per; i++) m.push([0, 1, 1, events.length - 1]); }
  fs.writeFileSync(dir + '/out/matches.json', JSON.stringify({teams: [], events, m}));
  const r = spawnSync('node', [SCRIPT], {cwd: dir, encoding: 'utf8', timeout: 20000, env: {...process.env, CHECK_DAYS: '', ...env}}), o = r.stdout + r.stderr;
  const f = (o.match(/games from (\S+) \((\d+)\)/) || []), j = fs.existsSync(dir + '/out/monthly.json') ? JSON.parse(fs.readFileSync(dir + '/out/monthly.json', 'utf8')) : null; fs.rmSync(dir, {recursive: true, force: true});
  return {code: r.status, from: f[1], later: +f[2], train: m.filter(g => events[g[3]][1] < f[1]).length, json: j}; };
const a = plan(30, 300); ok(a.code === 0 && a.train >= 2000 && a.train < 2300 && a.later >= 500 && a.train + a.later === 9000, `a regulation 30 days old: the scored days start once 2,000 games are before them (${a.train} to train on, ${a.later} scored)`);
const b = plan(60, 300); ok(b.code === 0 && b.from === day(30), `an older regulation: the last 30 days, as always (from ${b.from})`);
const c = plan(30, 70, {}); ok(c.code === 0 && c.json && c.json.skipped === true, `too few games to train on and score: an honest skip, no crash (${JSON.stringify(c.json)})`);
const d = plan(5, 20, {}); ok(d.code === 0 && d.json && d.json.skipped === true, `a regulation five days old: a skip (${JSON.stringify(d.json)})`);
console.log(bad ? `monthly-window-test: ${bad} FAILED` : 'monthly-window-test: ALL PASSED'); process.exit(bad ? 1 : 0);
