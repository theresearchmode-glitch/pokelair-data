// Tests for M26 (feedback document cap on Claude build): keeps the newest 50 entries
// in feedback/<id> (dropping the oldest when adding) so the doc never hits the 262,144-byte
// artifact store cap, and shows "Couldn't send" only on a real db failure. No network.
// Run: node experiments/feedback-cap-test.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fbSrc = fs.readFileSync(path.join(ROOT, 'app/src/v2/pages/feedback.js'), 'utf8');

let pass = 0, fail = 0;
const ok = (cond, name, detail = '') => {
  if (cond) { console.log(`  PASS  ${name}`); pass++; }
  else { console.log(`  FAIL  ${name}${detail ? ': ' + detail : ''}`); fail++; }
};

function makeHarness({failWrite = false, initialM = null} = {}) {
  let doc = initialM ? {m: {...initialM}} : null;
  let sets = 0, updates = 0;
  const fakeRef = {
    async get() {
      return {exists: doc !== null, data: () => doc ? JSON.parse(JSON.stringify(doc)) : undefined};
    },
    async set(val) {
      if (failWrite) throw new Error('Simulated DB write failure');
      sets++;
      doc = JSON.parse(JSON.stringify(val));
    },
    async update(patch) {
      if (failWrite) throw new Error('Simulated DB write failure');
      updates++;
      if (!doc) doc = {m: {}};
      if (patch && patch.m) doc.m = {...(doc.m || {}), ...JSON.parse(JSON.stringify(patch.m))};
    },
  };

  const ta = {id: 'fbText2', value: ''};
  const msg = {textContent: ''};
  const btn = {disabled: false};
  const toasts = [];
  const V2 = {
    pages: {},
    route: () => 'home',
    esc: s => String(s),
    toast: s => toasts.push(s),
    fieldErr: () => {},
    fieldOk: () => {},
    redraw: () => {},
  };
  const ctx = {
    V2,
    window: {__NP_PUBLIC: false, __NP_PREVIEW: false},
    document: {
      addEventListener: () => {},
      getElementById: id => id === 'fbText2' ? ta : null,
      querySelector: sel => sel === '[data-fbmsg2]' ? msg : sel === '[data-fbsend2]' ? btn : null,
      querySelectorAll: () => [],
    },
    addEventListener: () => {},
    setTimeout: () => 0,
    innerWidth: 1200,
    location: {hash: '#feedback', pathname: '/'},
    fbScrub: t => ({t, n: 0}),
    FB_KINDS: [['idea', 'Idea']],
    Math, Date, Object, Array, String, Number, JSON, Error, Promise,
  };
  ctx.window = ctx.window;
  vm.runInNewContext(fbSrc, ctx);
  V2.FB.ref = fakeRef;
  V2.FB.ok = true;
  V2.FB.from = 'meta';

  return {
    V2, ta, msg, btn, toasts,
    getDoc: () => doc,
    getCounts: () => ({sets, updates}),
  };
}

// 1. Fresh doc: first send stores 1 entry and thanks the user
{
  const h = makeHarness();
  h.ta.value = 'First feedback note';
  await h.V2.fbSend();
  const keys = Object.keys(h.getDoc()?.m || {});
  ok(keys.length === 1 && h.msg.textContent.startsWith('Thanks! Feedback sent.'), '1 fresh doc stores 1 entry', `keys=${keys.length} msg=${h.msg.textContent}`);
}

// 2. Cap at 50 entries: pre-seed 50 entries (dates 2026-10-01 .. 2026-11-19), send 1 more -> still 50, oldest dropped, newest kept
{
  const seed = {};
  for (let i = 0; i < 50; i++) {
    const d = new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10);
    seed['k' + String(i).padStart(2, '0')] = {t: 'note ' + i, k: 'idea', v: 'home', w: 'desktop', d};
  }
  const h = makeHarness({initialM: seed});
  h.ta.value = 'Entry number 51';
  await h.V2.fbSend();
  const m = h.getDoc()?.m || {};
  const keys = Object.keys(m);
  const vals = Object.values(m).map(x => x.t);
  ok(keys.length === 50, '2a 51st send caps document at 50 entries', `got ${keys.length}`);
  ok(!('k00' in m) && ('k01' in m) && ('k49' in m), '2b oldest entry (k00) dropped, newer entries kept', `has k00=${'k00' in m} has k01=${'k01' in m}`);
  ok(vals.includes('Entry number 51'), '2c new entry is present');
  ok(h.msg.textContent.startsWith('Thanks! Feedback sent.'), '2d success message shown when trimming');
}

// 3. Over-cap doc (75 entries) trims down to 50 on next send
{
  const seed = {};
  for (let i = 0; i < 75; i++) {
    const d = new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10);
    seed['old' + String(i).padStart(2, '0')] = {t: 'old ' + i, k: 'bug', v: 'calc', w: 'phone', d};
  }
  const h = makeHarness({initialM: seed});
  h.ta.value = 'Fresh note after 75';
  await h.V2.fbSend();
  const m = h.getDoc()?.m || {};
  ok(Object.keys(m).length === 50 && !('old00' in m) && !('old25' in m) && ('old26' in m), '3 over-cap doc (75) trims to newest 50', `got ${Object.keys(m).length}`);
}

// 4. 60 max-length (1000-char) sends stay well below 262,144-byte artifact store cap
{
  const h = makeHarness();
  for (let i = 0; i < 60; i++) {
    h.ta.value = `msg-${i}-` + 'x'.repeat(990);
    await h.V2.fbSend();
  }
  const bytes = Buffer.byteLength(JSON.stringify(h.getDoc()));
  const count = Object.keys(h.getDoc().m).length;
  ok(count === 50 && bytes < 262144, '4 60 max-length sends stay at 50 entries and under 262,144 bytes', `count=${count} bytes=${bytes}`);
}

// 5. Real DB failure shows "Couldn't send", keeps draft text, clears busy/disabled
{
  const h = makeHarness({failWrite: true});
  h.ta.value = 'Important bug report';
  await h.V2.fbSend();
  ok(h.msg.textContent === "Couldn't send. Try again in a moment.", '5a real DB failure shows Couldn\'t send message', h.msg.textContent);
  ok(h.ta.value === 'Important bug report' && !h.V2.FB.busy && !h.btn.disabled, '5b draft preserved and controls re-enabled on failure');
}

console.log(`\nfeedback-cap-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
