# M22 — Search Reachability Audit & Ranking/Alias Fixes

- **Date (EST):** Sat Nov 28 08:47:19 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m22-search` (branched from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `app/src/v2/shell.js`
  - `experiments/search-reach-test.mjs`
  - `docs/rebuild/test-runs/maggi-M22-search.md`

## Summary

Audited Search (`V2.find` + `#v2-srch-pop` / `#v2-srch-in`) across **both** the Claude build (`app/dist/v2.html`) and the public build (`public-site.mjs`) on 48 queries covering every user-facing page, tool, alias, and entity type (Pokémon, move, item, ability, nature, type, archetype).

Found and fixed **5 Search index/ranking bugs** in `app/src/v2/shell.js` with **zero visible copy or design changes**:

1. **`"tier list"`** → missed (`0` hits). Added `'tier list'` to `V2.placeAlias.Ratings`.
2. **`"how it works"`** → missed (`0` hits). Added `'How We Calculate': ['how it works', 'methodology', 'formula']` to `V2.placeAlias`.
3. **`"contact"`** → missed (`0` hits). Added `'About & Legal': ['contact', 'legal', 'credits', 'privacy policy']` to `V2.placeAlias`.
4. **`"winning teams"`** → returned **`Build`** #1 instead of **`Winning Teams`** because `Build` appears earlier in `V2.findPlaces` and its description line (`V2.placeLines.build`) contains `"winning teams"`.
5. **`"events"`** → returned **`Winning Teams`** #1 instead of **`Events`** because `Winning Teams` appears earlier in `V2.findPlaces` and its description line (`V2.placeLines.tournaments`) contains `"events"`.

Fixes 4 & 5 are resolved by a deterministic match-quality rank (`pRank`) in `V2.find` that orders exact name (`0`) > prefix (`1`) > substring (`2`) > alias (`3`) > description-line word match (`4`), preserving `V2.findPlaces` order within each tier.

## Items Listed for HH (Visible Wording / Route Decisions)

- **`Pokémon A to Z` (`/pokemon`):** Shipped as a static index page in `public-site.mjs`, but has no SPA `V2.pages` entry in the Claude build, and adding a new row to `V2.findPlaces` would introduce new visible wording in the Search popup. Left unchanged for HH to decide whether/how to expose it.
- **`Send Feedback`:** Intentionally hidden in Claude Preview (`V2.findOk` checks `V2.FB && V2.FB.ok`, which is `false` when feedback cannot send) and present as #1 for `"send feedback"` on the public build (`public-site.mjs`). Verified both behaviors; no change needed.

## Full Audit Table (48 Queries, Both Builds)

All rows checked by running `experiments/search-reach-test.mjs` in headless Chromium via Playwright against `file://.../app/dist/v2.html` (Claude build) and `http://127.0.0.1:18722/` (public build from `public-site.mjs`).

| # | Target | Query | Claude Before | Claude After | Public After |
|---|--------|-------|---------------|--------------|--------------|
| 1 | Home | `home` | Home | Home | Home |
| 2 | Build | `build` | Build | Build | Build |
| 3 | My Team | `my team` | My Team | My Team | My Team |
| 4 | Battle | `battle` | Battle | Battle | Battle |
| 5 | Meta | `meta` | Meta | Meta | Meta |
| 6 | My Box | `my box` | My Box | My Box | My Box |
| 7 | Compare Teams | `compare teams` | Compare Teams | Compare Teams | Compare Teams |
| 8 | Ratings | `ratings` | Ratings | Ratings | Ratings |
| 9 | Ratings (alias) | `tier list` | **(miss)** | **Ratings** | **Ratings** |
| 10 | Usage | `usage` | Usage | Usage | Usage |
| 11 | Popular Sets | `popular sets` | Popular Sets | Popular Sets | Popular Sets |
| 12 | Natures | `natures` | Natures | Natures | Natures |
| 13 | Winning Teams | `winning teams` | **Build** | **Winning Teams** | **Winning Teams** |
| 14 | Events | `events` | **Winning Teams** | **Events** | **Events** |
| 15 | Archetypes | `archetypes` | Archetypes | Archetypes | Archetypes |
| 16 | This Week | `this week` | This Week | This Week | This Week |
| 17 | Speed Tiers | `speed tiers` | Speed Tiers | Speed Tiers | Speed Tiers |
| 18 | Damage Calculator | `damage calculator` | Damage Calculator | Damage Calculator | Damage Calculator |
| 19 | Type Chart | `type chart` | Type Chart | Type Chart | Type Chart |
| 20 | Team Preview Practice | `team preview practice` | Team Preview Practice | Team Preview Practice | Team Preview Practice |
| 21 | Test Run | `test run` | Test Run | Test Run | Test Run |
| 22 | Track Record | `track record` | Track Record | Track Record | Track Record |
| 23 | How We Calculate | `how we calculate` | How We Calculate | How We Calculate | How We Calculate |
| 24 | How We Calculate (alias) | `how it works` | **(miss)** | **How We Calculate** | **How We Calculate** |
| 25 | Mystery Gifts | `mystery gifts` | Mystery Gifts | Mystery Gifts | Mystery Gifts |
| 26 | Champions News | `champions news` | Champions News | Champions News | Champions News |
| 27 | About & Legal | `about` | About & Legal | About & Legal | About & Legal |
| 28 | About & Legal (line) | `privacy` | About & Legal | About & Legal | About & Legal |
| 29 | About & Legal (alias) | `contact` | **(miss)** | **About & Legal** | **About & Legal** |
| 30 | About & Legal (line) | `sources` | About & Legal | About & Legal | About & Legal |
| 31 | Saved Teams | `saved teams` | Saved Teams | Saved Teams | Saved Teams |
| 32 | Team Sheet | `team sheet` | Team Sheet | Team Sheet | Team Sheet |
| 33 | All Suggestions | `all suggestions` | All Suggestions | All Suggestions | All Suggestions |
| 34 | Spicy Picks | `spicy picks` | Spicy Picks | Spicy Picks | Spicy Picks |
| 35 | Build Me a Team | `build me a team` | Build Me a Team | Build Me a Team | Build Me a Team |
| 36 | Build Around a Core | `build around a core` | Build Around a Core | Build Around a Core | Build Around a Core |
| 37 | Build Around a Core (alias) | `cores` | Build Around a Core | Build Around a Core | Build Around a Core |
| 38 | Build Me a Team (alias) | `build for me` | Build Me a Team | Build Me a Team | Build Me a Team |
| 39 | Battle (alias) | `battle a team` | Battle | Battle | Battle |
| 40 | Ratings (alias) | `pokémon ratings` | Ratings | Ratings | Ratings |
| 41 | Pokémon entity | `garchomp` | Garchomp | Garchomp | Garchomp |
| 42 | Move entity | `protect` | Protect | Protect | Protect |
| 43 | Item entity | `focus sash` | Focus Sash | Focus Sash | Focus Sash |
| 44 | Ability entity | `intimidate` | Intimidate | Intimidate | Intimidate |
| 45 | Nature entity | `adamant` | Adamant | Adamant | Adamant |
| 46 | Type entity | `fire` | Fire | Fire | Fire |
| 47 | Archetype entity | `trick room` | Trick Room | Trick Room | Trick Room |
| 48 | Send Feedback (public only) | `send feedback` | *(n/a in Preview)* | *(n/a in Preview)* | **Send Feedback** |

## Fail-First Verification & Local Checks (`[skip ci]`)

- **Before fix (`ca97d056`, Claude build):**
  - Command: `node experiments/search-reach-test.mjs`
  - Exit code: `1`
  - Last line: `search-reach-test: 42 passed, 5 failed`
- **Syntax checks (after fix):**
  - Command: `node --check app/src/v2/shell.js` → exit code `0` (clean)
  - Command: `node --check experiments/search-reach-test.mjs` → exit code `0` (clean)
- **V2 guard (after fix):**
  - Command: `node app/test/v2-guard.mjs`
  - Exit code: `0`
  - Last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
- **After fix — Claude build (`dist/v2.html`):**
  - Command: `node app/build.mjs --v2 --preview-data && node experiments/search-reach-test.mjs`
  - Exit code: `0`
  - Last line: `search-reach-test: 47 passed, 0 failed`
- **After fix — Public build (`public-site.mjs` served over HTTP):**
  - Command: `node public-site.mjs site-m22` + `URL=http://127.0.0.1:18722/ node experiments/search-reach-test.mjs`
  - Exit code: `0`
  - Last line: `search-reach-test: 48 passed, 0 failed`
- **Other suites (Playwright full-app, CI):** not checked (pushed with `[skip ci]` per HH's 8:32 PM instruction).
