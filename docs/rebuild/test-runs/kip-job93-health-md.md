# Kip Job 93 — `health.mjs` Across Launch Day (Dec 1) to Day 15 of Reg M-D (Dec 17)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/claude/design6` (`0b283883`)
- **Branch:** `alt/gemini-health-md` (`[skip ci]`)
- **Data source tested:** scratch copy of `origin/main` `out/` + `data/index.json` (Nov 28 timestamps), both as-is (M-C) and after simulating the Dec 2 switch (`reg.json -> M-D` since `2026-12-02` + `node reg-guard.mjs`).

## 1. Real Switch-Night & Day-15 Bugs Found and Fixed (`health.mjs`)

Running `health.mjs` across Dec 1..Dec 17 after `reg-guard.mjs` exposed **3 genuine false-alarm bugs** that would alert even when every daily job succeeds with fresh timestamps:

1. **`health.mjs:37` (`meta_ingame.json` — op.gg paused Nov 18):** `reg-guard.mjs` empties `meta_ingame.json` (`top: []`, ~114 bytes) on switch night so M-C op.gg data is never mixed into M-D. Because op.gg is paused (`days = 9999`), nothing refills it, yet `health.mjs:37` had no `thinRule` and required `arr(d.top, 10)` + `size >= 1 KB`, firing `::error::op.gg in-game rankings (paused Nov 18: op.gg terms): meta_ingame.json fewer than 10 Pokémon` every single day from Day 1 onward.
   - **Fix:** Allow empty array `Array.isArray(d.top) || 'no top list'` with `lo = 20` bytes (still fails on missing/corrupt JSON or non-array `top`).
2. **`health.mjs:48, 56` (`ratings_log.json` & `scoreboard.json` — `reg-guard.mjs` EXEMPT multi-reg `byReg` files):** `reg-guard.mjs:11` intentionally exempts `ratings_log.json` and `scoreboard.json` so M-C history is preserved under `byReg`. On switch night they still carry `reg: "M-C"` (and `ratings_log.json` has no `byReg['M-D']` array yet), causing `health.mjs:56` to fire `wrong regulation (M-C, expected M-D)` on both files and `thinRule` on line 48 to reject `ratings_log.json`.
   - **Fix:** Exempt `ratings_log.json` and `scoreboard.json` from the `st !== REG` error when `d.byReg` is present, and accept `d.byReg` in `ratings_log.json`'s `thinRule`. Non-exempt M-C leaks (e.g., `limitless.json` with `reg: "M-C"`) still fail immediately.
3. **`health.mjs:69` (`perf.json` missing paused `ingame` on Day 15+):** Once `inLaunch` ends on Day 15 (`2026-12-16`), `health.mjs:69` exempted `k === 'official'` (retired Nov 1) but not `k === 'ingame'` (paused Nov 18), firing `::error::Ratings inputs: no op.gg order (paused Nov 18) (ingame)` on Day 15+.
   - **Fix:** Exempt `k === 'ingame'` alongside `k === 'official'` on line 69.

## 2. Day-by-Day Simulation Table (Dec 1 .. Dec 17, BEFORE fix)

### Part A — As-is `origin/main` `out/` (M-C data, Nov 28 timestamps)

| Day | Exit | Error Count | Summary of `::error::` lines |
|---|---:|---:|---|
| `2026-12-01` | `1` | `13` | Staleness only (Nov 28 data is 2+ days old on Dec 1; expected on a frozen Nov 28 copy, 0 non-staleness errors) |
| `2026-12-02` | `1` | `19` | Staleness only (3 days old; 3-day-limit files join) |
| `2026-12-03 .. 2026-12-10` | `1` | `21` | Staleness only (4–11 days old; 4-day-limit `practice.json` + `data/index.json` join) |
| `2026-12-11 .. 2026-12-17` | `1` | `23` | Staleness only (12–18 days old; monthly ladder & remaining sources join) |

### Part B — Simulated Switch (`reg.json -> M-D` since `2026-12-02` + `reg-guard.mjs` on scratch copy, BEFORE fix)

| Day (M-D Day) | Exit | Error Count | Non-staleness `::error::` lines (bugs on switch night / Day 15+) |
|---|---:|---:|---|
| `2026-12-01` (pre) | `1` | `11` | `meta_ingame.json fewer than 10 Pokémon`; `ratings_log.json wrong regulation (M-C, expected M-D)`; `scoreboard.json wrong regulation (M-C, expected M-D)` (+8 staleness) |
| `2026-12-02` (Day 1) | `1` | `15` | Same 3 false-alarm errors (`meta_ingame.json`, `ratings_log.json`, `scoreboard.json`) (+12 staleness) |
| `2026-12-03 .. 2026-12-04` (Day 2–3) | `1` | `17` | Same 3 false-alarm errors (+14 staleness) |
| `2026-12-05 .. 2026-12-15` (Day 4–14) | `1` | `18` | Same 3 false-alarm errors (+15 staleness) |
| `2026-12-16 .. 2026-12-17` (Day 15–16) | `1` | `25` | `inLaunch` ends -> all empty files fail steady-state floors as expected, PLUS false alarm `meta_ingame.json fewer than 10 Pokémon` and `Ratings inputs: no op.gg order (paused Nov 18) (ingame)` |

## 3. Fail-First Test & Local Verification (`experiments/health-md-switch-test.mjs`)

| Command | Exit | Exact Last Line |
|---|---:|---|
| `node experiments/health-md-switch-test.mjs` *(BEFORE fix)* | `1` | `health-md-switch-test: 2 FAILED` (Tests 1 & 2 failed on the exact 3 bugs above; Test 3 passed) |
| `node experiments/health-md-switch-test.mjs` *(AFTER fix)* | `0` | `health-md-switch-test: ALL PASSED` |
| `timeout 300 node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` |
| `timeout 300 node experiments/reg-guard-test.mjs` | `0` | `ALL PASSED` |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 444 scripts parse` |
