# Maggi M64 — iPad symmetry & alignment sweep (WebKit, day mode)

- **Branch tested:** `origin/alt/hh-launch6` (`e4d0d5c7`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Browser / devices:** Playwright **WebKit** on `iPad (gen 7)` portrait (`810x1080`) and `iPad Pro 11 landscape` (`1194x834`), day mode.
- **Branch reported on:** `alt/maggi-m64-ipad-symmetry` (report + all 46 full-page screenshots in `docs/rebuild/test-runs/m64-shots/`).
- **Baseline health:** **`0` page/console errors**, **`0` horizontal scroll**, **`0` text touching viewport edges** (`<= 3 px`) across all `46 / 46` views (`23` core routes × `2` iPad profiles).

## Notable symmetry & alignment findings (with exact pixel numbers, checked in WebKit)

| Route | Device | Container | Finding | Exact pixel numbers | Screenshot (`docs/rebuild/test-runs/m64-shots/`) |
|---|---|---|---|---|---|
| `/gifts` | iPad gen 7 portrait | `.gr2-parcels` | Two side-by-side equal-width parcels have uneven heights | `341 px` vs `297 px` (**44 px** diff; both `309 px` wide) | `gifts_ipad7_port.png` |
| `/gifts` | iPad Pro 11 landscape | `.gr2-parcels` | Two side-by-side equal-width parcels have uneven heights | `298 px` vs `252 px` (**46 px** diff; both `453 px` wide) | `gifts_ipadpro11_land.png` |
| `/build` | iPad gen 7 portrait | `.pl-read` | Two equal-width side-by-side columns have uneven heights | `192 px` vs `310 px` (**118 px** diff; both `313 px` wide) | `build_ipad7_port.png` |
| `/usage` | iPad gen 7 portrait | `.us-groups` (row 2) | Two equal-width side-by-side stat groups have uneven heights | `274 px` vs `129 px` (**145 px** diff; both `305 px` wide) | `usage_ipad7_port.png` |
| `/usage` | iPad Pro 11 landscape | `.gs-top` | Hero spotlight two equal-width columns have slight height diff | `467 px` vs `488 px` (**21 px** diff; both `485 px` wide) | `usage_ipadpro11_land.png` |
| `/meta` | iPad gen 7 portrait | `.rs-st` | Lone 13th tile on last row of 2-column S-tier grid | `rows=[2,2,2,2,2,2,1]`, `#13 Mega Staraptor` alone (`112 px` in `714 px` grid) | `meta_ipad7_port.png` |
| `/calc` | iPad gen 7 portrait | `.pc-board`, `.pc-five` | Center calc column taller than flanks; 5-button weather/terrain grids wrap `3 + 2` | `.pc-board`: `[211, 314, 211]` (**103 px** diff); `.pc-five`: `rows=[3,2]` (`253 px` in `506 px`) | `calc_ipad7_port.png` |
| `/calc` | iPad Pro 11 landscape | `.pc-sws.arn-sw` | 5-button switch grid wraps `3 + 2` | `rows=[3,2]` (`180 px` in `794 px`) | `calc_ipadpro11_land.png` |
| `/team` | iPad Pro 11 landscape | `.k-plan` | Left & right columns differ sharply in height | `667 px` vs `1187 px` (**520 px** diff; widths `485 px` vs `397 px`) | `team_ipadpro11_land.png` |
| `/test-run` | iPad Pro 11 landscape | `.dr-board.two` | Left & right columns differ sharply in height | `1843 px` vs `1064 px` (**779 px** diff; widths `558 px` vs `340 px`) | `test-run_ipadpro11_land.png` |
| `/this-week` | iPad Pro 11 landscape | `.wk2-wn` | Left & right columns differ in height | `511 px` vs `770 px` (**259 px** diff; widths `490 px` vs `392 px`) | `this-week_ipadpro11_land.png` |
| `/sets` | iPad Pro 11 landscape | `.gs-spot.ra-spot.lo-hero` | Spotlight two columns differ in height | `333 px` vs `451 px` (**118 px** diff; widths `240 px` vs `574 px`) | `sets_ipadpro11_land.png` |
| `/how-it-works` | iPad Pro 11 landscape | `.nplegend` | Legend grid leaves single items on trailing rows | `rows=[2,1,1]` (`453 px` in `954 px`) | `how-it-works_ipadpro11_land.png` |
| `/about`, `/privacy` | iPad Pro 11 landscape | `.abt-two` | Two-column layout differs in height | `1136 px` vs `1229 px` (**93 px** diff; widths `580 px` vs `322 px`) | `about_ipadpro11_land.png`, `privacy_ipadpro11_land.png` |

## Clean routes (0 errors, 0 h-scroll, 0 edge-touch, no major grid/column asymmetry)

- `/` (Home): Play/Read `6 + 6` tool cards, `3 + 3` sample-team spotlight, and side-by-side Mystery Gifts + Champions News are symmetric at both iPad orientations (`home_ipad7_port.png`, `home_ipadpro11_land.png`).
- `/battle`, `/types`, `/practice`, `/archetypes`, `/natures`, `/track-record`, `/winning-teams`, `/events`, `/speed`, `/pokemon`: clean layout, `0` errors, `0` h-scroll, `0` edge-touch (all screenshots saved in `docs/rebuild/test-runs/m64-shots/`).

## All 46 screenshots (`docs/rebuild/test-runs/m64-shots/`)

Every one of the 23 core sitemap routes has both `<slug>_ipad7_port.png` (`810x1080`) and `<slug>_ipadpro11_land.png` (`1194x834`) committed for HH's review (`home`, `team`, `build`, `battle`, `calc`, `speed`, `types`, `practice`, `test-run`, `meta`, `usage`, `sets`, `winning-teams`, `this-week`, `events`, `archetypes`, `natures`, `track-record`, `how-it-works`, `gifts`, `about`, `privacy`, `pokemon`).

## What was checked vs not checked

- **Checked:** All `23` core sitemap routes in WebKit on `iPad (gen 7)` portrait and `iPad Pro 11 landscape` in day mode on `origin/alt/hh-launch6` (`e4d0d5c7`): console/page errors, horizontal scroll, grid/flex row balance, side-by-side column height parity, horizontal gap uniformity, viewport edge-touch, and visual inspection of `home_ipadpro11_land.png`, `gifts_ipadpro11_land.png`, and `usage_ipadpro11_land.png`.
- **Not checked:** Night mode on iPad, `/pokemon/*` pages, CSS/layout changes (report-only job).
