// Sky's S17 findings (Nov 30), fixed by Rook. Fails if:
//   M1a: About's source list goes back to a hard 240px column minimum (at 960-1000px it ran past the right edge and cut off
//        "Pokémon Champions Battle Data");
//   M2:  under 360px the Usage trend badge and team count stop sharing one cell across the last two columns ("3,065 teams" ran into the
//        badge: "▲13,065 teams"; widening the count column instead made long names wrap).
// With PAGE=<a v2 build made with --preview-data> it also measures both in Chromium (a 4px gap or more between trend badge and team count at 320/340/350; every source inside
// the page at 960-1000). Usage: node experiments/s17-layout-test.mjs   [PAGE=app/dist/v2.html]
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let fail = 0, pass = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL  ' + m); } };
const css = fs.readFileSync(path.join(root, 'app/src/v2/css/pages.css'), 'utf8');
ok(/\.inf-fine \.abtsrcs\{[^}]*minmax\(min\(100%,\s*(240px|max\(240px,)/.test(css), /* Dec 1: M1b caps it at 3 columns (max(240px, a third)); still never wider than 100% */ 'M1a: About sources use a hard 240px minimum (overflows at 960px)');
ok(/\.us-ln\{grid-template-areas:"a t t u" "a b m m"\}[^\n]*\.us-ln \.us-tr\{grid-area:m;justify-self:start\}/.test(css), 'M2: under 360px the trend badge and the team count no longer share one wide cell (the count ran into the badge)');
if (process.env.PAGE) { const {chromium} = await import('playwright'); const b = await chromium.launch(); const page = path.resolve(process.env.PAGE);
  for (const w of [320, 340, 350]) { const p = await b.newPage({viewport: {width: w, height: 900}}); await p.addInitScript(() => { window.__PL_TEST = 1; });
    await p.goto('file://' + page + '#usage'); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { let rows = 0, bad = 0; for (const ln of document.querySelectorAll('.us-ln')) { const a = ln.querySelector('.us-tr'), m = ln.querySelector('.us-tm'); if (!a || !m) continue; rows++;
      const A = a.getBoundingClientRect(), M = m.getBoundingClientRect(); if (Math.min(A.bottom, M.bottom) > Math.max(A.top, M.top) && M.left - A.right < 4) bad++; } return {rows, bad}; }); /* same line: at least a 4px gap (touching read as "▲13,065") */
    ok(r.rows > 0, `M2 ${w}px: no usage rows with a trend badge (build the page with --preview-data)`); ok(r.bad === 0, `M2 ${w}px: ${r.bad} trend badge(s) touch or overlap the team count (under 4px apart)`); await p.close(); }
  for (const w of [960, 965, 1000]) { const p = await b.newPage({viewport: {width: w, height: 900}}); await p.addInitScript(() => { window.__PL_TEST = 1; });
    await p.goto('file://' + page + '#about=data'); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const L = [...document.querySelectorAll('li.abtsrc')]; return {n: L.length, right: Math.max(...L.map(x => x.getBoundingClientRect().right))}; });
    ok(r.n >= 9 && r.right <= w, `M1a ${w}px: a source runs to ${r.right}px (page ${w}px, ${r.n} sources)`); await p.close(); }
  await b.close(); }
console.log(fail ? `s17-layout-test: ${fail} FAIL, ${pass} pass` : `s17-layout-test: PASS (${pass} checks${process.env.PAGE ? ', measured' : ', static only'})`); process.exit(fail ? 1 : 0);
