# Kip Job 132 — Code Review of Sky's S6 Fix (`origin/alt/sky-link-asset-check` `9b78fa1d`)

- **Date:** Sun Nov 29, 2026, 4:04 AM EST
- **Reviewed:** `origin/alt/sky-link-asset-check` (`9b78fa1d`) vs `origin/alt/hh-launch6` (`0f625bc8`)
- **Verdict:** **SAFE TO MERGE** with **1 MEDIUM** test-coverage gap and **3 LOW** tidy-ups (0 HIGH findings; no page loses a picture).

## Summary of Findings

| Severity | File:Line | One-line summary |
|---|---|---|
| **MEDIUM** | `experiments/public-link-asset-test.mjs:47-50, 176-184` | File-count check (`reportedCount === allFiles.length`) is tautological under `putFile`, and Check 4 promises `ITEM_IMG` verification in its comment (`// Check SPRITE_ID and ITEM_IMG`) but never checks `ITEM_IMG` (`art/items/*.webp`, `art-s/items/*.webp`). |
| **LOW** | `public-site.mjs:38` | `'491.webp'` (Darkrai mascot) is hardcoded in `keepArt` without a comment; any future non-roster numeric `<id>.webp` added to `art/` would be silently dropped unless also added here. |
| **LOW** | `public-site.mjs:36-37` | `sprSrc.match(/const SPRITE_ID = (\{[^\n]*?\});/)[1]` has no null guard — a formatting change throws an uncaught `TypeError` instead of calling `fail(...)`. |
| **LOW** | `experiments/public-link-asset-test.mjs:215-218` | Unused dead variable `meowLoaded` left in the Playwright section. |

## Direct Answers to HH's 3 Review Questions

1. **Could any page lose a picture? — No (`checked`).**
   - `app/src/app/15-visual-helpers.js:6`: ONLY change is `"Meowstic-F-Mega":10326` → `"Meowstic-F-Mega":10314` (verified by JSON-diffing `SPRITE_ID` across both branches).
   - `public-site.mjs:36-46`: ONLY files skipped by `keepArt` from `app/src/v2/art/` and `app/src/v2/art-s/` are `art/10326.webp` and `art-s/10326.webp` (`checked` in Node).
   - Both `art/10326.webp` and `art-s/10326.webp` are byte-for-byte SHA-256 identical to `art/10314.webp` and `art-s/10314.webp` (`checked` in Node).
   - All other files referencing `10326` (`app/src/app/71-manga.js`, `app/src/v2/art/meta.json`, `app/src/v2/art/crowd.json`) already contain the identical `"10314"` entry (`checked`).

2. **Could the file count test pass while a file is missing? — YES (`MEDIUM`, `checked` by reading `public-site.mjs:39` and `experiments/public-link-asset-test.mjs:47-50, 176-184`).**
   - **Input → Now → Should:** If `app/src/v2/art/items/` (or `art-s/items/`) were missing an item icon (or skipped by a bug), `putFile` in `public-site.mjs:39` only counts files it actually wrote, so `reportedCount === allFiles.length` still passes. Check 4 (`public-link-asset-test.mjs:176-184`) only checks `SPRITE_ID` (despite its line 176 comment saying `Check SPRITE_ID and ITEM_IMG`), and static HTML does not list item icons.
   - **Smallest fix:** In `experiments/public-link-asset-test.mjs` Check 4, also parse `ITEM_IMG` (or read `app/src/v2/art/items` / `app/src/v2/art-s/items` and check every `ITEM_IMG` value exists in `site/art/items/` and `site/art-s/items/`).

3. **Does anything shipped change? — Only as intended (`checked`).**
   - `site/art/10326.webp` and `site/art-s/10326.webp` are dropped (duplicates of `10314.webp`); `v2.js` and `pokemon/meowstic-f-mega.html` point to `10314.webp` instead (identical pixels).
   - `public-site.mjs` stdout file count drops to the true on-disk count (fixes double-counting of `art/items/*.webp` copied in both `copy(DIST, DIR)` and Step 3).
   - Nothing else shipped changes.

## Commands Run

1. `git diff --stat origin/alt/hh-launch6...origin/alt/sky-link-asset-check` → `4 files changed, 426 insertions(+), 6 deletions(-)` (`9b78fa1d`)
2. Pure-Node audit of `SPRITE_ID` diff, `keepArt` skipped files, SHA-256 duplicate hashes, and `git grep` references → `Meowstic-F-Mega: 10326 -> 10314`; skipped: `art/10326.webp` (matches `10314.webp`) & `art-s/10326.webp` (matches `10314.webp`); `71-manga.js` has identical `"10314"` contour.
3. `node experiments/public-link-asset-test.mjs` and `node experiments/public-site-test.mjs` → **needs a browser check: HH/Maggi** (both invoke `node public-site.mjs` without `--no-static`, which launches Playwright Chromium, and `public-link-asset-test.mjs` also imports `playwright` directly; not run on this machine per standing rule).
