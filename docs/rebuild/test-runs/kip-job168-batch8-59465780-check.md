# Kip Job 168 — Verification of `59465780` (`.gs-sinfo .gs-facts:not(.us-facts)`) & Full `kit.css:188` Detail

- **Date:** Sun Nov 29, 2026, 7:39 AM EST (`TZ=America/New_York date`)
- **Commit checked:** `origin/alt/hh-batch8` (`594657800`)
- **Scope:** Facts with `file:line` only; no code changed, no visual proposals.

---

## 1. Confirmation: `59465780` (`pages.css:2055`) Reaches ONLY `meta.js:71`

Checked `git grep -n "gs-sinfo" origin/alt/hh-batch8 -- app/src/v2/`:

- Only **2** `.gs-sinfo` elements exist in all of `app/src/v2/pages/`:
  1. **`app/src/v2/pages/meta.js:69`** (`<div class="gs-sinfo">`) wrapping `meta.js:71` (`<div class="gs-facts">`) → **MATCHES** `.gs-sinfo .gs-facts:not(.us-facts)` (**intended**).
  2. **`app/src/v2/pages/usage.js:84`** (`<div class="gs-sinfo k-hero-side">`) wrapping `usage.js:85` (`<div class="gs-facts us-facts">`) → **EXCLUDED** by `:not(.us-facts)`.
- **`app/src/v2/pages/sets.js:67`** (`<div class="gs-facts">`) sits inside `<div class="lo-id">` (`sets.js:65`) / `<div class="gs-spot ra-spot lo-hero">` (`sets.js:78`) with **no `.gs-sinfo` ancestor** → **EXCLUDED** cleanly.
- **Verdict:** **CLEAN** — `pages.css:2055` reaches **only** Meta's spotlight facts (`meta.js:71`).

---

## 2. Full `kit.css:188` Finding From Job 166

- **Locations:**
  - `app/src/v2/css/kit.css:188`: `@container (max-width:159.98px){.k-mt{gap:var(--s1);padding:2px var(--s1)}.k-tyi{width:12px;height:12px}.k-mp{padding:0 var(--s1)}}`
  - `app/src/v2/css/kit.css:191`: `@container (max-width:189.98px){.k-mt{grid-column:1/-1}.k-mn{display:contents}.k-mn b{grid-column:1/-1;grid-row:2;padding:var(--s1) var(--s2) 0}.k-mn small{grid-column:1;grid-row:3;padding-left:var(--s2)}.k-mp{grid-row:3;grid-column:2;align-self:end;padding:0 var(--s1) 0 0;background:none;color:var(--k-ink)}}`
- **What goes wrong:** Every container width `<= 159.98 px` also matches `<= 189.98 px`. Both rules live in the same `@layer kit` with identical `.k-mp` selector specificity `(0,1,0)`, and line 191 comes **after** line 188. Therefore line 191's `.k-mp { padding: 0 var(--s1) 0 0; ... }` unconditionally overrides line 188's `.k-mp { padding: 0 var(--s1) }`. (Line 188's `.k-mt` and `.k-tyi` declarations are unaffected and still apply below `160 px`.)
- **Real or not:** **Real dead CSS, NOT a visual bug (harmless).** Line 191's `padding: 0 var(--s1) 0 0` is the active value on row 3 (`4 px` right padding, `0` left padding beside `<small>`), so line 188's `.k-mp{padding:0 var(--s1)}` has no effect.
