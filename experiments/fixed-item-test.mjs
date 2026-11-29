// Fail-first regression test for M15 (outside audit M-6):
// fixedItem(D) in app/src/app/39-damage-calc-speed.js must match Mega Stone holders via stoneFor/megaFormFor,
// not by splitting MEGA_STONE keys on '-Mega' (which failed for Floette-Eternal @ Floettite and Meowstic @ Meowsticite).
// Usage: node experiments/fixed-item-test.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const ctx = vm.createContext({
  console, Math, Object, Array, String, Number, Map, Set, RegExp, JSON, Date,
  document: {addEventListener() {}},
  window: {},
  localStorage: {getItem() { return null; }, setItem() {}},
});

for (const rel of [
  'app/src/data/data.js',
  'app/src/engine/types.js',
  'app/src/data/move-meta.js',
  'app/src/app/09-quick-add.js',
  'app/src/app/19-showdown-paste.js',
  'app/src/app/39-damage-calc-speed.js',
]) {
  const full = path.join(ROOT, rel);
  if (fs.existsSync(full)) vm.runInContext(fs.readFileSync(full, 'utf8'), ctx, {filename: rel});
}
vm.runInContext(`
  var byName = new Map(ROSTER.map(p => [p.n, p]));
  var STONE_RE = /^(?!Eviolite$).*(?:ite( [XYZ])?|inite)$/;
  var META = {};
  var gameKey = p => p.n === 'Meowstic-F-Mega' ? 'Meowstic-F' : (p.b || p.n);
`, ctx);

const results = vm.runInContext(`(() => {
  const out = [];
  const check = (name, cond, detail) => out.push({name, ok: !!cond, detail});
  const mon = n => byName.get(n);

  // 1. Minimal object call (as specified in M15)
  check('fixedItem({p:{n:"Floette-Eternal"}, item:"Floettite"}) === true',
    fixedItem({p: {n: 'Floette-Eternal'}, item: 'Floettite'}) === true,
    'got ' + fixedItem({p: {n: 'Floette-Eternal'}, item: 'Floettite'}));
  check('fixedItem({p:{n:"Meowstic"}, item:"Meowsticite"}) === true',
    fixedItem({p: {n: 'Meowstic'}, item: 'Meowsticite'}) === true,
    'got ' + fixedItem({p: {n: 'Meowstic'}, item: 'Meowsticite'}));

  // 2. Full roster entries: Floette-Eternal, Meowstic, Meowstic-F, and Mega forms
  for (const [n, it, want] of [
    ['Floette-Eternal', 'Floettite', true],
    ['Floette-Mega', 'Floettite', true],
    ['Meowstic', 'Meowsticite', true],
    ['Meowstic-F', 'Meowsticite', true],
    ['Meowstic-M-Mega', 'Meowsticite', true],
    ['Meowstic-F-Mega', 'Meowsticite', true],
    ['Charizard', 'Charizardite Y', true],
    ['Charizard-Mega-Y', 'Charizardite Y', true],
    ['Charizard', 'Leftovers', false],
    ['Charizard', 'Garchompite', false],
    ['Charizard', 'Eviolite', false],
    ['Floette-Eternal', 'Leftovers', false],
    ['Meowstic', 'Leftovers', false],
  ]) {
    const got = fixedItem({p: mon(n), item: it});
    check(n + ' @ ' + it + ' -> ' + want, got === want, 'got ' + got);
  }

  // 3. End-to-end Knock Off damage: Mega Stone on its holder must NOT get the 1.5x boost
  const ko = {name: 'Knock Off', type: 'Dark', bp: 65, cat: 1};
  const atk = {p: mon('Incineroar'), sp: 0, nat: 'Hardy', item: '', ability: 'Intimidate', boost: 0, burn: false};
  for (const [n, stone] of [['Floette-Eternal', 'Floettite'], ['Meowstic', 'Meowsticite'], ['Charizard', 'Charizardite Y']]) {
    const p = mon(n);
    const dNone = damage({atk, def: {p, hpSp: 0, defSp: 0, spdSp: 0, nat: 'Hardy', item: '', ability: p.a[0], boost: 0}, move: ko});
    const dStone = damage({atk, def: {p, hpSp: 0, defSp: 0, spdSp: 0, nat: 'Hardy', item: stone, ability: p.a[0], boost: 0}, move: ko});
    const dLeft = damage({atk, def: {p, hpSp: 0, defSp: 0, spdSp: 0, nat: 'Hardy', item: 'Leftovers', ability: p.a[0], boost: 0}, move: ko});
    check('Knock Off vs ' + n + ' @ ' + stone + ' matches itemless (no 1.5x boost)',
      dStone && dNone && dLeft && dStone.max === dNone.max && dLeft.max > dStone.max,
      'none=' + (dNone && dNone.max) + ', stone=' + (dStone && dStone.max) + ', leftovers=' + (dLeft && dLeft.max));
  }
  return out;
})()`, ctx);

let fails = 0;
for (const r of results) {
  console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.name + (r.ok ? '' : ' (' + r.detail + ')'));
  if (!r.ok) fails++;
}
console.log(`\nfixed-item-test: ${results.length - fails} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
