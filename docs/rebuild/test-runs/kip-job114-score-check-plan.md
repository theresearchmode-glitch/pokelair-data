# Kip Job 114 — Strength Score Rule 21 Independent Check Plan & Dry Run (`alt/gemini-job114`)

- **Date:** Sun Nov 29, 2026, ~12:58 AM EST (`2026-11-29T05:58Z`)
- **Scope:** Report only. **No change to `model.mjs`, `shadow-scoreboard.mjs`, or any model file.**
- **Sources checked:**
  - `CLAUDE.md:70-71` (Rule 21)
  - `docs/sealed-pass-rules.md` (Check 1a–1d pass rules, written Nov 10)
  - `docs/rebuild/research/sealed-check-nov18.md` (Nov 18 sealed look, Bo1 vs Bo3)
  - `docs/rebuild/decisions.md:2550-2552, 2618, 2623-2628` (`MODEL_SHADOW=1` `"combo"`, Nov 25 unseen-only fix)
  - `docs/rebuild/test-runs/kip-job95-score-honesty.md` (`origin/alt/gemini-score-report`)
  - `experiments/walk-forward.mjs`, `experiments/compare.mjs`, `experiments/accuracy-gate.mjs`, `experiments/accuracy-baseline.json`
  - `origin/main` (`c4195282`): `shadow-scoreboard.mjs`, `out/shadow_scoreboard.json`, `out/matches.json`, and frozen `aea648c1` (`2026-11-26 11:51Z`) `out/model.json` + `out/model_shadow.json`

---

## 1. The Exact Plan (Rule 21 Independent Check Before Any Post-Launch Score Model Change)

### A. Which Games
- **Source:** Completed Limitless tournament games in `out/matches.json` for the **active regulation only** (`reg === 'M-D'` after Dec 2; `reg === 'M-C'` in today's dry run).
- **Inclusion filter:** Decided, non-mirror games only (`g[2] !== 0.5 && g[0] !== g[1]`), where every game's tournament ID (`ev[0]`) is **absent** from the set of tournaments the candidate and live models were trained on (`!seenEv.has(ev[0])`).
- **Format separation (Rule 21: *"Single games first; best-of-3 later and separate"*):**
  - Every game in `origin/main:out/matches.json` now carries its round format at `g[9]` (`'bo1'` or `'bo3'`, 0 unknown as of `c4195282` — checked).
  - **Primary slice:** **Best-of-1 (`bo1`, single games)**.
  - **Secondary slice (reported separately, never silently pooled to pass Bo1):** **Best-of-3 (`bo3`)**.
  - **Combined (`all`):** Informational only, to match the existing `out/shadow_scoreboard.json` running tally.
- **Resampling unit:** **By tournament (`ev[0]`), 2,000 bootstrap draws** (same rule as `experiments/compare.mjs`), because games inside one tournament share players and teams and are not independent.

### B. Which Dates (Strictly Post-Freeze Only)
- **Model freeze date on `main`:** `2026-11-26` UTC (`837269c5` live zero-centered ridge + no double shrink, `87a2ac5f` locked `lb/lp`, `6850cbde` shadow `"combo"` switch-day guard). No hyperparameter tuning, calibration refitting, or feature selection may touch any game on or after the freeze date of the candidate being tested.
- **For the post-launch `Reg M-D` check (e.g., shadow `"combo"` vs live, or any post-Job-95 calibration/band change):**
  - **Eligible event dates:** Strictly **`>= 2026-12-02`** (UTC), after Reg M-D opens (`2026-12-02T02:00Z`) and after the candidate model's code is frozen.
  - **Two valid evaluation modes (both zero-leakage):**
    1. **Frozen snapshot holdout:** Freeze one trained `(live, candidate)` pair on day $T$ (e.g., once Reg M-D has a shippable model on ~Dec 7–8) and score all events strictly after day $T$.
    2. **Daily pre-retrain shadow scoring (what `shadow-scoreboard.mjs` already runs):** Each day, BEFORE `model.mjs` retrains, grade yesterday's unseen events (`!seenEv.has(ev[0])`) with yesterday's committed `out/model.json` and `out/model_shadow.json`.
  - **When to read (no peeking to stop early):** First day on or after **Dec 14, 2026** when the target slice meets the sample-size floor below (or a pre-set deadline chosen with Sim where any under-powered slice is explicitly labeled **`UNKNOWN`**).

### C. What `"too few teams = unknown"` Means in Exact Numbers

Every threshold below is grounded in existing repo rules (`docs/sealed-pass-rules.md`, `experiments/accuracy-gate.mjs`, `experiments/deep-factors.mjs`). If a slice falls short of **any** floor, its verdict is **`UNKNOWN`** (never `"pass"` and never `"no difference"`):

| Check Level | Minimum Sample Floor | Below Floor = |
|---|---|---|
| **Model-change decision (per format slice: Bo1 or Bo3)** | **`>= 3,000` decided games** AND **`>= 20` tournaments** AND **`>= 200` distinct teams** | **`UNKNOWN`** (too few games/events/teams to decide) |
| **Calibration bin (Rule 1c)** | **`>= 300` games** in the bin (`50–55%`, `55–60%`, `60–65%`, `65–70%`, `70%+`) | Bin omitted / **`UNKNOWN`** |
| **Strength Score band win rate & ordering (Rule 1d)** | **`>= 30` distinct teams** AND **`>= 100` team-games** in each compared band (`90+`, `80–89`, `70–79`, `60–69`, `<60`) | Band rate/comparison labeled **`UNKNOWN`** |
| **Top-4 cut check (`accuracy-gate.mjs`)** | **`>= 40` top-4 teams** (from 32+ player online events) | **`UNKNOWN`** |

### D. The Pass Line (To Ship Any Strength Score Change)

A candidate model (such as shadow `"combo"`, or a post-Job-95 `<70` field-win weighting / `80–89` band tightening) passes **only if ALL FIVE hold**:

1. **Sample-size floor met** (`>= 3,000` decided games, `>= 20` tournaments, `>= 200` distinct teams in the judged format).
2. **Beats live on log-loss beyond chance (`compare.mjs` rule):** Paired `Δ log-loss = candidate − live < 0` AND the **entire 95% tournament-resampled CI** (2,000 draws) is strictly `< 0`.
3. **Absolute quality floor (`docs/sealed-pass-rules.md` Check 1a–1d):**
   - **1a:** Candidate pick-rate 95% tournament-resampled CI is entirely `> 50.0%`.
   - **1b:** Candidate pick rate is `>= 53.0%`.
   - **1c:** Every calibration bin with `>= 300` games has `|actual win % − predicted win %| <= 4.0` percentage points.
   - **1d:** Strength Score bands are monotonic (`90+ > 80–89 > 70–79`, with `80–89 > 70–79` above 0 beyond chance when both bands meet the `>= 30` teams / `>= 100` side-games floor).
4. **Top-4 sanity (`accuracy-gate.mjs`):** When `>= 40` top-4 teams exist, candidate's share of top-4 teams scoring `>= even` (`73.33+`, 50%+ field win) is not worse than live by more than 2 SE and never `< 60%`.
5. **Sim's review (Rule 21):** Nothing ships automatically; report exact numbers, CIs, and before/after example teams to Sim.

---

## 2. Dry Run on `origin/main` Data As It Stands (`c4195282`)

To prove the check works end-to-end (and properly returns **`UNKNOWN`** when sample size is too small), we ran it once in pure Node against `origin/main` (`c4195282`):

- **Frozen models used:** `aea648c1` (`2026-11-26 11:47:30Z` — the very first daily fit on `main` after the live+shadow freeze commits `837269c5` / `87a2ac5f` / `6850cbde`; `559` training events; live `calib = 1.051`, shadow `"combo"` `calib = 0.974`).
- **Strictly unseen post-freeze games scored:** Every decided non-mirror game in `origin/main:out/matches.json` (`c4195282`, `568` events) whose tournament ID was **not** in `aea648c1:out/matches.json` → **`1,163` decided games across `8` tournaments (`291` distinct teams, dates `2026-11-25`, `2026-11-26`, `2026-11-27`)**.
  - *(Note: `1,163` matches the exact sum of the 3 `unseen: true` rows already logged by `origin/main:out/shadow_scoreboard.json`: `181 + 376 + 606 = 1,163`.)*

### Paired Live vs Shadow (`"combo"`) Results on `origin/main` (`1,163` Unseen Games)

| Slice | Games | Events | Distinct Teams | Live LL | Shadow (`combo`) LL | `Δ LL` (`combo − live`, 95% CI) | Live Acc (95% CI) | Shadow Acc (95% CI) | `Δ Acc` (95% CI) | Rule 21 Verdict |
|---|---:|---:|---:|---:|---:|---|---:|---:|---|---|
| **Bo1 (single games, primary)** | `118` | `1` | `50` | `0.68405` | `0.67721` | `-0.00684` (`n/a`, 1 event) | `50.85%` | `54.24%` | `+3.39 pts` | **`UNKNOWN`** (118 < 3,000 games; 1 < 20 events; 50 < 200 teams) |
| **Bo3 (separate)** | `1,045` | `8` | `268` | `0.68203` | `0.68522` | `+0.00319` `[-0.00244, +0.00749]` | `55.31%` `[52.83, 57.17]` | `53.88%` `[52.02, 56.07]` | `-1.44 pts` `[-2.53, +1.15]` | **`UNKNOWN`** (1,045 < 3,000 games; 8 < 20 events) |
| **All (info only)** | `1,163` | `8` | `291` | `0.68224` | `0.68441` | `+0.00218` `[-0.00327, +0.00670]` | `54.86%` `[52.48, 56.64]` | `53.91%` `[52.21, 55.81]` | `-0.95 pts` `[-2.37, +1.63]` | **`UNKNOWN`** (1,163 < 3,000 games; 8 < 20 events) |

### Calibration Bins (`>= 300` games) on the `1,163` Unseen Games (`All`)

| Model | Bin | Games | Predicted % | Actual Win % | Gap (`Act − Pred`) | Rule 1c (`<= 4.0 pts`) |
|---|---|---:|---:|---:|---:|---|
| Live | `50–55%` | `507` | `52.3%` | `50.5%` | `-1.8 pts` | ok (info; slice `UNKNOWN`) |
| Live | `55–60%` | `321` | `57.2%` | `51.7%` | `-5.5 pts` | > 4.0 pts (small sample: 8 events) |
| Shadow (`combo`) | `50–55%` | `466` | `52.5%` | `48.1%` | `-4.4 pts` | > 4.0 pts |
| Shadow (`combo`) | `55–60%` | `344` | `57.4%` | `51.7%` | `-5.6 pts` | > 4.0 pts |

*(In Bo1 alone, 0 bins reached 300 games → all bins `UNKNOWN`.)*

### Live Strength Score Band Win Rates on the `1,163` Unseen Games (`All`)

| Band | Distinct Teams | Side-Games | Actual Win % | Meets `>= 30` teams & `>= 100` side-games? |
|---|---:|---:|---:|---|
| `90+` | `35` | `361` | `56.8%` | Yes (info) |
| `80–89` | `91` | `888` | `51.2%` | Yes (info) |
| `70–79` | `100` | `635` | `51.3%` | Yes (info) |
| `60–69` | `56` | `270` | `44.1%` | Yes (info) |
| `<60` | `42` | `172` | `33.7%` | Yes (info) |

*(Notice how on just `8` events, `80–89` (`51.2%`) and `70–79` (`51.3%`) are tied — another concrete demonstration of why `1,163` games / `8` events is too small and must return `UNKNOWN`.)*

### Cross-Check vs `origin/main:out/shadow_scoreboard.json` (Daily Rolling Unseen Tally)

| Date (`unseen: true`) | Games | Live LL | Shadow (`combo`) LL | `Δ LL` | Live Acc | Shadow Acc | `Δ Acc` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `2026-11-25` (scored `2026-11-26`) | `181` | `0.6973` | `0.6988` | `+0.0015` | `51.93%` | `50.28%` | `-1.65 pts` |
| `2026-11-26` (scored `2026-11-27`) | `376` | `0.6824` | `0.6839` | `+0.0015` | `53.46%` | `54.26%` | `+0.80 pts` |
| `2026-11-27` (scored `2026-11-28`) | `606` | `0.6783` | `0.6803` | `+0.0020` | `56.11%` | `54.13%` | `-1.98 pts` |
| **Pooled (3 unseen days)** | **`1,163`** | **`0.68258`** | **`0.68434`** | **`+0.00176`** | **`54.60%`** | **`53.57%`** | **`-1.03 pts`** |

Both the frozen-snapshot holdout (`Δ LL = +0.00218`) and the daily rolling shadow scoreboard (`Δ LL = +0.00176`) agree: **on `origin/main` today, there is too little post-freeze data (`1,163` games, `8` events) to decide (`UNKNOWN`), and directionally `"combo"` is slightly behind live on Reg M-C.**

---

## 3. Two Small Gaps to Fix After Launch (Before the Dec 14 Reg M-D Read)

1. **`shadow-scoreboard.mjs` currently pools Bo1 and Bo3 into one daily row** (`shadow-scoreboard.mjs:119-135`, checked). After launch (before the Dec 14 Reg M-D decision), add per-format sub-objects (`byFormat: {bo1, bo3}`) so Rule 21's *"Single games first; best-of-3 later and separate"* is tracked automatically every day.
2. **`shadow-scoreboard.mjs` does not record per-tournament sums** (`evId -> {n, llLive, llShadow, hitLive, hitShadow}`). Adding a compact per-event array per day lets the Dec 14 read compute the exact 2,000× tournament-resampled 95% CI directly from `out/shadow_scoreboard.json` without re-running models.

---

## Commands Run

1. `git log -n 10 --format="%h %ai %s" origin/main -- model.mjs shadow-scoreboard.mjs` → `exit=0` (confirmed model freeze commits `837269c5`, `87a2ac5f`, `6850cbde` on `2026-11-25 23:53Z .. 2026-11-26 03:23Z` and first post-freeze daily model commit `aea648c1` at `2026-11-26 11:51:53 +0000`).
2. `timeout 300 node /tmp/j114-run.mjs > /tmp/j114-out.log 2>&1` (scoring `aea648c1` live + shadow `"combo"` models on all `1,163` unseen post-freeze games in `origin/main` `c4195282`, split Bo1/Bo3/All with 2,000× tournament bootstrap) → `exit=0`, last line: `SHADOW_SCOREBOARD_POOLED: {"unseenDays":3,"dates":["2026-11-25","2026-11-26","2026-11-27"],"totalGames":1163,"pooledLiveLL":0.68258,"pooledShadowLL":0.68434,"pooledDeltaLL":0.00176,"pooledLiveAcc":54.6,"pooledShadowAcc":53.57,"pooledDeltaAcc":-1.03}`.
