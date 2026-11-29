# Job 103 — Launch-Morning Go/No-Go Script (`experiments/launch-preflight.mjs`)

- **Date:** Sun Nov 29, 12:13 AM EST
- **Base:** `origin/alt/hh-batch5` (`037ff66a`)
- **Branch:** `alt/gemini-job103`

---

## Files Added

1. **`experiments/launch-preflight.mjs`**
   - Usage: `node experiments/launch-preflight.mjs [--site-dir=site] [--out-dir=out] [--skip-build] [--now=ISO]`
   - **(1) Build:** Runs `node public-site.mjs <site-dir>` (default `site`) unless `--skip-build` is passed.
   - **(2) Public site checks:**
     - `robots.txt`: verifies `User-agent: *`, `Allow: /`, no `Disallow: /`, and `Sitemap: https://nastyplot.org/sitemap.xml`.
     - `sitemap.xml`: prints total `<loc>` count and verifies every URL has a built `.html` page in `site/`.
     - `_headers`: verifies every `.html` file in `site/` is covered by a `Content-Security-Policy` rule and that every inline `<script>` (non-JSON, no `src=`) has its `'sha256-...'` hash in that CSP.
     - Stray files: rejects `page.html`, `test.html`, `*-test.html`, `*.map`, and `preview.json` anywhere in `site/`.
   - **(3) Data freshness:** Prints the age in hours of every `out/*.json` date/`updated` stamp (covering all 25 daily/periodic files from Job 100 + informational listing of any extra `out/*.json` with `updated`), flagging any missing, unreadable, or older than its `health.mjs` limit (in hours).
   - **(4) Verdict:** Prints `GO` (`exit 0`) or `NO-GO (N issue(s))` with all reasons (`exit 1`).
2. **`experiments/launch-preflight-test.mjs`** (pure Node, no browser)
   - Tests `--skip-build` on isolated temporary copies:
     1. Clean copy -> `GO` (`exit 0`)
     2. Stale `out/limitless.json` (`75.0h` > `48h` limit) -> `NO-GO` (`exit 1`)
     3. Stray `test.html`, `page.html`, `calc-test.html` in `site/` -> `NO-GO` (`exit 1`)
     4. Broken `robots.txt` (`Disallow: /`), missing sitemap page, missing inline CSP hash -> `NO-GO` (`exit 1`)

---

## Verification (Node-Only)

| Command | Exit | Exact Last Line |
|---|---|---|
| `timeout 300 node experiments/launch-preflight-test.mjs` | `0` | `launch-preflight-test: ALL PASSED` |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 463 scripts parse` |

- **Full end-to-end build run (`node experiments/launch-preflight.mjs` without `--skip-build`)** invokes `node public-site.mjs site` (which launches Playwright Chromium) -> **needs a browser check: HH/Maggi** (`node experiments/launch-preflight.mjs`).
