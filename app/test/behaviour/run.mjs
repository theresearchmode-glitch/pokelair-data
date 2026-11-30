// Run the behaviour tests: node app/test/behaviour/run.mjs [group ...] [--only=ID,ID]   (PAGE=..., ADAPTER=... to test the rebuild; FAILSHOT=dir saves a picture + page text of each FAIL)
// Prints one line per test, a summary, writes results.json; exit 1 if any test fails that isn't marked known (or fails a known test's expected way), or a known test passes (FIXED?).
import fs from 'node:fs'; import {fileURLToPath} from 'node:url';
const HERE = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2), only = (args.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const groups = args.filter(a => !a.startsWith('--')).length ? args.filter(a => !a.startsWith('--')) : fs.readdirSync(HERE).filter(f => /^[A-Z]-.*\.mjs$/.test(f)).map(f => f.replace('.mjs', ''));
const H = await import('./harness.mjs');
const {classify, runFails} = await import('./classify.mjs');
for (const g of groups) await import(`./${g}.mjs`);
/* code review C-C1 (Nov 17): the new site's own list of expected failures, each with its reason (known-v2.json, by group). A test on
   it fails as "known"; anything else that fails is new and makes the run exit 1, so CI can guard the new site. */
const KV2 = process.env.ADAPTER === 'v2' ? (() => { try { return JSON.parse(fs.readFileSync(HERE + 'known-v2.json', 'utf8')); } catch (e) { return {}; } })() : {};
const knownOf = T => T.known || (KV2[T.group] && KV2[T.group][T.id]) || '';
/* code review C-M1 (Nov 16): an ID names one test inside its group; --only takes ID or group:ID (an ID used in several groups runs in
   each, and says so), and a group that registers the same ID twice stops the run */
{ const seen = new Set(); for (const T of H.tests()) { const k = T.group + ':' + T.id; if (seen.has(k)) { console.error('duplicate test ID in one group: ' + k); process.exit(2); } seen.add(k); }
  for (const o of only.filter(o => !o.includes(':'))) { const gs = H.tests().filter(T => T.id === o).map(T => T.group); if (gs.length > 1) console.log(`  note: ${o} is in ${gs.join(' and ')}; use group:ID for one`); } }
const res = [], t0 = Date.now();
for (const T of H.tests()) { if (only.length && !only.includes(T.id) && !only.includes(T.group + ':' + T.id)) continue;
  if (T.skip) { res.push({...T, r: 'skip', why: T.skip}); console.log(`  skip  ${T.id}  ${T.title}  (${T.skip})`); continue; }
  H.setGroup(T.group); let r = 'pass', why = '';
  let err = null; try { await Promise.race([T.fn(), new Promise((_, j) => setTimeout(() => j(new Error('timed out after 60s')), 60000))]); } catch (e) { err = e || new Error('failed'); }
  ({r, why} = classify(knownOf(T), err));
  if (r === 'FAIL' && process.env.FAILSHOT) { try { const pg = H.lastPage(); fs.mkdirSync(process.env.FAILSHOT, {recursive: true}); const f = process.env.FAILSHOT.replace(/[\\/]$/, '') + '/' + T.id;
    await pg.screenshot({path: f + '.png', fullPage: true}); fs.writeFileSync(f + '.txt', await pg.evaluate(() => document.body.innerText)); } catch (e) { console.log('  (FAILSHOT: ' + String(e.message).slice(0, 80) + ')'); } }
  res.push({group: T.group, id: T.id, title: T.title, r, why});
  console.log(`  ${r.padEnd(5)} ${T.id}  ${T.title}${why ? '  -> ' + why : ''}`); }
await H.closeAll();
const n = k => res.filter(x => x.r === k).length;
console.log(`\nbehaviour: ${n('pass')} pass, ${n('FAIL')} FAIL, ${n('known')} known bugs, ${n('FIXED?')} fixed?, ${n('skip')} skipped; ${Math.round((Date.now() - t0) / 1000)}s  (${process.env.BROWSER === 'webkit' ? 'webkit, ' : ''}adapter ${process.env.ADAPTER || 'current'})`);
fs.writeFileSync(HERE + 'results.json', JSON.stringify({ran: new Date().toISOString(), adapter: process.env.ADAPTER || 'current', res: res.map(({fn, ...x}) => x)}, null, 1));
/* #34: a stale mark (FIXED?) fails the run as well as a real FAIL */
process.exit(runFails(res) ? 1 : 0);
