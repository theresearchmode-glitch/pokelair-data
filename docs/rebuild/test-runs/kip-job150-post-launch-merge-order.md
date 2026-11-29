# Kip Job 150 — After-Launch Merge Order Dry Run

- **Date:** Sun Nov 29, 5:38 AM EST
- **Base tested:** `origin/alt/hh-batch7` (`2572db5da`) in an isolated detached scratch worktree (removed after run; **no merged branch pushed**).
- **Check mode:** node-only (`timeout 300`, no browser checks; browser/CI checks marked `needs a browser check: HH/Maggi`).

## Recommended Order (Safest First)

| Order | Branch (tip SHA) | Files | Conflicts | Why this position | Node-only suite after merge |
|---:|---|---:|---|---|---|
| 1 | `origin/alt/gemini-job144` (`60458d96d`) — words guard in merge gate | 5 | **0** | Zero app/workflow touches; adds `words-guard.mjs` to `merge-check.sh` so every later UI merge (especially `job149`) is automatically guarded. | **11/11 PASS** (`syntax-check` 482, `v2-guard` clean, `words-guard` 0/0, `words-guard-test`, `md-dayone-pages`, `day-one-pages` 11/11, `helper-modules`, `apply-dec2-patch` 33/33, `fields-audit-dec2` 6/6, `rules-fixes` 14/14, `v2` preview build 4462 KB) |
| 2 | `origin/alt/gemini-ci-split` (`7b18dc624`) — parallel CI jobs (`test.yml`) | 3 | **0** | Splits CI into parallel jobs so batches 2 and 3 run faster on GitHub. **Semantic check verified:** all 6 new `hh-batch7` tests (`sitemap-seo-test`, `md-dayone-pages-test`, `helper-modules-test`, `events-smoke-test`, `weekly-smoke-test`, `practice-smoke-test`) survive intact at `test.yml:145-155`. | **11/11 PASS** (`syntax-check` 482, all 11 identical green) |
| 3 | `origin/alt/gemini-job149` (`56a2f980a`) — Label in Name (36/37 templates, 98.2%) | 20 | **0** | Based directly on `hh-batch7` (`2572db5da`); `aria-label` + inline tag spacing only (zero logic/build changes). `words-guard` reports `8 tested phrase line(s) touched, 0 missing`. | **11/11 PASS** (`v2` preview build 4463 KB, `words-guard` 8 touched / 0 missing) |
| 4 | `origin/alt/gemini-job136` (`a7efe977e`) — speed split (Job 83 + Sky S1) | 11 | **0** | Touches `app/build.mjs`, `bridge.js`, `team.js`, `thisweek.js` (auto-merged cleanly with `job149`'s `thisweek.js` `aria-label` edits), and 4 `app/src/app/` files. Needs browser/route-split verification on GitHub. | **11/11 PASS** (`v2` preview build 4464 KB, `words-guard` 8 touched / 0 missing) |
| 5 | `origin/alt/gemini-job121` (`dd0d399e1`) — design6 takes `main`'s 46 newer files | 47 | **0** | Largest diff (47 data/workflow/experiment files including `update.yml`, `crosscheck.mjs`, `update.mjs`, `weekly.mjs`); keeping it last isolates any CI/data-job surprise from blocking smaller batches. | **11/11 PASS** (`syntax-check` 501 scripts parse) + **`merge-gate-test: ALL PASSED`** |

**Total across all 5 sequential merges:** **0 git conflicts**, **55/55 node-only test runs PASS**, plus **`merge-gate-test: ALL PASSED`** on the final combined tree.

## Recommended GitHub Batches (3 Batches)

1. **Post-Launch Batch A (Tooling + CI, lowest site risk):** `alt/gemini-job144` + `alt/gemini-ci-split`
   - Zero visitor-facing HTML/JS/CSS changes.
   - Activates `words-guard` in the merge gate and parallelizes GitHub Actions immediately for Batches B and C.
   - Verify on GitHub: new parallel `test.yml` jobs all run and stay green (including the 6 `hh-batch7` tests at `test.yml:145-155`).
2. **Post-Launch Batch B (UI Accessibility + Speed Split):** `alt/gemini-job149` + `alt/gemini-job136`
   - Both touch `app/src/v2/` (0 conflicts between them, even in `thisweek.js`).
   - Run full browser suite (`v2-minors`, `behaviour/*`, `split-routes-cross-test`, Maggi axe `label-content-name-mismatch` re-run) on GitHub (**needs a browser check: HH/Maggi**).
   - *(Note: if HH wants to isolate `job136`'s route-split build change from `job149`'s `aria-label` batch, ship `job149` first and `job136` right after — both are 0-conflict.)*
3. **Post-Launch Batch C (Repo Convergence):** `alt/gemini-job121` alone
   - Largest file count (47 files: `update.yml`, `update.mjs`, `weekly.mjs`, `crosscheck.mjs`, `experiments/*`).
   - Shipping it as its own clean batch makes it trivial to inspect GitHub's data-check and workflow runs without mixing in UI/build diffs.
