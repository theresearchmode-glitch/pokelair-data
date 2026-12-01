// Dec 1 (Sim's yes; Sky S17/S18 M1b, M3a, M3b, plus the 2-column lone source): checks on a --preview-data build (app/dist/v2.html).
//  M1b: About "Where the data comes from": no source alone on the last row at any width (1 column excepted).
//  M3a: Damage Calc big % stays inside its answer box and clear of the defender photo (Primarina Moonblast 32 SpA vs bulky Garchomp).
//  M3b: the calc sentence never leaves the move button alone on its own line.
import {chromium} from 'playwright';
import path from 'node:path';
const PAGE = 'file://' + path.resolve('app/dist/v2.html');
let fails = 0; const ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) fails++; };
const b = await chromium.launch();
for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({viewport: {width: 1440, height: 900}, colorScheme: scheme}); await ctx.addInitScript(() => { window.__PL_TEST = 1; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  // M1b
  await p.goto(PAGE + '#about=data'); await p.waitForTimeout(1500);
  for (const w of [320, 390, 560, 768, 960, 1024, 1280, 1440, 1600, 1920, 2240, 2560]) {
    await p.setViewportSize({width: w, height: 900}); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const l = document.querySelector('.inf-fine .abtsrcs'); if (!l) return null; const li = [...l.children];
      const tops = [...new Set(li.map(x => Math.round(x.getBoundingClientRect().top)))].sort((a, z) => a - z);
      const rows = tops.map(t => li.filter(x => Math.round(x.getBoundingClientRect().top) === t));
      const cols = rows[0].length, last = rows[rows.length - 1], lw = l.getBoundingClientRect().width;
      const lastFill = last.reduce((a, x) => a + x.getBoundingClientRect().width, 0) / lw;
      return {cols, rows: rows.map(r => r.length).join('+'), lastFill: +lastFill.toFixed(2), out: li.some(x => x.getBoundingClientRect().right > l.getBoundingClientRect().right + 1)}; });
    ok(r && r.cols <= 3 && !r.out && (r.cols === 1 || r.lastFill > 0.9), `M1b ${scheme} ${w}: sources ${r && r.rows} (cols ${r && r.cols}, last row fills ${r && r.lastFill} of the width)`);
  }
  // M3a
  await p.goto(PAGE + '#calc'); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__ev('dc.a="Primarina";dc.d="Garchomp";dc.mv="Moonblast";V2.redraw();')); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = document.getElementById('dcASp'); s.value = '32'; s.dispatchEvent(new Event('change', {bubbles: true})); }); await p.waitForTimeout(200);
  await p.evaluate(() => window.__ev('Object.assign(dc.inv["def:Garchomp"],{nat:"Jolly",hpSp:0,defSp:32,spdSp:0,src:"yours"});V2.redraw();')); await p.waitForTimeout(300);
  for (const w of [690, 700, 710, 720, 730, 760, 800, 840, 880, 1024, 1330]) {
    await p.setViewportSize({width: w, height: 900}); await p.waitForTimeout(250);
    const r = await p.evaluate(() => { const n = document.querySelector('.pc-ans .pc-big.pc-pctf'), a = document.querySelector('.pc-ans'), d = document.querySelector('.pc-ph.d');
      if (!n || !a) return null; const nr = document.createRange(); nr.selectNodeContents(n); const t = nr.getBoundingClientRect(), ar = a.getBoundingClientRect();
      return {txt: n.textContent.trim(), pct: Math.round(100 * t.width / ar.width), clearOfPhoto: !d || t.right <= d.getBoundingClientRect().left + 1 || t.left >= d.getBoundingClientRect().right - 1 || t.bottom <= d.getBoundingClientRect().top || t.top >= d.getBoundingClientRect().bottom}; });
    ok(r && r.pct <= 100 && r.clearOfPhoto, `M3a ${scheme} ${w}: "${r && r.txt}" uses ${r && r.pct}% of its box, clear of the photo: ${r && r.clearOfPhoto}`);
  }
  // M3b
  for (const st of [null, ['Garchomp', 'Incineroar', 'Earthquake'], ['Primarina', 'Garchomp', 'Moonblast']]) {
    await p.goto(PAGE + '#calc'); await p.waitForTimeout(1200);
    if (st) { await p.evaluate(s => window.__ev(`dc.a=${JSON.stringify(s[0])};dc.d=${JSON.stringify(s[1])};dc.mv=${JSON.stringify(s[2])};V2.redraw();`), st); await p.waitForTimeout(300); }
    let lone = [];
    for (let w = 520; w <= 1200; w += 20) { await p.setViewportSize({width: w, height: 900}); await p.waitForTimeout(200);
      const r = await p.evaluate(() => { const s = document.querySelector('.dc2 > .k-sent'); const k = [...s.children]; const m = c => { const q = c.getBoundingClientRect(); return q.top + q.height / 2; };
        const tops = [...new Set(k.map(c => Math.round(m(c) / 6)))]; const lastRow = k.filter(c => Math.round(m(c) / 6) === tops[tops.length - 1]);
        return tops.length > 1 && lastRow.length === 1; });
      if (r) lone.push(w); }
    ok(lone.length === 0, `M3b ${scheme} ${st ? st.join('/') : 'default'}: move button never alone on a line, 520-1200 (alone at: ${lone.join(',') || 'none'})`);
  }
  ok(errs.length === 0, `${scheme}: no page errors (${errs.length})`);
  await ctx.close();
}
await b.close();
console.log(fails ? `layout-dec1: ${fails} FAILED` : 'layout-dec1: ALL PASSED'); process.exit(fails ? 1 : 0);
