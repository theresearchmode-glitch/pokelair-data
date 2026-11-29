# Kip Job 126c — Fix Public Build Crash (`ReferenceError: META is not defined`) & 2 `jsonld-test` Errors (`alt/gemini-job126c`)

- **Date:** Sun Nov 29, 2026, 3:42 AM EST
- **Base:** `origin/alt/hh-launch6` (`fb844d80`)

## Root Causes Found

1. **`ReferenceError: META is not defined` in `app/pokemon-desc.mjs` (`hydrateMetaInVm`):**
   - `app/build.mjs:134` only strips the opening `(function(){` IIFE of `00-main.js` when `--split-routes` is passed (`public-site.mjs`, `pokemon-desc-test.mjs`).
   - GitHub CI's `v2-checks-2` step (`node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public`) omits `--split-routes`, so `app/dist/v2.js` kept the `(function(){ ... })();` IIFE wrapper and `META`/`RES`/`ROSTER`/`ratings`/`RS`/`lTier` were scoped inside the IIFE rather than at `vm` top level.
   - **Fix:**
     - `app/pokemon-desc.mjs`: `computeSiteRatings(rootDir, docs, jsSource)` now accepts the in-memory `js` bundle directly (also works without `--split`), unwraps the `(function(){ ... })();` IIFE in memory before executing in `vm`, and wraps the entire computation in `try/catch` that logs one warning and falls back to `{noRatings: true, map: {}}` (plain descriptions without numbers) so description generation can never crash a build.
     - `app/build.mjs:426`: passes `js` into `loadPokemonDescCtx(dir + '..', js)`.

2. **`jsonld-test.mjs` reported `all pages have valid JSON-LD (2 errors)` in CI:**
   - Earlier in the `test:` job, `node app/test/run.mjs` writes two non-public HTML files into `app/dist/`: `app/dist/page.html` (uploaded as an artifact at the end of `test:`) and `app/dist/test.html`.
   - `experiments/jsonld-test.mjs` walked all `.html` files in `app/dist/` and only skipped `404.html`, so those 2 non-public files counted as 2 missing-JSON-LD errors.
   - **Fix:** `experiments/jsonld-test.mjs` now skips non-public build/harness HTML files (`404.html`, `page.html`, `test.html`, `v2.html`, `snapshot-ratings.html`) without deleting `app/dist/page.html`.

## Verification Commands, Exit Codes & Last Lines

*(Note: on this machine `--no-static` is passed to `app/build.mjs --public` per the standing NO BROWSER CHECKS rule so Chromium is not launched; `--no-static` runs the exact same `loadPokemonDescCtx` / `pokemonDesc` code path. Full static-prerender + `app/test/seo-check.mjs` browser checks: **needs a browser check: HH/Maggi**.)*

### Frozen CI Data (`0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/`)
1. **Before fix:** `node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public --no-static` → `exit=1` (`ReferenceError: META is not defined` at `hydrateMetaInVm`)
2. **After fix:** `timeout 300 node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public --no-static` → `exit=0`, last line: `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
3. `timeout 300 node experiments/pokemon-desc-test.mjs` → `exit=0`, last line: `pokemon-desc-test: ALL PASSED` (`all 346 pages match hero Rating & tier (0 mismatches)`)
4. `touch app/dist/page.html app/dist/test.html && timeout 300 node experiments/jsonld-test.mjs` → `exit=0`, last line: `jsonld-test: ALL PASSED` (`0 errors`)

### Today's Main Data (`origin/main -- out/`)
5. `timeout 300 node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public --no-static` → `exit=0`, last line: `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
6. `timeout 300 node experiments/pokemon-desc-test.mjs` → `exit=0`, last line: `pokemon-desc-test: ALL PASSED` (`all 346 pages match hero Rating & tier (0 mismatches)`)
7. `timeout 300 node experiments/jsonld-test.mjs` → `exit=0`, last line: `jsonld-test: ALL PASSED` (`0 errors`)

### Fallback & Repo Guards
8. `computeSiteRatings('.', {}, 'throw new Error("broken vm")')` → `exit=0`, logs `pokemon-desc: ratings unavailable (broken vm); falling back to plain descriptions` and returns `{"noRatings":true,"map":{}}`
9. `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 471 scripts parse`
10. `timeout 300 node experiments/security-csp-test.mjs --self-test` → `exit=0`, last line: `security-csp-test --self-test: PASS (positive + 2 negative assertions verified)`
11. `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
12. `app/test/seo-check.mjs` → **needs a browser check: HH/Maggi** (imports Playwright).
