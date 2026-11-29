# Kip Job 88 — Rule 21 Independent Check for L-5 (`"-1"` No-Result Pairings)

- **Date:** Sat Nov 28, 2026 (ET)
- **Branch:** `alt/gemini-job88` (report-only; no merge)
- **Base:** `origin/claude/design6` (`0b283883`)

## Plain Verdict

**SAFE TO MERGE (zero score risk — pure data hygiene).**

1. **L-5 is a 100% exact no-op on `model.json`, predictions, and Strength Scores.**
   - Every production consumer of `out/matches.json` (`model.mjs:15`, `six.mjs:24`, `ctr.mjs:21`, `pilot.mjs:12`, `topcut.mjs:27`, `scoreboard.mjs:38`) already filters `g[2] !== .5` before doing any math.
   - `update.mjs:276-280` builds `M.teams`, `M.decks`, `M.events`, `M.feats`, and `M.players` from `T.e` (standings/decklists), not from `P` (pairings).
   - Controlled A/B test (`model.mjs` on `out/matches.json` with `50,055` rows vs dropping all `1,636` `0.5` rows -> `48,419` rows): **`model.json` is 100% bit-for-bit identical** (`JSON.stringify(with) === JSON.stringify(without)` -> `true`).
   - Across all **5 pre-sealed weekly walk-forward windows since Oct 1** (`23,614` out-of-sample games, `2026-10-05` to `2026-11-09`): **`max |Δp| = 0.00e+0`** and `modSame = true` on every single week.
2. **Why 5/20 teams moved in Job 80b (`#1`, `#2`, `#3`, `#16`, `#20`):**
   - **Not caused by L-5.** Under isolated L-5 (`noL5` vs `L5` on identical `model.mjs`), **`Δx = 0.000000`** on all 5 teams (`0/20` scores move).
   - In 80b we compared `committed out/model.json` (trained Nov 24 with an earlier `model.mjs`, `calib: 0.926`, `protectLow: -0.1604`) against a fresh `model.mjs` refit (`calib: 0.914`, `protectLow: -0.2077`). Running `model.mjs` on unmodified `out/matches.json` **without L-5** produces the exact same 5 team shifts.

## 1. Weekly Walk-Forward Since Oct 1 (With vs Without L-5)

Checked on `out/matches.json` (`50,055` rows) vs L-5 (`0.5` rows removed -> `48,419` decisive rows), training on events strictly before each cut (`FAST=10,14,1,200`; `ITERS=250` on Oct 5, `ITERS=60` on Oct 12–Nov 2) and scoring the next 7 days with `experiments/board.mjs` (`BOARD_FIXCAL=1`, row `+ own sets + this six's own record [site today, minus matchups]`). Sealed set (`>= 2026-11-09`, `experiments/sealed.json`) was not touched.

| Week (out-of-sample) | Games | Log-loss (no L-5) | Log-loss (L-5) | Pick % (no L-5) | Pick % (L-5) | Calib gap (no L-5) | Calib gap (L-5) | `max \|Δp\|` | `model.json` identical? |
|---|---:|---:|---:|---:|---:|---:|---:|---:|:---:|
| `2026-10-05 .. 2026-10-12` | `5,242` | `0.6815` | `0.6815` | `55.59%` | `55.59%` | `0.5` | `0.5` | `0.00e+0` | `true` |
| `2026-10-12 .. 2026-10-19` | `5,389` | `0.6841` | `0.6841` | `54.72%` | `54.72%` | `1.6` | `1.6` | `0.00e+0` | `true` |
| `2026-10-19 .. 2026-10-26` | `5,309` | `0.6792` | `0.6792` | `56.56%` | `56.56%` | `1.2` | `1.2` | `0.00e+0` | `true` |
| `2026-10-26 .. 2026-11-02` | `3,780` | `0.6794` | `0.6794` | `56.53%` | `56.53%` | `1.5` | `1.5` | `0.00e+0` | `true` |
| `2026-11-02 .. 2026-11-09` | `3,894` | `0.6834` | `0.6834` | `55.42%` | `55.42%` | `2.2` | `2.2` | `0.00e+0` | `true` |
| **Pooled (5 weeks)** | **`23,614`** | **`0.6816`** | **`0.6816`** | **`55.73%`** | **`55.73%`** | **—** | **—** | **`0.00e+0`** | **`5/5 true`** |

## 2. The 5 Teams That Moved in Job 80b (`#1`, `#2`, `#3`, `#16`, `#20`)

Evaluated against:
1. **Isolated L-5** (`noL5` vs `L5` trained on identical `model.mjs` on `out/matches.json`): `Δ(L5 − noL5) = 0.000000` on all 5.
2. **Real later events (`2026-11-24 .. 2026-11-27`)** from `origin/main:out/matches.json` (after their `2026-11-23` event):

| Team (Job 80b #) | Six | Committed Nov 24 `x` (`p`) | Fresh refit `noL5` `x` (`p`) | Fresh refit `L5` `x` (`p`) | Isolated L-5 `Δx` | All-time WR (`matches.json` ≤ Nov 23) | Later real games (`Nov 24–27` on `origin/main`) |
|---|---|---:|---:|---:|---:|---:|---:|
| `#1` (`88→86`) | Charizard-Mega-Y / Venusaur / Garchomp / Sylveon / Toxapex / Incineroar | `0.4788` (`50.6%`) | `0.4282` (`49.3%`) | `0.4282` (`49.3%`) | `0.000000` | `313W-277L` (`53.1%`) | **`8W-13L` (`38.1%`)** (lower refit score closer) |
| `#2` (`95→92`) | Venusaur / Charizard-Mega-Y / Incineroar / Farigiraf / Garchomp / Sylveon | `0.6746` (`55.1%`) | `0.6340` (`54.0%`) | `0.6340` (`54.0%`) | `0.000000` | `443W-397L` (`52.7%`) | **`15W-11L` (`57.7%`)** (above both) |
| `#3` (`84→85`) | Sneasler / Garchomp / Charizard-Mega-Y / Whimsicott / Froslass-Mega / Kingambit | `0.6584` (`54.8%`) | `0.6716` (`54.9%`) | `0.6716` (`54.9%`) | `0.000000` | `290W-284L` (`50.5%`) | **`17W-16L` (`51.5%`)** (near even) |
| `#16` (`85→84`) | Tyranitar-Mega / Excadrill / Annihilape / Rillaboom / Salamence-Mega / Gholdengo | `0.4698` (`50.4%`) | `0.4747` (`50.4%`) | `0.4747` (`50.4%`) | `0.000000` | `70W-61L` (`53.4%`) | `0W-0L` (no games) |
| `#20` (`86→87`) | Froslass-Mega / Scovillain-Mega / Kingambit / Sneasler / Lycanroc-Dusk / Basculegion | `0.5401` (`52.0%`) | `0.5476` (`52.1%`) | `0.5476` (`52.1%`) | `0.000000` | `178W-155L` (`53.5%`) | `0W-0L` (no games) |

## 3. Commands Run

| Command | Exit | Exact Result |
|---|---:|---|
| Full `model.mjs` A/B (`50,055` rows vs `48,419` rows with `0.5` dropped) | `0` | `model.json identical when ALL 0.5 draws dropped?: true` |
| `git grep -n "g\[2\]\|\.5" topcut.mjs six.mjs ctr.mjs pilot.mjs scoreboard.mjs` | `0` | All 5 production consumers filter `g[2] !== .5` (plus `model.mjs:15`). |
| Weekly walk-forward `2026-10-05` .. `2026-11-02` (`noL5` vs `L5`, `board.mjs` `BOARD_FIXCAL=1`) | `0` | `5/5` weeks `modSame=true`, `max \|Δp\| = 0.00e+0` across `23,614` games. |
| Post-Nov-23 game lookup on `origin/main:out/matches.json` (through `2026-11-27`) | `0` | `#1: 8W-13L (38.1%)`, `#2: 15W-11L (57.7%)`, `#3: 17W-16L (51.5%)`, `#16/#20: 0W-0L`. |
