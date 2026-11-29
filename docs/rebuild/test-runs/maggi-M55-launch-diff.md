# Maggi M55: What Will Change for Visitors (`origin/main` vs `origin/alt/hh-launch6`)

- **Time (Eastern):** Sun Nov 29 12:42:23 AM EST 2026 (`TZ=America/New_York date`)
- **Before (live now):** `origin/main` (`c4195282`), public build with `origin/main` `out/`
- **After (going live next):** `origin/alt/hh-launch6` (`be8384f6`), public build with same `origin/main` `out/`
- **Sitemap:** `369` URLs (`0` added, `0` removed). All 23 non-Pokémon sitemap pages + `/pokemon` + 3 representative Pokémon pages (`/pokemon/garchomp`, `/pokemon/incineroar`, `/pokemon/charizard-mega-y`) screenshotted at `390×844` and `1440×900` (day theme).

## 1. Summary for Sim’s Audit

- **Only 3 routes have visible pixel changes above 0%:**
  1. **Home (`/`)** (`17.02%` px at 1440, `15.41%` px at 390): two-type receipt bars & chips, unified `60–100` ruler, contrast fixes (`--f3-Fighting`, `.f3-stamp`).
  2. **My Team (`/team`)** (`14.23%` px at 1440, `15.11%` px at 390): contrast token updates (`--pty-card-link`, `--k-go`).
  3. **Meta (`/meta`)** (`0.07%` px at 1440, `0.13%` px at 390): minor colour-contrast tweak on rank badge (`--k-go`).
- **Battle (`/battle`):** `0.00%` pixel diff, 1-space `h1` text spacing fix (`Who are you facing? Plan...`).
- **All other 22 tested routes** (including Pokémon pages, Calc, Speed, Types, Build, Events, Gifts, Track Record, Natures, Box, About, Privacy): **`0.00%` pixel diff (visually identical)**.

## 2. Full Route-by-Route Table (26 Routes × 390 & 1440)

| Route | Width | Pixel Diff | Height (`main` → `launch6`) | Visible Differences |
|---|---:|---:|---|---|
| `/` | 390 | 15.41% | 7140 → 7242px | height: 7140 -> 7242px (+102px); copy/text updated |
| `/` | 1440 | 17.02% | 4034 → 4034px | copy/text updated |
| `/team` | 390 | 15.11% | 3769 → 3769px | visual/colour/layout tweak (15.11% px) |
| `/team` | 1440 | 14.23% | 2714 → 2714px | visual/colour/layout tweak (14.23% px) |
| `/build` | 390 | 0% | 3102 → 3102px | identical |
| `/build` | 1440 | 0% | 2242 → 2242px | identical |
| `/battle` | 390 | 0% | 1807 → 1807px | h1: "Who are you facing?Plan t" -> "Who are you facing? Plan " |
| `/battle` | 1440 | 0% | 1075 → 1075px | h1: "Who are you facing?Plan t" -> "Who are you facing? Plan " |
| `/calc` | 390 | 0% | 2908 → 2908px | identical |
| `/calc` | 1440 | 0% | 2510 → 2510px | identical |
| `/speed` | 390 | 0% | 2842 → 2842px | identical |
| `/speed` | 1440 | 0% | 2391 → 2391px | identical |
| `/types` | 390 | 0% | 2740 → 2740px | identical |
| `/types` | 1440 | 0% | 2637 → 2637px | identical |
| `/practice` | 390 | 0% | 1680 → 1680px | identical |
| `/practice` | 1440 | 0% | 1278 → 1278px | identical |
| `/test-run` | 390 | 0% | 2608 → 2608px | identical |
| `/test-run` | 1440 | 0% | 2632 → 2632px | identical |
| `/meta` | 390 | 0.13% | 2865 → 2865px | visual/colour/layout tweak (0.13% px) |
| `/meta` | 1440 | 0.07% | 3219 → 3219px | visual/colour/layout tweak (0.07% px) |
| `/usage` | 390 | 0% | 3497 → 3497px | identical |
| `/usage` | 1440 | 0% | 2263 → 2263px | identical |
| `/sets` | 390 | 0% | 3063 → 3063px | identical |
| `/sets` | 1440 | 0% | 1966 → 1966px | identical |
| `/winning-teams` | 390 | 0% | 3138 → 3138px | identical |
| `/winning-teams` | 1440 | 0% | 1968 → 1968px | identical |
| `/this-week` | 390 | 0% | 4797 → 4797px | identical |
| `/this-week` | 1440 | 0% | 3234 → 3234px | identical |
| `/events` | 390 | 0% | 3294 → 3294px | identical |
| `/events` | 1440 | 0% | 2564 → 2564px | identical |
| `/archetypes` | 390 | 0% | 2218 → 2218px | identical |
| `/archetypes` | 1440 | 0% | 1658 → 1658px | identical |
| `/natures` | 390 | 0% | 2562 → 2562px | identical |
| `/natures` | 1440 | 0% | 2219 → 2219px | identical |
| `/track-record` | 390 | 0% | 3347 → 3347px | identical |
| `/track-record` | 1440 | 0% | 2712 → 2712px | identical |
| `/how-it-works` | 390 | 0% | 3392 → 3392px | identical |
| `/how-it-works` | 1440 | 0% | 1881 → 1881px | identical |
| `/gifts` | 390 | 0% | 2772 → 2772px | identical |
| `/gifts` | 1440 | 0% | 2149 → 2149px | identical |
| `/about` | 390 | 0% | 2892 → 2892px | identical |
| `/about` | 1440 | 0% | 2080 → 2080px | identical |
| `/privacy` | 390 | 0% | 2892 → 2892px | identical |
| `/privacy` | 1440 | 0% | 2080 → 2080px | identical |
| `/pokemon` | 390 | 0% | 8255 → 8255px | identical |
| `/pokemon` | 1440 | 0% | 3083 → 3083px | identical |
| `/pokemon/garchomp` | 390 | 0% | 5552 → 5552px | identical |
| `/pokemon/garchomp` | 1440 | 0% | 3640 → 3640px | identical |
| `/pokemon/incineroar` | 390 | 0% | 5293 → 5293px | identical |
| `/pokemon/incineroar` | 1440 | 0% | 3457 → 3457px | identical |
| `/pokemon/charizard-mega-y` | 390 | 0% | 5592 → 5592px | identical |
| `/pokemon/charizard-mega-y` | 1440 | 0% | 3688 → 3688px | identical |

## 3. Top 15 Side-by-Side Before / After Screenshots

| # | Route | Width | Pixel Diff | Before (`origin/main`) | After (`origin/alt/hh-launch6`) |
|---:|---|---:|---:|---|---|
| 1 | `/` | 1440 | 17.02% | `docs/rebuild/test-runs/m55-shots/home_1440_main.png` | `docs/rebuild/test-runs/m55-shots/home_1440_launch6.png` |
| 2 | `/` | 390 | 15.41% | `docs/rebuild/test-runs/m55-shots/home_390_main.png` | `docs/rebuild/test-runs/m55-shots/home_390_launch6.png` |
| 3 | `/team` | 390 | 15.11% | `docs/rebuild/test-runs/m55-shots/team_390_main.png` | `docs/rebuild/test-runs/m55-shots/team_390_launch6.png` |
| 4 | `/team` | 1440 | 14.23% | `docs/rebuild/test-runs/m55-shots/team_1440_main.png` | `docs/rebuild/test-runs/m55-shots/team_1440_launch6.png` |
| 5 | `/meta` | 390 | 0.13% | `docs/rebuild/test-runs/m55-shots/meta_390_main.png` | `docs/rebuild/test-runs/m55-shots/meta_390_launch6.png` |
| 6 | `/meta` | 1440 | 0.07% | `docs/rebuild/test-runs/m55-shots/meta_1440_main.png` | `docs/rebuild/test-runs/m55-shots/meta_1440_launch6.png` |
| 7 | `/build` | 390 | 0% | `docs/rebuild/test-runs/m55-shots/build_390_main.png` | `docs/rebuild/test-runs/m55-shots/build_390_launch6.png` |
| 8 | `/build` | 1440 | 0% | `docs/rebuild/test-runs/m55-shots/build_1440_main.png` | `docs/rebuild/test-runs/m55-shots/build_1440_launch6.png` |
| 9 | `/battle` | 390 | 0% | `docs/rebuild/test-runs/m55-shots/battle_390_main.png` | `docs/rebuild/test-runs/m55-shots/battle_390_launch6.png` |
| 10 | `/battle` | 1440 | 0% | `docs/rebuild/test-runs/m55-shots/battle_1440_main.png` | `docs/rebuild/test-runs/m55-shots/battle_1440_launch6.png` |
| 11 | `/calc` | 390 | 0% | `docs/rebuild/test-runs/m55-shots/calc_390_main.png` | `docs/rebuild/test-runs/m55-shots/calc_390_launch6.png` |
| 12 | `/calc` | 1440 | 0% | `docs/rebuild/test-runs/m55-shots/calc_1440_main.png` | `docs/rebuild/test-runs/m55-shots/calc_1440_launch6.png` |
| 13 | `/speed` | 390 | 0% | `docs/rebuild/test-runs/m55-shots/speed_390_main.png` | `docs/rebuild/test-runs/m55-shots/speed_390_launch6.png` |
| 14 | `/speed` | 1440 | 0% | `docs/rebuild/test-runs/m55-shots/speed_1440_main.png` | `docs/rebuild/test-runs/m55-shots/speed_1440_launch6.png` |
| 15 | `/types` | 390 | 0% | `docs/rebuild/test-runs/m55-shots/types_390_main.png` | `docs/rebuild/test-runs/m55-shots/types_390_launch6.png` |

## 4. Commands Run

- `(cd /tmp/m55-main && node public-site.mjs site)` — **exit 0** — `public-site: 1650 files in site`
- `(cd /tmp/m55-launch6 && node public-site.mjs site)` — **exit 0** — `public-site: 1650 files in site`
- `node .../scratch/m55-diff.mjs` — **exit 0** — 52 viewport comparisons + 30 side-by-side PNGs.
