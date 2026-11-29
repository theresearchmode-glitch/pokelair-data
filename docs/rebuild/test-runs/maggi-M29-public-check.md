# Maggi M29 — Full public-site check on `origin/claude/design6` (`8bb163d7`)

- **Branch tested:** `origin/claude/design6` (`8bb163d7`, containing `origin/alt/hh-golive`, `origin/alt/hh-followup`, and `origin/alt/hh-batch5`) on a fresh detached worktree (`/tmp/m29-design6`) with `origin/main` (`c4195282`) `out/` extracted.
- **Branch reported on:** `alt/maggi-m29-pubcheck`.
- **Summary:** **10 / 10 completed checks PASSED (`exit 0`)**, `0` failures found. `app/test/v2-overlap.mjs` passed its self-test (`8 planted bugs caught, 7 deliberate look-alikes passed`) and was stopped after ~10 minutes by the command timeout (`exit -1`; per HH's 15-minute rule, noted here and moving on).

## Command results (checked on `/tmp/m29-design6`)

| # | Command | Exit | Last line | Status |
|---:|---|---:|---|---|
| 1 | `node public-site.mjs site` | `0` | `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` | **PASS** |
| 2 | `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` | **PASS** |
| 3 | `node experiments/privacy-public-test.mjs` | `0` | `privacy-public: all passed` | **PASS** |
| 4 | `SEO_DIST=site node experiments/seo-audit.mjs` | `0` | `seo-audit: ALL PASSED` | **PASS** |
| 5 | `node experiments/pub-links-test.mjs` | `0` | `pub-links-test: all passed` | **PASS** |
| 6 | `node experiments/deploy-smoke.mjs site` | `0` | `deploy-smoke: ALL PASSED (369 sitemap URLs + robots.txt + 404 + pokemon + /team cold-open in 180.8s)` | **PASS** |
| 7a | `node app/build.mjs --v2 --public --art=../src/v2/art/` | `0` | `built dist/v2.html (2903 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 7b | `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (4 hashed inline scripts, static pages 404.html + ... + winning-teams.html, 0 CSP violations, 0 external requests, 0 cookies, XSS blocked)` | **PASS** |
| 8a | `node app/build.mjs --v2 --preview-data --art=../src/v2/art/` | `0` | `built dist/v2.html (4566 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 8b | `node experiments/text-on-decor-test.mjs` | `0` | `text-on-decor-test: all passed` | **PASS** |
| 9 | `PAGE=app/dist/v2.html node app/test/v2-overlap.mjs` | `-1` (timeout ~10 min) | `self-test: 8 planted bugs caught, 7 deliberate look-alikes passed` | **TIMED OUT** |

## Notes

- `node public-site.mjs` requires the output folder to be inside the repo (`site`), not `/tmp/...`; initial attempt with `/tmp/m29-site` exited `1` with `::error::public-site: the folder must be inside the repo: /tmp/m29-site` (expected guard). Re-run with `site` inside `/tmp/m29-design6` succeeded cleanly (`1650 files`).
- `v2-overlap.mjs` lives at `app/test/v2-overlap.mjs` (not `experiments/v2-overlap.mjs`). Its self-test passed immediately (`8 planted bugs caught, 7 deliberate look-alikes passed`), then the full multi-route sweep hit the ~10 min task timeout before printing the final summary line (`not checked` past self-test on this VM).
- No red/blocking issues found in any of the 10 completed checks.
