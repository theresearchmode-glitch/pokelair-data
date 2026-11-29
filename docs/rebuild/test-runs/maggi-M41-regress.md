# Maggi M41: Regression Re-Run of M34 + M36 + Home 390 Height + Receipt Chips on `origin/alt/hh-followup` (`0f8374f3`)

- **Time (Eastern):** Sat Nov 28 11:14:59 PM EST 2026 (`TZ=America/New_York date`)
- **Target commit:** `origin/alt/hh-followup` `0f8374f3` (built with `origin/main` `out/` `c4195282`, `node app/build.mjs --v2 --preview-data --art=../src/v2/art/`)
- **Code changes:** None (report-only; the 1 failing check is a layout height cap for HH).

---

## Summary Verdict

| Check | Result | Details |
|---|---|---|
| **M36 (`axe-core` WCAG 2.0–2.2 AA, 104 sweeps)** | **PASS (`0` violations)** | All 26 routes × `390` & `1440` × `day` & `night` = `104/104` clean! Every prior M36 item (`#box dl.mb-nums`, `.f3-stamp`, `#box strong`) is fixed. |
| **M34 Layout Sweep (520 states)** | **PASS (`0` h-scroll, `0` real clipped text)** | `26` routes × `10` widths (`320..1920`) × `day/night`: `0` horizontal scroll, `0` real clipped text (all 46 hits are `cw=1` screen-reader-only headings/labels), same 4 minor right-edge overhangs as M34 (no new regressions). |
| **Home receipt two-type chips vs bar (`320–430`)** | **PASS (`0` overlaps)** | `9` chips tested per width across `320, 340, 360, 375, 390, 404, 414, 430` × `day/night` (`144` checks): `0` overlaps; minimum clearance `3.0 px` at `320–340`, `6.2 px` at `360`, `24.8 px` at `390`, `49.6 px` at `430`. |
| **Home at `390×844` height (`<= 7.95` screens, `v2-minors` HQ check)** | **FAIL (`7.98` screens, `+23 px` over cap)** | Exact `v2-minors.mjs:664` `hq()` context (`390×844`, `isMobile: true`, `hasTouch: true`, `reducedMotion: 'reduce'`, `cc2.welcomed='"1"'`, `.sdp-nw` removed): `scrollHeight = 6733 px` = **`7.98` screens** (`7.95 × 844 = 6709.8 px`; **23 px over limit**). |

---

## 1. Home `390×844` Height (`v2-minors.mjs:664` HQ Check) — **FAIL**

Checked in Playwright matching `v2-minors.mjs:523,664` (`viewport: 390×844`, `isMobile: true`, `hasTouch: true`, `reducedMotion: 'reduce'`, `window.__PL_TEST = 1`, `localStorage['cc2.welcomed'] = '"1"'`, `#main .sdp-nw` removed):
- `document.documentElement.scrollHeight`: **`6733 px`**
- `screens` (`+(h / 844).toFixed(2)`): **`7.98`** (limit: **`7.95`** → `6709.8 px`)
- Section breakdown inside `#main`: `.f3-home` = `1022 px`, `.sd` = `5281 px` (plus header/footer/data note = `430 px`).
- Without `isMobile: true` (desktop scrollbar context): `6838 px` (`8.10` screens).
- **Action for HH:** Trim ~24+ px on phone Home (390) or update the `7.95` cap in `v2-minors.mjs:669` before CI runs `v2-minors`.

---

## 2. Home Receipt Two-Type Chips vs Bar (`320–430`) — **PASS**

Checked in Playwright across `day` and `night` at 8 widths (`320, 340, 360, 375, 390, 404, 414, 430`), inspecting all `9` `.f3-t` chips against each row's `.f3-bar`:

| Width | Chips | Overlaps | Min vertical gap (stacked) | Min horizontal gap (beside bar) |
|---:|---:|---:|---:|---:|
| `320` | 9 | **0** | `3.0 px` | `3.0 px` |
| `340` | 9 | **0** | `3.0 px` | `16.8 px` |
| `360` | 9 | **0** | — | `6.2 px` |
| `375` | 9 | **0** | — | `15.5 px` |
| `390` | 9 | **0** | — | `24.8 px` |
| `404` | 9 | **0** | — | `33.5 px` |
| `414` | 9 | **0** | — | `39.7 px` |
| `430` | 9 | **0** | — | `49.6 px` |

---

## 3. M34 Layout Sweep (520 States: 26 Routes × 10 Widths × Day/Night) — **PASS**

- **Horizontal scroll (`scrollWidth > innerWidth + 1`):** **`0 / 520`** states.
- **Real clipped text:** **`0 / 520`** states (all 46 raw hits are `clientWidth === 1` screen-reader-only headings/labels on `#team`, `#meta`, `#track`, `#gifts`).
- **Right-edge overhang (`29` state hits across 4 routes — unchanged from M34, 0 new regressions):**
  - `#home`: `.sds-herd` decorative overflow-clipped hero herd (`320..1920`, day/night, 20 states)
  - `#gauntlet`: `.dr-oh` (`320, 360, 390`, day/night, 6 states)
  - `#meta`: `.k-more-l.u` (`320`, day/night, `right: 328`, 2 states)
  - `#weekly`: `b.u` (`1024`, `right: 1027`, 1 state)

---

## 4. M36 `axe-core` WCAG 2.0–2.2 AA Sweep (104 Sweeps) — **PASS**

Injected `axe-core` (installed in `/tmp/m41-axe`, not in repo `package.json`) into all 26 routes at `390×844` and `1440×900`, `day` and `night`, tags `['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']`:
- **Total sweeps:** `104`
- **Total violations:** **`0`**

---

## 5. Commands Run

- `(cd /tmp/m41-followup && node app/build.mjs --v2 --preview-data --art=../src/v2/art/)` — **exit 0** — `built dist/v2.html (4572 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
- `node .../scratch/m41-sweep.mjs > /tmp/m41-out.json` — **exit 0** — `520` M34 states (`0` h-scroll), `104` M36 axe sweeps (`0` violations), `144` receipt chip checks (`0` overlaps)
- Exact `hq()` 390 height check (`isMobile: true, hasTouch: true`) — **exit 0** — `{"h": 6733, "scr": 7.98, "pass": false}`

---

## 6. Re-Run on `origin/alt/hh-followup` `5d016876` (per HH's 11:12 PM note) — **ALL PASS**

Re-fetched `origin/alt/hh-followup` (`5d016876`, with `d261b9f2` phone receipt chip fix + two-type bar background fix), rebuilt `--v2 --preview-data --art=../src/v2/art/` on `origin/main` `out/`, and re-ran Home 390 height, receipt chip overlap (`320–430`, day & night), and Home `axe-core` WCAG 2.0–2.2 AA (`390` & `1440`, day & night):

- **Home `390×844` height (exact `v2-minors.mjs:664` `hq()` context):**
  - Day: **`6697 px` = `7.93 screens` (`<= 7.95`, PASS)** (down `-36 px` from `6733 px` / `7.98` on `0f8374f3`)
  - Night: **`6697 px` = `7.93 screens` (`<= 7.95`, PASS)**
- **Home receipt two-type chips vs bar (`320–430`, day & night, 144 checks):**
  - **Overlaps:** **`0`**
  - Clearances (day): `320px: minV 4.0px / minH 13.7px`, `340px: minV 4.0px / minH 3.1px`, `360px: minH 15.5px`, `375px: minH 24.8px`, `390px: minH 34.1px`, `404px: minH 42.8px`, `414px: minH 49.0px`, `430px: minH 58.9px`.
- **Home `axe-core` WCAG 2.0–2.2 AA (`390` & `1440`, day & night):**
  - **`0` violations** across all 4 states (`390` day/night, `1440` day/night).
