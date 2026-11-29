# Kip Job 173 — Add to Home Screen (Technical Half)

- **Date / time:** Sun Nov 29, 8:40 AM EST (`TZ=America/New_York date`)
- **Branch:** `alt/gemini-job173` off `origin/alt/hh-batch8` (`b426cfa53`)
- **No visual restyling:** Code + manifest + head tags + fail-first test + plain-words instructions draft only.

---

## 1. Files Changed / Added

| File | Change |
|---|---|
| `app/build.mjs` (`:392-393`, `:476-495`) | Injects `<link rel="manifest" href="/site.webmanifest">`, `apple-mobile-web-app-capable="yes"`, `apple-mobile-web-app-title="NastyPlot"`, and `apple-mobile-web-app-status-bar-style="default"` into every public HTML page (`v2.html`, `index.html`, tool pages, `pokemon/*.html`, `pokemon.html`, `404.html`, `pokemon/404.html`). Copies `icon-512-maskable.png` as-is from `docs/brand/nastyplot-brand-assets/3-website-icons/`. Writes `dist/site.webmanifest`. |
| `public-site.mjs` (`:27`) | Adds `webmanifest` to the `ALLOW` regex so `public-site.mjs` copies `site.webmanifest` into `site/`. |
| `experiments/home-screen-test.mjs` (new) | Checks `site.webmanifest` JSON + required fields, PNG IHDR dimensions of every declared icon (`192x192`, `512x512`, `512x512` maskable), every public HTML page's manifest + Apple/theme-color/`viewport-fit=cover` tags, `_headers` CSP `manifest-src 'self'`, and `public-site.mjs` `ALLOW`. Includes `--self-test` proving all 5 mutation categories fail. |
| `.github/workflows/test.yml` (`:5`, `:593-594`) | Wires `experiments/home-screen-test.mjs` into `paths:` and the `data-checks` (`today's data`) job right after `sitemap-seo-test.mjs`. |
| `docs/rebuild/home-screen-steps-draft.md` (new) | Plain-words instructions draft for iPhone/iPad (Safari, Chrome), Android (Chrome, Samsung Internet), Windows/Mac (Chrome, Edge), and Mac (Safari Add to Dock), with official vendor URLs and date read (`Sun Nov 29, 2026`); Samsung Internet's exact `Add page to` wording marked `not checked on an official Samsung help page`. |

---

## 2. Token Choices & Brand-Kit Icon Verification

- **Manifest colours (`site.webmanifest`):**
  - `background_color`: `"#FBFAF7"` — day `--bg` (`app/src/v2/css/tokens.css:7`).
  - `theme_color`: `"#FBFAF7"` — day `--bg` (`app/src/v2/css/tokens.css:7`), matching `<meta name="theme-color" content="#FBFAF7" media="(prefers-color-scheme: light)">` (`app/src/v2/head.html:12`).
- **Light / dark `theme-color` metas (already in `app/src/v2/head.html:12`, checked):**
  - Light: `#FBFAF7` (`tokens.css:7` day `--bg`).
  - Dark: `#12121B` (`tokens.css:198` night `--bg`).
- **`apple-mobile-web-app-status-bar-style`: `"default"`:** Chosen because `.np-head` (`app/src/v2/css/shell.css:2-3,43`) uses frosted `--bg` (`#FBFAF7` light / `#12121B` dark) and does **not** add `env(safe-area-inset-top)` padding; `"default"` keeps the iOS status bar above the header instead of overlapping it (unlike `"black-translucent"`).
- **Brand-kit PNG headers (`checked` via Node IHDR read on `docs/brand/nastyplot-brand-assets/3-website-icons/`):**
  - `apple-touch-icon.png`: `180x180` (`8,769 B`)
  - `icon-192.png`: `192x192` (`9,422 B`)
  - `icon-512.png`: `512x512` (`26,966 B`)
  - `icon-512-maskable.png`: `512x512` (`19,957 B`) — copied as-is, never edited.
- **CSP (`app/build.mjs:287`, checked):** Already includes `"manifest-src 'self'"`.

---

## 3. Standalone Safe-Area Audit (Report Only — No Restyling)

- **`viewport-fit=cover`:** Present in `app/src/v2/head.html:2` (`<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">`).
- **Bottom bar (`.np-bar`):** **Respected.** `app/src/v2/css/shell.css:44` sets `padding:0 0 env(safe-area-inset-bottom,0px)`. Floating bottom UI also respects it: `.np-toast` (`app/src/v2/css/components.css:115`) and `.np-dock` (`app/src/v2/css/components.css:128`). *(Footer `.np-foot` at `shell.css:54` uses fixed `padding-bottom:calc(var(--s16) + 24px)` without `env(safe-area-inset-bottom)`.)*
- **Top bar (`.np-head`):** **Not applied.** `app/src/v2/css/shell.css:2,43` (`height:76px` / `60px`, `padding:0 var(--gut)`) has no `env(safe-area-inset-top)`. Only `.np-locked .np-toast` (`app/src/v2/css/components.css:165`) uses `env(safe-area-inset-top,0px)`. With `apple-mobile-web-app-status-bar-style="default"`, iOS standalone mode keeps the status bar above the viewport so `.np-head` is not covered; left/right landscape safe-area insets (`env(safe-area-inset-left/right)`) are not used.

---

## 4. Verification Results

- `node --check app/build.mjs && node --check public-site.mjs && node --check experiments/home-screen-test.mjs` → `node --check: OK` (`exit=0`)
- `node experiments/syntax-check.mjs` → `syntax-check: all 480 scripts parse` (`exit=0`)
- `node experiments/home-screen-test.mjs --self-test` → (`exit=0`):
  - `PASS  self-test baseline passes with real brand-kit PNGs (9 checks)`
  - `PASS  self-test catches unparseable site.webmanifest`
  - `PASS  self-test catches PNG header dimension mismatch`
  - `PASS  self-test catches missing icon-512-maskable.png`
  - `PASS  self-test catches HTML page missing manifest link`
  - `PASS  self-test catches CSP missing manifest-src`
  - `home-screen-test (--self-test): all passed`
- **Full `--public` build & `node experiments/home-screen-test.mjs`:** **Not checked** on this machine (`app/build.mjs --public` calls `app/static-pages.mjs` which launches Chromium; standing rule: needs a browser check: HH/Maggi/Sky).
