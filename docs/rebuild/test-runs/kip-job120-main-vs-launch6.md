# Kip Job 120 — Code-Only Diff: `origin/alt/main-launch3` vs `origin/alt/hh-launch6` (`alt/gemini-job120`)

- **Date:** Sun Nov 29, 2026, ~1:38 AM EST (`2026-11-29T06:38Z`)
- **Branches compared:** `origin/alt/main-launch3` (`e0d3f5a5`, what `main` will be) vs `origin/alt/hh-launch6` (`38d74980`), merge base `e9417e9c`, excluding `out/`, `data/`, `docs/`.
- **Summary:** **74 code files** differ in total:
  - **46 files** are newer on `main-launch3` (Nov 25–26 `main` work + `e0d3f5a5` merge resolutions): **`design6` should simply take `main`'s version after launch.**
  - **27 files** are newer on `hh-launch6` (Kip Jobs 103/106/107/112/117 + HH narrow-width & phone-news fixes): **land into `main` cleanly in tomorrow's merge (0 conflicts), after which `design6` taking `main` matches 100%.**
  - **1 file** (`.github/workflows/test.yml`) changed on both sides: **union in tomorrow's merge (Job 119), then `design6` takes `main`.**

---

## 1. Newer on `main-launch3` (46 files — `design6` takes `main` after launch)

| File | Newer Side | `main-launch3` Commits | `hh-launch6` Latest | Take `main` on `design6`? |
|---|---|---|---|---|
| `.github/workflows/update.yml` | `main-launch3` | `06672c83` Remove out/official_perf.json, the frozen whol; `7b567771` Shadow scoreboard grades only games the models (+1) | `2437c7c1 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `README.md` | `main-launch3` | `06672c83` Remove out/official_perf.json, the frozen whol; `c8dc6830` Remove data/rk9 (RK9's terms, rk9.gg/terms 5.3 | `0c992f69 (2026-11-09)` | **Yes** — `design6` takes `main`'s version after launch |
| `app/src/data/post.js` | `main-launch3` | `b7d60ef3` Limitless data 2026-11-27 | `d4e92fa6 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `crosscheck.mjs` | `main-launch3` | `a43cc7c4` Kip: kip-job28-dec2-landing-review-nov25.txt a; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `5fb2283c (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/bo3-tagging-test.mjs` | `main-launch3` | `a294a064` Kip: k24-p2.txt applied mechanically on origin | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/date-switch-test.mjs` | `main-launch3` | `744d582f` Kip job 28 #5 #6 #8: Smogon first-month wait, ; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/dec2-landing-fixes-test.mjs` | `main-launch3` | `744d582f` Kip job 28 #5 #6 #8: Smogon first-month wait, ; `a43cc7c4` Kip: kip-job28-dec2-landing-review-nov25.txt a | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/freshness-test.mjs` | `main-launch3` | `06672c83` Remove out/official_perf.json, the frozen whol; `fd9cf032` Kip: k23-p3.txt applied mechanically on a2e588 | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/health-md-switch-test.mjs` | `main-launch3` | merge `e0d3f5a5 (2026-11-29)` | `f03ba496 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/known-six-bias.mjs` | `main-launch3` | `a320b06f` Measure why well-known sixes read "said 55%, w | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/known-six-capture.mjs` | `main-launch3` | `a320b06f` Measure why well-known sixes read "said 55%, w | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/known-six-opponents.mjs` | `main-launch3` | `a320b06f` Measure why well-known sixes read "said 55%, w | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/md-day-one-test.mjs` | `main-launch3` | `4c76f14c` Kip: k25-f3.txt applied mechanically on origin; `a2e588bc` md-day-one-test: copies regulation.json too (f | `ca8c2467 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/md-switch-data-gaps-test.mjs` | `main-launch3` | `1aa2fa44` test: add md-switch-data-gaps-test covering sw | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/news-freshness-test.mjs` | `main-launch3` | `b6fafa71` test: add news-freshness-test.mjs and wire int | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/no-rk9-test.mjs` | `main-launch3` | `156129e0` no-rk9-test: check HEAD, not the index (CI's f; `06672c83` Remove out/official_perf.json, the frozen whol (+1) | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/quiet-launch-alarms-test.mjs` | `main-launch3` | `03cd5e41` md-watch + health: use regAt and avoid false p | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/reg-profile-test.mjs` | `main-launch3` | `88bd554b` Reg M-D official (Pokémon HOME news 878, Nov 2; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/reg-switch-test.mjs` | `main-launch3` | `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `017aec48 (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/reg-test.mjs` | `main-launch3` | `35fb5314` reg-test: Reg M-D never switches early, and sw | `a77c4499 (2026-11-17)` | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/score-ebfix-lock-test.mjs` | `main-launch3` | `87a2ac5f` Lock lb/lp in the re-tune too (RETUNE, K_GRID, | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/score-ebfix-table.mjs` | `main-launch3` | `a3b84a28` Score fix check: before/after page scores, ban | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/shadow-model-test.mjs` | `main-launch3` | `7b567771` Shadow scoreboard grades only games the models; `9d23f92a` Kip: k24-p3.txt applied mechanically on HEAD ( | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/sure-word-check.mjs` | `main-launch3` | `d0ce3f35` Score fix follow-up: "how sure" word count and | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/sure-word-validate.mjs` | `main-launch3` | `927e92d5` Measure the "how sure" word on real later resu | — | **Yes** — `design6` takes `main`'s version after launch |
| `experiments/whytest-recheck.mjs` | `main-launch3` | `d0ce3f35` Score fix follow-up: "how sure" word count and | — | **Yes** — `design6` takes `main`'s version after launch |
| `formats.mjs` | `main-launch3` | `744d582f` Kip job 28 #5 #6 #8: Smogon first-month wait, ; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `017aec48 (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `health.mjs` | `main-launch3` | `03cd5e41` md-watch + health: use regAt and avoid false p; `b35fe23c` health: date post.json by ran or updated, neve (+6) | `174b2a4e (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `md-watch.mjs` | `main-launch3` | `03cd5e41` md-watch + health: use regAt and avoid false p | `668f235e (2026-11-24)` | **Yes** — `design6` takes `main`'s version after launch |
| `model-settings.json` | `main-launch3` | `87a2ac5f` Lock lb/lp in the re-tune too (RETUNE, K_GRID,; `837269c5` Strength Score fix (Kip job 35, Sim's yes Nov  | `4441f1fb (2026-11-18)` | **Yes** — `design6` takes `main`'s version after launch |
| `model.mjs` | `main-launch3` | `87a2ac5f` Lock lb/lp in the re-tune too (RETUNE, K_GRID,; `837269c5` Strength Score fix (Kip job 35, Sim's yes Nov  (+2) | `009b84e1 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `names.mjs` | `main-launch3` | `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `7d06bb97 (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `official.mjs` | `main-launch3` | `44ea888e` Contact: hello@nastyplot.org in the data jobs'; `a43cc7c4` Kip: kip-job28-dec2-landing-review-nov25.txt a (+1) | `4253824b (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `perf.mjs` | `main-launch3` | `06672c83` Remove out/official_perf.json, the frozen whol; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `0c992f69 (2026-11-09)` | **Yes** — `design6` takes `main`'s version after launch |
| `practice.mjs` | `main-launch3` | `5bedadad` weekly, practice: refresh empty stamped file o; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `5fb2283c (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `ratings-snapshot.mjs` | `main-launch3` | `f5dbe7cb` ratings-snapshot: skip unrated stat-floor plac | `2e86ac9e (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `reg-guard.mjs` | `main-launch3` | `8bf11d41` reg-guard: guard regstate and model_shadow on ; `06672c83` Remove out/official_perf.json, the frozen whol | `a8c81b76 (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `reg.mjs` | `main-launch3` | `744d582f` Kip job 28 #5 #6 #8: Smogon first-month wait, ; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `25c3464b (2026-11-24)` | **Yes** — `design6` takes `main`'s version after launch |
| `regstate.mjs` | `main-launch3` | `4c76f14c` Kip: k25-f3.txt applied mechanically on origin | `2e86ac9e (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |
| `regulation.json` | `main-launch3` | `f3bb0f82` Reg M-D: 24 new Pokémon + 4 Megas (pokemon.com; `88bd554b` Reg M-D official (Pokémon HOME news 878, Nov 2 (+3) | — | **Yes** — `design6` takes `main`'s version after launch |
| `scrub-names.mjs` | `main-launch3` | `c8dc6830` Remove data/rk9 (RK9's terms, rk9.gg/terms 5.3 | `67091535 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `shadow-scoreboard.mjs` | `main-launch3` | `7b567771` Shadow scoreboard grades only games the models; `9d23f92a` Kip: k24-p3.txt applied mechanically on HEAD ( | — | **Yes** — `design6` takes `main`'s version after launch |
| `sources.mjs` | `main-launch3` | `a43cc7c4` Kip: kip-job28-dec2-landing-review-nov25.txt a; `9e809464` Kip: kip-job21-date-switch-nov25.txt applied m | `67e1c5f4 (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `tour-modes.mjs` | `main-launch3` | `a294a064` Kip: k24-p2.txt applied mechanically on origin | `698d5633 (2026-11-18)` | **Yes** — `design6` takes `main`'s version after launch |
| `update.mjs` | `main-launch3` | `03cd5e41` md-watch + health: use regAt and avoid false p; `a43cc7c4` Kip: kip-job28-dec2-landing-review-nov25.txt a (+1) | `4253824b (2026-11-29)` | **Yes** — `design6` takes `main`'s version after launch |
| `weekly.mjs` | `main-launch3` | `5bedadad` weekly, practice: refresh empty stamped file o; `c8dc6830` Remove data/rk9 (RK9's terms, rk9.gg/terms 5.3 | `5fb2283c (2026-11-25)` | **Yes** — `design6` takes `main`'s version after launch |

## 2. Newer on `hh-launch6` (27 files — land into `main` tomorrow, then `design6` takes `main`)

| File | Newer Side | `main-launch3` Latest | `hh-launch6` Commits | Take `main` after merge? |
|---|---|---|---|---|
| `app/src/app/08-render-all.js` | `hh-launch6` | merge `82f0b43e (2026-11-25)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/24-sheet-data.js` | `hh-launch6` | merge `e2424d55 (2026-11-26)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/28-home.js` | `hh-launch6` | merge `9f93e296 (2026-11-17)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/44-share-card.js` | `hh-launch6` | merge `c15f4971 (2026-11-15)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/60-concept-h.js` | `hh-launch6` | merge `2f97b7b9 (2026-11-26)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/61-concept-h-pages.js` | `hh-launch6` | merge `0c067290 (2026-11-16)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/63-method.js` | `hh-launch6` | merge `6cad87cb (2026-11-15)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/63-weekly.js` | `hh-launch6` | merge `c15f4971 (2026-11-15)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/66-extras-b.js` | `hh-launch6` | merge `0c067290 (2026-11-16)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/app/74-arena.js` | `hh-launch6` | merge `73163037 (2026-11-25)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/body.html` | `hh-launch6` | merge `88207ab2 (2026-11-21)` | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/css/pubhome-f3.css` | `hh-launch6` | merge `d261b9f2 (2026-11-29)` | `9e296ba9` Two narrow-width overflows from Maggi M57 (43 ; `eec4cee5` Home receipt legend: chips flow inline with ba | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/css/shell.css` | `hh-launch6` | merge `0a345467 (2026-11-26)` | `9e296ba9` Two narrow-width overflows from Maggi M57 (43  | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/pages/events.js` | `hh-launch6` | merge `814ad8a1 (2026-11-25)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/pages/method.js` | `hh-launch6` | merge `d70c5fa7 (2026-11-22)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/pages/practice.js` | `hh-launch6` | merge `1c3c1b33 (2026-11-25)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/pages/thisweek.js` | `hh-launch6` | merge `814ad8a1 (2026-11-25)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/src/v2/pages/track.js` | `hh-launch6` | merge `0e9c0764 (2026-11-23)` | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `app/test/v2-minors.mjs` | `hh-launch6` | merge `e0d3f5a5 (2026-11-29)` | `38d74980` Home on phones: a long news lead headline is 2 | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/apply-dec2-patch.mjs` | `hh-launch6` | merge `a3d7622b (2026-11-27)` | `f5b12c9a` Job 107: add fetch-ps-raw.mjs + test, drop sta | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/day-one-pages-test.mjs` | `hh-launch6` | — | `c990eb3c` kip job 117: Reg M-D day-1 and empty-data page | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/fetch-ps-raw-test.mjs` | `hh-launch6` | — | `f5b12c9a` Job 107: add fetch-ps-raw.mjs + test, drop sta | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/fetch-ps-raw.mjs` | `hh-launch6` | — | `f5b12c9a` Job 107: add fetch-ps-raw.mjs + test, drop sta | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/gen-move-meta.mjs` | `hh-launch6` | merge `0b3c46a5 (2026-11-25)` | `6f485a34` Job 112: stable key ordering + path.resolve in | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/launch-preflight-test.mjs` | `hh-launch6` | — | `f5b12c9a` Job 107: add fetch-ps-raw.mjs + test, drop sta; `637b7857` Job 103: launch-morning go/no-go preflight scr | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/launch-preflight.mjs` | `hh-launch6` | — | `f5b12c9a` Job 107: add fetch-ps-raw.mjs + test, drop sta; `637b7857` Job 103: launch-morning go/no-go preflight scr | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |
| `experiments/reg-strings-test.mjs` | `hh-launch6` | — | `090af0bc` Job 106: replace 12 hard-coded Reg M-C UI stri | Lands on `main` in tomorrow's `hh-launch6` merge; then `design6` takes `main` |

## 3. Changed on Both Sides (1 file)

| File | Newer Side | `main-launch3` Commits | `hh-launch6` Latest | Resolution |
|---|---|---|---|---|
| `.github/workflows/test.yml` | Both (merge union) | `03cd5e41` md-watch + health: use regAt and avoid false p; `b6fafa71` test: add news-freshness-test.mjs and wire int (+8) | `e24da78b (2026-11-29)` | Merge union tomorrow (Job 119), then `design6` takes `main` |

## Post-Launch Sync Plan (Zero Future Conflicts)
1. Tomorrow: merge `origin/alt/hh-launch6` (`38d74980`) into `main` (resolving only `.github/workflows/test.yml`, per Job 119).
2. After launch: fast-forward or merge `main` into `claude/design6` (keeping `design6`’s `out/` if needed for preview, taking `main`’s code on all 74 files). From that point on, `main` and `claude/design6` have **0 code diffs**.
