# Maggi M70 — Sprite & picture check after Sky's clean-up (`origin/alt/sky-link-asset-check` `9b78fa1d`)

- **Branch tested:** `origin/alt/sky-link-asset-check` (`9b78fa1d`) public build (`1,482` files in `site/`, with `origin/main` `out/`).
- **Compared against:** `origin/alt/hh-launch6` (`0f625bc8`) public build (`1,650` files in `site/`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m70-sky-sprites`.
- **Scope:** All `23` core sitemap routes + `30` Pokémon pages (`10` Megas including `meowstic-f-mega` & `meowstic-m-mega`, `10` regional/gender forms, `10` plain) = `53` routes × `390` & `1440` (`106` views). All `loading="lazy"` images were forced eager so every `<img>` on every page loaded.

## Result: **ALL PASS (`0` broken images across `3,200` rendered `<img>` elements)**

- **Total rendered images checked on `sky-link-asset-check`:** `3200` (`0` broken / `naturalWidth === 0`, `0` image HTTP 404s).
- **File-level `site/art/` and `site/art-s/` diff vs `hh-launch6`:**
  - `site/art/`: `522` -> `521` (only `10326.webp` removed; `0` added, `0` modified).
  - `site/art-s/`: `522` -> `521` (only `10326.webp` removed; `0` added, `0` modified).
  - **SHA-1 proof of lossless deduplication (checked on `hh-launch6`):**
    - `art/10314.webp` === `art/10326.webp` (`31887465b80e9636473ae4a21e610da90f21852e`)
    - `art-s/10314.webp` === `art-s/10326.webp` (`08d08acde1e8be7b51c27b57e7da1b64bdd41bac`)
- **Rendered `<img>` differences vs `hh-launch6`:**
  - **`/pokemon/meowstic-f-mega` (`390` & `1440`):** switched `/art/10326.webp` (`195x384`) -> `/art/10314.webp` (`195x384`) and `/art-s/10326.webp` -> `/art-s/10314.webp` (byte-identical art, loads `200`, `naturalWidth > 0`).
  - **`/pokemon/meowstic-m-mega` (`390` & `1440`):** form thumbnails switched `/art-s/10326.webp` -> `/art-s/10314.webp` (byte-identical art, loads `200`, `naturalWidth > 0`).
  - **All other `51 / 53` routes (`23` core + `8` other Megas + `10` forms + `10` plain):** `100%` identical image `src` and `naturalWidth x naturalHeight` at both `390` and `1440`.

## 30 Pokémon pages tested (10 Megas, 10 forms, 10 plain — 0 broken images on all 60 views)

- **10 Megas:** `/pokemon/meowstic-f-mega`, `/pokemon/meowstic-m-mega`, `/pokemon/venusaur-mega`, `/pokemon/charizard-mega-x`, `/pokemon/charizard-mega-y`, `/pokemon/blastoise-mega`, `/pokemon/beedrill-mega`, `/pokemon/pidgeot-mega`, `/pokemon/raichu-mega-x`, `/pokemon/raichu-mega-y`
- **10 Forms:** `/pokemon/raichu-alola`, `/pokemon/ninetales-alola`, `/pokemon/persian-alola`, `/pokemon/arcanine-hisui`, `/pokemon/slowbro-galar`, `/pokemon/slowking-galar`, `/pokemon/tauros-paldea-combat`, `/pokemon/tauros-paldea-blaze`, `/pokemon/tauros-paldea-aqua`, `/pokemon/typhlosion-hisui`
- **10 Plain:** `/pokemon/garchomp`, `/pokemon/incineroar`, `/pokemon/rillaboom`, `/pokemon/sneasler`, `/pokemon/kingambit`, `/pokemon/gholdengo`, `/pokemon/whimsicott`, `/pokemon/basculegion`, `/pokemon/dragonite`, `/pokemon/pikachu`

## What was checked vs not checked

- **Checked:** File-level SHA-1 comparison of `site/art/` and `site/art-s/`, plus Playwright Chromium eager-load check of all `3,200` rendered `<img>` elements across `53` routes × `390` & `1440` on `origin/alt/sky-link-asset-check` (`9b78fa1d`) vs `origin/alt/hh-launch6` (`0f625bc8`).
- **Not checked:** The remaining 316 `/pokemon/*` pages in the browser (covered by the file-level diff showing only byte-identical duplicate `10326.webp` was removed), code changes (report-only job).
