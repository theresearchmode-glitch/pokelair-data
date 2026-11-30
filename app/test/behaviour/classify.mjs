// How one behaviour test's outcome is named (Sim's code review #34, Nov 29: "55 known-failure entries are left to rot, and FIXED?
// doesn't fail the run"). Kept apart from run.mjs so known-test.mjs can check every case without a browser.
//   known: '' (not marked), a reason string, or {why, expect}: expect is the text the error must contain (case-insensitive).
//   A marked test that fails with its expected error is "known". One that fails some OTHER way is a real FAIL: a new bug must not
//   hide behind an old mark. One that passes is "FIXED?", which fails the run too, so a stale mark is removed the same day.
export const knownWhy = k => !k ? '' : typeof k === 'string' ? k : String(k.why || '');
export const knownExpect = k => (k && typeof k === 'object' && k.expect) ? String(k.expect) : '';
export function classify(known, err) {
  const why = knownWhy(known), expect = knownExpect(known);
  if (!err) return why ? {r: 'FIXED?', why: 'marked known (' + why.slice(0, 120) + ') but passed: remove the mark from known-v2.json'} : {r: 'pass', why: ''};
  const msg = String((err && err.message) || err).slice(0, 300);
  if (!why) return {r: 'FAIL', why: msg};
  if (expect && !msg.toLowerCase().includes(expect.toLowerCase())) return {r: 'FAIL', why: `marked known, but failed in a NEW way (expected "${expect.slice(0, 80)}"): ${msg}`};
  return {r: 'known', why: msg};
}
// the run fails on a real FAIL and on a stale mark
export const runFails = res => res.some(x => x.r === 'FAIL' || x.r === 'FIXED?');
