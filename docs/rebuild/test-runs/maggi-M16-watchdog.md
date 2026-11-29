# Maggi M16 — Watchdog blind spots (outside audit M-8)

- **Time:** Sat Nov 28 08:28 PM EST 2026
- **Branch:** `alt/maggi-m16-watchdog` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `watchdog.mjs`
  - `.github/workflows/watchdog.yml`
  - `experiments/watchdog-test.mjs` (new mocked unit test suite, zero live calls)
- **What I'd need to know that you haven't told me:** Nothing missing.

## Changes

1. **`Deploy nastyplot.org` (`deploy.yml`) added to `watchdog.mjs`:**
   - Checked `.github/workflows/deploy.yml:27`: when `vars.DEPLOY_ENABLED != 'true'`, the `deploy` job is skipped, producing a completed workflow run with `conclusion: 'skipped'`.
   - `watchdog.mjs` now queries `deploy.yml` completed runs: no runs yet → `amber`; `success` or `skipped` → `green` (labels `skipped` as `(deploy disabled)`); any other conclusion (`failure`, `cancelled`, `timed_out`, `startup_failure`, etc.) → `red`.
2. **Strict conclusion check on `Promote to live` and `Deploy nastyplot.org`:**
   - Changed `Promote to live` from `r.conclusion === 'failure' ? 'red' : 'green'` to `r.conclusion === 'success' ? 'green' : 'red'`, so `cancelled`, `timed_out`, and `startup_failure` are all `red`.
3. **Keep open watchdog issue open while any row is amber (`.github/workflows/watchdog.yml:41-47`):**
   - On `OUTCOME === 'success'`, checks `const hasAmber = /\|\s*🟠\s*\|/.test(report);`. When an issue is open and `hasAmber` is true, it refreshes the issue body and returns without closing it. Only closes once all rows are green.
4. **`AbortSignal.timeout(15000)` on every fetch (`watchdog.mjs`):**
   - Added `signal: AbortSignal.timeout(15000)` to both the GitHub API `fetch` and the `raw.githubusercontent.com/.../live/out/limitless.json` `fetch`.
   - Exported `runWatchdog({fetchImpl, repo, token, now})` with a direct-invocation CLI guard so mocked tests run with zero live network calls.

## Fail-first proof (`experiments/watchdog-test.mjs`)

- **Before fix (`ca97d056`):**
  - `FAIL  watchdog.mjs exports runWatchdog() for mocked testing`
  - `FAIL  watchdog.mjs uses AbortSignal.timeout(15000)`
  - `FAIL  watchdog.mjs checks deploy.yml`
  - `FAIL  watchdog.yml does NOT close open issue while any row is amber (closed=true, updates=["closed"])`
  - `watchdog-test: 1 passed, 4 failed`
- **After fix:**
  - `node --check watchdog.mjs` → exit 0
  - `node experiments/watchdog-test.mjs` → `watchdog-test: 13 passed, 0 failed` (exit 0), covering: all-green + `Deploy nastyplot.org`, `7/7` fetches carrying `AbortSignal`, `deploy.yml` `failure`→red / `skipped`→green, `promote.yml` & `deploy.yml` `cancelled`/`timed_out`/`startup_failure`→red, and `watchdog.yml` keeping open issue open on amber while closing on all-green.

## Not checked
- Live GitHub Actions `watchdog.yml` execution (pushed without `[skip ci]` so CI runs; no live GitHub API calls made locally).
