# Kip Job 129 — Close the Cheapest Test Gaps (`alt/gemini-job129`)

- **Date:** Sun Nov 29, 2026, 2:36 AM EST
- **Base:** `origin/alt/hh-launch6` (`fb844d80`)

## Part 1 — Existing Unwired Tests

| Test file | Covers | Result | Action in `.github/workflows/test.yml` |
|---|---|---|---|
| `experiments/m19-privacy-test.mjs` | `scrub-names.mjs`, `pid.mjs`, `no-names.mjs`, `update.yml` | **PASS** (`exit=0`, `m19-privacy-test: 7 passed, 0 failed`) | **Wired** (`paths:` + `test:` job) |
| `experiments/canon-test.mjs` | `names.mjs`, `update.mjs` | **PASS** (`exit=0`, `canon: all passed`) | **Wired** (`paths:` + `test:` job) |
| `experiments/watchdog-test.mjs` | `watchdog.mjs`, `watchdog.yml` | **PASS** (`exit=0`, `watchdog-test: 13 passed, 0 failed`) | **Wired** (`paths:` + `test:` job) |
| `experiments/practice-check.mjs` | `practice.mjs` + Practice page | **Not run** (imports `playwright`; **needs a browser check: HH/Maggi**) | **Not wired** |

*(Note: `app/test/player-fields.mjs` from Job 128 is a shared helper module imported by `app/test/no-names.mjs`, not a standalone test.)*

## Part 2 — Three New Node-Only Daily Script Smoke Tests (Zero Network)

All three run the real daily script inside an isolated temp folder (`os.tmpdir()`) with fake `out/` and `data/` inputs, zero network, and zero writes to the repo, and are wired into `.github/workflows/test.yml` (`paths:` + `test:` job):

1. **`experiments/events-smoke-test.mjs`** (`events.mjs` → `out/events.json`):
   - **Checks:** runs `events.mjs` on fake `M-D` tournament sheets (`data/index.json`, `data/t`, `data/t2`, `out/reg.json`), asserts `out/events.json` is written, `reg === 'M-D'` is stamped, qualifying event is recorded, glued move `"VoltSwitchFeint"` is repaired to `"Volt Switch"`, and on a shrunk/empty input (`0` events vs `12` prior same-reg events) exits `1` and keeps the existing `out/events.json` byte-for-byte untouched.
   - **Pass (`checked`):** `events-smoke-test: ALL PASSED` (`exit=0`)
   - **Mutation proof (`checked`):** Stripping `stampReg` and the shrunk-input `process.exit(1)` guard in a temp copy (`SCRIPT_OVERRIDE`) → `events-smoke-test: 3 FAILED` (`exit=1`: `stamps active regulation M-D (got undefined)`, `shrunk input exits 1 (status=0)`, `keeps existing out/events.json untouched`).

2. **`experiments/weekly-smoke-test.mjs`** (`weekly.mjs` → `out/weekly.json`):
   - **Checks:** runs `weekly.mjs` on fake `M-D` week A + week B sheets, asserts `out/weekly.json` is written, `reg === 'M-D'` is stamped, `a.n === 8` & `b.n === 8`, and on an empty `data/index.json` exits `0` cleanly and keeps the existing `out/weekly.json` byte-for-byte untouched.
   - **Pass (`checked`):** `weekly-smoke-test: ALL PASSED` (`exit=0`)
   - **Mutation proof (`checked`):** Stripping `stampReg` and making the empty-input branch overwrite `out/weekly.json` in a temp copy → `weekly-smoke-test: 2 FAILED` (`exit=1`: `stamps active regulation M-D (got undefined)`, `keeps existing out/weekly.json untouched`).

3. **`experiments/practice-smoke-test.mjs`** (`practice.mjs` → `out/practice.json`):
   - **Checks:** runs `practice.mjs` on 14 fake `M-D` high-rated (`1500+`) Showdown replays, asserts `out/practice.json` is written, `reg === 'M-D'` is stamped, `opp.length >= 1` & `rounds.length >= 1`, and on both empty (`games: []`) and malformed (`{broken json`) `out/replays.json` exits `0` cleanly and keeps the existing `out/practice.json` byte-for-byte untouched.
   - **Pass (`checked`):** `practice-smoke-test: ALL PASSED` (`exit=0`)
   - **Mutation proof (`checked`):** Passing `null` to `stampReg` and overwriting `out/practice.json` on empty/malformed replays in a temp copy → `practice-smoke-test: 3 FAILED` (`exit=1`: `stamps regulation M-D (got null)` + both keep-old-file checks fail).

## Commands Run

1. `timeout 300 node experiments/m19-privacy-test.mjs` → `exit=0`, last line: `m19-privacy-test: 7 passed, 0 failed`
2. `timeout 300 node experiments/canon-test.mjs` → `exit=0`, last line: `canon: all passed`
3. `timeout 300 node experiments/watchdog-test.mjs` → `exit=0`, last line: `watchdog-test: 13 passed, 0 failed`
4. `timeout 300 node experiments/events-smoke-test.mjs` → `exit=0`, last line: `events-smoke-test: ALL PASSED` (mutated: `exit=1`, `events-smoke-test: 3 FAILED`)
5. `timeout 300 node experiments/weekly-smoke-test.mjs` → `exit=0`, last line: `weekly-smoke-test: ALL PASSED` (mutated: `exit=1`, `weekly-smoke-test: 2 FAILED`)
6. `timeout 300 node experiments/practice-smoke-test.mjs` → `exit=0`, last line: `practice-smoke-test: ALL PASSED` (mutated: `exit=1`, `practice-smoke-test: 3 FAILED`)
7. `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 471 scripts parse`
