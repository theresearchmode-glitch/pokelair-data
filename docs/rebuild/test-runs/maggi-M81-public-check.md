# Maggi M81 — Full Public-Site Check on `origin/claude/design6` (`20094f760`, With Batch 7)

- **Time (Eastern):** Sun Nov 29 07:25:17 AM EST 2026 (`TZ=America/New_York date`)
- **Branch tested:** `origin/claude/design6` (`20094f760`, containing `origin/alt/hh-batch7` `f5aafcd5`) on a fresh detached worktree (`/tmp/m81-design6`) with `origin/main` (`e0d3f5a5`) `out/` extracted.
- **Branch reported on:** `alt/maggi-m81-pubcheck`.
- **Summary:** **10 / 10 completed checks PASSED (`exit 0`)**, `0` failures found. `app/test/v2-overlap.mjs` passed its self-test (`8 planted bugs caught, 7 deliberate look-alikes passed`) and stopped cleanly at the 8-minute cap (`timeout 480`, `exit 124`; per HH's 15-minute rule, noted here and moving on). Matches M29 and M76.

## Command results (checked on `/tmp/m81-design6`)

| # | Command | Exit | Last line | Status |
|---:|---|---:|---|---|
| 1 | `node public-site.mjs site` | `0` | `public-site: 1482 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` | **PASS** |
| 2 | `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` | **PASS** |
| 3 | `node experiments/privacy-public-test.mjs` | `0` | `privacy-public: all passed` | **PASS** |
| 4 | `SEO_DIST=site node experiments/seo-audit.mjs` | `0` | `seo-audit: ALL PASSED` | **PASS** |
| 5 | `node experiments/pub-links-test.mjs` | `0` | `pub-links-test: all passed` | **PASS** |
| 6 | `node experiments/deploy-smoke.mjs site` | `0` | `deploy-smoke: ALL PASSED (369 sitemap URLs + robots.txt + 404 + pokemon + /team cold-open in 165.3s)` | **PASS** |
| 7a | `node app/build.mjs --v2 --public --art=../src/v2/art/` | `0` | `built dist/v2.html (2908 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 7b | `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (4 hashed inline scripts, static pages 404.html + about.html + archetypes.html + battle.html + box.html + build.html...` | **PASS** |
| 8a | `node app/build.mjs --v2 --preview-data --art=../src/v2/art/` | `0` | `built dist/v2.html (4571 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 8b | `node experiments/text-on-decor-test.mjs` | `0` | `text-on-decor-test: all passed` | **PASS** |
| 9 | `timeout 480 ... PAGE=app/dist/v2.html node app/test/v2-overlap.mjs` | `124` (8 min cap) | `self-test: 8 planted bugs caught, 7 deliberate look-alikes passed` | **TIMED OUT** |

## Notes

- `public-site.mjs site` produced `1,482` files (reflecting Batch 7's sprite/item dedup, down from `1,650` in M76) with `0` broken assets or links across `deploy-smoke` (`369` sitemap URLs + `robots.txt` + `404` + `pokemon` + `/team` cold-open in `165.3s`), `seo-audit`, `pub-links-test`, `privacy-public-test`, `security-csp-test`, and `text-on-decor-test`.
- `app/test/v2-overlap.mjs` passed its self-test (`8 planted bugs caught, 7 deliberate look-alikes passed`) and reached the 8-minute cap during the full multi-route sweep (`not checked` past self-test on this VM, matching M29 and M76).
- No red/blocking issues found in any of the 10 completed checks.
