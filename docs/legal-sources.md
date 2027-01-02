# NastyPlot data sources: terms, robots rules and how we comply

Checked: **2026-11-01**. **Re-check every 3 months** (next: 2027-02-01), and whenever a source is added or a site changes its terms.

The list of sources shown to users lives in one place: `DATA_SOURCES` in `app/src/app/56-about.js` (footer + About & legal page).
Keep this file and that list in step.

## How the daily job behaves (all sources)

- **Identifies itself.** Every request made through `http.mjs` sends
  `User-Agent: NastyPlot-data/1.0 (+https://github.com/theresearchmode-glitch/pokelair-data; hello@nastyplot.org)`.
  This is the one User-Agent for every source (Sim, Nov 18, 9a): the one-off Nov 17 read of the official news feed sent
  "NastyPlot/1.0 (fan site)"; from now on the feed is read only through `http.mjs`, with the string above.
- **Paced.** `http.mjs` spaces requests to the same host at least 1 second apart (1.1 s, with slack); scripts with their own
  longer pauses keep them (Limitless 6.5 s, outside sources 1.5 s).
- **Once a day.** `.github/workflows/update.yml` runs once a day; Smogon stats are only downloaded when a new month is out.
- **Credit.** Every source is named in the page footer and on the About & legal page, with a link.
- **Removal.** Anyone can ask for anything to be changed or removed at hello@nastyplot.org (shown on the About page).

## Sources

| Source | What we use | What its terms / robots say (quoted or summarised) | How we comply |
|---|---|---|---|
| **Limitless** (play.limitlesstcg.com) | Online tournament results, standings, team lists (`update.mjs`) | Developer docs: a public API; no key needed except for `/decks`; rate limits apply (update.mjs comment: "50 requests per 5 minutes"). play.limitlesstcg.com/robots.txt returns 404 (none). | Public API only, no `/decks`; 6.5 s between calls (≈46 per 5 min), backs off on 429; NastyPlot UA. |
| **Victory Road** (victoryroad.pro) | Official event results and team lists (replaces RK9; being added by another branch) | robots.txt only disallows `/wp-admin/` and blackhole paths. | Read once a day, ≥1 s per request via `http.mjs`, NastyPlot UA; credited. |
| **PokePaste** (pokepast.es) | Team lists linked from event results (being added by another branch) | No robots.txt (404); no stated terms found. | Only pastes linked from results, once a day, ≥1 s apart, NastyPlot UA; credited. |
| **Liquipedia** (liquipedia.net/pokemon) | Official event results / placements (being added by another branch) | API terms: no automated access to HTML pages; MediaWiki API at most 1 request per 2 s (`action=parse` at most 1 per 30 s); a custom User-Agent with contact info is required; content is CC-BY-SA 3.0 and needs attribution. | Must use the MediaWiki API only, with ≥2 s (parse ≥30 s) between calls — **the Liquipedia fetcher has to pace itself to these, `http.mjs`'s 1 s default is not enough**; NastyPlot UA with contact; CC BY-SA 3.0 attribution + license link on the About page and "(CC BY-SA)" in the footer; adapted data shared under the same license. |
| **Pokémon Showdown** (pokemonshowdown.com) | Game data (moves, items, abilities: `ladder.mjs` reads play.pokemonshowdown.com/data) and public replays (`replays.mjs`) | Code and data: MIT License, "The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software." Replays: public replay API (search.json / <id>.json). replay.pokemonshowdown.com/robots.txt returns 404 (none). | Full MIT notice (Copyright (c) 2011-2026 Guangcong Luo and other contributors) shown on the About page; short credit in footer. Replays: one request at a time, ≥1 s apart (was 350 ms), capped at 600 new per run; NastyPlot UA. |
| **Smogon** (smogon.com/stats) | Monthly ladder usage stats (`ladder.mjs`) | Public stats files. robots.txt (checked today): only `User-agent: Amazonbot / Allow: /` — nothing disallowed. | A few files, only when a new month is out; ≥1 s apart; NastyPlot UA; credited. |
| **VR Pastes** (vrpastes.com, and its backend vrpaste-backend.vercel.app) | Team sheets linked from Victory Road's official-event results (`official.mjs`) | Checked Nov 29, 2026 (Sim's code review #11): no terms page found on vrpastes.com; www.vrpastes.com/robots.txt: `User-agent: * Allow: /`, `Crawl-delay: 1`. The backend has no robots.txt (404) and no terms. The public paste page (www.vrpastes.com/<id>) shows only the six names in its HTML and fills in the sets in the browser from the backend's `/api/paste/<id>`; that JSON is what every visitor's browser loads. | Only pastes linked from Victory Road's public results, once each, ≥1.1 s apart, NastyPlot UA; credited with Victory Road ("Standings and team sheets: Victory Road (victoryroad.pro, vrpastes.com)"). Open item: ask Victory Road for a written OK (Sim's call); if they refuse, switch to the names on the public page only. |
| **Pokémon Champions Battle Data** (championsbattledata.com) | In-game ranked doubles usage order (`cbd.mjs`; replaced op.gg Nov 29, 2026, Sim's choice) | API rules (https://championsbattledata.com/api-rules/, read Nov 29, 2026, by HH twice), word for word: "You may use the Pokémon Champions Battle Data API for personal, community, nonprofit, and commercial projects." Attribution: "Battle data provided by Pokémon Champions Battle Data", with a link "when possible". "You may not create a competing public API, database dump, bulk download service, or paid data feed using our data without written permission." "Reasonable caching is allowed to improve performance and reduce repeated requests." "Cached data should not be used to create a permanent mirror, archive, or replacement for this API." "There is currently no fixed public rate limit." They may block on excessive load; do not imply the site is official. License page (/license.html): fan-made, asks for credit and a link. robots.txt: `User-agent: * Allow: /`. | One or two API reads a day (`/api/rankings?format=Doubles`, `/api` for the season name) through `http.mjs` (NastyPlot UA, ≥1 s apart). We keep only the rank order of names (no raw responses, no sets), dated by their own data date and removed after 7 days. Credited on About, Methods, the Pokémon sheet and the Meta in-game view, with a link. Not presented as official or as our own data. Sim decided (Nov 29) not to email them for now about git history keeping past days' lists. |
| **Pikalytics** (pikalytics.com) | Ladder usage, items, moves (`sources.mjs`, `/ai/pokedex/...`) | robots.txt of Dec 28, 2026 disallows `/ai/` for general crawlers (it allowed them before), and the pages answer 403. | **Not read since Jan 1, 2027:** `pikalytics` is `null` in `regulation.json`. Keep it `null` for every new regulation unless their rules allow it again or they give permission. Never use another User-Agent to get around it. |
| **Showdown Tier** (showdowntier.com) | Ladder tier list, usage, win rates (`sources.mjs`) | No stated terms found. robots.txt (checked today): `User-agent: * / Allow: /` (crawl-delay commented out). | One page a day; NastyPlot UA; credited. |
| **Official in-game news feed** (champions-news.pokemon-home.com) | Added Nov 18 (Sim, morning questions 9a). News headlines, dates, categories and links for The Champions Dispatch (#news) and Home's post band; the official pages behind event gifts and the series rounds (`app/src/data/post.js`; daily read: `post-news.mjs`) | Official: The Pokémon Company's own game news (the official Japanese site's script loads it). Undocumented JSON (`/en/json/list.json`), no published terms found; robots.txt returns 404 (checked Nov 17). | One request a day for the list, through `http.mjs` (the NastyPlot-data User-Agent below, paced); a page is opened only when a person checks a gift. Headline, date, category and link only: no article text, no banner images (no licence found for either). Every headline links to the full story at its source. Never the code redemption site or its API. |

## Removed sources

| Source | Why removed |
|---|---|
| **RK9** (rk9.gg) | Terms §5.3(3) forbid automated extraction "for commercial or non-commercial purposes". Being replaced by Victory Road + PokePaste + Liquipedia; `rk9*.mjs` are not to be run. |
| **op.gg** (op.gg/pokemon-champions) | Read paused Nov 18, 2026 (its Terms of Use ban automated collection and copying without written permission); replaced Nov 29, 2026 by Pokémon Champions Battle Data. `opgg.mjs` deleted; the old list is no longer read, published or shown (Sim's code review #1). |
| **project-red-data** (GitHub) | No license, so no permission to reuse. Dropped. |
| **Pokémon Zone** | Answers automated requests with 403 (Oct 31); that refusal is respected and it is not read. |

## Gifts and news (app/src/data/post.js; Sim, Nov 18, morning questions 9a-9e)

The Post Room (#gifts), The Champions Dispatch (#news) and Home's post band read only `app/src/data/post.js`.
`experiments/post-data-test.mjs` checks every rule below that a script can check.

### Codes: the 2-outlet rule (9b)
- A shared Mystery Gift code goes into post.js only when it is on an official channel (pokemon.com, pokemon-home.com,
  pokemonchampions.jp), **or** printed by **2 or more reputable outlets on different sites**, each linked in the gift's `src`.
  Codes are never in the official news feed, so in practice the outlet rule applies.
- Outlets that count: Nintendo Life, Nintendo Everything, LevelUp, Critical Hits, Vice, Insider Gaming.
  Analytics Insight is the weakest: it may add a detail (an end time) but never counts as one of the two.
- Not sources at all: op.gg and Serebii (their terms forbid copying), Champdex (copies Serebii), Bulbapedia (ShareAlike),
  guide farms. An outlet is read by a person, for the code and its dates only; nothing else is copied.
- A code with only one outlet stays out (the gift may still be listed, with `note: "Code not verified"`).
- The page says when the list was last checked ("Gift list checked ...") and that a code can stop early.

### Who updates what (9c)
- **News: automatic.** `post-news.mjs` reads the official feed's list once a day (one request, through `http.mjs`) and adds new
  stories to `POST.news` as headline, date, type and link. If the feed can't be read or its shape changed, post.js is kept as it
  is and the step fails (yesterday's list stays). Tested by `experiments/post-news-test.mjs` (no network).
- **Gifts: suggested only.** A new Campaign or Championships item is written to `out/post-suggest.json`; a person reads the
  official page and adds a gift to post.js only if it is a Mystery Gift (Serial Code or Event Gift; Sim, Nov 18). The script
  never writes a gift.
- **Codes: manual.** A person adds each code by the 2-outlet rule above.
- **After any change by hand to post.js, run `node post-news.mjs` and commit `out/post.json` with it** (Jan 2, 2027): the page shows that
  file's gifts and links, not post.js's, so without it players wait for the next daily update.
- Status (Nov 18): the script and its test exist; it is **not yet a step of the daily job** (`.github/workflows/update.yml`).

### Past codes and the redemption site (9d, 9e)
- **Past codes are dropped** (9d): once a gift has ended, its code is taken out of post.js (stamps never show it). post-data-test
  fails on a gift that had ended at the list's check time and still has a code.
- **In-game steps only** (9e): the site explains how to collect a gift in the game (Submenu > Mystery Gift > enter the code >
  Mailbox) and never links the official code redemption site (it needs a Nintendo / Google / Apple login) or the rewards site.
  No page and no `src` may point at serial-web-front.app.pokemonchampions.jp, its API, rewards.pokemon.com or a login page;
  post-data-test fails if one does, and the code redemption API is never called.

## Player names (privacy)

Player names and teams come from public tournament results (adult Masters division only). A player can ask to have their
name removed via the email on the About page; remove it from the data and add it to an exclusion list so the next daily run
doesn't bring it back.

Player ID numbers (pid.mjs): every saved file holds a keyed-hash number instead of a name, so no list of names is kept.
They are not anonymous: our public files keep each event's placings, records and teams, and the events publish their own
standings with names, so lining the two up can often tell which number is which player (Sim's code review #27, Nov 29, 2026).
We never promise more than that. A removal request removes the player's rows, as above.

## Pokémon trademarks and images

Unofficial fan tool, no affiliation (footer + About page). Pokémon images are Pokémon HOME renders from the PokéAPI sprite
collection (see `app/src/app/15-visual-helpers.js`), © Nintendo / Game Freak / Creatures Inc. / The Pokémon Company, used for
identification only. Free, no ads, no paid features, no donations.
