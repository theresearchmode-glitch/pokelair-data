# M25 — Shared Build Constants & Loud Validation (Audit L-6)

- **Date (EST):** Sat Nov 28 09:08:56 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m25-shared-consts` (branched from `origin/claude/design6` `ca97d056`)
- **Files added:**
  - `app/shared/meta-keys.json` (17 `META_KEYS` entries)
  - `app/shared/pub-paths.json` (25 `V2.PUB_PATHS` route mappings)
  - `app/shared/kfit.js` (`V2.kFit` function shared with static pages)
  - `app/shared/disp.mjs` (`REG` and `disp(n)` ES module)
  - `app/shared/mega-stones.json` (82 `MEGA_STONE` entries, also read by M27)
  - `experiments/shared-consts-test.mjs`
  - `docs/rebuild/test-runs/maggi-M25-shared-consts.md`
- **Files modified:**
  - `public-site.mjs`
  - `app/build.mjs`
  - `app/static-pages.mjs`
  - `post-news.mjs`

## Changes by Site

| Site | Before (Fragile) | After (Shared Module / Loud Check) |
|------|------------------|------------------------------------|
| `public-site.mjs:59` (`META_KEYS`) | Regex `META_KEYS=(\[[^\]]*\])` + `.replace(/'/g, '"')` over `03-persistence.js` | Direct `JSON.parse(fs.readFileSync('app/shared/meta-keys.json'))` + array length check; `app/build.mjs` injects `app/shared/meta-keys.json` into `03-persistence.js` at build time |
| `app/build.mjs:291` (`V2.PUB_PATHS`) | Regex `^V2\.PUB_PATHS = (\{[^\n]*\});` + `new Function` over `shell.js` | Direct `app/shared/pub-paths.json` import (zero `new Function`); `app/build.mjs` injects `app/shared/pub-paths.json` into `shell.js` at build time |
| `app/static-pages.mjs:83` (`V2.kFit`) | Multi-line regex over `src/v2/kit.js` | Direct read of `app/shared/kfit.js` + loud prefix check; `app/build.mjs` injects `app/shared/kfit.js` into `kit.js` at build time |
| `app/build.mjs:393-394` (`REG` / `disp`) | Regexes over `00-main.js` + `new Function` | Direct ES import `import {disp} from './shared/disp.mjs'` + loud build-time check over all roster entries (zero `new Function` left in `app/build.mjs`) |
| `app/build.mjs:57` (`SPRITE_ID`) | Unchecked `indexOf('{')`/`indexOf('}')` slice on `15-visual-helpers.js` | **Loud build-time check** (verifies `i0`/`iOpen`/`iClose`, `JSON.parse`, plain object with ≥100 numeric entries). Kept in `15-visual-helpers.js` because `md-roster-step.mjs`, `add-sprites.mjs`, `md-roster-step-test.mjs`, and `make-*.mjs` read and `--write` `SPRITE_ID` there directly. |
| `post-news.mjs:58,64` (`vm.runInNewContext`, `writeNews`) | Unvalidated `vm.runInNewContext` + exact 2-space `'  news: [\n'` string match | **Loud validation + indentation tolerance:** `load()` adds `{timeout: 1000}` and throws loudly if `POST.news` is missing or not an array; `writeNews()` matches `/^([ \t]*)news:\s*\[\r?\n/m` and preserves indentation. `post.js` kept as JS because it is hand-curated with rich inline verification comments and `post-news-test.mjs` / `post-data-test.mjs` test JS source patching directly. |
| `app/shared/mega-stones.json` | Only inline in `19-showdown-paste.js` | Shared JSON injected by `app/build.mjs` into `19-showdown-paste.js` (also ready for M27's `replays.mjs` import without regex). |

## Byte-Identical Public Site Proof (`diff -rq`)

- Built baseline public site before edits: `PUBLIC_SITE_ANYWHERE=1 node public-site.mjs /tmp/site-m25-before` (`1650 files`, `origin/main` `out/`).
- Built updated public site after edits: `PUBLIC_SITE_ANYWHERE=1 node public-site.mjs /tmp/site-m25-after` (`1650 files`, `origin/main` `out/`).
- Command: `diff -rq /tmp/site-m25-before /tmp/site-m25-after`
- Exit code: `0` (empty output — **0 differences across all 1,650 files**).

## Fail-First Proof & Local Checks (`[skip ci]`)

- **Before fix (`ca97d056`):**
  - `node experiments/shared-consts-test.mjs` → exit code `1`, last line: `shared-consts-test: 5 passed, 9 failed`
- **After fix:**
  - `node --check public-site.mjs app/build.mjs app/static-pages.mjs post-news.mjs app/shared/disp.mjs experiments/shared-consts-test.mjs` → exit code `0` (all clean)
  - `node experiments/shared-consts-test.mjs` → exit code `0`, last line: `shared-consts-test: 14 passed, 0 failed`
  - `node experiments/post-news-test.mjs` → exit code `0`, last line: `ALL PASS`
  - `diff -rq /tmp/site-m25-before /tmp/site-m25-after` → exit code `0`, last line: `DIFF_IDENTICAL: 0 differences across all 1650 files`
  - `node experiments/public-build-test.mjs` → exit code `0`, last line: `PASS PUB-6: {"gatedBehindPublic":true}`
- **Other suites (Playwright, CI):** not checked (byte-identical output proven across all 1,650 built files; pushed with `[skip ci]`).
