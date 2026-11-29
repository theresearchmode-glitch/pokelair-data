# Job 80 — Strength Score Model Fixes (Audit H-3, M-10, L-5)

- **Date (America/New_York):** Sat Nov 28 08:34:27 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/gemini-model-fixes` (from `origin/claude/design6` `ca97d056`; pushed with a real GitHub Actions run)

---

## 1. Audit Claims Verified with Real Numbers (Before Fixes)

| Audit ID | Claim | Verified on real repo data (`checked`) |
|---|---|---|
| **H-3a/b** | `six.mjs` and `ctr.mjs` omit `MD.team` (`noMega`, `protectLow`) from `xOf(t, d)` | **Confirmed.** `out/model.json` has `MD.team = { noMega: -0.696, protectLow: -0.1604 }`. Neither `six.mjs` nor `ctr.mjs` read `MD.team`, so per-six residuals (`sixes`) and counter logits (`ctr`) absorbed those terms and double-counted them when combined with model `x`. On synthetic fixture where wins match `MD.team` exactly (`noMega=-2, protectLow=-1`), `six.mjs` produced `dA=+0.151, dB=-0.151` (should be `~0`) and `ctr.mjs` produced `maxCtr=22` (should be `~0`). |
| **H-3c** | `scoreboard.mjs` splits set keys on `/[@:]/` (no `#`), dropping ability features and `MD.team` | **Confirmed.** `out/model.json` has `948` `MD.sets` features, of which **`144`** are `#Ability` features (`Sneasler#Unburden`, `Incineroar#Intimidate`, `Whimsicott#Prankster`, etc.). `scoreboard.mjs:18` split on `/[@:]/` and line 28 did not even read `D[m[2]]` (ability) from `events.json`, and omitted `MD.team`. Baseline `out/scoreboard.json` `teamStrengthOnEvents`: `acc: 0.5402` (`4,508` pairs, `114` events). |
| **M-10** | `model.mjs` cache keys `t * 100000 + d` / `t * 100000 + (d ?? 99999)` collide once `decks >= 99999` | **Confirmed.** `model.mjs:64,109` used `* 100000` (`out/matches.json` currently has `7,471` teams and `12,652` decks — not colliding yet, will collide once `decks >= 99999`). |
| **L-5** | `update.mjs` keeps winner `"-1"` (no result) and turns it into `0.5` draws in `out/matches.json` | **Confirmed.** `data/p/*.json` currently contains **`3,155`** `"-1"` (no result) pairings vs **`124`** real `"0"` draws (`54,816` decisive wins). `out/matches.json` has `50,055` rows of which **`1,636`** have `res = 0.5` (inflated by `"-1"` rows). Note: `model.mjs`, `six.mjs`, `ctr.mjs`, and `scoreboard.mjs` already filter `g[2] !== .5`, so `-1` rows did not enter model training, only polluted `out/matches.json`. |

---

## 2. Fixes Implemented

- **[`team-x.mjs`](../../team-x.mjs)** (new shared helper):
  - `makeTeamX(MD)`: single evaluator for `mons`, `pairs`, centered & clamped `sets` splitting on `/[@:#]/` (case-insensitive `#Ability` matching), `MD.team` via `deckBasics(featNames)` from `team-basics.mjs`, plus optional `capMegas` and `mixCredit` for `scoreboard.mjs`.
  - `monsToFeats(mons)`: converts `events.json` `[{n, it, ab, mv}]` tuples into feature strings.
  - `cacheKey(t, d)` (`"${t}:${d ?? -1}"`) and `pairingResult(a, b, win)` (`1` / `0` / `0.5` for `'0'` / `null` for `'-1'` or `null`).
- **`six.mjs`, `ctr.mjs`, `scoreboard.mjs`**: import `makeTeamX` (and `monsToFeats` + ability `D[m[2]]` in `scoreboard.mjs`) from `team-x.mjs`.
- **`model.mjs`**: replaced `t * 100000 + (d ?? 99999)` and `t * 100000 + d` with collision-free dynamic stride `DECK_STRIDE = (M.decks ? M.decks.length : 0) + 1` (`t * DECK_STRIDE + (d == null ? DECK_STRIDE - 1 : d)` / `t * DECK_STRIDE + d`, zero string-allocation overhead inside the Adam loop).
- **`update.mjs`**: drops `winner === '-1'` when saving new `data/p/*.json` (primary and backup loops) and uses `pairingResult(a, b, win)` when building `out/matches.json` so existing cached `data/p/*.json` `"-1"` rows are dropped cleanly too.
- **`experiments/model-fixes-test.mjs`** (wired into `.github/workflows/test.yml`): fail-first test proving all 5 checks **FAIL before** (`5 failed`) and **PASS after** (`all passed`).
- **`experiments/md-day-one-test.mjs:16`**: added `'team-x.mjs'` to its isolated `TMP` script-copy list (zero test assertions changed; `ALL 22 TESTS PASSED`).

---

## 3. Impact Measurements (Before vs After)

### A. `scoreboard.mjs` (`teamStrengthOnEvents`, real `out/events.json`, 114 events)
- **Before:** `acc = 0.5402` (`4,508` pairs)
- **After:** **`acc = 0.5459`** (`4,506` pairs) — **+0.57 percentage points** improvement (restoring the 144 `#Ability` features and `MD.team`).

### B. `six.mjs` (`out/model.json` `sixes` residuals on real `out/matches.json`)
- `1,083 / 1,305` sixes changed slightly (max shift `Δ = +0.0116`, e.g. low-Protect and no-Mega sixes no longer double-penalized).

### C. Walk-Forward & Accuracy Gate (`node experiments/accuracy-gate.mjs`)
- **Approved baseline (`experiments/accuracy-baseline.json`, 2 weeks `2026-10-26`, `2026-11-02`):** `ll = 0.68046`, top-4 favoured `161/188 (85.6%)`.
- **Measured (`node experiments/accuracy-gate.mjs` on `alt/gemini-model-fixes`, 7,674 later games over 2 weeks):**
  - `week 2026-10-26 → 2026-11-02`: `3,780` games · `ll 0.6784` · `pick 56.72%` · `calibration gap 1.3 pts` · `top-4 teams 80/96`
  - `week 2026-11-02 → 2026-11-09`: `3,894` games · `ll 0.6825` · `pick 56.03%` · `calibration gap 1.2 pts` · `top-4 teams 78/92`
  - **Combined:** `log-loss 0.68048` (allowed up to `0.68546`), `higher grade wins 56.37%`, `calibration gap 0.99 pts`, `top-4 teams favoured (73.33+): 158/188 (84.0%)` (bar `80.5%`) — **`GATE PASSED`** (exit `0`).
  - Note: `model.mjs`'s `DECK_STRIDE` fix is mathematically identical to `t * 100000 + d` while `M.decks.length < 99999`, and `board.mjs` already included `MD.team`, so walk-forward numbers are unchanged before vs after on today's `out/matches.json`.

### D. Strength Score of 20 Real Top Teams (Before vs After, `app/dist/v2.html` without `--preview-data`)
- **Summary:** `18/20` teams had tiny `sixes` residual (`Δδ`) adjustments (`-0.0044` to `+0.0002`), `max |Δexact| = 0.20` points, **`0/20` rounded integer Strength Scores changed**. Nothing got worse.

| # | Place | Six | Before (exact) | After (exact) | Δ Score | Δ δ |
|---|---|---|---|---|---|---|
| 1 | #1 | `Charizard-Mega-Y|Garchomp|Incineroar|Sylveon|Toxapex|Venusaur` | 88 (88.4) | 88 (88.3) | 0 | -0.0041 |
| 2 | #2 | `Charizard-Mega-Y|Farigiraf|Garchomp|Incineroar|Sylveon|Venusaur` | 95 (94.8) | 95 (94.7) | 0 | -0.0044 |
| 3 | #3 | `Charizard-Mega-Y|Froslass-Mega|Garchomp|Kingambit|Sneasler|Whimsicott` | 84 (84.4) | 84 (84.3) | 0 | -0.0030 |
| 4 | #4 | `Arcanine-Hisui|Gholdengo|Primarina|Raichu-Mega-Y|Rillaboom|Staraptor-Mega` | 84 (83.9) | 84 (83.8) | 0 | -0.0035 |
| 5 | #5 | `Floette-Mega|Gengar-Mega|Incineroar|Kingambit|Rillaboom|Sneasler` | 87 (87.1) | 87 (87.1) | 0 | -0.0005 |
| 6 | #6 | `Annihilape|Arcanine-Hisui|Dragonite-Mega|Gholdengo|Raichu-Mega-Y|Rillaboom` | 92 (92.4) | 92 (92.4) | 0 | -0.0011 |
| 7 | #7 | `Dragonite|Froslass-Mega|Gholdengo|Incineroar|Rillaboom|Sneasler` | 77 (77.2) | 77 (77.2) | 0 | 0.0000 |
| 8 | #8 | `Baxcalibur-Mega|Incineroar|Milotic|Raichu-Mega-Y|Rillaboom|Volcarona` | 75 (75.4) | 75 (75.4) | 0 | -0.0014 |
| 9 | #1 | `Basculegion|Dragonite-Mega|Froslass-Mega|Incineroar|Kingambit|Sneasler` | 95 (95.3) | 95 (95.2) | 0 | -0.0015 |
| 10 | #2 | `Archaludon|Charizard-Mega-Y|Grimmsnarl|Pelipper|Swampert-Mega|Venusaur` | 89 (89.1) | 89 (88.9) | 0 | -0.0036 |
| 11 | #3 | `Archaludon|Gengar-Mega|Incineroar|Politoed|Rillaboom|Swampert-Mega` | 86 (86) | 86 (85.9) | 0 | -0.0020 |
| 12 | #4 | `Garchomp|Glimmora-Mega|Kingambit|Rillaboom|Salamence-Mega|Volcarona` | 90 (90.2) | 90 (90.2) | 0 | -0.0012 |
| 13 | #6 | `Basculegion|Charizard-Mega-Y|Garchomp|Kingambit|Sneasler|Whimsicott` | 98 (97.8) | 98 (97.7) | 0 | -0.0022 |
| 14 | #7 | `Annihilape|Archaludon|Gardevoir-Mega|Indeedee-F|Pelipper|Swampert-Mega` | 86 (85.6) | 86 (85.7) | 0 | 0.0002 |
| 15 | #8 | `Annihilape|Excadrill|Gholdengo|Rillaboom|Salamence-Mega|Tyranitar-Mega` | 80 (80.1) | 80 (80.1) | 0 | -0.0008 |
| 16 | #1 | `Archaludon|Basculegion|Dragonite-Mega|Pelipper|Swampert-Mega|Tsareena` | 85 (84.7) | 85 (84.7) | 0 | 0.0001 |
| 17 | #2 | `Delphox-Mega|Farigiraf|Garchomp-Mega-Z|Kingambit|Torkoal|Venusaur` | 98 (98.1) | 98 (98.1) | 0 | -0.0001 |
| 18 | #4 | `Basculegion|Froslass-Mega|Kingambit|Lycanroc-Dusk|Scovillain-Mega|Sneasler` | 81 (81.2) | 81 (81.2) | 0 | -0.0015 |
| 19 | #5 | `Excadrill|Gardevoir-Mega|Indeedee-F|Sneasler|Tyranitar-Mega|Volcarona` | 77 (77) | 77 (77) | 0 | -0.0004 |
| 20 | #6 | `Kingambit|Kommo-o|Metagross-Mega|Raichu-Mega-Y|Volcarona|Whimsicott` | 86 (86) | 86 (86) | 0 | 0.0000 |

---

## 4. Verification Commands

- `node experiments/model-fixes-test.mjs` (BEFORE): `model-fixes-test: 5 failed` (exit `1`)
- `node experiments/model-fixes-test.mjs` (AFTER): `model-fixes-test: all passed` (exit `0`)
- `node experiments/md-day-one-test.mjs`: `ALL 22 TESTS PASSED` (exit `0`)
- `node experiments/reg-guard-test.mjs`: `ALL PASSED` (exit `0`)
- `node experiments/replays-test.mjs`: exit `0`
- `node experiments/syntax-check.mjs`: `syntax-check: all 441 scripts parse` (exit `0`)
- `node experiments/accuracy-gate.mjs`: `GATE PASSED` (exit `0`)

---

## 5. Job 80b — Real L-5 Measurement (Offline `matches.json` Rebuild + Full Refit)

Rebuilt `matches.json` offline from saved `data/t2/*.json` and `data/p/*.json` (no network downloads) using the updated `pairingResult(a, b, win)` from `team-x.mjs`, then refitted `model.mjs` + `six.mjs` + `ctr.mjs` and re-ran `accuracy-gate.mjs` and the 20-team Strength Score table:

### A. Offline `matches.json` Comparison
| Metric | Original `out/matches.json` | Rebuilt with L-5 (`/tmp/matches-l5.json`) | Delta |
|---|---:|---:|---:|
| Total match rows (`m.length`) | `50,055` | `48,520` | `-1,535` (`-1` / null dropped) |
| Decisive games (`res !== 0.5`) | `48,419` | `48,419` | `0` (identical) |
| Draws (`res === 0.5`) | `1,636` | `101` | `-1,535` (only real `"0"` draws kept) |
| Distinct teams / decks | `7,471` / `12,652` | `7,470` / `12,652` | `-1` team / `0` decks |

### B. `model.mjs` + `accuracy-gate.mjs` (Original `out/matches.json` vs L-5 Rebuilt `matches.json`)
| Metric | Before (orig `out/matches.json`) | After (L-5 rebuilt `matches.json`) | Delta |
|---|---:|---:|---:|
| `model.mjs` held-out `calibrated_logloss` (`8,723` games) | `0.67993` | `0.67994` | `+0.00001` |
| `model.mjs` held-out `acc` (`8,723` games) | `56.28%` | `56.25%` | `-0.03 pts` |
| `model.mjs` `calibration slope` | `0.914` | `0.914` | `0` |
| `model.mjs` `p50` / `p99` | `0.4259` / `0.9483` | `0.4261` / `0.9481` | `+0.0002` / `-0.0002` |
| `accuracy-gate` week 1 (`2026-10-26`, `3,780` games) | `ll 0.6784`, `pick 56.72%`, `top-4 80/96` | `ll 0.6784`, `pick 56.72%`, `top-4 80/96` | `0` (identical) |
| `accuracy-gate` week 2 (`2026-11-02`, `3,894` games) | `ll 0.6825`, `pick 56.03%`, `top-4 78/92` | `ll 0.6825`, `pick 56.03%`, `top-4 78/92` | `0` (identical) |
| `accuracy-gate` combined (`7,674` games) | `ll 0.68048`, `pick 56.37%`, `calGap 0.99`, `top-4 158/188 (84.0%)` | `ll 0.68048`, `pick 56.37%`, `calGap 0.99`, `top-4 158/188 (84.0%)` | `0` (`GATE PASSED`) |

*(Why identical on `accuracy-gate`? Because `model.mjs` and `board.mjs` already filter `g[2] !== .5`, so dropping the `1,535` bogus `"-1"` -> `0.5` rows cleans `out/matches.json` without losing a single decisive game.)*

### C. 20 Real Top Teams Strength Score (Full L-5 + H-3 + M-10 Refit vs Committed `out/model.json`)
- **Summary:** `19/20` exact scores shifted slightly (`max |Δexact| = 2.40`); `5/20` rounded integer scores moved (`-3` to `+1`: `#1` `88→86`, `#2` `95→92`, `#3` `84→85`, `#16` `85→84`, `#20` `86→87`).

| # | Place | Committed `out/model.json` (exact) | Full L-5+H-3+M-10 Refit (exact) | Δ Score | Δ δ |
|---|---|---|---|---:|---:|
| 1 | #1 | 88 (88.4) | 86 (86) | -2 | +0.0282 |
| 2 | #2 | 95 (94.8) | 92 (92.4) | -3 | +0.0235 |
| 3 | #3 | 84 (84.4) | 85 (84.6) | +1 | -0.0088 |
| 4 | #4 | 84 (83.9) | 84 (83.6) | 0 | -0.0059 |
| 5 | #5 | 87 (87.1) | 87 (87.2) | 0 | -0.0009 |
| 6 | #6 | 92 (92.4) | 92 (92.4) | 0 | -0.0018 |
| 7 | #7 | 77 (77.2) | 77 (76.9) | 0 | 0.0000 |
| 8 | #8 | 75 (75.4) | 75 (75.3) | 0 | -0.0022 |
| 9 | #1 | 95 (95.3) | 95 (94.8) | 0 | -0.0019 |
| 10 | #2 | 89 (89.1) | 89 (88.9) | 0 | -0.0059 |
| 11 | #3 | 86 (86) | 86 (85.7) | 0 | -0.0038 |
| 12 | #4 | 90 (90.2) | 90 (89.9) | 0 | -0.0009 |
| 13 | #6 | 98 (97.8) | 98 (97.5) | 0 | -0.0033 |
| 14 | #7 | 86 (85.6) | 86 (85.6) | 0 | -0.0003 |
| 15 | #8 | 80 (80.1) | 80 (80) | 0 | -0.0021 |
| 16 | #1 | 85 (84.7) | 84 (84.4) | -1 | -0.0003 |
| 17 | #2 | 98 (98.1) | 98 (97.8) | 0 | -0.0004 |
| 18 | #4 | 81 (81.2) | 81 (81.2) | 0 | -0.0043 |
| 19 | #5 | 77 (77) | 77 (77) | 0 | -0.0007 |
| 20 | #6 | 86 (86) | 87 (86.5) | +1 | 0.0000 |

