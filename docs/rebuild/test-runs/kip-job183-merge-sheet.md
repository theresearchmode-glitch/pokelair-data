# Kip Job 183 — Merge Prep Sheet (`claude/design6` → `main`, then `alt/hh-homescreen` on top)

- **Date / time:** Sun Nov 29, 10:29 AM EST 2026 (`TZ=America/New_York date`)
- **Method:** Isolated detached scratch worktree (`/tmp/kip-job183-merge`, removed after verification; `git worktree list` clean). Nothing pushed to `main` or `claude/design6`. Browser checks: `not checked — needs a browser check: HH/Maggi/Sky`.

## Branch Tips & Merge-Bases (`checked`)

| Ref | Short SHA | Tip subject |
|---|---|---|
| `origin/main` | `12280722d` | `Limitless data 2026-11-29` |
| `origin/claude/design6` | `fa37317d2` | `Merge batch 8 into design6: split-screen formatting fixes (...), Kip 173 home-screen app files` |
| `origin/alt/hh-homescreen` | `e4ddb0774` | `Refuses to break: Build chips keep full names; Kip 182 review fixes (...)` |
| Merge-base (`main` ↔ `design6`) | `e9417e9cb` | Last common ancestor before Nov 25–29 data/pipeline commits on `main` |
| Merge-base (`design6` ↔ `hh-homescreen`) | `3a45675eb` | Batch 8 tip |

---

## Part 1: Pair 1 — `origin/claude/design6` (`fa37317d2`) into `origin/main` (`12280722d`)

- **Merge result (`checked`):** `git merge --no-commit --no-ff origin/claude/design6` exited `1` with **2 conflicting files (3 hunks total)**.
- **`out/` and `data/` safety (`checked`):** `git diff --cached --name-only -- out/ data/` = **empty (0 files)** — `main` keeps all `data/` and `out/` untouched.
- **Auto-merged cleanly (`checked`):** All `app/src/` files (including `app/src/data/post.js` and `app/src/v2/css/sd-dispatch.css`), `.github/workflows/update.yml`, and `.github/workflows/test.yml`'s `data-checks` job (`home-screen-test.mjs` + `public-link-asset-test.mjs` + `sitemap-seo-test.mjs`).

### Conflicting Files & Hunks (`checked`)

#### 1. `.github/workflows/test.yml` — Hunk 1 (lines 5–9, `on.push.paths`)
- **`HEAD` (`origin/main`)** has 20 `main`-only paths (pipeline, regulation, and data tests added on `main` since `e9417e9cb`):
  `'model-settings.json'`, `'experiments/score-ebfix-lock-test.mjs'`, `'experiments/no-rk9-test.mjs'`, `'scrub-names.mjs'`, `'weekly.mjs'`, `'perf.mjs'`, `'regulation.json'`, `'names.mjs'`, `'practice.mjs'`, `'crosscheck.mjs'`, `'experiments/date-switch-test.mjs'`, `'experiments/freshness-test.mjs'`, `'experiments/bo3-tagging-test.mjs'`, `'experiments/shadow-model-test.mjs'`, `'experiments/dec2-landing-fixes-test.mjs'`, `'ratings-snapshot.mjs'`, `'experiments/md-switch-data-gaps-test.mjs'`, `'experiments/news-freshness-test.mjs'`, `'experiments/quiet-launch-alarms-test.mjs'`, `'md-watch.mjs'`.
- **`origin/claude/design6`** has 20 `design6`-only paths (launch, SEO, home-screen, and smoke tests):
  `'experiments/launch-preflight.mjs'`, `'experiments/launch-preflight-test.mjs'`, `'experiments/reg-strings-test.mjs'`, `'experiments/fetch-ps-raw.mjs'`, `'experiments/fetch-ps-raw-test.mjs'`, `'experiments/day-one-pages-test.mjs'`, `'experiments/public-link-asset-test.mjs'`, `'experiments/sitemap-seo-test.mjs'`, `'experiments/home-screen-test.mjs'`, `'experiments/md-dayone-pages-test.mjs'`, `'experiments/helper-modules-test.mjs'`, `'experiments/team-roundtrip-test.mjs'`, `'experiments/jsonld-test.mjs'`, `'experiments/pokemon-desc-test.mjs'`, `'experiments/m19-privacy-test.mjs'`, `'experiments/canon-test.mjs'`, `'experiments/watchdog-test.mjs'`, `'experiments/events-smoke-test.mjs'`, `'experiments/weekly-smoke-test.mjs'`, `'experiments/practice-smoke-test.mjs'`.
- **Which side to keep & why:** **Take the deduplicated UNION of both sides (126 unique paths)** so CI triggers on both `main`'s pipeline/data tests and `design6`'s app/SEO/home-screen tests.

#### 2. `.github/workflows/test.yml` — Hunk 2 (lines 147–166, `code-tests` `run:` list)
- **`HEAD` (`origin/main`, lines 148–149):**
  ```yaml
      # Dec 2 switch (Nov 24): regulation profile, date-based switch, never mixed (formats), the switch-day guard, and M-D day one
      - run: node experiments/reg-profile-test.mjs
  ```
- **`origin/claude/design6` (lines 151–165):**
  ```yaml
      - run: node experiments/launch-preflight-test.mjs
      - run: node experiments/reg-strings-test.mjs
      - run: node experiments/fetch-ps-raw-test.mjs
      - run: node experiments/day-one-pages-test.mjs
      - run: node experiments/md-dayone-pages-test.mjs
      - run: node experiments/helper-modules-test.mjs
      - run: node experiments/jsonld-test.mjs
      - run: node experiments/pokemon-desc-test.mjs
      - run: node experiments/m19-privacy-test.mjs
      - run: node experiments/canon-test.mjs
      - run: node experiments/watchdog-test.mjs
      - run: node experiments/events-smoke-test.mjs
      - run: node experiments/weekly-smoke-test.mjs
      - run: node experiments/practice-smoke-test.mjs
      # Dec 2 switch (Nov 24): regulation never mixed (formats), the switch-day guard, and M-D day one
  ```
- **Which side to keep & why:** **Take BOTH (all 14 `design6` steps + `main`'s `reg-profile-test.mjs`, keeping `main`'s updated comment)** so zero tests are dropped.

#### 3. `app/test/v2-minors.mjs` — Hunk 1 (lines 669–673)
- **`HEAD` (`origin/main`, line 670):** `ok(!tb.length && scr <= 8.05, ... ; was 7.95: Sim OK Nov 22 ...)`
- **`origin/claude/design6` (line 672):** `ok(!tb.length && scr <= 8.05, ... ; before that 7.95: Sim OK Nov 22 ...)`
- **Which side to keep & why:** **Keep `origin/claude/design6` (`app/` code).** Identical assertion (`!tb.length && scr <= 8.05`); only the failure-message wording (`was 7.95:` vs `before that 7.95:`) differs.

---

## Part 2: Files Changed on `main` Since `design6` Last Took `main` (`e9417e9cb..12280722d`)

- **Totals (`checked`):** 61 commits, **216 files** changed:
  - **`data/` (125 files):** `data/index.json`, `data/official/index.json`, `data/official/liquipedia.json`, `data/tour-modes.json`, 42 `data/p/*.json`, 36 `data/t/*.json`, 36 `data/t2/*.json`, and 11 deleted `data/rk9/**/*.json`.
  - **`out/` (36 files):** daily rebuilt `out/*.json` + `out/split/*.json` (including added `out/info.json`, `out/model_shadow.json`, `out/post-suggest.json`, `out/regstate.json`, `out/shadow_scoreboard.json`; deleted `out/official_perf.json`).
  - **Non-`data/`/`out/` (55 files):**
    - `.github/workflows/test.yml`, `.github/workflows/update.yml`
    - `README.md`, `docs/data-pipeline.md`, 5 `docs/rebuild/test-runs/*` reports
    - `app/src/data/post.js`, `app/src/v2/css/sd-dispatch.css`, `app/test/v2-minors.mjs`
    - Pipeline scripts/config (19 files): `crosscheck.mjs`, `formats.mjs`, `health.mjs`, `md-watch.mjs`, `model-settings.json`, `model.mjs`, `names.mjs`, `official.mjs`, `perf.mjs`, `practice.mjs`, `ratings-snapshot.mjs`, `reg-guard.mjs`, `reg.mjs`, `regstate.mjs`, `regulation.json`, `scrub-names.mjs`, `shadow-scoreboard.mjs`, `sources.mjs`, `tour-modes.mjs`, `update.mjs`, `weekly.mjs`
    - `experiments/` (23 files: 19 added, 4 modified — BO3 tagging, date-switch, dec2-landing-fixes, freshness, health-md-switch, known-six-*, md-day-one, md-switch-data-gaps, news-freshness, no-rk9, quiet-launch-alarms, reg-profile, reg-switch, reg, score-ebfix-*, shadow-model, sure-word-*, whytest-recheck).

---

## Part 3: Everything Under `.github/` That Differs (`checked`)

1. **`.github/workflows/test.yml`:**
   - `main` vs `design6`: the 2 conflict hunks above (`on.push.paths` + `code-tests` steps), plus `data-checks` (auto-merged cleanly: `design6` adds `home-screen-test.mjs` and moves `public-link-asset-test.mjs` / `sitemap-seo-test.mjs` into `data-checks`).
   - `design6` vs `hh-homescreen`: +1 line (`- run: node experiments/gift-set-sheet-test.mjs` at line 147 in `code-tests`).
2. **`.github/workflows/update.yml`:**
   - Differs between `main` and `design6` (2 hunks, **auto-merged cleanly keeping `main`'s changes** since `design6` didn't touch `update.yml` after `e9417e9cb`):
     - Line 51: `main` updated the RK9 comment (`out/official_perf.json, was removed Nov 25`).
     - Lines 67–70: `main` added the opt-in `MODEL_SHADOW` `shadow-scoreboard.mjs` step and `MODEL_SHADOW=${{ vars.MODEL_SHADOW || '0' }}` env on `node model.mjs`.
   - `design6` vs `hh-homescreen`: **0 diff**.
3. **All other `.github/` files (`deploy.yml`, `practice-deploy.yml`, `promote.yml`, etc.):** **0 diff** across `main`, `design6`, and `hh-homescreen`.

---

## Part 4: Pair 2 — `origin/alt/hh-homescreen` (`e4ddb0774`, batch 9) on Top of Pair 1

- **Merge result (`checked`):** `git merge --no-commit --no-ff origin/alt/hh-homescreen` exited **`0` — ZERO CONFLICTS (clean auto-merge)**.
- **`.github/workflows/test.yml`:** Auto-merged cleanly, adding `- run: node experiments/gift-set-sheet-test.mjs` into `code-tests`. *(Optional hygiene: `experiments/gift-set-sheet-test.mjs` is not yet in `test.yml` `on.push.paths`; adding it brings the union from 126 to 127.)*
- **`out/` and `data/` safety (`checked`):** `git diff --name-only origin/main -- out/ data/` after both Pair 1 + Pair 2 = **empty (0 files)**.
- **Files changed by Pair 2 (`22 files, +245 / -23`):**
  - `.github/workflows/test.yml` (+1)
  - `app/build.mjs` (+1), `app/parts-v2.json` (+2/-2), `app/shared/pub-paths.json` (+2/-1)
  - CSS: `battle-target.css`, `components.css`, `install.css` (new), `pages.css`, `plot.css`, `ratings.css`, `sd-postroom.css`, `shell.css`, `team-frame.css`
  - JS: `battle-target.js`, `home.js`, `install.js` (new), `pokemon.js`, `postroom.js`, `team.js`, `shell.js`
  - Docs/tests: `docs/rebuild/seo-titles-draft.md` (+1), `experiments/gift-set-sheet-test.mjs` (new, +91)

---

## Node-Only Verification on Combined Merge (`Pair 1 + Pair 2`)

- `timeout 300 node /tmp/kip-job183-merge/experiments/syntax-check.mjs` → `exit=0`, **`syntax-check: all 482 scripts parse`** (`checked`).
- `timeout 300 node /tmp/kip-job183-merge/experiments/gift-set-sheet-test.mjs` → `exit=0`, **`gift-set-sheet-test: all passed`** (`checked`).
- Browser / public-site / `v2-minors` checks: `not checked — needs a browser check: HH/Maggi/Sky`.
