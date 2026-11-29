# Sky JOB S13 — "Refuses to break" (Partial Report #1: Harness + All Sheets & Pokémon Pages)

What I'd need to know that I wasn't told: Nothing missing. (One data note: `Choice Specs` is listed in `V2.IS_NOT_IN` at `app/src/v2/pages/infosheet.js:109` — `"Items not in Pokémon Champions get no sheet"` — so `V2.openItemSheet('Choice Specs')` intentionally returns without opening a sheet (`checked` in source + browser). To cover both what Sim sees when searching `Choice Specs` and multi-word item sheets, `experiments/refuses-to-break.mjs` checks Search open on `"choice"` showing the `Choice Specs · Not in Pokémon Champions` item row, plus `Leftovers`, `Focus Sash`, and `Charizardite Y` item sheets.)

> **Status: PARTIAL PUSH #1** (per S13 instruction: *"push partial findings every ~30 minutes so HH can fix while you continue"*).
> - **Completed (`checked`):** Reusable `experiments/refuses-to-break.mjs` + `7/7` deliberate bad-CSS `--self-test` + Chromium `320–2560px` step `10` (`225` widths, `height=900`, `dpr=1`) across all **4 Pokémon pages** (`Garchomp`, `Mega Charizard Y`, `Kommo-o`, `Basculegion-F`) and all **14 sheets** (`Calm Mind`, `Hyper Voice`, `Leftovers`, `Focus Sash`, `Charizardite Y`, `Liquid Voice`, `Intimidate`, `Modest`, Mystery Gift set, Saved Teams with 3 teams, Share Your Team `card` / `poster` / `sheet`, and Team Sheet Dossier) — `4,050` viewport checks in `/tmp/s13-sheets-day.json` (plus `night` Pokémon passes).
> - **Running next (`not checked` yet in this partial push):** All **15 Nav & Footer pages** (`Home`, `Build`, `My Team` with pasted 6, `Battle` with Their Six filled, `Meta`, `Usage`, `Sets`, `This Week`, `News`, `Gifts`, `Track Record`, `Search` open, `About`, `How We Calculate`) across `320–2560px` step `10` (`day` + `night`), `night` sheets, extra heights (`700`, `1100`), `deviceScaleFactor: 2` (`390, 760, 1440`), and WebKit (`360, 390, 430, 700, 760, 820, 1024, 1180, 1366`).

---

## 1. Setup & Detector Self-Test (`checked`)

- **Base tested:** `origin/alt/hh-batch8` (`b426cfa53`), no site code changed (`checked` via `git status`).
- **Build & HTTP serve (`checked`):**
  - Command: `git checkout origin/main -- out/`, `node build.mjs --v2 --preview-data --art=../src/v2/art/` (in `app/`), `git restore --staged --worktree --source=HEAD -- out/`.
  - Exit code: `0`. Last line: `built dist/v2.html (4572 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`.
  - `git status --short -- out/`: empty (`checked`).
  - Served `app/` over local HTTP (`http://127.0.0.1:<port>/dist/v2.html`), verifying on every view BEFORE measuring that `document.fonts` loaded families include both `Instrument Sans` and `Unbounded`, `sprites loaded === sprites total > 0`, and `measured > 0` (`checked`).
- **7-Detector Deliberate Failure Proof (`--self-test`, `checked`):**
  - Command: `node experiments/refuses-to-break.mjs --self-test --no-build`
  - Exit code: `0`
  - Exact last line: `=== SELF-TEST PASSED: 7/7 detectors verified able to fail ===`
  - Plain meaning: Injecting one deliberate bad CSS/DOM defect per detector on HTTP-served `/dist/v2.html#home` (`sprites=157/157`, `fonts=[Instrument Sans, Unbounded, Instrument Sans Fallback]`, `measured=1066 els / 598 words`) proved all 7 detectors fail when broken:
    1. `(1) MID_WORD_BREAK` -> caught `Word "Lef" / "tovers" broke across lines mid-word` (`checked`)
    2. `(2) TEXT_OVERLAP` -> caught `Text "Garchomp" overlaps "48.2%" by 42.0×15.5px` (`checked`)
    3. `(3) RIGHT_OVERFLOW` -> caught `Element extends past right edge (3200px > 820px)` (`checked`)
    4. `(4) LONE_ROW_ITEM` -> caught `Row pattern [3+1]: lone "LoneBtn" on last row beneath 3-item row` (`checked`)
    5. `(5) SPRITE_COVERED` -> caught `Sprite (10089.webp) covered 70% by "MEGA"` (temporarily enabling `pointer-events: auto` during `elementsFromPoint` so `pointer-events: none` sprites and badges are hit-tested accurately) (`checked`)
    6. `(6) TEXT_CLIP` -> caught `Text clipped by overflow:hidden ("Supercalifragilistic clipped label", scrollWidth=262 > clientWidth=60)` (`checked`)
    7. `(7) PAGE_OR_NET_ERROR` -> caught `Image failed to load: /dist/missing-deliberate-404-sprite.webp` + HTTP 404 (`checked`)

---

## 2. Findings Grouped by Component (Sheets & Pokémon Pages, `320–2560px` step `10`)

Clean views (`0` findings across all `225` widths `320–2560px` in Chromium `day`, `checked`):
- `move-calm-mind` (`71/71` sprites loaded)
- `item-focus-sash` (`7/7` sprites loaded)
- `ability-liquid-voice` (`2/2` sprites loaded)
- `share-card`, `share-poster`, `share-sheet` (`1/1` blob image + `16/16` doc sprites loaded)

### C1 — Info Sheet Header Tag Title (`div.is-tab h2` on Item & Ability Sheets) — **blocker**
- **Detector:** `(1) MID_WORD_BREAK`
- **Where & Width Ranges (`checked`):**
  - **Item sheet: `Leftovers`** (`div.is-tab.kd-item`) at **`700–760px`** (`7` steps: `700, 710, 720, 730, 740, 750, 760` — directly inside Sim's `700–860px` split-screen range):
    - `700–720px`: `"Leftov"` / `"ers"`
    - `730px`: `"Leftove"` / `"rs"`
    - `740–760px`: `"Leftover"` / `"s"`
  - **Item sheet: `Charizardite Y`** (`div.is-tab.kd-item`) at **`700–860px`** (`17` steps: `700..860` — the entire split-screen range):
    - `700–720px`: `"Chariz"` / `"ardite"` ... `780px`: `"Charizardi"` / `"te Y"` ... `860px`: `"Charizardit"` / `"e Y"`
  - **Ability sheet: `Intimidate`** (`div.is-tab.kd-ability`) at **`700px`** (`1` step: `700`):
    - `700px`: `"Intimidat"` / `"e"`
- **Proof (`input -> now -> should`):**
  - Open Item sheet `Leftovers` at `730×900` (or `740–760×900`) -> `V2.isFit` (`app/src/v2/pages/infosheet.js:62`) returns early above `699.98px`, leaving `h2` at `28px` next to the `62px` `.evbag` + `.is-sh` share block so `"Leftovers"` wraps mid-word as `"Leftove"` / `"rs"` (`730px`) and `"Leftover"` / `"s"` (`740–760px`) -> Title must step down or wrap only between whole words, never mid-word.
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/item-leftovers_chromium_day_dpr1_h900_w730_MID_WORD_BREAK__div-is-tab-kd-item.png`
  - `docs/rebuild/test-runs/sky-s13-shots/item-charizardite-y_chromium_day_dpr1_h900_w780_MID_WORD_BREAK__div-is-tab-kd-item.png`
  - `docs/rebuild/test-runs/sky-s13-shots/ability-intimidate_chromium_day_dpr1_h900_w700_MID_WORD_BREAK__div-is-tab-kd-ability.png`

### C2 — Saved Teams Sheet Card (`article.svt2-card` / `.svt2-six` / `.svt2-acts` / `.np-sheet.fit`) — **blocker**
- **Detectors:** `(2) TEXT_OVERLAP`, `(1) MID_WORD_BREAK`, `(4) LONE_ROW_ITEM`, `(3) RIGHT_OVERFLOW`
- **Where & Width Ranges (`checked` on `saved-teams` with 3 saved teams):**
  1. **Pokémon names colliding in `.svt2-six` (`TEXT_OVERLAP`)** at **`480–510px`** (1-column sheet) and **`900–1050px`** (2-column `.svt2-grid`, `20` steps total):
     - `"Charizard Y"` overlaps `"Garchomp"` (`up to 15.0×11.2px`), `"Garchomp"` overlaps `"Primarina"` (`8.0×11.2px`), `"Archaludon"` overlaps `"Incineroar"` (`up to 16.0×11.2px`), `"Rillaboom"` overlaps `"Kingambit"` (`7.0×11.2px`), `"Kingambit"` overlaps `"Pelipper"` (`7.5×11.2px`).
  2. **Hyphenated Pokémon name breaking in `.svt2-six` (`MID_WORD_BREAK`)** at **`480–490px`** and **`900–1000px`** (`13` steps):
     - `"Kommo-o"` splits across lines into `"Kommo-"` / `"o"`.
  3. **Action bar wrapping onto a lone second row (`LONE_ROW_ITEM`, Sim's Rule 13)** at **`420–690px`** and **`900–1170px`** (`41` steps):
     - `.svt2-acts` puts `Open`, `Compare`, `Copy for Showdown` on row 1 and wraps `Team Poster ›` alone onto row 2 (`[3+1]`).
  4. **Narrow-phone right-edge overflow & clipped text (`RIGHT_OVERFLOW`)** at **`320px`**:
     - `div.np-sheet.fit` has `scrollWidth=323px > clientWidth=320px`; header `Delete` clips to `"Dele"`, `"Tournament ready"` clips to `"Tournamen"`, and `"Basculegion (F)"` clips to `"Basculegio"`.
- **Proof (`input -> now -> should`):**
  - Open Saved Teams at `930×900` (or `320×900`) -> `.svt2-six` 6-across caption labels collide (`"CharizardGarchompPrimarinaIncineroar"`, `"ArchaludoIncineroar"`), `"Kommo-o"` breaks into `"Kommo-"` / `"o"`, and `Team Poster ›` sits alone on row 2 -> Names must not collide or break mid-name, actions must not leave a `[3+1]` lone row, and `320px` must not overflow/clip.
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/saved-teams_chromium_day_dpr1_h900_w930_TEXT_OVERLAP__article-svt2-card-on.png`
  - `docs/rebuild/test-runs/sky-s13-shots/saved-teams_chromium_day_dpr1_h900_w320_RIGHT_OVERFLOW__div-np-sheet-fit.png`

### C3 — Pokémon Page Hero Headline (`h1 .pk-nm` on `#pokemon=kommo-o`) — **major**
- **Detector:** `(1) MID_WORD_BREAK`
- **Where & Width Range (`checked`):**
  - `#pokemon=kommo-o` (`em.pk-nm`) across **`970–1300px`** (`29` steps: `970, 980, ..., 1250, ..., 1300`).
- **Proof (`input -> now -> should`):**
  - Open `#pokemon=kommo-o` at `1110×900` -> `h1` `"The file on Kommo-o."` breaks after the hyphen in `Kommo-o.`, leaving `"The file on Kommo-"` on line 1 and a lone `"o."` on line 2 -> Keep hyphenated Pokémon species names (`Kommo-o`) unbroken (`white-space: nowrap` / `V2.keepForm`) so `Kommo-o.` moves together onto line 2 or fits on line 1.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/mon-kommo-o_chromium_day_dpr1_h900_w1110_MID_WORD_BREAK__em-pk-nm.png`

### C4 — Info Sheet Stat Strip (`dl.is-stats` on Nature & Move Sheets) — **major**
- **Detector:** `(4) LONE_ROW_ITEM` (Sim's Rule 13)
- **Where & Width Ranges (`checked`):**
  - **Nature sheet (`Modest`):** **`320–750px`** (`44` steps: every width from `320` through `750`) — 4 stat cells wrap `[3+1]` (`Raises` | `Lowers` | `Pokémon run it` on row 1; lone `Teams 6,480` on row 2).
  - **Move sheet (`Hyper Voice`):** **`700–710px`** (`2` steps: `700, 710`) — 6 stat cells wrap `[5+1]` (`Power` | `Accuracy` | `PP` | `Priority` | `Hits Both foes` on row 1; lone `Contact No` on row 2).
- **Proof (`input -> now -> should`):**
  - Open `Modest` at `730×900` or `Hyper Voice` at `710×900` -> `dl.is-stats` leaves 1 lone stat cell on row 2 beneath a 3-cell or 5-cell row -> Balance into even rows (`[2+2]` / `[4]` for 4 stats; `[3+3]` / `[6]` for 6 stats).
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/nature-modest_chromium_day_dpr1_h900_w730_LONE_ROW_ITEM__dl-is-stats.png`
  - `docs/rebuild/test-runs/sky-s13-shots/move-hyper-voice_chromium_day_dpr1_h900_w710_LONE_ROW_ITEM__dl-is-stats.png`

### C5 — Mystery Gift Set Sheet (`div.pr-setsh` inside `div.np-sheet.sm`) — **major**
- **Detector:** `(3) RIGHT_OVERFLOW`
- **Where & Width Range (`checked`):**
  - `gift-set` (`Machamp` Mystery Gift set sheet) at **`320–330px`** (`2` steps: `320, 330`).
- **Proof (`input -> now -> should`):**
  - Open Mystery Gift set sheet at `330×900` -> `div.np-sheet.sm` overflows horizontally (`scrollWidth=335px > clientWidth=320..330px`); `.pr-sethd` (`120px` sprite beside `h2` `"Machamp"`) pushes `"Machamp"` past the sheet's right edge, clipping the final `"p"` -> Shrink/stack `.pr-sethd` or step down `h2` on `<360px` phones so nothing overflows or clips.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/gift-set_chromium_day_dpr1_h900_w330_RIGHT_OVERFLOW__div-np-sheet-sm.png`

### C6 — Pokémon Page Legality Strip (`p.pk-basics` on Pokémon Pages) — **minor**
- **Detector:** `(4) LONE_ROW_ITEM` (Sim's Rule 13)
- **Where & Width Ranges (`checked`):**
  - `Garchomp`: **`700–740px`** (`5` steps) — `[3+1]` with lone `✓ Has a Mega`
  - `Kommo-o` & `Basculegion-F`: **`700–730px`** (`4` steps each) — `[3+1]` with lone `✓ No Mega`
  - `Mega Charizard Y`: **`480–490px`** and **`700–2560px`** (`174` steps, because `"✓ Holds Charizardite Y"` is wider than `"✓ Has a Mega"` inside the narrow left card column!) — `[3+1]` with lone `✓ Holds Charizardite Y`.
- **Proof (`input -> now -> should`):**
  - Open `#pokemon=garchomp` at `720×900` (or `#pokemon=charizard-mega-y` at `750×900`) -> `p.pk-basics` places 3 check items on row 1 and 1 lone check item on row 2 (`[3+1]`) -> Wrap as `[2+2]` when all 4 do not fit on 1 row.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/mon-garchomp_chromium_day_dpr1_h900_w720_LONE_ROW_ITEM__p-pk-basics.png`

### C7 — Team Sheet Dossier (`div.ts2.sh2` / `div.np-sheet`) — **minor**
- **Detectors:** `(1) MID_WORD_BREAK`, `(3) RIGHT_OVERFLOW`
- **Where & Width Ranges (`checked`):**
  - **`350px` (`MID_WORD_BREAK`):** `.k-lead` `"Reg M-C doubles"` breaks across the hyphen into `"Reg M-"` on line 1 and lone `"C doubles"` on line 2.
  - **`970–990px` (`RIGHT_OVERFLOW`):** `.np-sheet` has `2px` horizontal overflow (`scrollWidth=908..928px > clientWidth=906..926px`).
- **Worst-width screenshots:**
  - `docs/rebuild/test-runs/sky-s13-shots/team-sheet-dossier_chromium_day_dpr1_h900_w350_MID_WORD_BREAK__div-ts2-sh2.png`
  - `docs/rebuild/test-runs/sky-s13-shots/team-sheet-dossier_chromium_day_dpr1_h900_w980_RIGHT_OVERFLOW__div-np-sheet.png`

### C8 — Pokémon Page Prose Hyphenated Compound Words (`p.pk-abil` / `span.pk-more`) — **minor**
- **Detector:** `(1) MID_WORD_BREAK` (hyphen wrap in body prose)
- **Where & Width Ranges (`checked`):**
  - `#pokemon=kommo-o` (`p.pk-abil`): `450–480, 1040–1100, 1180–1200px` (`14` steps) — `"sound-based"` wraps at hyphen (`"sound-"` / `"based"`).
  - `#pokemon=basculegion-f` (`span.pk-more`): `320, 420–430, 740–790, 970–990, 1790–1840px` (`18` steps) — `"same-type"` wraps at hyphen (`"same-"` / `"type"`).
- **Note:** Ordinary English hyphenated adjectives (`sound-based`, `same-type`), flagged because detector `(1)` strictly reports all hyphenated tokens split across lines; included for completeness.
- **Worst-width screenshot:**
  - `docs/rebuild/test-runs/sky-s13-shots/mon-basculegion-f_chromium_day_dpr1_h900_w770_MID_WORD_BREAK__span-pk-more.png`

---

## 3. What Is Not Checked Yet (In Progress Next)
- Nav & Footer pages (`Home`, `Build`, `My Team`, `Battle`, `Meta`, `Usage`, `Sets`, `This Week`, `News`, `Gifts`, `Track Record`, `Search`, `About`, `How We Calculate`) across `320–2560px` step `10` (`day` + `night`) — `not checked` yet (running immediately next).
- Remaining `night` sheets, WebKit (`360, 390, 430, 700, 760, 820, 1024, 1180, 1366`), `deviceScaleFactor: 2` (`390, 760, 1440`), and heights `700` & `1100` — `not checked` yet (running immediately next).
