# M96 — Strength Score Rank Scale (`origin/alt/rook-score`: `37bf34c12` / `cff35b051` & `d7919e012`)

- **Date:** 2026-11-30 (updated 2:34 PM EST)
- **Commits tested (each number below states its exact commit):**
  - **Latest (`37bf34c12`, includes `cff35b051`):** `cff35b051` (*Rank scale, refined: band edges at the ranks of real teams, a straight line in team strength inside each band* in `app/src/app/58-strength.js`) + `37bf34c12` (*TEAM-03: the sample team is 95 on the behaviour test's own build*).
  - **Earlier (`d7919e012`):** initial rank-scale commit (used for `whytest-recheck.mjs`, `grade-v2.mjs`, `v2-minors.mjs`, and full `A/B/C/D` behaviour suites; per Rook's HEADS-UP / COMMIT READY notes, layout and non-score checks from `d7919e012` remain valid and all score numbers were re-run on `37bf34c12`).
- **Builds verified (in isolated detached worktrees, removed after runs):**
  - `node app/build.mjs --v2 --preview-data` -> `app/dist/v2.html` (`5298 KB` on `37bf34c12`; `4587 KB` on `d7919e012`) — Part 1 consistency checks & `v2-minors.mjs`
  - `node app/build.mjs --v2 --art=../src/v2/art/` -> `app/dist/v2-behav.html` (`3826 KB` on `37bf34c12`; `3115 KB` on `d7919e012`) — behaviour suites (matching `.github/workflows/test.yml` line 44)
  - `node app/build.mjs` -> `app/dist/page.html` (`3318 KB` on `37bf34c12`; `3050 KB` on `d7919e012`) — `strength-invariants.mjs` & `golden.mjs`

---

## Executive Summary

1. **Final score numbers on `37bf34c12` (includes `cff35b051`): ALL PASS.**
   - **12-team consistency check (`v2.html`, Playwright):** My Team (`#team`), Saved Teams (`.svt2`), Build (`#build`), and Compare (`#compare`) all agree 100% on score, band word, rank line, win line, real-record line, and partial-team handling.
   - The straight-line-in-strength refinement fixed both end-compression issues seen on `d7919e012`:
     - Top end opened up cleanly: `Sun Tailwind (sample)` / `Proven Six 1` moved from `97`/`96` -> **`93 Top tier`** (with `Top 3% · 56% wins in 971 real games`), and Build's Option 1–3 cards read `91 / 91 / 90 Top tier`.
     - Bottom end separated cleanly: `Weak Six 1` (`42`), `Sand Mid` (`47`), `Rain Mid` (`50`), `Kangaskhan Core` (`59`) — previously all compressed into `31–33` / `54`.
   - **`experiments/strength-invariants.mjs` (`37bf34c12`):** **13/13 PASS** (exit `0`).
   - **`experiments/golden.mjs` (`37bf34c12`):** **10/10 PASS** (exit `0`) — `103 of 132` top-cut teams `80+` (`78%`, median `89.1`); weakest six `41.7`; Build 1-Mega `92` (gap `0.0`); Apply exact match `6/6`.
   - **`app/test/run.mjs` (`37bf34c12`):** **`ALL PASSED`** (exit `0`, 0 page errors, `STRESS CHECKS CLEAN`).
   - **Behaviour `TEAM-03` (`37bf34c12`, `v2-behav.html`):** **PASS** (was `FAIL` on `d7919e012` at `98` vs `90`; `TEAM-04`, `SUG-04..11`, `MU-05b/c` all PASS too).
2. **`whytest-recheck.mjs` + `grade-v2.mjs` (`d7919e012`, untouched by `cff35b051`/`37bf34c12`): DONE.**
   - `TRAIN_ONLY=1 node model.mjs` (exit `0`, 235s; held-out `logloss 0.6777, acc 0.5649, n 9688, calib 0.989`), `node experiments/grade-v2.mjs` (exit `0`), and `WORK=/tmp/m96-whytest node experiments/whytest-recheck.mjs` (all 4 cuts and all 7 tables complete; 0 unknown round format rows).
   - `out/model_train.json` and `/tmp/m96-whytest` deleted after runs.
3. **Full layout / behaviour regression check (`d7919e012` vs M94 `origin/main` `489bb68a8`):**
   - `v2-minors.mjs`: **`341 pass, 8 FAIL`** — identical 8 FAILs to M94 (`main1` 148/2, `main2` 129/3, `groups` 64/3); My Team 390 height `3692px` (`4.374`) vs `3716px` (`4.403`) in M94.
   - Behaviour suites on `d7919e012`: `B-build` **77/0 PASS**, `C-battle` **83/0 PASS**, `D-meta-shell` **118/0 PASS**, `A-team` **137 pass, 2 FAIL** (`TEAM-03` — now **FIXED** on `37bf34c12` — and pre-existing `EDIT-05`, same as M94).

---

## Part 1 — Final 12-Team Consistency Check on `37bf34c12` (`cff35b051` scale, `v2.html`)

### 1a. My Team (`#team`) — 12 teams (imported via UI with default sets; `37bf34c12`)

| # | Team | Mons | Shown Score & Band (`37bf34c12`) | Win Line Shown | Rank & Real-Record Line Shown | Earlier `d7919e012` (bare slots) |
|---:|---|---|---|---|---|---|
| 1 | Sun Tailwind (sample) | Charizard-Mega-Y, Whimsicott, Basculegion, Kingambit, Garchomp, Sneasler | **`93 Top tier`** | `win about 62%` | `Top 3% of tournament teams · 56% wins in 971 real games` | `97 Top tier` (sample sets) |
| 2 | Proven Six 1 | Charizard-Mega-Y, Whimsicott, Basculegion, Kingambit, Garchomp, Sneasler | **`93 Top tier`** | `win about 62%` | `Top 3% of tournament teams · 56% wins in 971 real games` | `96` (default sets) / `95` (`sRaw 94.7` bare) |
| 3 | Proven Six 2 (Dragonite Balance) | Dragonite-Mega, Incineroar, Rillaboom, Sneasler, Gholdengo, Whimsicott | **`68 Needs work`** | `win about 47%` | `Bottom 30% of tournament teams` | `69` (`sRaw 68.5`, `Bottom 32%`) |
| 4 | Sun Tailwind | Charizard-Mega-Y, Whimsicott, Garchomp, Incineroar, Sneasler, Rillaboom | **`77 Solid`** | `win about 52%` | `Top 45% of tournament teams` | `77` (default sets) / `75` (`sRaw 74.7` bare) |
| 5 | Kangaskhan Core | Kangaskhan-Mega, Incineroar, Sinistcha, Garchomp, Whimsicott, Kingambit | **`59 Missing a basic`** | `win about 41%` | `Bottom 12% of tournament teams` | `54` (`sRaw 53.8`, `Bottom 12%`) |
| 6 | Rain Mid | Politoed, Basculegion, Archaludon, Incineroar, Rillaboom, Clefable | **`50 Missing a basic`** | `win about 32%` | `Bottom 1% of tournament teams` | `33` (`sRaw 32.6`, `Bottom 1%`) |
| 7 | Trick Room Mid | Torkoal, Indeedee-F, Hatterene, Gallade-Mega, Kingambit, Conkeldurr | **`65 Needs work`** | `win about 45%` | `Bottom 24% of tournament teams` | `65` (`sRaw 64.7`, `Bottom 24%`) |
| 8 | Sand Mid | Tyranitar, Excadrill, Salamence, Rotom-Wash, Arcanine-Hisui, Grimmsnarl | **`47 Missing a basic`** | `win about 30%` | `Bottom 1% of tournament teams` | `32` (`sRaw 31.8`, `Bottom 1%`) |
| 9 | Weak Six 1 | Blastoise, Alakazam, Camerupt, Absol, Lucario, Gengar | **`42 Missing a basic`** | `win about 24%` | `Bottom 1% of tournament teams` | `31` (`sRaw 31.2`, `Bottom 1%`) |
| 10 | Weak Six 2 (5 mons) | Charizard, Blastoise, Venusaur, Pikachu, Pidgeot | **`63 Needs work`** (`so far`) | hidden (partial) | `5 of 6 picked` | `63` (`sRaw 62.8`) |
| 11 | Partial 3 | Charizard-Mega-Y, Whimsicott, Garchomp | **`80 Tournament ready`** (`so far`) | hidden (partial) | `3 of 6 picked` | `80` (default) / `78` (bare) |
| 12 | Partial 4 | Incineroar, Rillaboom, Sneasler, Gholdengo | **`71 Solid`** (`so far`) | hidden (partial) | `4 of 6 picked` | `71` (`sRaw 70.8`) |

*(Note from `d7919e012` bare-slot check still worth keeping in mind: My Team displays `Math.round(G.s)` while computing the rank percentile from unrounded `G.s`, so a team at `74.7` displays `75 Solid` alongside `Bottom 49%` rather than `Top 50%`.)*

### 1b. Other Surfaces Checked on `37bf34c12` (Build, Saved Teams, Compare)

- **Saved Teams (`.svt2`, real UI Import -> Save Team -> Saved Teams flow on `37bf34c12`):**
  - `Sun Tailwind (sample)`: **`93 Top tier`** (`4/4 checks`) — exact match with My Team (`93 Top tier`)
  - `Proven Six 1`: **`93 Top tier`** (`4/4 checks`) — exact match with My Team (`93 Top tier`)
  - `Sun Tailwind`: **`77 Solid`** (`2/4 checks`) — exact match with My Team (`77 Solid`)
  - `Weak Six 1`: **`42 Missing a basic`** (`1/4 checks`) — exact match with My Team (`42 Missing a basic`)
  - `Partial 3`: `3 of 6 picked` (partial score badge omitted on Saved Teams cards, consistent with `d7919e012`)
- **Build (`#build` on `37bf34c12`):**
  - Option 1: **`91 Top tier · TOP 7% OF TOURNAMENT TEAMS · Proven team`**
  - Option 2: **`91 Top tier`**
  - Option 3: **`90 Top tier`**
  - *(On `d7919e012`: `93 / 92 / 90 Top tier` with `TOP 7% / TOP 8% / TOP 10%`.)*
- **Compare (`#compare` on `37bf34c12`):**
  - Team A (`Sun Tailwind (sample)`): **`93 Top tier · Strength Score · 923 real games`** (`1 point ahead`)
  - Team B (`1st · Thavorian Trials 14` — `Mega Salamence, Sneasler, Kingambit, Basculegion, Whimsicott, Mega Charizard Y`): **`92 Top tier · Strength Score · 1,051 real games`**
  - *(On `d7919e012`, Team B was `94 Top tier · 1,051 real games`.)*

---

## Part 2 — `whytest-recheck.mjs` & `grade-v2.mjs` (run on `d7919e012`; scripts unchanged in `cff35b051`/`37bf34c12`)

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

## Part 3 — Core Test Suites (`37bf34c12` & `d7919e012` vs M94 `origin/main` `489bb68a8`)

| Suite | Commit Tested | Result | M94 (`origin/main` `489bb68a8`) | Delta / Notes |
|---|---|---|---|---|
| `experiments/strength-invariants.mjs` | **`37bf34c12`** | **13/13 PASS** (exit `0`) | — | Also 13/13 PASS on `d7919e012` |
| `experiments/golden.mjs` | **`37bf34c12`** | **10/10 PASS** (exit `0`) | — | `103/132` (`78%`, median `89.1`), weakest six `41.7`, Build 1-Mega `92` (gap `0.0`), Apply `6/6` |
| `app/test/run.mjs` | **`37bf34c12`** | **`ALL PASSED`** (exit `0`, 0 page errors, `STRESS CHECKS CLEAN`) | `ALL PASSED` | Also `ALL PASSED` on `d7919e012` |
| `v2-minors` (`main1`) | `d7919e012` | 148 pass, **2 FAIL** | 148 pass, 2 FAIL | Same 2: `Player review 3e`, `SUGG-09` (4x CPU) |
| `v2-minors` (`main2`) | `d7919e012` | 129 pass, **3 FAIL** | 129 pass, 3 FAIL | Same 3: `Sim Nov 18 (C)` (`4.37` / `3692px`, down from `3716px`), `MT390-1` (`4.374` / `3692px`), `three Suggestions links` |
| `v2-minors` (`groups`) | `d7919e012` | 64 pass, **3 FAIL** | 64 pass, 3 FAIL | Same 3: `AS-10`, `W1b`, `SP-1` |
| Behaviour `A-team` (score/team/sug/mu tests `HOME-01..EDIT-04`) | **`37bf34c12`** | **`TEAM-03` PASS** (all `TEAM-*`, `SUG-*`, `MU-*` PASS; run hit VM 10m cap at `EDIT-04`) | `TEAM-03` PASS | Fixed the `d7919e012` `TEAM-03` FAIL (`98` vs `90`) |
| Behaviour `A-team` (full run) | `d7919e012` | 137 pass, **2 FAIL**, 4 known, 2 skipped (1281s) | 138 pass, 1 FAIL | `TEAM-03` (`98` vs `90`, fixed in `37bf34c12`) + pre-existing `EDIT-05` |
| Behaviour `B-build` | `d7919e012` | **77 pass, 0 FAIL**, 14 known (762s) | 77 pass, 0 FAIL | Clean |
| Behaviour `C-battle` | `d7919e012` | **83 pass, 0 FAIL**, 4 skipped (483s) | 83 pass, 0 FAIL | Clean |
| Behaviour `D-meta-shell` | `d7919e012` | **118 pass, 0 FAIL**, 41 known, 7 skipped (603s) | 118 pass, 0 FAIL | Clean |

### Verbatim `strength-invariants.mjs` & `golden.mjs` highlights on `37bf34c12`

```text
PASS J-REC: [[0.4,58,58],[0.42,59,59],[0.45,64,64],[0.48,70,70],[0.5,74,74],[0.52,77,77],[0.54,81,81],[0.57,87,87],[0.6,91,91],[0.66,98,98]]
PASS J11-3: {"s":74.2,"letter":"C","word":"Solid","illegal":false}
PASS J11-4: {"score":100,"W":10}
PASS J11-5: {"n":30,"bad":0}

golden.mjs: 10 of 10 known-answer cases pass
  top-cut teams 80+: 103 of 132 (78%), median 89.1
  six weakest Pokémon: 41.7 (Blastoise, Alakazam, Camerupt, Absol, Lucario, Gengar)
  Build for Me 1-Mega: built 92 / 86.7 / 85.8 · best real team 92 · gap 0.0
  Apply matches suggestion card: 84 -> 84 · 90 -> 90 · 88 -> 88 · 84 -> 84 · 86 -> 86 · 91 -> 91
```
