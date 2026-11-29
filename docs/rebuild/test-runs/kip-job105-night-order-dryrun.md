# Job 105 — Literal Dry-Run of `THE NIGHT ORDER` (Steps 3 & 6) on `origin/alt/hh-launch6`

- **Date:** Sun Nov 29, 12:20 AM EST
- **Commit tested:** `origin/alt/hh-launch6` (`d9f69b4e`) in a detached scratch worktree with frozen `out/` (`0c992f6977bc1cecc4e03eb269969a82b99681cf`); repo `out/` untouched.
- **Simulated clock:** `2026-12-02T02:30:00Z` (via `--now 2026-12-02T02:30:00Z` for `apply-dec2-patch.mjs`, and a `Date` preload for scripts without `--now`).
- **Test `--add` file (1 made-up Pokémon):** `[{"n": "Testmon", "b": "Testmon", "t": ["Fire", "Steel"], "st": [91, 90, 106, 130, 106, 77], "a": ["Flash Fire"], "learnFrom": "Heatran"}]`.
- **Source followed:** `docs/rebuild/md-start-night-plan.md:20-30` (`## THE NIGHT ORDER`).

---

## Command-by-Command Results

### Step 3 — `PATCH FIRST` (`md-start-night-plan.md:23`)
| Step | Command (literal from doc + fake Dec 2 02:30Z clock) | Exit | Exact Last Line | Result |
|---|---|---|---|---|
| 3a | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | `0` | `apply-dec2-patch: note: generated files were patched on top; fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2).` | **PASS** |
| 3b | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` | **PASS** |
| 3c | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 7 PASSED` | **PASS** |
| 3d | `node -r /tmp/job105-clock.cjs experiments/rules-fixes-test.mjs --src` | `0` | `14/14 passed (source vm)` | **PASS** |

### Step 6 — `ROSTER SECOND` (`md-start-night-plan.md:26-29`)
| Step | Command (literal from doc) | Exit | Exact Last Line | Result |
|---|---|---|---|---|
| 6a | `node experiments/md-roster-step.mjs --add /tmp/job105-add.json --write` | `1` | `md-roster-step ERROR: Showdown is not built at /tmp/job105-wt-eu0Xkd/node_modules/pokemon-showdown (run \`node build\` inside pokemon-showdown first)` | **FAIL (missing `--ps`)** |
| 6b | `node experiments/gen-move-meta.mjs` | `1` | `Node.js v22.23.5` (`code: 'ERR_INVALID_ARG_VALUE'`) | **FAIL (missing 2 positional dirs)** |
| 6c | `node experiments/gen-info-text.mjs` | `2` | `set PSDIR` | **FAIL (missing `PSDIR=...`)** |
| 6d | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | `0` | `apply-dec2-patch: nothing to change (the patch is already in)` | **PASS (idempotent)** |
| 6e | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` | **PASS** |
| 6f | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 7 PASSED` | **PASS** |
| 6g | `node -r /tmp/job105-clock.cjs experiments/rules-fixes-test.mjs --src` | `0` | `14/14 passed (source vm)` | **PASS** |
| 6h | `node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` | **PASS** |

---

## What Is Missing or Wrong in `THE NIGHT ORDER` (`md-start-night-plan.md:23-29`)

1. **Step 6a (`md-start-night-plan.md:27`) — missing `--ps <showdown dir>` (and optional `--reg M-D`, `--items`, `--sprites`):**
   - Running `node experiments/md-roster-step.mjs --add <file> --write` literally fails with exit `1` because `pokemon-showdown` is not built in `node_modules/pokemon-showdown`. The command needs `--ps <built-showdown-dir>` (pinned commit `1242c1e2d9763ba5b85d33f13aecb89bae19ae3d`), and if switching the built-in regulation/items on the same run, `--reg M-D --items <items.txt> --sprites <map.json>`.
2. **Step 6b (`md-start-night-plan.md:27`) — `node experiments/gen-move-meta.mjs` needs 2 positional directory arguments:**
   - `experiments/gen-move-meta.mjs:4-5` defaults to hardcoded Windows paths `'C:/Users/<you>/code/pl-mech/sim/'` and `'C:/Users/<you>/code/pl-verify/'`, throwing `ERR_INVALID_ARG_VALUE` on Linux (or any machine without those folders). The doc must specify `node experiments/gen-move-meta.mjs <ps-dir> <verify-dir-with-@smogon/calc+@pkmn/dex>`.
3. **Step 6c (`md-start-night-plan.md:27`) — `node experiments/gen-info-text.mjs` requires `PSDIR=...`:**
   - `experiments/gen-info-text.mjs:11` exits `2` (`set PSDIR`) unless `PSDIR=<dir with raw Showdown files, '/' as '_'>` is set in the environment. Not mentioned in `THE NIGHT ORDER`.
4. **Step 6 (`md-start-night-plan.md:29`) — `rules-fixes-test` needs `--src` (or a fresh build first):**
   - Without `--src`, `experiments/rules-fixes-test.mjs` reads a built `app/dist/v2.html`, which hasn't been rebuilt yet in step 6. Writing `node experiments/rules-fixes-test.mjs --src` avoids testing stale `app/dist/v2.html`.
5. **Minor stale log line in `apply-dec2-patch.mjs` (Step 3a):**
   - `apply-dec2-patch.mjs` still prints `fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2)` even though `fields-audit.mjs` now accepts the patched accuracies from `02:00Z`.
