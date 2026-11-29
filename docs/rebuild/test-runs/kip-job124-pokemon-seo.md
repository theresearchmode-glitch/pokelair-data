# Kip Job 124 — Search-Readiness Audit of All 346 Pokémon Pages (`alt/gemini-job124`)

- **Date:** Sun Nov 29, 2026, ~1:53 AM EST (`2026-11-29T06:53Z`)
- **Base audited:** `origin/alt/hh-launch6` (`1dc87cbf`) — **346** Pokémon pages (`app/dist/pokemon/*.html`, excluding `404.html`)
- **Build method (node-only):** Per standing rule (Playwright/Chromium stalls on this machine), built the public HTML heads with `node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` and evaluated each page's exact prerendered body (`V2.preScreen('pokemon', mon)`) in Node `vm` on `app/dist/v2.html` (`--preview-data`). Full `node public-site.mjs site` static prerender **needs a browser check: HH/Maggi**.

---

## 1. Duplicate & Near-Duplicate `<title>` and `<meta name="description">`

Checked across all `346` Pokémon pages (`app/build.mjs:428`):
- **Exact duplicate titles:** `0`
- **Exact duplicate descriptions:** `0`
- **Near-duplicate titles (100% template-identical apart from Pokémon name):**
  - `229` pages: `<MON> in Pokémon Champions: best set, rating & partners`
  - `117` pages (names where the long title exceeds 60 chars): `<MON>: Champions set, rating & partners`
- **Near-duplicate descriptions (100% template-identical apart from Pokémon name):**
  - All **`346 / 346`** pages use the exact same sentence:
    `<MON> in Pokémon Champions doubles: its best tournament set, its rating and its best partners, from real tournament results. Free, no account.`
  - **Key SEO finding:** None of the 346 `<meta name="description">` tags include any Pokémon-specific numbers (rating, tier, usage %, top item, or top partner), so all 346 snippets look like boilerplate to Google.

## 2. Description Length (`< 70` or `> 160` Characters)

- **Under 70 chars:** **`0`**
- **Over 160 chars:** **`0`**
- **Observed range:** `142`–`160` characters (already right up against the 160-char ceiling for long names like `Hisuian Zoroark` / `Mega Abomasnow`).

## 3. Thin First-300-Character Visible Text Check

Checked via `V2.preScreen('pokemon', mon)` across all `346` Pokémon (with `PREVIEW_META`, `228` Pokémon with tournament results):
- **Canonical links:** `346 / 346` valid self-canonicals (`https://nastyplot.org/pokemon/<slug>`).
- **`<h1>` tags:** `346 / 346` present (`The file on <Name>.`; minor detail: non-Mega pages emit a literal `&nbsp;` before the name).
- **Real numbers in first 300 chars of visible text:**
  - **`343 / 346`** include rating/tier or tournament rank numbers (`#N of 228 with results`, rating `0–99`, `S–F tier`, and for played Pokémon, usage `%` or `"On about one tournament team in ..."`).
  - **`3 / 346`** (`tauros-paldea-combat`, `squawkabilly-yellow`, `squawkabilly-white`) have **no tournament results yet** (`"No tournament teams yet: rated from its stats, typing and tools. ... No results yet"` — `tauros-paldea-combat`'s rating number `12 F tier` falls past char 300; the two Squawkabilly forms show `35 F` at char ~295).
  - **Note on unplayed Pokémon (`346 − 228 = 118` Pokémon in the Nov 24 preview snapshot):** `118` pages carry `"No tournament teams yet"` (rated from stats/typing/tools only, 0 tournament usage/sets) — they do show a stat-based rating/tier, so they aren't blank, but on **Reg M-D Day 1** (0 tournament events) all `346` pages will temporarily show `"No results yet"` until the first tournaments land.

## 4. 10 Sample Rows

| Slug | `<title>` | Desc Len | `<h1>` (prerendered) | First 180 chars of visible prerendered text |
|---|---|---:|---|---|
| `venusaur` | `Venusaur in Pokémon Champions: best set, rating & partners` | 145 | `The file on Venusaur.` | `Pokémon A to Z › Venusaur CASE FILE #0003 · POKÉMON The file on Venusaur. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. #23 of 228 with results Venusaur Grass Poison 79 B tier...` |
| `venusaur-mega` | `Mega Venusaur: Champions set, rating & partners` | 150 | `The file on Mega Venusaur.` | `Pokémon A to Z › Mega Venusaur CASE FILE #0003 · POKÉMON The file on Mega Venusaur. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. Mega · #89 of 228...` |
| `charizard` | `Charizard in Pokémon Champions: best set, rating & partners` | 146 | `The file on Charizard.` | `Pokémon A to Z › Charizard CASE FILE #0006 · POKÉMON The file on Charizard. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. #197 of 228... 21 F tier...` |
| `pidgeot-mega` | `Mega Pidgeot: Champions set, rating & partners` | 149 | `The file on Mega Pidgeot.` | `Pokémon A to Z › Mega Pidgeot CASE FILE #0018 · POKÉMON The file on Mega Pidgeot. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. Mega · #172 of 228... 26 F tier...` |
| `mr-mime` | `Mr. Mime in Pokémon Champions: best set, rating & partners` | 145 | `The file on Mr. Mime.` | `Pokémon A to Z › Mr. Mime CASE FILE #0122 · POKÉMON The file on Mr. Mime. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. #194 of 228... 22 F tier...` |
| `houndoom-mega` | `Mega Houndoom: Champions set, rating & partners` | 150 | `The file on Mega Houndoom.` | `Pokémon A to Z › Mega Houndoom CASE FILE #0229 · POKÉMON The file on Mega Houndoom. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. Mega · #121 of 228... 36 F tier...` |
| `metagross-mega` | `Mega Metagross: Champions set, rating & partners` | 151 | `The file on Mega Metagross.` | `Pokémon A to Z › Mega Metagross CASE FILE #0376 · POKÉMON The file on Mega Metagross. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Mega · #44 of 228... 66 C tier... On 3.6% of...` |
| `garchomp` | `Garchomp in Pokémon Champions: best set, rating & partners` | 145 | `The file on Garchomp.` | `Pokémon A to Z › Garchomp CASE FILE #0445 · POKÉMON The file on Garchomp. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. #15 of 228... Garchomp Dragon Ground 87 A tier...` |
| `scrafty` | `Scrafty in Pokémon Champions: best set, rating & partners` | 144 | `The file on Scrafty.` | `Pokémon A to Z › Scrafty CASE FILE #0560 · POKÉMON The file on Scrafty. Pokémon Champions · VGC doubles, Reg M‑C. Rated from 10.2k real tournament teams. Early read: few games so far. #162 of 228... 29 F tier...` |
| `tauros-paldea-combat` | `Paldean Tauros (Combat): Champions set, rating & partners` | 160 | `The file on Paldean Tauros (Combat).` | `Pokémon A to Z › Paldean Tauros (Combat) CASE FILE #0128 · POKÉMON The file on Paldean Tauros (Combat). Pokémon Champions · VGC doubles, Reg M‑C. No tournament teams yet: rated from its stats, typing and tools...` |

## 5. Recommended Rule-Based Description Formulas (Post-Launch, No Hand-Written Text)

Generated directly in `app/build.mjs:428` from the day's `out/` data (always clamped to `<= 155` chars):
1. **Played Pokémon (`usage >= 0.5%`, top item & top partner present):**
   `"<Name> in Pokémon Champions (<Reg>): rated <R> (<Tier> tier, <U>% of teams). Top set: <Item> with <Move1> & <Move2>. Best partner: <Partner>."`
   *(Example: `Garchomp in Pokémon Champions (Reg M-C): rated 87 (A tier, 14.2% of teams). Top set: Clear Amulet with Stomping Tantrum & Protect. Best partner: Incineroar.` — 155 chars, unique data on every page.)*
2. **Low-usage Pokémon (`0 < teams`, `usage < 0.5%`):**
   `"<Name> (<Types>) in Pokémon Champions (<Reg>): rated <R> (<Tier> tier, <Spe> base Speed). Common set, counters & partners from real tournament results."`
3. **Unplayed / Reg M-D Day-1 Pokémon (`0` tournament teams yet):**
   `"<Name> (<Types>, <Spe> base Speed) in Pokémon Champions (<Reg>): VGC doubles set, damage calc & speed tiers. Updated daily as tournament results land."`
4. **Length fallback:** if any generated string exceeds `155` chars, drop `with <Move1> & <Move2>` (Rule 1) or `(<Reg>)` so it never truncates mid-word in Google SERPs.

## Commands Run
1. `timeout 300 node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` → `exit=0`, last line: `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
2. Node inspection of all `347` HTML files in `app/dist/pokemon/` (`346` Pokémon + `404.html`) → `exit=0`.
3. `V2.preScreen('pokemon', mon)` across all `346` Pokémon in Node `vm` → `exit=0` (`343` with numbers in first 300 chars, `3` unplayed without rating in first 300 chars).
