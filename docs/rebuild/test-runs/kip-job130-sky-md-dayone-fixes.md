# Kip Job 130 — Sky's Reg M-D Day-1 Findings Fixed (`alt/gemini-job130`)

- **Date:** Sun Nov 29, 2026, 3:47 AM EST
- **Base:** `alt/gemini-job126c` (`8a46f6e4`)
- **Source findings:** `docs/rebuild/test-runs/sky-s5-md-dayone.md` on `origin/alt/sky-md-dayone`

## Fixes Applied (Existing Components Only, No New Design)

1. **MAJOR — `U(p)` honours `builtinOk()` (no Reg M-C top 20/30 threats on day 1):**
   - `app/src/app/01-state.js:43`: `U(p)` now returns `0` when `liveUsage(f)` is `null` and `builtinOk()` is `false` (instead of falling back to hardcoded Reg M-C `p.u`).
   - `app/src/v2/pages/speed.js:27,54,64`: avoids `"top 0"` text when `D.thr.length === 0` (shows `"Your six."` / `"Speed tiers."` and `"Top threats appear after the next data refresh."`).
   - `app/src/v2/pages/calc.js:77`: when `metaThreats(30)` is empty, `V2.dcBoard` shows `"Top threats for Reg M-D appear after the next data refresh."` instead of 3 empty `0` columns/tabs.
   - `app/src/v2/pages/pokemon.js:194`: updates the empty Hit list note to `"Top threats for Reg M-D appear after the next data refresh."` (type matchups table below remains intact).
2. **`/usage` with `{top: [], more: []}`:**
   - `app/src/v2/pages/usage.js:107`: checks `if (!d || !rows.length)` and renders `<p class="tm-sub">Usage appears after the next data refresh.</p>${V2.dayDog()}` (same pattern as `events.js`, `archetypes.js`, `thisweek.js`), eliminating the blank `"1 The top ten"` card.
3. **`/winning-teams` empty state:**
   - `app/src/v2/pages/winning.js:94`: appends `${V2.dayDog()}` to the empty state (`Today's underdog`).
4. **`/sets` with no set data yet on `"Best data"`:**
   - `app/src/app/21-sets.js:40`: `mainSource(st)` only returns `'Official in-game ranked battles, paused since Nov 17 (op.gg)'` when `st.src.mv` is truthy; when `!st.src.mv`, returns `` `Set data appears after the first ${regName()} data refresh.` ``.
   - `app/src/v2/pages/sets.js:76`: when `!set && src === 'ingame'`, shows `` `Set data appears after the first ${E(regName())} data refresh.` `` instead of telling the user to switch to `"Best data"`.

## Test & Verification (`checked`)

- **New fail-first test:** `experiments/md-dayone-pages-test.mjs` (Node `vm`, no Playwright):
  - **Before fixes:** `timeout 300 node experiments/md-dayone-pages-test.mjs` → `exit=1`, last line: `md-dayone-pages-test: 9 FAILED`
  - **After fixes:** `timeout 300 env NO_BUILD=1 node experiments/md-dayone-pages-test.mjs` → `exit=0`, last line: `md-dayone-pages-test: ALL PASSED` (`10/10` pass)
- **Existing checks:**
  - `timeout 300 env NO_BUILD=1 node experiments/day-one-pages-test.mjs` → `exit=0`, last line: `day-one-pages-test: 10 passed, 0 failed`
  - `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 471 scripts parse`
  - `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
  - `node app/test/run.mjs` → **needs a browser check: HH/Maggi** (imports Playwright, which stalls on this machine per standing rule).
