# Job 102 — No New Date on Old Data in `update.mjs` and `official.mjs`

- **Date:** Sat Nov 28, 11:59 PM EST
- **Base:** `origin/alt/hh-batch5` (`174b2a4e`)
- **Branch:** `alt/gemini-job102`
- **Scope:** `(a)` `update.mjs` (+ local URL env overrides in `sources/victoryroad.mjs` and `sources/showdown-ots.mjs` for offline testing), `(b)` `official.mjs`, `(c)` `replays.mjs` untouched (`checked: git diff -- replays.mjs` is empty).

---

## Changes Made

1. **`update.mjs`**
   - Added `LIMITLESS_API` env override (`update.mjs:21`, default `'https://play.limitlesstcg.com/api'`) and fixed `GAP=0` handling (`process.env.GAP != null ? +process.env.GAP : 6500`).
   - Tracked `standingsFailed`, `pairingsFailed`, `freshPairings`, and `backupAdded` across the Limitless and backup fetch loops (`update.mjs:73-111`).
   - Computed `staleData = (primaryFailed && backupAdded === 0) || (todo.length > 0 && fetched === 0 && (standingsFailed > 0 || pairingsFailed > 0))` and `staleMatches = staleData || (pairingsFailed > 0 && freshPairings === 0)` (`update.mjs:179-180`).
   - When `staleData` / `staleMatches` is true:
     - Preserves the previous same-regulation `updated` timestamp (falling back to the newest real event date `last`) on `out/limitless.json` (`updated` + `tour.updated`), `out/meta_tour.json`, `out/teams.json`, and `out/matches.json` (`update.mjs:181-198,242-244,275,296-297`).
     - Logs a `::warning::` and records the failure in `out/skips.json` via `skip.mjs` (`update.mjs:185-191`) so `health.mjs` alerts on day 2.
2. **`official.mjs`**
   - Added `OFFICIAL_LQ` env override (`official.mjs:26`, default `'https://liquipedia.net/pokemon/api.php'`).
   - Tracked `pageErrors` (`official.mjs:145,163`) and `lqError` (`official.mjs:145,176`).
   - When `pageErrors > 0 || lqError`:
     - Preserves the previous same-regulation `out/official.json` `updated` timestamp (falling back to newest event date) instead of stamping `now.toISOString()` (`official.mjs:192-197`).
     - Logs a `::warning::` and records the partial outage in `out/skips.json` via `skip.mjs` (`official.mjs:198-202`).
3. **`sources/victoryroad.mjs` & `sources/showdown-ots.mjs`**
   - Added `VR_PAGES_URL` (`sources/victoryroad.mjs:6`) and `REPLAY_BASE` (`sources/showdown-ots.mjs:10`) env overrides so `BACKUP_SOURCES=1` outage tests hit a local closed port with zero real network.
4. **Fail-first test: `experiments/stale-date-test.mjs`**
   - Tests all 4 failure paths in isolated scratch workspaces using local HTTP servers and a closed local port (no real network):
     1. `update.mjs` path (a) — standings HTTP 500 outage
     2. `update.mjs` path (b) — `BACKUP_SOURCES=1` total outage serving cached data
     3. `official.mjs` — partial Victory Road event-page HTTP 500 outage
     4. `official.mjs` — Liquipedia closed-port outage

---

## Verification Results (Node-Only)

### Fail-First Proof (on unpatched `origin/alt/hh-batch5` `174b2a4e`)
- `timeout 300 node experiments/stale-date-test.mjs` -> `exit=1` | `stale-date-test: 4 FAILED` *(notably Case 3a proved `official.mjs` re-dated `out/official.json` to `2026-11-29T04:55:30.403Z` with `skipped=false`)*.

### After Fix (all node-only checks)
| Command | Exit | Exact Last Line |
|---|---|---|
| `timeout 300 node experiments/stale-date-test.mjs` | `0` | `stale-date-test: ALL PASSED` |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 462 scripts parse` |
| `timeout 300 node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` |
| `timeout 300 node experiments/health-md-switch-test.mjs` | `0` | `health-md-switch-test: ALL PASSED` |
| `timeout 300 node experiments/fetch-limits-test.mjs` | `0` | `fetch-limits-test: ALL PASSED` |
| `timeout 300 node experiments/replays-outage-test.mjs` | `0` | `replays-outage-test: all passed` |

- **Browser check skipped per standing rule:** `app/test/run.mjs` imports `{chromium} from 'playwright'` (`app/test/run.mjs:4,19`) -> **needs a browser check: HH/Maggi** (`node app/test/run.mjs`).
