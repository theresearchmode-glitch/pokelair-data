# Maggi M74 — iPad in night mode (WebKit, 23 core routes × portrait & landscape)

- **Branch tested:** `origin/alt/hh-batch7` (`f3a1237e`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Browser / devices:** Playwright **WebKit** on `iPad (gen 7)` portrait (`810x1080`) and `iPad Pro 11 landscape` (`1194x834`), **night mode** (`localStorage["np2.theme"] = "night"`).
- **Branch reported on:** `alt/maggi-m74-ipad-night` (report + all 46 full-page night-mode screenshots in `docs/rebuild/test-runs/m74-shots/`).
- **Baseline health:** **`0` page/console errors**, **`0` horizontal scroll**, **`0` text touching viewport edges** (`<= 3 px`), and **`0` night-only readability defects** across all `46 / 46` views (`home_ipadpro11_land.png`, `gifts_ipadpro11_land.png`, and `meta_ipad7_port.png` visually inspected: all crisp and readable).

## Symmetry & alignment findings in night mode (identical geometry to M64 day mode, checked in WebKit)

| Route | Device | Container | Finding | Exact pixel numbers | Screenshot (`docs/rebuild/test-runs/m74-shots/`) |
|---|---|---|---|---|---|
| `/gifts` | iPad gen 7 portrait | `.gr2-parcels` | Two equal-width side-by-side parcels have uneven heights | `341 px` vs `297 px` (**44 px** diff; both `309 px` wide) | `gifts_ipad7_port.png` |
| `/gifts` | iPad Pro 11 landscape | `.gr2-parcels` | Two equal-width side-by-side parcels have uneven heights | `298 px` vs `252 px` (**46 px** diff; both `453 px` wide) | `gifts_ipadpro11_land.png` |
| `/meta` | iPad gen 7 portrait | `.rs-st` | Lone 13th S-tier card (`#13 Mega Staraptor`) on trailing row | `6 + 6 + 1` visual rows (`112 px` card in `714 px` grid) | `meta_ipad7_port.png` |
| `/build` | iPad gen 7 portrait | `.pl-read` | Two equal-width side-by-side columns have uneven heights | `192 px` vs `310 px` (**118 px** diff; both `313 px` wide) | `build_ipad7_port.png` |
| `/usage` | iPad gen 7 portrait | `.us-groups` (row 2) | Two equal-width side-by-side stat groups have uneven heights | `274 px` vs `129 px` (**145 px** diff; both `305 px` wide) | `usage_ipad7_port.png` |
| `/usage` | iPad Pro 11 landscape | `.gs-top` | Hero spotlight two equal-width columns differ slightly | `467 px` vs `488 px` (**21 px** diff; both `485 px` wide) | `usage_ipadpro11_land.png` |
| `/calc` | iPad gen 7 portrait | `.pc-board`, `.pc-five` | Center calc column taller than flanks; 5-button grids wrap `3 + 2` | `.pc-board`: `[211, 314, 211]` (**103 px** diff); `.pc-five`: `rows=[3,2]` | `calc_ipad7_port.png` |
| `/calc` | iPad Pro 11 landscape | `.pc-sws.arn-sw` | 5-button switch grid wraps `3 + 2` | `rows=[3,2]` (`180 px` in `794 px`) | `calc_ipadpro11_land.png` |
| `/team` | iPad Pro 11 landscape | `.k-plan` | Left & right columns differ in height | `667 px` vs `1187 px` (**520 px** diff; `485 px` vs `397 px`) | `team_ipadpro11_land.png` |
| `/test-run` | iPad Pro 11 landscape | `.dr-board.two` | Left & right columns differ in height | `1843 px` vs `1064 px` (**779 px** diff; `558 px` vs `340 px`) | `test-run_ipadpro11_land.png` |
| `/this-week` | iPad Pro 11 landscape | `.wk2-wn` | Left & right columns differ in height | `511 px` vs `770 px` (**259 px** diff; `490 px` vs `392 px`) | `this-week_ipadpro11_land.png` |
| `/sets` | iPad Pro 11 landscape | `.gs-spot.ra-spot.lo-hero` | Spotlight two columns differ in height | `333 px` vs `451 px` (**118 px** diff; `240 px` vs `574 px`) | `sets_ipadpro11_land.png` |
| `/how-it-works` | iPad Pro 11 landscape | `.nplegend` | Legend grid leaves single items on trailing rows | `rows=[2,1,1]` (`453 px` in `954 px`) | `how-it-works_ipadpro11_land.png` |
| `/about`, `/privacy` | iPad Pro 11 landscape | `.abt-two` | Two-column layout differs in height | `1136 px` vs `1229 px` (**93 px** diff; `580 px` vs `322 px`) | `about_ipadpro11_land.png`, `privacy_ipadpro11_land.png` |

## All 46 night-mode screenshots (`docs/rebuild/test-runs/m74-shots/`)

Every one of the 23 core sitemap routes has both `<slug>_ipad7_port.png` (`810x1080`) and `<slug>_ipadpro11_land.png` (`1194x834`) committed in night mode for HH's review.

## What was checked vs not checked

- **Checked:** All `23` core sitemap routes in WebKit on `iPad (gen 7)` portrait and `iPad Pro 11 landscape` in night mode on `origin/alt/hh-batch7` (`f3a1237e`): console/page errors, horizontal scroll, grid/column symmetry with pixel measurements, viewport edge-touch, and visual inspection of `home_ipadpro11_land.png`, `gifts_ipadpro11_land.png`, and `meta_ipad7_port.png`.
- **Not checked:** `/pokemon/*` pages (checked in M62 across all 18 types), CSS/layout changes (report-only job).
