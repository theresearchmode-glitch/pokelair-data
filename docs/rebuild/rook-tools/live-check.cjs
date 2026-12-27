// Opens the live site at phone and computer size and reports errors, data date, score wording and sideways scroll.
// node docs/rebuild/rook-tools/live-check.cjs      (needs the 'playwright' package; blocks /api/ and analytics, so visits are never counted)
const {chromium, devices} = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.HTTPS_PROXY ? {proxy: {server: process.env.HTTPS_PROXY}} : {}); let bad = 0;
  for (const [n, o] of [['phone', devices['iPhone 13']], ['desk', {viewport: {width: 1440, height: 900}}]]) {
    const c = await b.newContext({...o, defaultBrowserType: undefined}); await c.route(/\/api\/|cloudflareinsights|beacon/, r => r.abort());
    for (const u of ['', 'team', 'usage', 'meta', 'events', 'pokemon/rillaboom', 'how-it-works']) {
      const p = await c.newPage(), e = []; p.on('pageerror', x => e.push(x.message.slice(0, 160)));
      const r = await p.goto('https://nastyplot.org/' + u, {timeout: 90000}); await p.waitForTimeout(5000);
      const s = await p.evaluate(() => { const t = document.body.innerText; return {sideways: document.documentElement.scrollWidth - innerWidth, date: (t.match(/Data as of [^\n.]*/) || [])[0] || null,
        score: /early score/i.test(t) ? 'Early score' : /strength score/i.test(t) ? 'Strength Score' : null, broken: (t.match(/\bNaN\b|\bundefined\b|\bInfinity\b/) || [])[0] || null}; });
      const ok = r.status() === 200 && !e.length && s.sideways <= 0 && !s.broken; if (!ok) bad++;
      console.log(ok ? 'ok  ' : 'LOOK', n, '/' + u, r.status(), JSON.stringify(s), e.length ? 'errors: ' + e[0] : ''); await p.close();
    }
    await c.close();
  }
  await b.close(); console.log(bad ? bad + ' page(s) to look at' : 'all pages fine'); process.exit(bad ? 1 : 0);
})();
