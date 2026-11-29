# Kip Job 95 — Strength Score Honesty Report (`alt/gemini-score-report`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Data source:** `origin/main` `out/` (`matches.json`, `events.json`, `model.json` updated `2026-11-28T17:49:00Z`)
- **Window:** All **201** finished tournaments since `2026-11-01` (`2026-11-01 .. 2026-11-27`, `7,366` team entries, `16,730` decisive games / `33,460` team-game rows; `5,674` entries in events with top-cut placements in `events.json`).

## Plain-Words Summary (What a Player Can Trust, and Where It's Weakest)

- **What you CAN trust the Strength Score for:**
  1. **Band separation is real and strictly monotonic.** Every 10-point band won dramatically more games and made Top 8 far more often than the band below it: **`90+` teams won `60.1%` of games and made Top 8 `35.0%` of the time (`19.8%` Top 4)**, down to **`<60` teams at `27.8%` win rate and `0.3%` Top 8 (`1` of `364` entries, `0` Top 4s)**.
  2. **Catching missing fundamentals works.** Teams under `70` (`60–69` and `<60`, `21.3%` of entries) rarely top-cut (`5.0%` and `0.3%`). Fixing a `<70` team into the `80s` is a massive, real upgrade.
  3. **Middle-of-the-road head-to-head matchups (`45%–55%`) are well calibrated** (within `0.8–1.4` percentage points of actual win rate).
- **Where it is WEAKEST (and what to improve after launch):**
  1. **Too many teams land in the `80–89` band (`40.1%` of all tournament entries)** — combined with `90+` (`13.7%`), over half (`53.8%`) of tournament entries score `80+`. Separating `82` from `87` is much noisier than separating `70` from `90`.
  2. **Expected field win rate (`Pred Field Win`) runs `+1.2` to `+9.7` points optimistic vs actual win rate in every band**, especially for weaker teams (`60–69`: predicts `45.1%`, actual `39.1%`; `<60`: predicts `37.5%`, actual `27.8%`). Why? Because in real Swiss tournaments, weaker teams face slightly stronger-than-uniform opponents early and often drop out, AND the model's `calib` stretch pulls extreme predictions toward `50%` (making `Pred Field Win` too generous for `<70` teams).
  3. **Tail calibration (in-sample vs out-of-sample):** On these Nov 1–27 games (which `origin/main:out/model.json` saw during training), the model is **under-confident in the tails** (Bin 10 predicts `65.5%` → actual `71.8%`, `+6.3 pts`; Bin 1 predicts `34.5%` → actual `28.2%`, `-6.3 pts`; `ECE = 3.27 pts`, in-sample pick accuracy `60.10%`). Note that **out-of-sample** (on unseen future weeks, e.g., Job 88 walk-forward & `model.json` held-out eval), pick accuracy is `~55.7%–56.4%` (`log-loss ~0.680`, `calGap ~1.0–1.5 pts`) because player skill + unseen meta shifts add noise that team composition alone cannot predict.

---

## 1. Real Tournament Performance by Strength Score Band (`2026-11-01 .. 2026-11-27`)

Computed using the exact site formula (`app/src/app/58-strength.js`: `mons + pairs + set features clamped by setRange + team penalties + credit + sixes δ` → `fieldWin(y)` → `73.33 + 166.67 × (e − 0.5)`, rounded to integer):

| Band | Label | Entries | Share of Field | Decisive Games | Actual Win Rate | Pred Field Win (`e`) | Gap (`Act − Pred`) | Top-8 Cut Rate | Top-4 Cut Rate |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **`90+`** | Top tier | `1,012` | `13.7%` | `5,252` | **`60.1%`** | `61.3%` | `-1.2 pts` | **`35.0%`** (`277/791`) | **`19.8%`** (`157/791`) |
| **`80–89`** | Tournament ready | `2,952` | `40.1%` | `14,003` | **`53.8%`** | `56.6%` | `-2.7 pts` | **`28.5%`** (`664/2,328`) | **`15.9%`** (`371/2,328`) |
| **`70–79`** | Solid | `1,835` | `24.9%` | `8,173` | **`47.6%`** | `51.1%` | `-3.5 pts` | **`12.5%`** (`176/1,410`) | **`6.0%`** (`84/1,410`) |
| **`60–69`** | Needs work | `1,050` | `14.3%` | `4,166` | **`39.1%`** | `45.1%` | `-6.1 pts` | **`5.0%`** (`39/781`) | **`1.3%`** (`10/781`) |
| **`<60`** | Missing a basic | `517` | `7.0%` | `1,866` | **`27.8%`** | `37.5%` | `-9.7 pts` | **`0.3%`** (`1/364`) | **`0.0%`** (`0/364`) |
| **Total** | — | **`7,366`** | **`100.0%`** | **`33,460`** | **`50.0%`** | — | — | **`20.4%`** (`1,157/5,674`) | **`11.0%`** (`622/5,674`) |

---

## 2. 10-Bin Reliability / Calibration Table (`16,730` Decisive Games / `33,460` Team-Game Predictions)

- **Overall (in-sample on Nov 1–27 with `origin/main:out/model.json`):** Pick accuracy **`60.10%`**, Log-loss **`0.66366`**, Brier **`0.23560`**, 10-decile ECE **`3.27 pts`**.
- **Reference out-of-sample (unseen weeks, Job 88 walk-forward):** Pick accuracy **`55.73%`**, Log-loss **`0.6816`**, calibration gap **`0.5–2.2 pts`**.

| Decile Bin | Predicted Win % Range | Team-Games | Mean Predicted % | Actual Win % | Calibration Gap (`Act − Pred`) |
|---:|---|---:|---:|---:|---:|
| `1` | `12.9% – 38.9%` | `3,346` | `34.49%` | `28.18%` | `-6.30 pts` |
| `2` | `38.9% – 43.0%` | `3,346` | `41.09%` | `35.95%` | `-5.13 pts` |
| `3` | `43.0% – 45.7%` | `3,346` | `44.41%` | `41.69%` | `-2.71 pts` |
| `4` | `45.7% – 48.0%` | `3,346` | `46.86%` | `45.46%` | `-1.40 pts` |
| `5` | `48.0% – 50.0%` | `3,346` | `48.98%` | `48.21%` | `-0.78 pts` |
| `6` | `50.0% – 52.0%` | `3,346` | `51.02%` | `51.82%` | `+0.81 pts` |
| `7` | `52.0% – 54.3%` | `3,346` | `53.14%` | `54.51%` | `+1.37 pts` |
| `8` | `54.3% – 57.0%` | `3,346` | `55.59%` | `58.31%` | `+2.71 pts` |
| `9` | `57.0% – 61.1%` | `3,346` | `58.91%` | `64.05%` | `+5.13 pts` |
| `10` | `61.1% – 87.1%` | `3,346` | `65.51%` | `71.82%` | `+6.30 pts` |

## 3. Post-Launch Ideas for Sim's Next Focus

1. **Tighten the `80–89` band width** (currently `40.1%` of tournament entries) if Sim wants "Tournament ready" (`80+`) to feel more selective (e.g., top ~35% instead of 54%).
2. **Fix `<70` field-win optimism** by weighting `dist.q` by games played (or tournament rounds reached) rather than unweighted entries — weaker teams play fewer rounds, so the actual opponent a player faces in Swiss is stronger than the unweighted entry median.
