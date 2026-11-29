# Kip Job 94 — Outbound Download Timeouts, Retries & Stale-File Audit (`alt/gemini-fetch-limits`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/claude/design6` (`0b283883`)
- **Branch:** `alt/gemini-fetch-limits` (`[skip ci]`)

## 1. Complete Audit Table (`*.mjs` and `sources/**`)

Checked via `git grep -nE "\bfetch\s*\(|\bpoliteFetch\s*\(|\bhttps?\.get\s*\(" -- '*.mjs' ':!app/**' ':!experiments/**' 'sources/**'`:

| File:Line | Mechanism | Timeout (before → after) | Retries (before → after) | On failure |
|---|---|---|---|---|
| `http.mjs:18` | `politeFetch` | Yes (`60s` `AbortSignal.timeout`) | Caller | Throws |
| `calendar.mjs:50` | raw `fetch()` | **NO → Yes (`30s` `AbortSignal.timeout`)** | **0 → 2 (network/429/5xx)** | Keeps previous `out/calendar.json` (old date), logs `::warning::`, exit `0` |
| `official.mjs:34` | raw `fetch()` | **NO → Yes (`60s` `AbortSignal.timeout`)** | 2 (429/5xx) → **2 (429/5xx + network/timeout)** | Keeps previous `out/official.json` (old date), logs `::warning::`, exit `0` |
| `sources.mjs:16` | `politeFetch` | Yes (`60s`) | 2 (429/5xx) → **2 (429/5xx + network/timeout)** | **BUG FIXED:** previously overwrote `out/sources.json` with a fresh `updated` date & empty `sdt`/`pika` on total outage; now keeps previous `out/sources.json` untouched, records `skip.mjs`, exits `1` |
| `ladder.mjs:9,11,22,37` | `politeFetch as fetch` | Yes (`60s`) | 0 (monthly; retries next day) | Throws / keeps previous `out/meta_ladder.json` |
| `md-watch.mjs:23` | `fetch` + `AbortController` | Yes | 0 (daily watcher) | Logs error, does not corrupt state |
| `post-news.mjs:80` | `politeFetch` | Yes (`60s`) | 0 (daily) | Keeps `post.js` & preserves old `ran` in `out/post.json`, exits `1` |
| `reg.mjs:12` | `fetch` + `AbortController` | Yes | 0 | Keeps existing `out/reg.json` |
| `replays.mjs:58` | `politeFetch` + `AbortController` | Yes | 4 (`getRetry`) | *(Audit H-4 already fixed by Maggi M20 on `alt/maggi-m20-replays`; left untouched here to avoid merge conflict)* |
| `update.mjs:37,120` | `politeFetch` | Yes (`60s` / `30s`) | 2–3 on 429/5xx | Keeps saved `data/` & `out/` |
| `sources/showdown-ots.mjs:49` | `politeFetch` | Yes (`60s`) | Handled by `fallback.mjs` | Adapter error caught & logged |
| `sources/victoryroad.mjs:80` | `politeFetch` | Yes (`60s`) | Handled by `fallback.mjs` | Adapter error caught & logged |

## 2. Fixes Implemented

1. **`calendar.mjs`:** Added `AbortSignal.timeout(30000)` + 2 retries on network/timeout/429/5xx (with `CAL_API`, `CAL_TIMEOUT_MS`, `CAL_RETRY_MS` env hooks for testing).
2. **`official.mjs`:** Added `AbortSignal.timeout(60000)` + network/timeout retries inside the existing 3-attempt loop (with `OFFICIAL_VR`, `OFFICIAL_TIMEOUT_MS`, `OFFICIAL_RETRY_MS` env hooks).
3. **`sources.mjs`:** Added network/timeout retries inside `get()`, and guarded `fs.writeFileSync(OUT_FILE, ...)` so when **both** `sdt` and `pika` fail, `out/sources.json` is kept untouched with its old `updated` date (and exits `1` after recording `skip.mjs`).

## 3. Local Verification (`experiments/fetch-limits-test.mjs` — hung socket + closed local port)

| Command | Exit | Exact Last Line |
|---|---:|---|
| `timeout 300 node experiments/fetch-limits-test.mjs` | `0` | `fetch-limits-test: ALL PASSED` (`1a` calendar hung socket aborted in `987ms`, `1b` closed port preserved; `2a` official hung socket aborted in `536ms`, `2b` closed port preserved; `3` sources total outage exited `1` and preserved old `updated` date) |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 444 scripts parse` |
