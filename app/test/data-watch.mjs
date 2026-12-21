// Which checks may hold back a day's data (Dec 21, Sim: "running fully well in maintenance mode without all the problems").
// Every check has two kinds of question in it:
//   - Is something broken? (a crash, an empty page, a wrong promise, an illegal team, a rule that is not followed) -> always blocks.
//   - Does today's metagame still look the way it did when the check was written? ("the median winner scores above this old team",
//     "at least 20 teams run Trick Room and a Scarf") -> a WATCH check. On the frozen data its answer never moves, so there it blocks
//     as before: a code change that alters it is caught on every push. On a new day's data the answer moves by itself, and blocking
//     kept good data off the site (Dec 11, 13, 14, 21), so there a miss is printed, listed in the run's summary, and does not block.
// The limit: WATCH_MAX misses on one day. More than that at once is not a metagame shift, something is wrong with the data, so the
// gate step fails and the data is held. health.mjs, v2-today.mjs and every untagged check are not affected by any of this.
// DATA_WATCH=<file> turns it on (test.yml, the data checks job only): misses are added to that file, one JSON line each.
// Gate: DATA_WATCH=<file> node app/test/data-watch.mjs gate
import fs from 'node:fs'; import {fileURLToPath} from 'node:url';
export const WATCH_MAX = 8, FILE = process.env.DATA_WATCH || '', ON = !!FILE;
// true = the caller should not count this miss as a failure
export function watched(msg) { if (!ON) return false; console.log('  WATCH', msg); fs.appendFileSync(FILE, JSON.stringify(String(msg)) + '\n'); return true; }
// one miss seen at two screen widths, or with different numbers, is one miss
export const distinct = list => [...new Map(list.map(m => [m.replace(/\d+(\.\d+)?%?/g, '#').slice(0, 60), m])).values()];
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === 'gate') {
  if (!ON) { console.log('data-watch: DATA_WATCH is not set'); process.exit(1); }
  const list = distinct(fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []), over = list.length > WATCH_MAX;
  const text = list.length ? `${list.length} watch check${list.length === 1 ? '' : 's'} off on today's data (${WATCH_MAX} allowed)` : 'no watch checks off on today\'s data';
  console.log(text); for (const m of list) console.log('  - ' + m.slice(0, 300));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Data watch\n${text}\n${list.map(m => '- ' + m.slice(0, 300)).join('\n')}\n`);
  if (over) console.log(`::error::data watch: ${list.length} checks off at once (limit ${WATCH_MAX}); this looks like bad data, not a metagame shift`);
  else if (list.length) console.log(`::notice::data watch: ${text}`);
  process.exit(over ? 1 : 0); }
