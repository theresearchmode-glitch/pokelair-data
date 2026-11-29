# Maggi M17 — `split-docs.mjs` atomic per-doc swap + binary search (outside audit M-11)

- **Time:** Sat Nov 28 08:30:50 PM EST 2026
- **Branch:** `alt/maggi-m17-splitdocs` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `split-docs.mjs`
  - `experiments/split-docs-test.mjs` (new fail-first test)
- **What I'd need to know that you haven't told me:** Nothing missing.

## Changes (`split-docs.mjs`)

1. **Temp dir + per-document atomic swap (replaces upfront `fs.rmSync('out/split', ...)`):**
   - Writes each succeeding split pair (`<name>.json` + `<name>_2.json`) to a temp dir (`out/.split-tmp-*`) and atomically `fs.renameSync`s them into `out/split/`.
   - When a document fails to split (`!same || sa > HARD || sb > HARD`), it leaves yesterday's `out/split/<name>.json` and `out/split/<name>_2.json` untouched and preserves its previous `index.split[name]` entry while still exiting `1`.
   - When a document fits in one part (`n <= LIMIT`), removes any stale `out/split/<name>*.json` for that document.
   - Writes `index.json` via temp file + `fs.renameSync`, and cleans up `tmpDir` in `finally`.
   - Added optional `SPLIT_LIMIT` / `SPLIT_HARD` env overrides (default `200000` / `262144`).
2. **Binary search in `split()` (`split-docs.mjs:23-29`):**
   - Because `B(v.slice(0, v.length - n))` is monotonically non-increasing in `n`, replaced `while (n < v.length && B(...) > target) n++` with a binary search over `[lo, v.length]` starting at `lo = Math.max(1, Math.ceil(v.length * over / B(v)))`.
   - Mathematically identical output to the linear search in $O(\log N)$ instead of $O(N)$.

## Fail-first proof (`experiments/split-docs-test.mjs`)

- **Before fix (`ca97d056`):**
  - `FAIL  failed doc keeps yesterday's out/split/results*.json untouched (p1=false, p2=false)`
  - `FAIL  index.json keeps failed doc's old split entry and adds succeeded doc (keys=model)`
  - `FAIL  split-docs.mjs replaces linear while (n < v.length ...) n++ with binary search`
  - `split-docs-test: 4 passed, 3 failed`
- **After fix:**
  - `node --check split-docs.mjs` → exit 0
  - On repo `out/` (13 docs): `split-docs-test: 7 passed, 0 failed` (`diffs=0` byte-identical to linear `n++` split)
  - On today's `origin/main` `out/` (14 docs): `split-docs-test: 7 passed, 0 failed` (`diffs=0` byte-identical to linear `n++` split)

## Not checked
- Daily `update.yml` workflow end-to-end on GitHub Actions (pushed without `[skip ci]` so CI runs). `out/` was restored to `HEAD` after testing.
