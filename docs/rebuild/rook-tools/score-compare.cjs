// Before/after scores for the 60 top teams in out/teams.json, so Sim can be warned before a score change reaches players.
// Build the page twice (node app/build.mjs --v2 --preview-data, with the old and the new out/model.json), keep each app/dist/v2.html, then:
//   node docs/rebuild/rook-tools/score-compare.cjs <before.html> <after.html> [out/teams.json]
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const [before, after, teamsFile = 'out/teams.json'] = process.argv.slice(2);
if (!before || !after) { console.log('usage: score-compare.cjs <before.html> <after.html> [teams.json]'); process.exit(2); }
(async () => {
  const T = JSON.parse(fs.readFileSync(teamsFile, 'utf8')).teams, b = await chromium.launch(), R = [];
  for (const f of [before, after]) {
    const p = await b.newPage(); await p.route(/^https?:/, r => r.abort()); await p.addInitScript(() => { window.__PL_TEST = 1; });
    await p.goto('file://' + path.resolve(f) + '#home'); await p.waitForTimeout(5000);
    R.push(await p.evaluate(T => window.__ev(`(()=>{const T=${JSON.stringify(T)};return T.map(ns=>{if(!ns.every(n=>byName.get(n)))return null;const ms=assignItems(ns.map(n=>abMember(byName.get(n)))),RD=prepOf(ms),G=CH.gradeOf(RD,proChecks(ms,true),ms);return G&&G.s!=null?Math.round(G.s):null})})()`), T.map(t => t.mons)));
    await p.close();
  }
  await b.close(); const med = a => { a = [...a].sort((x, y) => x - y); return (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2; };
  const g = T.map((t, i) => ({t, a: R[0][i], b: R[1][i]})).filter(x => x.a != null && x.b != null), d = g.map(x => x.b - x.a);
  for (const x of g) console.log(`${x.a} -> ${x.b}`.padEnd(10), x.t.record.padEnd(12), x.t.mons.join(', '));
  console.log(`${g.length} of ${T.length} teams · middle ${med(g.map(x => x.a))} -> ${med(g.map(x => x.b))} · typical move ${med(d.map(Math.abs))} · ${d.filter(v => v > 0).length} up, ${d.filter(v => v < 0).length} down · from ${Math.min(...d)} to +${Math.max(...d)}`);
})();
