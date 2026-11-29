# Sky S6 Report — Dead-Link and Asset Check of the Public Site

What I'd need to know that I wasn't told: Nothing missing.

- **Job:** S6 (`origin/alt/sky-jobs:docs/sky/queue.md` — report + code-only fixes, zero visual changes)
- **Branch:** `alt/sky-link-asset-check` (from `origin/claude/design6` at `8bb163d78`)
- **Files modified / added:**
  - `app/src/app/15-visual-helpers.js` (`"Meowstic-F-Mega": 10326` -> `10314` in `SPRITE_ID`)
  - `public-site.mjs` (filter copied numeric sprite files to active `SPRITE_ID`s + `491.webp` Darkrai loading art; count each copied destination file once instead of double-copying/double-counting `art/items/*.webp`)
  - `experiments/public-link-asset-test.mjs` (regression & crawl test: static BFS from `/`, CSS/font `url(...)`, `_redirects`, `sitemap.xml`, `SPRITE_ID` files, duplicate-asset check, file-count check, and live Playwright crawl)
  - `docs/rebuild/test-runs/sky-s6-link-asset-check.md` (this report)

---

## 1. Crawl Results on Built Public Site (`node public-site.mjs site`)

### A. 404s / Broken Links / Broken Asset References: **0** (`checked`)
1. **Static BFS crawl from `/` (`site/index.html`) + unreached HTML & CSS/font scan (`checked` via `scratch/s6-full-crawl.mjs` and `experiments/public-link-asset-test.mjs`):**
   - **Pages crawled via `<a href>` from `/`:** `370` of `374` HTML files (`index.html`, `pokemon.html`, `22` tool pages, and all `346` `/pokemon/<slug>.html` pages). The remaining `4` HTML files (`404.html`, `pokemon/404.html`, `v2.html` fallback shell, and `compare.html`, whose link on `/` is rendered client-side in JS rather than static SSR HTML) were also scanned directly (`checked`).
   - **Total HTML & CSS references checked:** `14,461` references (`<a href>`, `<img src>`, `<img srcset>`, `<source srcset>`, `<link href>`, `<script src>`, and `2,618` `@font-face` / inline CSS `url(/fonts/*.woff2)` references across all 374 HTML files + `v2.css` + `static.css`).
   - **`_redirects` rules checked:** `24` rules (`23` trailing-slash `301` canonicalizations + `/privacy /v2 200` + `/pokemon/ /pokemon 301`); `0` broken targets (`checked`).
   - **`sitemap.xml` `<loc>` URLs checked:** `369` URLs (`/` + `/pokemon` + `21` indexable tool pages + `346` Pokémon pages); `0` broken (`checked`).
   - **`SPRITE_ID` & `ITEM_IMG` asset tables checked:** All `355` `SPRITE_ID` entries exist in both `site/art/` and `site/art-s/` (`0` missing), and all `166` `ITEM_IMG` slugs exist in both `site/art/items/` and `site/art-s/items/` (`0` missing) (`checked`).
   - **Static 404s found:** **`0`**.

2. **Dynamic Playwright Chromium crawl from `/` (`checked` via `scratch/s6-full-crawl.mjs` across `38` live routes including all `23` `V2.PUB_PATHS` tool routes, `/pokemon`, `/pokemon/garchomp`, `/pokemon/raichu-mega-y`, `/pokemon/meowstic-f-mega`, and `/compare`):**
   - **Unreached `PUB_PATHS` routes from live DOM `<a href>` starting at `/`:** **`0`** (`/compare` is linked from Home's rendered `Everything NastyPlot does.` list).
   - **Live DOM `<a href>` checked:** `1,683` (`0` broken).
   - **Live DOM asset attributes (`img`, `source`, `link`, `script`) checked:** `3,939` (`0` broken).
   - **HTTP 4xx/5xx network responses & `pageerror` exceptions:** **`0`**.

---

### B. Assets Over 500 KB (`>= 500,000` bytes): **2** (`checked` by byte-size scan of every file in `site/`)

| File | Raw Bytes | KB (`1000`) | KiB (`1024`) | Gzip Bytes | Brotli Bytes | Notes (`checked`) |
|---|---:|---:|---:|---:|---:|---|
| `v2.js` | `1,305,100` | `1,305.1 KB` | `1,274.5 KiB` | `443,430` (`433.0 KiB`) | `349,640` (`341.4 KiB`) | Main app + roster/moveset data bundle (`--split --split-routes`); under the `800 KB` brotli gate in `public-site-test.mjs` (`341 KB` brotli). |
| `v2.css` | `855,117` | `855.1 KB` | `835.1 KiB` | `150,635` (`147.1 KiB`) | `117,752` (`115.0 KiB`) | Combined stylesheet across all 28 CSS layers (`115.0 KiB` brotli). |

*(No image, font, HTML page, route chunk, or `data/*.json` document in `site/` exceeds `500,000` bytes; `checked` across all `1,482` files.)*

---

### C. Duplicate Assets Under Two Names (`checked` by SHA-256 across every file in `site/`)

Before fixes on `8bb163d78`, three SHA-256 duplicate groups existed in `site/`:

1. **`art/10314.webp` and `art/10326.webp`** — `18,400` bytes each, identical SHA-256 `0e4a81a5951140347d787cf9264c66d696a868fa099e1f165824de14b7b035b9` (**FIXED**).
2. **`art-s/10314.webp` and `art-s/10326.webp`** — `11,596` bytes each, identical SHA-256 `5d4e9cd944de6178665b1944213846a876d67a1fb7cea22c7c02f86a6cad5b38` (**FIXED**).
3. **`data/singles.json` and `data/status.json`** — `4` bytes each (`null`), SHA-256 `74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b` (**intentional stub, kept**: `public-site.mjs:57-62` writes `"null"` for retired `META_KEYS` so `03-persistence.js` receives `200` `"null"` rather than `404`, and `experiments/public-site-test.mjs:15-17` asserts all 17 `META_KEYS` files exist).

---

## 2. Code-Side Bugs Found & Fixed

### Fix 1 (`minor`): Duplicate Mega Meowstic sprite shipped & downloaded under two names (`10314` and `10326`)
- **Cause (`checked` in `app/src/app/15-visual-helpers.js:6`, `app/src/v2/art/meta.json`, and `public-site.mjs:37-42`):**
  - Male and Female Meowstic Mega Evolve into the same visual Mega Meowstic design: `art/10314.webp` and `art/10326.webp` (`18,400 B`), `art-s/10314.webp` and `art-s/10326.webp` (`11,596 B`), and `sp/10314.webp` and `sp/10326.webp` are byte-for-byte identical, and `ART_META["10314"]` and `ART_META["10326"]` are identical (`[40, 156, 246, 0.002]`).
  - Because `SPRITE_ID["Meowstic-F-Mega"]` pointed to `10326` while `SPRITE_ID["Meowstic-M-Mega"]` pointed to `10314`, `public-site.mjs` shipped `29,996` bytes of duplicate WebP files, and browsers downloaded the identical Mega Meowstic image twice whenever both forms appeared (e.g. `/pokemon/meowstic-f-mega`'s Forms strip or `/pokemon`).
- **Proof (`input -> now -> should`):**
  - **Input:** `node public-site.mjs site` on `8bb163d78`.
  - **Before:** `site/art/10314.webp` === `site/art/10326.webp` (`18,400 B`) and `site/art-s/10314.webp` === `site/art-s/10326.webp` (`11,596 B`).
  - **After (code-only, zero `.webp` files touched, zero visual change):** `SPRITE_ID["Meowstic-F-Mega"]` points to `10314` in `app/src/app/15-visual-helpers.js`, and `public-site.mjs` filters copied numeric `<id>.webp` sprites to active `SPRITE_ID` values plus `491.webp` (Darkrai loading art, while preserving all 9 pre-staged Reg M-D `SPRITE_ID` entries: `Heatran`, `Dondozo`, `Tatsugiri*`). Duplicate `10326.webp` files are no longer shipped in `site/`, and `0` non-stub duplicate assets remain.

### Fix 2 (`minor`): `public-site.mjs` double-copied `art/items/*.webp` and over-counted total files by `+166`
- **Cause (`checked` in `app/build.mjs:465-467` and `public-site.mjs:30-39, 67-68`):**
  - `app/build.mjs --public` copies all `166` `src/v2/art/items/*.webp` files into `app/dist/art/items/`, which `public-site.mjs` Step 2 (`copy(DIST, DIR)`) copies into `site/art/items/` (`files += 166`).
  - `public-site.mjs` Step 3 (`lines 38-39`) then copied all `166` `src/v2/art/items/*.webp` files over `site/art/items/` a second time and incremented `files++` again (`files += 166`), inflating `files` (and the `files > 20000` Cloudflare limit check on line 67) to `1650` when `site/` actually had `1484` files on disk.
- **Proof (`input -> now -> should`):**
  - **Input:** `node public-site.mjs site-link-test`.
  - **Before:** Logged `public-site: 1650 files in site-link-test` while `site-link-test/` contained `1484` files on disk (`+166` phantom count).
  - **After:** `putFile(src, dst)` only increments `files` when creating a new file in `DIR`; logs `public-site: 1482 files in site-link-test`, matching `1482` files on disk (`1484 - 2` unreferenced duplicate `10326.webp` files).

---

## 3. Commands Run & Test Results (Red Before -> Green After)

1. **New regression test BEFORE fixes (on unmodified `8bb163d78` code with `origin/main` `out/`):**
   - Command: `timeout 540 node experiments/public-link-asset-test.mjs`
   - Exit code: `1` (expected red before fix)
   - Failing lines:
     - `FAIL  public-site.mjs reported file count matches files on disk (reported=1650, actual=1484)`
     - `FAIL  no duplicate asset shipped under two names (art-s/10314.webp == art-s/10326.webp [11596B]; art/10314.webp == art/10326.webp [18400B])`
   - Exact last line: `public-link-asset-test: 5 passed, 2 failed`
   - Plain meaning: Proved both bugs failed before editing `15-visual-helpers.js` and `public-site.mjs` (`checked`).

2. **New regression test AFTER fixes:**
   - Command: `timeout 540 node experiments/public-link-asset-test.mjs`
   - Exit code: `0`
   - Exact last line: `public-link-asset-test: 7 passed, 0 failed`
   - Plain meaning: `reported=1482, actual=1482`, `0` broken `_redirects` (`24` rules), `0` dead links or missing assets across `370` crawled pages + `2,618` CSS/font `url()`s + `369` sitemap URLs (`14,461` refs), `0` missing `SPRITE_ID` files, `0` duplicate assets, and `0` Playwright network/DOM/page errors including `/pokemon/meowstic-f-mega` (`checked`).

3. **Existing public site test:**
   - Command: `node experiments/public-site-test.mjs`
   - Exit code: `0`
   - Exact last line: `public-site-test: all passed`
   - Plain meaning: Public folder layout, data docs, item images, and `v2.js` brotli budget (`341 KB < 800 KB`) all pass (`checked`).

4. **Existing public links test:**
   - Command: `node experiments/pub-links-test.mjs`
   - Exit code: `0`
   - Exact last line: `pub-links-test: all passed`
   - Plain meaning: Public `/...` href rewriting, `data-h` hashes, SPA click navigation, and Claude `#` links all pass (`checked`).

5. **Existing Pokémon pages & `_redirects` test:**
   - Command: `node experiments/pokemon-pages-test.mjs`
   - Exit code: `0`
   - Exact last line: `pokemon-pages-test: all passed`
   - Plain meaning: All 346 `/pokemon/<slug>.html` pages, image preloads, JSON-LD breadcrumbs, `sitemap.xml`, `_redirects`, and `_headers` pass (`checked`).

6. **Existing static pages test:**
   - Command: `node experiments/static-pages-test.mjs`
   - Exit code: `0`
   - Exact last line: `static-pages-test: all passed`
   - Plain meaning: `/pokemon` static A–Z index and `404.html` pass all 21 assertions (`checked`).

7. **Syntax check:**
   - Command: `node --check public-site.mjs && node --check app/src/app/15-visual-helpers.js && node --check experiments/public-link-asset-test.mjs`
   - Exit code: `0`
   - Exact last line: *(clean, no output)*
   - Plain meaning: Modified and added JS files parse cleanly (`checked`).

8. **CSP & security headers test:**
   - Command: `node app/build.mjs --v2 --split --split-routes --one-art-size --art=../src/v2/art/ --public && node experiments/security-csp-test.mjs`
   - Exit code: `0`
   - Exact last line: `security-csp-test: PASS (5 hashed inline scripts, static pages ..., 0 CSP violations, 0 external requests, 0 cookies, XSS blocked)`
   - Plain meaning: Every inline script hash across all 374 HTML pages matches `_headers` CSP with 0 violations (`checked`).

9. **SEO check:**
   - Command: `node app/test/seo-check.mjs`
   - Exit code: `0`
   - Exact last line: `seo-check: ALL PASSED`
   - Plain meaning: Titles, descriptions, canonicals, JSON-LD, `alt` attributes, `h1`s, `sitemap.xml`, and `robots.txt` pass across all 371 indexable/tool pages and 28 rendered routes (`checked`).

10. **V2 CSS/design guard:**
    - Command: `node app/build.mjs --v2 --art=../src/v2/art/ && PAGE=app/dist/v2.html node app/test/v2-guard.mjs`
    - Exit code: `0`
    - Exact last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
    - Plain meaning: Zero style/token guard violations (`checked`).

---

## 4. What I'm Unsure About / Not Checked

1. **External outbound URLs (`not checked` live over the internet):** External `<a href>` links (e.g., Showdown / Limitless / PokéAPI attribution links on `/about` and `/how-it-works`) were classified as external and not fetched over the network; every internal URL (`https://nastyplot.org/...` and relative paths) was checked.
2. **Source files `app/src/v2/art/10326.webp`, `app/src/v2/art-s/10326.webp`, and `app/sp/10326.webp` in git (`not deleted`):** Per the hard rule against touching picture assets, those `.webp` files in `app/` were left untouched on disk while `SPRITE_ID` and `public-site.mjs` were updated in code so the built public site no longer references or ships duplicate `10326.webp`.
3. **`experiments/md-roster-step-test.mjs` sub-steps 5a–5c (`checked`, pre-existing unrelated issue on `8bb163d78`):** Steps 1a–4a (including `3d 15-visual-helpers.js SPRITE_ID updated`) pass, while 5a–5c fail on `origin/claude/design6` because `md-roster-step-test.mjs`'s `/tmp` scratch copy omits `app/shared/disp.mjs` (`ERR_MODULE_NOT_FOUND`). Not touched in S6 since it is unrelated to links/assets.

---

## 5. Job S6b Follow-Up — Making Every Test Check Able to Fail (Addressing Kip Job 132 Review)

- **Addressed all 4 findings from Kip Job 132 (`origin/alt/gemini-job132`):**
  1. **Non-tautological expected-file manifest check (`MEDIUM`):** Replaced `reportedCount === allFiles.length` with an independent expected-file manifest computed directly from repo sources (`pub-paths.json` 23 tool pages, `data.js` 346 Pokémon pages, `app/src/v2/fonts/*.woff2`, `window.__NP_ROUTES`, `meta-keys.json` 17 JSON docs, `SPRITE_ID` + `V2.art(<id>)` in `art/` & `art-s/`, `items.json` in `art/items/` & `art-s/items/`, and static assets). Asserts `expected=1482 === actual === reported` with `missing=none` and `extra=none` (`checked`).
  2. **Explicit `ITEM_IMG` check in Check 4b (`MEDIUM`):** Parses `ITEM_IMG` from `site/v2.js` + `app/src/v2/art/items.json` and verifies all `166` items exist in **both** `art/items/<slug>.webp` and `art-s/items/<slug>.webp` (`checked`).
  3. **Tidied all 3 `LOW` items:** Added null guard on `SPRITE_ID` match calling `fail(...)` in `public-site.mjs`, scanned `app/src/v2/` for literal `V2.art(<id>)` calls alongside `'491.webp'`, and removed the unused `meowLoaded` variable in `experiments/public-link-asset-test.mjs` (`checked`).

- **Target-Breaking Mutation Runs (`checked`):**
  1. **Delete one sprite file (`mv art/445.webp`):**
     - Command: `node experiments/public-link-asset-test.mjs /tmp/sky-s6b-site`
     - Exit code: **`1`**
     - Failing lines:
       - `FAIL  built site matches independent expected file manifest (expected=1482, actual=1481; missing=art/445.webp; extra=none)`
       - `FAIL  zero static dead links or missing assets ... (broken=... pokemon/garchomp.html -> link[href]="/art/445.webp" (404) ...)`
       - `FAIL  every SPRITE_ID entry exists in art/ and art-s/ (355 entries, missing=art/445.webp (Garchomp))`
       - `FAIL  Playwright live crawl has 0 network 4xx/5xx ... (net=3, dom=5, err=0, meow=true)`
     - Exact last line: `public-link-asset-test: 3 passed, 4 failed`
  2. **Add a duplicate asset (`cp art/10314.webp art/10326.webp`):**
     - Command: `node experiments/public-link-asset-test.mjs /tmp/sky-s6b-site`
     - Exit code: **`1`**
     - Failing lines:
       - `FAIL  built site matches independent expected file manifest (expected=1482, actual=1483; missing=none; extra=art/10326.webp)`
       - `FAIL  no duplicate asset shipped under two names (art/10314.webp == art/10326.webp [18400B])`
     - Exact last line: `public-link-asset-test: 5 passed, 2 failed`
  3. **Remove one item picture (`mv art/items/life-orb.webp`):**
     - Command: `node experiments/public-link-asset-test.mjs /tmp/sky-s6b-site`
     - Exit code: **`1`**
     - Failing lines:
       - `FAIL  built site matches independent expected file manifest (expected=1482, actual=1481; missing=art/items/life-orb.webp; extra=none)`
       - `FAIL  every ITEM_IMG entry exists in art/items/ and art-s/items/ (166 items, missing=art/items/life-orb.webp (Life Orb))`
     - Exact last line: `public-link-asset-test: 5 passed, 2 failed`
  4. **Real build (`node experiments/public-link-asset-test.mjs` & `node experiments/public-site-test.mjs`):**
     - Exit codes: **`0`** and **`0`**
     - Exact last lines:
       - `public-link-asset-test: 8 passed, 0 failed`
       - `public-site-test: all passed`
