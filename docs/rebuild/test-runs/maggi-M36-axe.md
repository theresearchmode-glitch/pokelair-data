# M36 — Automated `axe-core` Accessibility Sweep (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`)

- **Date (EST):** Sat Nov 28 10:08:57 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m36-axe` (branched from `origin/alt/hh-batch6` `c6a1cb6b`)
- **Tooling:** `axe-core` installed in `/tmp/m36-axe-scratch` (never touched repo `package.json`), injected via Playwright into `app/dist/v2.html` (`origin/main` `out/`) across **26 routes × 2 widths (`390`, `1440`) × 2 themes (`light`, `dark`) = 104 full `axe.run()` sweeps**.
- **Files changed:**
  - `app/src/v2/pages/box.js` (pure HTML semantic fix for `definition-list`; zero CSS/visual change)
  - `experiments/box-dl-a11y-test.mjs` (fail-first unit test)
  - `docs/rebuild/test-runs/maggi-M36-axe.md`

## Complete Violation Table (104 Runs, All 26 Routes)

24 of 26 routes had **0 `axe-core` violations** across all 4 views (`390`/`1440` × `light`/`dark`). Only **3 violation groups** appeared across the entire site:

| Rule | Impact | Page | Selector | Count (Views) | Real or False Positive? | Action |
|------|--------|------|----------|---------------|-------------------------|--------|
| `definition-list` | `serious` | `#box` | `dl.mb-nums` (`div.few > small`) | `4` (`390/l`, `390/d`, `1440/l`, `1440/d`) | **Real (HTML5 semantics):** `<dl> > <div>` contained a direct `<small>` sibling after `</dd>` instead of only `<dt>`/`<dd>`. | **Fixed in `app/src/v2/pages/box.js:69`** (moved `<small>` inside `<dd>`; `.mb-nums small` CSS descendant selector keeps identical rendering). Re-verified `0` violations across all 4 views. |
| `color-contrast` | `serious` | `#home` | `.f3-stamp` (`<p class="u f3-stamp" aria-hidden="true">Reg M-D · Dec 2</p>`) | `2` (`390/l`, `390/d`) | **Real (colour):** `#E8364F` (`--f3-nasty`) on `#14131C` (`--f3-panel`) = **`4.45:1`** at phone size (`< 18.66px` bold). Even though `aria-hidden="true"`, sighted mobile users see it (passes at `1440px` where it is `20px` bold = large text). | **Listed for HH** (colour only; no CSS changes). |
| `color-contrast` | `serious` | `#box` | `strong` (`<strong class="u">Top tier</strong>`) | `1` (`1440/l`) | **Real (colour):** `#0078BF` (`--plot`) on `#F4F0EA` (`--wash`) = **`4.16:1`** at normal text size (`--plot-text` `#0068AD` is the text-safe blue). | **Listed for HH** (colour only; no CSS changes). |

## Fail-First Verification & Local Checks (`[skip ci]`)

- **Before fix (`c6a1cb6b`):**
  - `node experiments/box-dl-a11y-test.mjs` → exit code `1`, last line: `FAIL: <small> is a direct child of <dl> > <div> instead of inside <dd>`
  - Full 104-run `axe-core` sweep → `3` violation groups (`definition-list` on `#box` in all 4 views, plus the 2 colour items above).
- **After fix:**
  - `node --check app/src/v2/pages/box.js` → exit code `0` (clean)
  - `node experiments/box-dl-a11y-test.mjs` → exit code `0`, last line: `PASS: <dl class="mb-nums"> keeps <small> inside <dd> (valid HTML5 definition-list)`
  - `node app/test/v2-guard.mjs` → exit code `0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
  - Live `axe-core` re-run on `#box` (`390`/`1440` × `light`/`dark`) → exit code `0`, last line: `AXE_BOX_DL_CLEAN: 0 definition-list violations across all 4 views`
  - `git diff package.json` → exit code `0` (empty; `axe-core` was installed only in `/tmp/m36-axe-scratch` and deleted afterward).
