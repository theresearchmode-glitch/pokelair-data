// Sim's code review, Wave 2 items whose fix is one rule in the code (Nov 29, 2026). Each check fails on the old code.
//  #15 the KO Board and popular-move caches are keyed on the usage source (ui.metaSrc), so they redraw after a source switch;
//  #17 the old site's box-link check does not run on the new site (it threw on every #box= link there).
import fs from 'node:fs';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
const rd = f => fs.readFileSync(f, 'utf8');
ok(/V2\.dcKB = \(\) => \{[^\n]*key = \[dir, S\.format, metaVersion, ui\.metaSrc/.test(rd('app/src/v2/pages/calc.js')), '#15: the KO Board cache key has no ui.metaSrc');
ok(/function popularMoves\(p\)\{const key=[^;]*ui\.metaSrc/.test(rd('app/src/app/08-render-all.js')), '#15: the popular-moves cache key has no ui.metaSrc');
ok(/setTimeout\(\(\) => \{ if \(typeof V2 === 'object' && V2\) return; try \{ checkBoxLink\(\); \}/.test(rd('app/src/app/45-team-links.js')), '#17: the old checkBoxLink still runs on the new site');
// #31: a public/CI build stops when Playwright is missing; #30/#32: npm test runs the v2 checks through the cross-platform launcher
ok(/if \(PUBLIC \|\| process\.env\.CI\) \{ console\.error\('v2: playwright is not installed/.test(rd('app/build.mjs')), '#31: a public/CI build still skips the static first screen silently');
{ const P = JSON.parse(rd('package.json')).scripts || {}; ok(P.test === 'node app/test/test-v2.mjs' && !/PAGE=/.test(JSON.stringify(P)), `#30/#32: npm scripts still use POSIX-only PAGE=... or the old page: ${JSON.stringify(P)}`); }
// #20: the owner page scrubs contact details again when it shows feedback
ok(/<p>\$\{E\(scr\(x\.t\)\)\}<\/p>/.test(rd('app/src/v2/pages/owner.js')) && /E\(scr\(x\.c\)\)/.test(rd('app/src/v2/pages/owner.js')), '#20: the owner page shows feedback text without scrubbing it again');
console.log(fail ? `wave2-static-test: ${fail} FAIL` : 'wave2-static-test: PASS'); process.exit(fail ? 1 : 0);
