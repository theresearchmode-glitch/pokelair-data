# Maggi M68 — Independent re-check of Sky's S4 paste fixes (`origin/alt/sky-roundtrip` `c718bffb`)

- **Branch tested:** `origin/alt/sky-roundtrip` (`c718bffb`, *"S4: add team/paste/box round-trip suite and fix 7 round-trip bugs"*) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Baseline compared against:** M66 on `origin/alt/hh-launch6` (`fb844d80`).
- **Branch reported on:** `alt/maggi-m68-sky-pastes`.
- **Viewports tested:** `390x844` and `1440x900` (`40` total import runs, day theme).
- **Errors & parity:** **`0` console errors**, **`0` page errors**, and **`20 / 20` identical results** between `390` and `1440` — checked in Chromium.

## Summary of what changed vs M66

- **Fixed (1 clear improvement caught across our 20 pastes):**
  - **`Basculegion (F)` (and nicknamed `Fish (Basculegion) (F)` in pastes `#15` and `#20`):** On `hh-launch6` (`fb844d80`), `Basculegion (F)` silently imported as male `Basculegion`. On `origin/alt/sky-roundtrip` (`c718bffb`), it now **correctly resolves to `Basculegion-F`**!
- **Newly broken:** **None (`0 / 20` regressions).** All 10 real tournament teams (`#1–#10`), the site's own `"Copy for Showdown"` round-trip (`#11`), apostrophes (`Farfetch'd`, `Sirfetch'd`), periods + spaces (`Mr. Rime`, `Mr. Mime`), `Indeedee-F (F)`, `Meowstic-F (F)`, hyphenated/regional forms (`Kommo-o`, `Tauros-Paldea-Aqua`, `Tauros-Paldea-Blaze`, `Toxtricity-Low-Key`, `Ninetales-Alola`, `Goodra-Hisui`), accented & multi-word nicknames, `Level:`/`Tera Type:`/`EVs:`/`IVs:`, and Windows `\r\n` CRLF continue to parse cleanly.
- **Unchanged (expected by-design Champions roster/Mega rules):**
  - Mega Stone clearing & Mega ability normalization on Mega forms (`#1–#11`, `#17`, `#20`) — unchanged.
  - Out-of-roster species (`Flabébé` in `#12`, `Urshifu-Rapid-Strike` in `#16`) skipped — unchanged.
  - Species Clause deduplication (2nd `Basculegion (M)` in `#15` after `Basculegion-F`; `Garchomp-Mega-Z` in `#17` after `Garchomp-Mega`) — unchanged.
  - Non-Champions items (`Assault Vest`, `Covert Cloak`, `Safety Goggles`, `Throat Spray`, `Mirror Herb`, `Choice Specs`) and non-Champions move `Knock Off` on Incineroar stripped — unchanged.

## Diff table vs M66 (all 20 pastes, 390 & 1440 identical, checked in Chromium)

| # | Paste | M66 (`fb844d80`) | M68 (`c718bffb`) | Verdict |
|---:|---|---|---|---|
| 1–10 | 10 real tournament teams (`out/events.json`) | 6/6, all moves exact, Mega stone/ability normalized | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 11 | Site `"Copy for Showdown"` round-trip | 6/6, `Charizard @ Charizardite Y` -> `Charizard-Mega-Y` | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 12 | Accents (`Flabébé`, `Florges`, `Café (Garchomp)`) | 5/6 (`Flabébé` out-of-roster; `Café (Garchomp)` OK) | Identical (5/6, 0 errors) | **Unchanged** |
| 13 | Apostrophes (`Farfetch'd`, `Sirfetch'd`) | 6/6, both exact | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 14 | Periods + spaces (`Mr. Rime`, `Mr. Mime`) | 6/6, both exact | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 15 | Gender markers (`Indeedee-F (F)`, `Basculegion (F)` + `(M)`, `Meowstic-F (F)`) | `Basculegion (F)` -> male `Basculegion`; 2nd deduped (5/6) | **`Basculegion (F)` -> `Basculegion-F`**; 2nd deduped (5/6) | **FIXED** |
| 16 | Hyphenated / regional forms (`Urshifu-Rapid-Strike`, `Kommo-o`, `Tauros-Paldea-Aqua`, `Toxtricity-Low-Key`, `Ninetales-Alola`, `Goodra-Hisui`) | 5/6 (`Urshifu` out-of-roster; 5 Champions forms OK) | Identical (5/6, 0 errors) | **Unchanged** |
| 17 | Megas (`Charizard-Mega-Y`, `Garchomp-Mega`, `Garchomp-Mega-Z`, `Raichu-Mega-Y`, `Floette-Mega`, `Staraptor-Mega`) | 5/6 (`Garchomp-Mega-Z` deduped; 5 Megas normalized) | Identical (5/6, 0 errors) | **Unchanged** |
| 18 | Nicknames + `(M)`/`(F)` + `Level:`/`Tera Type:`/`EVs:`/`IVs:` | 6/6, all stripped cleanly | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 19 | Windows CRLF (`\r\n`) + trailing spaces | 6/6, all parsed cleanly | Identical (6/6, 0 errors) | **Unchanged (clean)** |
| 20 | Combined edge cases (CRLF + `Indeedee-F` + `Farfetch'd` + `Mr. Rime` + `Fish (Basculegion) (F)` + `Charizard-Mega-Y` + `Tauros-Paldea-Blaze`) | 6/6 (`Basculegion (F)` -> male `Basculegion`) | **6/6 (`Fish (Basculegion) (F)` -> `Basculegion-F`)** | **FIXED** |

## What was checked vs not checked

- **Checked:** All 20 M66 Showdown pastes imported into Score My Team (`/team`) at `390x844` and `1440x900` on a public build of `origin/alt/sky-roundtrip` (`c718bffb`), verifying `cc2.state.slots` and console/page errors.
- **Not checked:** Sky's `experiments/team-roundtrip-test.mjs` on `--preview-data` (timed out when run without a `--preview-data` build in `/tmp/m68-sky`), code changes (report-only job).
