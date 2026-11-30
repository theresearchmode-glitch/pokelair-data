// Sim's code review #12 (Nov 29, 2026): a fixed-input test for blocked browser storage (the only cases were random, in no
// workflow). Opens the built page on #team three ways: localStorage throws on every call, setItem hits the quota, and the
// localStorage getter itself throws (Safari private mode / blocked site data). Each must draw the Team page with no page error.
// Usage (after node app/build.mjs --v2 --preview-data): PAGE=app/dist/v2.html node experiments/blocked-storage-test.mjs
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const PAGE = path.resolve(process.env.PAGE || 'app/dist/v2.html');
const MODES = {
  throws: `(() => { const bad = () => { throw new DOMException('blocked', 'SecurityError'); }; for (const k of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) Storage.prototype[k] = bad; })();`,
  quota: `(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; })();`,
  getter: `(() => { for (const n of ['localStorage', 'sessionStorage']) Object.defineProperty(window, n, {configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); }}); })();`};
let fail = 0; const b = await chromium.launch();
for (const [mode, init] of Object.entries(MODES)) {
  const p = await (await b.newContext()).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.addInitScript(init); await p.goto('file://' + PAGE + '#team'); await p.waitForTimeout(3000);
  const txt = await p.evaluate(() => (document.querySelector('main') || document.body).innerText.length);
  const ok = !errs.length && txt > 200; if (!ok) fail++;
  console.log(`${ok ? 'pass' : 'FAIL'}  storage ${mode}: page errors ${errs.length}${errs.length ? ' (' + errs[0] + ')' : ''}, Team page text ${txt} chars`); }
await b.close(); console.log(fail ? `blocked-storage-test: ${fail} FAIL` : 'blocked-storage-test: PASS'); process.exit(fail ? 1 : 0);
