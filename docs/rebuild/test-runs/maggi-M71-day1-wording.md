# Maggi M71 — Kip 133 Reg M-D day-1 wording in the browser (`/speed` and `/calc` Step 4)

- **Branch tested:** `origin/alt/gemini-job133` (`f68b342e`) public build (`node public-site.mjs site-norm` with today's `origin/main` `out/`, and `site-md1` with exact `reg-guard.mjs` Reg M-D day-1 `data/*.json` shapes + faked clock `2026-12-02T03:00:00Z`).
- **Team loaded:** 6-Pokémon team (`Garchomp`, `Incineroar`, `Rillaboom`, `Sneasler`, `Kingambit`, `Whimsicott`) pre-seeded in `cc2.state`.
- **Branch reported on:** `alt/maggi-m71-day1-wording` (report + 16 screenshots in `docs/rebuild/test-runs/m71-shots/`).
- **Result:** **ALL 16 / 16 VIEWS PASS** — `0` console errors, `0` page errors, `0` `NaN`/`undefined`/`Invalid Date` across both Reg M-D day 1 and normal day, at `390` and `1440`, day and night — checked in Chromium.

## Results table (16 views, checked in Chromium)

| Mode | Route | Viewports & themes | Errors | Verified behaviour | Screenshots (`docs/rebuild/test-runs/m71-shots/`) | Status |
|---|---|---|---:|---|---|---|
| Reg M-D day 1 (`2026-12-02T03:00:00Z`) | `/speed` | 390 & 1440 × day & night (4) | `0` | No `"0 of the 0"` / `"moves first against 0 of the 0 here"` line; 6-Pokémon team renders cleanly; no `NaN`/`undefined` | `md1_speed_{390,1440}_{day,night}.png` | **PASS** |
| Reg M-D day 1 (`2026-12-02T03:00:00Z`) | `/calc` (Step 4) | 390 & 1440 × day & night (4) | `0` | Shows `"Top threats for Reg M-D appear after the next data refresh."` with no `0/0/0` (`0 down in one hit`) facts and no `OPEN THE KO BOARD.` button | `md1_calc_step4_{390,1440}_{day,night}.png` | **PASS** |
| Normal day (today's `origin/main` `out/`) | `/speed` | 390 & 1440 × day & night (4) | `0` | Unchanged: real `outspeeds XX%` threat shares render cleanly for the 6-Pokémon team | `norm_speed_{390,1440}_{day,night}.png` | **PASS** |
| Normal day (today's `origin/main` `out/`) | `/calc` (Step 4) | 390 & 1440 × day & night (4) | `0` | Unchanged: real KO/survive facts and `OPEN THE KO BOARD.` render cleanly (no day-1 refresh sentence) | `norm_calc_step4_{390,1440}_{day,night}.png` | **PASS** |

## What was checked vs not checked

- **Checked:** Public build of `origin/alt/gemini-job133` (`f68b342e`) with both Reg M-D day-1 shapes (`perf.json` carrying `reg: M-D`, empty `top: []` usage files, empty `teams`/`events`/`weekly`/`practice`/`track`, clock `2026-12-02T03:00:00Z`) and today's normal `origin/main` `out/` data on `/speed` and `/calc` Step 4 at `390x844` and `1440x900`, day and night (`16` screenshots saved).
- **Not checked:** Code changes (report-only job).
