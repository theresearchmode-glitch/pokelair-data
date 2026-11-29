# Maggi M62 — Night-mode `.pk-verdict em` contrast across all 18 primary types

- **Branch tested:** `origin/alt/hh-launch6` (`e4d0d5c7`, 60% type + 40% ink night blend) public build (`node public-site.mjs site`), compared against `origin/claude/design6` (`8bb163d7`) for day-mode parity.
- **Branch reported on:** `alt/maggi-m62-night-types` (report + 4 screenshots in `docs/rebuild/test-runs/m62-shots/`).
- **Result:** **ALL 18 / 18 TYPES PASS**
  - **Night mode (390 & 1440):** Every type's `.pk-verdict em` measures **5.31:1 to 7.08:1** (all well above WCAG AA `4.5:1`; Kingambit Dark is `rgb(145, 134, 139)`, **5.31:1**, up from `2.26:1` in M61).
  - **axe-core `color-contrast`:** **`0` violations** across all 36 page runs (`18` types × `390` and `1440` night mode).
  - **Day mode vs `origin/claude/design6` (`8bb163d7`):** **`18 / 18` unchanged** (exact match on computed `color` and `backgroundColor`).
  - **Errors:** `0` console errors and `0` page errors across all runs.

## 18-type results (checked in Chromium)

| Primary Type | Route | Night `.pk-verdict em` colour | Night background | Night contrast (390 / 1440) | axe `color-contrast` (390 / 1440) | Day mode vs `claude/design6` | Status |
|---|---|---|---|---|---:|---|---|
| Bug | `/pokemon/golisopod-mega` | `rgb(153, 164, 96)` | `rgb(18, 18, 27)` | **6.94:1** / **6.94:1** | `0` / `0` | `rgb(103, 124, 15)` (4.5:1, **unchanged**) | **PASS** |
| Dark | `/pokemon/kingambit` | `rgb(145, 134, 139)` | `rgb(18, 18, 27)` | **5.31:1** / **5.31:1** | `0` / `0` | `rgb(90, 74, 86)` (7.89:1, **unchanged**) | **PASS** |
| Dragon | `/pokemon/salamence-mega` | `rgb(139, 147, 222)` | `rgb(18, 18, 27)` | **6.51:1** / **6.51:1** | `0` / `0` | `rgb(80, 96, 225)` (4.91:1, **unchanged**) | **PASS** |
| Electric | `/pokemon/raichu-mega-y` | `rgb(180, 156, 87)` | `rgb(18, 18, 27)` | **6.96:1** / **6.96:1** | `0` / `0` | `rgb(148, 111, 0)` (4.44:1, **unchanged**) | **PASS** |
| Fairy | `/pokemon/floette-mega` | `rgb(206, 126, 197)` | `rgb(18, 18, 27)` | **6.55:1** / **6.55:1** | `0` / `0` | `rgb(191, 60, 183)` (4.43:1, **unchanged**) | **PASS** |
| Fighting | `/pokemon/sneasler` | `rgb(205, 142, 102)` | `rgb(18, 18, 27)` | **6.78:1** / **6.78:1** | `0` / `0` | `rgb(190, 87, 24)` (4.41:1, **unchanged**) | **PASS** |
| Fire | `/pokemon/incineroar` | `rgb(217, 129, 105)` | `rgb(18, 18, 27)` | **6.45:1** / **6.45:1** | `0` / `0` | `rgb(210, 65, 30)` (4.46:1, **unchanged**) | **PASS** |
| Flying | `/pokemon/corviknight` | `rgb(120, 160, 207)` | `rgb(18, 18, 27)` | **6.87:1** / **6.87:1** | `0` / `0` | `rgb(48, 118, 199)` (4.43:1, **unchanged**) | **PASS** |
| Ghost | `/pokemon/gengar-mega` | `rgb(155, 135, 198)` | `rgb(18, 18, 27)` | **5.89:1** / **5.89:1** | `0` / `0` | `rgb(106, 75, 184)` (6.08:1, **unchanged**) | **PASS** |
| Grass | `/pokemon/rillaboom` | `rgb(115, 169, 123)` | `rgb(18, 18, 27)` | **6.81:1** / **6.81:1** | `0` / `0` | `rgb(40, 132, 60)` (4.52:1, **unchanged**) | **PASS** |
| Ground | `/pokemon/excadrill` | `rgb(184, 148, 116)` | `rgb(18, 18, 27)` | **6.69:1** / **6.69:1** | `0` / `0` | `rgb(154, 98, 48)` (4.83:1, **unchanged**) | **PASS** |
| Ice | `/pokemon/froslass-mega` | `rgb(106, 165, 178)` | `rgb(18, 18, 27)` | **6.78:1** / **6.78:1** | `0` / `0` | `rgb(24, 126, 151)` (4.5:1, **unchanged**) | **PASS** |
| Normal | `/pokemon/farigiraf` | `rgb(160, 160, 155)` | `rgb(18, 18, 27)` | **7.08:1** / **7.08:1** | `0` / `0` | `rgb(115, 117, 113)` (4.46:1, **unchanged**) | **PASS** |
| Poison | `/pokemon/arbok` | `rgb(176, 127, 207)` | `rgb(18, 18, 27)` | **6.04:1** / **6.04:1** | `0` / `0` | `rgb(142, 63, 200)` (5.44:1, **unchanged**) | **PASS** |
| Psychic | `/pokemon/indeedee-f` | `rgb(220, 119, 154)` | `rgb(18, 18, 27)` | **6.32:1** / **6.32:1** | `0` / `0` | `rgb(214, 49, 111)` (4.44:1, **unchanged**) | **PASS** |
| Rock | `/pokemon/tyranitar-mega` | `rgb(166, 160, 132)` | `rgb(18, 18, 27)` | **7.07:1** / **7.07:1** | `0` / `0` | `rgb(125, 117, 75)` (4.45:1, **unchanged**) | **PASS** |
| Steel | `/pokemon/gholdengo` | `rgb(132, 164, 174)` | `rgb(18, 18, 27)` | **7:1** / **7:1** | `0` / `0` | `rgb(68, 124, 144)` (4.44:1, **unchanged**) | **PASS** |
| Water | `/pokemon/basculegion` | `rgb(115, 159, 214)` | `rgb(18, 18, 27)` | **6.8:1** / **6.8:1** | `0` / `0` | `rgb(39, 116, 212)` (4.44:1, **unchanged**) | **PASS** |

## Screenshots (`docs/rebuild/test-runs/m62-shots/`, 390 px night mode)

- `night_dark_kingambit_390.png` (Dark — Kingambit)
- `night_ghost_gengar-mega_390.png` (Ghost — Mega Gengar)
- `night_fighting_sneasler_390.png` (Fighting — Sneasler)
- `night_psychic_indeedee-f_390.png` (Psychic — Indeedee-F)

## What was checked vs not checked

- **Checked:** 18 Pokémon pages (one per primary type `t[0]`) at `390x844` and `1440x900` in night mode (computed `.pk-verdict em` colour vs real background, WCAG contrast ratio, and axe-core `color-contrast`), plus day-mode computed colour parity against `origin/claude/design6` (`8bb163d7`).
- **Not checked:** CSS/code edits (report-only job).
