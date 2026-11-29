# Maggi M56 — Mystery Gifts & Home gift band across 6 faked dates

- **Branch tested:** `origin/alt/hh-launch6` (`be8384f6`) built as public site (`site/`) with `origin/main` (`c4195282`) `out/` copied in.
- **Branch reported on:** `alt/maggi-m56-gifts-dates` (report + 24 screenshots in `docs/rebuild/test-runs/m56-shots/`).
- **Viewports:** `390x844` and `1440x900` across 6 faked UTC clocks (`12` runs on `/gifts` and `12` runs on `/`).
- **Errors:** `0` console errors and `0` uncaught page errors across all 24 page loads — checked (Playwright Chromium `pageerror` + `console` error listeners).

## Key findings for HH

1. **Blocking / launch note — `g-willow-outfit` is overwritten by `origin/main:out/post.json` on the live public site:**
   - `g-willow-outfit` (`Professor Willow Outfit Set`, `start: 2026-12-08T01:00:00Z`, `end: 2026-12-18T14:59:59Z`) exists in built-in `app/src/data/post.js:55` on `origin/alt/hh-launch6` (`be8384f6`), **not** in `origin/main:out/post.json` (which has only the 10 older gifts).
   - `V2.postTake` (`app/src/v2/pages/post-data.js:42-45`) merges built-in `B.news` into `c.news`, **but does not merge `B.gifts` into `c.gifts`**. As soon as `/data/post.json` loads on the public site, `POST.gifts` is replaced by `out/post.json`'s 10 gifts and `Professor Willow Outfit Set` never appears on any of the 6 dates (`Dec 8 02:00 UTC` still shows `2 to claim`, `10 gifts so far`, `All 10 Gifts`).
   - **Verified with built-in `POST` (`/data/post.json` returning 404):** Once `g-willow-outfit` is present in `POST.gifts` (either via refreshed `out/post.json` or by merging `B.gifts` in `V2.postTake`), all Willow transitions work cleanly: absent before start (`Nov 29`, `Dec 7`), live on `Dec 8 02:00 UTC` (`10 DAYS LEFT`, `Training Ticket ×10`, Home `All 11 Gifts`), and moved to Past on `Dec 18 15:00 UTC` (`ENDED DEC 18`).
2. **`10M1NTRNR` rollover works cleanly on both `/gifts` and Home:**
   - Live (`2 to claim`) through `Dec 31 23:00 UTC` (`last day to collect it` / `LAST DAY` on Home).
   - Ended on `Jan 1 00:30 UTC`: moves cleanly to Past (`ENDED DEC 31`), `/gifts` drops `2` → `1` live, and Home's gift band switches from `100 Quick Coupons / 10M1NTRNR` to `Vivillon Trainer Icon`.
3. **Minor note on `Dec 31 23:00 UTC`:** When `10M1NTRNR` has `< 1` day left (59m59s), the `/gifts` card badge correctly shows `last day to collect it`, while the top stat `days until one ends` jumps from `13` (on Dec 18) to `31` (counting `Vivillon Trainer Icon` instead of `10M1NTRNR`).

## Results — public site with `origin/main` `out/post.json` (checked in Chromium)

| Faked UTC clock | Viewport | Errors (gifts/home) | Live count | Top "days until one ends" | Willow visible | `10M1NTRNR` live | Home gift band | Shots |
|---|---:|---:|---:|---:|---|---|---|---|
| `2026-11-29T12:00:00Z` | 390 | 0 / 0 | 2 | 32 | No (overwritten by `out/post.json`) | Yes | `100 Quick Coupons` / `10M1NTRNR` (`32 DAYS LEFT`, `All 10 Gifts`) | `nov29_gifts_390.png`, `nov29_homeband_390.png` |
| `2026-11-29T12:00:00Z` | 1440 | 0 / 0 | 2 | 32 | No | Yes | `100 Quick Coupons` / `10M1NTRNR` (`32 DAYS LEFT`, `All 10 Gifts`) | `nov29_gifts_1440.png`, `nov29_homeband_1440.png` |
| `2026-12-07T12:00:00Z` | 390 | 0 / 0 | 2 | 24 | No | Yes | `100 Quick Coupons` / `10M1NTRNR` (`24 DAYS LEFT`, `All 10 Gifts`) | `dec07_gifts_390.png`, `dec07_homeband_390.png` |
| `2026-12-07T12:00:00Z` | 1440 | 0 / 0 | 2 | 24 | No | Yes | `100 Quick Coupons` / `10M1NTRNR` (`24 DAYS LEFT`, `All 10 Gifts`) | `dec07_gifts_1440.png`, `dec07_homeband_1440.png` |
| `2026-12-08T02:00:00Z` | 390 | 0 / 0 | 2 | 23 | No (expected live) | Yes | `100 Quick Coupons` / `10M1NTRNR` (`23 DAYS LEFT`, `All 10 Gifts`) | `dec08_gifts_390.png`, `dec08_homeband_390.png` |
| `2026-12-08T02:00:00Z` | 1440 | 0 / 0 | 2 | 23 | No (expected live) | Yes | `100 Quick Coupons` / `10M1NTRNR` (`23 DAYS LEFT`, `All 10 Gifts`) | `dec08_gifts_1440.png`, `dec08_homeband_1440.png` |
| `2026-12-18T15:00:00Z` | 390 | 0 / 0 | 2 | 13 | No (expected past) | Yes | `100 Quick Coupons` / `10M1NTRNR` (`13 DAYS LEFT`, `All 10 Gifts`) | `dec18_gifts_390.png`, `dec18_homeband_390.png` |
| `2026-12-18T15:00:00Z` | 1440 | 0 / 0 | 2 | 13 | No (expected past) | Yes | `100 Quick Coupons` / `10M1NTRNR` (`13 DAYS LEFT`, `All 10 Gifts`) | `dec18_gifts_1440.png`, `dec18_homeband_1440.png` |
| `2026-12-31T23:00:00Z` | 390 | 0 / 0 | 2 | 31 | No | Yes (`LAST DAY`) | `100 Quick Coupons` / `10M1NTRNR` (`LAST DAY`, `All 10 Gifts`) | `dec31_gifts_390.png`, `dec31_homeband_390.png` |
| `2026-12-31T23:00:00Z` | 1440 | 0 / 0 | 2 | 31 | No | Yes (`LAST DAY`) | `100 Quick Coupons` / `10M1NTRNR` (`LAST DAY`, `All 10 Gifts`) | `dec31_gifts_1440.png`, `dec31_homeband_1440.png` |
| `2027-01-01T00:30:00Z` | 390 | 0 / 0 | 1 | 30 | No | No (Past) | `Vivillon Trainer Icon` (`30 DAYS LEFT`, `All 10 Gifts`) | `jan01_gifts_390.png`, `jan01_homeband_390.png` |
| `2027-01-01T00:30:00Z` | 1440 | 0 / 0 | 1 | 30 | No | No (Past) | `Vivillon Trainer Icon` (`30 DAYS LEFT`, `All 10 Gifts`) | `jan01_gifts_1440.png`, `jan01_homeband_1440.png` |

## Results — built-in `POST` (`/data/post.json` blocked, 1440, checked in Chromium)

| Faked UTC clock | Willow state on `/gifts` | `10M1NTRNR` state | Home gift band |
|---|---|---|---|
| `2026-11-29T12:00:00Z` | Absent (pre-start) | Live (`32 days`) | `All 10 Gifts`, `100 Quick Coupons` (`32 DAYS LEFT`) |
| `2026-12-07T12:00:00Z` | Absent (pre-start) | Live (`24 days`) | `All 10 Gifts`, `100 Quick Coupons` (`24 DAYS LEFT`) |
| `2026-12-08T02:00:00Z` | **Live** (`10 DAYS LEFT`, `Sent Dec 8 · collect by Dec 18 · until 2:59 PM · also inside: Training Ticket ×10`) | Live (`23 days`) | `All 11 Gifts`, `100 Quick Coupons` (`23 DAYS LEFT`) |
| `2026-12-18T15:00:00Z` | **Past** (`Dec '26 Professor Willow Outfit Set EVENT GIFT, ended Dec 18`) | Live (`13 days`) | `All 11 Gifts`, `100 Quick Coupons` (`13 DAYS LEFT`) |
| `2026-12-31T23:00:00Z` | Past (`ENDED DEC 18`) | Live (`last day to collect it`) | `All 11 Gifts`, `100 Quick Coupons` (`LAST DAY`) |
| `2027-01-01T00:30:00Z` | Past (`ENDED DEC 18`) | **Past** (`ended Dec 31, 2026`) | `All 11 Gifts`, `Vivillon Trainer Icon` (`30 days`) |

## What was checked vs not checked

- **Checked:** `/gifts` and `/` at `390x844` and `1440x900` across all 6 faked UTC timestamps against `origin/alt/hh-launch6` (`be8384f6`) + `origin/main` `out/` (24 screenshots saved in `docs/rebuild/test-runs/m56-shots/`), plus built-in `POST` verification across all 6 dates with `/data/post.json` blocked, plus direct source inspection of `app/src/data/post.js:55`, `app/src/v2/pages/post-data.js:42-45`, and `origin/main:out/post.json`.
- **Not checked:** Code fix for `V2.postTake` or regenerating `out/post.json` (report-only job).
