# Kip Job 166 — CSS-Only Bug Review of Batch 8 (`origin/claude/design6...origin/alt/hh-batch8`, `d352a048`)

- **Date:** Sun Nov 29, 2026, 7:29 AM EST (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff origin/claude/design6...origin/alt/hh-batch8 -- app/src/v2/css/` (3 files: `kit.css`, `pages.css`, `sugs.css`; 4 CSS changes).
- **Cascade model checked (`app/build.mjs:59`, `app/parts-v2.json:4-39`):** Each CSS file is wrapped in its own `@layer <name> { ... }` in `parts-v2.json` order (`kit` → `pages` → `six` → `matchups` → `sugs` → ... → `team-frame` → ... → `natures`). Later `@layer` wins over earlier `@layer` regardless of specificity.
- **Scope:** Facts with `file:line` only; no code changed, no visual proposals.

---

## Summary of Findings

| # | Severity | Change (`file:line`) | Finding |
|---:|---|---|---|
| **1** | **REAL BUG** | `pages.css:2054` (`.gs-facts` at `1100–1319.98 px`) | **Leaks `grid-template-columns: repeat(3, minmax(0, 1fr))` onto `#usage`'s `.gs-facts.us-facts` (`usage.js:85`)**, because `.us .us-facts` (`pages.css:2118`) never sets `grid-template-columns`. On `#usage` at `1100–1319.98 px`, `pages.css:2120` overrides `b` back to `26px` and `pages.css:3931-3932` lays each `<p>` out as a horizontal `min-width: 4.4em` + `nowrap` table row inside the narrow `1100–1439` spotlight column (`pages.css:3936`), forcing 3 wide horizontal rows side-by-side into 3 columns. |
| **2** | **MINOR** | `pages.css:2054` (`.gs-facts` at `1100–1319.98 px`) | On `#sets` (`sets.js:67`, `.lo .gs-facts`), `pages.css:4129` overrides `display: grid` back to `display: flex` (same layer, later line, higher specificity `0,2,0` > `0,1,0`), so layout stays flex, but `2054`'s `align-items: end` is not reset by `pages.css:4126-4133`. |
| **3** | **MINOR / DEAD CSS** | `kit.css:191` vs `kit.css:188` (`.k-move` / `.k-mp`) | `kit.css:191` (`@container (max-width: 189.98px)`) comes after `kit.css:188` (`@container (max-width: 159.98px)`) in `@layer kit` with the same `.k-mp` selector, making line 188's `.k-mp { padding: 0 var(--s1) }` dead CSS. Also, on Team Sheet empty slots (`.sh-nomv`, `team.js:76`), `kit.css:191`'s `.k-mn { display: contents }` makes `pages.css:112` (`.sh-nomv .k-mn { padding-left: 12px }`) a no-op at `<= 189.98 px` (while `.k-mn b` gets `padding-left: var(--s2)` = `8 px`). |
| **4** | **NOTE (CLEAN)** | `sugs.css:392` vs `sugs.css:266` (`.us-groups`) | At `900–1099.98 px`, both `sugs.css:266` (`900–1279.98 px`) and `sugs.css:392` (`700–1099.98 px`) match in `@layer sugs` (later than `@layer pages`). Line `266` sets `.us-groups > .us-bars:first-child { grid-row: span 2 }` (beating `pages.css:2175`'s `grid-row: auto` on `.us-mvs`), while `pages.css:2175` keeps `.us-mvs` at `grid-column: 1 / -1` and `sugs.css:392` gives `Items` `grid-row: span 2`. Harmless in 2-column grid (Moves spans full width across rows 1–2; Items spans rows 3–4 in col 1; Abilities + Natures stack in col 2). |
| **5** | **CLEAN** | `pages.css:77`, `sugs.css:33`, `sugs.css:419` (`.tm-sug li` / `.sg2-spo li`) | **Zero disagreement across all widths.** All three rules moved together to `@media (min-width: 900px) { @container (min-width: 600px) }`. Zero leftover `560px` container queries exist anywhere in `app/src/v2/css/`. |

---

## Detailed Check per Change

### 1. `.k-move` (`app/src/v2/css/kit.css:191`, `@container (max-width: 189.98px)`)
- **Pages & views reached (7):**
  1. **Usage (`#usage`):** `app/src/v2/pages/usage.js:57` (with `pct`)
  2. **Pokémon pages (`#pokemon=...`):** `app/src/v2/pages/pokemon.js:77` (with `pct`)
  3. **Popular Sets (`#sets`):** `app/src/v2/pages/sets.js:73` (with `pct`)
  4. **Pokémon Info Sheet:** `app/src/v2/pages/monsheet.js:33` (no `pct`)
  5. **My Team chosen Pokémon detail (`#team`):** `app/src/v2/pages/team-frame.js:32` (no `pct`)
  6. **Team Sheet modal (`#team`):** `app/src/v2/pages/team.js:76` (no `pct`; includes `.sh-nomv` empty slot)
  7. **This Week tech moves (`#weekly`):** `app/src/v2/pages/thisweek.js:44` (no `pct`)
- **Later-layer cascade check (`app/parts-v2.json`):**
  - `pages.css:112` (`.sh-nomv .k-mn { padding-left: 12px }`): no effect at `<= 189.98 px` because `kit.css:191` sets `.k-mn { display: contents }`.
  - `pages.css:138` (`.sh-file .k-mn small { display: none }` under `max-width: 699.98px`): no conflict (`small` stays hidden; `sh-file` has no `.k-mp`).
  - `pages.css:4381` (`.wk2-tech .k-move { min-height: 44px }`): no conflict (`kit.css:191` does not touch `min-height`).
  - Same-layer `kit.css:188` (`.k-mp { padding: 0 var(--s1) }` at `<= 159.98 px`): shadowed by `kit.css:191` (`.k-mp { padding: 0 var(--s1) 0 0; ... }` at `<= 189.98 px`).

### 2. `.tm-sug li` and `.sg2-spo li` (`pages.css:77`, `sugs.css:33`, `sugs.css:419`)
- **Pages reached (1):** My Team (`#team`, `app/src/v2/pages/sugs.js:110`, `.tm-sgs` container).
- **Lockstep check across all 3 rules:**
  - `app/src/v2/css/pages.css:77` (`@layer pages`): `@media (min-width:900px){@container (min-width:600px){.tm-sug li{...}}}`
  - `app/src/v2/css/sugs.css:33` (`@layer sugs`): `@media (min-width:900px){@container (min-width:600px){.tm-sug li{...}}}`
  - `app/src/v2/css/sugs.css:419` (`@layer sugs`): `@media (min-width:900px){@container (min-width:600px){.sg2-spo li{...}}}`
- **Result:** No width exists where the three rules disagree. `team-frame.css:201-211` (`@layer team-frame`) is scoped to `@media (max-width: 699.98px)` and never overlaps `min-width: 900px`. (Note: comment on `pages.css:73` still mentions `560px+` above the new `600 not 560` comment on line 75.)

### 3. `.gs-facts` (`app/src/v2/css/pages.css:2054`, `@media (min-width: 1100px) and (max-width: 1319.98px)`)
- **Pages reached (3):**
  1. **Meta (`#meta`):** `app/src/v2/pages/meta.js:71` (`<div class="gs-facts">`) — no conflicting rules at `1100–1319.98 px`.
  2. **Popular Sets (`#sets`):** `app/src/v2/pages/sets.js:67` (`<div class="gs-facts">` inside `.lo`) — `pages.css:4129` (`.lo .gs-facts { display: flex }`) and `pages.css:4133` (`.lo .gs-facts b { font-size: var(--t17) }`) win over `2054`; only `align-items: end` from `2054` is not reset by `4126–4133`.
  3. **Usage (`#usage`):** `app/src/v2/pages/usage.js:85` (`<div class="gs-facts us-facts">`) — **CONFLICT / REAL BUG**:
     - `pages.css:2118` (`.us .us-facts { display: grid; gap: var(--s2); margin: 0 }`) does **not** set `grid-template-columns` or `align-items`, so `pages.css:2054`'s `grid-template-columns: repeat(3, minmax(0, 1fr))` applies at `1100–1319.98 px`.
     - Meanwhile `pages.css:2120` (`.us .us-facts b`) overrides `font-size` back to `var(--t26)`, `pages.css:2122` sets `.us .us-facts span { white-space: nowrap }`, and `pages.css:3931-3932` (`@media (min-width: 700px)`) sets `.us .us-facts p { display: grid; grid-template-columns: minmax(0, max-content) minmax(0, 1fr); column-gap: var(--s3) }` + `.us .us-facts b { order: -1; min-width: 4.4em }`.
     - Result: at `1100–1319.98 px`, `#usage`'s spotlight facts change from 1 column of 3 horizontal table rows into 3 narrow side-by-side columns with `26px` `4.4em`-wide numbers and `nowrap` labels.

### 4. `.us-groups` (`app/src/v2/css/sugs.css:392`, `@media (min-width: 700px) and (max-width: 1099.98px)`)
- **Pages reached (1):** Usage (`#usage`, `app/src/v2/pages/usage.js:70`).
- **Cascade check (`@layer sugs` > `@layer pages`):**
  - At `700–899.98 px`: `pages.css:2175` (2 cols, `.us-mvs` `grid-column: 1/-1`) + `sugs.css:392` (`Items` `grid-row: span 2`) — unchanged from before.
  - At `900–1099.98 px`: `pages.css:2175` (2 cols, `.us-mvs` `grid-column: 1/-1; grid-row: auto`) + `sugs.css:266` (`:first-child` `grid-row: span 2`, wins over `pages.css:2175`'s `grid-row: auto` by `@layer` order) + `sugs.css:392` (`Items` `grid-row: span 2`). Both `Moves` (full-width `1/-1`) and `Items` (col 1 `span 2`) fit cleanly with `Abilities` and `Natures` stacked in col 2 (no lone tile).
  - At `1100+ px`: `sugs.css:392` turns off; `pages.css:2170-2171` (3 cols) and `pages.css:3954-3970` (`1280+`) behave identically to before.
