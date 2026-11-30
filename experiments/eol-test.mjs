// Sim's code review #6 (Nov 29, 2026): build output must not depend on line endings. Fails if .gitattributes stops forcing LF,
// or if any tracked text file is stored with CRLF (git ls-files --eol shows "i/crlf" or "i/mixed").
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
const ga = fs.existsSync('.gitattributes') ? fs.readFileSync('.gitattributes', 'utf8') : '';
ok(/^\* text=auto eol=lf$/m.test(ga), '.gitattributes is missing "* text=auto eol=lf"');
const bad = execFileSync('git', ['ls-files', '--eol'], {encoding: 'utf8', maxBuffer: 1 << 28}).split('\n').filter(l => /^i\/(crlf|mixed)\b/.test(l));
ok(!bad.length, `${bad.length} tracked files stored with CRLF, e.g. ${bad.slice(0, 3).map(l => l.split('\t').pop()).join(', ')}`);
console.log(fail ? `eol-test: ${fail} FAIL` : 'eol-test: PASS'); process.exit(fail ? 1 : 0);
