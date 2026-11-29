# Maggi M75 — Windows PC Chromium sweep (`1366x768`, `1536x864`, `1920x1080` with 17 px scrollbar + mouse wheel)

- **Branch tested:** `origin/alt/hh-batch7` (`d0bb8a9f`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Viewports (17 px Windows scrollbar subtracted):** `1349x768` (`1366x768`), `1519x864` (`1536x864`), and `1903x1080` (`1920x1080`), day theme.
- **Branch reported on:** `alt/maggi-m75-windows-pc` (report + 19 screenshots in `docs/rebuild/test-runs/m75-shots/`).
- **Scope:** All `23` core sitemap routes × `3` Windows sizes = `69` runs, scrolled top-to-bottom via repeated `page.mouse.wheel(0, 100)` steps.

## Result: **ALL 69 / 69 RUNS CLEAN**

- **Console / page errors:** `0 / 69` runs.
- **Horizontal scroll / right-edge cuts (with 17 px scrollbar):** `0 / 69` runs (`scrollWidth <= innerWidth`, `0` elements extending past `innerWidth`).
- **Mouse-wheel scroll (`page.mouse.wheel(0, 100)`):** `0` backward jumps, `0` stuck scrolls across all `69` runs.
- **Sticky / fixed header & sidebar overlaps:** `0` sticky-over-sibling overlaps, `0` sticky elements overlapping on top of the header.
  - *(Note on `/test-run`: `.dr-side` is a sticky right sidebar that naturally scrolls underneath the opaque fixed top header once it hits the bottom of its container, e.g. `top: 71` vs header bottom `76` at `y=1200` on `1349x768`; visually verified in `docs/rebuild/test-runs/m75-shots/test-run_1366_issue.png` — clean, header stays cleanly on top, no text clipped or covered.)*
- **First screen (`1366x768` & `1536x864`):** `h1` visible above the fold on all `23 / 23` routes; on Home (`home_1366_first.png`), the full hero + CTAs + `5+4` receipt legend + full receipt (`Gholdengo` through `85/100`) fit cleanly on the first screen at `1349x768`.

## Screenshots (`docs/rebuild/test-runs/m75-shots/`)

- First-screen screenshots at both `1349x768` (`1366`) and `1519x864` (`1536`) for `/`, `/team`, `/meta`, `/calc`, `/gifts`, `/battle`, `/build`, `/usage` (`16` PNGs).
- Bottom-scroll verification screenshots for `/test-run` at `1366`, `1536`, `1920` (`3` PNGs).

## What was checked vs not checked

- **Checked:** All `23` core sitemap routes at `1349x768`, `1519x864`, and `1903x1080` (Windows 17 px scrollbar emulated) in Chromium on `origin/alt/hh-batch7` (`d0bb8a9f`), scrolling top-to-bottom via `page.mouse.wheel(0, 100)`, checking errors, horizontal scroll, right-edge cuts, scroll jumps/sticking, sticky-element overlaps, and visually inspecting `home_1366_first.png` and `test-run_1366_issue.png`.
- **Not checked:** Native Windows OS compositor / Claude desktop Electron wrapper (Linux Chromium viewport emulation only), code changes (report-only job).
