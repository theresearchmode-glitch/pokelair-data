// Sim's code review #22 (Nov 29, 2026): the old app's esc() must escape single quotes too (an attribute written with ' quotes
// could otherwise be broken out of). Runs the real esc line from app/src/app/00-main.js. Fails on the old code.
import fs from 'node:fs';
import vm from 'node:vm';
const line = fs.readFileSync('app/src/app/00-main.js', 'utf8').split('\n').find(l => l.startsWith('const esc='));
const esc = vm.runInNewContext(line.replace(/^const esc=/, '(') .replace(/;\s*(\/\*.*\*\/)?\s*$/, ')'));
const out = esc(`<a title='x' onclick="y">&</a>`);
const ok = !/['"<>]/.test(out) && out.includes('&#39;') && out.includes('&amp;');
console.log(ok ? 'esc-test: PASS' : `esc-test: FAIL  esc() left a quote or tag character: ${out}`); process.exit(ok ? 0 : 1);
