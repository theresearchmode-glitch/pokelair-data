# Maggi M61 — Whole site in night mode at 390 px (phone)

- **Branch tested:** `origin/alt/hh-launch6` (`1dc87cbf`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m61-night-phone` (report + 33 full-page night-mode screenshots in `docs/rebuild/test-runs/m61-shots/`).
- **Routes checked:** All `23` core sitemap routes + `10` Pokémon pages (`33` routes total) at `390x844`, night mode.

## Summary

- **Console / page errors:** `0 / 33` routes.
- **Failed requests (4xx/5xx):** `0 / 33` routes (all visible images load; `loading="lazy"` below-the-fold images trigger no errors).
- **Horizontal scroll:** `0 / 33` routes (`scrollWidth <= 390`).
- **Empty boxes:** `0 / 33` routes.
- **Real visual finding for HH (1 item):**
  1. **`/pokemon/kingambit` (Dark-type accent in night mode):** The italic summary tagline under the hero card (*"Kowtow Cleave, Defiant, Sucker Punch, Iron Head."*) renders in dark grey/purple on the dark night background — computed contrast **`2.26:1`** and visually dim in `docs/rebuild/test-runs/m61-shots/pokemon_kingambit_390_night.png` (likely affects other Dark-type Pokémon pages too).
- *(Note: Dark ink on cream paper / bright accent tiles on `/`, `/natures`, `/speed`, `/build`, `/battle`, `/meta` was visually verified in the screenshots — all crisp and readable; `getComputedStyle.backgroundColor` missed CSS gradient/tinted tile fills.)*

## Route-by-route table (all 33 routes, 390 px night mode, checked in Chromium)

| Route | Errors | 404s | H-scroll | Empty boxes | Doc height | Screenshot (`docs/rebuild/test-runs/m61-shots/`) | Notes |
|---|---:|---:|---|---|---:|---|---|
| `/` | 0 | 0 | No | 0 | 7174 px | `home_390_night.png` | Clean |
| `/team` | 0 | 0 | No | 0 | 3769 px | `team_390_night.png` | Clean |
| `/build` | 0 | 0 | No | 0 | 3102 px | `build_390_night.png` | Clean |
| `/battle` | 0 | 0 | No | 0 | 1807 px | `battle_390_night.png` | Clean |
| `/calc` | 0 | 0 | No | 0 | 2908 px | `calc_390_night.png` | Clean |
| `/speed` | 0 | 0 | No | 0 | 2842 px | `speed_390_night.png` | Clean |
| `/types` | 0 | 0 | No | 0 | 2786 px | `types_390_night.png` | Clean |
| `/practice` | 0 | 0 | No | 0 | 1658 px | `practice_390_night.png` | Clean |
| `/test-run` | 0 | 0 | No | 0 | 2608 px | `test-run_390_night.png` | Clean |
| `/meta` | 0 | 0 | No | 0 | 2865 px | `meta_390_night.png` | Clean |
| `/usage` | 0 | 0 | No | 0 | 3497 px | `usage_390_night.png` | Clean |
| `/sets` | 0 | 0 | No | 0 | 3063 px | `sets_390_night.png` | Clean |
| `/winning-teams` | 0 | 0 | No | 0 | 3138 px | `winning-teams_390_night.png` | Clean |
| `/this-week` | 0 | 0 | No | 0 | 4797 px | `this-week_390_night.png` | Clean |
| `/events` | 0 | 0 | No | 0 | 3242 px | `events_390_night.png` | Clean |
| `/archetypes` | 0 | 0 | No | 0 | 2218 px | `archetypes_390_night.png` | Clean |
| `/natures` | 0 | 0 | No | 0 | 2562 px | `natures_390_night.png` | Clean |
| `/track-record` | 0 | 0 | No | 0 | 3347 px | `track-record_390_night.png` | Clean |
| `/how-it-works` | 0 | 0 | No | 0 | 3392 px | `how-it-works_390_night.png` | Clean |
| `/gifts` | 0 | 0 | No | 0 | 2772 px | `gifts_390_night.png` | Clean |
| `/about` | 0 | 0 | No | 0 | 2892 px | `about_390_night.png` | Clean |
| `/privacy` | 0 | 0 | No | 0 | 2892 px | `privacy_390_night.png` | Clean |
| `/pokemon` | 0 | 0 | No | 0 | 8255 px | `pokemon_390_night.png` | Clean |
| `/pokemon/garchomp` | 0 | 0 | No | 0 | 5552 px | `pokemon_garchomp_390_night.png` | Clean |
| `/pokemon/garchomp-mega` | 0 | 0 | No | 0 | 5208 px | `pokemon_garchomp-mega_390_night.png` | Clean |
| `/pokemon/incineroar` | 0 | 0 | No | 0 | 5293 px | `pokemon_incineroar_390_night.png` | Clean |
| `/pokemon/rillaboom` | 0 | 0 | No | 0 | 5181 px | `pokemon_rillaboom_390_night.png` | Clean |
| `/pokemon/sneasler` | 0 | 0 | No | 0 | 5444 px | `pokemon_sneasler_390_night.png` | Clean |
| `/pokemon/charizard-mega-y` | 0 | 0 | No | 0 | 5569 px | `pokemon_charizard-mega-y_390_night.png` | Clean |
| `/pokemon/whimsicott` | 0 | 0 | No | 0 | 5462 px | `pokemon_whimsicott_390_night.png` | Clean |
| `/pokemon/kingambit` | 0 | 0 | No | 0 | 5479 px | `pokemon_kingambit_390_night.png` | **Dim tagline (`2.26:1`):** Dark-type italic summary under hero card |
| `/pokemon/gholdengo` | 0 | 0 | No | 0 | 5329 px | `pokemon_gholdengo_390_night.png` | Clean |
| `/pokemon/pikachu` | 0 | 0 | No | 0 | 4166 px | `pokemon_pikachu_390_night.png` | Clean |

## What was checked vs not checked

- **Checked:** All `23` core sitemap routes + `10` Pokémon pages (`garchomp`, `garchomp-mega`, `incineroar`, `rillaboom`, `sneasler`, `charizard-mega-y`, `whimsicott`, `kingambit`, `gholdengo`, `pikachu`) at `390x844` in night mode; full-page screenshots captured for all 33 routes; `home_390_night.png`, `natures_390_night.png`, `speed_390_night.png`, and `pokemon_kingambit_390_night.png` visually inspected.
- **Not checked:** The remaining 333 `/pokemon/*` pages, CSS fixes (report-only job).
