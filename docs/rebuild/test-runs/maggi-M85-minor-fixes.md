# Maggi M85: After-Launch Fixes for M84 #1 & #3 (`alt/maggi-m85-minor-fixes`, based on `origin/alt/hh-batch7` `f5aafcd5`)

- **Time (Eastern):** Sun Nov 29 06:25:12 AM EST 2026 (`TZ=America/New_York date`)
- **Base commit:** `origin/alt/hh-batch7` (`f5aafcd58`)
- **Files changed:**
  1. `experiments/md-night-rehearsal.mjs` (M84 #1): moved `node_modules/pokemon-showdown/dist` existence check above `fs.mkdtempSync` and `git worktree add` so an early `process.exit(2)` never leaks a scratch temp directory or orphaned git worktree.
  2. `experiments/public-link-asset-test.mjs` (M84 #3): updated `meowImgOk` on `/pokemon/meowstic-f-mega` to scroll every `#main img` into view, wait for `load`/`error` (5 s cap) if `!im.complete`, and require `imgs.every(im => im.complete && im.naturalWidth > 0)`.
- **Untouched (left as notes per HH):** M84 #2 (`public-site.mjs:43` `scanV2` regex) and M84 #4 (`apply-dec2-patch.mjs:103` `const NAME=` spacing).

---

## Verification & Fail-First Proof

| Check | Command | Exit | Exact Result Line |
|---|---|---:|---|
| **Syntax check** | `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 480 scripts parse` |
| **Fix #1: Night rehearsal** | `node experiments/md-night-rehearsal.mjs` | `1` *(expected frozen `sw health`)* | `md-night-rehearsal: 15/16 PASSED (1 FAILED)` (only `sw health`: `::error::Limitless: newest tournament is 8 days old (limit 4)`) |
| **Fix #3: Fail-first proof** *(deleted `art/10314.webp` & `art-s/10314.webp` in `site-broken`)* | `node experiments/public-link-asset-test.mjs site-broken` | `1` | `FAIL  Playwright live crawl has 0 network 4xx/5xx, 0 broken DOM links/imgs, 0 pageerrors, and Mega Meowstic F art loads (net=8, dom=1, err=0, meow=false)` — `public-link-asset-test: 3 passed, 4 failed` |
| **Fix #3: Real build pass** | `node experiments/public-link-asset-test.mjs` *(on scratch worktree with `origin/main` `out/`)* | `0` | `pass  Playwright live crawl has 0 network 4xx/5xx, 0 broken DOM links/imgs, 0 pageerrors, and Mega Meowstic F art loads (net=0, dom=0, err=0, meow=true)` — `public-link-asset-test: 8 passed, 0 failed` |
