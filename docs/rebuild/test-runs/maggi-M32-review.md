# M32 — Independent Bug Review of Kip's Model & CI Work

- **Date (EST):** Sat Nov 28 09:54:49 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m32-review` (report only, no code changes)
- **Reviewed branches (compared against `origin/claude/design6` `ca97d056`):**
  - `origin/alt/gemini-model-fixes` (`52266158`, H-3 + M-10; `update.mjs` / `-1` handling ignored per M32; `alt/gemini-model-fixes-golive` not present yet)
  - `origin/alt/gemini-model-leak` (`e0cca3aa`, job 81 / H-5)
  - `origin/alt/gemini-ci-tidy` (`da780069`, job 82)

## Verdict

**0 bugs found** in the code going live across all three branches. Every test suite re-run independently passed, `accuracy-gate.mjs` passed on both model branches, and `scoreboard.mjs` reproduced Kip's exact `0.5459` (`4,506` pairs) on the branch's `out/events.json`.

## Code Review Notes

1. **`team-x.mjs`, `six.mjs`, `ctr.mjs`, `scoreboard.mjs`, `model.mjs` (`origin/alt/gemini-model-fixes`):**
   - `cacheKey(t, d)` (`${t}:${d == null ? -1 : d}`) eliminates the `t * 100000 + d` integer collision cleanly.
   - `makeTeamX(MD)` properly handles `mons`, `pairs`, `sets` (`@` item, case-insensitive `#` ability, `:` move) with `setRange` clamping, `capMegas` (top 2 Megas by `monVal`), `MD.team` (`noMega` + `deckBasics(featNames)` guarded by `hasFeats`), and `mixCredit` (`requireCenter: true`).
   - `scoreboard.mjs` now extracts `ab: D[m[2]]` and delegates to `makeTeamX(M)` + `monsToFeats(mons)` — matching the page's computation.
   - `six.mjs` and `ctr.mjs` both delegate `xOf` to `makeTeamX(MD)`, removing duplicate evaluators.
2. **`model.mjs` (`origin/alt/gemini-model-leak`):**
   - `buildFeatures(srcGames)` builds `pairIx`, `pairs`, `tf`, `setNames`, `deckF`, `featSp`, `spFeats`, and `freq` strictly from `srcGames`.
   - `fitPart` uses `fitFeat`, `train` uses `trFeat`, and the final refit `F` uses `TRAIN_ONLY ? trFeat : buildFeatures(G)`. `rawBaseline` and `EXPORT_SPLITS` also receive the split-scoped `feat` object. No remaining leakage from held-out test games into feature selection or centering.
3. **`.github/workflows/test.yml` (`origin/alt/gemini-ci-tidy`):**
   - Adds `if: github.event_name == 'push'` to all 9 `Wait for the rest of a multi-commit change` (`sleep 120`) steps so `workflow_dispatch` and `workflow_run` skip the 2-minute sleep.
   - Switches `github.rest.issues.listForRepo` to `github.paginate(github.rest.issues.listForRepo, ...)` so the `"Live-data audit"` issue is always found past 100 open issues.
4. **Merge note (informational):** `gemini-model-fixes` and `gemini-model-leak` both edit the single-line `paths: [...]` on line 5 of `.github/workflows/test.yml` (trivial resolution: keep both new test paths). Their `model.mjs` hunks do not overlap.

## Independent Test & Scoreboard Re-Runs

All runs executed in clean detached git worktrees of Kip's commits (with `node_modules` linked).

| Check | Branch | Command | Exit | Last Line / Key Output |
|-------|--------|---------|------|------------------------|
| Model fixes unit tests | `gemini-model-fixes` | `node experiments/model-fixes-test.mjs` | `0` | `model-fixes-test: all passed` (5/5) |
| M-D day-one tests | `gemini-model-fixes` | `node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` (22/22) |
| Model leak unit tests | `gemini-model-leak` | `node experiments/model-leak-test.mjs` | `0` | `model-leak-test: all passed` (4/4) |
| Accuracy gate | `gemini-model-fixes` | `node app/build.mjs && node experiments/accuracy-gate.mjs` | `0` | `GATE PASSED` (`ll 0.68048`, baseline `0.68046`, pick `56.37%`, gap `0.99 pts`, `158/188` top-4) |
| Accuracy gate | `gemini-model-leak` | `node app/build.mjs && node experiments/accuracy-gate.mjs` | `0` | `GATE PASSED` (`ll 0.68046`, baseline `0.68046`, pick `56.39%`, gap `0.9 pts`, `158/188` top-4) |
| Scoreboard (branch `out/`, 48,035 games) | `gemini-model-fixes` | `node scoreboard.mjs` | `0` | `teamStrengthOnEvents: {"acc":0.5459,"pairs":4506,"events":114}` (**exact match** to Kip's `0.5459`) |
| Scoreboard (`origin/main` `out/`, 50,960 games) | `gemini-model-fixes` | `git checkout origin/main -- out/ && node scoreboard.mjs` | `0` | `teamStrengthOnEvents: {"acc":0.5391,"pairs":4513,"events":114}` |
