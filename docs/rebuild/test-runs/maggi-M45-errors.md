# Maggi M45: Error Paths Sweep (Public Build)

- **Time (Eastern):** Sat Nov 28 11:49:57 PM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-followup` `9ea32c93` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`) with proper `404.html` and `pokemon/404.html` handling.
- **Code changes:** None (all error paths handled cleanly with 0 uncaught `pageerror`s and 0 blank pages).

---

## 1. Blocked `/data/*.json` (`page.route('**/data/*.json', r => r.abort())`) — **PASS**

All 11 main routes rendered cleanly with `0` uncaught `pageerror`s, `0` app `console.error`s, `0` stuck `.np-load` spinners, and real fallback/empty states:

| Route | Text Length | `pageerror` | App Console Errors | Rendered Fallback / State |
|---|---:|---:|---:|---|
| `/` | `2,690` | 0 | 0 | Full Home hero & tools (`Sharply raise your win rate...`) |
| `/team` | `2,112` | 0 | 0 | `Sun Tailwind (sample)` |
| `/build` | `796` | 0 | 0 | `Build · Reg M-C doubles` (`My Box` / `Whole Roster`) |
| `/battle` | `634` | 0 | 0 | `Who are you facing? Plan the matchup...` |
| `/meta` | `332` | 0 | 0 | `Ratings start with the first Reg M-C tournament results. Until a Pokémon has played, it isn't rated...` |
| `/pokemon/garchomp` | `2,698` | 0 | 0 | `The file on Garchomp... No tournament teams yet` + full built-in stats/moves |
| `/events` | `321` | 0 | 0 | `Every event. Every winning crew...` |
| `/gifts` | `2,136` | 0 | 0 | Built-in `Mystery Gifts` list (`Special delivery. No postage due.`) |
| `/calc` | `10,926` | 0 | 0 | Full `Damage Calculator` (`Plot the hit.`) |
| `/speed` | `2,124` | 0 | 0 | Full `Speed Tiers` (`Who moves first.`) |
| `/types` | `2,005` | 0 | 0 | Full `Type Chart` |

---

## 2. Slow `/data/*.json` (`5 s` Delay) — **PASS**

Checked at `1.5 s` (during delay) and `6.0 s` (after data arrival) on 5 main routes:

| Route | During 5s Delay (chars / spinner) | After Arrival (chars / spinner) | `pageerror` | App Console Errors |
|---|---|---|---:|---:|
| `/` | `1,545` / `false` (static first screen) | `3,783` / `false` (hydrated live data) | 0 | 0 |
| `/team` | `2,966` / `false` | `2,668` / `false` | 0 | 0 |
| `/meta` | `1,326` / `false` | `2,801` / `false` | 0 | 0 |
| `/battle` | `552` / `false` | `634` / `false` | 0 | 0 |
| `/pokemon/garchomp` | `1,046` / `false` | `3,589` / `false` | 0 | 0 |

---

## 3. Offline After Load (`ctx.setOffline(true)` after `/`) — **PASS**

- **Already-loaded route (`#home`):** Renders full live content (`3,783` chars, `0` errors).
- **Uncached lazy route chunks (`#team`, `#meta`, `#battle`, `#calc`, `#pokemon=Garchomp`):** Gracefully caught by `V2.safeDraw` — displays `"This page didn’t load. Something went wrong drawing it. Reload to try again..."` (`140` chars, `0` uncaught `pageerror`s, no blank page; `V2.safeDraw` logs `Error: Route chunk failed: <route>` via `console.error` by design, matching `split-routes-cross-test.mjs` M1).

---

## 4. Broken Team Link, Unknown Pokémon, and 404 — **PASS**

| URL | Document Title | Heading (`h1`) | `pageerror` | App Console Errors | Result |
|---|---|---|---:|---:|---|
| `/#team=garbage` | `Team Rater: Strength Score for your team · NastyPlot` | `Sun Tailwind (sample)` | 0 | 0 | Invalid team link safely ignored; sample team shown |
| `/team#team=garbage` | `Team Rater: Strength Score for your team · NastyPlot` | `Sun Tailwind (sample)` | 0 | 0 | Invalid team link safely ignored; sample team shown |
| `/pokemon/xyz` | `No Pokémon here · NastyPlot` | `No Pokémon here.` | 0 | 0 | Clean Pokémon 404 page (`pokemon/404.html`) |
| `/does-not-exist` | `Page not found · NastyPlot` | `Nothing here. Wrong turn.` | 0 | 0 | Clean site 404 page (`404.html`) |

---

## 5. Commands Run

- `node .../scratch/m45-errors.mjs` — **exit 0** — all 4 error-path scenarios passed with `0` uncaught `pageerror`s and `0` blank pages.
