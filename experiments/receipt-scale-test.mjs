// The Home receipt's plot bars tell the truth (outside design review, Nov 28: "the Rating 40/70/100 ticks don't line up with bar ends";
// HH measured: at 1280 wide every bar was the same 141px, at 1440 most hit the same floor). On desktop: a higher rating never draws a
// shorter bar, two ratings 5+ apart never draw the same bar, and each bar's end sits on the ruler where its rating is (40/70/100 marks).
// A bar may be held at its small floor (so its number fits) only when its rating's true length is shorter than the floor.
// Needs app/dist/v2.html. Run: node experiments/receipt-scale-test.mjs
import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {chromium} from 'playwright';
const PAGE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'app/dist/v2.html');
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };
const b = await chromium.launch();
try { for (const w of [1280, 1440, 1600, 1920]) { const p = await b.newPage({viewport: {width: w, height: 900}});
    await p.goto('file://' + PAGE + '#home'); await p.waitForSelector('.f3-rows', {timeout: 15000}); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const mid = el => { const b = el.getBoundingClientRect(); return (b.left + b.right) / 2; };
      const sc = document.querySelector('.f3-scale'), shown = sc && getComputedStyle(sc).display !== 'none';
      const ticks = shown ? [...sc.querySelectorAll('[data-at]')].map(s => ({at: +s.dataset.at, x: s === sc.querySelector('[data-at]') ? s.getBoundingClientRect().left : mid(s)})) : [];
      const bars = [...document.querySelectorAll('.f3-pl')].map(li => { const bar = li.querySelector('.f3-bar'), b = bar.getBoundingClientRect(), h = b.height, sk = Math.tan(14 * Math.PI / 180) * h / 2;
        return {r: +getComputedStyle(li).getPropertyValue('--r'), right: b.right - sk, left: b.left + sk}; }); return {shown, ticks, bars}; });
    const B = r.bars.filter(x => x.r >= 40).sort((a, b) => a.r - b.r), W = B.map(x => x.right - x.left);
    ok(B.every((x, i) => i === 0 || W[i] >= W[i - 1] - 1), `${w}: a higher rating never draws a shorter bar (${B.map((x, i) => x.r + ':' + Math.round(W[i])).join(' ')})`);
    ok(B.every((x, i) => B.every((y, j) => j <= i || y.r - x.r < 5 || W[j] - W[i] >= 4)), `${w}: ratings 5+ apart draw visibly different bars`);
    { const fl = Math.min(...W), p94 = B.filter((x, i) => x.r >= 60 && W[i] > fl + 1); /* bars held at the number floor are compared with the floor check below, not here */
      ok(p94.every((x, i) => i === 0 || x.r === p94[i - 1].r || (W[B.indexOf(x)] - W[B.indexOf(p94[i - 1])]) / (x.r - p94[i - 1].r) >= 3), `${w}: one rating point is at least 3px of bar from 60 up, above the number floor (Sim: 92 looked longer than 94; ${p94.map(x => x.r + ':' + Math.round(W[B.indexOf(x)])).join(' ')})`); }
    if (r.shown) { const T = r.ticks, lo = T[0], hi = T[T.length - 1], md = T[1], px = v => lo.x + (hi.x - lo.x) * (v - lo.at) / (hi.at - lo.at);
      ok(Math.abs(md.x - px(md.at)) <= 2, `${w}: the ${md.at} mark sits where it belongs between ${lo.at} and ${hi.at}`);
      const floor = Math.min(...W), atFloor = x => Math.abs((x.right - x.left) - floor) <= 1 && px(x.r) - x.left <= floor; // a bar held at the 48/64px floor (room for its number) only when its rating's true length is shorter
      const off = B.filter(x => x.r >= lo.at && !atFloor(x)).map(x => Math.round(x.right - px(x.r))); ok(off.every(d => Math.abs(d) <= 6), `${w}: every bar ends on the ruler at its rating (off by ${off.join(', ')} px; at the number floor: ${B.filter(atFloor).map(x => x.r).join(', ') || 'none'})`); } }
} finally { await b.close(); }
console.log(bad ? `receipt-scale-test: ${bad} failed` : 'receipt-scale-test: all passed'); process.exit(bad ? 1 : 0);
