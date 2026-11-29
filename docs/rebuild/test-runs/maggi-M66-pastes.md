# Maggi M66 — Real-world Showdown pastes into Score My Team (20 pastes × 390 & 1440)

- **Branch tested:** `origin/alt/hh-launch6` (`fb844d80`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m66-pastes`.
- **Viewports tested:** `390x844` and `1440x900` (`40` total import runs, day theme).
- **Errors & parity:** **`0` console errors**, **`0` page errors**, and **`20 / 20` identical results** between `390` and `1440` — checked in Chromium.

## Key takeaways for HH & Sky

1. **Real tournament exports (`#1–#10`) + site's own `"Copy for Showdown"` round-trip (`#11`):**
   - Every single Pokémon (`6/6`), every non-Mega item, every non-Mega ability, and **100% of moves (`24/24` per team)** imported cleanly with `0` losses.
   - **Mega normalization (consistent across all 11 teams):** Mega Stones (`Charizardite Y`, `Raichunite Y`, `Salamencite`, `Staraptite`, `Floettite`, `Froslassite`, `Dragoninite`, `Delphoxite`, `Aerodactylite`, `Blazikenite`, `Tyranitarite`, `Swampertite`, `Gardevoirite`) are cleared from `slot.it.doubles`, base-form Mega exports (`Charizard @ Charizardite Y`) promote to `Charizard-Mega-Y`, and pre-Mega abilities (`Blaze`, `Intimidate`, `Lightning Rod`, `Trace`, `Torrent`, `Unnerve`, `Flower Veil`, `Snow Cloak`) normalize to the Mega form's ability (`Drought`, `Contrary`/`Aerilate`, `No Guard`, `Pixilate`, `Swift Swim`, `Tough Claws`, `Fairy Aura`, `Snow Warning`).
2. **Edge cases tested (`#12–#20`):**
   - **Cleanly parsed:** `Farfetch'd`, `Sirfetch'd` (apostrophes); `Mr. Rime`, `Mr. Mime` (periods + spaces); `Indeedee-F (F)`, `Basculegion (F)`, `Meowstic-F (F)`, `(M)`/`(F)` markers; `Kommo-o`, `Tauros-Paldea-Aqua`, `Tauros-Paldea-Blaze`, `Toxtricity-Low-Key`, `Ninetales-Alola`, `Goodra-Hisui`; accented nicknames (`Café (Garchomp)`) and multi-word nicknames (`Big Chompy (Garchomp) (M)`); `Level:`, `Tera Type:`, `EVs:`, `IVs:` lines; Windows `\r\n` line endings + trailing spaces.
   - **Dropped / skipped as out-of-roster or Species Clause:**
     - `Flabébé` (`#12`) and `Urshifu-Rapid-Strike` (`#16`) are not in Champions `ROSTER` (`app/src/data/data.js`), so they are skipped (`5/6`).
     - Second `Basculegion (M)` (`#15`, after `Basculegion (F)`) and `Garchomp-Mega-Z` (`#17`, after `Garchomp-Mega`) are skipped by Species Clause deduplication (`5/6`).
     - Non-Champions items not in `app/src/data/items-list.js` (`Assault Vest`, `Covert Cloak`, `Safety Goggles`, `Throat Spray`, `Mirror Herb`, `Choice Specs`) and non-Champions move `Knock Off` on Incineroar are silently stripped on import.

## Per-paste results table (390 & 1440 identical, checked in Chromium)

| # | Paste | Imported | 390 = 1440 | Errors | What was lost or changed |
|---:|---|---:|---|---:|---|
| 1 | Real tournament #1 (`Friday Fight Night 83`) | 6/6 | Yes | 0 | Mega normalization only: `Raichu-Mega-Y` & `Staraptor-Mega` stones cleared, abilities -> `No Guard` / `Contrary` |
| 2 | Real tournament #2 (`M-C Tour`) | 6/6 | Yes | 0 | Mega normalization only: `Salamence-Mega` & `Froslass-Mega` stones cleared, abilities -> `Aerilate` / `Snow Warning` |
| 3 | Real tournament #3 | 6/6 | Yes | 0 | Mega normalization only: `Floette-Mega` & `Salamence-Mega` stones cleared, abilities -> `Fairy Aura` / `Aerilate` |
| 4 | Real tournament #4 | 6/6 | Yes | 0 | Mega normalization only: `Salamence-Mega` & `Froslass-Mega` stones cleared, `Intimidate` -> `Aerilate` |
| 5 | Real tournament #5 | 6/6 | Yes | 0 | Mega normalization only: `Dragonite-Mega` & `Charizard-Mega-Y` stones cleared, `Blaze` -> `Drought` |
| 6 | Real tournament #6 | 6/6 | Yes | 0 | Mega normalization only: `Delphox-Mega` & `Staraptor-Mega` stones cleared, abilities -> `Levitate` / `Contrary` |
| 7 | Real tournament #7 | 6/6 | Yes | 0 | Mega normalization only: `Charizard-Mega-Y` & `Aerodactyl-Mega` stones cleared, abilities -> `Drought` / `Tough Claws` |
| 8 | Real tournament #8 | 6/6 | Yes | 0 | Mega normalization only: `Blaziken-Mega` & `Raichu-Mega-Y` stones cleared, `Lightning Rod` -> `No Guard` |
| 9 | Real tournament #9 | 6/6 | Yes | 0 | Mega normalization only: `Tyranitar-Mega` & `Staraptor-Mega` stones cleared, `Intimidate` -> `Contrary` |
| 10 | Real tournament #10 | 6/6 | Yes | 0 | Mega normalization only: `Swampert-Mega` & `Gardevoir-Mega` stones cleared, abilities -> `Swift Swim` / `Pixilate` |
| 11 | Site's own `"Copy for Showdown"` round-trip | 6/6 | Yes | 0 | `Charizard @ Charizardite Y` (`Blaze`) -> `Charizard-Mega-Y` (stone cleared, `Drought`); all other 5 mons + all 24 moves exact |
| 12 | Accents (`Flabébé`, `Florges`, `Café (Garchomp)`) | 5/6 | Yes | 0 | `Flabébé` skipped (not in Champions `ROSTER`); `Café (Garchomp)` parsed cleanly as `Garchomp`; non-Champions `Assault Vest` & `Knock Off` stripped |
| 13 | Apostrophes (`Farfetch'd`, `Sirfetch'd`) | 6/6 | Yes | 0 | Both `Farfetch'd` & `Sirfetch'd` + items/abilities/moves exact; non-Champions `Assault Vest`, `Covert Cloak`, `Knock Off` stripped |
| 14 | Periods + spaces (`Mr. Rime`, `Mr. Mime`) | 6/6 | Yes | 0 | Both `Mr. Rime` & `Mr. Mime` + items/abilities/moves exact; non-Champions `Assault Vest`, `Knock Off` stripped |
| 15 | Gender markers (`Indeedee-F (F)`, `Basculegion (F)` + `(M)`, `Meowstic-F (F)`) | 5/6 | Yes | 0 | `Indeedee-F`, `Basculegion (F)`, `Meowstic-F` exact; 2nd `Basculegion (M)` skipped (Species Clause dup); non-Champions `Assault Vest`, `Knock Off` stripped |
| 16 | Hyphenated / regional forms (`Urshifu-Rapid-Strike`, `Kommo-o`, `Tauros-Paldea-Aqua`, `Toxtricity-Low-Key`, `Ninetales-Alola`, `Goodra-Hisui`) | 5/6 | Yes | 0 | `Urshifu-Rapid-Strike` skipped (not in Champions `ROSTER`); all 5 Champions forms parsed cleanly; non-Champions `Throat Spray`, `Mirror Herb`, `Choice Specs` stripped |
| 17 | Megas (`Charizard-Mega-Y`, `Garchomp-Mega`, `Garchomp-Mega-Z`, `Raichu-Mega-Y`, `Floette-Mega`, `Staraptor-Mega`) | 5/6 | Yes | 0 | `Garchomp-Mega-Z` skipped (duplicate base species `Garchomp`); Mega stones cleared & abilities normalized on all 5 imported Megas |
| 18 | Nicknames + `(M)`/`(F)` + `Level:`/`Tera Type:`/`EVs:`/`IVs:` | 6/6 | Yes | 0 | All 6 nicknames & extra lines stripped cleanly; non-Champions `Assault Vest`, `Knock Off` stripped |
| 19 | Windows CRLF (`\r\n`) + trailing spaces | 6/6 | Yes | 0 | All 6 species & moves parsed cleanly; non-Champions `Safety Goggles`, `Assault Vest`, `Knock Off` stripped |
| 20 | Combined edge cases (CRLF + `Indeedee-F` + `Farfetch'd` + `Mr. Rime` + `Basculegion (F)` + `Charizard-Mega-Y` + `Tauros-Paldea-Blaze`) | 6/6 | Yes | 0 | All 6 species, abilities, and 24 moves exact; `Charizardite Y` cleared (Mega) & non-Champions `Mirror Herb` stripped |

## What was checked vs not checked

- **Checked:** 20 Showdown-format team pastes (10 real tournament teams from `out/events.json`, 1 live `"Copy for Showdown"` clipboard round-trip, 9 hand-made edge-case pastes) imported via Score My Team (`/team`) at `390x844` and `1440x900` on `origin/alt/hh-launch6` (`fb844d80`), verifying `cc2.state.slots` (species, item, ability, moves) and console/page errors.
- **Not checked:** Code fixes (report-only job; Sky is fixing).
