// Text on decoration (outside audit, Nov 28; Sim: "fix only the spots where decoration sits behind text"). Needs app/dist/v2.html.
// 1) Home's "New here?" box sits on a solid plate (the herd of ghost sprites no longer shows through its words).
// 2) Every text on My Team's striped blue band reads at WCAG AA on the band AND on a stripe (4.5:1, 3:1 for large text).
// Run: node experiments/text-on-decor-test.mjs
import path from 'node:path'; import {fileURLToPath} from 'node:url'; import {chromium} from 'playwright';
const PAGE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'app/dist/v2.html');
let bad = 0; const ok = (c, m) => { console.log(`  ${c ? 'pass' : 'FAIL'}  ${m}`); if (!c) bad++; };
const b = await chromium.launch();
try {
  for (const [w, th] of [[390, 'light'], [390, 'dark'], [1440, 'light'], [1440, 'dark']]) {
    const p = await b.newPage({viewport: {width: w, height: 900}, colorScheme: th});
    await p.goto('file://' + PAGE + '#home'); await p.waitForSelector('.sds-wl', {timeout: 15000}).catch(() => {});
    const wl = await p.evaluate(() => { const el = document.querySelector('.sds-wl'); if (!el) return null; const c = getComputedStyle(el).backgroundColor; return c; });
    ok(wl && !/rgba\(0, 0, 0, 0\)|transparent/.test(wl), `${w} ${th}: "New here?" box on a solid plate (background ${wl})`);
    await p.goto('file://' + PAGE + '#team'); await p.waitForSelector('.tm-hero.pty2', {timeout: 15000}).catch(() => {});
    const fails = await p.evaluate(() => { const hero = document.querySelector('.tm-hero.pty2'); if (!hero) return ['no My Team band']; const out = [];
      const L = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, lum = a => .2126 * L(a[0]) + .7152 * L(a[1]) + .0722 * L(a[2]), rgb = s => s.match(/[\d.]+/g).slice(0, 4).map(Number);
      const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const hcs = getComputedStyle(hero), B = rgb(hcs.backgroundColor), sm = (hcs.backgroundImage.match(/rgba?\([^)]*\)/) || [])[0], S = sm ? rgb(sm) : null;
      const stripe = S ? B.map((v, i) => Math.round(v * (1 - (S[3] ?? 1)) + S[i] * (S[3] ?? 1))) : B; // the stripe colour laid over the band
      for (const el of hero.querySelectorAll('*')) { const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); if (!own || !el.getClientRects().length) continue;
        let a = el, solid = false; while (a && a !== hero) { if (!/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(a).backgroundColor)) { solid = true; break; } a = a.parentElement; } if (solid) continue;
        const cs = getComputedStyle(el), fg = rgb(cs.color), v = Math.min(cr(fg, B), cr(fg, stripe)), large = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
        if (v < (large ? 3 : 4.5)) out.push(`"${own.slice(0, 30)}" ${v.toFixed(2)}:1`); }
      return out; });
    ok(fails.length === 0, `${w} ${th}: every text on My Team's band reads at AA on the band and on a stripe${fails.length ? ' (' + fails.join(', ') + ')' : ''}`);
    /* Maggi M30 (Nov 28): the #1 rank badge on Ratings is white on pink at 15px on phones: needs 4.5:1 (was 4.14 on --k-nasty) */
    if (w === 390) { await p.goto('file://' + PAGE + '#meta'); await p.waitForSelector('.rs-b.one .rs-rk', {timeout: 15000}).catch(() => {});
      const rk = await p.evaluate(() => { const el = document.querySelector('.rs-b.one .rs-rk'); if (!el) return null; const cs = getComputedStyle(el), rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
        const L = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, lum = a => .2126 * L(a[0]) + .7152 * L(a[1]) + .0722 * L(a[2]); const x = lum(rgb(cs.color)), y = lum(rgb(cs.backgroundColor));
        return {r: (Math.max(x, y) + .05) / (Math.min(x, y) + .05), size: cs.fontSize}; });
      ok(rk && rk.r >= 4.5, `${w} ${th}: the #1 rank badge reads at 4.5:1+ (${rk ? rk.r.toFixed(2) + ':1 at ' + rk.size : 'not found'})`); }
    await p.close(); }
} finally { await b.close(); }
console.log(bad ? `text-on-decor-test: ${bad} failed` : 'text-on-decor-test: all passed'); process.exit(bad ? 1 : 0);
