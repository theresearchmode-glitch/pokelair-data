# Maggi M63 — Safari (WebKit iPhone 13) night sweep across all 23 core routes

- **Branch tested:** `origin/alt/hh-launch6` (`e4d0d5c7`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Browser / device:** Playwright **WebKit** with `devices["iPhone 13"]` (`390x664` viewport, 3x DPR), night mode (`localStorage["np2.theme"] = "night"`).
- **Branch reported on:** `alt/maggi-m63-safari-night` (report + 5 verification screenshots in `docs/rebuild/test-runs/m63-shots/`).
- **Result:** **ALL 23 / 23 CORE ROUTES PASS** — `0` page errors, `0` console errors, `0` 404 requests, `0` horizontal scroll, `0` empty boxes, `0` broken visible images, `0` visual defects found.

## Route-by-route table (all 23 core sitemap routes, checked in WebKit iPhone 13 night mode)

| Route | Errors | 404s | H-scroll | Empty boxes | Visible broken imgs | Doc height | Status |
|---|---:|---:|---|---|---:|---:|---|
| `/` | 0 | 0 | No | 0 | 0 | 7025 px | **PASS** |
| `/team` | 0 | 0 | No | 0 | 0 | 3730 px | **PASS** |
| `/build` | 0 | 0 | No | 0 | 0 | 3186 px | **PASS** |
| `/battle` | 0 | 0 | No | 0 | 0 | 1779 px | **PASS** |
| `/calc` | 0 | 0 | No | 0 | 0 | 2902 px | **PASS** |
| `/speed` | 0 | 0 | No | 0 | 0 | 2785 px | **PASS** |
| `/types` | 0 | 0 | No | 0 | 0 | 2724 px | **PASS** |
| `/practice` | 0 | 0 | No | 0 | 0 | 1583 px | **PASS** |
| `/test-run` | 0 | 0 | No | 0 | 0 | 2580 px | **PASS** |
| `/meta` | 0 | 0 | No | 0 | 0 (6 off-right lazy carousel imgs; #1–#5 verified in shot) | 2870 px | **PASS** |
| `/usage` | 0 | 0 | No | 0 | 0 | 3460 px | **PASS** |
| `/sets` | 0 | 0 | No | 0 | 0 | 3007 px | **PASS** |
| `/winning-teams` | 0 | 0 | No | 0 | 0 | 3094 px | **PASS** |
| `/this-week` | 0 | 0 | No | 0 | 0 | 4683 px | **PASS** |
| `/events` | 0 | 0 | No | 0 | 0 | 3142 px | **PASS** |
| `/archetypes` | 0 | 0 | No | 0 | 0 | 2206 px | **PASS** |
| `/natures` | 0 | 0 | No | 0 | 0 | 2510 px | **PASS** |
| `/track-record` | 0 | 0 | No | 0 | 0 | 3339 px | **PASS** |
| `/how-it-works` | 0 | 0 | No | 0 | 0 | 3209 px | **PASS** |
| `/gifts` | 0 | 0 | No | 0 | 0 | 2763 px | **PASS** |
| `/about` | 0 | 0 | No | 0 | 0 | 2716 px | **PASS** |
| `/privacy` | 0 | 0 | No | 0 | 0 | 2716 px | **PASS** |
| `/pokemon` | 0 | 0 | No | 0 | 0 | 8211 px | **PASS** |

## Verification screenshots (`docs/rebuild/test-runs/m63-shots/`)

- `home_iphone13_night.png` (visually inspected: clean)
- `meta_iphone13_night.png` (visually inspected: #1–#5 top-10 carousel crisp, clean)
- `team_iphone13_night.png`
- `natures_iphone13_night.png`
- `gifts_iphone13_night.png`

## What was checked vs not checked

- **Checked:** All `23` core sitemap routes in WebKit `iPhone 13` night mode on `origin/alt/hh-launch6` (`e4d0d5c7`): page/console errors, HTTP 4xx/5xx responses, horizontal scroll, empty boxes, visible images, and visual inspection of `home_iphone13_night.png` and `meta_iphone13_night.png`.
- **Not checked:** The 343 `/pokemon/*` pages (out of scope for M63), code changes (report-only job).
