# Kip Job 162 — Code-Reading Layout Audit for Sky's Odd-Width Findings

- **Date:** Sun Nov 29, 2026, 7:00 AM EST (`TZ=America/New_York date`)
- **Commit read:** `origin/alt/hh-batch7` (`f5aafcd58`)
- **Scope:** Code-reading facts only (markup `file:line`, CSS `file:line`, active width/container rules, and why each width falls between them). No code changes, no visual proposals.

---

## (a) Usage Page: `FIGHTING` Type Label Overlaps `"100%"` at `360` and `1180` Wide

### Markup
- `app/src/v2/pages/usage.js:57` — `V2.usBars` renders Moves as `<div class="us-bars us-mvs ..."><ul class="k-moves"><li class="us-bar ...">${V2.kMove(nm, {pct: V2.usPct(v)})}</li></ul></div>`.
- `app/src/v2/kit.js:71-73` — `V2.kMove` outputs:
  `<button type="button" class="k-move"><span class="k-mt">${V2.kTy(f.type)}<span>FIGHTING</span></span><span class="k-mn">...</span><b class="k-mp u">100%</b></button>`.

### CSS Rules That Apply
- `app/src/v2/css/kit.css:167-168` — `.k-moves { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s2); }` (`8 px` gap); `.k-moves > li { container-type: inline-size; min-width: 0; }`.
- `app/src/v2/css/kit.css:177-180, 187` — `@container (max-width: 299.98px)`:
  - `.k-move { grid-template-columns: minmax(0, 1fr) auto; ... }`
  - `.k-mt { grid-column: 1 / -1; grid-row: 1; flex-direction: row; justify-content: flex-start; gap: 6px; padding: 2px var(--s2); }` (spans **both** columns on row 1)
  - `.k-mp { grid-row: 1; grid-column: 2; z-index: 1; background: var(--mc); padding: 0 var(--s2); font-size: var(--t15); }` (drawn **over** column 2 of the same row 1)
  - Because `.k-mt` spans `1 / -1` while `.k-mp` sits on top of row 1 column 2 with `z-index: 1`, `.k-mt`'s icon + `FIGHTING` collides with `.k-mp`'s `100%` whenever the `<li>` container is narrower than their combined width.
- `app/src/v2/css/kit.css:188` — `@container (max-width: 159.98px)` shrinks `.k-tyi` (`16 px -> 12 px`) and padding (`var(--s2) -> var(--s1)`), without changing `.k-mt`'s `grid-column: 1 / -1` or font sizes.
- `app/src/v2/css/pages.css:3936` — `.us-mvs .k-moves { padding-left: var(--s1); }` (`4 px`).

### Nearby Width Rules & Why `360` and `1180` Fall Between Them
- **At `360 px`:**
  - `app/src/v2/css/pages.css:2202` switches `.us-mvs .k-moves` to 1 column (`grid-template-columns: minmax(0, 1fr)`) only at **`@media (max-width: 359.98px)`**.
  - `360 px` misses `359.98 px` by `0.02 px` and stays in 2 columns (`kit.css:167`). With `--gut: 16px` (`tokens.css:245`, `max-width: 699.98px`) and `.k-plan { padding: 0 0 var(--s8) }` (`kit.css:134`), each `<li>` container is `(360 - 32 - 4 - 8) / 2 = 158.0 px` wide (inside `@container (max-width: 299.98px)` and `159.98px`).
- **At `1180 px`:**
  - `700–1099.98 px` (`pages.css:2167-2170`): `.us .us-groups > .us-mvs` spans full width (`grid-column: 1 / -1`).
  - `1280–1439.98 px` (`pages.css:3957-3965`) and `1440+ px` (`pages.css:3943-3951`): `.us .us-how .us-groups > .us-mvs` spans full width of the right pane (`grid-column: 1 / -1`).
  - **Only in `1100–1279.98 px`** (`pages.css:2165-2166`, `@media (min-width: 1100px)`): `.us .us-groups` is 3 columns `minmax(0, 3fr) minmax(0, 2fr) minmax(0, 2fr)` with `column-gap: var(--s8)` (`32 px × 2 = 64 px`), putting `.us-mvs` in the `3fr / 7fr` column.
  - At **`1180 px`**, `tokens.css:244` (`@media (max-width: 1179.98px) { :root { --gut: 48px } }`) turns **off**, so `--gut` jumps from `48 px` to **`96 px`** (`tokens.css:107`), while `.k-plan` has `padding-left: 72px` (`kit.css:26`).
  - `.us-groups` width = `1180 - 192 - 72 = 916 px` → `.us-mvs` (`3fr/7fr` of `916 - 64`) = `365.1 px` → each `.k-moves > li` = `(365.1 - 4 - 8) / 2 = 176.6 px` (inside `@container (max-width: 299.98px)` but **above** `@container (max-width: 159.98px)`, so `.k-tyi` stays `16 px` and padding stays `8 px`).

---

## (b) Usage Natures: Lone Tile at `1024` Wide

### Markup
- `app/src/v2/pages/usage.js:61-62, 70` — `.us-groups` holds 4 direct `.us-bars` children in order: (1) `Moves` (`.us-bars.us-mvs`), (2) `Items` (`.us-bars`), (3) `Abilities` (`.us-bars.us-half`), (4) `Natures` (`.us-bars.us-half`).

### CSS Rules That Apply at `1024 px` (Layer Order: `pages.css` before `sugs.css`, `app/parts-v2.json:22-37`)
- `app/src/v2/css/pages.css:2167-2170` (`@media (min-width: 700px) and (max-width: 1099.98px)`):
  - `.us .us-groups { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }` (**2 columns**)
  - `.us .us-groups > .us-mvs { grid-column: 1 / -1; grid-row: auto; }` (`Moves` spans full row 1)
- `app/src/v2/css/sugs.css:266` (`@media (min-width: 900px) and (max-width: 1279.98px)`):
  - `.us-groups { grid-auto-flow: row dense; } .us-groups > .us-bars:first-child { grid-row: span 2; }` (comment notes this was written for the 3-column layout).

### Nearby Width Rules & Why `1024 px` Falls Between Them
- **`700–899.98 px` (`app/src/v2/css/sugs.css:391`):** `.us-groups > .us-bars:not(.us-half):not(.us-mvs) { grid-row: span 2 }` makes `Items` span 2 rows in col 1 while `Abilities` and `Natures` stack in col 2 (no lone tile). This rule turns **off** at `900 px`.
- **`1100+ px` (`app/src/v2/css/pages.css:2165-2166`):** switches `.us .us-groups` to 3 columns (`3fr 2fr 2fr`), sets `:nth-child(2):nth-last-child(3)` (`Items`) to `grid-row: span 2`, and places `:nth-child(4):last-child` (`Natures`) in `grid-column: 3`. This rule does **not** turn on until `1100 px`.
- **Gap `900–1099.98 px` (includes `1024 px`):** `.us-groups` is still 2 columns (`pages.css:2170`), `Moves` spans `1 / -1`, and neither `sugs.css:391` nor `pages.css:2166` gives `Items` `grid-row: span 2`. Result: Row 1 = `Moves` (full width), Row 2 = `Items` | `Abilities`, Row 3 = **`Natures` alone in column 1** (column 2 empty).

---

## (c) Team Page: `"Garchomp"` Breaks Mid-Word at `1366` Wide

### Markup
- `app/src/v2/pages/sugs.js:103-104, 110` — Inside Step 1 (Suggestions, `.tm-sgs` → `<ul class="tm-sug"><li>`), each swap renders `<div class="tm-chg">` containing two `<span class="tm-sw"><img ...><span>${V2.nameHtml(...)}</span></span>` sides separated by `<span class="tm-ar">→</span>`.

### CSS Rules That Apply at `1366 px`
- `app/src/v2/css/team-frame.css:371` (`@media (min-width: 1100px)`): `.pty2-work.tm-work { padding-inline: max(var(--gut), calc((100% - 1240px) / 2)); }`
  - At `1366 px`, `--gut` is `96 px` (`tokens.css:107`) vs `calc((1366 - 1240)/2) = 63 px`, so horizontal padding is `96 px` per side (`1366 - 192 = 1174 px`).
  - Minus `.k-plan` left padding `72 px` (`kit.css:26`) → `1102 px`.
- `app/src/v2/css/team-frame.css:322` (`@media (min-width: 1100px)`): `.pty2-work .k-plan { grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); column-gap: var(--s12); }` (`48 px` gap) → `.tm-sgs` container width = `(1102 - 48) × 1.1 / 2.0 = 579.7 px`.
- `app/src/v2/css/pages.css:74-75` & `app/src/v2/css/sugs.css:33` — `.tm-sgs { container-type: inline-size; }`, and **`@media (min-width: 900px) { @container (min-width: 560px) { .tm-sug li { display: grid; grid-template-columns: minmax(120px, auto) minmax(min-content, 1fr) auto; grid-template-areas: "k sw ap" "mv sw ap" "ln ln ln" "wy wy wy"; column-gap: var(--s8); } } }`**.
- `app/src/v2/css/pages.css:64-68`:
  - `.tm-chg { display: grid; grid-template-columns: minmax(min-content, 1fr) auto minmax(min-content, 1fr); gap: var(--s2); }`
  - `.tm-sw { display: flex; align-items: center; gap: var(--s2); min-width: 0; font: 600 var(--t15)/1.2 var(--b); }` with `.tm-sw img { width: 44px; height: 44px; flex: none; }`
  - **`.tm-sw > span { min-width: 0; overflow-wrap: break-word; }`** (`pages.css:68`) — allows single-word names to break mid-word, so `min-content` no longer protects whole words when column 2 (`sw`) is squeezed.

### Nearby Width Rules & Why `1366 px` Falls Between Them
- **At `1280 px`:** `.tm-sgs` is `(1280 - 192 - 72 - 48) × 1.1 / 2.0 = 532.4 px` (`< 560 px`), so `@container (min-width: 560px)` does **not** activate; `.tm-sug li` stays stacked (`flex-direction: column`, `pages.css:59`) and `.tm-chg` gets the full `532 px`.
- **At `1440 px`:** `calc((1440 - 1240)/2) = 100 px` → `.k-plan` inner width `1240 - 72 = 1168 px` → `.tm-sgs` is `(1168 - 48) × 1.1 / 2.0 = 616.0 px`, giving `.tm-sw > span` ~`98 px`.
- **Gap `~1330–1410 px` (includes `1366 px`):** `.tm-sgs` (`579.7 px`) crosses `@container (min-width: 560px)` by `19.7 px`, switching `.tm-sug li` into the 3-column grid (`minmax(120px, auto)` + `2 × 32 px` gaps + `Apply` button ≈ `279 px`), leaving only ~`300 px` for `.tm-chg` → ~`132 px` per `.tm-sw` → ~`80 px` after the `44 px` sprite + `8 px` gap, where `overflow-wrap: break-word` (`pages.css:68`) splits `"Garchomp"` mid-word.
