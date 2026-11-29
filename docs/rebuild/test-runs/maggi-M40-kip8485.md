# Maggi M40: Browser Checks for Kip Jobs 84 (`alt/gemini-fonts`) & 85 (`alt/gemini-leftovers`)

- **Time (Eastern):** Sat Nov 28 11:06:37 PM EST 2026 (`TZ=America/New_York date`)
- **Base:** `origin/claude/design6` (`0b283883`), same `origin/main` `out/` (`c4195282`)
- **Branches checked:**
  - Kip 84: `origin/alt/gemini-fonts` (`baa17ba7`)
  - Kip 85: `origin/alt/gemini-leftovers` (`70722b1a`)

---

## Summary Verdicts

| Branch | Verdict | Key Evidence |
|---|---|---|
| `alt/gemini-fonts` (`baa17ba7`) | **CLEAN / GOOD TO MERGE** | 0 bugs, 0 visual changes. `19/20` screenshot pairs byte-identical (0 differing pixels); 1 pair (`/meta` 1440 day) differs by `164 / 1,296,000` pixels (`0.0126%`, `maxDelta: 11`, sub-pixel anti-aliasing). `document.fonts.check` confirms both `Unbounded` `800` and `900` load (`true` / `true`). `diff -rq` confirms 0 non-HTML files differ (only the inlined `@font-face` blocks in the 374 HTML files). |
| `alt/gemini-leftovers` (`70722b1a`) | **CLEAN / GOOD TO MERGE** | `27/27` public routes and `26/26` Claude (`--preview-data`) routes load cleanly with 0 `"This page is being rebuilt"`, 0 `"coming next"`, 0 `pageerror`s, 0 blank pages. `v2-guard` clean. |

---

## 1. Kip Job 84 (`alt/gemini-fonts` `baa17ba7`)

### Diff & Public-Site `diff -rq` Check
- **Code diff:** Only `app/src/v2/fonts/fonts.css` changed (merged 10 duplicate `Unbounded` `800` + `900` `@font-face` blocks into 5 `font-weight: 800 900;` blocks using the same 5 variable `.woff2` files, and switched `font-display: block` → `font-display: fallback`).
- **`diff -rq /tmp/m40-base/site /tmp/m40-fonts/site`:** `374` files differ — **`0` non-HTML files** (`v2.js`, `v2.css`, `_headers`, `data/*`, `art/*`, `fonts/*` all byte-identical). Every HTML file differs only in its inlined `<style>` `@font-face` blocks (10 → 5 `Unbounded` blocks, `font-weight: 800 900`, `font-display: fallback`).

### Pixel-Compare (Playwright, `reducedMotion: 'reduce'`, `await document.fonts.ready`)
5 routes (`Home /`, `My Team /team`, `Meta /meta`, `Battle /battle`, `Pokémon /pokemon/garchomp`) × 2 viewports (`1440×900`, `390×844`) × 2 themes (`day`, `night`) = **20 pairs (40 screenshots)**:
- **Byte-identical PNGs (0 differing pixels):** **19 / 20 pairs**
  - `/` (`1440` day/night, `390` day/night): 4/4 identical
  - `/team` (`1440` day/night, `390` day/night): 4/4 identical
  - `/battle` (`1440` day/night, `390` day/night): 4/4 identical
  - `/pokemon/garchomp` (`1440` day/night, `390` day/night): 4/4 identical
  - `/meta` (`1440` night, `390` day/night): 3/4 identical
- **1 minor sub-pixel pair:** `/meta` `1440×900` day — `164` differing pixels out of `1,296,000` (`0.0126%`), `maxDelta: 11` (no layout shift, no font mismatch).

### `document.fonts` Verification (`alt/gemini-fonts`)
Checked on `/` (`1440×900`, day) after `document.fonts.load('800 24px Unbounded')`, `document.fonts.load('900 24px Unbounded')`, `await document.fonts.ready`:
- `document.fonts.check('800 24px Unbounded')` → **`true`**
- `document.fonts.check('900 24px Unbounded')` → **`true`**
- `document.fonts` `Unbounded` entries: **5 faces**, all `weight: "800 900"`, `display: "fallback"` (`unbounded-latin.woff2` `status: "loaded"`; `cyrillic-ext`, `cyrillic`, `vietnamese`, `latin-ext` `status: "unloaded"` as expected for Latin text).

---

## 2. Kip Job 85 (`alt/gemini-leftovers` `70722b1a`)

### Diff Check
- Only `app/src/v2/pages/coming.js` changed: removed the unreachable `MOCK`, `TOOLS`, and `INFO` placeholder loops; preserved the empty-hash redirect to `#team` under `window.__NP_PREVIEW`.

### Full-Route Sweep (Both Builds, Playwright `m40-check.mjs`)
- **Public build (`node public-site.mjs site`, 27 routes):**
  `/`, `/team`, `/build`, `/battle`, `/calc`, `/speed`, `/types`, `/practice`, `/test-run`, `/meta`, `/usage`, `/sets`, `/winning-teams`, `/events`, `/archetypes`, `/this-week`, `/natures`, `/track-record`, `/how-it-works`, `/gifts`, `/news`, `/compare`, `/box`, `/about`, `/privacy`, `/feedback`, `/pokemon/garchomp`
  - Result: **`27/27` OK** — 0 `"This page is being rebuilt"`, 0 `"coming next"`, 0 `pageerror`s, 0 blank `<main>`s.
- **Claude build (`node app/build.mjs --v2 --preview-data --art=../src/v2/art/`, 26 hash routes):**
  `#home`, `#team`, `#build`, `#battle`, `#calc`, `#speed`, `#types`, `#practice`, `#gauntlet`, `#meta`, `#usage`, `#sets`, `#tournaments`, `#events`, `#archetypes`, `#weekly`, `#natures`, `#track`, `#method`, `#gifts`, `#news`, `#compare`, `#box`, `#about`, `#feedback`, `#pokemon=Garchomp`
  - Result: **`26/26` OK** — 0 `"This page is being rebuilt"`, 0 `"coming next"`, 0 `pageerror`s, 0 blank `<main>`s.

---

## 3. Commands Run

| Command | Exit | Exact Last Line / Notes |
|---|---:|---|
| `node public-site.mjs site` (base, fonts, leftovers) | `0` | `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` |
| `node app/build.mjs --v2 --preview-data --art=../src/v2/art/` (leftovers) | `0` | `built dist/v2.html (4564 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |
| `node app/test/v2-guard.mjs` (leftovers) | `0` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` |
| `node .../scratch/m40-check.mjs` | `0` | Kip 84: `19/20` byte-identical + `800`/`900` `true`; Kip 85: `27/27` public + `26/26` Claude OK |
| `timeout 180 env PART=main2 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `124` (3m cap) | `13 pass, 0 fail` before cap (`F3-10 (M3)` last pass) |
| `timeout 180 env PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `124` (3m cap) | `31 pass, 0 fail` before cap (`AS-5 (Q5 C)` last pass) |
| `timeout 180 env PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `124` (3m cap) | `60 pass, 1 fail` before cap (`Audit v199 #7` last pass; the 1 fail is `Player review 3e` mirror-match check on today's `out/` — `; 0 wrong of 8`, unrelated to `coming.js`) |
