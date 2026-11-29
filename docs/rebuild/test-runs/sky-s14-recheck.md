# Sky JOB S14 — Complete Re-Check Report on `origin/alt/hh-batch10` (`e57f6b7c5`)

What I'd need to know that I wasn't told: Nothing missing.
- Ordinary prose hyphens (`sound-based`, `same-type`, `in-game`, `last-visit`) remain excluded per HH's S13 rule (`checked`), while hyphenated Pokémon/form/regulation/rank tokens (`Kommo-o`, `Reg M-C`, `Champions-MC`, `top-8`) and all mid-letter breaks remain strictly enforced (`checked`).
- `Choice Specs` (`V2.IS_NOT_IN`, `app/src/v2/pages/infosheet.js:109`) is covered via Search open on `"choice"` plus `Leftovers`, `Focus Sash`, and `Charizardite Y` item sheets (`checked`).

---

## 1. Executive Summary (`origin/alt/hh-batch10` `e57f6b7c5`)

- **Total viewport checks executed on `e57f6b7c5` (`checked`):** **`30,122`** across all **33 views** (`15` Nav & Footer views + `4` Pokémon pages + `14` Sheets):
  1. **WebKit `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night` (run first):** `33 × 2 × 225 = 14,850` checks -> **`0` visual findings across all `33/33` views (`checked`)**.
  2. **Chromium `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night`:** `33 × 2 × 225 = 14,850` checks -> **`32/33` views at `0` findings**, and **1 single-step (`480px`) minor boundary sliver** on `#gifts` `div.k-sent.u` (`checked`).
  3. **Chromium `dpr=2`, `h=900`, `390, 760, 1440`, `day` & `night`:** `33 × 2 × 3 = 198` checks -> **`0` findings across all `33/33` views (`checked`)**.
  4. **Chromium extra heights `h=700` & `h=1100`, `dpr=1`, `360, 390, 700, 760, 820, 1024, 1280, 1440`, `day` & `night`:** `7 × 2 × 2 × 8 = 224` checks -> **`0` findings across all `28/28` sessions (`checked`)**.
  5. **Detector `--self-test` on `e57f6b7c5`:** `7/7` deliberate broken CSS/DOM injections caught (`exit 0`, `checked`).

---

## 2. R1–R5 & N1 Verdict Table (`origin/alt/hh-batch10` `e57f6b7c5`)

| ID | Component / View | Verdict on `e57f6b7c5` | Proof (`checked` across `320–2560px` step `10` in WebKit `day+night` & Chromium `day+night` + `dpr=2` + `heights`) |
| :--- | :--- | :--- | :--- |
| **R1** | Item Sheet Header Title (`item-charizardite-y` `div.is-tab.kd-item`) | **CONFIRMED FIXED (`0` findings)** | `900/900` checks (`WebKit` `day+night` + `Chromium` `day+night` `320–2560px`) + `dpr=2` clean; `<span class="is-nw">Charizardite\u00a0Y</span>` stays whole at `700px` in WebKit and at every width. |
| **R2** | This Week "Most used this week" `.k-card` at `1024px` (`#weekly`) | **CONFIRMED FIXED (`0` findings)** | `900/900` checks (`WebKit` `day+night` + `Chromium` `day+night` `320–2560px`) + `dpr=2` clean; `"Basculegion"` fits inside its slanted card at `1024px`. |
| **R3** | Team Sheet Dossier Move Tile (`team-sheet-dossier` `button.k-move`) | **CONFIRMED FIXED (`0` findings)** | `900/900` checks (`WebKit` `day+night` + `Chromium` `day+night` `320–2560px`) + `dpr=2` clean; `"Clangorous Soul"` and `"Earthquake"` fit inside `button.k-move` at `380–419px` in both browsers. |
| **R4** | Mystery Gifts Filter Sentence (`#gifts` `div.k-sent.u`) | **FIXED in WebKit (`0` hits) & at `490–2560px` Chromium; 1-step boundary sliver at `480px` Chromium** | WebKit `320–2560px` `day+night` (`450` checks) is `0` hits; Chromium `490–2560px` (`day+night`) is `0` hits; right at **`480px`** (`480–489px` boundary in Chromium `day` & `night`), `"Show"` reappears at `17px` (`sd-postroom.css:174`) and is ~4px too wide so `[items · 4]` wraps (`[3+1]`). |
| **R5** | Build Compact Winner 6th Mini-Sprite (`#build` `.pl-wsix img`) | **CONFIRMED FIXED (`0` findings)** | `900/900` checks (`WebKit` `day+night` + `Chromium` `day+night` `320–2560px`) + `dpr=2` clean. |
| **N1** | `.k-roster` 3rd-Column `img.k-art` at `660–690px` WebKit (`#weekly`, `#sets`) | **CONFIRMED CLEAN / NON-ISSUE** | Card plates keep their full `16px` right margin, `documentElement.scrollWidth === clientWidth` (`0` scrollbar), and `.wk2-used .k-card` container query is now scoped to `min-width: 900px` (`pages.css:4363`). |

---

## 3. Setup & Self-Test Verification on `e57f6b7c5` (`checked`)

- **Build command:** `node /tmp/s14-hs/rtb.mjs --repo-dir=/tmp/s14-hs --self-test` (`git checkout origin/main -- out/` -> `node build.mjs --v2 --preview-data --art=../src/v2/art/` -> `git restore --staged --worktree --source=HEAD -- out/`)
- **Exit code:** `0`
- **Build lines:**
  - `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
  - `v2: static first screen 99 KB`
  - `built dist/v2.html (4585 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)`
- **Self-test last line:** `=== SELF-TEST PASSED: 7/7 detectors verified able to fail ===`
- **Setup verified on all 33 views (`checked` over HTTP in both WebKit and Chromium, `0` failed setups):** `Instrument Sans` + `Unbounded` loaded in `document.fonts`, `spritesLoaded === spritesTotal` on every view (`home` `157/157`, `build` `49/49`, `team` `39/39`, `battle` `18/18`, `meta` `53/53`, `usage` `17/17`, `sets` `13/13`, `weekly` `50/50`, `news` `18/18`, `gifts` `4/4`, `track` `6/6`, `search` `4/4`, `search-choice-specs` `1/1`, `about` `2/2`, `method` `10/10`, `mon-garchomp` `39/39`, `mon-charizard-mega-y` `39/39`, `mon-kommo-o` `33/33`, `mon-basculegion-f` `25/25`, `move-calm-mind` `71/71`, `move-hyper-voice` `76/76`, `item-leftovers` `7/7`, `item-focus-sash` `7/7`, `item-charizardite-y` `2/2`, `ability-liquid-voice` `2/2`, `ability-intimidate` `30/30`, `nature-modest` `6/6`, `gift-set` `1/1`, `saved-teams` `18/18`, `share-card` `1/1`, `share-poster` `1/1`, `share-sheet` `1/1`, `team-sheet-dossier` `6/6`).

---

## 4. Only Remaining Item Across All `30,122` Checks on `e57f6b7c5`

### R4-sliver — Mystery Gifts Filter Sentence Right at `480px` in Chromium (`#gifts` `div.k-sent.u`) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM`
- **Width Range (`checked` on `e57f6b7c5`):** **`480px` only (`1` step out of `225`) in Chromium `day` & `night`** (`320–470px` and `490–2560px` in Chromium are `0` hits; all `225` widths `320–2560px` in WebKit `day` & `night` are `0` hits; `dpr=2` is `0` hits).
- **Proof (`input -> now -> should`):**
  - Open `#gifts` in Chromium at `480×900` -> At `360–479.98px`, `sd-postroom.css:174` hides `"Show"` so the 3 chips fit on 1 row; right at `480px` (`480–489px`), `"Show"` reappears at `17px` (`sd-postroom.css:178`) and is ~4px wider in Chromium's font rasterizer than the `448px` container, wrapping `[items · 4]` onto row 2 (`[3+1]`); by `490px` all 4 items fit on 1 row -> Extending `sd-postroom.css:174` from `max-width: 479.98px` to `max-width: 489.98px` closes the `480px` sliver.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s14-shots/gifts_chromium_day_dpr1_h900_w480_LONE_ROW_ITEM__div-k-sent-u.png`

---

## 5. Clean Views Across Every Browser, Width (`320–2560px`), Theme, DPR, and Height (`32` of `33` Views `100%` Clean on `e57f6b7c5`, `checked`)
- **Nav & Footer (`14/15` at `0` findings):** `home`, `build`, `team` (pasted 6), `battle` (Their Six filled), `meta`, `usage`, `sets`, `weekly`, `news`, `track`, `search`, `search-choice-specs`, `about`, `method`.
- **Pokémon pages (`4/4` at `0` findings):** `mon-garchomp`, `mon-charizard-mega-y`, `mon-kommo-o`, `mon-basculegion-f`.
- **Sheets (`14/14` at `0` findings):** `move-calm-mind`, `move-hyper-voice`, `item-leftovers`, `item-focus-sash`, `item-charizardite-y`, `ability-liquid-voice`, `ability-intimidate`, `nature-modest`, `gift-set`, `saved-teams` (3 saved teams), `share-card`, `share-poster`, `share-sheet`, `team-sheet-dossier`.

*(Note: Historical screenshots from Partial Push #1 on earlier tip `bb55a0959` remain in `docs/rebuild/test-runs/sky-s14-shots/` for audit traceability.)*

## 6. What I'm Unsure About / Not Checked
- **Public-only `/install` (`Get the App`) route (`not checked` in `/dist/v2.html`):** Unregistered when `window.__NP_PUBLIC` is falsy (`app/src/v2/pages/install.js:36`); requires `--public` build to render.
- **Internal rasterized `<canvas>` text inside Share Card / Poster / Sheet (`not checked` by DOM Range detectors):** Verified rendered `blob:` image loads (`naturalWidth > 0`, `0` runtime/network errors) and verified all surrounding sheet DOM across `320–2560px` in WebKit & Chromium.
