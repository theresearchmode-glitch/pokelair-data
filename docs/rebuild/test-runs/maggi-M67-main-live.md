# Maggi M67 — Live `origin/main` (`e0d3f5a5`) browser check

- **Branch tested:** `origin/main` (`e0d3f5a5`, launch merge) public build (`node public-site.mjs site` with `origin/main`'s own `out/` data).
- **Branch reported on:** `alt/maggi-m67-main-live` (report + 8 screenshots of Home and Gifts at `390` & `1440`, day & night, in `docs/rebuild/test-runs/m67-shots/`).
- **Result:** **ALL 36 / 36 VIEWS PASS** — `0` page errors, `0` console errors, `0` `'undefined'`/`'NaN'`/`'Invalid Date'`, `0` horizontal scroll, and every expected number present across all 9 routes × `390` & `1440` × day & night — checked in Chromium.

## Route-by-route results (390 & 1440, day & night — 4 views per route)

| Route | Views | Errors | Bad text (`undefined`/`NaN`/`Invalid Date`) | H-scroll | Key live numbers present | Screenshots (`docs/rebuild/test-runs/m67-shots/`) | Status |
|---|---:|---:|---|---|---|---|---|
| `/` (Home) | 4 | `0` | None | No | `18,009` teams, `85/100` receipt, Reg M-D countdown | `home_{390,1440}_{day,night}.png` | **PASS** |
| `/pokemon/garchomp` | 4 | `0` | None | No | `#8 of 321`, Rating `92` | — | **PASS** |
| `/pokemon/kingambit` | 4 | `0` | None | No | `#3 of 321`, Rating `97` | — | **PASS** |
| `/pokemon/flapple` | 4 | `0` | None | No | `#314 of 321`, Rating `8` | — | **PASS** |
| `/team` (Score My Team / My Team) | 4 | `0` | None | No | `6 of 6`, Strength Score `91/100` | — | **PASS** |
| `/meta` | 4 | `0` | None | No | `18,009` tournament teams, `#1` Sneasler `97` | — | **PASS** |
| `/gifts` | 4 | `0` | None | No | `2` to claim, `32` days, `10` gifts so far | `gifts_{390,1440}_{day,night}.png` | **PASS** |
| `/track-record` | 4 | `0` | None | No | `29`, `31` events, `106` | — | **PASS** |
| `/how-it-works` | 4 | `0` | None | No | `18,009` tournament teams, `50,960` | — | **PASS** |

## What was checked vs not checked

- **Checked:** Public build of `origin/main` (`e0d3f5a5`) with its own `out/` data across all 9 routes at `390x844` and `1440x900`, day and night (`36` views), checking console/page errors, `undefined`/`NaN`/`Invalid Date`, horizontal scroll, live numbers, and capturing 8 screenshots of Home and Gifts.
- **Not checked:** Live production domain over external network (local static server of `origin/main` build only), code edits (report-only job).
