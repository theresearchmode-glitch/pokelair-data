# M24 — Worker Turnstile `remoteip` & IPv6 `/64` Rate Key (Audit L-4)

- **Date (EST):** Sat Nov 28 09:03:46 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m24-worker` (branched from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `worker/feedback-lib.mjs`
  - `worker/feedback.mjs`
  - `experiments/feedback-worker-test.mjs`
  - `experiments/count-worker-test.mjs`
  - `docs/rebuild/test-runs/maggi-M24-worker.md`

## Changes

1. **Turnstile `remoteip` (`worker/feedback-lib.mjs`, `worker/feedback.mjs`):**
   - Updated `verifyTurnstile(token, secret, fetchImpl, env, remoteip)` to include `remoteip` in the `application/x-www-form-urlencoded` POST body sent to Cloudflare's `siteverify` endpoint when `CF-Connecting-IP` is present (omitted when absent).
   - Passed `request.headers.get('CF-Connecting-IP') || ''` in memory from `/api/feedback` to `verifyTurnstile`.
2. **IPv6 `/64` rate-limit key on `/api/count` (`worker/feedback-lib.mjs`, `worker/feedback.mjs`):**
   - Added `rateKey(ip)` in `worker/feedback-lib.mjs` (keeping `worker/feedback.mjs` strictly `export default` only, per Cloudflare Workers rules):
     - IPv6 addresses are expanded (`::` zero-fill, lowercase, 4-hex-digit groups) and truncated to their `/64` prefix (e.g., `2001:0db8:85a3:0000/64`).
     - IPv4-mapped IPv6 (`::ffff:a.b.c.d`) normalizes to the IPv4 address (`a.b.c.d`).
     - IPv4 addresses keep the full address (`203.0.113.9`).
     - Missing/empty IP falls back to `'unknown'`.
   - Wired `COUNT_RL.limit({key: 'cnt:' + rateKey(request.headers.get('CF-Connecting-IP'))})` in `worker/feedback.mjs`.
3. **Privacy Rule 22 Verification:**
   - `worker/schema.sql` is untouched (`git diff worker/schema.sql` is empty; verified by `W10`, `C6`, `C6c`).
   - D1 `INSERT INTO feedback (at, page, kind, text)` still binds exactly 4 values `[at, page, kind, scrubbedText]` and `INSERT INTO counts (day, k, n)` still binds exactly `[day, k]`.
   - New tests `M24-no-ip-in-d1-or-logs` and `C9d` hook `console.log`/`error`/`warn` and D1 `bind` to prove no IP address ever appears in any D1 row or log line.

## Fail-First Proof & Local Checks (`[skip ci]`)

- **Before fix (`ca97d056`):**
  - `node experiments/feedback-worker-test.mjs` → exit code `1`, last line: `1 FAILED` (`FAIL M24-turnstile-remoteip-sent: remoteip=null`)
  - `node experiments/count-worker-test.mjs` → exit code `1`, last line: `3 of 40 FAILED` (`C9a`, `C9b`, `C9c`)
- **After fix:**
  - `node --check worker/feedback.mjs` → exit code `0` (clean)
  - `node --check worker/feedback-lib.mjs` → exit code `0` (clean)
  - `node experiments/feedback-worker-test.mjs` → exit code `0`, last line: `ALL PASSED`
  - `node experiments/count-worker-test.mjs` → exit code `0`, last line: `ALL PASSED (40)`
  - `node experiments/feedback-guard-test.mjs` → exit code `0`, last line: `ALL PASSED (44)`
  - `git diff worker/schema.sql` → exit code `0` (empty; schema unchanged)
- **Other suites (Playwright, CI):** not checked (no page/UI code changed; pushed with `[skip ci]`).
