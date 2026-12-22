// The win model's carry-over (model.mjs, Dec 22): the last regulation's games stay in the fit at a small weight, and nothing else about the
// model changes. Made-up games, about a minute. Each check fails on a model without the carry-over or with the fault it names.
// Usage: node experiments/carry-test.mjs        exit 1 on any failure
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {archiveMatches} from '../reg-stamp.mjs';
const ROOT = new URL('../', import.meta.url).pathname, TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'carry-')); let fails = 0;
const ok = (c, m) => { console.log(`  ${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
let seed = 5; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const NAMES = Array.from({length: 24}, (_, i) => 'Mon' + String(i).padStart(2, '0') + (i % 4 ? '' : '-Mega'));
/* Mon01 wins and Mon02 loses in every regulation; Mon03 is strong in the old one and unused in the new one */
const str = {Mon01: .9, Mon02: -.9, Mon03: .9};
function season(reg, from, nEv, perEv, pool, item = 1) { const teams = [], ix = new Map(), feats = pool.flatMap(n => [n + '#Ability', n + '@Item']), events = [], m = [];
  const team = () => { const s = new Set([pool.filter(n => /Mega/.test(n))[Math.floor(rnd() * 3)]]); while (s.size < 6) s.add(pool[Math.floor(rnd() * pool.length)]); const k = [...s].sort().join('|'); if (!ix.has(k)) { ix.set(k, teams.length); teams.push(k); } return ix.get(k); };
  const x = t => teams[t].split('|').reduce((a, n) => a + (str[n] || 0), 0);
  for (let e = 0; e < nEv; e++) { events.push(['e' + reg + e, new Date(Date.parse(from) + e * 864e5).toISOString().slice(0, 10), 32, 'bo1']);
    for (let g = 0; g < perEv; g++) { const A = team(), B = team(); if (A === B) continue; const p = Math.floor(rnd() * 40), q = (p + 1 + Math.floor(rnd() * 38)) % 40; m.push([A, B, rnd() < 1 / (1 + Math.exp(x(B) - x(A))) ? 1 : 0, e, p, q, 1, A, B, 'bo1']); } }
  return {reg, updated: '2026-12-22T00:00:00Z', events, teams, players: 40, feats, decks: teams.map(t => t.split('|').flatMap(n => [feats.indexOf(n + '#Ability'), ...(rnd() < item ? [feats.indexOf(n + '@Item')] : [])]).sort((a, b) => a - b)), m}; }
const NEW = season('M-D', '2026-12-02', 12, 110, NAMES.filter(n => n !== 'Mon03'), .8), OLDS = season('M-C', '2026-10-01', 30, 160, NAMES, .3), LATE = season('M-E', '2027-03-03', 10, 40, NAMES);
fs.writeFileSync(TMP + '/new.json', JSON.stringify(NEW));
const dir = (name, files) => { const d = path.join(TMP, name); fs.mkdirSync(d); for (const [id, txt] of Object.entries(files)) { fs.mkdirSync(`${d}/${id}`); fs.writeFileSync(`${d}/${id}/matches.json`, txt); } return d; };
let n = 0; const run = env => { const out = `${TMP}/m${n++}.json`; let log = ''; try { log = execFileSync('node', ['model.mjs'], {cwd: ROOT, encoding: 'utf8', env: {...process.env, MATCHES: TMP + '/new.json', MODEL_OUT: out, ITERS: '120', ...env}}); } catch (e) { return {err: String(e.stderr || e.message).slice(-300)}; }
  const m = JSON.parse(fs.readFileSync(out, 'utf8')); delete m.updated; return {m, log, txt: JSON.stringify(m)}; };
try {
  const J = JSON.stringify, none = run({CARRY_DIR: dir('empty', {})}), off = run({CARRY: '0', CARRY_DIR: dir('off', {'M-C': J(OLDS)})}), on = run({CARRY: '.3', CARRY_DIR: dir('on', {'M-C': J(OLDS)})});
  if (none.err || off.err || on.err) ok(false, 'the model runs: ' + (none.err || off.err || on.err));
  else {
    ok(none.m.ships && on.m.ships, 'the made-up season is clear enough for a model to ship (or the checks below would prove nothing)');
    ok(none.txt === off.txt && !none.m.carry, 'carry 0, or no archive: the model is exactly the one without the carry-over');
    ok(on.m.carry && on.m.carry.reg === 'M-C' && on.m.carry.games === OLDS.m.length && on.m.carry.weight === .3, `the old games are in, and the model file says so (${J(on.m.carry)})`);
    ok(on.m.games === NEW.m.length && on.m.events === 12 && on.m.eval.test_games === none.m.eval.test_games && on.m.eval.train_games === none.m.eval.train_games, `games, events and the held-out test still count this regulation only (${on.m.games} games, ${on.m.events} events, ${on.m.eval.test_games} tested)`);
    ok((on.m.mons.Mon03 || 0) > .1 && !(none.m.mons.Mon03 > 0), `a Pokémon strong last regulation and not yet played keeps some of its strength (${on.m.mons.Mon03}; without: ${none.m.mons.Mon03})`);
    ok(on.m.mons.Mon01 > none.m.mons.Mon01 && on.m.mons.Mon02 < none.m.mons.Mon02, `where both agree the numbers get surer (Mon01 ${none.m.mons.Mon01} → ${on.m.mons.Mon01}, Mon02 ${none.m.mons.Mon02} → ${on.m.mons.Mon02})`);
    ok(on.m.calib === 1, 'the stretch stays 1 with the carry-over on');
    ok(on.m.dist && on.m.dist.n <= new Set(NEW.m.flatMap(g => [g[0], g[1]])).size, `the spread of real teams is this regulation's teams (${on.m.dist && on.m.dist.n})`);
    const same = run({CARRY: '.3', CARRY_DIR: dir('same', {'M-D': J({...NEW, reg: 'M-D'}), 'M-E': J(LATE), 'M-B': '{"m":[[0,', 'M-A': J({m: [], events: []})})});
    ok(!same.err && same.txt === none.txt, `its own archive, a later regulation, a cut-off file and an empty one are all left out${same.err ? ': ' + same.err : ''}`);
    const two = run({CARRY: '.3', CARRY_DIR: dir('two', {'M-C': J(OLDS), 'M-B': J({...OLDS, reg: 'M-B', events: OLDS.events.map(e => [e[0], '2026-08-01', e[2], e[3]])})})});
    ok(two.m && two.m.carry && two.m.carry.reg === 'M-C', 'with two archives the newest one is used');
  }
  /* Wren's review, Dec 22: each of these broke the first version */
  if (on.m) {
    ok(J(on.m.oldMons) === '["Mon03"]' && !none.m.oldMons, `Pokémon known only from last regulation are named, so ratings don't rank them (${J(on.m.oldMons)})`);
    ok(on.m.eval.calibrated_logloss.with_sets === on.m.eval.model_teams_only.logloss && on.m.eval.model_teams_only_calibrated.slope > 0, 'the odds are judged unstretched, as the page shows them, and the measured stretch is kept');
    const usual = (m, f) => m.setFreq[f], f1 = Object.keys(none.m.setFreq).find(f => /@Item$/.test(f)); ok(f1 && usual(none.m, f1) > .6 && usual(none.m, f1) < .95 && usual(on.m, f1) === usual(none.m, f1), `"the usual build" is this regulation's (${f1}: ${usual(none.m, f1)} → ${usual(on.m, f1)})`);
    const late = run({CARRY: '.3', CARRY_DIR: dir('late', {'M-C': J({...OLDS, events: OLDS.events.map((e, i) => i === 29 ? [e[0], '2026-12-04', e[2], e[3]] : e)})})});
    ok(late.m && late.m.carry, 'one old event dated after the new start does not switch it off');
    fs.writeFileSync(TMP + '/early.json', J({...NEW, events: NEW.events.map((e, i) => i === 0 ? [e[0], '2026-10-05', e[2], e[3]] : e)}));
    const early = run({MATCHES: TMP + '/early.json', CARRY_DIR: `${TMP}/on`}); ok(early.m && early.m.carry, 'nor does one event of this regulation dated far too early');
    const sh = d => run({MODEL_SHADOW: '1', MODEL_SHADOW_OUT: `${TMP}/sh-${d}.json`, CARRY_DIR: `${TMP}/${d}`}), s1 = sh('on'), s0 = sh('empty'), rd = d => { const m = JSON.parse(fs.readFileSync(`${TMP}/sh-${d}.json`, 'utf8')); delete m.updated; return J(m); };
    ok(!s1.err && !s0.err && s1.m.carry && rd('on') === rd('empty') && JSON.parse(rd('on')).shadow === 'combo' && JSON.parse(rd('on')).ships, `the shadow model runs with the carry-over on, and is the same as without it${s1.err ? ': ' + s1.err : ''}`);
    const d0 = NEW.events[0][1], nt = run({TRAIN_ONLY: '1', TEST_DATE: d0, CARRY_DIR: `${TMP}/on`}), nt0 = run({TRAIN_ONLY: '1', TEST_DATE: d0, CARRY_DIR: `${TMP}/empty`});
    ok(!nt.err === !nt0.err && (nt.err || !nt.m.carry), `no game of this regulation to train on (the monthly check on Jan 1): it ends as it does without an archive${nt.err ? ' (' + nt.err + ')' : ''}`);
    fs.writeFileSync(TMP + '/few.json', J({...NEW, events: NEW.events.slice(0, 5), m: NEW.m.filter(g => g[3] === 4)}));
    const few = run({MATCHES: TMP + '/few.json', CARRY_DIR: `${TMP}/on`}); ok(!few.err, `five events with games only in the newest: no crash${few.err ? ': ' + few.err : ''}`);
  }
  /* the daily guard: a carried model must still say something by itself, and only Pokémon of this regulation count */
  if (on.m) { const g = path.join(TMP, 'guard'); fs.mkdirSync(g + '/out', {recursive: true}); fs.writeFileSync(g + '/out/matches.json', J(NEW)); fs.writeFileSync(g + '/prev.json', J({reg: 'M-D', ships: false, mons: {}}));
    const names = i => Object.fromEntries(Array.from({length: i}, (_, k) => ['X' + k, 0])), judge = m => { fs.rmSync(g + '/state.json', {force: true}); fs.writeFileSync(g + '/out/model.json', J({...m, updated: '2026-12-22T00:00:00Z', team: {noMega: -.2, protectLow: -.2}})); let o = ''; try { o = execFileSync('node', [ROOT + 'model-guard.mjs'], {cwd: g, encoding: 'utf8', env: {...process.env, GUARD_PREV: g + '/prev.json', GUARD_STATE: g + '/state.json'}}); } catch (e) { o = String(e.stdout); } return o; };
    const good = {...on.m, mons: {...on.m.mons, ...names(150)}}, slope = v => ({...good, eval: {...good.eval, model_teams_only_calibrated: {logloss: .68, slope: v}}}), q = /qualified 1 of 3 days in a row \(/;
    const a = judge(slope(.9)), c = judge(slope(.2)), d = judge({...good, oldMons: Object.keys(names(150))});
    ok(q.test(a), 'the guard counts a sound carried model\'s day' + (q.test(a) ? '' : ': ' + a.slice(-400))); ok(!q.test(c) && /measured stretch 0\.2/.test(c), 'but not one whose numbers say almost nothing (measured stretch 0.2)'); ok(!q.test(d) && /only \d+ Pokémon/.test(d), 'nor one that is mostly last regulation\'s Pokémon'); }
  const ad = path.join(TMP, 'keep'); const f = archiveMatches(OLDS, 'M-D', ad);
  ok(f && JSON.parse(fs.readFileSync(f, 'utf8')).m.length === OLDS.m.length, 'switch day: the old regulation\'s games are archived whole');
  ok(archiveMatches({...OLDS, m: OLDS.m.slice(0, 5)}, 'M-D', ad) === null && JSON.parse(fs.readFileSync(f, 'utf8')).m.length === OLDS.m.length, 'and never replaced by a smaller file');
  ok(archiveMatches({...OLDS, m: OLDS.m.concat(OLDS.m)}, 'M-D', ad) === f, 'a switch undone and redone keeps the longer file'); fs.writeFileSync(f, JSON.stringify(OLDS));
  ok(archiveMatches(NEW, 'M-D', ad) === null && archiveMatches({reg: 'M-C', m: []}, 'M-E', path.join(TMP, 'k2')) === null && archiveMatches(null, 'M-D', ad) === null, 'an ordinary day, an empty file or no file archives nothing');
} finally { fs.rmSync(TMP, {recursive: true, force: true}); }
console.log(`carry-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`); process.exit(fails ? 1 : 0);
