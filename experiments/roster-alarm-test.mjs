// Sim's code review #26 (Nov 29, 2026): teams with Pokémon not on the roster (a missed roster step) must raise an alarm.
// Runs the real update.mjs against a fake Limitless whose teams carry 3 names not on roster.json; out/skips.json must then
// record the "roster check" step (health.mjs alarms when it repeats the next day). Fails on the old code. No network.
// (Built from pairings-fail-test.mjs.)
// Runs the real update.mjs in a temp folder against a fake Limitless API: run 1 answers 500 for the pairings (no data/p file
// may be written, the event stays to-do); run 2 answers them (the file is written with the games). The old code wrote [] on
// run 1 and then never asked again. No network.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
/* update.mjs runs in a fresh folder (no out/reg.json) as the site's regulation: read it the same way, and date the event inside
   it (5 days ago, or just after it started: the site moved to M-D on Dec 2, which started 02:00 UTC). Same as pairings-fail-test. */
const {activeReg} = await import(path.join(root, 'formats.mjs')); const ACT = activeReg(path.join(os.tmpdir(), 'roster-alarm-no-reg.json')), FMT = ACT.id;
const day = new Date(Math.min(Date.now() - 60e3, Math.max(Date.now() - 5 * 864e5, Date.parse(ACT.since + 'T02:01:00Z')))).toISOString();
const T = {id: 'fake-event-1', name: 'Fake Cup', date: day, players: 8, format: FMT, game: 'VGC'};
const names = ['Garchomp', 'Incineroar', 'Rillaboom', 'Sneasler', 'Kingambit', 'Whimsicott'];
const deck = names.map(n => ({name: n, item: 'Sitrus Berry', ability: '', attacks: ['Protect']}));
/* 3 names off the roster: Heatran/Dondozo/Tatsugiri joined it with Reg M-D (Dec 2), so restricted legends stand in */
const newDeck = ['Kyogre', 'Groudon', 'Rayquaza', 'Garchomp', 'Incineroar', 'Rillaboom'].map(n => ({name: n, item: 'Sitrus Berry', ability: '', attacks: ['Protect']}));
const standings = [...Array(8)].map((_, i) => ({player: 'player' + i, name: 'Player ' + i, placing: i + 1, record: {wins: 7 - i, losses: i, ties: 0}, decklist: i < 4 ? newDeck : deck}));
const pairings = [{round: 1, player1: 'player0', player2: 'player1', winner: 'player0'}, {round: 1, player1: 'player2', player2: 'player3', winner: 'player2'}];
let pairingsUp = false;
const srv = http.createServer((q, s) => { const u = new URL(q.url, 'http://x'); const send = (c, b) => { s.writeHead(c, {'content-type': 'application/json'}); s.end(JSON.stringify(b)); };
  if (u.pathname === '/tournaments') return send(200, u.searchParams.get('page') === '1' && u.searchParams.get('format') === FMT ? [T] : []);
  if (u.pathname === `/tournaments/${T.id}/standings`) return send(200, standings);
  if (u.pathname === `/tournaments/${T.id}/pairings`) return pairingsUp ? send(200, pairings) : send(500, {error: 'down'});
  if (u.pathname === `/tournaments/${T.id}/details`) return send(200, {...T});
  send(404, {}); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'roster-alarm-test-'));
for (const f of ['roster.json']) if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(tmp, f));
/* async spawn: the fake API runs in this process, so a blocking spawnSync would starve it */
const run = () => new Promise(res => { const c = spawn(process.execPath, [path.join(root, 'update.mjs')], {cwd: tmp,
  env: {...process.env, LIMITLESS_API: `http://127.0.0.1:${srv.address().port}`, GAP: '0', MAX_FETCH: '5', NP_PID_KEY: 'test-key-0123456789abcdef', BACKUP_SOURCES: '0', NO_PROXY: '127.0.0.1,localhost', no_proxy: '127.0.0.1,localhost'}});
  let out = ''; c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); const k = setTimeout(() => c.kill(), 120000);
  c.on('close', status => { clearTimeout(k); res({status, stdout: out, stderr: out}); }); });
pairingsUp = true; const r = await run();
const SK = (() => { try { return JSON.parse(fs.readFileSync(path.join(tmp, 'out/skips.json'), 'utf8')); } catch (e) { return null; } })();
const steps = SK ? SK.runs.flatMap(x => x.steps) : [];
ok(fs.existsSync(path.join(tmp, 'data/t2', T.id + '.json')), 'the run did not save the event (test setup): ' + (r.stdout || '').slice(-400));
ok(steps.includes('roster check'), `no "roster check" alarm recorded for 3 names off the roster; skips: ${JSON.stringify(steps)}`);
srv.close(); fs.rmSync(tmp, {recursive: true, force: true});
console.log(fail ? `roster-alarm-test: ${fail} FAIL` : 'roster-alarm-test: PASS'); process.exit(fail ? 1 : 0);
