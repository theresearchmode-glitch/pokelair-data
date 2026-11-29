# M26 — Cap Claude-Build Feedback Document at Newest 50 Entries

- **Date (EST):** Sat Nov 28 09:10:47 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m26-feedback-cap` (branched from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `app/src/v2/pages/feedback.js`
  - `experiments/feedback-cap-test.mjs`
  - `docs/rebuild/test-runs/maggi-M26-feedback-cap.md`

## Changes

- Added `V2.FB_MAX = 50` and `V2.fbCap(cur, k, entry, max = V2.FB_MAX)` in `app/src/v2/pages/feedback.js` (code only, zero CSS or visible wording changes).
- In `V2.fbSend` (Claude build branch):
  - Reads existing `m` entries via `s.data().m`.
  - When `s.exists` and fewer than 50 entries exist, appends with `F.ref.update({m: {[k]: entry}})` as before.
  - When `s.exists` and 50+ entries already exist (or on a fresh document), writes the capped map via `F.ref.set({m: V2.fbCap(cur, k, entry)})`, sorting existing entries by date `d` ascending (stable sort preserves insertion order on same-day ties), keeping the newest 49, and appending the new entry (total ≤ 50).
  - Real `db` write failures still fall through to `catch (e)` and display `"Couldn't send. Try again in a moment."`, preserving the user's draft and re-enabling the button.

## Fail-First Proof & Local Checks (`[skip ci]`)

- **Before fix (`ca97d056`):**
  - `node experiments/feedback-cap-test.mjs` → exit code `1`, last line: `feedback-cap-test: 5 passed, 4 failed` (`2a` got 51, `2b` kept `k00`, `3` got 76, `4` count=60)
- **After fix:**
  - `node --check app/src/v2/pages/feedback.js` → exit code `0` (clean)
  - `node --check experiments/feedback-cap-test.mjs` → exit code `0` (clean)
  - `node experiments/feedback-cap-test.mjs` → exit code `0`, last line: `feedback-cap-test: 9 passed, 0 failed` (60 max-length sends capped at 50 entries, well under 262,144-byte artifact store limit)
  - `node experiments/feedback-worker-test.mjs` → exit code `0`, last line: `ALL PASSED`
  - `node app/test/v2-guard.mjs` → exit code `0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
- **Other suites (Playwright, CI):** not checked (no network; fake `db` unit tests cover all write/cap/failure paths; pushed with `[skip ci]`).
