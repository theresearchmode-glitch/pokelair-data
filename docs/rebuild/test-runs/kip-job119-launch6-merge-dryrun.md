# Kip Job 119 — Dry Run of `origin/alt/hh-launch6` → `origin/alt/main-launch-folded` (`alt/gemini-job119`)

- **Date:** Sun Nov 29, 2026, ~1:31 AM EST (`2026-11-29T06:31Z`)
- **Base (`HEAD` in scratch worktree):** `origin/alt/main-launch-folded` (`b658d45c`)
- **Merged branch:** `origin/alt/hh-launch6` (`e24da78b`)
- **Result:** **Only 1 file conflicts (`.github/workflows/test.yml`, 2 tiny hunks).** All **35 other changed files** (`app/src/**`, `docs/rebuild/**`, `experiments/**`) auto-merge cleanly with `0` conflicts. Nothing was pushed from the scratch merge.

---

## Exact Conflicts (1 File, 2 Hunks)

### File: `.github/workflows/test.yml`

| Hunk | Lines (in merged file) | `HEAD` (`main-launch-folded` `b658d45c`) | `origin/alt/hh-launch6` (`e24da78b`) | Which Side Is Right & Why |
|---|---|---|---|---|
| **Hunk 1** | `L5–L9` (`on.push.paths`) | `main`'s `paths:` list (includes the 20 `main`-only Nov 25–26 files: `model-settings.json`, `regulation.json`, `scrub-names.mjs`, `weekly.mjs`, `perf.mjs`, `names.mjs`, `practice.mjs`, `crosscheck.mjs`, `ratings-snapshot.mjs`, `md-watch.mjs`, `experiments/score-ebfix-lock-test.mjs`, `no-rk9-test.mjs`, `date-switch-test.mjs`, `freshness-test.mjs`, `bo3-tagging-test.mjs`, `shadow-model-test.mjs`, `dec2-landing-fixes-test.mjs`, `md-switch-data-gaps-test.mjs`, `news-freshness-test.mjs`, `quiet-launch-alarms-test.mjs`) | `hh-launch6`'s `paths:` list (adds 6 new files from Jobs 103/106/107/117: `experiments/launch-preflight.mjs`, `experiments/launch-preflight-test.mjs`, `experiments/reg-strings-test.mjs`, `experiments/fetch-ps-raw.mjs`, `experiments/fetch-ps-raw-test.mjs`, `experiments/day-one-pages-test.mjs`, but lacks `main`'s 20 Nov 25–26 files) | **UNION (take `HEAD` + append the 6 new `hh-launch6` paths).** Keeps all 20 of `main`'s Nov 25–26 paths intact AND ensures `promote.yml` / `test.yml` trigger on the 6 new launch6 scripts/tests. |
| **Hunk 2** | `L146–L155` (test job steps) | `# Dec 2 switch (Nov 24): regulation profile, date-based switch, never mixed (formats), the switch-day guard, and M-D day one` + `- run: node experiments/reg-profile-test.mjs` | 4 new test steps (`launch-preflight-test.mjs`, `reg-strings-test.mjs`, `fetch-ps-raw-test.mjs`, `day-one-pages-test.mjs`) + older `# Dec 2 switch (Nov 24): regulation never mixed (formats)...` comment | **BOTH (keep the 4 new `hh-launch6` test steps ABOVE `HEAD`'s `# Dec 2 switch ...` comment and `- run: node experiments/reg-profile-test.mjs`).** Preserves `main`'s `reg-profile-test.mjs` step and updated comment while wiring all 4 new launch6 tests into CI. |

---

## Auto-Merged Files (35 Files, 0 Conflicts)

`app/src/app/` (10 files: `08-render-all.js`, `24-sheet-data.js`, `28-home.js`, `44-share-card.js`, `60-concept-h.js`, `61-concept-h-pages.js`, `63-method.js`, `63-weekly.js`, `66-extras-b.js`, `74-arena.js`), `app/src/body.html`, `app/src/v2/css/` (`pubhome-f3.css`, `shell.css`), `app/src/v2/pages/` (`events.js`, `method.js`, `practice.js`, `thisweek.js`, `track.js`), `docs/rebuild/` (9 files: runbooks + Kip 103/106/107/112/117 reports), and `experiments/` (8 files: `apply-dec2-patch.mjs`, `gen-move-meta.mjs`, plus new `day-one-pages-test.mjs`, `fetch-ps-raw.mjs`, `fetch-ps-raw-test.mjs`, `launch-preflight.mjs`, `launch-preflight-test.mjs`, `reg-strings-test.mjs`).

## Commands Run

1. `git worktree add --detach /tmp/kip-j119-wt origin/alt/main-launch-folded && git -C /tmp/kip-j119-wt merge --no-commit origin/alt/hh-launch6` → `exit=1` (`CONFLICT (content): Merge conflict in .github/workflows/test.yml`), followed by `git merge --abort` and `git worktree remove --force /tmp/kip-j119-wt`.
2. Computed exact set difference of `.github/workflows/test.yml` `paths:` between `b658d45c` and `e24da78b` (`6` launch6-only entries, `20` main-only entries) → `exit=0`.
