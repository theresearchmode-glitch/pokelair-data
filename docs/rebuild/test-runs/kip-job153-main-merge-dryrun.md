# Kip Job 153 — Dry Run of Next Merge into `main` (`e0d3f5a5`)

- **Date:** Sun Nov 29, 6:07 AM EST
- **Merge sequence tested (isolated detached scratch worktree, removed after run; no merged branch pushed):**
  1. `origin/claude/design6` (`7ab9d8442`) ← `git merge --no-commit --no-ff origin/alt/hh-batch7` (`f5aafcd58`) → **0 conflicts (CLEAN MERGE)**
  2. `origin/main` (`e0d3f5a5`) ← `git merge --no-commit --no-ff <design6+batch7>` → **2 files, 3 conflict hunks total**
- **Check mode:** node-only (`timeout 300`, no browser checks; browser tests on `main` need HH/GitHub).

## Conflicts on `origin/main` (`e0d3f5a5`) ← `design6 + batch7` (`f5aafcd58`)

| # | File | Hunk (lines) | What conflicts | Which side is right |
|---:|---|---|---|---|
| 1 | `.github/workflows/test.yml` | Lines 5–9 (`on.push.paths:`) | `main` has Nov 25–26 paths (`model-settings.json`, `experiments/score-ebfix-lock-test.mjs`, `regulation.json`, `experiments/freshness-test.mjs`, `experiments/bo3-tagging-test.mjs`, `experiments/shadow-model-test.mjs`, `experiments/dec2-landing-fixes-test.mjs`, `ratings-snapshot.mjs`, `experiments/md-switch-data-gaps-test.mjs`, `experiments/news-freshness-test.mjs`, `experiments/quiet-launch-alarms-test.mjs`, `md-watch.mjs`, `scrub-names.mjs`, `weekly.mjs`, `perf.mjs`, `names.mjs`, `practice.mjs`, `crosscheck.mjs`, `experiments/date-switch-test.mjs`, `experiments/no-rk9-test.mjs`); `design6+batch7` adds 19 new paths (`launch-preflight*`, `reg-strings-test`, `fetch-ps-raw*`, `day-one-pages-test`, `public-link-asset-test`, `sitemap-seo-test`, `md-dayone-pages-test`, `helper-modules-test`, `team-roundtrip-test`, `jsonld-test`, `pokemon-desc-test`, `m19-privacy-test`, `canon-test`, `watchdog-test`, `events/weekly/practice-smoke-test`). | **UNION of both sides** (preserve all of `main`'s Nov 25–26 paths + add all 19 `design6+batch7` paths). |
| 2 | `.github/workflows/test.yml` | Lines 147–166 (code-test steps) | `main` has `- run: node experiments/reg-profile-test.mjs`; `design6+batch7` adds 14 new steps (`launch-preflight-test`, `reg-strings-test`, `fetch-ps-raw-test`, `day-one-pages-test`, `md-dayone-pages-test`, `helper-modules-test`, `team-roundtrip-test`, `pokemon-desc-test`, `m19-privacy-test`, `canon-test`, `watchdog-test`, `events-smoke-test`, `weekly-smoke-test`, `practice-smoke-test`). *(Note: `f5aafcd5` moving `sitemap-seo-test` & `jsonld-test` to the today's-data job merged cleanly with 0 conflicts.)* | **BOTH sides** (keep `main`'s `reg-profile-test.mjs` + keep all 14 new `design6+batch7` steps). |
| 3 | `app/test/v2-minors.mjs` | Lines 669–673 | Assertion description prose only: `was 7.95:` (`main`) vs `before that 7.95:` (`design6+batch7`); identical assertion `ok(!tb.length && scr <= 8.05, ...)`. | **Take `design6+batch7`** (`before that 7.95:`) so `main` and `design6` stay byte-identical on `v2-minors.mjs`. |

**Zero conflicts** in `app/src/`, `model.mjs`, `sources.mjs`, `update.mjs`, `health.mjs`, `reg*.mjs`, `worker/`, or `out/` — all of `main`'s Nov 25–26 work survives untouched.

## Node-Only Tests on the Merged Tree (`13/13 PASS`)

| # | Command | Exit | Exact Last Line |
|---:|---|---:|---|
| 0 | `node app/build.mjs --v2 --art=../src/v2/art/ --public --no-static` | 0 | `built dist/v2.html (2908 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |
| 1 | `node experiments/syntax-check.mjs` | 0 | `syntax-check: all 501 scripts parse` |
| 2 | `node experiments/dec2-landing-fixes-test.mjs` | 0 | `ALL PASSED` |
| 3 | `node experiments/stale-date-test.mjs` | 0 | `stale-date-test: ALL PASSED` |
| 4 | `node experiments/fetch-limits-test.mjs` | 0 | `fetch-limits-test: ALL PASSED` |
| 5 | `node experiments/health-md-switch-test.mjs` | 0 | `health-md-switch-test: ALL PASSED` |
| 6 | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` |
| 7 | `node experiments/apply-dec2-patch-test.mjs` | 0 | `apply-dec2-patch-test: ALL 33 PASSED` |
| 8 | `node experiments/fields-audit-dec2-test.mjs` | 0 | `fields-audit-dec2-test: ALL 6 PASSED` |
| 9 | `node experiments/md-dayone-pages-test.mjs` | 0 | `md-dayone-pages-test: ALL PASSED` |
| 10 | `node experiments/day-one-pages-test.mjs` | 0 | `day-one-pages-test: 11 passed, 0 failed` |
| 11 | `node experiments/pokemon-desc-test.mjs` | 0 | `pokemon-desc-test: ALL PASSED` (`346/346` hero Rating & tier matches, `0` mismatches) |
| 12 | `node experiments/jsonld-test.mjs` | 0 | `jsonld-test: ALL PASSED` |
| 13 | `node experiments/sitemap-seo-test.mjs` | 0 | `sitemap-seo-test: ALL PASSED` |

*(Note: `pokemon-desc-test.mjs` initially hit `rc=1` when run right after a non-`--split` build left `app/dist/` dirty; run cleanly on the same merged tree it built `--split --split-routes` and passed `ALL PASSED`, `346/346`.)*
