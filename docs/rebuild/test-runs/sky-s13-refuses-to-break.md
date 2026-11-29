# Sky JOB S13 — "Refuses to break" (Partial Report #2: All 15 Nav & Footer Pages on `alt/hh-homescreen` `478104380`)

What I'd need to know that I wasn't told: Nothing missing.
- Ordinary prose hyphens (`sound-based`, `same-type`, `in-game`, etc.) are now excluded in `experiments/refuses-to-break.mjs` per HH's 9:45 AM note (`checked`), while hyphenated Pokémon/form/regulation/rank tokens (`Kommo-o`, `Reg M-C`, `Champions-MC`, `top-8`) and all mid-letter breaks (`Leftover` / `s`, `in-g` / `ame`) remain strictly enforced (`checked`).
- `Choice Specs` is in `V2.IS_NOT_IN` (`app/src/v2/pages/infosheet.js:109`), so `experiments/refuses-to-break.mjs` tests Search open on `"choice"` (`Choice Specs · Not in Pokémon Champions`) plus `Leftovers`, `Focus Sash`, and `Charizardite Y` item sheets (`checked`).

> **Status: PARTIAL PUSH #2** (tested against **`origin/alt/hh-homescreen` `478104380`**).
> - **Completed in Push #2 (`checked`):** All **15 Nav & Footer pages** (`Home`, `Build`, `My Team` with pasted 6, `Battle` with Their Six filled, `Meta`, `Usage`, `Sets`, `This Week`, `News`, `Gifts`, `Track Record`, `Search` open, `Search "choice"`, `About`, `How We Calculate`) across `320–2560px` step `10` (`3,375` Chromium viewport checks on `478104380`), plus `--self-test` (`7/7` PASS on `478104380`).
> - **Running final pass next (`not checked` on `478104380` yet; previously checked on `b426cfa53`):** Re-verifying all 18 Sheets & Pokémon pages (`C1–C7` fixes) + `night` + WebKit (`360–1366px`) + `dpr=2` (`390, 760, 1440`) + heights (`700, 1100`) on `478104380`.

---

## 1. Setup & Detector Self-Test on `478104380` (`checked`)

- **Command:** `node experiments/refuses-to-break.mjs --repo-dir=/tmp/s13-hs --self-test`
- **Exit code:** `0`
- **Build line:** `built dist/v2.html (4582 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)` (`static first screen 99 KB`; `out/` restored clean).
- **Exact last line:** `=== SELF-TEST PASSED: 7/7 detectors verified able to fail ===`
- **Setup verified on every view (`checked`):** `Instrument Sans` + `Unbounded` loaded over HTTP; sprites loaded `===` total (`home` `157/157`, `build` `49/49`, `team` `39/39`, `battle` `18/18`, `meta` `53/53`, `usage` `17/17`, `sets` `13/13`, `weekly` `50/50`, `news` `18/18`, `gifts` `4/4`, `track` `6/6`, `search` `4/4`, `search-choice-specs` `1/1`, `about` `2/2` wordmarks, `method` `10/10`).

---

## 2. Nav & Footer Page Findings on `origin/alt/hh-homescreen` (`478104380`), Grouped by Component

Clean Nav & Footer views on `478104380` (`0` findings across all `225` widths `320–2560px` in Chromium `day`, `checked`):
- `sets` (`#sets` — visually verified at `1600px`: `[Best data] [Online tournaments] [Showdown ladder]` sit as a 3-button group on row 2)
- `news` (`#news`)
- `search` & `search-choice-specs` (`V2.openSearch()`)
- `about` (`#about`)
- `method` (`#method` — How We Calculate)

### C9 — Home "The top 10 right now" Rating Rows (`#home` `b.s.u` overlapping Pokémon names) — **blocker**
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked` on `478104380`):** **`320–370px`** (`6` steps: `320..370`) and **`1100–1140px`** (`5` steps: `1100..1140`).
- **Proof (`input -> now -> should`):**
  - Open `#home` at `340×900` (or `1100–1140×900`) -> In `The top 10 right now` 2-column list, Pokémon names collide directly into their blue rating numbers (`"Rillaboom"` overlaps `"97"` by `18.8×11.2px`, `"Kingambit"` overlaps `"97"` by `19.8×11.2px`, `"Incineroar"` overlaps `"95"` by `16.8×11.2px`, `"Mega Charizard Y"` overlaps `"94"` by `25.3×5.5px`, `"Basculegion"` overlaps `"93"` by `20.8×11.2px` at `320px` and `12.1×12.9px` at `1100px`) -> Stack to 1 column on narrow phones (`<380px`) and give the score column `flex-shrink: 0` / proper grid column gap so names never run into their scores.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/home_chromium_day_dpr1_h900_w340_TEXT_OVERLAP__b-s-u.png`

### C10 — Usage Share Scale Axis Ticks (`#usage` `i` / `i.us-odd` above "The top ten") — **blocker**
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Ranges (`checked` on `478104380`):**
  - **`700–810px`** (`12` steps, right in Sim's `700–860px` split-screen range; also confirmed in WebKit `700, 760` and heights `700, 1100`): all six scale ticks (`0`, `10%`, `20%`, `30%`, `40%`, `50%`) pile on top of one another into an unreadable blob (`"10%"` overlaps `"20%"` by `24.0×11.2px`, `"20%"` overlaps `"30%"` by `25.5×11.2px`, `"30%"` overlaps `"40%"` by `26.0×11.2px`).
  - **`320–370px` & `820–1520px`** (`44` steps total): `"40%"` overlaps `"50%"` by `3.9–15.5px`.
  - Also minor at **`360px`**: `p.fine.us-src` breaks `"Reg M-C"` across lines into `"M-"` / `"C"`.
- **Proof (`input -> now -> should`):**
  - Open `#usage` at `740×900` -> Scale ticks above the narrow bar track collide into `"010%20%30%40%50%"` -> Hide intermediate ticks (`10%–40%` or odd ticks) until the bar track itself is wide enough to space them cleanly.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/usage_chromium_day_dpr1_h900_w740_TEXT_OVERLAP__i-us-odd.png`

### C11 — This Week ("Who's on the move" & Winner's Team Tickets on `#weekly`) — **blocker**
- **Detectors:** `(3) RIGHT_OVERFLOW`, `(2) TEXT_OVERLAP`, `(5) SPRITE_COVERED`, `(1) MID_WORD_BREAK`, `(6) TEXT_CLIP`
- **Width Ranges (`checked` on `478104380`):**
  1. **"Who's on the move" Biggest Rise / Biggest Fall (`960–1070px`, `12` steps; also WebKit `1024px`):**
     - Left column's `"2.2% → 5.9%"` overflows into Garchomp's card (`"5.9%"` overlaps `"Garchomp"` card by `58.5×3.2px`), and right column's `"19% → 15%"` extends past the right edge of the window (`995px > 960px`, chopping `"15%"` off at the viewport edge).
  2. **Winner's Team perforated tickets (`960–1020px`, `7` steps):**
     - The 6th team sprite (`10308.webp` Staraptor, `983.webp` Kingambit, `981.webp` Farigiraf) spills across the dashed stub perforation and is covered `100%` by `"151 players"` / `"128 players"` / `"89 players"`.
     - Also on Winner's Team tickets (`720–1460px`, `41` steps): event title `"Champions-MC"` breaks into `"Champions-"` / `"MC"`, and at `480, 1300–1320px` `"M-C"` breaks into `"M-"` / `"C"`.
  3. **WebKit `1024px` "Most used this week" `.k-card` strip (`checked` in WebKit `day`+`night`):**
     - `"Basculegion"` caption overlaps adjacent `"Raichu Y"` card text (`11.1×17.2px`).
  4. **Weather tiles (`li.wk-tile.wx` at `960–970px`):** `"Electric Terrain 4.0%"` / `"Tailwind 50%"` clipped by `2–4px` (`scrollWidth=107 > clientWidth=103`).
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/weekly_chromium_day_dpr1_h900_w990_RIGHT_OVERFLOW__em.png`
  - `docs/rebuild/test-runs/sky-s13-shots/weekly_chromium_day_dpr1_h900_w990_SPRITE_COVERED__img.png`

### C12 — Meta S-Tier Podium Bars & Captions (`#meta` `span.rs-nm`) — **blocker**
- **Detector:** `(2) TEXT_OVERLAP`
- **Width Range (`checked` on `478104380`):** **`1100–1300px`** (`21` steps: `1100, 1110, ..., 1300`; also confirmed in WebKit `1180px`).
- **Proof (`input -> now -> should`):**
  - Open `#meta` at `1190×900` -> All 14 S-tier podium columns squeeze into one row so scores inside bars clip (`97` -> `9`) and Pokémon names below collide horizontally (`"Basculegion"` overlaps `"Garchomp"` by `10.3×12.9px`, `"Garchomp"` overlaps `"Gholdengo"` by `5.3×12.9px`, `"Kingambit"` overlaps `"Incineroar"` by `2.8×12.9px`) -> Step down caption font size / wrap or limit columns per row between `1100–1300px` so neither scores nor names collide.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/meta_chromium_day_dpr1_h900_w1190_TEXT_OVERLAP__span-rs-nm.png`

### C13 — My Team Strength Score Card (`#team` `p.band.u` & `span.mtf-lg`) — **blocker**
- **Detectors:** `(3) RIGHT_OVERFLOW`, `(1) MID_WORD_BREAK`
- **Width Ranges (`checked` on `478104380`):**
  - **`320–360px` (`RIGHT_OVERFLOW`, `5` steps; also WebKit `360px` & `h=700/1100`):** `"Tournament ready"` beside `80` inside the slanted black score card extends past the right edge of the window (`374px > 320px` .. `370px > 360px`), visually chopping `"Tournament"` outside the viewport.
  - **`1130–1150px` (`MID_WORD_BREAK`, `3` steps):** Top eyebrow `span.mtf-lg` `"Legal for Reg M-C ✓"` breaks at the hyphen into `"Legal for Reg M-"` / `"C ✓"` (lone `"C"`).
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/team_chromium_day_dpr1_h900_w340_RIGHT_OVERFLOW__p-band-u.png`
  - `docs/rebuild/test-runs/sky-s13-shots/team_w1140_mtflg.png`

### C14 — Battle Lead Held-Item Labels & Watch Out Prose (`#battle` with Their Six filled) — **major**
- **Detectors:** `(2) TEXT_OVERLAP`, `(1) MID_WORD_BREAK`
- **Width Ranges (`checked` on `478104380`):**
  - **`360–370px` (`TEXT_OVERLAP`, `2` steps):** Under `Bring These Four -> Lead`, held-item labels `<small>` `"Charizardite Y"` and `"Focus Sash"` collide (`"Charizardite YFocus Sash"`, `7.3×11.2px` overlap).
  - **`320, 520, 600, 1110–1120, 1210–1220, 1290, 1710–1730px` (`MID_WORD_BREAK`, `11` steps; also WebKit `1180px`):** `"Kommo-o"` in `Watch Out` (`section.bt-plan`) and `<b>` breaks across lines into `"Kommo-"` / `"o"`.
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/battle_chromium_day_dpr1_h900_w370_TEXT_OVERLAP__small.png`
  - `docs/rebuild/test-runs/sky-s13-shots/battle_w1210_btplan.png`

### C15 — Mystery Gifts Filter Sentence & Stamp Dates (`#gifts` `div.k-sent.u` & `li.pr-sw`) — **major**
- **Detectors:** `(4) LONE_ROW_ITEM`, `(6) TEXT_CLIP`
- **Width Ranges (`checked` on `478104380`):**
  - **`480–540px` & `700–750px` (`LONE_ROW_ITEM`, `13` steps; also WebKit `700px`):** `Show [all · 8] [Pokémon · 4]` sit on row 1 while `[items · 4]` wraps alone onto row 2 (`[3+1]`).
  - **`1100–1310px` (`TEXT_CLIP`, `22` steps; also WebKit `1180px`):** In the 8-across stamp row, month/year labels (`"Aug '26"`, `"Nov '26"`, `"Jun '26"`) exceed the narrow stamp frame (`scrollWidth=78..84 > clientWidth=67..75`) and collide under the `ENDED` postmark.
  - **WebKit `700, 760px` (`MID_WORD_BREAK`):** Live gift parcel text `"in-game"` breaks mid-word inside `"game"` (`"in-g"` / `"ame"`).
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/gifts_chromium_day_dpr1_h900_w730_LONE_ROW_ITEM__div-k-sent-u.png`
  - `docs/rebuild/test-runs/sky-s13-shots/gifts_chromium_day_dpr1_h900_w1210_TEXT_CLIP__li-pr-sw-pr-serial.png`

### C16 — Build Quick-Pick Chips, Winner Mini-Sprites & Event Titles (`#build`) — **major**
- **Detectors:** `(6) TEXT_CLIP`, `(5) SPRITE_COVERED`, `(1) MID_WORD_BREAK`
- **Width Ranges (`checked` on `478104380`):**
  - **`380px` & `1280–1380px` (`TEXT_CLIP`, `12` steps):** Step `03 BUILD AROUND` quick-pick chips truncate Pokémon names with `overflow:hidden; text-overflow:ellipsis` (`"Rillaboo..."`, `"Incinero..."`, `"Kingam..."` at `380px`; `"Sneasler"` `scrollWidth=64 > clientWidth=58` at `1280–1380px`).
  - **`390–690px` (`SPRITE_COVERED`, `31` steps; also `dpr=2` `390px`):** In `Plots that worked` compact winner rows, the 6th mini-sprite (`983.webp` Kingambit) overlaps the `"Compare ›"` action link below it (`35%` covered).
  - **`370–430px` & `700–900px` (`MID_WORD_BREAK`, `16` steps):** Winner event heading `h3.pl-wev` `"Alpensee Tour (Reg M-C) #85"` splits `"M-C"` across lines into `"Reg M-"` / `"C) #85"`.
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/build_w380_step1_clip.png`
  - `docs/rebuild/test-runs/sky-s13-shots/build_w410_winners.png`

### C17 — Track Record Hyphenated `"top-8"` (`#track` `p.trk-rs` / `p.trk-say`) — **minor**
- **Detector:** `(1) MID_WORD_BREAK`
- **Width Range (`checked` on `478104380`):** **`340–370, 590–630, 720–760px`** (`14` steps).
- **Proof (`input -> now -> should`):**
  - Open `#track` at `740×900` -> `"887 top-8 teams"` breaks after the hyphen into `"887 top-"` on line 1 and lone `"8 teams"` on line 2 -> Keep `"top-8"` unbroken (`top&#8209;8`).
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/track_w740_trkrs.png`

---

## 3. Earlier Sheet & Pokémon Findings (from Partial Report #1 on `b426cfa53` — re-verifying against `478104380` next)
- `C1` (`Leftovers` / `Charizardite Y` / `Intimidate` sheet titles `700–860px`), `C2` (`Saved Teams` card overlap / lone `Team Poster ›` / `320px` overflow), `C3` (`#pokemon=kommo-o` `h1` `"Kommo-"` / `"o."`), `C4` (`dl.is-stats` `[3+1]` / `[5+1]`), `C5` (`gift-set` `320–330px` overflow), `C6` (`p.pk-basics` `[3+1]`), `C7` (`Team Sheet Dossier` `350px` `"M-"`/`"C"` & `970–990px` `2px` overflow) — re-running on `478104380` right now to confirm every fix and report any residual width!
