# Sky S12b — Meta, Usage, and Sets Verification on `origin/alt/hh-batch8` (`556c7ec32` / `594657800`)

What I'd need to know that I wasn't told: Nothing missing.

## 1. Branch & Scope

- **Branch / commit tested:** `origin/alt/hh-batch8` at `556c7ec32` (whose `app/` code is identical to `594657800`, scoping the `1100–1319.98px` spotlight facts rule to `.gs-sinfo .gs-facts:not(.us-facts)`) — checked (`git diff 594657800..556c7ec32 -- app/` is empty).
- **Build & command:**
  - `PUBLIC_SITE_ANYWHERE=1 node public-site.mjs /tmp/sky-s12b-site` (exit `0`, `1482 files`)
  - `node <scratch>/s12b-check.mjs /tmp/sky-s12b-site` (exit `0`)
  - Exact summary lines:
    ```text
    S12B_SUMMARY: views=156 (101s)
    BAD_VIEWS=0
    ```
  - Plain meaning: Across `/meta`, `/usage`, and `/sets` at all 13 widths (`360, 414, 768, 834, 1024, 1100, 1180, 1280, 1316, 1320, 1366, 1600, 1920`) in `day` and `night` themes across **both Chromium and WebKit** (`156` views total), `0` page errors, `0` horizontal scrollbars, `0` move-card overlaps, and `0` `.gs-facts` selector leaks or collisions occurred — checked (`s12b-results.json`).

---

## 2. Selector Scoping & Geometry Across `1024–1366` (`day` & `night`, Chromium + WebKit)

| Page | `.gs-facts` DOM Path | Matches `.gs-sinfo .gs-facts:not(.us-facts)`? | `1024` Layout & `<b>` Size | `1100–1316` Layout & `<b>` Size | `1320–1366` Layout & `<b>` Size | Min Visible Gap (`1100–1366`) | Overlaps / Clipping |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **`/meta`** | `.gs-sinfo > .gs-facts` | **`true`** (intended target) | `flex` `1` row (`[3]`), `22px` | `grid` `1` row (`[3]`), `17px` | `flex` `1` row (`[3]`), `22px` | `9.8px` (`1180`) / `12.0px` (`1100,1280,1316`) / `24.0px` (`1320,1366`) | `0` |
| **`/usage`** | `.gs-sinfo > .gs-facts.us-facts` | **`false`** (excluded by `:not(.us-facts)`) | `grid` `3` stacked rows (`[1+1+1]`), `34px` | `grid` `3` stacked rows (`[1+1+1]`), `26px` | `grid` `3` stacked rows (`[1+1+1]`), `26px` | Vertical stack (`40.0% Of teams` / `49.6% Win rate` / `97 S tier`) untouched | `0` |
| **`/sets`** | `.lo-id > .gs-facts` | **`false`** (excluded: parent is `.lo-id`, not `.gs-sinfo`) | `flex` `1` row (`[3]`), `15px` | `flex` `1` row (`[3]`), `17px` (`240px` wide) | `flex` `1` row (`[3]`), `17px` (`240px` wide) | `15.7px` across `1100–1366` (`18.1% Of teams`, `53.7% Win rate`, `100 Base Speed`) | `0` |

---

## 3. Screenshots (`12` PNGs, Visually Inspected)

All `1180` and `1280` `day` screenshots across Chromium and WebKit were captured in `docs/rebuild/test-runs/sky-s12b-shots/` and visually inspected — checked (`view_file`):

- **Meta (`1180` & `1280`):**
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-meta-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-meta-1280-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-meta-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-meta-1280-day.png`
- **Usage (`1180` & `1280`):**
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-usage-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-usage-1280-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-usage-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-usage-1280-day.png`
- **Sets (`1180` & `1280`):**
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-sets-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/chromium-sets-1280-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-sets-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12b-shots/webkit-sets-1280-day.png`

---

## 4. Bugs / Regressions Found

- **`0` bugs or regressions** across all 156 views — checked.

---

## 5. What Was Not Checked / Remaining Uncertainty

- **Behaviour suites (`489/489`) and `v2-overlap` (`day` + `night`):** Already checked in full on `d352a048e` in S12 (`856588211`); per HH's 7:33 AM / 7:37 AM notes, only the `.gs-facts` selector scope changed between `d352a048e` and `594657800` / `556c7ec32`, so only Meta, Usage, and Sets were re-run here (`489/489` behaviour was **not checked** a second time on `556c7ec32`).
