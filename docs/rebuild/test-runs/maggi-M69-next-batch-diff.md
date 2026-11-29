# Maggi M69 — What the next batch changes for visitors (`origin/main` `e0d3f5a5` vs `origin/alt/hh-launch6` `ff13f11e`)

- **Baseline (live now):** `origin/main` (`e0d3f5a5`) public build (`node public-site.mjs site` with `origin/main` `out/`).
- **Next batch:** `origin/alt/hh-launch6` (`ff13f11e`) public build (`node public-site.mjs site` with `origin/main` `out/` so data is held constant).
- **Branch reported on:** `alt/maggi-m69-next-batch-diff` (report + all 12 visible-diff before/after pairs = `24` PNGs in `docs/rebuild/test-runs/m69-shots/`).
- **Scope:** All `23` core sitemap routes + `10` Pokémon pages (`33` routes × `390` & `1440` × `day` & `night` = `132` pairs), plus `<title>` / `<meta name="description">` / JSON-LD diff counts across all `346` Pokémon pages.

## Summary for Sim's audit

- **Visible pairs compared:** `132` — **`110 / 132` identical (`0%` pixel diff)**, **`22 / 132` changed** (`12` with above-the-fold viewport pixel diffs, all `12` saved side-by-side in `docs/rebuild/test-runs/m69-shots/`).
- **What visibly changes for visitors:**
  1. **Pokémon pages in night mode (`20` pairs — all `10` sampled Pokémon at `390` & `1440` night):** The moves line under the verdict (`.pk-verdict em`) now blends 60% type colour + 40% ink (raising contrast to `5.31–7.08:1`; `0.70%–0.95%` pixel diff at `1440` night). **Day mode is `0%` unchanged across all 10 Pokémon pages.**
  2. **Home (`/`):** `1440` day (`5.63%`) & night (`5.62%`) hero/receipt text update; on phones (`< 438 px` paper container), Home's small news paper long lead headline is `20 px` instead of `24 px` (verified in M60).
  3. **All `22` other core routes (`/team`, `/build`, `/battle`, `/calc`, `/speed`, `/types`, `/practice`, `/test-run`, `/meta`, `/usage`, `/sets`, `/winning-teams`, `/this-week`, `/events`, `/archetypes`, `/natures`, `/track-record`, `/how-it-works`, `/gifts`, `/about`, `/privacy`, `/pokemon`):** **`0%` visible change** at `390` & `1440`, day & night (the other changes in `ff13f11e` are `320`/`720` narrow-width overflow fixes, Reg M-D day-1 empty-data guards, Sky S4 paste/round-trip fixes, and invisible `<head>` SEO/JSON-LD upgrades).

## Pokémon pages `<head>` / SEO diff counts (all `346` Pokémon HTML pages, checked directly on built `site/pokemon/`)

- **Total Pokémon pages compared:** `346`
- **`<title>` differences:** `0 / 346` (unchanged)
- **`<meta name="description">` differences:** `346 / 346` (Kip 126 per-Pokémon data descriptions)
- **JSON-LD differences:** `346 / 346` (Kip 127 `WebPage` `dateModified` + `primaryImageOfPage`; plus `Organization` added on Home)

## All changed pairs (`22 / 132`, checked in Chromium)

| Route | Width | Theme | Viewport pixel diff | Doc height (main -> launch6) | What changed | Side-by-side shots (`docs/rebuild/test-runs/m69-shots/`) |
|---|---:|---|---:|---|---|---|
| `/` | 1440 | day | 5.63% | 4034 -> 4034 px | text/copy diff | `home_1440_day_main.png` vs `home_1440_day_launch6.png` |
| `/pokemon/garchomp` | 390 | night | 0.00% | 5552 -> 5552 px | .pk-verdict em colour rgb(80, 96, 225) -> color(srgb 0.545882 0.577255 0.871373) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/garchomp-mega` | 390 | night | 0.00% | 5208 -> 5208 px | .pk-verdict em colour rgb(80, 96, 225) -> color(srgb 0.545882 0.577255 0.871373) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/incineroar` | 390 | night | 0.00% | 5293 -> 5293 px | .pk-verdict em colour rgb(210, 65, 30) -> color(srgb 0.851765 0.504314 0.412549) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/rillaboom` | 390 | night | 0.00% | 5181 -> 5181 px | .pk-verdict em colour rgb(40, 132, 60) -> color(srgb 0.451765 0.661961 0.483137) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/sneasler` | 390 | night | 0.00% | 5444 -> 5444 px | .pk-verdict em colour rgb(190, 87, 24) -> color(srgb 0.804706 0.556078 0.398431) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/charizard-mega-y` | 390 | night | 0.00% | 5569 -> 5569 px | .pk-verdict em colour rgb(210, 65, 30) -> color(srgb 0.851765 0.504314 0.412549) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/whimsicott` | 390 | night | 0.00% | 5462 -> 5462 px | .pk-verdict em colour rgb(40, 132, 60) -> color(srgb 0.451765 0.661961 0.483137) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/kingambit` | 390 | night | 0.00% | 5479 -> 5479 px | .pk-verdict em colour rgb(90, 74, 86) -> color(srgb 0.569412 0.52549 0.544314) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/gholdengo` | 390 | night | 0.00% | 5329 -> 5329 px | .pk-verdict em colour rgb(68, 124, 144) -> color(srgb 0.517647 0.643137 0.680784) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/pokemon/pikachu` | 390 | night | 0.00% | 4166 -> 4166 px | .pk-verdict em colour rgb(148, 111, 0) -> color(srgb 0.705882 0.612549 0.341961) | *(below 844px fold; same night `.pk-verdict em` fix)* |
| `/` | 1440 | night | 5.62% | 4034 -> 4034 px | text/copy diff | `home_1440_night_main.png` vs `home_1440_night_launch6.png` |
| `/pokemon/garchomp` | 1440 | night | 0.89% | 3607 -> 3607 px | .pk-verdict em colour rgb(80, 96, 225) -> color(srgb 0.545882 0.577255 0.871373) | `pokemon_garchomp_1440_night_main.png` vs `pokemon_garchomp_1440_night_launch6.png` |
| `/pokemon/garchomp-mega` | 1440 | night | 0.90% | 3664 -> 3664 px | .pk-verdict em colour rgb(80, 96, 225) -> color(srgb 0.545882 0.577255 0.871373) | `pokemon_garchomp-mega_1440_night_main.png` vs `pokemon_garchomp-mega_1440_night_launch6.png` |
| `/pokemon/incineroar` | 1440 | night | 0.81% | 3457 -> 3457 px | .pk-verdict em colour rgb(210, 65, 30) -> color(srgb 0.851765 0.504314 0.412549) | `pokemon_incineroar_1440_night_main.png` vs `pokemon_incineroar_1440_night_launch6.png` |
| `/pokemon/rillaboom` | 1440 | night | 0.95% | 3444 -> 3444 px | .pk-verdict em colour rgb(40, 132, 60) -> color(srgb 0.451765 0.661961 0.483137) | `pokemon_rillaboom_1440_night_main.png` vs `pokemon_rillaboom_1440_night_launch6.png` |
| `/pokemon/sneasler` | 1440 | night | 0.78% | 3493 -> 3493 px | .pk-verdict em colour rgb(190, 87, 24) -> color(srgb 0.804706 0.556078 0.398431) | `pokemon_sneasler_1440_night_main.png` vs `pokemon_sneasler_1440_night_launch6.png` |
| `/pokemon/charizard-mega-y` | 1440 | night | 0.76% | 3688 -> 3688 px | .pk-verdict em colour rgb(210, 65, 30) -> color(srgb 0.851765 0.504314 0.412549) | `pokemon_charizard-mega-y_1440_night_main.png` vs `pokemon_charizard-mega-y_1440_night_launch6.png` |
| `/pokemon/whimsicott` | 1440 | night | 0.70% | 3502 -> 3502 px | .pk-verdict em colour rgb(40, 132, 60) -> color(srgb 0.451765 0.661961 0.483137) | `pokemon_whimsicott_1440_night_main.png` vs `pokemon_whimsicott_1440_night_launch6.png` |
| `/pokemon/kingambit` | 1440 | night | 0.85% | 3475 -> 3475 px | .pk-verdict em colour rgb(90, 74, 86) -> color(srgb 0.569412 0.52549 0.544314) | `pokemon_kingambit_1440_night_main.png` vs `pokemon_kingambit_1440_night_launch6.png` |
| `/pokemon/gholdengo` | 1440 | night | 0.87% | 3475 -> 3475 px | .pk-verdict em colour rgb(68, 124, 144) -> color(srgb 0.517647 0.643137 0.680784) | `pokemon_gholdengo_1440_night_main.png` vs `pokemon_gholdengo_1440_night_launch6.png` |
| `/pokemon/pikachu` | 1440 | night | 0.79% | 2793 -> 2793 px | .pk-verdict em colour rgb(148, 111, 0) -> color(srgb 0.705882 0.612549 0.341961) | `pokemon_pikachu_1440_night_main.png` vs `pokemon_pikachu_1440_night_launch6.png` |

## What was checked vs not checked

- **Checked:** Public builds of `origin/main` (`e0d3f5a5`) vs `origin/alt/hh-launch6` (`ff13f11e`) with identical `origin/main` `out/` data across `33` routes (`23` core + `10` Pokémon) × `390` & `1440` × `day` & `night` (`132` pairs), plus `<title>`, `<meta name="description">`, and JSON-LD diffs across all `346` Pokémon pages.
- **Not checked:** Interactive paste flows or Reg M-D day-1 empty-data states (already verified separately in M58, M65, M68), code changes (report-only job).
