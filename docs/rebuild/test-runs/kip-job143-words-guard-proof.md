# Kip Job 143 — Proving `words-guard.mjs` on Tonight's Real Launch6 Failure

**Branch:** `alt/gemini-job142` (fixes applied directly on the 142 branch per HH's instructions)  
**Check mode:** node-only (`timeout 300`, no browser checks)

## What Happened on the First Run (3 Real Bugs Caught & Fixed)

Running the initial `0bc1dbf8` version of `experiments/words-guard.mjs` against `origin/claude/design6..0f625bc8` **missed** `"No meta data loaded yet"` (`exit=0`) for three concrete reasons:

1. **Behaviour-test assertion helpers missed (`app/test/behaviour/D-meta-shell.mjs:473, 640`):**
   - Line 640 uses `has(await ui.text(), 'No meta data loaded yet')` (the shared `has()` helper across `A-team`, `B-build`, `C-battle`, `D-meta-shell`), whereas the initial extractor only matched `.includes(...)`.
   - Line 473 uses regex alternation `/No meta data loaded yet|Plotting/.test(...)`, whereas the initial regex extractor did not allow `|` alternations.
   - **Fix:** Added `has(...)`, `hasAll(...)`, and `|`-split regex alternation extraction in `experiments/words-guard.mjs`.
2. **Working tree read instead of the target commit of the range:**
   - The initial script scanned `app/src/` from disk (where `5e979489` had already restored the sentence) instead of the right-hand ref (`0f625bc8`) of `origin/claude/design6..0f625bc8`.
   - **Fix:** When `RANGE` is `A..B` or `A...B`, read `app/src/` at commit `B` via `git grep -I -h -e '' <B> -- ...`.
3. **Legacy `app/src/app/` copy masked deletion in `app/src/v2/`:**
   - Even at `0f625bc8`, legacy v1 `app/src/app/29-fix-planner.js:418` still contained `'No meta data loaded yet.'`, so checking "anywhere in `app/src`" treated the phrase as still present even though `app/src/v2/` had zero copies left.
   - **Fix:** Scope the existence check to the same app tree as the edited file (`app/src/v2/` for v2 edits, `app/src/app/` for v1 edits, `app/src/` otherwise).

Regression tests for all three cases were added to `experiments/words-guard-test.mjs`.

## Proof Runs (After Fix)

### 1. Broken commit (`origin/claude/design6..0f625bc8`, contains Kip 130 before HH's fix)
- **Command:** `timeout 300 node experiments/words-guard.mjs origin/claude/design6..0f625bc8`
- **Exit code:** `1`
- **Flagged missing line:**
  ```text
  MISSING  No meta data loaded yet | app/test/behaviour/D-meta-shell.mjs:473 | app/src/v2/pages/usage.js:107
  words-guard (origin/claude/design6..0f625bc8): 32 tested phrase line(s) touched, 1 missing from app/src
  ```

### 2. Fixed commit (`origin/claude/design6..5e979489`, HH's Usage fix restored the sentence)
- **Command:** `timeout 300 node experiments/words-guard.mjs origin/claude/design6..5e979489`
- **Exit code:** `0`
- **Flagged missing lines:** none (`0 missing`)
  ```text
  words-guard (origin/claude/design6..5e979489): 32 tested phrase line(s) touched, 0 missing from app/src
  ```

### 3. Self-test & syntax check
- `timeout 300 node experiments/words-guard-test.mjs` → `words-guard-test: ALL PASSED` (`exit=0`, 6/6 assertions including `has()`, regex alternation, `app/src/app/` isolation, and historical range check).
- `timeout 300 node experiments/syntax-check.mjs` → `syntax-check: all 481 scripts parse` (`exit=0`).
- Not wired into `.github/workflows/test.yml` (still awaiting HH's merge-gate review).
