// Job 102 fail-first test: verifies that failed downloads in update.mjs (paths a & b)
// and partial outages in official.mjs do NOT stamp stale out/*.json files with today's
// 'updated' date, and DO record the failure in out/skips.json via skip.mjs.
// Uses local HTTP servers + closed port only (no real network).
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {activeReg, inRegWindow} from '../formats.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OLD_ISO = '2026-11-20T00:00:00.000Z';
const OLD_DAY = '2026-11-20';
const TODAY = new Date().toISOString().slice(0, 10);
// The "recent event" must fall inside the active regulation's window, or official.mjs rightly ignores it (Dec 2: on M-C's
// last day an event dated today counts for M-D, so the test lost its event). Today if it is in the window, else the latest day that is.
// official.mjs reads the regulation from its workspace's out/reg.json. The official-event fixtures pin Reg M-C there (a regulation
// whose official-events id is set; M-D's stays null until its pages exist, reg-profile-test), and this test reads the same file.
const NO_REG = path.join(os.tmpdir(), 'stale-date-reg-mc.json');
fs.writeFileSync(NO_REG, JSON.stringify({id: 'M-C', name: 'Reg M-C', since: '2026-09-01', sd: 'gen9championsvgc2026regmc'}));
const ACT_ID = activeReg(NO_REG).id;
const RECENT_DAY = (() => { const act = activeReg(NO_REG); const d = new Date(TODAY + 'T12:00:00Z');
  for (let i = 0; i < 400; i++, d.setUTCDate(d.getUTCDate() - 1)) { const s = d.toISOString().slice(0, 10); if (inRegWindow(s, act)) return s; }
  return TODAY; })();
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function runNode(script, opts) {
  return new Promise((res, rej) => {
    const child = spawn('node', [script], {cwd: opts.cwd, env: opts.env, stdio: ['ignore', 'pipe', 'pipe']});
    let stdout = '', stderr = '';
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    const to = setTimeout(() => { child.kill('SIGKILL'); rej(new Error('timeout')); }, opts.timeout || 15000);
    child.on('close', status => { clearTimeout(to); res({status, stdout, stderr}); });
    child.on('error', err => { clearTimeout(to); rej(err); });
  });
}

const closedPort = await new Promise((res, rej) => {
  const s = net.createServer();
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
  s.on('error', rej);
});

// Fake Limitless server: list returns 1 new tournament, standings/pairings/details return 500
const limSrv = http.createServer((req, res) => {
  if (req.url.startsWith('/tournaments?')) {
    const page = new URL(req.url, 'http://127.0.0.1').searchParams.get('page');
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(page === '1'
      ? JSON.stringify([{id: 'fake-new-1', name: 'Fake Cup #1', date: `${TODAY}T12:00:00.000Z`, players: 64, format: 'M-C'}])
      : '[]');
    return;
  }
  res.writeHead(500, {'Content-Type': 'text/plain'});
  res.end('simulated standings outage');
});
await new Promise(res => limSrv.listen(0, '127.0.0.1', res));
const limPort = limSrv.address().port;

// Fake Victory Road server: list succeeds with 1 cached + 1 new event; detail fetch for new event returns 500
let vrMode = 'page-fail';
const vrSrv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  if (u.searchParams.has('search')) {
    const list = [
      {id: 1, slug: '2026-test-regional', modified: '2026-11-19T12:00:00', title: {rendered: '2026 Test Regional Championships'}}
    ];
    if (vrMode === 'page-fail') {
      list.push({id: 2, slug: '2026-new-regional', modified: `${TODAY}T10:00:00`, title: {rendered: '2026 New Regional Championships'}});
    }
    res.writeHead(200, {'Content-Type': 'application/json'});
    res.end(JSON.stringify(list));
    return;
  }
  res.writeHead(500, {'Content-Type': 'text/plain'});
  res.end('simulated VR event page outage');
});
await new Promise(res => vrSrv.listen(0, '127.0.0.1', res));
const vrPort = vrSrv.address().port;

const ROSTER = JSON.parse(fs.readFileSync(path.join(ROOT, 'roster.json'), 'utf8'));
const SIX = ROSTER.slice(0, 6);
const SIX2 = ROSTER.slice(6, 12);

function makeUpdateWorkspace() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-upd-'));
  for (const sub of ['data/t', 'data/t2', 'data/p', 'out']) fs.mkdirSync(path.join(dir, sub), {recursive: true});
  for (const f of ['roster.json', 'regulation.json']) fs.symlinkSync(path.join(ROOT, f), path.join(dir, f));
  fs.mkdirSync(path.join(dir, 'app/src/data'), {recursive: true});
  for (const f of ['data.js', 'items-list.js']) fs.symlinkSync(path.join(ROOT, 'app/src/data', f), path.join(dir, 'app/src/data', f));
  fs.writeFileSync(path.join(dir, 'out/reg.json'), JSON.stringify({id: 'M-C', name: 'Reg M-C', since: '2026-09-01', sd: 'gen9championsvgc2026regmc', checked: OLD_DAY}));
  // Seed 2 cached tournaments with balanced win/loss (base = 0.50) so fail-safe passes
  const tId = 'cached-t1';
  const entries = [];
  const entries2 = [];
  const pairings = [];
  for (let i = 0; i < 12; i++) {
    const team = i % 2 === 0 ? SIX : SIX2;
    const pid = `p${i}`;
    entries.push([pid, 3, 3, team.map(n => n.toLowerCase())]);
    entries2.push({id: pid, nm: pid, pl: i + 1, w: 3, l: 3, ti: 0, dk: team.map(n => ({n, i: 'Leftovers', a: 'Intimidate', mv: ['Protect', 'Tackle', 'Quick Attack', 'Helping Hand'], t: '', nt: 'Adamant'}))});
  }
  for (let i = 0; i < 6; i++) pairings.push([1, `p${2 * i}`, `p${2 * i + 1}`, `p${2 * i}`]);
  fs.writeFileSync(path.join(dir, `data/t/${tId}.json`), JSON.stringify({d: '2026-11-19T12:00:00.000Z', p: 32, e: entries, f: 'M-C'}));
  fs.writeFileSync(path.join(dir, `data/t2/${tId}.json`), JSON.stringify({v: 3, d: '2026-11-19T12:00:00.000Z', p: 32, name: 'Cached Tour #1', f: 'M-C', e: entries2}));
  fs.writeFileSync(path.join(dir, `data/p/${tId}.json`), JSON.stringify(pairings));
  fs.writeFileSync(path.join(dir, 'data/index.json'), JSON.stringify({tournaments: {[tId]: {d: '2026-11-19T12:00:00.000Z', p: 32, name: 'Cached Tour #1', f: 'M-C'}}}));
  fs.writeFileSync(path.join(dir, 'data/tour-modes.json'), JSON.stringify({[tId]: {phases: [{mode: 'BO3'}]}}));
  fs.writeFileSync(path.join(dir, 'out/limitless.json'), JSON.stringify({reg: 'M-C', updated: OLD_ISO, teams: 12, tour: {updated: OLD_DAY}}));
  fs.writeFileSync(path.join(dir, 'out/meta_tour.json'), JSON.stringify({reg: 'M-C', updated: OLD_ISO}));
  fs.writeFileSync(path.join(dir, 'out/teams.json'), JSON.stringify({reg: 'M-C', updated: OLD_ISO, teams: []}));
  fs.writeFileSync(path.join(dir, 'out/matches.json'), JSON.stringify({reg: 'M-C', updated: OLD_ISO}));
  return dir;
}

function makeOfficialWorkspace({recentEvent = false} = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-off-'));
  for (const sub of ['data/official', 'out', 'app/src/data']) fs.mkdirSync(path.join(dir, sub), {recursive: true});
  fs.copyFileSync(NO_REG, path.join(dir, 'out/reg.json'));
  fs.symlinkSync(path.join(ROOT, 'roster.json'), path.join(dir, 'roster.json'));
  for (const f of ['data.js', 'items-list.js']) fs.symlinkSync(path.join(ROOT, 'app/src/data', f), path.join(dir, 'app/src/data', f));
  const evDate = recentEvent ? RECENT_DAY : '2026-11-01';
  const mons = SIX.map(n => ({n, i: 'Leftovers', a: 'Intimidate', nt: 'Adamant', mv: ['Protect']}));
  const p1 = 'P0000000001';
  const team = {st: 1, player: p1, pk: [p1], rec: '7-1', paste: 'p1', sprites: SIX, mons};
  fs.writeFileSync(path.join(dir, 'data/official/2026-test-regional.json'), JSON.stringify({slug: '2026-test-regional', name: 'Test Regional', date: evDate, players: 500, capacity: 500, teams: [team]}));
  fs.writeFileSync(path.join(dir, 'data/official/index.json'), JSON.stringify({events: {'2026-test-regional': {title: '2026 Test Regional Championships', name: 'Test Regional', modified: '2026-11-19T12:00:00', date: evDate, players: 500, done: true, teams: 1, failed: 0}}}));
  // For page-fail test, mark liquipedia as already fetched today so it doesn't hit Liquipedia; for lq-fail test, leave empty so it tries Liquipedia
  fs.writeFileSync(path.join(dir, 'data/official/liquipedia.json'), JSON.stringify(recentEvent ? {} : {'2026-test-regional': {missing: true, title: '2026_Test_Regional_Championships'}}));
  const prevOff = {
    reg: ACT_ID, updated: OLD_ISO,
    source: 'Victory Road + VR Pastes · official VGC events (Masters top 64) · checked against Liquipedia',
    events: [{name: 'Test Regional', date: evDate, players: 500, teams: [{player: p1, st: 1, mons}]}],
    checks: []
  };
  fs.writeFileSync(path.join(dir, 'out/official.json'), JSON.stringify(prevOff));
  fs.writeFileSync(path.join(dir, 'out/teams.json'), JSON.stringify({reg: ACT_ID, updated: OLD_ISO, teams: []}));
  return dir;
}

const hasLimitlessOverride = fs.readFileSync(path.join(ROOT, 'update.mjs'), 'utf8').includes('LIMITLESS_API');
const hasLqOverride = fs.readFileSync(path.join(ROOT, 'official.mjs'), 'utf8').includes('OFFICIAL_LQ');

const dirs = [];
try {
  // 1. update.mjs path (a): standings download fails
  if (!hasLimitlessOverride) {
    ok(false, '1. update.mjs path (a) standings outage: LIMITLESS_API env override not yet supported (fail-first)');
  } else {
    const dir = makeUpdateWorkspace(); dirs.push(dir);
    const r = await runNode(path.join(ROOT, 'update.mjs'), {
      cwd: dir,
      env: {...process.env, LIMITLESS_API: `http://127.0.0.1:${limPort}`, GAP: '0', MAX_FETCH: '5', MAX_MODES: '1'},
      timeout: 15000
    });
    const lim = JSON.parse(fs.readFileSync(path.join(dir, 'out/limitless.json'), 'utf8'));
    const mt = JSON.parse(fs.readFileSync(path.join(dir, 'out/meta_tour.json'), 'utf8'));
    const tm = JSON.parse(fs.readFileSync(path.join(dir, 'out/teams.json'), 'utf8'));
    const ma = JSON.parse(fs.readFileSync(path.join(dir, 'out/matches.json'), 'utf8'));
    const sk = fs.existsSync(path.join(dir, 'out/skips.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'out/skips.json'), 'utf8')) : null;
    const kept = lim.updated === OLD_ISO && lim.tour.updated === OLD_DAY && mt.updated === OLD_ISO && tm.updated === OLD_ISO && ma.updated === OLD_ISO;
    const skipped = !!(sk && (sk.runs || []).some(x => x.day === TODAY && (x.steps || []).some(s => /update/i.test(s))));
    ok(r.status === 0 && kept && skipped, `1. update.mjs path (a) standings outage keeps old updated dates and records skip.mjs (exit=${r.status}, kept=${kept}, skipped=${skipped})`);
  }

  // 2. update.mjs path (b): BACKUP_SOURCES=1 total outage serving cached data
  if (!hasLimitlessOverride) {
    ok(false, '2. update.mjs path (b) BACKUP_SOURCES=1 cached outage: LIMITLESS_API env override not yet supported (fail-first)');
  } else {
    const dir = makeUpdateWorkspace(); dirs.push(dir);
    const r = await runNode(path.join(ROOT, 'update.mjs'), {
      cwd: dir,
      env: {
        ...process.env,
        LIMITLESS_API: `http://127.0.0.1:${closedPort}`,
        BACKUP_SOURCES: '1',
        VR_PAGES_URL: `http://127.0.0.1:${closedPort}/vr`,
        REPLAY_BASE: `http://127.0.0.1:${closedPort}`,
        GAP: '0', MAX_FETCH: '5', MAX_MODES: '1'
      },
      timeout: 15000
    });
    const lim = JSON.parse(fs.readFileSync(path.join(dir, 'out/limitless.json'), 'utf8'));
    const mt = JSON.parse(fs.readFileSync(path.join(dir, 'out/meta_tour.json'), 'utf8'));
    const tm = JSON.parse(fs.readFileSync(path.join(dir, 'out/teams.json'), 'utf8'));
    const ma = JSON.parse(fs.readFileSync(path.join(dir, 'out/matches.json'), 'utf8'));
    const sk = fs.existsSync(path.join(dir, 'out/skips.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'out/skips.json'), 'utf8')) : null;
    const kept = lim.updated === OLD_ISO && lim.tour.updated === OLD_DAY && mt.updated === OLD_ISO && tm.updated === OLD_ISO && ma.updated === OLD_ISO;
    const skipped = !!(sk && (sk.runs || []).some(x => x.day === TODAY && (x.steps || []).some(s => /update/i.test(s))));
    ok(r.status === 0 && kept && skipped, `2. update.mjs path (b) BACKUP_SOURCES=1 outage keeps old updated dates and records skip.mjs (exit=${r.status}, kept=${kept}, skipped=${skipped})`);
  }

  // 3a. official.mjs partial outage: VR event detail page fails
  {
    vrMode = 'page-fail';
    const dir = makeOfficialWorkspace({recentEvent: false}); dirs.push(dir);
    const r = await runNode(path.join(ROOT, 'official.mjs'), {
      cwd: dir,
      env: {...process.env, OFFICIAL_VR: `http://127.0.0.1:${vrPort}/wp-json`, OFFICIAL_TIMEOUT_MS: '1000', OFFICIAL_RETRY_MS: '0', GAP: '0'},
      timeout: 15000
    });
    const off = JSON.parse(fs.readFileSync(path.join(dir, 'out/official.json'), 'utf8'));
    const sk = fs.existsSync(path.join(dir, 'out/skips.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'out/skips.json'), 'utf8')) : null;
    const kept = off.updated === OLD_ISO;
    const skipped = !!(sk && (sk.runs || []).some(x => x.day === TODAY && (x.steps || []).some(s => /official/i.test(s))));
    ok(r.status === 0 && kept && skipped, `3a. official.mjs partial VR event-page outage keeps old updated date and records skip.mjs (exit=${r.status}, updated=${off.updated}, skipped=${skipped})`);
  }

  // 3b. official.mjs partial outage: Liquipedia check fails
  if (!hasLqOverride) {
    ok(false, '3b. official.mjs Liquipedia outage: OFFICIAL_LQ env override not yet supported (fail-first)');
  } else {
    vrMode = 'list-only';
    const dir = makeOfficialWorkspace({recentEvent: true}); dirs.push(dir);
    const r = await runNode(path.join(ROOT, 'official.mjs'), {
      cwd: dir,
      env: {
        ...process.env,
        OFFICIAL_VR: `http://127.0.0.1:${vrPort}/wp-json`,
        OFFICIAL_LQ: `http://127.0.0.1:${closedPort}/api.php`,
        OFFICIAL_TIMEOUT_MS: '1000', OFFICIAL_RETRY_MS: '0', GAP: '0'
      },
      timeout: 15000
    });
    const off = JSON.parse(fs.readFileSync(path.join(dir, 'out/official.json'), 'utf8'));
    const sk = fs.existsSync(path.join(dir, 'out/skips.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'out/skips.json'), 'utf8')) : null;
    const moved = String(off.updated).slice(0, 10) === TODAY && off.events.length === 1; /* Dec 22: the results were read; only the double-check was missed */
    const skipped = !!(sk && (sk.runs || []).some(x => x.day === TODAY && (x.steps || []).some(s => /official/i.test(s))));
    ok(r.status === 0 && moved && !skipped && /Liquipedia check failed/.test(r.stdout + r.stderr) && off.checks[0].liquipedia === 'not checked', `3b. official.mjs Liquipedia outage: results dated today, a warning and "not checked", no skipped step (exit=${r.status}, updated=${off.updated}, skipped=${skipped})`);
  }
} finally {
  limSrv.close();
  vrSrv.close();
  for (const d of dirs) fs.rmSync(d, {recursive: true, force: true});
}

console.log(`stale-date-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
