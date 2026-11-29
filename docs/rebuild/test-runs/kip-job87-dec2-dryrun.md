# Kip Job 87 — Dec 2 Balance-Patch Node-Only Dry Run (`alt/gemini-job87`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Reviewed launch code:** detached scratch worktree of `origin/alt/hh-batch6` (`c6a1cb6b`, newest merged launch batch including batches 2–6; `origin/claude/design6` was at `0b283883`)
- **Fake clock tested:** `2026-12-02T01:59:00Z` (before gate) and `2026-12-02T03:00:00Z` (after 02:00Z patch gate)
- **Scope:** Node-only checks (per HH's `Running checks on your machine` rule). Browser/page builds handed off to Maggi below.

## 1. Patch-Night Risks Found (Actionable)

1. **HIGH (CI blocker on Dec 2 night): `experiments/fields-audit-dec2-test.mjs` FAILS (`2 FAILED, 4 passed`) once the Dec 2 patch is committed**, and it is wired into `.github/workflows/test.yml:194`!
   - Why: checks 1 (`unpatched data, clock Nov 30`) and 4 (`unpatched data, clock Dec 3`) run `fields-audit.mjs` directly against the repo's live working tree assuming the repo is still unpatched. Once `apply-dec2-patch.mjs --write` is committed on Dec 2 night, checks 1 and 4 fail (`Rock Slide 90 (ours 95/95)...`).
   - Good news: `apply-dec2-patch-test.mjs` (`ALL 31 PASSED`) already handles post-patch mode, and `fields-audit.mjs` itself has `Date.now() >= Date.parse('2026-12-02T02:00:00Z')` so it passes automatically on Dec 2 night.
   - Fix needed on or before Dec 2: either retire `.github/workflows/test.yml:194` in the Dec 2 patch commit (update `docs/rebuild/runbook-dec2.md` step 4 to name `fields-audit-dec2-test.mjs` instead of `apply-dec2-patch-test.mjs`), or add a post-patch mode to `fields-audit-dec2-test.mjs` (like `apply-dec2-patch-test.mjs`).
2. **LOW (CLI footgun): `--now` flag syntax differs across scripts**
   - `apply-dec2-patch.mjs` expects `--now <ISO>` (space-separated; `--now=<ISO>` is silently ignored and falls back to real `Date.now()`, refusing with exit 3).
   - `health.mjs` expects `--now=YYYY-MM-DD` (equals-separated date only; passing a full ISO timestamp appends `T12:00:00Z` and fails with `Invalid time value`).
3. **LOW (runbook doc stale): `docs/rebuild/runbook-dec2.md` step 4** still says to retire `apply-dec2-patch-test.mjs` in the Dec 2 commit — that test now passes post-patch (`ALL 31 PASSED`), whereas `fields-audit-dec2-test.mjs` is the one that fails post-patch.

## 2. Step-by-Step Results (on scratch worktree of `origin/alt/hh-batch6` `c6a1cb6b`)

| Step | Command | Exit | Exact Last Line / Result |
|---|---|---:|---|
| Pre-patch test | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 30 PASSED` |
| Date gate (before 02:00Z) | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T01:59:00Z` | `3` | `apply-dec2-patch REFUSED: it is 2026-12-02T01:59:00.000Z, before the patch (2026-12-02T02:00:00Z). Nothing written. Pass --force to write anyway.` |
| Apply patch (after 02:00Z) | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T03:00:00Z` | `0` | `apply-dec2-patch: note: generated files were patched on top; fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2).` (6 files patched: `data.js`, `info-text.js`, `move-acc.js`, `move-meta.js`, `infosheet.js`, `app/test/run.mjs`) |
| Idempotency (2nd run) | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T03:00:00Z` | `0` | `apply-dec2-patch: nothing to change (the patch is already in)` |
| Syntax check (post-patch) | `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 449 scripts parse` |
| Patch self-test (post-patch) | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` |
| Rules fixes (source VM, post-patch) | `node experiments/rules-fixes-test.mjs --src` | `0` | `14/14 passed (source vm)` |
| Fields audit (post-patch, real Nov 28 clock) | `node experiments/fields-audit.mjs` | `1` | `move data: acc differs from the reference: Rock Slide 90 (ours 95/95); Steel Wing 90 (ours 100/100); Screech 85 (ours 100/100); Metal Sound 85 (ours 100/100); Frost Breath 90 (ours 100/100)` (expected pre-Dec 2; passes at Dec 3 clock as proven by `fields-audit-dec2-test` check 2) |
| Fields audit Dec 2 test (post-patch) | `node experiments/fields-audit-dec2-test.mjs` | `1` | `fields-audit-dec2-test: 2 FAILED, 4 passed` (**CI BLOCKER post-patch**, see Risk #1 above) |
| Offline reg-guard | `node reg-guard.mjs` | `0` | `ok weekly.json` |
| Reg-guard test | `node experiments/reg-guard-test.mjs` | `0` | `ALL PASSED` |
| Offline health (`--now=2026-12-02`) | `node health.mjs --now=2026-12-02` | `1` | `::error::Limitless: newest tournament is 8 days old (limit 4)` (expected on frozen Nov 24 `out/` in `hh-batch6`; script itself ran cleanly with zero crashes) |
| Offline split-docs | `node split-docs.mjs /tmp/j87-docs` | `0` | `split-docs: events 244586 bytes -> 192609 + 52099 (joins back identical)` |
| Day-one M-D test | `node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` |
| Pure-Node `V2.mdCountdown` check (`app/src/v2/shell.js:322`) | Evaluated `V2.mdCountdown(Date.parse('2026-12-02T03:00:00Z'))` with `regInfo = {id:'M-C', now:null}` | `0` | Long: `Reg M-D has started: our numbers switch to it at the next data update.` / Short: `Reg M-D has started.` (Before gate `01:30Z`: `Reg M-D is coming: M-C ends Dec 2, 1:59 AM (today), with the Dec 2 balance patch.`) |

## 3. Browser / Build Checks Handed Off

- **needs a browser check: HH/Maggi**
  - On a patched worktree of `origin/alt/hh-batch6` (or `claude/design6` after batches merge):
    - `node app/build.mjs` then `node experiments/calc-check.mjs 2000`, `node experiments/legality-check.mjs`, `node experiments/threat-check.mjs`, `node experiments/golden.mjs`, `node experiments/same-grade.mjs`, `node app/test/run.mjs`
    - `node app/build.mjs --v2 --preview-data` then `v2-minors` (`main1`, `main2`, `groups`) + visual check of the `"Reg M-D has started"` banner on Home with fake clock `2026-12-02T03:00:00Z`.
