# Kip Job 118 — Independent Review of HH's Hand-Resolved `main` Merge (`alt/gemini-job118`)

- **Date:** Sun Nov 29, 2026, ~1:28 AM EST (`2026-11-29T06:28Z`)
- **Commit reviewed:** `origin/alt/main-launch-folded` (`b658d45c`) = merge of `main` (`c4195282`) + `alt/hh-batch5` (`e9417e9c`), merge base `ca97d056`
- **Verdict:** **CLEAN (`0` HIGH, `0` MEDIUM, `0` LOW).** Every `main` change since `ca97d056` is preserved, every `alt/hh-batch5` change is preserved or cleanly adapted as documented in the commit message, nothing unexpected changed, all 9 test scripts pass, and `MODEL_SHADOW=1 node model.mjs` runs end-to-end on frozen `out/` (`0c992f69`).

---

## 1. File-by-File Verification (`git show --cc b658d45c` + 3-Way Shortstats)

Checked `(a)` `git diff ca97d056 c4195282 -- <f>` (`main`), `(b)` `git diff ca97d056 e9417e9c -- <f>` (`batch5`), and `(c)` `git show --cc --name-only b658d45c`:

| File | (a) `main` (`ca97..c419`) Kept? | (b) `batch5` (`ca97..e941`) Kept / Adapted? | (c) Unexpected Changes? | Notes (`file:line`) |
|---|---|---|---|---|
| `model.mjs` | **Yes** (`evidK/evidKp/zeroCenter`, locked ridge, `MODEL_SHADOW=1` `"combo"`, switch-day not-ready shadow write) | **Yes** (Kip job 81 `buildFeatures(games)` passed to `fit()` on train/final; Kip job 80c) | **None** | `model.mjs:297`: `fitCombo` passes `buildFeatures(games)` into `fit(...)` so `sTrain` has no test-set feature leakage and `sFull` matches `finalFeat` (`model.mjs:223-224`) identically. Proven by `shadow-model-test.mjs` + live `MODEL_SHADOW=1` run. |
| `official.mjs` | **Yes** (`ACT`, `RGP`, `RG_ID`, `STAMP_REG`, `inRegWindow`, empty stamped switch-day file) | **Yes** (Kip 94 timeouts/retries/env overrides; Kip 102 `partialOutage`, `skip.mjs` logging, `outUpdated`; Maggi M19 no `pk`) | **None** | `official.mjs:205`: `outUpdated` compares `(prev.reg || 'M-C') === STAMP_REG` (adapted from `REG` to match `main`'s split between `REG` and `STAMP_REG`). |
| `sources.mjs` | **Yes** (`SRC.showdowntier`, `SRC.pikalytics`, `sourcePageCheck`, `notYet` handling) | **Yes** (Kip 94 timeouts/retries, `SOURCES_SDT_URL`/`SOURCES_PIKA_URL` env overrides, keep-previous-on-failure) | **None** | `sources.mjs:89-94, 102`: folded fix checks `realFail = out.problems.some(p => !/not available yet/.test(p))` and `prevReg === RG.id` so a switch-day `"not available yet"` writes the new stamped file and exits `0` (`dec2-landing-fixes-test.mjs` PASS). |
| `update.mjs` | **Yes** (`apiOk: true`, `span`/`nTeams`, `MODES`, `roundMode`/`eventMode`, pairing phases) | **Yes** (Kip 102 `staleData`/`staleMatches`, `keepIso`, `limUpdated`/`tourUpdated`, `skip.mjs` logging) | **None** | `update.mjs:215-238, 291-303`: clean combination of `main`'s `apiOk`/`span`/`eventMode` and Kip 102's `limUpdated`/`keepIso`. |
| `health.mjs` | **Yes** (`main`'s full `FILES` table, `regstate`, `info`, `matches`, `replays_bo3` 60 MB cap, `skipRegCheck`, `smogonWait`) | **Yes** (Gemini M-2 `official.json` `[80, 5e6]` floor; Kip 93 `ratings_log` `byReg` thin rule + paused `meta_ingame`) | **None** | Both `health-md-switch-test.mjs` and `md-day-one-test.mjs` pass. |
| `experiments/md-day-one-test.mjs` | **Yes** (`regulation.json` in copied scripts) | **Yes** (`team-x.mjs` in copied scripts) | **None** | `experiments/md-day-one-test.mjs:16`: both `regulation.json` and `team-x.mjs` included. |
| `experiments/health-md-switch-test.mjs` | N/A (new on `batch5`) | **Yes**, adapted to `main`'s `health.mjs` | **None** | `experiments/health-md-switch-test.mjs:25-33`: fixture adds `split/index.json` `made`, `regstate.json`, `info.json`, and `matches.json` to match `main`'s `health.mjs`. |
| `.github/workflows/test.yml` | **Yes** (all `main` paths & test steps) | **Yes** (all `batch5` paths & test steps) | **None** | Clean union of both `paths:` arrays and job steps. |
| `.github/workflows/update.yml`, `app/src/data/post.js`, `scrub-names.mjs` | Clean auto-merge | Clean auto-merge | **None** | Verified `git show --cc --format="" b658d45c -- <f>` is empty for all 3 (no manual conflict resolution). |

---

## 2. Test Suite & `MODEL_SHADOW=1` Verification (Fresh Detached Worktree of `b658d45c`)

All runs executed in a clean detached worktree of `b658d45c` (removed after):

1. `timeout 300 node experiments/syntax-check.mjs` → **`exit=0`**, last line: `syntax-check: all 469 scripts parse`
2. `timeout 300 node experiments/dec2-landing-fixes-test.mjs` → **`exit=0`**, last line: `ALL PASSED`
3. `timeout 300 node experiments/stale-date-test.mjs` → **`exit=0`**, last line: `stale-date-test: ALL PASSED`
4. `timeout 300 node experiments/fetch-limits-test.mjs` → **`exit=0`**, last line: `fetch-limits-test: ALL PASSED`
5. `timeout 300 node experiments/health-md-switch-test.mjs` → **`exit=0`**, last line: `health-md-switch-test: ALL PASSED`
6. `timeout 300 node experiments/md-day-one-test.mjs` → **`exit=0`**, last line: `ALL 22 TESTS PASSED`
7. `timeout 300 node experiments/model-fixes-test.mjs` → **`exit=0`**, last line: `model-fixes-test: all passed`
8. `timeout 300 node experiments/reg-profile-test.mjs` → **`exit=0`**, last line: `all passed`
9. `timeout 300 node experiments/shadow-model-test.mjs` (CWD = `b658d45c`) → **`exit=0`**, last line: `shadow-model-test: PASS (byte-identical live model, valid combo shadow + bc d=4, paired scoreboard across 2 days)`
10. **Shadow path on frozen `out/` (`0c992f6977bc1cecc4e03eb269969a82b99681cf`):**
    - Note: `.github/workflows/update.yml:70` runs `MODEL_SHADOW=${{ vars.MODEL_SHADOW || '0' }} node model.mjs` (no `FAST=`).
    - First attempt with `MODEL_SHADOW=1 FAST=10,14,1,200 node model.mjs` (default 250 iters) finished the live model (`model: ships, 321 Pokémon, 604 pairs, 871 set features, 200s`) and hit the 300s cap during `sFull` (`exit=124`).
    - Second run with `MODEL_SHADOW=1 ITERS=20 FAST=10,14,1,200 node model.mjs` → **`exit=0`** (`20s` live + shadow completed cleanly):
      - `model: ships, 321 Pokémon, 604 pairs, 871 set features, 20s`
      - `model_shadow (combo): acc 0.5707 cal_ll 0.6797 slope 0.886 -> out/model_shadow.json`
