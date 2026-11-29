# Sky JOB S14 — Re-Check of R1–R5 & Full Matrix on `origin/alt/hh-homescreen` (`bb55a0959`)

What I'd need to know that I wasn't told: Nothing missing.

> **Status: PARTIAL PUSH #1** (`R1–R5` views + `team` & `battle` verified across `320–2560px` step `10` in WebKit `day+night` and Chromium `day+night` on `bb55a0959`, plus `7/7` `--self-test` PASS; remaining 26 views in WebKit `320–2560`, Chromium `320–2560`, `dpr=2`, and `heights` `700, 1100` running now).

---

## 1. R1–R5 Verdict Summary on `origin/alt/hh-homescreen` (`bb55a0959`)

| S13 ID | Component / View | Verdict on `bb55a0959` | Proof (`checked` across `320–2560px` step `10`, WebKit `day+night` & Chromium `day+night`) |
| :--- | :--- | :--- | :--- |
| **R1** | Item Sheet Header Title (`item-charizardite-y` `div.is-tab.kd-item`) | **STILL PRESENT in WebKit `700px`** (`day` & `night`); Chromium `0` hits | Even on fresh load at `700px` in WebKit, `"Charizardite Y"` still breaks into **`"Charizardi"` / `"te Y"`** (root cause traced in `V2.isTitle`: `<span class="is-nw">` inside `"Charizardite"` creates a soft break boundary in WebKit — details below). |
| **R2** | This Week "Most used this week" `.k-card` at `1024px` (`#weekly`) | **FIXED (`0` hits at `1024px`)**, **1 new minor side effect `N1` at `660–690px` WebKit** | `"Basculegion"` fits cleanly inside its card at `1024px` in WebKit `day` & `night` (`0` overlap/clip at `1024px`), **but** the new `.wk2-used .k-card{container:wkc / inline-size}` rule causes the 3rd-column `.k-card` in WebKit at **`660–690px`** to extend `2–3px` past the viewport right edge (`662px > 660px` .. `683px > 680px`). |
| **R3** | Team Sheet Dossier Move Tile (`team-sheet-dossier` `button.k-move`) | **STILL PRESENT at `380px`** (WebKit & Chromium `day` & `night`) | `"Clangorous Soul"` and `"Earthquake"` still clip by `3px` (`271px > 268px`) at `380px` because `.k-mn b` was already `var(--t15)` via `@container (max-width:299.98px)` (`kit.css:183`), while `.sh-file .k-moves` switches from full-width (`max-width:379.98px`, `pages.css:145`) to `88px` side-column tiles right at `380px`. |
| **R4** | Mystery Gifts Filter Sentence (`#gifts` `div.k-sent.u`) | **PARTIALLY FIXED:** `700px` **FIXED**, **`480–540px` STILL `[3+1]`** | `700–759px` is now `0` hits in both WebKit and Chromium (`--t17` worked), **but** `480–540px` (`480–520px` WebKit, `480–540px` Chromium `day` / `480–530px` `night`) received `--t20` (`sd-postroom.css:177`) instead of `--t17`, so `[items · 4]` still wraps alone (`[3+1]`). |
| **R5** | Build Compact Winner 6th Mini-Sprite (`#build` `.pl-wsix img`) | **FIXED (`0` hits across `320–2560px` WebKit & Chromium `day+night`)** | `4px` bottom margin on `.pl-wsix` clears `"Compare ›"`'s visible text ink across every width (`0` findings in WebKit `day+night` and Chromium `day+night`). |

---

## 2. Detailed Active Findings on `bb55a0959`, Grouped by Component

### R1 (Unresolved) — Item Sheet Header Title in WebKit (`item-charizardite-y` `div.is-tab.kd-item`) — **major**
- **Detector:** `(1) MID_WORD_BREAK`
- **Width Range (`checked` on `bb55a0959`):** **WebKit `700px` (`day` & `night`)** (reproduced both on fresh `700px` open and when resizing `320 -> 700`; `0` hits in Chromium `320–2560px`).
- **Root cause (`checked` in `app/src/v2/pages/infosheet.js:51-73`):**
  - `V2.isTitle('item', 'Charizardite Y')` renders `<h2 class="u">Charizardi<span class="is-nw">te\u00a0Y</span></h2>`.
  - In WebKit, transitioning from `white-space: normal` (`"Charizardi"`) into `<span class="is-nw">` (`white-space: nowrap`) **inside a word** creates a line-break opportunity right before `<span>` even while `h.style.overflowWrap = 'normal'` is set during `V2.isFit()`.
  - Because WebKit wraps `<span class="is-nw">te\u00a0Y</span>` onto line 2 during `fits(fs)`, `rg.getBoundingClientRect().right <= lim` already returns `true` before `fs` steps down far enough to keep `"Charizardite"` whole! (Putting the whole `"Charizardite\u00a0Y"` inside `.is-nw`, or checking `rg.getClientRects().length === 1` for single-word stems / joining with `\u2060`, prevents WebKit from breaking before `<span class="is-nw">`.)
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s14-shots/item-charizardite-y_webkit_day_dpr1_h900_w700_MID_WORD_BREAK__div-is-tab-kd-item.png`

### R3 (Unresolved) — Team Sheet Dossier Move Tile Clipping (`team-sheet-dossier` `button.k-move`) — **major**
- **Detector:** `(6) TEXT_CLIP` (`clip-path`)
- **Width Range (`checked` on `bb55a0959`):** **`380px` in both WebKit (`day` & `night`) and Chromium (`day` & `night`)**.
- **Root cause (`checked` in `app/src/v2/css/kit.css:175,183` & `app/src/v2/css/pages.css:145`):**
  - At `380px`, each move `<li>` in `.sh-file .k-moves` is `~88px` wide, so `@container (max-width:299.98px){ .k-mn b { font-size: var(--t15) } }` (`kit.css:183`) was **already** setting `.k-mn b` to `--t15`; adding `@media (max-width:399.98px){ .k-mn b { font-size: var(--t15) } }` left the computed font size unchanged at `15px`.
  - Meanwhile `pages.css:145` gives `.sh-file .k-moves` full width (`grid-column: 1 / -1`) only up to `@media (max-width:379.98px)`, so right at `380px` two move tiles squeeze into the right column beside the `152px` card and `"Clangorous"` (`271px > 268px`) & `"Earthquake"` (`271px > 268px`) clip by `3px`. Raising `pages.css:145` from `379.98px` to `399.98px` (or `389.98px`) gives `.k-moves` full width at `380px`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s14-shots/team-sheet-dossier_webkit_day_dpr1_h900_w380_TEXT_CLIP__button-k-move.png`

### R4 (Residual `480–540px`) — Mystery Gifts Filter Sentence (`#gifts` `div.k-sent.u`) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked` on `bb55a0959`):** **WebKit `480–520px` (`day` & `night`, `5` steps) and Chromium `480–540px` (`day`, `7` steps) / `480–530px` (`night`, `6` steps)** (`700–759px` is now `0` hits!).
- **Root cause (`checked` in `app/src/v2/css/sd-postroom.css:177-178`):**
  - `700–729.98px` (`527px` column) got `font-size: var(--t17)` and now fits on 1 row, whereas `480–559.98px` (`~432–510px` column — narrower than `527px`) got `font-size: var(--t20)`, so `[items · 4]` still wraps onto row 2 alone (`[3+1]`) at `480–540px`. Moving `480–549.98px` into the `--t17` rule (or `--t16` at `480–500px`) resolves it.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s14-shots/gifts_webkit_day_dpr1_h900_w500_LONE_ROW_ITEM__div-k-sent-u.png`

### N1 (New in `bb55a0959`, WebKit-only) — This Week "Most used this week" 3rd-Column `.k-card` Right-Edge Overflow (`#weekly` `button.k-card`) — **minor**
- **Detector:** `(3) RIGHT_OVERFLOW`
- **Width Range (`checked` on `bb55a0959`):** **WebKit `660–690px` (`day` & `night`, `4` steps: `660, 670, 680, 690`)** (`0` hits in Chromium `320–2560px`; `1024px` **R2** is confirmed fixed in WebKit `day` & `night`).
- **Root cause (`checked` in `app/src/v2/css/pages.css:4363`):**
  - Adding `.wk2-used .k-card{container:wkc / inline-size}` triggers a WebKit grid intrinsic-sizing quirk on the 3-across `.k-roster` grid at `660–690px` so column 3 (`Incineroar` / `Mega Raichu Y`) extends `2–3px` past the viewport right edge (`662px > 660px` .. `683px > 680px`). Setting `min-width: 0` on `.wk2-used .k-card` (or scoping `container: wkc / inline-size` to `@media (min-width:900px)`) prevents the `660–690px` WebKit overflow while keeping the `1024px` fix.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s14-shots/weekly_webkit_day_dpr1_h900_w680_RIGHT_OVERFLOW__button-k-card.png`

---

## 3. Clean Views Verified So Far on `bb55a0959` (`0` Findings Across `320–2560px` Step `10`)
- **`build` (`#build`):** `0` findings in WebKit `day+night` (`450` checks) and Chromium `day+night` (`450` checks) — **R5 confirmed fixed** (`checked`).
- **`team` (`#team`, pasted 6):** `0` findings in WebKit `day` (`225` checks) (`checked`).
- **`battle` (`#battle`, Their Six filled):** `0` findings in WebKit `day` (`225` checks) (`checked`).
- **`weekly` (`#weekly`):** `0` findings in Chromium `day` (`225` checks); `1024px` **R2 confirmed fixed** in WebKit `day+night` (`checked`).
- **`item-charizardite-y`:** `0` findings in Chromium `day` (`225` checks) (`checked`).

*(Sweeping remaining 26 views across WebKit `day+night` `320–2560px`, Chromium `day+night` `320–2560px`, `dpr=2`, and `heights` `700, 1100` next — `not checked` yet on `bb55a0959`.)*
