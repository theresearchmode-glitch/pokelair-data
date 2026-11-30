// Sim's code review #3, #14 and #13 (Nov 29, 2026), Damage Calc. Fails on the old code.
//  #3  bulkToSurvive: runs the real function from app/src with a stand-in damage() where only HP + the defense the move hits
//      matter. The old search kept the other defensive stat's points and ignored Atk/SpA/Spe, so it said "can't survive" when a
//      legal spread does, and suggested spreads past 66 points.
//  #14 the defender's 66-point cap must count Atk/SpA/Spe points (checked on the real handler code, run on a sample).
//  #13 Skill Link must leave Triple Axel / Triple Kick / Surging Strikes at 3 hits (CI's calc-check.mjs compares the damage
//      itself with @smogon/calc; here: the rule is in the code).
import fs from 'node:fs';
import vm from 'node:vm';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
const src = fs.readFileSync('app/src/app/39-damage-calc-speed.js', 'utf8');
const fn = src.slice(src.indexOf('function bulkToSurvive('), src.indexOf('// KO odds from the 16 real damage rolls.'));
// stand-in damage: 160 damage minus 2 per point of HP + the hit defense; the Pokémon has 100 HP + 1 per HP point
const ctx = vm.createContext({damage: o => { const sp = o.move.cat === 2; const pts = o.def.hpSp + (sp ? o.def.spdSp : o.def.defSp); return {max: 160 - 2 * pts, hp: 100 + o.def.hpSp}; }});
vm.runInContext(fn + ';globalThis.B = bulkToSurvive;', ctx);
const mv = {name: 'Close Combat', bp: 120, cat: 1};
const total = (d, r) => r.hp + r.df + (r.otherTo ?? (d.spdSp)) + (d.atkSp || 0) + (d.speSp || 0);
// needs 20 points (160-2x < 100+hp -> e.g. hp 20/def 0: 120 < 120 no; the search finds the cheapest); SpD holds 32 and Atk 32: old code had room 34 only
let d = {hpSp: 0, defSp: 0, spdSp: 32, atkSp: 32, speSp: 0}, r = ctx.B({move: mv, def: d});
ok(r && !r.none, 'a spread that survives within 66 points was reported as impossible');
d = {hpSp: 0, defSp: 0, spdSp: 32, atkSp: 0, speSp: 32}; r = ctx.B({move: mv, def: d});
ok(r && !r.none && total(d, r) <= 66, `suggested spread passes 66 points (${r && total(d, r)})`);
// a hit that needs more than the free points: with 32 Atk + 32 Spe only 2 points are free, so "can't" is right
const big = {name: 'Big', bp: 250, cat: 1}; const ctx2 = vm.createContext({damage: o => ({max: 300 - 2 * (o.def.hpSp + o.def.defSp), hp: 100 + o.def.hpSp})}); vm.runInContext(fn + ';globalThis.B = bulkToSurvive;', ctx2);
r = ctx2.B({move: big, def: {hpSp: 0, defSp: 0, spdSp: 0, atkSp: 32, speSp: 32}}); ok(r && r.none, 'an impossible survive was not reported as impossible');
// #14: run the real cap code on a sample (a defender with 32 Atk, 32 HP, setting Def to 32 must stop at 2)
const cap = src.match(/let over=I\.hpSp\+I\.defSp\+I\.spdSp[^\n]*\n[^\n]*\n?[^\n]*?if\(over>0\)I\[k\]=Math\.max\(0,I\[k\]-over\)\}/);
ok(!!cap, 'the 66-point cap does not count Atk/SpA/Spe (or no longer clamps the changed stat)');
if (cap) { const I = {hpSp: 32, defSp: 32, spdSp: 0, atkSp: 32, speSp: 0}, k = 'defSp'; vm.runInNewContext(cap[0].replace(/\}$/, ''), {I, k, Math});
  ok(I.hpSp + I.defSp + I.spdSp + I.atkSp + I.speSp <= 66, `after the cap the defender has ${I.hpSp + I.defSp + I.spdSp + I.atkSp + I.speSp} points (over 66)`); }
// #13
ok(/const FIXED_3HIT=new Set\(\['Triple Axel','Triple Kick','Surging Strikes'\]\)/.test(src) && /!FIXED_3HIT\.has\(nm\)[^\n]*ab==='Skill Link'\?5/.test(src), 'Skill Link can still turn Triple Axel/Triple Kick/Surging Strikes into 5 hits');
console.log(fail ? `calc-bulk-test: ${fail} FAIL` : 'calc-bulk-test: PASS'); process.exit(fail ? 1 : 0);
