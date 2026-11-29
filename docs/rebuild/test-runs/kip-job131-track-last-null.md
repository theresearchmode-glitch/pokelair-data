# Kip Job 131 — Track Record `since` Set With Missing/Empty `last` (`alt/gemini-job131`)

- **Date:** Sun Nov 29, 2026, 3:57 AM EST
- **Base:** `origin/alt/hh-launch6` (`ff13f11e`)

## Fix & `track.mjs` Check

- **`app/src/v2/pages/track.js:43-44`:** When `T.last` is missing, empty (`""` from `cleanTrack`), or not a `YYYY-MM-DD` date, `lastD` now falls back to `T.since` (`1 day of ratings saved`), and `days` guards against `NaN` with `Math.max(1, isFinite(span) ? span : 1)`. With `ev: []`, line 46 still shows the `"Collecting. No event has been played after the first saved ratings yet..."` receipt.
- **Can `track.mjs` ever write `since` set with `last: null`? (`checked` in `track.mjs:23,25,59`):**
  - **No** on normal runs: when `!rawDays.length` (`track.mjs:23`), it writes `since: null, last: null`; when `rawDays.length > 0`, `snaps` filters `s => s && s.d && s.r` (`track.mjs:25`) and writes `since: snaps[0].d, last: snaps[snaps.length - 1].d` (`track.mjs:59`), so both are truthy dates (equal when 1 day is saved).
  - *(Edge case: if `rawDays.length > 0` contained only malformed entries without `.d`/`.r`, `snaps` would be empty and `track.mjs` would throw before writing `out/track.json`.)* Thus `since` set + `last: null/""` only arises from hand-crafted/corrupt data passed through `cleanTrack`.

## Verification (`checked`)

- **Fail-first test (`experiments/day-one-pages-test.mjs`):**
  - **Before fix:** `timeout 300 env NO_BUILD=1 node experiments/day-one-pages-test.mjs` → `exit=1` (`FAIL track: since set with last:null (cleanTrack -> last:"") shows 1 day, no NaN: rendered bad token in text: NaN`; `day-one-pages-test: 10 passed, 1 failed`)
  - **After fix:** `timeout 300 env NO_BUILD=1 node experiments/day-one-pages-test.mjs` → `exit=0`, last line: `day-one-pages-test: 11 passed, 0 failed`
- **Guards:**
  - `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 475 scripts parse`
  - `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
