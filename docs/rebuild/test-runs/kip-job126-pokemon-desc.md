# Kip Job 126 — Data-Driven Pokémon Page Descriptions (`alt/gemini-job126`)

- **Date:** Sun Nov 29, 2026, ~2:02 AM EST (`2026-11-29T07:02Z`)
- **Base:** `origin/alt/hh-launch6` (`e4d0d5c7`)
- **Changes:**
  - `app/pokemon-desc.mjs`: new helper implementing Rules 1–4 (`loadPokemonDescCtx()` reads `out/reg.json`, active-regulation `out/ratings_log.json`, and active-regulation `out/meta_tour.json`; `pokemonDesc()` generates unique `<= 155`-char descriptions following `CLAUDE.md` rule 19 words, never cutting mid-word, and cleanly falling back to Rule 3 on Reg M-D day 1 with `0` tournament teams).
  - `app/build.mjs:424-433`: wired `pokemonDesc(p, descCtx)` into the 346 Pokémon HTML pages' `<meta name="description">` and `og:description`.
  - `experiments/pokemon-desc-test.mjs`: fail-first pure-Node test checking uniqueness, `<= 155` chars, `og:description` match, `0` boilerplate, Rating numbers on played Pokémon, and Reg M-D day-1 Rule 3 behavior.

## 10 Sample Descriptions

1. `sneasler` (`142`): `Sneasler in Pokémon Champions (Reg M-C): Rating 97 (S tier, 40% usage). Top set: White Herb with Close Combat & Dire Claw. Partner: Kingambit.`
2. `garchomp` (`151`): `Garchomp in Pokémon Champions (Reg M-C): Rating 92 (S tier, 21% usage). Top set: Choice Scarf with Dragon Claw & Earthquake. Partner: Mega Charizard Y.`
3. `incineroar` (`144`): `Incineroar in Pokémon Champions (Reg M-C): Rating 95 (S tier, 32% usage). Top set: Sitrus Berry with Fake Out & Flare Blitz. Partner: Rillaboom.`
4. `charizard-mega-y` (`148`): `Mega Charizard Y in Pokémon Champions (Reg M-C): Rating 94 (S tier, 23% usage). Top set: Charizardite Y with Heat Wave & Protect. Partner: Garchomp.`
5. `venusaur` (`146`): `Venusaur in Pokémon Champions (Reg M-C): Rating 82 (A tier, 6.7% usage). Top set: Focus Sash with Leaf Storm & Protect. Partner: Mega Charizard Y.`
6. `metagross-mega` (`145`): `Mega Metagross in Pokémon Champions (Reg M-C): Rating 65 (C tier, 2.3% usage). Top set: Metagrossite with Iron Head & Protect. Partner: Sneasler.`
7. `flapple` (`120`): `Flapple in Pokémon Champions (Reg M-C): Rating 8 (F tier), Grass/Dragon, 70 Speed. Most common set, counters & partners.`
8. `mr-mime` (`123`): `Mr. Mime in Pokémon Champions (Reg M-C): Rating 19 (F tier), Psychic/Fairy, 90 Speed. Most common set, counters & partners.`
9. `meowstic-f` (`128`): `Meowstic (F) in Pokémon Champions (Reg M-C): Psychic, 104 base Speed. VGC doubles set, damage calc & speed tiers, updated daily.`
10. `tauros-paldea-combat` (`134`): `Paldean Tauros (Combat) in Pokémon Champions (Reg M-C): Rating 12 (F tier), Fighting, 100 Speed. Most common set, counters & partners.`

## Commands Run (Fail-First → Pass)

1. **Before changes:** `timeout 300 node experiments/pokemon-desc-test.mjs` → `exit=1`, last line: `pokemon-desc-test: 5 FAILED`
2. **After changes:** `timeout 300 node experiments/pokemon-desc-test.mjs` → `exit=0`, last line: `pokemon-desc-test: ALL PASSED` (`346/346` unique, `111–155` chars, `0` boilerplate)
3. `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 469 scripts parse`
4. `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
5. `node app/test/seo-check.mjs` and `node experiments/pokemon-pages-test.mjs` → **needs a browser check: HH/Maggi** (both import Playwright, which stalls on this machine per standing rule).
