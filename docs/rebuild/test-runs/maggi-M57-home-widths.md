# Maggi M57 — Home at 43 odd widths (320 to 1920 step 40 + 1366, 1440, 1536)

- **Branch tested:** `origin/alt/hh-launch6` (`a3cb5bb3`) public build (`node public-site.mjs`, with `origin/main` `out/`).
- **Route & theme:** Home (`/`), day theme, Playwright Chromium (`height: 900`, `reducedMotion: reduce`).
- **Widths checked:** 43 widths (`320..1920` in 40 px steps, plus `1366`, `1440`, `1536`).
- **Errors:** `0` console errors and `0` uncaught page errors across all 43 widths — checked.

## Summary

- **Horizontal scroll:** `0 / 43` widths (`documentElement.scrollWidth <= window.innerWidth` at every width).
- **Receipt legend orphan chip (`.f3-leg .f3-chip`):** `0 / 43` widths:
  - `320..680`: `.f3-leg` is hidden (`display: none`).
  - `720..1240`: all 9 chips sit on 1 row (`[9]`).
  - `1280..1920` (including `1366, 1440, 1536`): chips wrap as `[5, 4]` (no chip alone on a line).
- **Text overflow / box bleed:** **2 real failures** found across the 43 widths:
  1. **`w=320`:** `.f3-band` (`Strength Score / Tournament ready`) — `Tournament ready` overflows its `105 px` box (`scrollWidth: 118`, `clientWidth: 105`, `+13 px`). Screenshot: `docs/rebuild/test-runs/m57-shots/fail_w320_hero_f3band.png`.
  2. **`w=720`:** footer `button.np-fsrcb` (`Sources and Credits`) extends `11 px` past the right edge of the viewport (`rect.left: 592`, `rect.right: 731`, `innerWidth: 720`). Screenshot: `docs/rebuild/test-runs/m57-shots/fail_w720_footer_fsrcb.png`.
  - *(Note: `.np-nav a` for `Build` and `Meta` at `w=720..1920` reported `scrollWidth: 40/41` vs `clientWidth: 36/37`, but direct `Range.getBoundingClientRect()` confirmed `textW === rectW` (`36/37 px`) with `overflow: visible` — no text overflow, not a failure.)*
- **First screen (`.f3-hero`) height:** `986–1159 px` at `320..680`, `1502–1553 px` at `720..1240` (single-column tablet layout before the 1280 split), and `824 px` (`bottom: 900 px`) at `1280..1920`.

## Width-by-width table (all 43 widths, checked in Chromium)

| Width | H-scroll | First screen (`.f3-hero`) height / bottom | Total doc height | Receipt legend rows | Orphan chip | Text overflow / box bleed | Status |
|---:|---|---:|---:|---|---|---|---|
| 320 | No | 1159 px / 1219 px | 8021 px | hidden (`display:none`) | No | `.f3-band` "Tournament ready" (sw 118 > cw 105) | **FAIL** |
| 360 | No | 1067 px / 1127 px | 7683 px | hidden (`display:none`) | No | None | PASS |
| 400 | No | 986 px / 1046 px | 7210 px | hidden (`display:none`) | No | None | PASS |
| 440 | No | 1052 px / 1112 px | 7072 px | hidden (`display:none`) | No | None | PASS |
| 480 | No | 1054 px / 1114 px | 7001 px | hidden (`display:none`) | No | None | PASS |
| 520 | No | 1029 px / 1089 px | 6915 px | hidden (`display:none`) | No | None | PASS |
| 560 | No | 1004 px / 1064 px | 6917 px | hidden (`display:none`) | No | None | PASS |
| 600 | No | 1005 px / 1065 px | 6867 px | hidden (`display:none`) | No | None | PASS |
| 640 | No | 987 px / 1047 px | 6796 px | hidden (`display:none`) | No | None | PASS |
| 680 | No | 988 px / 1048 px | 6744 px | hidden (`display:none`) | No | None | PASS |
| 720 | No | 1543 px / 1619 px | 6273 px | `[9]` | No | `button.np-fsrcb` "Sources and Credits" (right 731 > 720) | **FAIL** |
| 760 | No | 1502 px / 1578 px | 6143 px | `[9]` | No | None | PASS |
| 800 | No | 1503 px / 1579 px | 6135 px | `[9]` | No | None | PASS |
| 840 | No | 1504 px / 1580 px | 6025 px | `[9]` | No | None | PASS |
| 880 | No | 1505 px / 1581 px | 5961 px | `[9]` | No | None | PASS |
| 920 | No | 1519 px / 1595 px | 5959 px | `[9]` | No | None | PASS |
| 960 | No | 1524 px / 1600 px | 5968 px | `[9]` | No | None | PASS |
| 1000 | No | 1528 px / 1604 px | 5981 px | `[9]` | No | None | PASS |
| 1040 | No | 1532 px / 1608 px | 5902 px | `[9]` | No | None | PASS |
| 1080 | No | 1536 px / 1612 px | 5927 px | `[9]` | No | None | PASS |
| 1120 | No | 1541 px / 1617 px | 5475 px | `[9]` | No | None | PASS |
| 1160 | No | 1545 px / 1621 px | 5430 px | `[9]` | No | None | PASS |
| 1200 | No | 1549 px / 1625 px | 5512 px | `[9]` | No | None | PASS |
| 1240 | No | 1553 px / 1629 px | 5497 px | `[9]` | No | None | PASS |
| 1280 | No | 824 px / 900 px | 3851 px | `[5,4]` | No | None | PASS |
| 1320 | No | 824 px / 900 px | 3848 px | `[5,4]` | No | None | PASS |
| 1360 | No | 824 px / 900 px | 3790 px | `[5,4]` | No | None | PASS |
| 1366 | No | 824 px / 900 px | 3797 px | `[5,4]` | No | None | PASS |
| 1400 | No | 824 px / 900 px | 4040 px | `[5,4]` | No | None | PASS |
| 1440 | No | 824 px / 900 px | 4034 px | `[5,4]` | No | None | PASS |
| 1480 | No | 824 px / 900 px | 4045 px | `[5,4]` | No | None | PASS |
| 1520 | No | 824 px / 900 px | 4060 px | `[5,4]` | No | None | PASS |
| 1536 | No | 824 px / 900 px | 4048 px | `[5,4]` | No | None | PASS |
| 1560 | No | 824 px / 900 px | 4057 px | `[5,4]` | No | None | PASS |
| 1600 | No | 824 px / 900 px | 4072 px | `[5,4]` | No | None | PASS |
| 1640 | No | 824 px / 900 px | 4092 px | `[5,4]` | No | None | PASS |
| 1680 | No | 824 px / 900 px | 4107 px | `[5,4]` | No | None | PASS |
| 1720 | No | 824 px / 900 px | 4100 px | `[5,4]` | No | None | PASS |
| 1760 | No | 824 px / 900 px | 4052 px | `[5,4]` | No | None | PASS |
| 1800 | No | 824 px / 900 px | 4068 px | `[5,4]` | No | None | PASS |
| 1840 | No | 824 px / 900 px | 4077 px | `[5,4]` | No | None | PASS |
| 1880 | No | 824 px / 900 px | 4081 px | `[5,4]` | No | None | PASS |
| 1920 | No | 824 px / 900 px | 4081 px | `[5,4]` | No | None | PASS |

## What was checked vs not checked

- **Checked:** Home (`/`) day theme at all 43 widths (`320..1920` step 40 + `1366, 1440, 1536`) on `origin/alt/hh-launch6` (`a3cb5bb3`) public build; horizontal scroll, element overflow/viewport bleed, `.f3-leg .f3-chip` row wrapping, `.f3-hero` height/bottom, and failure screenshots.
- **Not checked:** Night theme or non-Home routes (out of scope for M57), CSS fixes (report-only job).
