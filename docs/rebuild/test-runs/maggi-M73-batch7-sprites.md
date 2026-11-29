# Maggi M73 — Every Pokémon picture on `origin/alt/hh-batch7` (`f3a1237e`)

- **Branch tested:** `origin/alt/hh-batch7` (`f3a1237e`) public build (`node public-site.mjs site` with `origin/main` `out/`; `1,482` files in `site/`).
- **Branch reported on:** `alt/maggi-m73-batch7-sprites`.
- **Viewport:** `390x844` (day theme, full 6-Pokémon team pre-seeded in `cc2.state` for `/team` and `/battle`).
- **Result:** **ALL 350 / 350 ROUTES PASS — `5,001 / 5,001` rendered `<img>` elements loaded (`naturalWidth > 0`), `0` broken images, `0` image HTTP 404s, `0` page errors** — checked in Chromium.

## Summary

| Check | Result |
|---|---|
| Public build file count | `1,482` files (`site/art/`: `355` sprites + `items/` with `166` item icons; `site/art-s/`: `356` entries) |
| Old-app page in `site/` | None (`0` old-app HTML files shipped in the public build) |
| Core routes checked at `390` | `4` (`/`, `/meta`, `/team` with full 6-Pokémon team, `/battle`) — **all `0` broken images, `0` 404s, `0` page errors** |
| `/pokemon/<name>` pages checked at `390` | **All `346 / 346`** — **all `0` broken images, `0` 404s, `0` page errors** |
| Total `<img>` elements verified (`loading="lazy"` forced eager) | **`5,001 / 5,001` loaded (`naturalWidth > 0`)** |
| Missing or broken pictures | **None (`0`)** |

## What was checked vs not checked

- **Checked:** Public build of `origin/alt/hh-batch7` (`f3a1237e`) served over local HTTP; Playwright Chromium at `390x844` across all `346` `/pokemon/<name>` pages + `/`, `/meta`, `/team` (full 6-Pokémon team), and `/battle` (`350` routes total), forcing all `loading="lazy"` images to eager and verifying `img.complete && img.naturalWidth > 0`, `0` image 4xx/5xx responses, and `0` uncaught page errors.
- **Not checked:** Code changes (report-only job).
