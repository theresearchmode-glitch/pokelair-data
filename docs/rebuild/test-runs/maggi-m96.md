# M96 — Strength Score Rank Scale (`origin/alt/rook-score` `d7919e012`)

- **Date:** 2026-11-30 (finished 2:14 PM EST)
- **Target branch:** `origin/alt/rook-score` (`d7919e012`) tested in an isolated detached worktree (`/tmp/m96-score`, removed after runs)
- **Builds verified:**
  - `node app/build.mjs --v2 --preview-data` -> `app/dist/v2.html` (4587 KB) — used for Part 1 consistency checks and `v2-minors.mjs`
  - `node app/build.mjs --v2 --art=../src/v2/art/` -> `app/dist/v2-behav.html` (3115 KB) — used for `A-team`, `B-build`, `C-battle`, `D-meta-shell` (matching `.github/workflows/test.yml` line 44)
  - `node app/build.mjs` -> `app/dist/page.html` (3050 KB) — used for `strength-invariants.mjs` and `golden.mjs`

---

## Executive Summary

1. **Part 1 (12-team consistency check): PASS, with one minor rounding edge case to note.**
   - All 12 teams on My Team (`#team`) match `CH.pOfS(G.s)` -> `CH.rankShort()`, `CH.eOfS(G.s)` -> `win about N%`, `CH.WORDS` band labels, and exact round-trip `CH.ssOfP(CH.pOfS(sRound)) === sRound`.
   - Build cards (`#build`), Saved Teams sheet (`.svt2`), and Compare (`#compare`) all agree with My Team on score, band word, rank/real-games line, and partial-team handling.
   - **Minor rounding nuance:** My Team displays `Math.round(G.s)` while computing the rank percentile from unrounded `G.s`. For `Sun Tailwind` (`G.s = 74.7`), My Team displays `75 Solid` alongside `Bottom 49%` (whereas `CH.pOfS(75) = 50` -> `Top 50%`). Same 1-point boundary shift on `Proven Six 1` (`G.s = 94.7` -> shown `95` + `Top 5%`, while `CH.pOfS(95) = 95.6` -> `Top 4%`).
2. **Part 2 (`whytest-recheck.mjs` + `grade-v2.mjs`): DONE.**
   - `TRAIN_ONLY=1 node model.mjs` (exit `0`, 235s; held-out `logloss 0.6777, acc 0.5649, n 9688, calib 0.989`), `node experiments/grade-v2.mjs` (exit `0`), and `WORK=/tmp/m96-whytest node experiments/whytest-recheck.mjs` (all 4 cuts and all 7 tables complete; 0 unknown round format rows).
   - `out/model_train.json` and `/tmp/m96-whytest` deleted after runs.
3. **Part 3 (core suites on `rook-score` vs M94 on `origin/main` `489bb68a8`):**
   - `experiments/strength-invariants.mjs`: **13/13 PASS** (exit `0`)
   - `experiments/golden.mjs`: **10/10 PASS** (exit `0`)
   - `app/test/run.mjs`: **`ALL PASSED`** (exit `0`, 0 page errors, `STRESS CHECKS CLEAN`)
   - `v2-minors.mjs`: **`341 pass, 8 FAIL`** — identical 8 FAILs to M94 (`main1` 148/2, `main2` 129/3, `groups` 64/3); My Team 390 height dropped slightly from `3716px` (`4.403`) in M94 to `3692px` (`4.374`).
   - Behaviour suites: `B-build` **77/0 PASS**, `C-battle` **83/0 PASS**, `D-meta-shell` **118/0 PASS**, `A-team` **137 pass, 2 FAIL**:
     - **NEW FAIL caused by `rook-score`:** `TEAM-03` — `sample team scores 98 Top tier, expected 90 Top tier` (passed on `origin/main` in M94; the new rank scale moved the behaviour mock sample team from `90` to `98`).
     - Pre-existing FAIL (same as M94): `EDIT-05` (`message doesn't show /That's 98 points; Champions allows 66/`).

---

## Part 1 — 12-Team Consistency Check (`v2.html`, checked via Playwright)

### 1a. My Team (`#team`) — 12 teams (bare slots without custom sets)

All 12 checked against `CH.pOfS(G.s)`, `CH.eOfS(G.s)`, `CH.WORDS`, and `CH.ssOfP(CH.pOfS(sRound)) === sRound`:

| # | Team | Mons | `sRaw` | Shown Score & Band | `CH.pOfS(sRaw)` / Rank Shown | `CH.eOfS(sRaw)` / Win Line Shown | Real-Record Line / Notes |
|---:|---|---|---:|---|---|---|---|
| 1 | Proven Six 1 | Charizard-Mega-Y, Whimsicott, Basculegion, Kingambit, Garchomp, Sneasler | `94.7` | `95 Top tier` | `Top 5%` (matches `pOfS(94.7)`; note `pOfS(95)=95.6` -> `Top 4%`) | `60.5` -> `win about 61%` | `56% wins in 971 real games` |
| 2 | Proven Six 2 (Dragonite Balance) | Dragonite-Mega, Incineroar, Rillaboom, Sneasler, Gholdengo, Whimsicott | `68.5` | `69 Needs work` | `Bottom 32%` | `win about 47%` | — |
| 3 | Sun Tailwind | Charizard-Mega-Y, Whimsicott, Garchomp, Incineroar, Sneasler, Rillaboom | `74.7` | `75 Solid` | `Bottom 49%` (rounding edge: `75` is exact `Top 50%` knot, `74.7` is `Bottom 49%`) | `50.7` -> `win about 51%` | — |
| 4 | Kangaskhan Core | Kangaskhan-Mega, Incineroar, Sinistcha, Garchomp, Whimsicott, Kingambit | `53.8` | `54 Missing a basic` | `Bottom 12%` | `win about 41%` | — |
| 5 | Rain Mid | Politoed, Basculegion, Archaludon, Incineroar, Rillaboom, Clefable | `32.6` | `33 Missing a basic` | `Bottom 1%` | `win about 32%` | — |
| 6 | Trick Room Mid | Torkoal, Indeedee-F, Hatterene, Gallade-Mega, Kingambit, Conkeldurr | `64.7` | `65 Needs work` | `Bottom 24%` | `45.4` -> `win about 45%` | — |
| 7 | Sand Mid | Tyranitar, Excadrill, Salamence, Rotom-Wash, Arcanine-Hisui, Grimmsnarl | `31.8` | `32 Missing a basic` | `Bottom 1%` | `win about 30%` | — |
| 8 | Weak Six 1 | Blastoise, Alakazam, Camerupt, Absol, Lucario, Gengar | `31.2` | `31 Missing a basic` | `Bottom 1%` | `24.4` -> `win about 24%` | — |
| 9 | Weak Six 2 (5 mons) | Charizard, Blastoise, Venusaur, Pikachu, Pidgeot | `62.8` | `63 Needs work so far` | hidden (partial) | hidden (partial) | 5 of 6 picked |
| 10 | Partial 3 | Charizard-Mega-Y, Whimsicott, Garchomp | `78.2` | `78 Solid so far` | hidden (partial) | hidden (partial) | 3 of 6 picked |
| 11 | Partial 4 | Incineroar, Rillaboom, Sneasler, Gholdengo | `70.8` | `71 Solid so far` | hidden (partial) | hidden (partial) | 4 of 6 picked |

*(Note: Team 12 in the check was the preloaded sample team `Sun Tailwind (sample)` — `Charizard-Mega-Y, Whimsicott, Basculegion, Kingambit, Garchomp, Sneasler` with full sample sets — scoring `97 Top tier` on both My Team and Saved Teams.)*

### 1b. Other Surfaces Checked (Build, Compare, Saved Teams)

- **Build (`#build`):**
  - Option 1: `93 Top tier · TOP 7% · Proven team` — matches `CH.pOfS()`
  - Option 2: `92 Top tier · TOP 8% · Proven team` — matches `CH.pOfS()`
  - Option 3: `90 Top tier · TOP 10% · Proven team` — matches `CH.pOfS()`
- **Compare (`#compare`):**
  - Team A (`Partial 3`): `78 Solid so far · 3 of 6 picked`
  - Team B (Winner: `Mega Salamence, Sneasler, Kingambit, Basculegion, Whimsicott, Mega Charizard Y`): `94 Top tier · 1,051 real games` — exact match.
- **Saved Teams (`.svt2`, tested via real UI Import -> Save Team -> Saved Teams flow):**
  - `Proven Six 1` (imported with default sets): My Team `96 Top tier` (`Top 3% of tournament teams · 56% wins in 971 real games`) == Saved Teams `96 Top tier` (`4/4 checks`).
  - `Sun Tailwind` (imported with default sets): My Team `77 Solid` (`Top 45% of tournament teams`) == Saved Teams `77 Solid` (`2/4 checks`).
  - `Weak Six 1`: My Team `31 Missing a basic` (`Bottom 1%`) == Saved Teams `31 Missing a basic` (`1/4 checks`).
  - `Partial 3`: My Team `80 Tournament ready` (`Strength Score so far · 3 of 6 picked`) == Saved Teams `3 of 6 picked` (score badge omitted on partial saved teams).
  - `Sun Tailwind (sample)`: Saved Teams `97 Top tier` (`4/4 checks`).

---

## Part 2 — `whytest-recheck.mjs` & `grade-v2.mjs`

### 2a. `TRAIN_ONLY=1 node model.mjs`
- Exit code: `0` (235s)
- Output summary: `321 Pokémon, 628 pairs, 890 set features`; held-out `logloss 0.6777, acc 0.5649, n 9688, calib 0.989`.
- `out/model_train.json` was removed immediately after `grade-v2.mjs` finished.

### 2b. `node experiments/grade-v2.mjs` (exit `0`)

| Variant | Acc | Logloss | r |
|---|---:|---:|---:|
| team strength alone (`x`) | `56.5%` | `0.6790` | `0.36` |
| `x` + raw record | `55.5%` | `0.6794` | `0.37` |
| NEW `τ=0.05` | `56.2%` | `0.6791` | `0.35` |
| NEW `τ=0.1` | `56.3%` | `0.6793` | — |
| NEW `τ=0.2` | `55.7%` | `0.6797` | — |
| NEW `τ=0.35` | `55.9%` | `0.6804` | — |
| NEW `τ=0.6` | `55.8%` | `0.6815` | — |
| Caution discount | `55.9%` | `0.6803` | — |
| No caution discount | `55.9%` | `0.6804` | — |

### 2c. `WORK=/tmp/m96-whytest node experiments/whytest-recheck.mjs` (verbatim output)

```text
  [2026-10-28] 524s: ridge lb 100 lp 225 (x pairShrink 4 in the fit), locked in model-settings.json | model: ships, 321 Pokémon, 524 pairs, 770 set features, 512s | six: 1043 sixes with 10+ games added to out/model.json (most
  [2026-11-04] 561s: ridge lb 100 lp 225 (x pairShrink 4 in the fit), locked in model-settings.json | model: ships, 321 Pokémon, 567 pairs, 818 set features, 551s | six: 1135 sixes with 10+ games added to out/model.json (most
  [2026-11-11] 586s: ridge lb 100 lp 225 (x pairShrink 4 in the fit), locked in model-settings.json | model: ships, 321 Pokémon, 608 pairs, 865 set features, 578s | six: 1237 sixes with 10+ games added to out/model.json (most
  [2026-11-18] 613s: ridge lb 100 lp 225 (x pairShrink 4 in the fit), locked in model-settings.json | model: ships, 321 Pokémon, 659 pairs, 907 set features, 604s | six: 1371 sixes with 10+ games added to out/model.json (most
  [2026-10-28..2026-11-04] 3283 games, 1045 distinct team sheets, 0 results not scorable, calib 0.917, meanX 0.0573
  [2026-11-04..2026-11-11] 4302 games, 1255 distinct team sheets, 0 results not scorable, calib 0.932, meanX 0.0607
  [2026-11-11..2026-11-18] 4932 games, 1314 distinct team sheets, 0 results not scorable, calib 0.797, meanX 0.0634
  [2026-11-18..2026-11-26] 5470 games, 1484 distinct team sheets, 0 results not scorable, calib 0.753, meanX 0.0726

=== win % per band on later games (bands option C, the page score with the EB-fix model) ===
SINGLE GAMES (best-of-1 rounds), all 4 windows: 1580 games (3160 team results), 20 events
  90+ Top tier               n=  726 (23.0%)  won 52.6%  95% CI 49.9-55.5%
  80s Tournament ready       n=  977 (30.9%)  won 54.1%  95% CI 51.6-56.6%
  70s Solid                  n=  727 (23.0%)  won 49.0%  95% CI 44.8-53.7%
  60s Needs work             n=  427 (13.5%)  won 45.0%  95% CI 41.1-48.6%
  under 60 Missing a basic   n=  303 ( 9.6%)  won 39.9%  95% CI 31.9-46.3%

SINGLE GAMES, without the sealed set (events before 2026-11-09): 758 games (1516 team results), 11 events
  90+ Top tier               n=  317 (20.9%)  won 51.7%  95% CI 46.7-55.6%
  80s Tournament ready       n=  429 (28.3%)  won 52.9%  95% CI 49.9-55.4%
  70s Solid                  n=  343 (22.6%)  won 48.1%  95% CI 45.4-53.9%
  60s Needs work             n=  229 (15.1%)  unknown (under 300)  [won 51.1%]
  under 60 Missing a basic   n=  198 (13.1%)  unknown (under 300)  [won 42.9%]

SINGLE GAMES, sealed set only (events on/after 2026-11-09): 822 games (1644 team results), 9 events
  90+ Top tier               n=  409 (24.9%)  won 53.3%  95% CI 49.3-57.5%
  80s Tournament ready       n=  548 (33.3%)  won 55.1%  95% CI 51.5-58.9%
  70s Solid                  n=  384 (23.4%)  won 49.7%  95% CI 41.0-56.7%
  60s Needs work             n=  198 (12.0%)  unknown (under 300)  [won 37.9%]
  under 60 Missing a basic   n=  105 ( 6.4%)  unknown (under 300)  [won 34.3%]

BEST-OF-3 ROUNDS (each row is a match result; kept separate), all 4 windows: 16407 games (32814 team results), 219 events
  90+ Top tier               n= 9856 (30.0%)  won 54.5%  95% CI 53.7-55.3%
  80s Tournament ready       n=10496 (32.0%)  won 52.8%  95% CI 51.9-53.5%
  70s Solid                  n= 6423 (19.6%)  won 47.9%  95% CI 46.7-49.1%
  60s Needs work             n= 3678 (11.2%)  won 43.5%  95% CI 42.0-45.0%
  under 60 Missing a basic   n= 2361 ( 7.2%)  won 34.9%  95% CI 32.6-37.1%

BEST-OF-3 ROUNDS, without the sealed set: 5763 games (11526 team results), 86 events
  90+ Top tier               n= 3255 (28.2%)  won 56.1%  95% CI 54.8-57.5%
  80s Tournament ready       n= 3735 (32.4%)  won 51.6%  95% CI 50.4-52.8%
  70s Solid                  n= 2355 (20.4%)  won 48.0%  95% CI 46.2-49.9%
  60s Needs work             n= 1319 (11.4%)  won 43.4%  95% CI 41.1-45.7%
  under 60 Missing a basic   n=  862 ( 7.5%)  won 35.5%  95% CI 32.1-38.5%

ALL ROWS as Kip job 37 counted them (best-of-1 + best-of-3 mixed), all 4 windows: 17987 games (35974 team results), 223 events
  90+ Top tier               n=10582 (29.4%)  won 54.4%  95% CI 53.5-55.1%
  80s Tournament ready       n=11473 (31.9%)  won 52.9%  95% CI 52.1-53.6%
  70s Solid                  n= 7150 (19.9%)  won 48.0%  95% CI 46.9-49.1%
  60s Needs work             n= 4105 (11.4%)  won 43.7%  95% CI 42.3-45.0%
  under 60 Missing a basic   n= 2664 ( 7.4%)  won 35.4%  95% CI 33.5-37.5%

ALL ROWS, Kip job 37 scoring (x only, rounded), for comparison: 17987 games (35974 team results), 223 events
  90+ Top tier               n= 3316 ( 9.2%)  won 56.6%  95% CI 55.2-58.1%
  80s Tournament ready       n=15304 (42.5%)  won 53.2%  95% CI 52.6-53.8%
  70s Solid                  n=10910 (30.3%)  won 49.1%  95% CI 48.3-50.0%
  60s Needs work             n= 4912 (13.7%)  won 42.0%  95% CI 40.7-43.4%
  under 60 Missing a basic   n= 1532 ( 4.3%)  won 35.6%  95% CI 32.9-38.1%

rows with another or unknown round format: 0
```

---

## Part 3 — Core Test Suites (`rook-score` `d7919e012` vs M94 `origin/main` `489bb68a8`)

| Suite | `rook-score` (`d7919e012`) | M94 (`origin/main` `489bb68a8`) | Delta / Notes |
|---|---|---|---|
| `experiments/strength-invariants.mjs` | **13/13 PASS** (exit `0`) | — | Checked on `page.html` |
| `experiments/golden.mjs` | **10/10 PASS** (exit `0`) | — | Checked on `page.html` |
| `app/test/run.mjs` | **`ALL PASSED`** (exit `0`, 0 page errors, `STRESS CHECKS CLEAN`) | `ALL PASSED` | Clean |
| `v2-minors` (`main1`) | 148 pass, **2 FAIL** | 148 pass, 2 FAIL | Same 2: `Player review 3e`, `SUGG-09` (4x CPU) |
| `v2-minors` (`main2`) | 129 pass, **3 FAIL** | 129 pass, 3 FAIL | Same 3: `Sim Nov 18 (C)` (`4.37` / `3692px`, down from `3716px`), `MT390-1` (`4.374` / `3692px`), `three Suggestions links` |
| `v2-minors` (`groups`) | 64 pass, **3 FAIL** | 64 pass, 3 FAIL | Same 3: `AS-10`, `W1b`, `SP-1` |
| Behaviour `A-team` | 137 pass, **2 FAIL**, 4 known, 2 skipped (1281s) | 138 pass, 1 FAIL | **NEW FAIL: `TEAM-03`** (`sample team scores 98 Top tier, expected 90 Top tier`); `EDIT-05` pre-existing |
| Behaviour `B-build` | **77 pass, 0 FAIL**, 14 known (762s) | 77 pass, 0 FAIL | Clean |
| Behaviour `C-battle` | **83 pass, 0 FAIL**, 4 skipped (483s) | 83 pass, 0 FAIL | Clean |
| Behaviour `D-meta-shell` | **118 pass, 0 FAIL**, 41 known, 7 skipped (603s) | 118 pass, 0 FAIL | Clean |

### Verbatim Behaviour `A-team` FAIL lines

```text
  FAIL  TEAM-03  Strength Score: number + band word + win line + rank; "so far" for 1-5; none when empty  -> sample team scores 98 Top tier, expected 90 Top tier
  FAIL  EDIT-05  Stat points: live total, over-66 warning, Save stat points; Team Sheet shows the new stats  -> message doesn't show /That's 98 points; Champions allows 66/
behaviour: 137 pass, 2 FAIL, 4 known bugs, 0 fixed?, 2 skipped; 1281s  (adapter v2)
```
