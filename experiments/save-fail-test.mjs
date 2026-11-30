// Sim's code review #16 (Nov 29): a failed account save must say so; the page used to keep saying "Saved to your Claude account".
// Runs the real app/src/app/03-persistence.js in a sandbox with a data store whose writes fail, then checks the status line
// state, the toast, and the words the v2 Team and Box pages show for it. Fails on the old code (no 'failed' state at all).
import fs from 'node:fs';
import vm from 'node:vm';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL  ' + m); } };
const src = fs.readFileSync('app/src/app/03-persistence.js', 'utf8');
const toasts = [], els = {saveWhere: {textContent: ''}, boxSync: {textContent: ''}};
const S0 = {slots: [], box: ['Garchomp'], teams: [], loadedId: null, format: 'doubles', maxMega: 1, opp: [], boxV: 2, excl: [], megaV: 1, log: []};
const ctx = vm.createContext({console, setTimeout: () => 0, clearTimeout: () => {}, JSON, Math, Date, Set, Map, Object, Array, String, Promise,
  S: S0, ui: {}, LS: {set() {}, get: (k, d) => d}, toast: m => toasts.push(m), $: id => els[id] || null, megaGoal: () => 1, render() {}, fixSlots() {}, fixTeams() {}, fixLog() {},
  window: {}, document: {addEventListener() {}}, localStorage: {getItem: () => null, setItem() {}}});
vm.runInContext(src + '\n;globalThis.__t = {flush, syncText, setRef: r => { docRef = r; docExists = true; }};', ctx);
const T = ctx.__t;
T.setRef({update: () => Promise.reject(Object.assign(new Error('nope'), {code: 'permission_denied'})), set: () => Promise.reject(new Error('nope'))});
await T.flush();
ok(ctx.ui.syncSt === 'failed', `after a failed save the status is "${ctx.ui.syncSt}", not "failed"`);
ok(!/Saved to your Claude account/.test(els.saveWhere.textContent), `the status line still says saved: "${els.saveWhere.textContent}"`);
ok(/Not saved/.test(els.saveWhere.textContent), 'the status line does not say "Not saved"');
ok(toasts.length === 1 && /Couldn’t save/.test(toasts[0]), `expected one "Couldn’t save" toast, got ${JSON.stringify(toasts)}`);
await T.flush(); ok(toasts.length === 1, 'a second failure showed a second toast');
const box = fs.readFileSync('app/src/v2/pages/box.js', 'utf8'), team = fs.readFileSync('app/src/v2/pages/team.js', 'utf8');
ok(/st === 'failed' \? 'Not saved/.test(box), 'the v2 Box page has no failed-save wording');
ok(/ui\.syncSt === 'failed' \? 'Not saved/.test(team), 'the v2 Team page has no failed-save wording');
console.log(fail ? `save-fail-test: ${fail} FAIL` : 'save-fail-test: PASS'); process.exit(fail ? 1 : 0);
