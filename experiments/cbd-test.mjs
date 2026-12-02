// Sim's code review #1 (Nov 29, 2026): op.gg is replaced by Pokémon Champions Battle Data (cbd.mjs). This test fails if:
//   (a) cbd.mjs accepts a bad answer (empty list, under 50 names, no data date, data over 7 days old) or maps names off the roster;
//   (b) op.gg is still anywhere in the page code or the built page, or opgg.mjs still exists;
//   (c) an op.gg-style in-game file (no via:'cbd') reaches perf.json, or survives cbd.mjs's next run.
// Usage: node experiments/cbd-test.mjs   (checks app/dist/v2.js too when it has been built)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {build, mapName, MAX_AGE_DAYS, MIN_NAMES} from '../cbd.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let fail = 0, pass = 0; const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('FAIL  ' + msg); } };
const roster = new Set(JSON.parse(fs.readFileSync(path.join(root, 'roster.json'), 'utf8')));
const names = [...roster].filter(n => !/-Mega/.test(n));
const now = Date.parse('2026-11-30T12:00:00Z');
const api = (n, at = '2026-11-29T15:00:00Z', extra = []) => ({generatedAt: at, season: 'Current', format: 'Doubles',
  rankings: [...names.slice(0, n).map((x, i) => ({position: i + 1, name: x, battleName: x, showdownId: x.toLowerCase()})), ...extra]});

// (a) build()
ok(build({rankings: []}, roster, now) instanceof Error, 'an empty list is accepted');
ok(build(api(MIN_NAMES - 1), roster, now) instanceof Error, `${MIN_NAMES - 1} names are accepted (need ${MIN_NAMES})`);
ok(build(api(100, ''), roster, now) instanceof Error, 'a response with no data date is accepted');
const old = build(api(100, new Date(now - (MAX_AGE_DAYS + 1) * 864e5).toISOString()), roster, now);
ok(old instanceof Error && old.stale, `data ${MAX_AGE_DAYS + 1} days old is accepted (or not marked stale)`);
const good = build(api(200, '2026-11-29T15:00:00Z', [{position: 201, name: 'Maushold-Four', battleName: 'Maushold-Four'}, {position: 202, name: 'Notamon', battleName: 'Notamon'}]), roster, now);
ok(!(good instanceof Error), 'a good 202-name answer is refused: ' + (good && good.message));
if (!(good instanceof Error)) { const all = [...good.file.top, ...good.file.more];
  ok(all.length >= 200, `only ${all.length} names kept from a 202-name answer`);
  ok(all.every(x => roster.has(x.n)), 'a name off the roster was kept');
  ok(good.miss.includes('Notamon'), 'an unknown name was not reported as missing');
  ok(good.file.via === 'cbd' && /Pokémon Champions Battle Data/.test(good.file.source) && /championsbattledata\.com/.test(good.file.credit), 'the file does not carry the credit and via:cbd');
  ok(good.file.updated.startsWith('2026-11-29'), 'the file is not dated by their data date');
  ok(all.every((x, i) => x.r === i + 1), 'ranks are not 1..n in order'); }
const R = {id: 'M-D', since: '2026-12-02'};
const pre = build(api(100, '2026-12-01T20:00:00Z'), roster, Date.parse('2026-12-02T12:00:00Z'), R);
ok(pre instanceof Error && pre.stale, 'a list dated before the active regulation started is accepted (would mix regulations)');
const post = build(api(100, '2026-12-02T15:00:00Z'), roster, Date.parse('2026-12-02T18:00:00Z'), R);
ok(!(post instanceof Error) && post.file.reg === 'M-D', 'a list from the active regulation is not stamped with it');
ok(mapName({name: 'Maushold-Four'}, roster) === 'Maushold', 'Maushold-Four does not map to Maushold');
/* Dec 2: roster.json, rebuilt by md-roster-step from data.js, now lists Meowstic-F (its own page since Nov 26), so its usage lands on its own page */
ok(mapName({name: 'Meowstic-F'}, roster) === 'Meowstic-F', 'Meowstic-F does not map to its own page (Meowstic-F)');

// (b) no op.gg left in the page code, the built page, or the data job
ok(!fs.existsSync(path.join(root, 'opgg.mjs')), 'opgg.mjs still exists');
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(path.join(root, 'app/src')).filter(f => /\.(js|css|html|json)$/.test(f))) { const m = fs.readFileSync(f, 'utf8').match(/op\.gg|opgg/i); ok(!m, `"${m && m[0]}" in ${path.relative(root, f)}`); }
const upd = fs.readFileSync(path.join(root, '.github/workflows/update.yml'), 'utf8');
ok(/node cbd\.mjs/.test(upd) && !/opgg\.mjs/.test(upd.replace(/^\s*#.*$/gm, '')), 'update.yml does not run cbd.mjs (or still runs opgg.mjs)');

// (c) an old op.gg file must not reach perf.json or the published documents
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cbd-test-')); fs.mkdirSync(path.join(tmp, 'out'));
const opgg = {format: 'doubles', kind: 'ingame', source: 'op.gg · official in-game Ranked Doubles, season M-8', period: 'M-8', updated: new Date(now).toISOString(),
  top: names.slice(0, 60).map((n, i) => ({r: i + 1, n, rank: i + 1})), more: names.slice(60, 150).map((n, i) => ({r: i + 61, n, rank: i + 61}))};
fs.writeFileSync(path.join(tmp, 'out/meta_ingame.json'), JSON.stringify(opgg));
const runPerf = () => { execFileSync(process.execPath, [path.join(root, 'perf.mjs')], {cwd: tmp, stdio: 'pipe'}); return JSON.parse(fs.readFileSync(path.join(tmp, 'out/perf.json'), 'utf8')); };
try { ok(!runPerf().ingame, 'perf.mjs copied an op.gg-style in-game list (no via:cbd) into perf.json');
  /* and the same list WITH via:cbd is used, so the check above can't pass just because perf.mjs ignores the file */
  fs.writeFileSync(path.join(tmp, 'out/meta_ingame.json'), JSON.stringify({...opgg, via: 'cbd', source: 'Pokémon Champions Battle Data · in-game Ranked Doubles'}));
  ok(!!runPerf().ingame, 'perf.mjs left out a real Pokémon Champions Battle Data list'); }
catch (e) { ok(false, 'perf.mjs failed in a temp folder: ' + String(e.stderr || e.message).slice(0, 300)); }
/* cbd.mjs owns the file: when its read fails it removes an in-game file that isn't ours (the old op.gg one), so nothing
   downstream ever reads it again after the next data run (Nov 29: the pages and split-docs read the file as it is) */
fs.writeFileSync(path.join(tmp, 'out/meta_ingame.json'), JSON.stringify(opgg));
const rc = (() => { try { execFileSync(process.execPath, [path.join(root, 'cbd.mjs')], {cwd: tmp, stdio: 'pipe', env: {...process.env, CBD_FILE: path.join(tmp, 'none.json')}}); return 0; } catch (e) { return e.status; } })();
ok(rc === 1 && !fs.existsSync(path.join(tmp, 'out/meta_ingame.json')), `cbd.mjs kept an old op.gg-style file after a failed read (exit ${rc})`);
fs.writeFileSync(path.join(tmp, 'out/meta_ingame.json'), JSON.stringify({...opgg, via: 'cbd', updated: new Date().toISOString()}));
try { execFileSync(process.execPath, [path.join(root, 'cbd.mjs')], {cwd: tmp, stdio: 'pipe', env: {...process.env, CBD_FILE: path.join(tmp, 'none.json')}}); } catch (e) {}
ok(fs.existsSync(path.join(tmp, 'out/meta_ingame.json')), 'cbd.mjs removed its own fresh file after one failed read (it should keep yesterday\'s)');
fs.rmSync(tmp, {recursive: true, force: true});
// the page's health banner skips the old list instead of calling it stale (43-data-health.js)
ok(/if \(k === 'doubles_ingame' && typeof META === 'object' && META && META\.doubles_ingame && META\.doubles_ingame\.via !== 'cbd'\) continue;/.test(fs.readFileSync(path.join(root, 'app/src/app/43-data-health.js'), 'utf8')), 'the health banner would call the old in-game list stale');
console.log(fail ? `cbd-test: ${fail} FAIL, ${pass} pass` : `cbd-test: PASS (${pass} checks)`); process.exit(fail ? 1 : 0);
