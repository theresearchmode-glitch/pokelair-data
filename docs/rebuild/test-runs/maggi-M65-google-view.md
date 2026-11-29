# Maggi M65 — Google view of Pokémon pages & Home Organization JSON-LD

- **Branch tested:** `origin/alt/hh-launch6` (`fb844d80`, containing Kip 126 + 127) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m65-google-view`.
- **Result:** **ALL PASS** — Home `Organization` block + all `346 / 346` Pokémon pages pass (`0` JSON-LD parse errors, `0` missing `dateModified`, `0` missing/broken `primaryImageOfPage`, `0` bad canonicals, `346 / 346` unique specific descriptions `111–155` chars).

## Home (`/`) `Organization` JSON-LD block (checked on built `site/index.html`)

- **JSON-LD parse:** Valid (`0` errors).
- **`Organization` object:**
  ```json
  {"@type":"Organization","@id":"https://nastyplot.org/#organization","name":"NastyPlot","url":"https://nastyplot.org/","logo":{"@type":"ImageObject","url":"https://nastyplot.org/og-image.png","width":720,"height":720}}
  ```
- **Logo URL check:** `https://nastyplot.org/og-image.png` -> local `/og-image.png` returned **HTTP `200`** (`40935` bytes).
- **Canonical:** `https://nastyplot.org/`.

## Full-roster sanity check (all 346 Pokémon pages in `site/pokemon/`, excluding `pokemon/404.html`)

- **Total Pokémon HTML files:** `346` (all `346` have a rating in their description; `pokemon/404.html` is the 404 fallback).
- **Unique `<meta name="description">`:** `346 / 346` (`111` to `155` characters, `0` containing `undefined`/`NaN`/`null`).
- **Valid JSON-LD `WebPage` with `dateModified` and `primaryImageOfPage`:** `346 / 346`.
- **`primaryImageOfPage` HTTP `200` on local build:** `346 / 346` (`0` broken images).
- **Canonical matches `https://nastyplot.org/pokemon/<slug>`:** `346 / 346`.
- **Anything odd:** None found on any of the 346 Pokémon pages or Home.

## 30-Pokémon table (10 top-rated, 10 mid-rated, 10 lowest-rated, checked on local build)

| Bucket | Route | Len | `<meta name="description">` (Google snippet) | `dateModified` | `primaryImageOfPage` (HTTP) | Canonical |
|---|---|---:|---|---|---|---|
| Top 10 | `/pokemon/kingambit` | 145 | Kingambit in Pokémon Champions (Reg M-C): Rating 97 (S tier, 32% usage). Top set: Chople Berry with Iron Head & Kowtow Cleave. Partner: Sneasler. | `2026-11-28` | `/art/983.webp` (`200`) | Exact |
| Top 10 | `/pokemon/rillaboom` | 145 | Rillaboom in Pokémon Champions (Reg M-C): Rating 97 (S tier, 39% usage). Top set: Miracle Seed with Fake Out & Grassy Glide. Partner: Incineroar. | `2026-11-28` | `/art/812.webp` (`200`) | Exact |
| Top 10 | `/pokemon/sneasler` | 142 | Sneasler in Pokémon Champions (Reg M-C): Rating 97 (S tier, 41% usage). Top set: White Herb with Close Combat & Dire Claw. Partner: Kingambit. | `2026-11-28` | `/art/903.webp` (`200`) | Exact |
| Top 10 | `/pokemon/incineroar` | 144 | Incineroar in Pokémon Champions (Reg M-C): Rating 95 (S tier, 32% usage). Top set: Sitrus Berry with Fake Out & Flare Blitz. Partner: Rillaboom. | `2026-11-28` | `/art/727.webp` (`200`) | Exact |
| Top 10 | `/pokemon/charizard-mega-y` | 148 | Mega Charizard Y in Pokémon Champions (Reg M-C): Rating 94 (S tier, 23% usage). Top set: Charizardite Y with Heat Wave & Protect. Partner: Garchomp. | `2026-11-28` | `/art/10035.webp` (`200`) | Exact |
| Top 10 | `/pokemon/raichu-mega-y` | 147 | Mega Raichu Y in Pokémon Champions (Reg M-C): Rating 94 (S tier, 19% usage). Top set: Raichunite Y with Fake Out & Focus Blast. Partner: Rillaboom. | `2026-11-28` | `/art/10305.webp` (`200`) | Exact |
| Top 10 | `/pokemon/basculegion` | 142 | Basculegion in Pokémon Champions (Reg M-C): Rating 93 (S tier, 22% usage). Top set: Life Orb with Aqua Jet & Last Respects. Partner: Sneasler. | `2026-11-28` | `/art/902.webp` (`200`) | Exact |
| Top 10 | `/pokemon/garchomp` | 151 | Garchomp in Pokémon Champions (Reg M-C): Rating 92 (S tier, 20% usage). Top set: Choice Scarf with Dragon Claw & Earthquake. Partner: Mega Charizard Y. | `2026-11-28` | `/art/445.webp` (`200`) | Exact |
| Top 10 | `/pokemon/floette-mega` | 148 | Mega Floette in Pokémon Champions (Reg M-C): Rating 91 (S tier, 16% usage). Top set: Floettite with Calm Mind & Dazzling Gleam. Partner: Incineroar. | `2026-11-28` | `/art/10296.webp` (`200`) | Exact |
| Top 10 | `/pokemon/gholdengo` | 147 | Gholdengo in Pokémon Champions (Reg M-C): Rating 91 (S tier, 17% usage). Top set: Life Orb with Make It Rain & Nasty Plot. Partner: Mega Staraptor. | `2026-11-28` | `/art/1000.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/medicham-mega` | 132 | Mega Medicham in Pokémon Champions (Reg M-C): Rating 28 (F tier), Fighting/Psychic, 100 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/10054.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/mimikyu` | 120 | Mimikyu in Pokémon Champions (Reg M-C): Rating 28 (F tier), Ghost/Fairy, 96 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/778.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/pidgeot-mega` | 128 | Mega Pidgeot in Pokémon Champions (Reg M-C): Rating 28 (F tier), Normal/Flying, 121 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/10073.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/pinsir-mega` | 124 | Mega Pinsir in Pokémon Champions (Reg M-C): Rating 28 (F tier), Bug/Flying, 105 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/10040.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/scizor` | 117 | Scizor in Pokémon Champions (Reg M-C): Rating 28 (F tier), Bug/Steel, 65 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/212.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/steelix-mega` | 126 | Mega Steelix in Pokémon Champions (Reg M-C): Rating 28 (F tier), Steel/Ground, 30 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/10072.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/absol` | 111 | Absol in Pokémon Champions (Reg M-C): Rating 26 (F tier), Dark, 75 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/359.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/altaria` | 122 | Altaria in Pokémon Champions (Reg M-C): Rating 26 (F tier), Dragon/Flying, 80 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/334.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/blastoise` | 116 | Blastoise in Pokémon Champions (Reg M-C): Rating 26 (F tier), Water, 78 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/9.webp` (`200`) | Exact |
| Mid 10 | `/pokemon/chesnaught-mega` | 131 | Mega Chesnaught in Pokémon Champions (Reg M-C): Rating 26 (F tier), Grass/Fighting, 44 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/10292.webp` (`200`) | Exact |
| Low 10 | `/pokemon/watchog` | 114 | Watchog in Pokémon Champions (Reg M-C): Rating 9 (F tier), Normal, 77 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/505.webp` (`200`) | Exact |
| Low 10 | `/pokemon/ditto` | 112 | Ditto in Pokémon Champions (Reg M-C): Rating 8 (F tier), Normal, 48 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/132.webp` (`200`) | Exact |
| Low 10 | `/pokemon/flapple` | 120 | Flapple in Pokémon Champions (Reg M-C): Rating 8 (F tier), Grass/Dragon, 70 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/841.webp` (`200`) | Exact |
| Low 10 | `/pokemon/garganacl` | 114 | Garganacl in Pokémon Champions (Reg M-C): Rating 8 (F tier), Rock, 35 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/934.webp` (`200`) | Exact |
| Low 10 | `/pokemon/orthworm` | 114 | Orthworm in Pokémon Champions (Reg M-C): Rating 8 (F tier), Steel, 65 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/968.webp` (`200`) | Exact |
| Low 10 | `/pokemon/pincurchin` | 119 | Pincurchin in Pokémon Champions (Reg M-C): Rating 8 (F tier), Electric, 15 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/871.webp` (`200`) | Exact |
| Low 10 | `/pokemon/serperior` | 116 | Serperior in Pokémon Champions (Reg M-C): Rating 8 (F tier), Grass, 113 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/497.webp` (`200`) | Exact |
| Low 10 | `/pokemon/castform` | 115 | Castform in Pokémon Champions (Reg M-C): Rating 4 (F tier), Normal, 70 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/351.webp` (`200`) | Exact |
| Low 10 | `/pokemon/inteleon` | 115 | Inteleon in Pokémon Champions (Reg M-C): Rating 2 (F tier), Water, 120 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/818.webp` (`200`) | Exact |
| Low 10 | `/pokemon/alcremie` | 114 | Alcremie in Pokémon Champions (Reg M-C): Rating 9 (F tier), Fairy, 64 Speed. Most common set, counters & partners. | `2026-11-28` | `/art/869.webp` (`200`) | Exact |

## What was checked vs not checked

- **Checked:** Built `site/index.html` and all `346` `site/pokemon/*.html` files on `origin/alt/hh-launch6` (`fb844d80`) served over local HTTP: `<head>` `<meta name="description">`, `<link rel="canonical">`, JSON-LD parsing (`Organization` on Home, `WebPage` `dateModified` + `primaryImageOfPage` on Pokémon pages), and HTTP `200` verification of every image URL.
- **Not checked:** Live Google Search Console crawl (local build only), code edits (report-only job).
