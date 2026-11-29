# Maggi M89 — Full Public-Site Check on `origin/alt/hh-batch8` (`d352a048`)

- **Time (Eastern):** Sun Nov 29 07:46:18 AM EST 2026 (`TZ=America/New_York date`)
- **Branch tested:** `origin/alt/hh-batch8` (`d352a048`, 4 CSS odd-width layout fixes in `kit.css`, `sugs.css`, `pages.css`) on a fresh detached worktree (`/tmp/m89-batch8`) with `origin/main` (`e0d3f5a5`) `out/` extracted.
- **Branch reported on:** `alt/maggi-m89-batch8`.
- **Summary:** **10 / 10 completed checks PASSED (`exit 0`)**, `0` failures found. **`app/test/v2-overlap.mjs` did NOT finish:** even with `timeout 1200` (20 min), the VM tool runner itself kills any single command at ~10 minutes (`591 s`, `exit -1`); it printed `self-test: 8 planted bugs caught, 7 deliberate look-alikes passed` before being terminated (so `v2-overlap` full sweep is **not checked** on this VM).

## Command results (checked on `/tmp/m89-batch8`)

| # | Command | Exit | Last line | Status |
|---:|---|---:|---|---|
| 1 | `node public-site.mjs site` | `0` | `public-site: 1482 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` | **PASS** |
| 2 | `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` | **PASS** |
| 3 | `node experiments/privacy-public-test.mjs` | `0` | `privacy-public: all passed` | **PASS** |
| 4 | `SEO_DIST=site node experiments/seo-audit.mjs` | `0` | `seo-audit: ALL PASSED` | **PASS** |
| 5 | `node experiments/pub-links-test.mjs` | `0` | `pub-links-test: all passed` | **PASS** |
| 6 | `node experiments/deploy-smoke.mjs site` | `0` | `deploy-smoke: ALL PASSED (369 sitemap URLs + robots.txt + 404 + pokemon + /team cold-open in 165.2s)` | **PASS** |
| 7a | `node app/build.mjs --v2 --public --art=../src/v2/art/` | `0` | `built dist/v2.html (2908 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 7b | `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (4 hashed inline scripts, static pages 404.html + about.html + archetypes.html + battle.html + box.html + build.html...` | **PASS** |
| 8a | `node app/build.mjs --v2 --preview-data --art=../src/v2/art/` | `0` | `built dist/v2.html (4572 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| 8b | `node experiments/text-on-decor-test.mjs` | `0` | `text-on-decor-test: all passed` | **PASS** |
| 9 | `timeout 1200 ... PAGE=app/dist/v2.html node app/test/v2-overlap.mjs` | `-1` (VM ~10 min hard limit, `591 s`) | `self-test: 8 planted bugs caught, 7 deliberate look-alikes passed` | **DID NOT FINISH** |

## Notes

- All 10 completed checks passed with `exit 0` on `origin/alt/hh-batch8` (`d352a048`) + `origin/main` (`e0d3f5a5`) `out/`: `public-site` (`1,482` files), `public-site-test`, `privacy-public-test`, `seo-audit`, `pub-links-test`, `deploy-smoke` (`369` URLs in `165.2s`), `--public` + `security-csp-test`, and `--preview-data` + `text-on-decor-test`.
- Plainly: `app/test/v2-overlap.mjs` **did not finish** on this VM because the VM harness kills any single command at ~10 minutes (`591 s`, `exit -1`) regardless of `timeout 1200`. Only its self-test line (`self-test: 8 planted bugs caught, 7 deliberate look-alikes passed`) completed; the full multi-route overlap sweep is **not checked** here.
