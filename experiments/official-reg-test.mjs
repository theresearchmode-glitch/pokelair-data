// Official events and the rules they were played under (Dec 22, 2026). M-D's official-events id was never typed into regulation.json, so
// January's Regionals would have been skipped without a word, while the Events page said "results not in yet" about Las Vegas (Dec 5),
// which was still played under Reg M-C and could never get results here. Runs the real official.mjs and calendar.mjs offline
// (OFFICIAL_CACHE, CAL_FILE) in a temp folder, with a made-up regulation profile so it never depends on today's regulation.
// Run: node experiments/official-reg-test.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
import {spawnSync} from 'node:child_process'; import {seasonOf, REG_FILE} from '../formats.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let fail = 0; const ok = (c, m) => { if (c) console.log('  ok   ' + m); else { fail++; console.log('  FAIL ' + m); } };
const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), long = n => new Date(day(n) + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
const VR = 'https://victoryroad.pro/wp-json/wp/v2/pages', season = seasonOf(new Date()), key = u => crypto.createHash('sha1').update(u).digest('hex').slice(0, 24) + '.txt';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'official-reg-')), cache = path.join(tmp, 'cache'); for (const d of ['cache', 'out', 'data/official']) fs.mkdirSync(path.join(tmp, d), {recursive: true});
const wr = (f, v) => fs.writeFileSync(path.join(tmp, f), typeof v === 'string' ? v : JSON.stringify(v)), rd = f => JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')), put = (u, v) => wr('cache/' + key(u), v);
// the regulation: M-D since 20 days ago, with no official id (as it was); M-C before it
wr('regulation.json', {...REG_FILE, site: 'M-D', regs: {'M-C': {...REG_FILE.regs['M-C'], since: day(-110), end: day(-20) + 'T01:59:00Z'}, 'M-D': {...REG_FILE.regs['M-D'], since: day(-20), end: day(60) + 'T01:59:00Z', sources: {...REG_FILE.regs['M-D'].sources, official: null}}}});
wr('out/reg.json', {id: 'M-D', since: day(-20), sd: REG_FILE.regs['M-D'].sd});
const six = ['Rillaboom', 'Sneasler', 'Basculegion', 'Kingambit', 'Garchomp', 'Whimsicott'];
const page = (reg, d, rows) => `<table><tr><th>Date</th><th>${long(d)}</th></tr><tr><th>Attendance</th><th>300 MA</th></tr><tr><th>Videogame</th><th>Pokémon Champions</th></tr><tr><th>Season</th><th>${season} Season – VGC Regulation Set ${reg}</th></tr></table>`
  + `<table class="infobox2"><thead><tr><th>#</th><th>Player</th><th>Team</th><th>OTS</th></tr></thead>${Array.from({length: rows}, (_, i) => `<tr><td>${i + 1}</td><td>6-2</td><td title="US"></td><td>Test Player${i}</td><td></td><td>${six.map(n => `<img title="${n}" class="champsprite">`).join('')}</td><td><a href="https://www.vrpastes.com/p${i}">x</a></td></tr>`).join('')}</table>`;
const EV = [['oldville', 'Oldville', 'M-C', -10], ['newtown', 'Newtown', 'M-D', -3], ['soonburg', 'Soonburg', 'M-D', 20]].map(([k, n, reg, d]) => ({slug: `${season}-${k}`, n, reg, d, title: `${season} ${n} Regional Championships`, modified: day(-1) + 'T00:00:00'}));
const setPages = rows => { put(`${VR}?search=${season}&per_page=100&_fields=id,slug,modified,title`, EV.map((e, id) => ({id, slug: e.slug, modified: e.modified, title: {rendered: e.title}})));
  for (const e of EV) put(`${VR}?slug=${e.slug}&_fields=id,slug,modified,title,content`, [{slug: e.slug, content: {rendered: page(e.reg, e.d, e.slug.endsWith('newtown') ? rows : 0)}}]); };
const env = {...process.env, OFFICIAL_CACHE: cache, GAP: '0', NP_PID_KEY: 'test-key-000000000000000000000000000000', REG_PROFILE_FILE: path.join(tmp, 'regulation.json')}; delete env.OFFICIAL_REG;
const run = (f, x = {}) => { const r = spawnSync(process.execPath, [path.join(root, f)], {cwd: tmp, encoding: 'utf8', timeout: 120000, env: {...env, ...x}}); return (r.stdout || '') + (r.stderr || ''); };
const old = '2026-01-01T00:00:00.000Z', empty = {reg: 'M-D', updated: old, events: [], checks: []}, ix = () => rd('data/official/index.json').events;

// 1) nothing finished under this regulation yet: an empty list with today's date (a stale date would stop the daily data on day 4)
setPages(0); wr('out/official.json', empty);
// Newtown and Soonburg were skipped while the job knew no regulation id; their pages have not changed since
wr('data/official/index.json', {events: Object.fromEntries(EV.map(e => [e.slug, {title: e.title, name: e.n, modified: e.modified, date: day(e.d), players: null, skip: 'not Pokémon Champions Reg not-available-yet'}]))});
let log = run('official.mjs'), o = rd('out/official.json');
ok(o.events.length === 0 && o.reg === 'M-D' && o.updated.slice(0, 10) === day(0), `no finished event yet: an empty list dated today (${o.updated})\n${o.updated === old ? log.slice(-500) : ''}`);
ok(ix()[EV[1].slug].reg === 'M-D' && !ix()[EV[1].slug].skip && !ix()[EV[2].slug].skip, 'events skipped before the regulation was known are read again, though their pages did not change');
ok(ix()[EV[0].slug].reg === 'M-C' && /not .*M-D$/.test(ix()[EV[0].slug].skip || ''), 'an event played under the old rules inside this regulation\'s dates stays out, and its rules are noted');

// 2) Newtown's team sheets come in: counted with no id typed anywhere
for (let i = 0; i < 16; i++) put(`https://www.vrpastes.com/p${i}`, '');
EV[1].modified = day(0) + 'T01:00:00'; setPages(16);
for (let i = 0; i < 16; i++) put(`https://vrpaste-backend.vercel.app/api/paste/p${i}?lang=english`, {teams: six.map(n => ({species: n, item: '', ability: 'Test', nature: 'Jolly', moves: ['Protect']}))});
log = run('official.mjs'); o = rd('out/official.json');
ok(o.events.length === 1 && /Newtown/.test(o.events[0].name) && o.events[0].teams.length === 16 && o.events[0].teams[0].mons.length === 6, `this regulation's finished event is in the output (${o.events.map(e => e.name + ' ' + e.teams.length).join() || log.slice(-500)})`);
ok(!o.events.some(e => /Oldville/.test(e.name)), 'the old-rules event is not');

// 2b) a late switch: the next regulation starts by event counts, days after this one ended. An event played in that gap under the old rules was
// read while M-D was still current ("done", its page unchanged): it must not turn up in the next regulation's results
const keepReg = [rd('regulation.json'), rd('out/reg.json'), rd('data/official/index.json'), o];
{ const R = rd('regulation.json'); R.regs['M-D'].end = day(-5) + 'T01:59:00Z'; wr('regulation.json', R); wr('out/reg.json', {id: 'M-E', since: day(-4), sd: 'gen9championsvgc2027regme'}); log = run('official.mjs');
  const n = rd('out/official.json'); ok(ix()[EV[1].slug].reg === 'M-D' && n.reg === 'M-E' && n.events.length === 0, `a late switch: an M-D event dated after the new start is not counted as M-E (${n.reg}, ${n.events.map(e => e.name).join() || 'none'})`);
  const I = rd('data/official/index.json'); I.events[EV[1].slug].reg = 'M-E'; wr('data/official/index.json', I); run('official.mjs'); ok(rd('out/official.json').events.length === 1, 'control: the same event with M-E on its page is counted'); }
wr('regulation.json', keepReg[0]); wr('out/reg.json', keepReg[1]); wr('data/official/index.json', keepReg[2]); wr('out/official.json', keepReg[3]);

// 3) control: if every event suddenly vanishes, yesterday's results are kept (and age, so health.mjs says so)
const kept = {...o, updated: old}; wr('out/official.json', kept); wr('data/official/index.json', {events: {}}); setPages(0); run('official.mjs');
ok(rd('out/official.json').events.length === 1 && rd('out/official.json').updated === old, 'control: results never turn into an empty list, and their old date shows');

// 4) the calendar passes the rules on, and the page says why there are no results
const cal = d => new Date(day(d) + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}).replace('Sept', 'Sep');
wr('cal.json', [{link: 'https://victoryroad.pro/x/', modified: '', content: {rendered: '<h3>North America</h3><table>' + EV.map(e => `<tr><td>${cal(e.d)}</td><td><a href="https://victoryroad.pro/${e.slug}/">${e.n} Regional</a></td></tr>`).join('') + '</table>'}}]);
setPages(0); run('official.mjs'); log = run('calendar.mjs', {CAL_FILE: path.join(tmp, 'cal.json')}); const C = rd('out/calendar.json');
ok(C.ev.map(e => e.n.split(' ')[0] + ':' + e.reg).join() === 'Oldville:M-C,Newtown:M-D,Soonburg:M-D', `calendar: each event carries its rules (${C.ev.map(e => e.n + ':' + e.reg).join()})`);
const src = f => fs.readFileSync(path.join(root, 'app/src/app', f), 'utf8'), cx = vm.createContext({META: {}, regInfo: () => ({id: 'M-D', since: day(-20)}), str: (s, n) => String(s || '').slice(0, n), Intl, Date});
vm.runInContext(src('05-data-clean.js').match(/function cleanCalendar[\s\S]*?return null; } }/)[0] + '\n' + src('63-calendar-data.js') + '\nthis.CAL = CAL; this.clean = cleanCalendar;', cx);
const ev = cx.clean(C).ev, say = e => cx.CAL.noResults(e);
ok(say(ev[0]) === 'played under Reg M-C', `page: Oldville "${say(ev[0])}"`);
ok(say(ev[1]) === 'results not in yet', `page: Newtown, this regulation's, "${say(ev[1])}"`);
ok(say({n: 'x', s: day(-40), e: day(-40)}) === 'before Reg M-D', 'page: an event from before this regulation, rules unknown, says "before Reg M-D"');
for (const f of ['app/src/v2/pages/events.js', 'app/src/app/63-weekly.js']) ok(/CAL\.noResults\(e\)/.test(fs.readFileSync(path.join(root, f), 'utf8')), `${f} uses it`);
fs.rmSync(tmp, {recursive: true, force: true});
console.log(fail ? `official-reg-test: ${fail} FAIL` : 'official-reg-test: all passed'); process.exit(fail ? 1 : 0);
