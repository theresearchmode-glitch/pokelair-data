// Home's "Day N of Reg M-D" line opens the Reg M-D guide (/reg-m-d) on the public site (Sim, Dec 2: "yes pls", after he found no way to
// the guide from Home). Checks, on a --v2 --preview-data build with the public flag set:
//   1. after the start, the line is a link to /reg-m-d ending "What's new ›", and .f3-md-l still holds exactly the Day N text (V2.mdCheck
//      compares it: extra text there would redraw Home every check)
//   2. with the longest text (Day 28 · 88 events) the link adds 0px at 390+ and at most one line on narrower phones, where "· New ›" moves
//      whole (never breaks); its tap area is at least 44px tall (300, 320, 360, 390, 1440; under 400 it reads "New ›")
//   3. no link during the countdown, in the Claude-hosted build (no /reg-m-d there), or for a regulation the guide isn't about
// Can fail: on origin/main 0aeb90d82 (before the change) check 1 fails (no link).
//   PAGE=app/dist/v2.html node app/test/v2-mdlink.mjs   (exit 1 on any failure)
import {chromium} from 'playwright'; import path from 'node:path';
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
const b = await chromium.launch(); const fails = [], ok = (c, m) => { console.log((c ? '  pass  ' : '  FAIL  ') + m); if (!c) fails.push(m); };
for (const W of [300, 320, 360, 390, 1440]) {
  const c = await b.newContext({viewport: {width: W, height: 900}}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__PL_TEST = 1; window.__NP_PUBLIC = 1; });
  await p.goto('file://' + PAGE + '#home', {timeout: 90000}); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => window.__ev(`(() => { const o = {}, M = () => document.querySelector('#main .f3-md');
    const draw = () => { V2.pages.home && V2.render ? V2.render() : null; };
    const ri = regInfo, cd = V2.mdCountdown, rd = V2.regDay;
    try {
      regInfo = () => ({id: 'M-D', since: '2026-12-02'}); V2.mdCountdown = () => ''; V2.regDay = () => 'Day 28 of Reg M\\u2011D · 88 events';
      o.on = V2.f3GuideLink(Date.now());
      const html = V2.pages.home.draw ? '' : ''; location.hash = '#about'; location.hash = '#home';
      return o; } finally { } })()`));
  await p.waitForTimeout(1500);
  const s = await p.evaluate(() => { const m = document.querySelector('#main .f3-md'); if (!m) return null; const a = m.querySelector('a.f3-md-a');
    return {href: a && a.getAttribute('href'), text: m.textContent, l: (m.querySelector('.f3-md-l') || {}).textContent, h: m.getBoundingClientRect().height,
      ah: a ? a.getBoundingClientRect().height : 0, go: (m.querySelector('.f3-md-go') || {}).textContent || ''}; });
  const flat = await p.evaluate(() => window.__ev(`(() => { const m = document.querySelector('#main .f3-md'); if (!m) return null; const a = m.querySelector('a.f3-md-a'); if (!a) return null;
    const h1 = m.getBoundingClientRect().height; const g = m.querySelector('.f3-md-go'); g.style.display = 'none'; a.style.cssText = 'display:inline;padding:0;margin:0';
    const h0 = m.getBoundingClientRect().height; g.style.display = ''; a.style.cssText = ''; return {h0, h1}; })()`));
  const off = await p.evaluate(() => window.__ev(`(() => { const o = {};
    V2.mdCountdown = () => 'M-C ends Dec 1, 8:59 PM ET'; o.countdown = V2.f3GuideLink(Date.now()); V2.mdCountdown = () => '';
    const pub = window.__NP_PUBLIC; window.__NP_PUBLIC = 0; o.claude = V2.f3GuideLink(Date.now()); window.__NP_PUBLIC = pub;
    const ri = regInfo; regInfo = () => ({id: 'M-E', since: '2027-03-03'}); o.other = V2.f3GuideLink(Date.now()); regInfo = ri; return o; })()`));
  ok(r.on === true && s && s.href === '/reg-m-d' && /(What’s new|New) ›/.test(await p.evaluate(() => document.querySelector('#main .f3-md-go').innerText)) && /^Day 28 of Reg M.D · 88 events$/.test(s.l || ''),
    `${W}: 1. the Day N line links to /reg-m-d with "What's new ›"; .f3-md-l is only the Day N text (${JSON.stringify(s)})`);
  const goOne = await p.evaluate(() => { const g = document.querySelector('#main .f3-md-go'); return g ? new Set([...g.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top))).size : 0; }); /* lines it sits on */
  ok(flat && (W >= 390 ? Math.abs(flat.h1 - flat.h0) < 1 : flat.h1 - flat.h0 < 23) && goOne === 1 && s && s.ah >= 44, `${W}: 2. the line (worst case Day 28 · 88 events) adds 0px at 390+, at most one line below, "New ›" never breaks (${flat && flat.h0} -> ${flat && flat.h1}, on ${goOne} line), tap area ${s && Math.round(s.ah)}px (44+)`);
  ok(off.countdown === false && off.claude === false && off.other === false, `${W}: 3. no link in the countdown, the Claude build or another regulation (${JSON.stringify(off)})`);
  ok(!errs.length, `${W}: no page errors (${errs.slice(0, 2).join(' | ')})`);
  await c.close(); }
await b.close();
console.log(fails.length ? `v2-mdlink: ${fails.length} FAILED` : 'v2-mdlink: all passed'); process.exit(fails.length ? 1 : 0);
