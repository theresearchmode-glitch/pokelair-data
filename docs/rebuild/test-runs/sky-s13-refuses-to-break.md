# Sky JOB S13 — "Refuses to break" (Complete Final Report on `origin/alt/hh-homescreen` `b2a752478`)

What I'd need to know that I wasn't told: Nothing missing.
- Ordinary prose hyphens (`sound-based`, `same-type`, `in-game`, `last-visit`) wrap at the hyphen by design per HH's 9:45 AM note and are excluded (`checked`), while hyphenated Pokémon/form/regulation/rank tokens (`Kommo-o`, `Reg M-C`, `Champions-MC`, `top-8`) and all mid-letter breaks (`Leftover` / `s`, `Charizardi` / `te`) remain strictly enforced (`checked`).
- `Choice Specs` is listed in `V2.IS_NOT_IN` (`app/src/v2/pages/infosheet.js:109` — items not in Pokémon Champions do not open an info sheet), so `experiments/refuses-to-break.mjs` covers `Choice Specs` via Search open on `"choice"` (`Choice Specs · Not in Pokémon Champions`) plus three live item sheets (`Leftovers`, `Focus Sash`, `Charizardite Y`) (`checked`).
- `Get the App` (`#install`) is gated by `if (window.__NP_PUBLIC)` (`app/src/v2/pages/install.js:36`, public site `nastyplot.org` only; omitted inside `/dist/v2.html`) (`checked` by reading `app/src/v2/pages/install.js`).

---

## 1. Executive Summary (`origin/alt/hh-homescreen` `b2a752478`)

- **Total viewport checks executed on latest tip (`checked`):** **`15,866`** across **33 views** (`15` Nav & Footer views + `4` Pokémon pages + `14` Sheets):
  - **Chromium `h=900`, `dpr=1`, `320–2560px` step `10`, `day` & `night`:** `33 × 2 × 225 = 14,850` checks (`checked`).
  - **WebKit `h=900`, `dpr=1`, `360, 390, 430, 700, 760, 820, 1024, 1180, 1366`, `day` & `night`:** `33 × 2 × 9 = 594` checks (`checked`).
  - **Chromium `dpr=2`, `h=900`, `390, 760, 1440`, `day` & `night`:** `33 × 2 × 3 = 198` checks (`checked`).
  - **Chromium extra heights `h=700` & `h=1100`, `dpr=1`, `360, 390, 700, 760, 820, 1024, 1280, 1440`, `day` & `night`:** `7 × 2 × 2 × 8 = 224` checks (`checked` on `home`, `team`, `battle`, `usage`, `mon-charizard-mega-y`, `item-leftovers`, `saved-teams`).
- **Clean views (`28` of `33` views at `0` findings across every browser, width, height, DPR, and theme on `b2a752478`, `checked`):**
  - **Nav & Footer (`12/15` clean):** `home`, `team` (pasted 6), `battle` (Their Six filled), `meta`, `usage`, `sets`, `news`, `track`, `search`, `search-choice-specs`, `about`, `method`.
  - **Pokémon pages (`4/4` clean):** `mon-garchomp`, `mon-charizard-mega-y`, `mon-kommo-o`, `mon-basculegion-f`.
  - **Sheets (`12/14` clean):** `move-calm-mind`, `move-hyper-voice`, `item-leftovers`, `item-focus-sash`, `ability-liquid-voice`, `ability-intimidate`, `nature-modest`, `gift-set`, `saved-teams` (3 saved teams), `share-card`, `share-poster`, `share-sheet`.
- **Remaining active component findings on `b2a752478` (`5` components, `R1–R5`):**
  | ID | Severity | Detector(s) | Component / View | Width Range(s) |
  | :--- | :--- | :--- | :--- | :--- |
  | **R1** | **major** | `(1) MID_WORD_BREAK` | Item Sheet Header Title (`item-charizardite-y` `div.is-tab.kd-item`) | **WebKit `700px`** (`day` & `night`) |
  | **R2** | **major** | `(2) TEXT_OVERLAP` / `(6) TEXT_CLIP` | This Week "Most used this week" `.k-card` (`#weekly` `button.k-card`) | **WebKit `1024px`** (`day` & `night`) |
  | **R3** | **major** | `(6) TEXT_CLIP` | Team Sheet Dossier Move Tile (`team-sheet-dossier` `button.k-move`) | **Chromium `380px`** (`day` & `night`) |
  | **R4** | **minor** | `(4) LONE_ROW_ITEM` | Mystery Gifts Filter Sentence (`#gifts` `div.k-sent.u`) | **Chromium `480–540px` (`day` & `night`) + `700px` (`day`)** |
  | **R5** | **minor** | `(5) SPRITE_COVERED` | Build Compact Winner 6th Mini-Sprite (`#build` `.pl-wsix img`) | **Chromium `390–690px` (`day` & `night`), WebKit `390, 430px` (`day` & `night`), `dpr=2` `390px` (`day` & `night`)** |

---

## 2. Setup Gate & 7-Detector Self-Test Proof (`checked`)

### Build & `--self-test`
- **Command:** `node experiments/refuses-to-break.mjs --repo-dir=/tmp/s13-hs --self-test`
- **Exit code:** `0`
- **Build output (`checked`, `out/` restored clean immediately via `finally` block):**
  - `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
  - `v2: static first screen 99 KB`
  - `built dist/v2.html (4584 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)`
- **Self-test output (all 7 detectors proven able to fail via deliberate bad CSS/DOM injection, `checked`):**
  ```text
  [self-test setup] home: sprites=157/157 fonts=[Instrument Sans, Unbounded, Instrument Sans Fallback] measured=1071 els / 598 words
    PASS (1) MID_WORD_BREAK: caught -> Word "Lef" / "tovers" broke across lines mid-word
    PASS (2) TEXT_OVERLAP: caught -> Text "Garchomp" overlaps "48.2%" by 42.0×15.5px
    PASS (3) RIGHT_OVERFLOW: caught -> Element extends past right edge (3200px > 820px)
    PASS (4) LONE_ROW_ITEM: caught -> Row pattern [3+1]: lone "LoneBtn" on last row beneath 3-item row
    PASS (5) SPRITE_COVERED: caught -> Sprite (10089.webp) covered 70% by "MEGA"
    PASS (6) TEXT_CLIP: caught -> Text clipped by overflow:hidden ("Supercalifragilistic clipped label", scrollWidth=262 > clientWidth=60)
    PASS (7) PAGE_OR_NET_ERROR: caught -> Image failed to load: /dist/missing-deliberate-404-sprite.webp
  === SELF-TEST PASSED: 7/7 detectors verified able to fail ===
  ```

### Per-View Setup Counts (`checked` over HTTP `http://127.0.0.1:<port>/dist/v2.html`, `0` failed setups)
Every view verified `Instrument Sans` + `Unbounded` in `document.fonts`, `spritesLoaded === spritesTotal`, and `measured > 0` before any detector ran:
- **Nav & Footer (`15` views):** `home` (`157/157` sprites, `1684–1907` measured), `build` (`49/49` sprites, `723` measured), `team` (`39/39` sprites, `860` measured), `battle` (`18/18` sprites, `913` measured), `meta` (`53/53` sprites, `1002` measured), `usage` (`17/17` sprites, `807` measured), `sets` (`13/13` sprites, `652` measured), `weekly` (`50/50` sprites, `955` measured), `news` (`18/18` sprites, `635` measured), `gifts` (`4/4` sprites, `535` measured), `track` (`6/6` sprites, `622` measured), `search` (`4/4` sprites, `211` measured), `search-choice-specs` (`1/1` sprites, `54` measured), `about` (`2/2` wordmarks, `631` measured), `method` (`10/10` sprites, `548` measured).
- **Pokémon (`4` views):** `mon-garchomp` (`39/39` sprites, `1383` measured), `mon-charizard-mega-y` (`39/39` sprites, `1356` measured), `mon-kommo-o` (`33/33` sprites, `1335` measured), `mon-basculegion-f` (`25/25` sprites, `1266` measured).
- **Sheets (`14` views):** `move-calm-mind` (`71/71` sprites, `381` measured), `move-hyper-voice` (`76/76` sprites, `424` measured), `item-leftovers` (`7/7` sprites, `216` measured), `item-focus-sash` (`7/7` sprites, `261` measured), `item-charizardite-y` (`2/2` sprites, `132` measured), `ability-liquid-voice` (`2/2` sprites, `160` measured), `ability-intimidate` (`30/30` sprites, `461` measured), `nature-modest` (`6/6` sprites, `251` measured), `gift-set` (`1/1` sheet sprite, `5/5` docArt, `105` measured), `saved-teams` (`18/18` sheet sprites, `33/33` docArt, `346` measured), `share-card` (`1/1` rendered card img, `16/16` docArt, `85` measured), `share-poster` (`1/1` rendered poster img, `16/16` docArt, `85` measured), `share-sheet` (`1/1` rendered sheet img, `16/16` docArt, `85` measured), `team-sheet-dossier` (`6/6` sheet sprites, `21/21` docArt, `917` measured).

---

## 3. Active Component Findings on `origin/alt/hh-homescreen` (`b2a752478`), Grouped by Component

### R1 — Item Sheet Header Title in WebKit (`item-charizardite-y` `div.is-tab.kd-item`) — **major**
- **Detector:** `(1) MID_WORD_BREAK`
- **Width Range (`checked` on `b2a752478`):** **WebKit `700px` (`day` & `night`)** (`0` findings in Chromium `320–2560px`, where `"Charizardite"` fits with ~1px to spare).
- **Proof (`input -> now -> should`):**
  - Open `V2.openItemSheet('Charizardite Y')` in WebKit at `700×900` (Sim's Mac split-screen Safari/WebKit width) -> Inside the gold `EVIDENCE · ITEM` tag beside `23% of tournament teams`, `"Charizardite"` is ~2px wider in WebKit font metrics and wraps mid-word as **`"Charizardi"` / `"te Y"`** -> Give `.is-tab` title `overflow-wrap: normal` / slightly smaller clamp floor at `700–760px` so `"Charizardite"` stays whole on line 1 (`"Charizardite"` / `"Y"` or single line) in WebKit as well as Chromium.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/item-charizardite-y_webkit_day_dpr1_h900_w700_MID_WORD_BREAK__div-is-tab-kd-item.png`

### R2 — This Week "Most used this week" `.k-card` Name Clipping in WebKit (`#weekly` `button.k-card`) — **major**
- **Detectors:** `(2) TEXT_OVERLAP` / `(6) TEXT_CLIP`
- **Width Range (`checked` on `b2a752478`):** **WebKit `1024px` (`day` & `night`)** (`0` findings in Chromium `320–2560px`).
- **Proof (`input -> now -> should`):**
  - Open `#weekly` in WebKit at `1024×900` -> In the 6-across `"Most used this week"` roster row, card #5's `"Basculegion"` extends past `button.k-card`'s slanted `clip-path` right edge, visibly slicing off the trailing `'n'` into **`"Basculegio"`** (and `"Incineroar"` / `"Kingambit"` touch their right edges) -> Step down `.k-card` name size or use 3×2 cards up to `1080px` so 11-letter names like `"Basculegion"` never clip inside 6-across cards in WebKit.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/weekly_webkit_night_dpr1_h900_w1024_TEXT_OVERLAP__button-k-card.png`

### R3 — Team Sheet Dossier Move Tile Clipping (`team-sheet-dossier` `button.k-move`) — **major**
- **Detector:** `(6) TEXT_CLIP` (`clip-path`)
- **Width Range (`checked` on `b2a752478`):** **Chromium `380px` (`day` & `night`)**.
- **Proof (`input -> now -> should`):**
  - Open `V2.openTeamSheet()` at `380×900` -> In the narrow 2-column move grid right at the `380px` boundary, `"Clangorous Soul"` (`Kommo-o` #05) and `"Earthquake"` (`Garchomp` #01) extend `3px` past `button.k-move`'s `clip-path` right edge (`271px > 268px`), visibly slicing the `'s'` of **`"Clangorous"`** in half -> Extend the `<380px` compact move-tile padding/font rule to `<=390px` (or `<=400px`) so `"Clangorous"` and `"Earthquake"` have clean right-side breathing room.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/team-sheet-dossier_chromium_night_dpr1_h900_w380_TEXT_CLIP__button-k-move.png`

### R4 — Mystery Gifts Stamp-Sheet Filter Sentence (`#gifts` `div.k-sent.u`) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM` (Sim's rule 13)
- **Width Range (`checked` on `b2a752478`):** **Chromium `480–540px` (`day` & `night`, `6–7` steps) + `700px` (`day`, `1` boundary step)** (`710–750px` and WebKit `700px` are now clean after `651fd24f8`).
- **Proof (`input -> now -> should`):**
  - Open `#gifts` at `510×900` -> Under `3 · The stamp sheet`, `Show [all · 8] [Pokémon · 4]` sit on row 1 (`3` items) while `[items · 4]` wraps alone onto row 2 (`[3+1]`) -> Apply the compact `.k-sent` sizing across `480–550px` (and inclusive of `700px`) or keep the three filter chips grouped so `[items · 4]` never sits alone on row 2.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/gifts_chromium_night_dpr1_h900_w510_LONE_ROW_ITEM__div-k-sent-u.png`

### R5 — Build "Plots that worked" Compact Winner 6th Mini-Sprite (`#build` `.pl-wsix img`) — **minor**
- **Detector:** `(5) SPRITE_COVERED`
- **Width Range (`checked` on `b2a752478`):** **Chromium `390–690px` (`day` & `night`, `31` steps), WebKit `390, 430px` (`day` & `night`), and `dpr=2` `390px` (`day` & `night`)**.
- **Proof (`input -> now -> should`):**
  - Open `#build` at `390–690×900` and scroll to `Plots that worked` compact winner rows #2 & #3 -> The 6th mini-sprite (`983.webp` Kingambit) slightly overhangs into the `.pl-wa` action strip below so `"Compare ›"` covers ~35% of its opaque lower pixels -> Add `2–4px` bottom margin on `.pl-wsix` below `700px` so the sprite strip clears `"Compare ›"`.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/build_w410_winners.png`

---

## 4. Confirmed-Fixed Components from Partial Pushes #1 & #2 (`0` Findings on `b2a752478`, `checked`)

Every component below was caught during S13 Partial Push #1 (`8ddecacb1` on `b426cfa53`) or Partial Push #2 (`599942667` on `478104380`) and is now **confirmed fixed (`0` hits)** on `origin/alt/hh-homescreen` (`b2a752478`):
- **C1 (Chromium) — Item & Ability Sheet Header Titles (`Leftovers` `700–760px`, `Charizardite Y` Chromium `700–860px`, `Intimidate` `700px`):** `0` hits across `320–2560px` in Chromium `day` & `night` (`checked`; only WebKit `700px` `Charizardite Y` remains as **R1** above).
- **C2 — Saved Teams Sheet (`saved-teams` overlap at `320–360, 700–1250px`, lone `Team Poster ›` `[3+1]` at `380–500, 700–1030px`, `320px` overflow):** `0` hits across all `225` widths `day` & `night`, WebKit, `dpr=2`, and `h=700/1100` (`checked`).
- **C3 — Kommo-o Hero `h1.k-h1.u` (`970–1300px` `"Kommo-"` / `"o."`):** `0` hits (`checked`).
- **C4 — Nature & Move Sheet Stat Strips (`nature-modest` `[3+1]`, `move-hyper-voice` `[5+1]`):** `0` hits (`checked`).
- **C5 — Mystery Gift Set Sheet (`gift-set` `320–330px` overflow):** `0` hits (`checked`).
- **C6 — Pokémon Legality Strip (`p.pk-basics` `[3+1]` at `320–370px`):** `0` hits across all 4 Pokémon pages (`checked`).
- **C7 — Team Sheet Dossier (`350px` & `970–990px` horizontal overflow):** `0` overflow hits (`checked`; only `380px` move-tile `clip-path` clip **R3** found).
- **C9 — Home "The top 10 right now" (`320–370px` & `1100–1140px` name × score overlap):** `0` hits across `320–2560px` `day` & `night`, WebKit, `dpr=2`, and `h=700/1100` (`checked`).
- **C10 — Usage Share Scale Axis Ticks (`700–810px` tick pile-up & `40%`×`50%` overlap + `360px` `Reg M-C`):** `0` hits across `320–2560px` `day` & `night`, WebKit, `dpr=2`, and `h=700/1100` (`checked`).
- **C11 (Chromium) — This Week (`960–1070px` rise/fall overflow & overlap, `960–1020px` 6th sprite under stub, `Champions-MC` break, `.wk-tile.wx` clip):** `0` hits across all `225` widths in Chromium `day` & `night` (`checked`; only WebKit `1024px` `.k-card` **R2** remains).
- **C12 — Meta S-Tier Podium (`1100–1300px` `span.rs-nm` overlap):** `0` hits across `320–2560px` `day` & `night` and WebKit (`checked`).
- **C13 — My Team Score Card (`320–360px` `"Tournament ready"` overflow & `1130–1150px` `Reg M-C` break):** `0` hits across `320–2560px` `day` & `night`, WebKit, `dpr=2`, and `h=700/1100` (`checked`).
- **C14 — Battle (`360–370px` item label collision & `Kommo-o` Watch Out break):** `0` hits across `320–2560px` `day` & `night`, WebKit, `dpr=2`, and `h=700/1100` (`checked`).
- **C15 (stamps) — Gifts Stamp Dates (`1100–1310px` `"Aug '26"` clip):** `0` hits (`checked`).
- **C16 (chips & event title) — Build (`380px` & `1280–1380px` quick-pick chip clipping `"Incinero…"` / `"Sneasl…"` & `Reg M-C` event heading break):** `0` hits (`checked`).
- **C17 — Track Record (`"top-8"` breaking as `"top-"` / `"8"`):** `0` hits across `320–2560px` `day` & `night`, WebKit, and `dpr=2` on `b2a752478` (`checked`).

---

## 5. Reusable Test Usage (`experiments/refuses-to-break.mjs`)

```bash
# Prove all 7 detectors + setup gate fail on broken CSS/assets (~15s):
node experiments/refuses-to-break.mjs --self-test

# Full S13 matrix (builds with today's origin/main -- out/ and restores out/ automatically):
node experiments/refuses-to-break.mjs

# Targeted sweeps against an existing worktree or view subset:
node experiments/refuses-to-break.mjs --repo-dir=/path/to/worktree --preset=cr-900 --themes=day,night --views=home,team,usage
node experiments/refuses-to-break.mjs --preset=webkit --views=item-charizardite-y,weekly
```

## 6. What I'm Unsure About / Not Checked
- **Public-only `/install` (`Get the App`) route (`not checked` in `/dist/v2.html`):** Because JOB S13 specifies `node build.mjs --v2 --preview-data --art=../src/v2/art/` and `/dist/v2.html` (where `window.__NP_PUBLIC` is falsy), `V2.pages.install` is intentionally unregistered in `/dist/v2.html`; testing `/install` requires the `--public` build (`dist/public/install/index.html`).
- **Share card/poster/sheet internal canvas pixel layout (`not checked` by DOM text Range detectors):** `share-card`, `share-poster`, and `share-sheet` render their team graphic to `<canvas>` -> `blob:` `<img>`; `experiments/refuses-to-break.mjs` verifies the rendered image loads (`naturalWidth > 0`, `0` errors) and checks all surrounding sheet chrome/controls/captions across `320–2560px`, but text drawn inside the rasterized canvas bitmap is not DOM text.
