# Kip Job 84 — Fonts: No Invisible Headlines on Slow Phones (`alt/gemini-fonts`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/claude/design6` (`0b283883`)
- **Branch:** `alt/gemini-fonts`

## 1. Audit Verification (`checked (file inspection + sha256sum)`)

Checked `app/src/v2/fonts/fonts.css` and `app/src/v2/fonts/*.woff2`:
- Confirmed: all 10 `Unbounded` `@font-face` blocks used `font-display: block` (hiding headlines for up to 3s on slow phones).
- Confirmed: blocks 1–5 (`font-weight: 800`) and blocks 6–10 (`font-weight: 900`) referenced the **exact same 5 variable `.woff2` files** (`unbounded-cyrillic-ext.woff2`, `unbounded-cyrillic.woff2`, `unbounded-vietnamese.woff2`, `unbounded-latin-ext.woff2`, `unbounded-latin.woff2`) with identical `unicode-range` values.
- Confirmed: metric-matched `'Unbounded Fallback'` (`size-adjust: 124%; ascent-override: 62%; descent-override: 17%; line-gap-override: 0%`) is already defined in `fonts.css` and already second in `--u` in `app/src/v2/css/tokens.css:65`.

## 2. Change (`app/src/v2/fonts/fonts.css`)

- Merged the 10 duplicate `Unbounded` `@font-face` blocks (`800` + `900`) into **5 blocks** (one per `.woff2` file) with `font-weight: 800 900;`.
- Changed `font-display: block;` to `font-display: fallback;` on all 5 `Unbounded` blocks (100ms block period, 3s swap window, falling back to metric-matched `'Unbounded Fallback'` if slow so headlines are never invisible for 3s and never shift late).
- Kept `'Instrument Sans'`, `'Unbounded Fallback'`, and `'Instrument Sans Fallback'` unchanged.

## 3. Built Output Verification (`checked (node grep on app/dist/v2.html)`)

From `app/dist/v2.html` built by `node app/build.mjs --v2 --preview-data`:
- Total `@font-face` blocks: **9** (was 14)
- `'Instrument Sans'`: 2 blocks (`weight: 400 700`, `display: swap`, `instrument-sans-latin-ext.woff2` + `instrument-sans-latin.woff2`)
- `'Unbounded'`: 5 blocks (`weight: 800 900`, `display: fallback`, one each for `cyrillic-ext`, `cyrillic`, `vietnamese`, `latin-ext`, `latin`)
- `'Unbounded Fallback'`: present (`weight: 100 900`, `local('Arial Bold')`)
- `'Instrument Sans Fallback'`: present (`weight: 100 900`, `local('Arial')`)
- `font-display: block` count: **0**

## 4. Local Checks

| Command | Exit | Exact Last Line |
|---|---:|---|
| `timeout 300 node experiments/syntax-check.mjs > /tmp/k84-syn.log 2>&1` | `0` | `syntax-check: all 444 scripts parse` |
| `timeout 300 node app/build.mjs --v2 --preview-data > /tmp/k84-bld.log 2>&1` | `0` | `built dist/v2.html (4455 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |

## 5. Browser Checks Handed Off

- **needs a browser check: pixel compare before/after (Maggi)** — screenshot pixel diff of Home (`/`), My Team (`/team`), Meta (`/meta`) at `1440` and `390`, light and night, after `document.fonts.ready`, plus `SPEED_DIST=site node experiments/page-speed-check.mjs` (to confirm Fast 3G CLS stays `< 0.1` on `/pokemon`).
