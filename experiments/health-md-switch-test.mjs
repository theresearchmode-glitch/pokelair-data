// Fail-first test for Job 93: health.mjs must not false-alarm on Reg M-D switch night (Dec 2)
// or Day 15+ (Dec 16) for:
//   1. reg-guard-exempt multi-reg byReg files (ratings_log.json, scoreboard.json) still carrying reg:"M-C"
//   2. paused op.gg source (meta_ingame.json emptied by reg-guard, perf.json without ingame)
// While STILL failing if a non-exempt M-C file leaks into out/.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {guardOut} from '../reg-guard.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function makeBase(day) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'health-md-'));
  fs.mkdirSync(path.join(d, 'out', 'split'), {recursive: true});
  fs.mkdirSync(path.join(d, 'data'), {recursive: true});
  const iso = `${day}T03:00:00Z`;
  // Fresh index.json (1 day old) and calendar.json with upcoming event
  fs.writeFileSync(path.join(d, 'data', 'index.json'), JSON.stringify({tournaments: {t1: {d: iso}}}));
  fs.writeFileSync(path.join(d, 'out', 'calendar.json'), JSON.stringify({checked: iso, updated: iso, note: 'fixture calendar', ev: [{s: '2027-01-10', e: '2027-01-12', n: 'Regional Championship Fixture', loc: 'Test City, USA', pad: 'x'.repeat(200)}]}));
  fs.writeFileSync(path.join(d, 'out', 'split', 'index.json'), JSON.stringify({made: iso, sizes: {results: 1000}, split: {}})); /* main's health.mjs dates it by 'made' (merge into main, Nov 29) */
  fs.writeFileSync(path.join(d, 'out', 'regstate.json'), JSON.stringify({reg: 'M-D', updated: iso, day: 1}));
  fs.writeFileSync(path.join(d, 'out', 'info.json'), JSON.stringify({reg: 'M-D', updated: iso, mv: {}, N: 0})); /* main's health.mjs also checks regstate, info and matches */
  // M-C files before switch (including byReg ratings_log & scoreboard)
  fs.writeFileSync(path.join(d, 'out', 'reg.json'), JSON.stringify({id: 'M-D', name: 'Reg M-D', since: '2026-12-02', sd: 'gen9championsvgc2026regmd', site: 'M-D', switched: '2026-12-02', checked: day}));
  fs.writeFileSync(path.join(d, 'out', 'ratings_log.json'), JSON.stringify({reg: 'M-C', updated: iso, byReg: {'M-C': [{d: '2026-11-28', r: {}}]}}));
  fs.writeFileSync(path.join(d, 'out', 'scoreboard.json'), JSON.stringify({reg: 'M-C', updated: iso, today: null, byReg: {'M-C': []}, history: []}));
  // Seed non-exempt M-C files so guardOut empties them to M-D day-one empty state
  for (const f of ['matches.json', 'limitless.json', 'meta_tour.json', 'teams.json', 'history.json', 'model.json', 'meta_ingame.json', 'meta_ladder.json', 'events.json', 'official.json', 'perf.json', 'practice.json', 'weekly.json', 'track.json', 'sources.json', 'crosscheck.json']) {
    fs.writeFileSync(path.join(d, 'out', f), JSON.stringify({reg: 'M-C', updated: '2026-11-28T00:00:00Z'}));
  }
  guardOut({outDir: path.join(d, 'out'), regFile: path.join(d, 'out', 'reg.json'), log: () => {}});
  // Stamp emptied files' updated field to the simulated day (as if guardOut ran on that day)
  for (const f of fs.readdirSync(path.join(d, 'out'))) {
    if (!f.endsWith('.json') || f === 'reg.json' || f === 'calendar.json') continue;
    const fp = path.join(d, 'out', f);
    const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (j.updated) { j.updated = iso; fs.writeFileSync(fp, JSON.stringify(j)); }
  }
  return d;
}

const runH = (dir, day) => {
  const r = spawnSync('node', [path.join(ROOT, 'health.mjs'), `--root=${dir}`, `--now=${day}`], {
    env: {...process.env, GITHUB_STEP_SUMMARY: '', HEALTH_REPORT: ''}, encoding: 'utf8'
  });
  const out = (r.stdout || '') + (r.stderr || '');
  const errs = out.split('\n').filter(l => l.startsWith('::error::'));
  return {rc: r.status, errs};
};

// 1. Switch day (Dec 2, Day 1): reg-guard-emptied M-D + exempt byReg ratings_log/scoreboard + emptied meta_ingame -> exit 0
{
  const d = makeBase('2026-12-02');
  const r = runH(d, '2026-12-02');
  ok(r.rc === 0 && r.errs.length === 0, `1. Switch day (2026-12-02) after reg-guard: exit=${r.rc}, errs=${r.errs.length}${r.errs.length ? ' (' + r.errs.join(' | ') + ')' : ''}`);
  fs.rmSync(d, {recursive: true, force: true});
}

// 2. Day 15 (Dec 16, steady state): populated M-D files EXCEPT paused op.gg (meta_ingame empty, perf.ingame absent) -> exit 0
{
  const d = makeBase('2026-12-16');
  const iso = '2026-12-16T03:00:00Z';
  const pad = 'x'.repeat(60000);
  const w = (f, obj) => fs.writeFileSync(path.join(d, 'out', f), JSON.stringify(obj));
  const mons12 = Array.from({length: 12}, (_, i) => ({n: 'Mon' + i}));
  w('limitless.json', {reg: 'M-D', updated: iso, teams: 200, adj: {rows: mons12}, results: {mons: {}, pad}});
  w('meta_tour.json', {reg: 'M-D', updated: iso, top: mons12, pad: pad.slice(0, 6000)});
  w('teams.json', {reg: 'M-D', updated: iso, teams: Array.from({length: 6}, () => ({})), pad: pad.slice(0, 3000)});
  w('history.json', {reg: 'M-D', updated: iso, days: [{d: '2026-12-15'}, {d: '2026-12-16'}], pad: pad.slice(0, 2000)});
  w('model.json', {reg: 'M-D', updated: iso, mons: {Garchomp: 0.1}, pad: pad.slice(0, 6000)});
  // meta_ingame.json stays emptied (op.gg paused since Nov 18)
  w('meta_ladder.json', {reg: 'M-D', updated: iso, month: '2026-12', top: mons12, pad: pad.slice(0, 6000)});
  w('events.json', {reg: 'M-D', updated: iso, events: Array.from({length: 6}, () => ({})), pad: pad.slice(0, 12000)});
  w('official.json', {reg: 'M-D', updated: iso, events: [], pad: pad.slice(0, 2000)});
  w('perf.json', {reg: {id: 'M-D'}, updated: iso, tour: {updated: iso}, adj: {updated: iso}, smogon: {updated: iso}, ladder: {updated: iso}, outside: {lists: []}, pad: pad.slice(0, 6000)});
  w('practice.json', {reg: 'M-D', updated: iso, rounds: Array.from({length: 25}, () => ({})), pad: pad.slice(0, 6000)});
  w('weekly.json', {reg: 'M-D', v: 1, updated: iso, pad: pad.slice(0, 400)});
  w('track.json', {reg: 'M-D', v: 1, updated: iso, pad: pad.slice(0, 400)});
  w('sources.json', {reg: 'M-D', updated: iso, pad: pad.slice(0, 400)});
  w('crosscheck.json', {reg: 'M-D', updated: iso, checks: [], pad: pad.slice(0, 400)});
  w('ratings_log.json', {reg: 'M-D', updated: iso, byReg: {'M-D': [{d: '2026-12-16'}]}, pad: pad.slice(0, 400)});
  w('scoreboard.json', {reg: 'M-D', updated: iso, byReg: {'M-D': []}, pad: pad.slice(0, 400)});
  const r = runH(d, '2026-12-16');
  ok(r.rc === 0 && r.errs.length === 0, `2. Day 15 (2026-12-16, steady state, op.gg still paused): exit=${r.rc}, errs=${r.errs.length}${r.errs.length ? ' (' + r.errs.join(' | ') + ')' : ''}`);
  fs.rmSync(d, {recursive: true, force: true});
}

// 3. Guard check: a leaked non-exempt M-C file MUST still fail
{
  const d = makeBase('2026-12-02');
  fs.writeFileSync(path.join(d, 'out', 'limitless.json'), JSON.stringify({reg: 'M-C', updated: '2026-12-02T03:00:00Z', teams: 100, adj: {}, results: {}}));
  const r = runH(d, '2026-12-02');
  ok(r.rc === 1 && r.errs.some(e => /limitless\.json wrong regulation \(M-C, expected M-D\)/.test(e)), `3. Leaked M-C limitless.json still fails: exit=${r.rc}`);
  fs.rmSync(d, {recursive: true, force: true});
}

console.log(`health-md-switch-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
