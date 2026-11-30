# M94 — Post-merge checks on `origin/main` (`489bb68a8`)

- **Date:** 2026-11-30 08:10 AM EST (from `TZ=America/New_York date`)
- **Base tested:** `origin/main` (`489bb68a8`, `Limitless data 2026-11-30`)
- **Merge commit verified in `origin/main` log (checked via `git log --grep`):**
  `5211bcc9d Merge claude/design6 into main: Sim's code review fixes (op.gg replaced by Pokémon Champions Battle Data, saved-teams privacy wording, batches A, B, C and Wave 2; Rook)`
- **Builds (in isolated detached worktree `/tmp/m94-main`, removed after runs):**
  - Preview-data build: `cd app && node build.mjs --v2 --preview-data` -> `built dist/v2.html (4596 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)` (v2 guard clean)
  - Behaviour build (matching `.github/workflows/test.yml` line 44): `node app/build.mjs --v2 --art=../src/v2/art/` -> `built dist/v2.html (3113 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)` (v2 guard clean)
- **Report branch:** `alt/maggi-m94` (report only; no code changes, no design)

---

## Summary

- **1. 15 new code-review checks:** **15 / 15 PASS** (all exit `0`).
- **2a. `node app/test/run.mjs`:** **PASS** (`ALL PASSED`, `page errors: 0`, `STRESS CHECKS CLEAN`, exit `0`).
- **2b. `app/test/v2-minors.mjs` (`main1`, `main2`, `groups`) on live `origin/main` `out/`:** **341 pass, 8 FAIL** (note: `HQ Tools` phone Home 390 now **PASSES**; the 8 FAILs are 7 live-data `origin/main` `out/` checks — `Player review 3e`, `Sim Nov 18 (C)`, `MT390-1`, `three Suggestions links`, `AS-10`, `W1b`, `SP-1` — plus 1 2-vCPU VM 4x-CPU timing check `SUGG-09`).
- **2c. Behaviour suites (`A-team`, `B-build`, `C-battle`, `D-meta-shell`):** **3 / 4 PASS, 1 FAIL** (`416 pass, 1 FAIL` total):
  - `B-build`, `C-battle`, `D-meta-shell`: **0 FAIL**
  - `A-team`: **138 pass, 1 FAIL** (`EDIT-05`: `message doesn't show /That's 98 points; Champions allows 66/`)
- **3. Post-merge spot-checks:**
  - **Damage Calc `"Fewest points to always survive"` (5 attacker/defender pairs):** **5 / 5 clean** (legal spreads, accurate survive/cannot-survive verdicts, 0 page errors).
  - **Meta / Usage in-game view:** **Clean** — credits `Pokémon Champions Battle Data · in-game Ranked Doubles, season M7` with explanatory source note; **zero** `op.gg` / `opgg` mentions anywhere in the DOM across `#meta`, `#usage`, `#sets`. *(Note: the visible `#usage` header displays `season M7` rather than a calendar date string; `META.ingame` is not populated as a separate global object in the preview bundle while the ranked list renders cleanly under `Ranked ladder`.)*

---

## 1. The 15 new checks (all checked by running on `origin/main` `489bb68a8`)

| # | Command | Exit | Exact result line | Plain meaning |
|---|---|---:|---|---|
| 1 | `node experiments/cbd-test.mjs` | `0` | `cbd-test: PASS (260 checks)` | Pokémon Champions Battle Data parser, staleness gate, and op.gg removal checks all pass. |
| 2 | `node experiments/privacy-claims-test.mjs` | `0` | `privacy-claims: PASS (118 files)` | Saved-teams and privacy wording across 118 files matches the approved claims. |
| 3 | `node experiments/save-fail-test.mjs` | `0` | `save-fail-test: PASS` | Save-failure handling behaves as specified. |
| 4 | `node experiments/calc-bulk-test.mjs` | `0` | `calc-bulk-test: PASS` | `bulkToSurvive()` stays within the 66-point cap and Skill Link leaves fixed 3-hit moves at 3 hits. |
| 5 | `node experiments/polite-fetch-test.mjs` | `0` | `polite-fetch-test: PASS (45 files)` | All top-level scripts route outbound HTTP through `politeFetch` (or approved exceptions). |
| 6 | `node experiments/pairings-fail-test.mjs` | `0` | `pairings-fail-test: PASS` | Failed pairings fetches do not lock out retries with empty `[]` files. |
| 7 | `node experiments/eol-test.mjs` | `0` | `eol-test: PASS` | Line endings across checked files are clean. |
| 8 | `node experiments/workflow-creds-test.mjs` | `0` | `workflow-creds-test: PASS (14 checkout steps)` | All 14 workflow checkout steps configure credentials safely. |
| 9 | `node experiments/esc-test.mjs` | `0` | `esc-test: PASS` | `esc()` escapes single quotes and HTML characters properly. |
| 10 | `node experiments/season-test.mjs` | `0` | `season-test: PASS` | September–August season calculation handles August correctly. |
| 11 | `node experiments/wave2-static-test.mjs` | `0` | `wave2-static-test: PASS` | Wave 2 static checks pass. |
| 12 | `node experiments/skip-name-test.mjs` | `0` | `skip-name-test: PASS` | Skipped pipeline steps are recorded by name for the two-day alarm. |
| 13 | `node experiments/vr-paging-test.mjs` | `0` | `vr-paging-test: PASS` | Victory Road event list pagination reads page by page cleanly. |
| 14 | `node experiments/roster-alarm-test.mjs` | `0` | `roster-alarm-test: PASS` | 3+ off-roster Pokémon names trigger the `roster check` skip alarm. |
| 15 | `PAGE=app/dist/v2.html node experiments/blocked-storage-test.mjs` | `0` | `blocked-storage-test: PASS` (`storage quota` & `storage getter`: 0 page errors, Team page text 2714 chars) | `#team` loads cleanly with 0 errors when `localStorage` throws, hits quota, or its getter throws. |

---

## 2. Core test suites

### 2a. `node app/test/run.mjs`
- **Command:** `node app/test/run.mjs`
- **Exit:** `0`
- **Exact result lines:**
  ```
  page errors: 0
  STRESS CHECKS CLEAN
  ALL PASSED
  ```
- **Plain meaning:** All core engine, legality, archetype, and stress checks pass with zero page errors.

### 2b. `app/test/v2-minors.mjs` (`PART=main1`, `PART=main2`, `PART=groups`)
Run against `app/dist/v2.html` (built with `origin/main` live `out/` `489bb68a8`).

| Part | Command | Exit | Summary line | Pass | FAIL |
|---|---|---:|---|---:|---:|
| `main1` | `PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `1` | `v2-minors (main1):2 failed` | 148 | 2 |
| `main2` | `PART=main2 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `1` | `v2-minors (main2):3 failed` | 129 | 3 |
| `groups` | `PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `1` | `v2-minors (groups):3 failed` | 64 | 3 |
| **Total** | | | | **341** | **8** |

**Every `v2-minors` FAIL line verbatim:**
```
  FAIL  Player review 3e (Nov 17): a threat that is also on your team says "Mirror" ("Mirror match" in the list, Q20), no other row does (; 0 wrong of 8)
  FAIL  SUGG-09 inside Suggestions (Nov 18), next suggestion, 4x slower CPU: what is under the finger after Apply never moves, through the working state and when the new list comes (held; 4 working frames, 0 with a new Apply, message: toast; A601)
  FAIL  Sim, Nov 18 (C): My Team at 390 is at most 4.35 screens long (4.4 screens, 3716px)
  FAIL  MT390-1: My Team at 390 with no optional swap ("Nothing to fix", Suggest from My Box) is at most 4.35 screens (4.403, 3716px); its 3 links (Battle › | Popular Sets › | Never Suggest ›) on 1 row(s)
  FAIL  Sim, Nov 18 (C and Q2 option 1): the three Suggestions links sit in one even row at 360-699 and 1100-1280, their words spaced (360:1892, 390:1837, 600:1588, 1100:1775, 1180:1741, 1280:1528)
  FAIL  AS-10 (audit Nov 19 #2): My Team says "Nothing to fix" (true) and the sheet, listing 0 card(s) under "0 suggestions", says it too (false)
  FAIL  W1b (Sim, Nov 19): beside "Nothing to fix" the sheet's count reads "0 optional swaps" (it reads "0 suggestions")
  FAIL  SP-1: Spicy picks is off by default (a button in Adjust Suggestions: true, aria-pressed false); off, the 3 normal card(s) are the planner's own, rare picks included and unlabelled (Charizard-Mega-Y 18.3 | Charizard-Mega-Y 18.3+Whimsicott 10.4 | Politoed 5.2), and no spicy card shows
```
- **Plain meaning:**
  - `HQ Tools` (phone Home at 390px) **PASSED** on `origin/main`.
  - `Player review 3e`, `Sim Nov 18 (C)`, `MT390-1`, `three Suggestions links`, `AS-10`, `W1b`, and `SP-1` fail against today's live `2026-11-30` `origin/main` `out/` (the same live-data mismatches seen on `design6` in M91 when not using CI's frozen `out/` snapshot).
  - `SUGG-09 ... 4x slower CPU` timed out waiting for the recomputed suggestions list under 4x CPU throttle on this 2-vCPU VM (same VM timing flake seen in M90).

### 2c. Behaviour suites (`A-team`, `B-build`, `C-battle`, `D-meta-shell`)
Built with `node app/build.mjs --v2 --art=../src/v2/art/` (saved as `app/dist/v2-behav.html`, matching `.github/workflows/test.yml` line 44).

| Suite | Command | Exit | Exact result line |
|---|---|---:|---|
| `A-team` | `PAGE=app/dist/v2-behav.html ADAPTER=v2 node app/test/behaviour/run.mjs A-team` | `1` | `behaviour: 138 pass, 1 FAIL, 4 known bugs, 0 fixed?, 2 skipped; 1321s  (adapter v2)` |
| `B-build` | `PAGE=app/dist/v2-behav.html ADAPTER=v2 node app/test/behaviour/run.mjs B-build` | `0` | `behaviour: 77 pass, 0 FAIL, 14 known bugs, 0 fixed?, 0 skipped; 774s  (adapter v2)` |
| `C-battle` | `PAGE=app/dist/v2-behav.html ADAPTER=v2 node app/test/behaviour/run.mjs C-battle` | `0` | `behaviour: 83 pass, 0 FAIL, 0 known bugs, 0 fixed?, 4 skipped; 483s  (adapter v2)` |
| `D-meta-shell` | `PAGE=app/dist/v2-behav.html ADAPTER=v2 node app/test/behaviour/run.mjs D-meta-shell` | `0` | `behaviour: 118 pass, 0 FAIL, 41 known bugs, 0 fixed?, 7 skipped; 584s  (adapter v2)` |
| **Total** | | | **416 pass, 1 FAIL** |

**Exact FAIL line in `A-team`:**
```
  FAIL  EDIT-05  Stat points: live total, over-66 warning, Save stat points; Team Sheet shows the new stats  -> message doesn't show /That's 98 points; Champions allows 66/
```
- **Plain meaning:** `B-build`, `C-battle`, and `D-meta-shell` all passed with 0 FAILs. `A-team` had 1 FAIL on `EDIT-05` (the over-66 stat-points warning text did not match `/That's 98 points; Champions allows 66/` during this run).

---

## 3. Targeted post-merge spot-checks (Playwright Chromium on `app/dist/v2.html`)

### 3a. Damage Calc `"Fewest points to always survive"` (5 attacker/defender pairs)
Checked by loading `#calc` in Chromium, setting `dc.a`, `dc.d`, `dc.mv`, calling `V2.redraw()`, and reading both `calcData()` and the rendered DOM text (0 page errors):

| # | Attacker & Move | Defender (loaded spread) | Calculated Damage | Rendered `"Fewest points to always survive"` line | Check |
|---|---|---|---|---|---|
| 1 | `Garchomp` (Adamant, Choice Scarf, Rough Skin) — `Earthquake` | `Incineroar` (Sassy, `HP:31 / Def:15 / SpD:20`) | `67–81% (134-162/201 HP)` | `Fewest points to always survive: 1 HP / 8 Def (9 total). This spread already survives.` | Clean (legal, `<= 66`) |
| 2 | `Garchomp` (Adamant, Choice Scarf, Rough Skin) — `Earthquake` | `Gholdengo` (Modest, `HP:2 / Def:0 / SpD:0 / Spe:32`) | `89–106% (146-174/164 HP)` | `Fewest points to always survive: 3 HP / 6 Def (9 total). This spread does not.` | Clean (legal, `9 + 32 = 41 <= 66`) |
| 3 | `Dragonite` (Adamant) — `Extreme Speed` | `Rillaboom` (Adamant, `HP:32 / Def:0 / SpD:0`) | `35–42% (73-87/207 HP)` | `Fewest points to always survive: 0 HP / 0 Def (0 total). This spread already survives.` | Clean |
| 4 | `Charizard-Mega-Y` (Modest, Drought, Sun) — `Heat Wave` | `Garchomp` (Adamant, `HP:2 / Def:0 / SpD:0 / Atk:32 / Spe:32`) | `36–42% (66-78/185 HP)` | `Fewest points to always survive: 0 HP / 0 SpD (0 total). This spread already survives.` | Clean (Special hit uses `SpD`) |
| 5 | `Sneasler` (Adamant) — `Close Combat` | `Kingambit` (Adamant, `HP:32 / Def:0 / SpD:2`) | `94–111% (194-230/207 HP)` | `Kingambit can't survive this hit with any spread.` | Clean (4x Fighting hit, impossible within free points) |

### 3b. Meta / Usage in-game view (`#meta`, `#usage`, `#sets`)
Checked in Playwright Chromium at `1280×900` (0 page errors):
- **`op.gg` / `opgg` anywhere in `document.body.innerText`:** `false` across `#meta`, `#usage` (default and `Ranked ladder` / `ingame`), and `#sets`.
- **`#usage` -> `Ranked ladder` (`[data-ussrc="ingame"]`) visible lines:**
  - `Pokémon Champions Battle Data · in-game Ranked Doubles, season M7`
  - `This list ranks them; it gives no shares or win rates.`
  - `Usage order from in-game ranked battles, as published by Pokémon Champions Battle Data (a fan site, not official). Moves, items and natures shown come from tournament and ladder data.`
  - `% = share of its sets. Sets come from tournament teams where this list gives none.`
- **Plain meaning:** `op.gg` is completely gone and the in-game view credits `Pokémon Champions Battle Data` cleanly (identifying `season M7`; note that no calendar date string is printed on that subline in the `#usage` view).
