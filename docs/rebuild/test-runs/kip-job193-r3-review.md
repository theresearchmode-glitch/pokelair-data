# Kip Job 193 — Correctness Review of Real R3 Fix (`bb55a095..7720f8dfc`)

- **Date / time:** Sun Nov 29, 11:51 AM EST 2026 (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff bb55a095..7720f8dfc` (2 files: `app/src/v2/css/kit.css`, `app/src/v2/css/pages.css`; +4 / -1 lines).
- **Method:** Code + CSS cascade/container geometry inspection (`not checked in a browser — needs a browser check: HH/Maggi/Sky`).

## Verdict: **0 Correctness Bugs Found (`checked`)**

---

## Detailed Checks (`checked`)

### 1. Cascade & Effective Room at `380px` in Team Sheet (`kit.css:191-194`, `pages.css:4710`)
- No-op `@media (max-width:399.98px){.k-mn b{font-size:var(--t15)}}` cleanly removed from `kit.css:175`.
- `pages.css:4710`: `@media (min-width:380px) and (max-width:419.98px){.sh-file .k-moves{column-gap:var(--s1)}}` (`4px` gap instead of `8px`; specificity `(0,2,0)` beats `.k-moves` `(0,1,0)` at `kit.css:167`).
  - At `380px`: `.sh-r` = `380 - 32 - 152 - 12 = 184px` → each `.k-moves > li` = `(184 - 4) / 2 = 90px` (was `88px`, `+2px`).
  - At `390px`: `95px`; at `399px`: `99.5px`; at `400px`: `100px`; at `419px`: `109.5px`; at `420px` (back to `8px` gap): `108px`.
- `kit.css:194`: `@container (max-width:99.98px){.k-mn b{padding-left:var(--s1);padding-right:var(--s1)}.k-mn small{padding-left:var(--s1)}}` appears **after** `@container (max-width:189.98px)` (`kit.css:191`) with identical specificity, so `4px` horizontal padding wins whenever a tile is `< 100px`.
  - Combined text width at `380px`: `90 - 8 = 82px` (was `88 - 16 = 72px` → **`+10px` more horizontal room**, clearing Sky R3's `3px` clip with `~7px` to spare).

### 2. Alignment of All Parts Under `100px` (`kit.css:178, 188, 191, 194`)
- `.k-mt` (type tab, `kit.css:188` `@container (max-width:159.98px)`): `padding: 2px var(--s1)` → **`4px` left / `4px` right**.
- `.k-mn b` (move name, `kit.css:194` `@container (max-width:99.98px)`): `padding-left: var(--s1); padding-right: var(--s1)` → **`4px` left / `4px` right** (keeps `padding-top: 4px; padding-bottom: 0` from `:191`).
- `.k-mn small` (what it does, `kit.css:194`): `padding-left: var(--s1)` → **`4px` left**.
- `.k-mp` (usage %, `kit.css:191`): `padding: 0 var(--s1) 0 0` → **`4px` right**.
- `.k-move` `clip-path` (`kit.css:178`): `polygon(0 0, 100% 0, calc(100% - 4px) 100%, 0 100%)` — `4px` bottom-right slant is cleared by `4px` right padding on `.k-mn b` and `.k-mp`.
- **Result:** All four parts align cleanly on the same `4px` left and `4px` right edges; zero misalignment.

### 3. Every Page Using `.k-move` — Which Pages/Widths Hit `< 100px` (`checked`)

| Page (`file:line`) | Narrowest `.k-move` tile width across `320–2560px` | Hits `< 100px`? |
|---|---|---|
| **Team Sheet** (`team.js:76`, `pages.css:130, 143, 4710`) | `90px` at `380px` (`90–99.5px` across `380–399px`; `140px+` at `320–379px` full-width; `100px+` at `400px+`) | **Yes (`380–399px` only)** |
| **My Team** (`team-frame.js:37`) | `~132px` at `320px` (2-col full-width `.mtf-inf`) | **No** |
| **Usage** (`usage.js:57`, `pages.css:2229`) | `156px` at `360px` (1-col `>= 280px` at `320–359px`) | **No** |
| **Pokémon page** (`pokemon.js:77`, `pages.css:3778`) | `144px` at `360px` (1-col `>= 256px` at `320–359px`) | **No** |
| **Popular Sets** (`sets.js`, `pages.css:4233`) | `156px` at `360px` (1-col `>= 280px` at `320–359px`) | **No** |
| **Mystery Gift set sheet** (`postroom.js:131`, `sd-postroom.css:127`) | `140px` at `320px` (2-col inside `288px` inner sheet) | **No** |
| **This Week** (`thisweek.js:39`, `pages.css:4415`) | `>= 240px` (single-column `.k-movebox`) | **No** |

### 4. `@media` Boundary Check Against `.sh-file` Ranges (`pages.css:127, 143, 4710`)
- `pages.css:143`: `@media (max-width:379.98px)` (full-width `.sh-file .k-moves`)
- `pages.css:127`: `@media (max-width:699.98px)` (side-by-side `.sh-file`, `152px minmax(0, 1fr)`)
- `pages.css:4710`: `@media (min-width:380px) and (max-width:419.98px)` (`column-gap: 4px`)
- **Result:** Exact `379.98px / 380px` handoff — zero gap, zero overlap.
