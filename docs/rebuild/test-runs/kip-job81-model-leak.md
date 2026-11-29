# Job 81 — `model.mjs` Train/Test Feature Selection & Centering Leakage (Audit H-5)

- **Date (America/New_York):** Checked via `TZ=America/New_York date` (Sat Nov 28, 2026)
- **Branch:** `alt/gemini-model-leak` (from `origin/claude/design6` `ca97d056`)

---

## 1. Leakage Verified on Real Data (`out/matches.json`)

Before this fix, `model.mjs` built `pairIx` (`>= 30` distinct teams), `keep` (`>= 40` distinct decks), and `freq[j]` (per-species set centering) across **all** `48,035` games (`G`) before splitting into `train` (`39,312` games) and `test` (`8,723` games, `109` held-out events):

- **Pairs (`>= 30` teams):** `691` across all `G` vs `605` in `train` only -> **`86` pairs leaked** from held-out test games into feature selection.
- **Set features (`>= 40` decks):** `948` across all `G` vs `864` in `train` only -> **`84` set features leaked** from held-out test games into feature selection.
- **Centering (`freq[j]`):** Computed over all `G` instead of `train` only, leaking held-out deck frequencies into both training and test evaluation.

---

## 2. Fix Implemented

- **`model.mjs`:** Extracted `buildFeatures(srcGames)` computing `pairIx`, `pairs`, `tf`, `setNames`, `deckF`, `featSp`, `spFeats`, and `freq` strictly from `srcGames`, and passed `feat` into `fit(games, opt, feat)` and `rawBaseline(games, feat)`:
  - Validation tuning (`fitPart` -> `val`): uses `fitFeat = buildFeatures(fitPart)`.
  - Held-out evaluation (`train` -> `test`, `species`, `withSets`, `noSkill`, `noPairs`, `calib`): uses `trFeat = buildFeatures(train)`.
  - Final shipped refit (`GF = TRAIN_ONLY ? train : G`): uses `finalFeat = TRAIN_ONLY ? trFeat : buildFeatures(G)` so the shipped `out/model.json` still trains on all games while `TRAIN_ONLY=1` stays strictly train-only.
- **`experiments/model-leak-test.mjs`** (wired into `.github/workflows/test.yml`): fail-first synthetic test proving `TRAIN_ONLY=1` excludes test-leaked features (`10` train + `45` test decks) and uses train-only `setFreq` (`0.50` vs leaked `0.25`), while the final shipped refit still uses all games (`0.25`).

---

## 3. Held-Out Log-Loss & Calibration: Before vs After (`out/matches.json`, 8,723 held-out games)

As expected when removing leakage, the honest held-out metrics are slightly worse (`+0.00015` calibrated log-loss, `-0.10` percentage points accuracy), while the shipped refit on all games is unchanged (`319` Pokémon, `691` pairs, `948` set features, `p50 0.4259`, `p99 0.9483`) and still beats `raw_win_rates` (`0.6856`) by `0.0055`:

| Metric (held-out `test`, 8,723 games, 109 events) | Before (leaked `G`) | After (honest `train` only) | Delta |
|---|---:|---:|---:|
| Calibrated log-loss (`with_sets`) | `0.67993` | `0.68008` | `+0.00015` |
| Uncalibrated log-loss (`model_teams_only`) | `0.6800` | `0.6802` | `+0.0002` |
| Accuracy (`model_teams_only`) | `56.28%` (`0.5628`) | `56.18%` (`0.5618`) | `-0.10 pts` |
| Calibration slope (`calib`) | `0.914` | `0.915` | `+0.001` |
| Events beating coin flip | `89/108` | `89/108` | `0` |
| Accuracy with known players | `58.86%` (`0.5886`) | `58.67%` (`0.5867`) | `-0.19 pts` |
| Raw win-rate baseline log-loss | `0.6856` | `0.6856` | `0` |

---

## 4. Verification Commands

- `node experiments/model-leak-test.mjs` (BEFORE): `model-leak-test: 2 failed` (exit `1`)
- `node experiments/model-leak-test.mjs` (AFTER): `model-leak-test: all passed` (exit `0`)
- `node experiments/md-day-one-test.mjs`: `ALL 22 TESTS PASSED` (exit `0`)
- `MODEL_OUT=/tmp/model-leak-before.json node model.mjs`: `model: ships, 319 Pokémon, 691 pairs, 948 set features, 269s` (exit `0`)
- `MODEL_OUT=/tmp/model-leak-after.json node model.mjs`: `model: ships, 319 Pokémon, 691 pairs, 948 set features, 258s` (exit `0`)
