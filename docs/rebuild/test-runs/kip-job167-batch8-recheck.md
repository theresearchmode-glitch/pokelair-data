# Kip Job 167 — Re-Check of `560a2a15` (`.ra-spot .gs-facts:not(.us-facts)`) & Remaining Job 166 Findings

- **Date:** Sun Nov 29, 2026, 7:36 AM EST (`TZ=America/New_York date`)
- **Commit checked:** `origin/alt/hh-batch8` (`560a2a155`)
- **Scope:** Facts with `file:line` only; no code changed, no visual proposals.

---

## 1. Every Element `.ra-spot .gs-facts:not(.us-facts)` (`pages.css:2055`) Can Match

Checked `git grep -n "gs-facts" origin/alt/hh-batch8 -- app/src/v2/pages/` (3 total `.gs-facts` elements in the codebase):

| # | Page / Element | Ancestor `.ra-spot` (`file:line`) | Matches `pages.css:2055`? | Cascade & Specificity Impact at `1100–1319.98 px` |
|---:|---|---|---|---|
| **1** | **Meta (`#meta`)** — `meta.js:71` (`<div class="gs-facts">`) | `meta.js:68`: `<div class="gs-spot ra-spot">` | **YES (intended)** | Clean; switches Meta spotlight facts to 3 equal grid columns (`repeat(3, minmax(0, 1fr))`), `b` at `var(--t17)`. |
| **2** | **Popular Sets (`#sets`)** — `sets.js:67` (`<div class="gs-facts">`) | **YES** — `sets.js:78`: `<div class="gs-spot ra-spot lo-hero">` wraps `${id}` (`sets.js:65-67`) | **YES (unintended; real specificity override)** | **Specificity `(0,3,0)` (`pages.css:2055`) now BEATS `.lo .gs-facts` `(0,2,0)` (`pages.css:4129`)** in the same `@layer pages`. Before `560a2a15`, `.gs-facts` (`0,1,0`) lost to `.lo .gs-facts` (`0,2,0`), so Popular Sets stayed `display: flex`. After `560a2a15`, `pages.css:2055` overrides `pages.css:4129`'s `display: flex` with `display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--s3); align-items: end` on `#sets` at `1100–1319.98 px` (same 3 equal columns and `var(--t17)` numbers, but `align-items: end` overrides default `stretch` and `display: grid` replaces `display: flex`). |
| **3** | **Usage (`#usage`)** — `usage.js:85` (`<div class="gs-facts us-facts">`) | `usage.js:83`: `<div class="gs-spot ra-spot us-spot k-hero">` | **NO (excluded)** | Excluded by `:not(.us-facts)`; Usage spotlight facts remain unaffected. |

*(All 3 `.ra-spot` wrappers have distinct classes: Meta `gs-spot ra-spot` at `meta.js:68`, Sets `gs-spot ra-spot lo-hero` at `sets.js:78`, Usage `gs-spot ra-spot us-spot k-hero` at `usage.js:83`.)*

---

## 2. Remaining Findings From Job 166 (After `kit.css:188`)

| # | `file:line` | Finding | Real? |
|---:|---|---|---|
| **1** | `kit.css:188` vs `kit.css:191` | `kit.css:188` (`@container (max-width: 159.98px)`) sets `.k-mp { padding: 0 var(--s1) }`, which is completely shadowed by `kit.css:191` (`@container (max-width: 189.98px)`) setting `.k-mp { padding: 0 var(--s1) 0 0; ... }` 3 lines later in `@layer kit`. | **Real dead CSS (harmless).** |
| **2** | `pages.css:112` vs `kit.css:191` | On Team Sheet empty move slots (`team.js:76`, `.sh-nomv`), `kit.css:191` sets `.k-mn { display: contents }` at `<= 189.98 px`, so `pages.css:112` (`.sh-nomv .k-mn { padding-left: 12px }`) has no box to pad; `.k-mn b` falls back to `kit.css:191`'s `padding-left: var(--s2)` (`8 px`). | **Real minor effect (4 px padding difference on empty Team Sheet slots `<= 189.98 px`, not a layout break).** |
| **3** | `sugs.css:392` vs `sugs.css:266` | At `900–1099.98 px`, both rules match `.us-groups` in `@layer sugs` (later than `@layer pages`): `266` gives `:first-child` (`Moves`) `grid-row: span 2` (beating `pages.css:2175`'s `grid-row: auto`), while `pages.css:2175` keeps `Moves` at `grid-column: 1 / -1` and `392` gives `Items` `grid-row: span 2`. | **Not a bug (harmless):** `Moves` spans full width across rows 1–2, `Items` spans rows 3–4 in col 1, `Abilities` + `Natures` stack in col 2 (no lone tile). |
| **4** | `pages.css:73` | Older comment still says `560px+` right above the new `600 not 560` comment (`pages.css:75`). All 3 actual rules (`pages.css:77`, `sugs.css:33`, `sugs.css:419`) agree at `600px`. | **Cosmetic comment only (not a bug).** |
