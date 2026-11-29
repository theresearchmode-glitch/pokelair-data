# Kip Job 121 — Trial Convergence Branch (`alt/gemini-job121`)

- **Date:** Sun Nov 29, 2026, ~1:43 AM EST (`2026-11-29T06:43Z`)
- **Base:** `origin/alt/hh-launch6` (`38d74980`)
- **Source of converged files:** `origin/alt/main-launch3` (`e0d3f5a5`) — all **46** code files newer on `main-launch3` (per Job 120) applied in **5 grouped commits**:
  1. `5d5c5669` — `converge 1/5: regulation profile, data jobs, and health from main-launch3` (`19` files: `regulation.json`, `formats.mjs`, `reg.mjs`, `reg-guard.mjs`, `regstate.mjs`, `md-watch.mjs`, `names.mjs`, `update.mjs`, `official.mjs`, `sources.mjs`, `crosscheck.mjs`, `perf.mjs`, `practice.mjs`, `weekly.mjs`, `ratings-snapshot.mjs`, `tour-modes.mjs`, `scrub-names.mjs`, `health.mjs`, `README.md`)
  2. `af9fa76f` — `converge 2/5: frozen Strength Score model, ridge lock, and shadow scoreboard from main-launch3` (`3` files: `model.mjs`, `model-settings.json`, `shadow-scoreboard.mjs`)
  3. `9d2443cc` — `converge 3/5: update.yml workflow and post.js news items from main-launch3` (`2` files: `.github/workflows/update.yml`, `app/src/data/post.js`)
  4. `19b38256` — `converge 4/5: data, regulation-switch, and model tests from main-launch3` (`16` test files in `experiments/`)
  5. `1c895785` — `converge 5/5: Strength Score research scripts from main-launch3` (`6` research scripts in `experiments/`)

## Headline Verdict

- **44 / 45 pure-Node tests PASSED** (`0` code regressions; `design6` does NOT depend on any older version of the 46 files!).
- **1 / 45 FAILED (`experiments/no-rk9-test.mjs`, `exit=1`) — and ONLY because of leftover `data/rk9/` and `out/official_perf.json` still tracked on `hh-launch6`/`design6`:**
  ```text
  FAIL no data/rk9 folder
  pass no script, page file or workflow reads data/rk9
  FAIL out/official_perf.json is not in the repo
  pass no data job or page file reads it
  ```
  Neither file is read by any script, page, or workflow on `design6`. Removing `data/rk9/` and `out/official_perf.json` during post-launch convergence (matching `main`'s `c8dc6830` and `06672c83`) will bring the pure-Node suite to **45 / 45 PASS**.
- **Browser tests in `.github/workflows/test.yml`** (`app/test/run.mjs`, `app/test/v2-minors.mjs`, `experiments/public-site-test.mjs`, `experiments/accuracy-gate.mjs`, etc. — 122 scripts that import Playwright or require a `--public` prerender): **needs a browser check: HH/Maggi**.

---

## Full Pure-Node Test Results (45 Scripts Run on `alt/gemini-job121`)

| Result | Script | Last Line |
|---|---|---|
| PASS | `app/test/no-names.mjs` | `no-names: 1083 player fields checked, 0 not an ID or stand-in` |
| PASS | `app/test/perf-docs.mjs` | `perf-docs: behaviour fixture "meta/perf" has 7 of 7 perf.json parts; built doc has 7` |
| PASS | `app/test/test-ids.mjs` | `test-ids: 487 tests, every ID unique inside its group` |
| PASS | `app/test/tokens-doc.mjs` | `tokens-doc: up to date (786 tokens)` |
| PASS | `app/test/v2-guard.mjs` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` |
| PASS | `experiments/apply-dec2-patch-test.mjs` | `apply-dec2-patch-test: ALL 30 PASSED` |
| PASS | `experiments/backup-sources-test.mjs` | `6/6 passed (backup-sources-test)` |
| PASS | `experiments/bo3-tagging-test.mjs` | `bo3-tagging-test: PASS (all 18 assertions passed)` |
| PASS | `experiments/box-dl-a11y-test.mjs` | `PASS: <dl class="mb-nums"> keeps <small> inside <dd> (valid HTML5 definition-list)` |
| PASS | `experiments/count-worker-test.mjs` | `ALL PASSED (40)` |
| PASS | `experiments/date-switch-test.mjs` | `ALL PASSED` |
| PASS | `experiments/day-one-pages-test.mjs` | `day-one-pages-test: 10 passed, 0 failed` |
| PASS | `experiments/dec2-landing-fixes-test.mjs` | `ALL PASSED` |
| PASS | `experiments/feedback-guard-test.mjs` | `ALL PASSED (51)` |
| PASS | `experiments/feedback-worker-test.mjs` | `exit=0` |
| PASS | `experiments/fetch-limits-test.mjs` | `fetch-limits-test: ALL PASSED` |
| PASS | `experiments/fetch-ps-raw-test.mjs` | `fetch-ps-raw-test: ALL PASSED` |
| PASS | `experiments/fields-audit-dec2-test.mjs` | `fields-audit-dec2-test: ALL 6 PASSED` |
| PASS | `experiments/fields-audit.mjs` | `PASS: every VGC-relevant field is in the data and used by the engine` |
| PASS | `experiments/freshness-test.mjs` | `ALL PASSED` |
| PASS | `experiments/health-md-switch-test.mjs` | `health-md-switch-test: ALL PASSED` |
| PASS | `experiments/health-official-empty-test.mjs` | `health-official-empty-test: all passed` |
| PASS | `experiments/launch-preflight-test.mjs` | `launch-preflight-test: ALL PASSED` |
| PASS | `experiments/md-day-one-test.mjs` | `ALL 22 TESTS PASSED` |
| PASS | `experiments/md-switch-data-gaps-test.mjs` | `md-switch-data-gaps-test: ALL PASSED` |
| PASS | `experiments/merge-gate-test.mjs` | `merge-gate-test: ALL PASSED` |
| PASS | `experiments/model-fixes-test.mjs` | `model-fixes-test: all passed` |
| PASS | `experiments/model-leak-test.mjs` | `model-leak-test: all passed` |
| PASS | `experiments/news-freshness-test.mjs` | `news-freshness-test: ALL PASSED` |
| **FAIL (1)** | `experiments/no-rk9-test.mjs` | `FAIL no data/rk9 folder` + `FAIL out/official_perf.json is not in the repo` (both still tracked on `design6`; 0 code references) |
| PASS | `experiments/post-data-test.mjs` | `ALL PASS` |
| PASS | `experiments/post-news-ran-test.mjs` | `post-news-ran-test: ALL PASSED` |
| PASS | `experiments/post-news-test.mjs` | `ALL PASS` |
| PASS | `experiments/quiet-launch-alarms-test.mjs` | `quiet-launch-alarms-test: ALL PASSED` |
| PASS | `experiments/reg-guard-test.mjs` | `ALL PASSED` |
| PASS | `experiments/reg-profile-test.mjs` | `all passed` |
| PASS | `experiments/reg-strings-test.mjs` | `reg-strings-test: ALL PASSED` |
| PASS | `experiments/reg-switch-test.mjs` | `ALL PASSED` |
| PASS | `experiments/replays-outage-test.mjs` | `replays-outage-test: all passed` |
| PASS | `experiments/replays-test.mjs` | `ok   teams with an unknown Pokémon are skipped` |
| PASS | `experiments/score-ebfix-lock-test.mjs` | `score-ebfix-lock-test: PASS (lb and lp stay locked in the daily run and the re-tune; LB/LP env still override)` |
| PASS | `experiments/shadow-model-test.mjs` | `shadow-model-test: PASS (byte-identical live model, valid combo shadow + bc d=4, paired scoreboard across 2 days)` |
| PASS | `experiments/stale-date-test.mjs` | `stale-date-test: ALL PASSED` |
| PASS | `experiments/syntax-check.mjs` | `syntax-check: all 488 scripts parse` |
| PASS | `experiments/tour-modes-test.mjs` | `tour-modes: all passed` |
