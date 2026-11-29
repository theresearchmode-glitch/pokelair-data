# Job 107 — `fetch-ps-raw.mjs` for `gen-info-text.mjs` + `apply-dec2-patch` Cleanup + `launch-preflight` `post.json` Fix

- **Date:** Sun Nov 29, 12:29 AM EST
- **Base:** `origin/alt/hh-launch6` (`ae2fc3ed`)
- **Branch:** `alt/gemini-job107`

---

## Changes Made

1. **`experiments/fetch-ps-raw.mjs`**
   - Parses `experiments/gen-info-text.mjs` via `readGenSpec()` to extract `COMMIT` (`1242c1e2d9763ba5b85d33f13aecb89bae19ae3d`) and every file loaded via `rd()`/`table()`/`ppOf()` (`data/text/moves.ts`, `data/text/abilities.ts`, `data/text/items.ts`, `data/moves.ts`, `data/mods/champions/moves.ts`).
   - Downloads each from `https://raw.githubusercontent.com/smogon/pokemon-showdown/<COMMIT>/<path>` (overridable via `--commit <sha>` and `--base-url <url>` / `PS_RAW_BASE`) with `AbortSignal.timeout` (30s default) and retries (3 attempts, 1500ms backoff on 429/5xx/network error).
   - Saves into `--out <dir>` with `'/'` replaced by `'_'`. Exits `1` on any missing/failed file.
2. **`experiments/fetch-ps-raw-test.mjs`** (pure Node, local HTTP server + closed port, no real network)
   - Verifies `readGenSpec()`, all 5 expected `'_'`-flattened filenames + `--commit` override, HTTP 404 exit `1`, and closed-port exit `1`.
3. **`experiments/apply-dec2-patch.mjs`**
   - Dropped the stale `"fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2)"` log line (`apply-dec2-patch.mjs:191`).
4. **`experiments/launch-preflight.mjs` + `experiments/launch-preflight-test.mjs`** *(HH 12:19 AM follow-up)*
   - `out/post.json` uses `ran` for its 48h freshness check and checks `checked` separately: if `checked` is > 7 days old, logs a `WARNING` without triggering `NO-GO`.
   - Added cases `5a` (fresh `ran` + `checked` > 7d → warning, still `GO`) and `5b` (stale `ran` → `NO-GO`) to `experiments/launch-preflight-test.mjs`.

---

## Verification (Node-Only)

| Command | Exit | Exact Last Line |
|---|---|---|
| `timeout 300 node experiments/fetch-ps-raw-test.mjs` | `0` | `fetch-ps-raw-test: ALL PASSED` |
| `timeout 300 node experiments/launch-preflight-test.mjs` | `0` | `launch-preflight-test: ALL PASSED` |
| `timeout 300 node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 30 PASSED` |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 465 scripts parse` |
| `timeout 300 node experiments/fetch-ps-raw.mjs --out /tmp/ps-raw-j107` | `0` | `fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/ps-raw-j107` |
| `timeout 300 env PSDIR=/tmp/ps-raw-j107 node experiments/gen-info-text.mjs` | `0` | `PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore ?, Follow Me 20` |
| `git diff --exit-code app/src/data/info-text.js` | `0` | *(empty — 0 diff lines, byte-for-byte identical)* |
