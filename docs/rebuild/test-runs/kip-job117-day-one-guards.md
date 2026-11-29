# Kip Job 117 — Reg M-D Day-1 & Empty-Data Page Guards (`alt/gemini-job117`)

- **Date:** Sun Nov 29, 2026, ~1:14 AM EST (`2026-11-29T06:14Z`)
- **Base:** `origin/alt/hh-launch6` (`9e296ba9`)
- **Changes (2 HIGH + 4 MEDIUM guards + fail-first test, no new design):**
  1. `app/src/v2/pages/track.js:42` (**HIGH**): changed `if (!T)` → `if (!T || !T.since || !Array.isArray(T.ev))` so `track.mjs:23`'s Reg M-D day-1 `{since: null, last: null, ev: []}` (and empty `{}`) shows `"Collecting"` instead of computing `days = NaN` and throwing `RangeError: Invalid time value` at line 67.
  2. `app/src/v2/pages/method.js:30` (**HIGH**): changed `T && T.ev` → `T && T.since && Array.isArray(T.ev)` so `npDay(null)` never renders `"Tracking since Invalid Date · 0 events checked"`.
  3. `app/src/v2/pages/events.js:31, 38-41, 46, 82, 89, 91` (**MEDIUM**): guarded `Array.isArray(C.ev)`, `C.src || {}`, and `Array.isArray(D.events)`, and routed `!D || !ev.length` to the existing `V2.dayDog()` empty state.
  4. `app/src/v2/pages/practice.js:33` (**MEDIUM**): changed `if (!P)` → `if (!P || !Array.isArray(P.opp) || !P.opp.length)` so day-1 `{opp: [], rounds: []}` and `{}` show the existing `V2.dayDog()` empty state instead of a Start button with 0 opponents.
  5. `app/src/v2/pages/thisweek.js:33` (**MEDIUM**): changed `if (!W)` → `if (!W || !W.a || !W.b || !W.th)` so empty `{}` shows the existing `V2.dayDog()` empty state instead of throwing `TypeError` on `W.a.n`.
  6. `app/src/app/24-sheet-data.js:131` (**MEDIUM**): guarded `if (!E || !Array.isArray(E.events)) return null` in `ratingTrack()` so `/meta` does not throw on empty `{}` docs.
  7. `experiments/day-one-pages-test.mjs`: added pure-Node `vm` test covering all 10 day-1 / empty-doc cases.

## Commands Run (Fail-First → Pass)

1. **Before fixes:** `timeout 300 env NO_BUILD=1 node experiments/day-one-pages-test.mjs > /tmp/j117-fail.log 2>&1`
   - `exit=1`
   - Last line: `day-one-pages-test: 0 passed, 10 failed`
2. **After fixes:** `timeout 300 node experiments/day-one-pages-test.mjs > /tmp/j117-pass.log 2>&1`
   - `exit=0`
   - Last line: `day-one-pages-test: 10 passed, 0 failed`
3. `timeout 300 node app/test/v2-guard.mjs > /tmp/j117-grd.log 2>&1`
   - `exit=0`
   - Last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
4. `timeout 300 node experiments/syntax-check.mjs > /tmp/j117-syn.log 2>&1`
   - `exit=0`
   - Last line: `syntax-check: all 468 scripts parse`
5. `node app/test/run.mjs` → **needs a browser check: HH/Maggi** (`app/test/run.mjs` imports `{chromium} from 'playwright'`, which stalls on this machine per standing rule).
