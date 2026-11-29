# Maggi M20 — Replay parsing accuracy (audit M-9)

- **Time:** Sat Nov 28 08:40:21 PM EST 2026
- **Branch:** `alt/maggi-m20-replays` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `replays.mjs`
  - `experiments/replays-parse-test.mjs` (new fail-first test)
- **What I'd need to know that you haven't told me:** Nothing missing.

## Protocol findings (verified on `out/replays.json` and `out/replays_bo3.json`)

1. **Speed-drop attribution (`|-unboost|...|spe|`):**
   - Self-inflicted drops (`Hammer Arm`, `Curse`, `Spin Out`, etc.) emit `|-unboost|p1a: ...|spe|1` with no `[of]`/`[from]` immediately after a `|move|p1a: ...` line; `Room Service` emits `[from] item: Room Service`; ally `Cotton Down` emits `[of] p1b: ...`.
   - Opponent-inflicted drops emit either `[of] <oppSlot>` (e.g. `Gooey`, `Tangling Hair`, `Cotton Down`), `[from] Sticky Web`, or no `[of]`/`[from]` immediately after a `|move|` by the opposing side (`Icy Wind`, `Electroweb`, `Bulldoze`, etc.).
   - **Fix (`replays.mjs:43-55`):** Track `lastMoveSide` (set on `|move|`, reset on `|turn|`, `|switch|`, `|drag|`, `|upkeep|`), and credit `F.sp[1 - i]++` only when `[of]` is from `1 - i`, `[from]` is `Sticky Web`, or (with no `[of]`/`[from]`) `lastMoveSide === 1 - i`.

2. **Mega Stone holders that did not Mega Evolve:**
   - **Closed-team-sheet replays (`|poke|` only, 18,413 of 20,000 games in `out/replays.json`):** `|poke|` lines carry species/level/gender only (no item), so an un-Mega'd Mega Stone holder **cannot** be identified from team preview.
   - **Open-team-sheet replays (`|showteam|`, 1,587 of 20,000 games in `out/replays.json` and 15,202 of 15,202 games in `out/replays_bo3.json`):** `|showteam|` carries every Pokémon's packed item (e.g. `CharizarditeY`, `Garchompite`, `Floettite`, `Meowsticite`), so every Mega Stone holder **can** be mapped to its `-Mega` form (including `Floette-Eternal → Floette-Mega` and `Meowstic-F → Meowstic-F-Mega`), matching tournament data.
   - **Fix (`replays.mjs:19-40, 62-70`):** Built `STONE_TO_MEGA` from `MEGA_STONE` in `app/src/app/19-showdown-paste.js` and upgraded every `|showteam|` Mega Stone holder in `team`, `brought`, and `leads` (in addition to `detailschange` for closed-sheet games).

## Measurement on `out/replays.json` and `out/replays_bo3.json`

### `out/replays.json` (20,000 games; 1,587 with `|showteam|`)
- **Games changed:** **1,569 / 20,000 (7.8%)** (`2,793 / 40,000` sides)

| Top 10 Pokémon | On teams (before → after) | Bring rate (before → after) | Lead rate (before → after) |
|---|---:|---:|---:|
| Sneasler | 13,987 → 13,987 | 66.6% → 66.6% | 39.8% → 39.8% |
| Rillaboom | 11,235 → 11,235 | 58.5% → 58.5% | 22.9% → 22.9% |
| Incineroar | 10,213 → 10,213 | 68.8% → 68.8% | 34.7% → 34.7% |
| Kingambit | 8,972 → 8,972 | 59.3% → 59.3% | 25.5% → 25.5% |
| **Garchomp** | **8,735 → 8,484** | **57.6% → 58.7%** | **26.4% → 27.1%** |
| Archaludon | 7,205 → 7,205 | 77.4% → 77.4% | 22.2% → 22.2% |
| Basculegion | 6,964 → 6,964 | 63.6% → 63.6% | 15.3% → 15.3% |
| Pelipper | 6,317 → 6,317 | 80.1% → 80.1% | 32.4% → 32.4% |
| Gholdengo | 5,613 → 5,613 | 56.0% → 56.0% | 25.2% → 25.2% |
| Indeedee-F | 5,401 → 5,401 | 75.8% → 75.8% | 48.1% → 48.1% |

### `out/replays_bo3.json` (15,202 games; 15,202 with `|showteam|`)
- **Games changed:** **14,779 / 15,202 (97.2%)** (`25,907 / 30,404` sides)

| Top 10 Pokémon | On teams (before → after) | Bring rate (before → after) | Lead rate (before → after) |
|---|---:|---:|---:|
| Sneasler | 13,983 → 13,983 | 65.6% → 65.6% | 39.9% → 39.9% |
| Rillaboom | 9,999 → 9,999 | 63.2% → 63.2% | 24.9% → 24.9% |
| Kingambit | 9,912 → 9,912 | 62.3% → 62.3% | 29.9% → 29.9% |
| Incineroar | 8,683 → 8,683 | 68.2% → 68.2% | 33.1% → 33.1% |
| Basculegion | 7,081 → 7,081 | 69.0% → 69.0% | 22.8% → 22.8% |
| **Garchomp** | **6,921 → 5,423** | **61.5% → 70.3%** | **28.1% → 32.0%** |
| Archaludon | 6,292 → 6,292 | 77.3% → 77.3% | 15.2% → 15.2% |
| Pelipper | 5,644 → 5,644 | 78.3% → 78.3% | 31.8% → 31.8% |
| Whimsicott | 4,777 → 4,777 | 72.0% → 72.0% | 52.8% → 52.8% |
| Gholdengo | 4,772 → 4,772 | 60.9% → 60.9% | 29.1% → 29.1% |

## Fail-first proof & local checks

- **Before fix (`ca97d056`):**
  - `node experiments/replays-parse-test.mjs` → exit 1, `replays-parse-test: 2 passed, 3 failed`
- **After fix:**
  - `node --check replays.mjs` → exit 0
  - `node experiments/replays-parse-test.mjs` → exit 0, `replays-parse-test: 5 passed, 0 failed`

## Not checked
- Live fetch from `replay.pokemonshowdown.com` (not needed; verified with crafted protocol logs and existing `out/replays.json` / `out/replays_bo3.json`; `out/` was not modified).
