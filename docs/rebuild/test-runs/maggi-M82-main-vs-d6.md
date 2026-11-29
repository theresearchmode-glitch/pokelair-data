# Maggi M82: What Goes Live Next — `origin/main` (`e0d3f5a5`) vs `origin/claude/design6` (`7ab9d844`)

- **Time (Eastern):** Sun Nov 29 05:59:31 AM EST 2026 (`TZ=America/New_York date`)
- **Live baseline:** `origin/main` (`e0d3f5a5`) public build (`node public-site.mjs site`, `1,650` files)
- **Next candidate:** `origin/claude/design6` (`7ab9d844`, containing `origin/alt/hh-launch6`) public build with `origin/main` `out/` (`1,650` files)
- **Matrix:** `23` core routes + `10` Pokémon pages (`33` routes) × `390×844` & `1440×900` × `day` & `night` = **`132` pairs** (fixed clock `2026-11-29T10:00:00Z`, `reducedMotion: 'reduce'`, `0` page errors on either build).
- **Code changes:** None (report-only, for Sim's audit).

---

## Summary Verdict

| Category | Result | What Changed for Visitors / Search Engines |
|---|---|---|
| **Visual diff (`132` pairs)** | **`103 / 132` pixel-identical, `29 / 132` changed** (`0` height shifts across all `132` pairs) | Matches HH's expected batch exactly: **(1) Home `1440` (`day` & `night`):** type-chip legend balances cleanly as `5 + 4` instead of `8 + 1` lone chip; **(2) All `10` Pokémon pages in `night` mode (`390` & `1440`, `20` pairs):** `.pk-verdict em` italic moves line brightened for WCAG AA contrast (`5.31:1+`, e.g. Kingambit Dark). *(Note: 3 below-the-fold scroll-reveal `IntersectionObserver` captures and 4 minor sub-pixel anti-aliasing diffs also appear in the raw pixel list; `0` unexpected regressions.)* |
| **Core `23` routes `<head>` / JSON-LD** | **`0` title, `0` desc, `0` canonical, `22` JSON-LD** | `WebSite` `@id` added on `22` core routes + `Organization` block on Home (`/`); `/pokemon` unchanged. |
| **All `346` Pokémon pages `<head>` / JSON-LD** | **`0` title, `346` desc, `0` canonical, `346` JSON-LD** | Every Pokémon page gains a unique data-made `<meta name="description">` and `WebPage` JSON-LD (`dateModified` + `primaryImageOfPage` + `WebSite` `@id`). |
| **Page errors** | **`0` on `main`, `0` on `design6`** | Clean across all `264` page loads. |

---

## Top 15 Side-by-Side Pictures (LIVE Left vs NEXT Right)

| # | Route | Width | Mode | Changed Pixels (%) | Text Changed | Side-by-Side Image |
|---:|---|---:|---|---:|---|---|
| 1 | `/pokemon/kingambit` | `1440` | night | 688,843 (13.766%) | no | [01-pokemon-kingambit-1440-night.png](m82-shots/01-pokemon-kingambit-1440-night.png) |
| 2 | `/pokemon/indeedee-f` | `1440` | day | 613,157 (12.042%) | no | [02-pokemon-indeedee-f-1440-day.png](m82-shots/02-pokemon-indeedee-f-1440-day.png) |
| 3 | `/pokemon/basculegion-f` | `1440` | day | 562,280 (10.707%) | no | [03-pokemon-basculegion-f-1440-day.png](m82-shots/03-pokemon-basculegion-f-1440-day.png) |
| 4 | `/` | `1440` | day | 72,913 (1.241%) | yes | [04-home-1440-day.png](m82-shots/04-home-1440-day.png) |
| 5 | `/` | `1440` | night | 72,832 (1.239%) | yes | [05-home-1440-night.png](m82-shots/05-home-1440-night.png) |
| 6 | `/pokemon/basculegion-f` | `390` | night | 12,326 (0.609%) | no | [06-pokemon-basculegion-f-390-night.png](m82-shots/06-pokemon-basculegion-f-390-night.png) |
| 7 | `/pokemon/garchomp` | `1440` | night | 12,165 (0.234%) | no | [07-pokemon-garchomp-1440-night.png](m82-shots/07-pokemon-garchomp-1440-night.png) |
| 8 | `/pokemon/basculegion-f` | `1440` | night | 11,691 (0.223%) | no | [08-pokemon-basculegion-f-1440-night.png](m82-shots/08-pokemon-basculegion-f-1440-night.png) |
| 9 | `/pokemon/indeedee-f` | `1440` | night | 11,347 (0.223%) | no | [09-pokemon-indeedee-f-1440-night.png](m82-shots/09-pokemon-indeedee-f-1440-night.png) |
| 10 | `/pokemon/incineroar` | `1440` | night | 10,560 (0.212%) | no | [10-pokemon-incineroar-1440-night.png](m82-shots/10-pokemon-incineroar-1440-night.png) |
| 11 | `/pokemon/dragonite` | `1440` | night | 10,278 (0.192%) | no | [11-pokemon-dragonite-1440-night.png](m82-shots/11-pokemon-dragonite-1440-night.png) |
| 12 | `/pokemon/sneasler` | `1440` | night | 10,029 (0.199%) | no | [12-pokemon-sneasler-1440-night.png](m82-shots/12-pokemon-sneasler-1440-night.png) |
| 13 | `/pokemon/charizard-mega-y` | `1440` | night | 9,911 (0.187%) | no | [13-pokemon-charizard-mega-y-1440-night.png](m82-shots/13-pokemon-charizard-mega-y-1440-night.png) |
| 14 | `/pokemon/garchomp` | `390` | night | 9,506 (0.439%) | no | [14-pokemon-garchomp-390-night.png](m82-shots/14-pokemon-garchomp-390-night.png) |
| 15 | `/pokemon/incineroar` | `390` | night | 9,485 (0.459%) | no | [15-pokemon-incineroar-390-night.png](m82-shots/15-pokemon-incineroar-390-night.png) |

*(Note on #1–#3: `01-pokemon-kingambit-1440-night.png`, `02-pokemon-indeedee-f-1440-day.png`, and `03-pokemon-basculegion-f-1440-day.png` include below-the-fold scroll-reveal opacity timing differences from Playwright's `fullPage: true` capture; above the fold, `01` clearly shows the Kingambit night `.pk-verdict em` contrast fix, and `04`/`05` clearly show the Home `1440` balanced `5 + 4` type-chip legend.)*

---

## All `29` Pairs With Non-Zero Pixel Diffs

| Route | Width | Mode | Changed Pixels (%) | Height Delta | Text Changed |
|---|---:|---|---:|---:|---|
| `/pokemon/kingambit` | `1440` | night | 688,843 (13.766%) | 0 | no |
| `/pokemon/indeedee-f` | `1440` | day | 613,157 (12.042%) | 0 | no |
| `/pokemon/basculegion-f` | `1440` | day | 562,280 (10.707%) | 0 | no |
| `/` | `1440` | day | 72,913 (1.241%) | 0 | yes |
| `/` | `1440` | night | 72,832 (1.239%) | 0 | yes |
| `/pokemon/basculegion-f` | `390` | night | 12,326 (0.609%) | 0 | no |
| `/pokemon/garchomp` | `1440` | night | 12,165 (0.234%) | 0 | no |
| `/pokemon/basculegion-f` | `1440` | night | 11,691 (0.223%) | 0 | no |
| `/pokemon/indeedee-f` | `1440` | night | 11,347 (0.223%) | 0 | no |
| `/pokemon/incineroar` | `1440` | night | 10,560 (0.212%) | 0 | no |
| `/pokemon/dragonite` | `1440` | night | 10,278 (0.192%) | 0 | no |
| `/pokemon/sneasler` | `1440` | night | 10,029 (0.199%) | 0 | no |
| `/pokemon/charizard-mega-y` | `1440` | night | 9,911 (0.187%) | 0 | no |
| `/pokemon/garchomp` | `390` | night | 9,506 (0.439%) | 0 | no |
| `/pokemon/incineroar` | `390` | night | 9,485 (0.459%) | 0 | no |
| `/pokemon/flapple` | `1440` | night | 9,388 (0.229%) | 0 | no |
| `/pokemon/whimsicott` | `1440` | night | 9,116 (0.181%) | 0 | no |
| `/pokemon/whimsicott` | `390` | night | 8,679 (0.407%) | 0 | no |
| `/pokemon/kingambit` | `390` | night | 7,610 (0.356%) | 0 | no |
| `/pokemon/dragonite` | `390` | night | 6,535 (0.317%) | 0 | no |
| `/pokemon/charizard-mega-y` | `390` | night | 5,286 (0.243%) | 0 | no |
| `/pokemon/indeedee-f` | `390` | night | 4,915 (0.23%) | 0 | no |
| `/pokemon/sneasler` | `390` | day | 4,018 (0.189%) | 0 | no |
| `/pokemon/kingambit` | `390` | day | 3,684 (0.172%) | 0 | no |
| `/pokemon/sneasler` | `390` | night | 3,486 (0.164%) | 0 | no |
| `/pokemon/whimsicott` | `390` | day | 3,483 (0.164%) | 0 | no |
| `/pokemon/flapple` | `390` | night | 1,663 (0.098%) | 0 | no |
| `/pokemon/garchomp` | `1440` | day | 633 (0.012%) | 0 | no |
| `/sets` | `1440` | night | 41 (0.001%) | 0 | no |

---

## `<head>` & JSON-LD Diff Counts (All `369` Sitemap Pages)

| Group | Pages Checked | `<title>` Diffs | `<meta name="description">` Diffs | `<link rel="canonical">` Diffs | `application/ld+json` Diffs |
|---|---:|---:|---:|---:|---:|
| **Core routes** | 23 | 0 | 0 | 0 | **22** |
| **Pokémon pages** | 346 | 0 | **346** | 0 | **346** |
| **Total** | **369** | **0** | **346** | **0** | **368** |

---

## Commands Run

- Built `origin/main` (`e0d3f5a5`) and `origin/claude/design6` (`7ab9d844` + `origin/main` `out/`) with `node public-site.mjs site` — **exit 0** (`1,650` files each)
- `node .../scratch/m82-diff.mjs` + strict hydration/image-load re-check on changed pairs — **exit 0** — `132` pairs compared (`103` identical, `29` changed, `0` height deltas, `15` side-by-side PNGs saved), `369` HTML heads diffed
