# Kip Job 191 — Cross-Check of Sky S13 Findings (`C1–C17`, `R1–R5`) vs Batch 9

- **Date / time:** Sun Nov 29, 11:37 AM EST 2026 (`TZ=America/New_York date`)
- **Sources checked (`checked`):**
  - Sky S13 report: `origin/alt/sky-s13-refuses-to-break:docs/rebuild/test-runs/sky-s13-refuses-to-break.md` (`80b477a7a`, plus `8ddecacb1` for `C8`)
  - Batch 9 commits: `git log origin/claude/design6..origin/alt/hh-homescreen` (`fa37317d2..7c6bd420c`, plus batch 8 commits `3a019eba0`, `45584e47e` that fixed `C1` Chromium & `C4`)
- **Summary counts (`checked`):**
  - **`C1–C17`:** **16 fixed** (`C1` Chromium, `C2–C7`, `C9–C17`; note `C1`, `C7`, `C11`, `C15`, `C16` each have a narrow remaining edge case tracked in `R1–R5`), **1 left on purpose** (`C8`, ordinary hyphenated prose).
  - **Remaining open (`R1–R5`):** **5 still open** on `7c6bd420c` (`R1` WebKit `700px` `Charizardi/te Y`, `R2` WebKit `1024px` `Basculegio`, `R3` Chromium `380px` Team Sheet move clip, `R4` Chromium `480–540px` + `700px` Gifts filter `[3+1]`, `R5` Build compact winner 6th mini-sprite covered by `"Compare ›"`).

---

## Part 1: `C1–C17` Status Table (`checked`)

| ID | Finding (Sky S13) | Status on `7c6bd420c` | Commit + `file:line` / reason |
|---|---|---|---|
| **C1** | Item & Ability sheet titles mid-word (`Leftovers` `700–760px`, `Charizardite Y` `700–860px`, `Intimidate` `700px`) | **Fixed in Chromium; still open in WebKit `700px` (`R1`)** | Batch 8 `3a019eba0` (`app/src/v2/css/infosheet.css:15`, `app/src/v2/pages/infosheet.js` `V2.isFit` desktop steps). WebKit `700px` `Charizardite Y` remains open as **R1**. |
| **C2** | Saved Teams overlap, lone `Team Poster ›`, `320px` overflow | **Fixed** | `c3680b6d5` (`app/src/v2/css/pages.css:183-187` `@container svc`: 3+3 six under `560px`, 2+2 actions under `620px`, score wrap under `300px`). |
| **C3** | Kommo-o Hero `h1` breaking `"Kommo-"` / `"o."` | **Fixed** | `845a8fd08` + `651fd24f8` (`app/src/v2/pages/pokemon.js:210` `V2.keepHy`, `app/src/v2/shell.js:38-41` `V2.keepNames`, `app/src/v2/css/components.css:50` `.np-nw`). |
| **C4** | Nature & Move sheet stat strips (`[3+1]`, `[5+1]`) | **Fixed** | Batch 8 `45584e47e` + `3a019eba0` (`app/src/v2/css/infosheet.css:27-28, 74`). |
| **C5** | Mystery Gift set sheet `320–330px` overflow (`Machamp`) | **Fixed** | `c3680b6d5` + `e4ddb0774` (`app/src/v2/css/sd-postroom.css:128` `@media (max-width:359.98px)` moved after `:127` so `--iw: 72px` wins). |
| **C6** | Pokémon legality strip `p.pk-basics` `[3+1]` | **Fixed** | `845a8fd08` (`app/src/v2/css/pages.css:3645` `.pk-basics { display: grid; grid-template-columns: repeat(2, max-content); }` at all widths). |
| **C7** | Team Sheet Dossier `"M-"`/`"C"` break at `350px` & `2px` overflow at `970–990px` | **Fixed** *(new `380px` move-tile clip tracked as **R3**)* | `845a8fd08` (`app/src/v2/pages/team.js:67` `V2.keepHy`), `478104380` (`app/src/v2/css/pages.css:126` `.sh-dossier .k-art { width: min(118%, calc(100% + 60px)); }`). |
| **C8** | Pokémon page prose hyphenated compound words (`p.pk-abil` / `span.pk-more`, e.g. `sound-based`, `same-type`) | **Left on purpose** | `845a8fd08` / `651fd24f8` (`app/src/v2/shell.js:36`: *"Ordinary prose (sound-based, in-game, team-dependent) still wraps as normal."*). |
| **C9** | Home "The top 10 right now" name × score overlap (`320–370px`, `1100–1140px`) | **Fixed** | `651fd24f8` + `7c6bd420c` (`app/src/v2/css/ratings.css:58-59`: 1 column under `380px` [covers `320–370px` without breaking `390px` height], compact grid at `1100–1279.98px`). |
| **C10** | Usage share scale axis ticks overlap (`700–810px`) + `360px` `Reg M-C` | **Fixed** | `651fd24f8` (`app/src/v2/css/pages.css:2158-2161` `@container usax`, `app/src/v2/shell.js:38-40` `V2.keepNames`). |
| **C11** | This Week (`960–1070px` rise/fall overflow, 6th sprite under stub, `Champions-MC` break, `.wk-tile.wx` clip) | **Fixed in Chromium; WebKit `1024px` `.k-card` still open (`R2`)** | `651fd24f8` (`app/src/v2/css/pages.css:2881, 3281, 4381-4383`, `app/src/v2/shell.js:38-40`). WebKit `1024px` remains open as **R2**. |
| **C12** | Meta S-tier podium `1100–1300px` `span.rs-nm` overlap | **Fixed** | `651fd24f8` (`app/src/v2/css/ratings.css:24` `7 + 7` grid at `1100–1319.98px`). |
| **C13** | My Team score card `320–360px` `"Tournament ready"` overflow & `1130–1150px` `Reg M-C` break | **Fixed** | `651fd24f8` + `7c6bd420c` (`app/src/v2/css/team-frame.css:365`: band line under `380px` [covers `320–370px` without breaking `390px` height], `app/src/v2/shell.js:38-40` `V2.keepNames`). |
| **C14** | Battle `360–370px` item label collision & `Kommo-o` Watch Out break | **Fixed** | `651fd24f8` (`app/src/v2/css/battle-target.css:42`, `app/src/v2/pages/battle-target.js:81`, `app/src/v2/shell.js:38-40`). |
| **C15** | Gifts stamp dates `1100–1310px` `"Aug '26"` clip (and `710–750px` filter) | **Stamps fixed; filter `480–540px` + `700px` still open (`R4`)** | `651fd24f8` (`app/src/v2/css/sd-postroom.css:80` 6-wide to `1319.98px`, `:177` filter at `700–759.98px`). Remaining filter wrap is **R4**. |
| **C16** | Build `380px` & `1280–1380px` quick-pick chip clip & `Reg M-C` event heading | **Chips & heading fixed; winner 6th mini-sprite still open (`R5`)** | `e4ddb0774` + `276fc937a` (`app/src/v2/css/plot.css:49, 494`, `.plc .pl-chip` padding fix), `651fd24f8` (`V2.keepNames`). Remaining mini-sprite overlap is **R5**. |
| **C17** | Track Record `"top-8"` breaking as `"top-"` / `"8"` | **Fixed** | `b2a752478` (`app/src/v2/shell.js:40` `/-[A-Za-z0-9]{1,2}\.?$/` keeps short letter/digit endings whole). |

---

## Part 2: Still-Open Findings (`R1–R5`) on `7c6bd420c` (`checked`)

1. **R1 — Item Sheet Header Title in WebKit (`major`, WebKit-only `700px` `day` & `night`):**
   - `item-charizardite-y` (`div.is-tab.kd-item`): `"Charizardite"` wraps mid-word as `"Charizardi"` / `"te Y"` in WebKit at `700px` (WebKit font metrics ~2px wider than Chromium).
   - **What is missing:** `infosheet.js` `V2.isFit` / `infosheet.css:15` still allows `overflow-wrap: anywhere` to break `"Charizardite"` in WebKit at `700px` (needs a slightly smaller step/margin or `overflow-wrap: normal` floor).
2. **R2 — This Week "Most used this week" `.k-card` in WebKit (`major`, WebKit-only `1024px` `day` & `night`):**
   - `#weekly` `button.k-card`: `"Basculegion"` extends past the slanted `clip-path` right edge, slicing off `'n'` into `"Basculegio"`.
   - **What is missing:** `kit.css:121` switches `.k-roster` to 3×2 only up to `959.98px`; at `1024px` 6-across cards are tight enough for WebKit font metrics to clip 11-letter names.
3. **R3 — Team Sheet Dossier Move Tile Clipping (`major`, Chromium `380px` `day` & `night`):**
   - `team-sheet-dossier` `button.k-move`: `"Clangorous Soul"` and `"Earthquake"` extend `3px` past `clip-path` right edge (`271px > 268px`), slicing `'s'` of `"Clangorous"` at `380px` (just above the `max-width: 379.98px` full-width moves rule in `pages.css:143-150`).
   - **What is missing:** `pages.css:143` stops at `379.98px`; widening that breakpoint (e.g. to `399.98px`) or tightening move-tile padding at `380–399px` is not in batch 9.
4. **R4 — Mystery Gifts Stamp-Sheet Filter Sentence (`minor`, Chromium `480–540px` `day`/`night` + `700px` `day`):**
   - `#gifts` `div.k-sent.u`: `[items · 4]` wraps alone (`[3+1]`).
   - **What is missing:** `sd-postroom.css:174` covers `360–479.98px` and `:177` covers `700–759.98px`, leaving a gap at `480–540px` (and `700px` day still wraps by ~1px).
5. **R5 — Build "Plots that worked" Compact Winner 6th Mini-Sprite (`minor`, Chromium `390–690px`, WebKit `390/430px`, `dpr=2` `390px`):**
   - `#build` `.pl-wsix img`: 6th mini-sprite (`Kingambit`) slightly overhangs into `.pl-wa` below so `"Compare ›"` covers ~35% of its lower pixels.
   - **What is missing:** `plot.css` has no extra bottom clearance on `.pl-wsix` below `700px`.
