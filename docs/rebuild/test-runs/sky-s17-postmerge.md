# S17 Post-Merge "Refuses to Break" Re-Check (`origin/main` `489bb68a8`)

- **Branch:** `alt/sky-s17`
- **Target commit (`checked`):** `origin/main` @ `489bb68a8` (atop `5211bcc9d` `"Merge claude/design6 into main: Sim's code review fixes (op.gg replaced by Pokémon Champions Battle Data, saved-teams privacy wording, batches A, B, C and Wave 2; Rook)"` — pre-check PASSED via `git log --oneline origin/main`)
- **Baseline compared against (`checked`):** S14 (`origin/alt/sky-s14` @ `c0a9a89d4`, tested on `origin/alt/hh-batch10` `e57f6b7c5`)
- **Method & Rules:** Same 7 DOM/layout/asset detectors (`MID_WORD_BREAK`, `TEXT_OVERLAP`, `RIGHT_OVERFLOW`, `LONE_ROW_ITEM`, `SPRITE_COVERED`, `TEXT_CLIP`, `PAGE_OR_NET_ERROR`) and mandatory setup gates (`Instrument Sans` + `Unbounded` WOFF2 fonts loaded over local HTTP, `spritesLoaded === spritesTotal`, `--self-test` `7/7` PASS) as S13/S14. Ordinary prose hyphens (`sound-based`, `same-type`, `in-game`, `last-visit`) remain excluded per S13 rules (`checked`), while hyphenated Pokémon/form/regulation/rank tokens (`Kommo-o`, `Reg M-C`, `Champions-MC`, `top-8`) and all mid-letter breaks remain strictly enforced (`checked`).

---

## 1. Executive Summary (`origin/main` `489bb68a8`)

- **Total viewport checks executed on `489bb68a8` (`checked`):** **`35,750`** across **`286 / 286` sessions** (`30,122` on all **33 standard S13/S14 views** + `5,628` on **6 dedicated S17 extra-attention views**, `0` missing sessions, `0` setup failures):
  1. **WebKit `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night` (run first):**
     - Standard 33 views: `33 × 2 × 225 = 14,850` checks -> **`32/33` views at `0` findings**, and **1 new finding (`M2`)** on `#usage` at `320–350px` (`checked`).
     - Extra-attention 6 views: `6 × 2 × 225 = 2,700` checks -> `saved-teams-failed`, `box-failed`, `usage-ingame`, and the `.arn-notes` survive lines themselves are **`0` findings** (`checked`); `#about=data` surfaced **`M1a`** (`960px`) & **`M1b`** (`1910–2560px`), and `#calc` (new view not in S14) surfaced **`M3a`** (`700–720px`) & **`M3b`** (`530–1090px`) (`checked`).
  2. **Chromium `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night`:**
     - Standard 33 views: `33 × 2 × 225 = 14,850` checks -> **`32/33` views at `0` findings** (S14's `480px` `#gifts` sliver is now **FIXED / `0` findings**!), and the same **1 new finding (`M2`)** on `#usage` at `320–350px` (`checked`).
     - Extra-attention 6 views: `6 × 2 × 225 = 2,700` checks -> `saved-teams-failed`, `box-failed`, `usage-ingame`, and `.arn-notes` survive lines are **`0` findings**; reproduced `M1a` (`960px`), `M1b` (`1920–2560px`), `M3a` (`700–730px`), and `M3b` (`540–1190px`) (`checked`).
  3. **Chromium `dpr=2`, `h=900`, `390, 760, 1440`, `day` & `night`:**
     - All 39 views (`33` standard + `6` extra): `39 × 2 × 3 = 234` checks -> **`0` findings across all `33/33` standard views and `4/6` extra views** (only `M3b` on `#calc` at `w=760` fired, same as `dpr=1`) (`checked`).
  4. **Chromium extra heights `h=700` & `h=1100`, `dpr=1`, `360, 390, 700, 760, 820, 1024, 1280, 1440`, `day` & `night`:**
     - `13` views (`7` standard height views + all `6` extra views): `13 × 2 × 2 × 8 = 416` checks (`52` sessions) -> **`0` findings across all `7/7` standard views and `4/6` extra views** (only `M3a` at `w=700` and `M3b` at `700..1024` on `#calc` fired, same as `h=900`) (`checked`).
  5. **Detector `--self-test` on `489bb68a8` (`checked`):** `7/7` deliberate broken CSS/DOM injections caught (`exit 0`, last line `=== SELF-TEST PASSED: 7/7 detectors verified able to fail ===`).

---

## 2. Rook's 4 Extra-Attention Areas — Verification Table (`checked`)

| Extra-Attention Area | Views & Exact Rendered Text Verified (`checked`) | Verdict Across `320–2560px` (`WebKit` `day+night` + `Chromium` `day+night` + `dpr=2` + `heights` `700, 1100`) |
| :--- | :--- | :--- |
| **1. `About` (`Pokémon Champions Battle Data` + `"Your teams"` line)** | `about` (`#about`) + `about-data` (`#about=data`): asserted `#abt-priv` renders `"Only you can read them; still, don't put anything private in team names."` (`app/src/v2/pages/about.js:8`) and `#abt-data[open]` renders `"Pokémon Champions Battle Data"` (`app/src/app/56-about-data.js:12`) (`checked`). | **`"Your teams"` receipt (`#about` & `#about=data`): `0` findings (`1,828/1,828` checks clean).** Opened `#abt-data` sources section has **M1a** (`960px` right-edge overflow clipping `"Pokémon Champions Battle Data"`) and **M1b** (`1910–2560px` `[4+4+1]` lone 9th source item in `ul.abtsrcs`). |
| **2. `Team` & `Box` failed-save status line** | `saved-teams-failed` (`#team` -> `V2.openSavedTeams()` with `ui.syncSt = 'failed'`, `.svt2-sync`: `"Up to 10 teams. Not saved to your account: the last save failed. Your changes are kept in this browser."`, `app/src/v2/pages/team.js:146`) & `box-failed` (`#box` with `ui.syncSt = 'failed'`, `.bx-sync`: `"Not saved to your account: the last save failed. Your changes are kept in this browser."`, `app/src/v2/pages/box.js:75,91`) (`checked`). | **CONFIRMED CLEAN (`0` findings across all `1,876` checks: `938` on `saved-teams-failed` + `938` on `box-failed`, `checked`).** |
| **3. `Damage Calc` survive line (`", Def down to N"` / `", SpD down to N"`)** | `calc-survive-spd` (`Garchomp` `Earthquake` vs `Incineroar`, `.arn-notes[open]`: `"Fewest points to always survive: 19 HP / 32 Def (51 total, SpD down to 15). This spread does not."`) & `calc-survive-def` (`Primarina` `Moonblast` vs `Garchomp`, `.arn-notes[open]`: `"Fewest points to always survive: 0 HP / 10 SpD (10 total, Def down to 24). This spread does not."`, `app/src/v2/pages/calc.js:366,373`) (`checked`). | **Survive line & `.arn-notes[open]` itself: CONFIRMED CLEAN (`0` findings across all `1,876` checks, `checked`).** Elsewhere on `#calc` (new view not in S14): **M3a** (`700–730px` `.pc-board` overlap) and **M3b** (`530–1190px` `.dc2 > .k-sent` `[4+1]`). |
| **4. `Meta`'s in-game view** | `usage-ingame` (`#usage` on `Ranked ladder`, `V2.usUi.src = 'ingame'`, `.us-src`: `"Pokémon Champions Battle Data · in-game Ranked Doubles, season M7"` + fan-site credit note, `app/src/v2/pages/usage.js:12,106,117`) & `sets` (`#sets` default `Best data` / `ui.setSrc = 'ingame'`, `#N in Pokémon Champions Battle Data · in-game Ranked Doubles, season M7`, `app/src/v2/pages/sets.js:14-15`) (`checked`). | **CONFIRMED CLEAN (`0` findings across all `938` checks on `usage-ingame` and all `906` checks on `sets`, `checked`).** |

---

## 3. Comparison vs S14 — ONLY What Is New (Grouped by Component)

- **Resolved since S14 (`checked`):** S14's sole remaining item (`#gifts` `div.k-sent.u` `[3+1]` at `480px` Chromium) is now **`0` findings** across all `900` checks (`WebKit` `day+night` + `Chromium` `day+night` `320–2560px`) and `dpr=2`.
- **All `R1–R5` & `N1` from S13/S14 remain `0` findings (`checked`).**
- **New items compared to S14 (`checked`):**

### M1a — About `"Where the Data Comes From"` Overflows Right Edge & Clips `"Pokémon Champions Battle Data"` at `960px` (`#about=data` `ul.abtsrcs` / `li.abtsrc`) — **major**
- **Detector:** `(3) RIGHT_OVERFLOW`
- **Width Range (`checked`):** **`960px` step** (`960–967px` exact band in **both `WebKit` `day` & `night` and `Chromium` `day` & `night`**).
- **Proof (`input -> now -> should`):**
  - Open `#about=data` (or open `<details id="abt-data">`) at `960×900` -> At `min-width: 960px` (`app/src/v2/css/pages.css:3338,3352`), `.abt-two` switches to 2 columns (`minmax(0,560px) minmax(0,1fr)` with `48px` gap), leaving `.abt-fine` ~`208px` wide at `960px`; `.inf-fine .abtsrcs` (`app/src/v2/css/pages.css:3360`) uses `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))` with a hard `240px` minimum, pushing `li.abtsrc` to `968px > 960px` and visibly clipping `"Pokémon Champions Battle Data"` (`"Pokémon Champions Battle Dat..."`) at the right viewport edge -> Change `minmax(240px, 1fr)` to `minmax(min(100%, 240px), 1fr)` so `.abtsrcs` stays inside `.abt-fine` at `960–967px`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/about-data_webkit_day_dpr1_h900_w960_RIGHT_OVERFLOW__li-abtsrc.png`

### M1b — About `"Where the Data Comes From"` 9-Source Grid Leaves Lone 9th Item `[4+4+1]` at `1910–2560px` (`#about=data` `ul.abtsrcs`) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked`):** **`1910–2560px` in `WebKit` `day` & `night`** (`66` steps) and **`1920–2560px` in `Chromium` `day` & `night`** (`65` steps).
- **Proof (`input -> now -> should`):**
  - Open `#about=data` at `1910–2560px` -> `DATA_SOURCES` (`app/src/app/56-about-data.js:5-14`) has `9` items (`Limitless` .. `Pokémon Champions Battle Data` .. `Showdown Tier`); `repeat(auto-fill, minmax(240px, 1fr))` (`app/src/v2/css/pages.css:3360`) switches to `4` columns once `.abt-fine` reaches `1032px` (`>=1910px` viewport), stranding `Showdown Tier` alone on row 3 beneath two 4-item rows (`[4+4+1]`) -> Cap `.inf-fine .abtsrcs` at `3` columns on wide screens (`[3+3+3]`) so all 9 sources form three balanced rows of 3.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/about-data_webkit_day_dpr1_h900_w2240_LONE_ROW_ITEM__ul-abtsrcs.png`

### M2 — Usage Online-Tournaments Top-10 Rows Overlap Trend Badge & Team Count (`"▲1"` + `"3,065 teams"`) at `320–350px` (`#usage` `span.us-nums` / `span.basis`) — **major**
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked`):** **`320–350px`** (`320, 330, 340, 350px` in **both `WebKit` `day` & `night` and `Chromium` `day` & `night`**).
- **Proof (`input -> now -> should`):**
  - Open `#usage` (`Online tournaments`) at `320–350px` with today's (`2026-11-30`) `out/meta_tour.json` counts (`#2 Rillaboom` `39.4%` `▲1` `3,065 teams`, `#3 Incineroar` `▲1` `2,487 teams`, `#4 Kingambit` `▼1` `2,466 teams`) -> Inside `.us-nums`, `i.us-tr` (`▲1`) overlaps `small.us-tm > span.basis` (`3,065 teams`) by `2.3×11.2px` (`WebKit`) / `3.0×11.2px` (`Chromium`), visually merging into `"▲13,065 teams"`, `"▲12,487 teams"`, `"▼12,466 teams"` -> Keep a positive horizontal gap between `.us-tr` and `.us-tm` (or hide `.us-tm` below `360px` where `.us-nums` is narrowest) so trend digits never collide with team counts.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/usage_webkit_day_dpr1_h900_w340_TEXT_OVERLAP__span-basis.png`

### M3a — Damage Calc `.pc-board` Answer Collides with Defender Polaroid at `700–730px` (`#calc` `.pc-ans` / `.pc-ph.d`) — **major** *(view newly swept in S17 for survive-line check)*
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked`):** **`700–720px` (`WebKit` `day`), `700–710px` (`WebKit` `night`), and `700–730px` (`Chromium` `day` & `night`, plus `h=700` & `h=1100` at `700px`)**.
- **Proof (`input -> now -> should`):**
  - Open `#calc` with a 3-digit % / 3-digit damage range (`Primarina` `Moonblast` vs `Garchomp`: `109–129%`, `of Garchomp's HP: 200–236 damage · 183 HP.`) at `700–730px` -> Right at the `700px` 3-column `.pc-board` switch, `.pc-big` (`109–129%`) and `.pc-l2 b` (`200–236`) extend behind/into `.pc-ph.d` (`Garchomp`'s polaroid), hiding `%` and overlapping `"200–236"` onto `"Garchomp"` (`6.8–17.6 × 9.6–12.9px`) -> Give `.pc-ans` more middle-column room (or step down polaroid / `.pc-big` width at `700–760px`).
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/calc-survive-def_webkit_day_dpr1_h900_w710_TEXT_OVERLAP__b.png`

### M3b — Damage Calc Hit Sentence Wraps `[4+1]` at `530–1190px` (`#calc` `.dc2 > div.k-sent.u`) — **minor** *(view newly swept in S17 for survive-line check)*
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked`):** **`530–1090px` (`WebKit` `day` & `night`), `540–1090px` (`Chromium` `night`), `550–1190px` (`Chromium` `day`), plus `dpr=2` at `760px` and `h=700, 1100` at `700–1024px`**.
- **Proof (`input -> now -> should`):**
  - Open `#calc` at `530–1090px` (or `1100–1190px` when `28px` min-step still wraps) -> `V2.calcSentFit()` (`app/src/v2/pages/calc-plot.js:109`) skips `< 1100px`, leaving `[Garchomp ▾] hits [Incineroar ▾] with` (`4` items) on row 1 and `[Earthquake ▾]` / `[Moonblast ▾]` alone on row 2 (`[4+1]`) -> Group `"with [move ▾]"` together (like Build's `V2.plotRowFit`) or extend `calcSentFit` so the move button is never stranded `[4+1]`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/calc-survive-spd_webkit_day_dpr1_h900_w780_LONE_ROW_ITEM__div-k-sent-u.png`

---

## 4. Clean Views Across Every Browser, Width (`320–2560px`), Theme, DPR, and Height (`checked`)

- **Standard S13/S14 views at `0` findings (`32 / 33` views `100%` clean):**
  - **Nav & Footer (`14/15`):** `home`, `build`, `team` (pasted 6), `battle` (Their Six filled), `meta`, `sets` (default `Best data` / in-game CBD), `weekly`, `news`, `gifts` (now `0` findings at `480px` too!), `track`, `search`, `search-choice-specs`, `about`, `method`.
  - **Pokémon pages (`4/4`):** `mon-garchomp`, `mon-charizard-mega-y`, `mon-kommo-o`, `mon-basculegion-f`.
  - **Sheets (`14/14`):** `move-calm-mind`, `move-hyper-voice`, `item-leftovers`, `item-focus-sash`, `item-charizardite-y`, `ability-liquid-voice`, `ability-intimidate`, `nature-modest`, `gift-set`, `saved-teams` (3 saved teams), `share-card`, `share-poster`, `share-sheet`, `team-sheet-dossier`.
- **S17 Extra-Attention views at `0` findings (`3 / 6` whole views `100%` clean, plus `.arn-notes` survive lines `100%` clean):**
  - `saved-teams-failed` (`938/938` checks clean), `box-failed` (`938/938` checks clean), `usage-ingame` (`938/938` checks clean).

---

## 5. Setup Verification & What Was Not Checked

- **Build command (`checked`):** `node build.mjs --v2 --preview-data --art=../src/v2/art/` on `origin/main` `489bb68a8` (`v2 guard: clean`, `built dist/v2.html (4596 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)`), `app/dist/` removed after testing so working tree stays clean (`checked`).
- **Setup verified on all `286/286` sessions (`checked`):** `Instrument Sans` + `Unbounded` loaded in `document.fonts` and `spritesLoaded === spritesTotal` on all 39 views (`home` `157/157`, `build` `49/49`, `team` `40/40`, `battle` `18/18`, `meta` `51/51`, `usage` `17/17`, `usage-ingame` `17/17`, `sets` `13/13`, `weekly` `43/43`, `news` `18/18`, `gifts` `4/4`, `track` `6/6`, `box-failed` `40/40`, `calc-survive-spd` `106/106`, `calc-survive-def` `106/106`, `mon-garchomp` `39/39`, `mon-charizard-mega-y` `39/39`, `mon-kommo-o` `33/33`, `mon-basculegion-f` `31/31`, `move-calm-mind` `71/71`, `move-hyper-voice` `76/76`, `item-leftovers` `7/7`, `item-focus-sash` `7/7`, `item-charizardite-y` `2/2`, `ability-liquid-voice` `2/2`, `ability-intimidate` `30/30`, `nature-modest` `6/6`, `gift-set` `1/1`, `saved-teams` `18/18`, `saved-teams-failed` `18/18`, `share-card` `1/1`, `share-poster` `1/1`, `share-sheet` `1/1`, `team-sheet-dossier` `6/6`, `search` `4/4`, `search-choice-specs` `1/1`, `about` `2/2`, `about-data` `2/2`, `method` `10/10`).
- **Not checked:** Public-only `/install` route (`window.__NP_PUBLIC` falsy in `/dist/v2.html`, `not checked`); internal rasterized `<canvas>` pixels inside Share Card / Poster / Sheet (`blob:` `<img>` load verified `1/1`, surrounding sheet DOM `checked`).
