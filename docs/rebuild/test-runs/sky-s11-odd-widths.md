# Sky S11 — Odd Window Sizes on the Public Build (`origin/alt/hh-batch7` @ `f5aafcd58`)

What I'd need to know that I wasn't told: Nothing missing.

## 1. Scope & Setup

- **Branch / commit:** `origin/alt/hh-batch7` at `f5aafcd58` (no code modified; report + screenshots only) — checked (`git rev-parse --short HEAD` -> `f5aafcd58`).
- **Build & HTTP server:**
  - Command: `PUBLIC_SITE_ANYWHERE=1 node public-site.mjs /tmp/sky-s11-site` (using today's `out/` committed on `origin/alt/hh-batch7`), then `rm -rf app/dist` so `app/dist/` in the repo stayed clean.
  - Exit code: `0`
  - Exact build summary line: `public-site: 1482 files in ../../../../tmp/sky-s11-site (data: 14 documents, 3 empty: singles, status, info; left out: v2.js.map)`
  - Plain meaning: Built the full 1,482-file public site with today's `out/` data and served it over local HTTP (`127.0.0.1`) honouring `_redirects` and proper MIME types — checked (`s11-odd-widths.mjs`).
- **Viewports, themes & browser engines (`24` configs × `7` pages = `168` views):**
  - **Chromium (`20` configs):** `360×844`, `414×844`, `768×900`, `834×900`, `1024×900`, `1180×900`, `1280×900`, `1366×900`, `1600×900`, `1920×900` in both `day` and `night` themes (`isMobile: true` under `700`, `hasTouch: true` under `1100`) — checked.
  - **WebKit (`4` configs):** `834×900` and `1180×900` in both `day` and `night` themes — checked.
- **Pages checked on every configuration (`7` pages):**
  1. **Home** (`/`)
  2. **Pokémon page — Garchomp** (`/pokemon/garchomp`)
  3. **This Week** (`/this-week`)
  4. **Meta** (`/meta`)
  5. **Usage** (`/usage`)
  6. **Team builder with a pasted team** (`/team` after importing a 6-Pokémon Champions Showdown paste — `Charizard-Mega-Y`, `Garchomp`, `Incineroar`, `Rillaboom`, `Sneasler`, `Sinistcha` — via `[data-v2import]` -> `[data-impin]` -> `[data-impgo]` and waiting for Suggestions + Matchups + Team Checks to finish rendering)
  7. **Search** (`/` with `[data-v2search]` opened, checked both in its empty-query state and with `"garch"` typed into `[data-v2q]`)
- **Audit run command:**
  - Command: `node <scratch>/s11-odd-widths.mjs /tmp/sky-s11-site`
  - Exit code: `0`
  - Exact summary line: `Total views: 168 pageErrs: 0 consoleErrs: 0`
  - Plain meaning: All 168 views loaded with `0` `pageerror`s, `0` `console.error`s, `0` horizontal scrollbars (`scrollWidth <= innerWidth + 1` on every single view), and `0` empty vertical strips (`> 135px`) inside cards/slips — checked (`s11-results.json`).

---

## 2. Per-Page & Per-Width Matrix (`day` and `night`)

Legend:
- `clean` = `0` horizontal scroll, `0` cut-off text, `0` overlap, `0` empty strips, `0` lone tiles / half-filled rows (`day` & `night` identical).
- `F1`..`F4` = real visual findings detailed in Section 3 (each verified in both `day` and `night` with screenshots).
- `(N5)` = minor 2-column pairing note on `/pokemon/garchomp` (Section 3, Note 5).

### 2.1 Chromium (`10` Widths × `day` + `night`)

| Page | `360×844` | `414×844` | `768×900` | `834×900` | `1024×900` | `1180×900` | `1280×900` | `1366×900` | `1600×900` | `1920×900` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Home** (`/`) | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` |
| **Garchomp** (`/pokemon/garchomp`) | `clean` | `clean` | `clean (N5)` | `clean (N5)` | `clean (N5)` | `clean (N5)` | `clean (N5)` | `clean (N5)` | `clean (N5)` | `clean (N5)` |
| **This Week** (`/this-week`) | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` |
| **Meta** (`/meta`) | `clean` | `clean` | `clean` | `clean` | `clean` | **`F4` lone fact** | **`F4` lone fact** | `clean` | `clean` | `clean` |
| **Usage** (`/usage`) | **`F1` text overlap/clip** | `clean` | `clean` | `clean` | **`F2` lone tile** | **`F1` text overlap/clip** | `clean` | `clean` | `clean` | `clean` |
| **Team (pasted 6)** (`/team`) | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | **`F3` mid-word break + lone chip** | `clean` | `clean` |
| **Search** (`empty` + `"garch"`) | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` | `clean` |

### 2.2 WebKit (`2` Widths × `day` + `night`)

| Page | WebKit `834×900` (`day` & `night`) | WebKit `1180×900` (`day` & `night`) |
| --- | --- | --- |
| **Home** (`/`) | `clean` | `clean` |
| **Garchomp** (`/pokemon/garchomp`) | `clean (N5)` | `clean (N5)` |
| **This Week** (`/this-week`) | `clean` | `clean` |
| **Meta** (`/meta`) | `clean` | **`F4` lone fact** (`Base Speed 120` `[2+1]`) |
| **Usage** (`/usage`) | `clean` (`173.3px` gap between `FIGHTING` and `100%`) | **`F1` text clip/collision** (`FIGHTING` clipped to `FIGHTIN` right into `100%`, `-8.3px` box overlap) |
| **Team (pasted 6)** (`/team`) | `clean` | `clean` |
| **Search** (`empty` + `"garch"`) | `clean` | `clean` |

---

## 3. Findings (With Proof & Screenshots)

### Finding F1 (`major`) — `/usage` (`How Sneasler is played` -> `MOVES`): `FIGHTING` collides with and clips against `100%` at `360px` and `1180px`

- **Severity:** `major` (visible text collision / cut-off letter `G` in `FIGHTING` on the default `#1` Pokémon Sneasler)
- **Affected views (`checked`):**
  - Chromium `360×844` `day` & `night` (`4×13px` ink overlap; `FIGHTING` clipped to `FIGHTIN` touching `100%`)
  - Chromium `1180×900` `day` & `night` (`2×13px` ink overlap; `FIGHTING` touches/overlaps `100%`)
  - WebKit `1180×900` `day` & `night` (`span.k-mt` right `273.2px` vs `b.k-mp` left `264.9px`, `-8.3px` overlap; `FIGHTING` clipped to `FIGHTIN` touching `100%`)
  - Clean at `414`, `768`, `834`, `1024`, and `1280+`.
- **Proof (`input -> now -> should`):**
  - `input`: Open `/usage` at `360×844` or `1180×900` (`day` or `night`, Chromium or WebKit `1180`) and look at Step `2` (`How Sneasler is played` -> `MOVES` -> first card `Close Combat`).
  - `now`: Inside `li.us-bar > button.k-move`, the 2-column `.k-moves` grid makes each move card narrow enough at `360px` (phone 2-up) and at `1180px` (right after `.us-groups` switches to 3 columns at `1100+`) that `FIGHTING` (`span.k-mt > span`) collides with `100%` (`b.k-mp.u`), rendering as `FIGHTIN100%`.
  - `should`: `FIGHTING` and `100%` should stay separated with readable breathing room and no clipped letters at every phone and desktop width.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-360-day-1-text.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-360-night-1-text.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-1180-day-1-text.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-1180-night-1-text.png`
  - `docs/rebuild/test-runs/sky-s11-shots/webkit-usage-1180-day-1-text.png`

---

### Finding F2 (`minor`, Sim's Rule 13) — `/usage` (`How Sneasler is played` -> `.us-groups`): `NATURES` drops onto a lone half-filled row `[1 + 2 + 1]` at `1024×900`

- **Severity:** `minor` (Rule 13: lone tile / half-filled row with blank right column at `1024px` only)
- **Affected views (`checked`):**
  - Chromium `1024×900` `day` & `night`
  - Clean at `768×900` and `834×900` (where `ITEMS` sits in column 1 and `ABILITIES` + `NATURES` stack cleanly together in column 2, ending level at `611px` vs `612px`) and clean at `1180+` (where `MOVES`, `ITEMS`, and `ABILITIES + NATURES` form 3 balanced columns).
- **Proof (`input -> now -> should`):**
  - `input`: Open `/usage` at `1024×900` (`day` or `night`) and scroll to `How Sneasler is played` (`.us-groups`).
  - `now`: `.us-groups` lays out its 4 groups as `[1 + 2 + 1]`: `MOVES` full width on row 1, `ITEMS` + `ABILITIES` side by side on row 2, and `NATURES of 3,005 teams` alone on row 3 spanning `48%` of the `856px` container with the entire right column empty.
  - `should`: At `1024px`, `ABILITIES` and `NATURES` should stay paired in column 2 beside `ITEMS` (as they already do at `768px` and `834px`) until the 3-column layout activates at `1100px+`.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-1024-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-usage-1024-night-1-lone_tile.png`

---

### Finding F3 (`major`) — `/team` (with pasted 6-Pokémon team): `Garchomp` breaks mid-word as `"Garchom"` / `"p"` in `Suggestion 1` at `1366×900` (plus lone `[all 30]` chip row)

- **Severity:** `major` (mid-word single-letter wrap `"Garchom"` / `"p"` in a Pokémon name on a common laptop width `1366×900`)
- **Affected views (`checked`):**
  - Chromium `1366×900` `day` & `night`
  - Clean at `360–1280` and `1600–1920`.
- **Proof (`input -> now -> should`):**
  - `input`: Open `/team` at `1366×900` (`day` or `night`), paste the 6-Pokémon team (`Charizard-Mega-Y`, `Garchomp`, `Incineroar`, `Rillaboom`, `Sneasler`, `Sinistcha`), and scroll to Step `1` (`The upgrade and the plan` -> `Suggestion 1`).
  - `now`: Inside the 2-swap card (`Rillaboom -> Primarina`, `Garchomp -> Mega Raichu Y`), `div.tm-swaps > div.tm-chg > span.tm-sw > span` wraps `Garchomp` mid-word across two lines as `"Garchom"` / `"p"`. Beside it in the right column (`Matchups`), the `Show me` filter row also wraps its last button `[all 30]` onto a lone third row (`Show me [stand-outs]` / `[top 10] [top 12 grid]` / `[all 30]`).
  - `should`: Single-word Pokémon names inside `.tm-sw` should never break mid-word (`white-space: nowrap` or wider name track before wrapping the swap row), and the `Show me` buttons should avoid leaving a single `[all 30]` chip orphaned on row 3.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-team-pasted-1366-day-1-break.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-team-pasted-1366-night-1-break.png`

---

### Finding F4 (`minor`, Sim's Rule 13) — `/meta` (`Who wins right now` spotlight `.gs-facts`): `Base Speed 120` wraps onto a `[2 + 1]` lone fact cell at `1180×900` and `1280×900`

- **Severity:** `minor` (Rule 13: `[2 + 1]` half-filled stat row inside the hero spotlight at `1180` and `1280`)
- **Affected views (`checked`):**
  - Chromium `1180×900` `day` & `night` (`235px` container, `Base Speed 120` spans `29%` on row 2)
  - WebKit `1180×900` `day` & `night` (`242px` container, `Base Speed 120` spans `29%` on row 2)
  - Chromium `1280×900` `day` & `night` (`285px` container, `Base Speed 120` spans `24%` on row 2)
  - Clean at `360–1024` (where `.ra-spot` gives `.gs-facts` enough width for `1` row of `3`) and clean at `1366–1920` (`1` row of `3`).
- **Proof (`input -> now -> should`):**
  - `input`: Open `/meta` at `1180×900` or `1280×900` (`day` or `night`, Chromium or WebKit `1180`).
  - `now`: In the right column of `.ra-spot` (`Sneasler · 97 S tier`), `.gs-facts` puts `Of teams 38.5%` and `Win rate 52.0%` on row 1 and wraps `Base Speed 120` alone onto row 2 (`[2 + 1]`).
  - `should`: Either fit all 3 compact stat items on 1 row at `1180–1280` or distribute them evenly without an orphaned 3rd cell.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-meta-1180-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-meta-1180-night-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-meta-1280-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-meta-1280-night-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/webkit-meta-1180-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/webkit-meta-1180-night-1-lone_tile.png`

---

### Note N5 (Informational / Borderline, Visually Clean) — `/pokemon/garchomp` `.pk-pst` 2-Column Stats + Speed Grid (`768–1920`)

- **Observed (`checked`):** Inside `.pk-pane.pk-pst` on `/pokemon/garchomp` (`768–1920` in Chromium and `834/1180` in WebKit), the DOM container has 3 children laid out in 2 columns: Base Stats (top-left), Speed Benchmarks (spanning right), and the Ability summary paragraph (`Rough Skin (most used, 98%)...`) placed in column 1 beneath Base Stats (`46–49%` width). Visually, Base Stats + Abilities on the left balance the taller Speed Benchmarks table on the right (ending within ~10–25px of each other), so it reads as an intentional 2-column pairing rather than a broken card grid. Included for completeness with reference screenshots:
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-pokemon-garchomp-768-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/chromium-pokemon-garchomp-1024-day-1-lone_tile.png`
  - `docs/rebuild/test-runs/sky-s11-shots/webkit-pokemon-garchomp-834-day-1-lone_tile.png`

---

## 4. What Was Not Checked / Remaining Uncertainty

- **Other Pokémon pages beyond `/pokemon/garchomp`:** Per S11's scope, Garchomp was the Pokémon page checked across all 24 configurations; Pokémon with unusually long hyphenated or form names (e.g., `Paldean Tauros (Aqua)` or `Mega Charizard Y`) on `/pokemon/<slug>` at odd widths were **not checked** in this run.
- **Collapsed folds / secondary tabs on the 7 pages:** Default rendered states (plus `Search` empty and `"garch"`, and `/team` after pasting a 6-Pokémon team with Suggestions + Matchups settled) were checked across all 24 configurations; non-default Matchups sub-tabs (`Top 12 grid`, `All 30`) and `Show 50 more` expanded rows on `/usage` at odd widths were **not checked**.
- **Classic non-overlay Windows scrollbars (`15–17px` wider gutter):** Headless Chromium and WebKit use overlay scrollbars (`innerWidth === document.documentElement.clientWidth`); desktop windows with permanent classic scrollbars shifting effective content width by `~15px` were **not checked** in this run.
