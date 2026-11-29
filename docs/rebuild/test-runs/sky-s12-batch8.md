# Sky S12 — Batch 8 Verification (`origin/alt/hh-batch8` @ `d352a048e`)

What I'd need to know that I wasn't told: Nothing missing.

## 1. Branch & Scope

- **Branch / commit tested:** `origin/alt/hh-batch8` at `d352a048e` (`d352a048e94e91d7363f3d72a14a49465981c954`, containing both `cfc5f6fbb` for S11 F1+F2 and `d352a048e` for S11 F3+F4) — checked (`git rev-parse HEAD`).
- **Four verification parts run on `d352a048e`:**
  1. **Part (1):** All 4 behaviour groups (`A-team`, `B-build`, `C-battle`, `D-meta-shell`, `489` tests) and `v2-overlap.mjs` (`day` + `night` across `320, 360, 390, 430`) on `node app/build.mjs --v2 --art=../src/v2/art/`.
  2. **Part (2):** S11 odd-widths + `.k-move` card sweep across `/usage` and 4 Pokémon pages (`/pokemon/garchomp` with `Earthquake` `Physical · 100 power` + `Stomping Tantrum`, `/pokemon/bellibolt` with `Electromorphosis` + `Thunderbolt` / `Parabolic Charge`, `/pokemon/drampa` with `Flamethrower` 12 chars + `Thunderbolt`, and `/pokemon/hawlucha-mega` with `Entrainment` `100%`) at all 10 widths (`360, 414, 768, 834, 1024, 1180, 1280, 1366, 1600, 1920`), `day` + `night`, in **both Chromium and WebKit** (`200` views, `928` rendered move cards).
  3. **Part (3):** `/team` with the S11 pasted 6-Pokémon team, Step 1 Suggestions, at `900, 1024, 1280, 1330, 1366, 1410, 1440, 1600, 1920` (`day` + `night` in Chromium, plus `1024, 1366, 1440` in WebKit), plus reporting on Matchups's `Show me` `[all 30]` chip at `1366`.
  4. **Part (4):** `/meta` spotlight `.ra-spot .gs-facts` at `1100, 1180, 1280, 1316, 1320, 1366` (`day` + `night` in both Chromium and WebKit).

---

## 2. Part (1) — Full Behaviour Groups & `v2-overlap` (`day` + `night`) on `d352a048e`

- **Build command:** `node app/build.mjs --v2 --art=../src/v2/art/`
  - Exit code: `0`
  - Exact last line: `built dist/v2.html (3099 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
  - Plain meaning: Built `app/dist/v2.html` the same way `.github/workflows/test.yml`'s `behaviour-v2` job builds — checked (exit `0`).

| Suite / Group | Total | Pass | FAIL | Known | Fixed? | Skipped | Exit Code | Exact Summary Line |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `A-team` | `145` | `139` | **`0`** | `4` | `0` | `2` | `0` | `behaviour (A-team): 139 pass, 0 FAIL, 4 known bugs, 0 fixed?, 2 skipped (completed 145/145)` |
| `B-build` | `91` | `77` | **`0`** | `14` | `0` | `0` | `0` | `behaviour (B-build): 77 pass, 0 FAIL, 14 known bugs, 0 fixed?, 0 skipped; batch 489s (completed 91/91)` |
| `C-battle` | `87` | `83` | **`0`** | `0` | `0` | `4` | `0` | `behaviour (C-battle): 83 pass, 0 FAIL, 0 known bugs, 0 fixed?, 4 skipped; batch 282s (completed 87/87)` |
| `D-meta-shell` | `166` | `118` | **`0`** | `41` | `0` | `7` | `0` | `behaviour (D-meta-shell): 118 pass, 0 FAIL, 41 known bugs, 0 fixed?, 7 skipped (completed 166/166)` |
| **Behaviour Total** | **`489`** | **`417`** | **`0`** | **`59`** | **`0`** | **`13`** | **`0`** | **All 489 behaviour tests passed with `0` unexpected failures — checked** |
| `v2-overlap` (`day`, `320,360` + `390,430`) | `27 pages × 4 widths` | clean | **`0` new** | `0` | — | — | `0` | `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 198s)` (both pairs) |
| `v2-overlap` (`night`, `320,360` + `390,430`) | `27 pages × 4 widths` | clean | **`0` new** | `0` | — | — | `0` | `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 197s / 198s)` |

Plain meaning: Batch 8's CSS changes (`cfc5f6fbb` + `d352a048e`) introduce zero regressions in any of the 489 behaviour tests or in `v2-overlap` across all 27 pages, 4 phone widths, and both `day` and `night` themes — checked.

---

## 3. Part (2) — S11 F1 & F2 Re-check + `.k-move` Sweep (`200` Views, `928` Move Cards)

- **Build & command:**
  - `PUBLIC_SITE_ANYWHERE=1 node public-site.mjs /tmp/sky-s12-site` (exit `0`, `1482 files`)
  - `node <scratch>/s12-part2.mjs /tmp/sky-s12-site` (exit `0`)
  - Exact summary line: `S12_PART2_SUMMARY: views=200 moveCardsChecked=928 minDetailPctGap=9.4px minTypePctGap=22.4px pageErrs=0 consoleErrs=0`
- **Results (`checked` in Chromium + WebKit across `360, 414, 768, 834, 1024, 1180, 1280, 1366, 1600, 1920`, `day` & `night`):**
  1. **S11 F1 (`FIGHTING` colliding with `100%` at `360` and `1180`) is GONE:**
     - Under `190px` card width (`360`, `414`, `1180`, `1280`), `.k-mt` spans the full header tab with the type word whole (`FIGHTING`, `GROUND`, `DRAGON`, `ELECTRIC`), the move name (`Close Combat`, `Earthquake`, `Stomping Tantrum`, `Flamethrower`, `Thunderbolt`, `Entrainment`) occupies row 2 whole with `0` mid-word breaks and `0` clipping, and row 3 keeps `"Physical · 120 power"` / `"Physical · 100 power"` / `"Physical · power varies"` separated from `"100%"` / `"79%"` / `"67%"` by at least **`9.4px`** (`minDetailPctGap = 9.4px` across all 928 cards) — checked (`s12-part2.mjs` + visual inspection).
     - Above `190px` card width, type word and `%` keep at least **`22.4px`** horizontal separation (`minTypePctGap = 22.4px`) — checked.
  2. **S11 F2 (`/usage` `.us-groups` lone `NATURES` block at `1024`) is GONE:**
     - At `1024×900` (`day` & `night`, Chromium & WebKit), `ITEMS` spans 2 rows on the left and `NATURES` packs cleanly underneath `ABILITIES` in column 2 (`0` lone tiles across all 200 views) — checked (`part2-chromium-usage-1024.png`, `part2-webkit-usage-1024.png`).
  3. **Pre-existing minor note (unchanged by Batch 8):**
     - On wide horizontal `.k-move` cards (`>= 300px` card width, seen on `/usage` at `834`, `1024`, and `1920`), the 8-letter word `FIGHTING` inside the vertical left `.k-mt` trapezoid sits `0–2px` from the left border and its trailing `G` touches the slanted bottom-right edge of `.k-mt` (`chromium-usage-834-day-1-move_out.png`). Nothing touches `Close Combat` or `100%`, and this was pre-existing before `cfc5f6fbb` — checked.
- **Verification screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s12-shots/part2-chromium-usage-360.png` & `part2-webkit-usage-360.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part2-chromium-usage-1024.png` & `part2-webkit-usage-1024.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part2-chromium-usage-1180.png` & `part2-webkit-usage-1180.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part2-chromium-garchomp-360.png` & `part2-webkit-garchomp-360.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part2-chromium-garchomp-1180.png` & `part2-webkit-garchomp-1180.png`
  - `docs/rebuild/test-runs/sky-s12-shots/chromium-usage-834-day-1-move_out.png` (pre-existing wide-card `.k-mt` `FIGHTING` slant edge reference)

---

## 4. Part (3) — S11 F3 Re-check: `/team` Step 1 Suggestions (`900` to `1920`)

- **Command:** `node <scratch>/s12-parts34.mjs /tmp/sky-s12-site` (exit `0`)
- **Exact layout & `.tm-sgs` list width at every requested viewport (`day` & `night` identical):**

| Viewport Width | Engine | `.tm-sgs` List Width | Suggestion Card Layout | Matches `< 600px` Stacked / `>= 600px` 3-Col Rule? | Mid-Word Breaks | Horizontal Scroll |
| --- | --- | --- | --- | --- | --- | --- |
| `900×900` | Chromium | `717.0px` | **`3-columns`** | Yes (`>= 600px`) | `0` (`[]`) | `0` |
| `1024×900` | Chromium / WebKit | `841.0px` / `856.0px` | **`3-columns`** | Yes (`>= 600px`) | `0` (`[]`) | `0` |
| `1280×900` | Chromium | `524.1px` | **`stacked`** | Yes (`< 600px`) | `0` (`[]`) | `0` |
| `1330×900` | Chromium | `551.6px` | **`stacked`** | Yes (`< 600px`) | `0` (`[]`) | `0` |
| `1366×900` | Chromium / WebKit | `571.4px` / `579.7px` | **`stacked`** | Yes (`< 600px`) | `0` (`[]`) — **`Garchomp` whole!** | `0` |
| `1410×900` | Chromium | `595.6px` | **`stacked`** | Yes (`< 600px`) | `0` (`[]`) | `0` |
| `1440×900` | Chromium / WebKit | `612.1px` / `616.0px` | **`3-columns`** | Yes (`>= 600px`) | `0` (`[]`) | `0` |
| `1600×900` | Chromium | `616.0px` | **`3-columns`** | Yes (`>= 600px`) | `0` (`[]`) | `0` |
| `1920×900` | Chromium | `616.0px` | **`3-columns`** | Yes (`>= 600px`) | `0` (`[]`) | `0` |

- **Report-only note on Matchups `Show me` chips (`checked` visually in `part3-team-1366-day.png`, `part3-team-1410-day.png`, `part3-team-1440-day.png`):**
  - At `1280`, `1330`, `1366`, and `1410`, the right-column Matchups switcher wraps across 3 rows with `[all 30]` alone on row 3 (`Show me [stand-outs]` / `[top 10] [top 12 grid]` / `[all 30]`). At `1440+`, `[all 30]` fits on row 2 (`Show me [stand-outs]` / `[top 10] [top 12 grid] [all 30]`).
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s12-shots/part3-team-1280-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part3-team-1366-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part3-team-1410-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part3-team-1440-day.png`

---

## 5. Part (4) — S11 F4 Re-check: `/meta` Spotlight `.gs-facts` (`1100` to `1366`)

- **Command:** `node <scratch>/s12-parts34.mjs /tmp/sky-s12-site` (exit `0`)
- **Results across all 6 widths in both Chromium and WebKit (`day` & `night` identical):**

| Viewport Width | `.gs-facts` Width (Cr / Wk) | All 3 Facts on 1 Row? | Number Baselines Aligned? | Gap 1–2 (`Of teams` ↔ `Win rate`) | Gap 2–3 (`Win rate` ↔ `Base Speed`) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `1100×900` | `240.9px` / `238.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `12.0px` | `12.0px` | Clean 3-col grid |
| `1180×900` | `234.5px` / `238.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `12.0px` | `12.0px` | `Base Speed` label wraps to 2 lines cleanly above `120`; all 3 numbers sit level on 1 row |
| `1280×900` | `240.9px` / `238.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `12.0px` | `12.0px` | Clean 3-col grid |
| `1316×900` | `240.9px` / `238.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `12.0px` | `12.0px` | Clean 3-col grid right up to breakpoint |
| `1320×900` | `301.6px` / `303.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `24.0px` | `24.0px` | Clean wide flex row |
| `1366×900` | `301.6px` / `303.1px` | **Yes (`1` row)** | Yes (`0.0px` delta) | `24.0px` | `24.0px` | Clean wide flex row |

- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1100-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1180-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1280-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1316-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1320-day.png`
  - `docs/rebuild/test-runs/sky-s12-shots/part4-meta-1366-day.png`

---

## 6. What Was Not Checked / Remaining Uncertainty

- **`v2-minors` and `qcheck-all` on `d352a048e`:** Not part of S12's scope (`A-team`, `B-build`, `C-battle`, `D-meta-shell`, `v2-overlap` day+night, and Parts 2–4 were all run; `v2-minors` and `qcheck-all` were **not checked** on `d352a048e`).
- **Expanded `Why?` reasons inside `.tm-sug li` at `1440+`:** Default closed `Why?` cards in Step 1 Suggestions were checked across all 9 widths; opening `Why?` (`21 reasons`) across odd widths was **not checked**.
