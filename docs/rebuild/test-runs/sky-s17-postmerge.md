# S17 Post-Merge "Refuses to Break" Re-Check — Partial Report #1 (WebKit Complete, Chromium Running)

- **Branch:** `alt/sky-s17`
- **Target commit (`checked`):** `origin/main` @ `489bb68a8` (directly atop `5211bcc9d` `"Merge claude/design6 into main: Sim's code review fixes (op.gg replaced by Pokémon Champions Battle Data, saved-teams privacy wording, batches A, B, C and Wave 2; Rook)"` — pre-check PASSED)
- **Baseline compared against (`checked`):** S14 (`origin/alt/sky-s14` @ `c0a9a89d4`, tested on `origin/alt/hh-batch10` `e57f6b7c5`)
- **Status:** **Partial Push #1** — **WebKit `day+night` `320–2560px` step `10` (`78/78` sessions = `17,550` checks across all `33` standard views + `6` extra-attention views) COMPLETE (`checked`)**; Chromium `day+night` `320–2560px`, `dpr=2`, and `heights` (`700, 1100`) currently running (`11` priority/extra `day` sessions already complete).

---

## 1. Progress Summary So Far (`origin/main` `489bb68a8`)

1. **WebKit `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night` (`checked`):**
   - **Standard S13/S14 views (`33 × 2 × 225 = 14,850` checks):** **`32/33` views at `0` findings (`checked`)**; **1 new finding** on `#usage` (`320–350px` `span.basis` `"3,065 teams"` overlapping `"▲1"`).
   - **S17 Extra-Attention views (`6 × 2 × 225 = 2,700` checks):**
     - `saved-teams-failed` (`#team` -> Saved Teams sheet with `ui.syncSt = 'failed'`): **`0` findings** across all `450` checks (`checked`).
     - `box-failed` (`#box` with `ui.syncSt = 'failed'`): **`0` findings** across all `450` checks (`checked`).
     - `usage-ingame` (`#usage` switched to `Ranked ladder` / `Pokémon Champions Battle Data`): **`0` findings** across all `450` checks (`checked`).
     - `about-data` (`#about=data`, opening `"Where the Data Comes From"` + `"Everything We Save"`): `"Your teams"` receipt wording is `0` findings everywhere (`checked`), while the opened `#abt-data` sources section surfaced **2 findings** (`960px` right-edge overflow clipping `"Pokémon Champions Battle Data"`, and `1910–2560px` `[4+4+1]` lone 9th source row on `ul.abtsrcs`).
     - `calc-survive-spd` & `calc-survive-def` (`#calc` with `"Notes on this hit"` open showing `", SpD down to 15"` and `", Def down to 24"`): **the survive lines inside `.arn-notes` had `0` findings across all `900` checks (`checked`)**, while `#calc` (not part of S14's 33 views) surfaced `700–720px` `.pc-board` polaroid/number overlap and `530–1090px` `.dc2 > .k-sent` `[4+1]` sentence wrap.
2. **Chromium `h=900`, `dpr=1`, `320–2560px` step `10` (partial so far, `checked`):**
   - Priority `day` batch (`11 × 225 = 2,475` checks) completed: confirmed S14's `480px` `#gifts` `div.k-sent.u` boundary sliver is **FIXED (`0` findings across all `225` widths on `#gifts` in Chromium `day`, `checked`)**, reproduced `M1` (`#about=data` `960px` + `1910–2560px`) and `M2` (`#usage` `320–350px`), and confirmed `saved-teams-failed`, `box-failed`, `usage-ingame`, `sets`, `about`, and `saved-teams` are `0` findings in Chromium `day` (`checked`).
   - Remaining Chromium `320–2560px` (`day+night`), `dpr=2`, and `heights` (`700, 1100`) are running now.

---

## 2. Extra-Attention Areas Verification (`checked`)

| Area Requested by Rook | View(s) & Exact Rendered Text Verified (`checked`) | Result Across `320–2560px` Step `10` |
| :--- | :--- | :--- |
| **1. About (`Pokémon Champions Battle Data` + `"Your teams"` line)** | `#about` + `#about=data`: verified `"Only you can read them; still, don't put anything private in team names."` in `#abt-priv` AND `"Pokémon Champions Battle Data"` in `#abt-data[open]` (`checked`). | `"Your teams"` receipt (`#about` & `#about=data`) is **`0` findings** everywhere; `#abt-data[open]` has **M1a** (`960px` right overflow clipping `"Pokémon Champions Battle Data"`) and **M1b** (`1910–2560px` `[4+4+1]` lone 9th source item in `ul.abtsrcs`). |
| **2. Team & Box failed-save line** | `saved-teams-failed` (`.np-sheet .svt2-sync`: `"Up to 10 teams. Not saved to your account: the last save failed. Your changes are kept in this browser."`) & `box-failed` (`#main .bx-sync`: `"Not saved to your account: the last save failed. Your changes are kept in this browser."`) (`checked`). | **`0` findings** across `320–2560px` (`WebKit` `day+night` `900/900` + `Chromium` `day` `450/450` clean so far, `checked`). |
| **3. Damage Calc survive line (`", Def down to N"` / `", SpD down to N"`)** | `calc-survive-spd` (`"Fewest points to always survive: 19 HP / 32 Def (51 total, SpD down to 15). This spread does not."`) & `calc-survive-def` (`"Fewest points to always survive: 0 HP / 10 SpD (10 total, Def down to 24). This spread does not."`) inside `.arn-notes[open]` (`checked`). | **Survive line & `.arn-notes[open]` itself: `0` findings** across all `320–2560px` (`checked`). Elsewhere on `#calc` (new view not in S14): **M3a** (`700–720px` `.pc-board` overlap) and **M3b** (`530–1090px` `.dc2 > .k-sent` `[4+1]`). |
| **4. Meta's in-game view** | `usage-ingame` (`#usage` on `Ranked ladder` -> `"Pokémon Champions Battle Data · in-game Ranked Doubles, season M7"` + fan-site credit note) & `sets` (`#sets` default `Best data` / `ingame` -> `#N in Pokémon Champions Battle Data · in-game Ranked Doubles, season M7`) (`checked`). | **`0` findings** across all `320–2560px` on both `usage-ingame` (`450/450` WebKit + `225/225` Chromium `day` so far) and `sets` (`450/450` WebKit + `225/225` Chromium `day` so far) (`checked`). |

---

## 3. New Findings Compared to S14 (Grouped by Component)

*(Note: S14's sole remaining item — `#gifts` `div.k-sent.u` `[3+1]` at `480px` in Chromium — is now **`0` findings** on `origin/main` `489bb68a8` (`checked`). Only items new vs S14 are listed below.)*

### M1a — About `"Where the Data Comes From"` Overflows Right Edge at `960px` (`#about=data` `li.abtsrc` / `.abt-fine`) — **major**
- **Detector:** `(3) RIGHT_OVERFLOW`
- **Width Range (`checked`):** **`960px`** (`WebKit` `day` & `night`, `Chromium` `day`; full `900–1099px` grid track check will be finalized with Chromium `night`).
- **Proof (`input -> now -> should`):**
  - Open `#about=data` (or open `<details id="abt-data">`) at `960×900` -> Inside `.abt-two`, `.abt-fine` has `<pre class="abtlicense">` (`white-space: pre`, intrinsic width `721px`) without `min-width: 0` on `.abt-fine` / `.inf-row`, pushing the right column to `968px > 960px` and visibly clipping `"Pokémon Champions Battle Data"` (`"Pokémon Champions Battle Dat..."`) at the right edge of the viewport -> Adding `min-width: 0` to `.abt-two > *` / `.abt-fine` / `.inf-row` keeps `.abt-fine` inside the viewport so `"Pokémon Champions Battle Data"` wraps cleanly inside its column.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/about-data_webkit_day_dpr1_h900_w960_RIGHT_OVERFLOW__li-abtsrc.png`

### M1b — About `"Where the Data Comes From"` 9-Item Source Grid Leaves Lone 9th Item `[4+4+1]` at `1910–2560px` (`#about=data` `ul.abtsrcs`) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked`):** **`1910–2560px`** (`66` width steps in `WebKit` `day` & `night`, `Chromium` `day`).
- **Proof (`input -> now -> should`):**
  - Open `#about=data` at `1910–2560px` -> `DATA_SOURCES` has `9` entries (`Limitless` .. `Pokémon Champions Battle Data` .. `Showdown Tier`), and `ul.abtsrcs` switches to `4` columns at `>=1910px`, leaving `Showdown Tier` alone on row 3 beneath two 4-item rows (`[4+4+1]`) -> Cap `ul.abtsrcs` at `3` columns (`[3+3+3]`) so all 9 sources form three balanced rows of 3.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/about-data_webkit_day_dpr1_h900_w2240_LONE_ROW_ITEM__ul-abtsrcs.png`

### M2 — Usage Online-Tournaments Rank Rows Overlap Trend Badge & Team Count (`"▲1"` + `"3,065 teams"`) at `320–350px` (`#usage` `span.us-nums` / `span.basis`) — **major**
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked`):** **`320–350px`** (`4` width steps: `320, 330, 340, 350px` in `WebKit` `day` & `night` and `Chromium` `day`).
- **Proof (`input -> now -> should`):**
  - Open `#usage` (`Online tournaments`) at `320–350px` with today's `2026-11-30` tournament counts (`#2 Rillaboom` `39.4%` `▲1` `3,065 teams`, `#3 Incineroar` `▲1` `2,487 teams`, `#4 Kingambit` `▼1` `2,466 teams`) -> `i.us-tr` (`▲1`) overlaps `small.us-tm > span.basis` (`3,065 teams`) by `2.3–3.0 × 11.2px`, making the row read `"▲13,065 teams"` / `"▲12,487 teams"` -> Keep a positive horizontal gap (or hide `.us-tm` under `360px`) so `"▲1"` never collides into `"3,065 teams"`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/usage_webkit_day_dpr1_h900_w340_TEXT_OVERLAP__span-basis.png`

### M3a — Damage Calc `.pc-board` Answer Collides with Defender Polaroid at `700–720px` (`#calc` `.pc-ans` / `.pc-ph.d`) — **major** *(view newly added for S17 survive-line check)*
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked`):** **`700–720px`** (`700, 710, 720px` in `WebKit` `day`).
- **Proof (`input -> now -> should`):**
  - Open `#calc` with a 3-digit % / 3-digit damage range (e.g. `Primarina` `Moonblast` vs `Garchomp`: `109–129%`, `of Garchomp's HP: 200–236 damage · 183 HP.`) at `700–720px` -> At the `700px` 3-column `.pc-board` switch, `.pc-big` (`109–129%`) and `.pc-l2 b` (`200–236`) extend underneath `.pc-ph.d` (`Garchomp` polaroid), hiding `%` and overlapping `"200–236"` onto `"Garchomp"` (`6.8–11.0 × 9.6px`) -> Widen the middle column or step down `.pc-board` polaroid / `.pc-big` sizing at `700–760px`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/calc-survive-def_webkit_day_dpr1_h900_w710_TEXT_OVERLAP__b.png`

### M3b — Damage Calc Hit Sentence Wraps `[4+1]` at `530–1090px` (`#calc` `.dc2 > div.k-sent.u`) — **minor** *(view newly added for S17 survive-line check)*
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked`):** **`530–1090px`** (`WebKit` `day` & `night`, `550–1090px` `Chromium` `day`).
- **Proof (`input -> now -> should`):**
  - Open `#calc` at `530–1090px` -> `V2.calcSentFit()` (`app/src/v2/pages/calc-plot.js:109`) returns early when `innerWidth < 1100`, so `[Garchomp ▾] hits [Incineroar ▾] with` stays on row 1 (`4` items) and `[Earthquake ▾]` / `[Moonblast ▾]` sits alone on row 2 (`[4+1]`) -> Let `calcSentFit` step down below `1100px` when close to fitting, or group `"with [move ▾]"` together as `"Plot"` does (`V2.plotRowFit`).
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s17-shots/calc-survive-spd_webkit_day_dpr1_h900_w780_LONE_ROW_ITEM__div-k-sent-u.png`

---

*(Final update with complete Chromium `320–2560px` `day+night`, `dpr=2`, and `heights` `700, 1100` totals will follow shortly.)*
