// Simulate the shared browser script without loading a team or a network source.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const logic = readFileSync(new URL('../src/app/64-track-data.js', import.meta.url), 'utf8');
const compare = runInNewContext(logic + '\ntrUsageComparison', {RS: x => x});
const history = {days: [{d: '2026-12-10', tour: {A: 1, B: 2, C: 3}}]};
const event = {bs: [2], ap: [1], teams: 1, snap: '2026-12-10', date: '2026-12-11',
  tops: [...'ABCDEF'].map(n => ({n, c: 1}))};
for (const invalid of [{date: event.snap}, {snap: '2026-12-08'}, {tops: null}, {bs: [4]}, {tops: event.tops.slice(1)}]) {
  assert.deepEqual({...compare([{...event, ...invalid}, event], history)}, {rated: 1, popular: 2, matched: 1, slots: 6});
}
assert.equal(compare([event], null).matched, 0);
console.log('Usage comparison excludes incomplete records and data from the event day.');
