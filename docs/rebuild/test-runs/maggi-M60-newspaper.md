# Maggi M60 — Home's news paper on phones + Dispatch page check

- **Branch tested:** `origin/alt/hh-launch6` (`1dc87cbf`, containing `38d74980` Home phone long lead headline `20px`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m60-newspaper` (report + 7 screenshots in `docs/rebuild/test-runs/m60-shots/`).
- **Lead headline tested:** Real Pokémon GO campaign headline (*"Announcing a Campaign Linked to Pokémon GO! You Can Get ..."*, 86 characters).
- **Result:** **ALL PASS** — Home's small news paper uses `20px` at all 9 widths (`320–440` and `700`, container `< 438px`) with `0` overflow, `0` horizontal scroll, and `0` console/page errors in both day and night themes; Dispatch (`/#news`) is unchanged (`26px` at `320–440`, `34px` at `700`).

## Home's small news paper (`.dp-lh.u`, checked in Chromium, day & night identical)

| Viewport | Themes | Paper width | Font size | Line count | Paper overflow | Page h-scroll | Errors | Screenshots |
|---:|---|---:|---:|---:|---|---|---:|---|
| 320 | day & night | `228 px` | `20px` | `7` | No | No | `0` | `home_paper_320_day.png`, `home_paper_320_night.png` |
| 340 | day & night | `248 px` | `20px` | `6` | No | No | `0` | — |
| 360 | day & night | `267 px` | `20px` | `5` | No | No | `0` | — |
| 375 | day & night | `282 px` | `20px` | `5` | No | No | `0` | — |
| 390 | day & night | `297 px` | `20px` | `5` | No | No | `0` | `home_paper_390_day.png`, `home_paper_390_night.png` |
| 414 | day & night | `321 px` | `20px` | `4` | No | No | `0` | — |
| 430 | day & night | `337 px` | `20px` | `4` | No | No | `0` | — |
| 440 | day & night | `347 px` | `20px` | `4` | No | No | `0` | `home_paper_440_day.png`, `home_paper_440_night.png` |
| 700 | day & night | `208 px` | `20px` | `8` | No | No | `0` | — |

*(At `700 px`, the two-column post room places the news paper at `208 px`, which is under `437.98 px`, so the container query applies `20px` cleanly with `0` overflow.)*

## Dispatch page (`/#news`, `.nw2-lh.u`, checked in Chromium, day & night identical)

| Viewport | Themes | Paper width | Font size | Line count | Paper overflow | Page h-scroll | Errors | Screenshot |
|---:|---|---:|---:|---:|---|---|---:|---|
| 320 | day & night | `273 px` | `26px` | `8` | No | No | `0` | — |
| 340 | day & night | `293 px` | `26px` | `8` | No | No | `0` | — |
| 360 | day & night | `313 px` | `26px` | `8` | No | No | `0` | — |
| 375 | day & night | `328 px` | `26px` | `7` | No | No | `0` | — |
| 390 | day & night | `343 px` | `26px` | `6` | No | No | `0` | `dispatch_390_day.png` |
| 414 | day & night | `367 px` | `26px` | `6` | No | No | `0` | — |
| 430 | day & night | `383 px` | `26px` | `5` | No | No | `0` | — |
| 440 | day & night | `393 px` | `26px` | `5` | No | No | `0` | — |
| 700 | day & night | `589 px` | `34px` | `4` | No | No | `0` | — |

## What was checked vs not checked

- **Checked:** Home (`/`) and Dispatch (`/#news`) at all 9 widths (`320, 340, 360, 375, 390, 414, 430, 440, 700`) in both day and night themes on `origin/alt/hh-launch6` (`1dc87cbf`), with the real Pokémon GO campaign lead headline; screenshots saved in `docs/rebuild/test-runs/m60-shots/`.
- **Not checked:** Code/CSS changes (report-only job).
