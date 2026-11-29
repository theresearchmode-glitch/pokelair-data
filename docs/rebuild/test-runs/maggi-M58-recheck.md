# Maggi M58 — M57 fixes re-check + Reg M-D day-1 browser guards

- **Branch tested:** `origin/alt/hh-launch6` (`e24da78b`, containing `9e296ba9` M57 narrow-width fixes and `c990eb3c` Kip 117 Reg M-D day-1 guards).
- **Branch reported on:** `alt/maggi-m58-recheck` (report + 22 screenshots in `docs/rebuild/test-runs/m58-shots/`).
- **Result:** **ALL PASS** — `48 / 48` Home widths PASS (`0` fails, `0` errors) and `20 / 20` Reg M-D day-1 views PASS (`0` fails, `0` errors, `0` `Invalid Date`/`NaN`/`undefined`).

## Part 1: Home at 48 widths (43 M57 widths + 340, 359, 700, 740, 780), day theme (checked in Chromium)

- **Horizontal scroll:** `0 / 48` widths.
- **Receipt band text (`.f3-band`, `"Tournament ready"`) at `320–359`:** **PASS** — `scrollWidth === clientWidth` at every width (`w=320`: `122/122 px`; `w=340`: `142/142 px`; `w=359`: `161/161 px`; previously `118 > 105 px` at `w=320`). Screenshot: `docs/rebuild/test-runs/m58-shots/p1_w320_hero_fixed.png`.
- **Footer links/buttons inside viewport at `700–800` (and all 48 widths):** **PASS** — `0` elements out of bounds across `700, 720, 740, 760, 780, 800` and all other widths (`button.np-fsrcb` `"Sources and Credits"` now fits cleanly inside `720 px`; previously `right: 731 > 720`). Screenshot: `docs/rebuild/test-runs/m58-shots/p1_w720_footer_fixed.png`.
- **Receipt legend chips (`.f3-leg .f3-chip`):** `0` orphan chips across all 48 widths (hidden at `320–680`, `[9]` at `700–1240`, `[5, 4]` at `1280–1920`).
- **Console / page errors:** `0`.

| Key width | H-scroll | `.f3-band` (`Tournament ready`) sw / cw | Footer out-of-bounds | Legend rows | Status |
|---:|---|---|---:|---|---|
| 320 | No | `122 / 122` (fits) | `0` | hidden | **PASS** |
| 340 | No | `142 / 142` (fits) | `0` | hidden | **PASS** |
| 359 | No | `161 / 161` (fits) | `0` | hidden | **PASS** |
| 700 | No | `346 / 346` (fits) | `0` | `[9]` | **PASS** |
| 720 | No | `363 / 363` (fits) | `0` | `[9]` | **PASS** |
| 740 | No | `380 / 380` (fits) | `0` | `[9]` | **PASS** |
| 760 | No | `397 / 397` (fits) | `0` | `[9]` | **PASS** |
| 780 | No | `413 / 413` (fits) | `0` | `[9]` | **PASS** |
| 800 | No | `430 / 430` (fits) | `0` | `[9]` | **PASS** |
| 1440 | No | `143 / 143` (fits) | `0` | `[5, 4]` | **PASS** |

*(All other 38 widths in `360..1920` step 40 + `1366, 1536` also passed with `0` h-scroll, `0` footer out-of-bounds, `0` band overflow, `0` orphan chips, `0` errors.)*

## Part 2: Reg M-D day 1 in the browser (`site-md1` public build, checked in Chromium)

Built with `node public-site.mjs site-md1` after overriding:
- `out/track.json`: `{"v":1,"reg":"M-D","since":null,"last":null,"ev":[],"mons":[],"snaps":0}`
- `out/practice.json`: `{"reg":"M-D","opp":[],"rounds":[]}`
- `out/events.json`: `{"reg":"M-D","events":[]}`
- `out/weekly.json`: `{}`

| Route | Viewports & themes | Errors | `Invalid Date` / `NaN` / `undefined` | Empty-state / underdog | Screenshots (`docs/rebuild/test-runs/m58-shots/`) | Status |
|---|---|---:|---|---|---|---|
| `/track-record` | 390 & 1440 × day & night (4) | `0` | None | Clean collecting state (`META · THE RECEIPTS`) | `p2_track-record_{390,1440}_{day,night}.png` | **PASS** |
| `/how-it-works` | 390 & 1440 × day & night (4) | `0` | None | Clean full page (`META · SHOW OUR WORK`, no `Invalid Date`) | `p2_how-it-works_{390,1440}_{day,night}.png` | **PASS** |
| `/practice` | 390 & 1440 × day & night (4) | `0` | None | Underdog shown (`k-art` `/art/956.webp`, Espathra) + collecting message | `p2_practice_{390,1440}_{day,night}.png` | **PASS** |
| `/events` | 390 & 1440 × day & night (4) | `0` | None | Underdog shown (`k-art` `/art/956.webp`, Espathra) + collecting message | `p2_events_{390,1440}_{day,night}.png` | **PASS** |
| `/this-week` | 390 & 1440 × day & night (4) | `0` | None | Underdog shown (`k-art` `/art/956.webp`, Espathra — *"Today's underdog Espathra"*) | `p2_this-week_{390,1440}_{day,night}.png` | **PASS** |

## What was checked vs not checked

- **Checked:** Home day theme across 48 widths (`320..1920` step 40 + `340, 359, 700, 740, 780, 1366, 1440, 1536`) on `origin/alt/hh-launch6` (`e24da78b`) public build, plus `/track-record`, `/how-it-works`, `/practice`, `/events`, `/this-week` at `390` and `1440` (day & night) on the Reg M-D day-1 public build (`22` screenshots saved).
- **Not checked:** Code changes (report-only job).
