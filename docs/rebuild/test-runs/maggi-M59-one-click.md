# Maggi M59 — Every sitemap route, one click deep

- **Branch tested:** `origin/alt/hh-launch6` (`e24da78b`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m59-oneclick`.
- **Coverage:** **369 / 369 sitemap routes** (23 core routes + 346 `/pokemon/*` routes), **1104 main-content clicks** (first 3 visible non-nav/non-footer buttons/links on each route).
- **Result:** **ALL PASS** — `0` route load errors, `0` console/page errors, `0` failed clicks, `100%` Back-navigation return rate on all URL-changing clicks.

## Core routes (23 routes, checked in Chromium)

| Route | # | Element | Label | Opens / action | Back / close | Errors | Status |
|---|---:|---|---|---|---|---:|---|
| `/` | 1 | `a` | Score My Team | `/#team` | back-ok | 0 | **PASS** |
| `/` | 2 | `a` | Build Me a Team | `/#build` | back-ok | 0 | **PASS** |
| `/` | 3 | `a` | 91 | `/#pokemon=gholdengo` | back-ok | 0 | **PASS** |
| `/team` | 1 | `button` | Why This Score? › | Sheet / dialog | sheet-ok (Strength Score 91 dialog) | 0 | **PASS** |
| `/team` | 2 | `button` | Team Sheet ↗ | Sheet / dialog | sheet-ok (Team Sheet dialog) | 0 | **PASS** |
| `/team` | 3 | `button` | Share as Image › | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/build` | 1 | `button` | MY BOX | In-page action | in-page | 0 | **PASS** |
| `/build` | 2 | `button` | WHOLE ROSTER | In-page action | in-page | 0 | **PASS** |
| `/build` | 3 | `button` | 0 | In-page action | in-page | 0 | **PASS** |
| `/battle` | 1 | `button` | ? | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/battle` | 2 | `button` | ? | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/battle` | 3 | `button` | ? | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/calc` | 1 | `button` | Mega Charizard Y | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/calc` | 2 | `button` | Sneasler | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/calc` | 3 | `button` | Heat Wave | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/speed` | 1 | `button` | Your Tailwind Tailwind | In-page action | in-page | 0 | **PASS** |
| `/speed` | 2 | `button` | You +1 Speed +1 Speed | In-page action | in-page | 0 | **PASS** |
| `/speed` | 3 | `button` | Their Tailwind Tailwind | In-page action | in-page | 0 | **PASS** |
| `/types` | 1 | `button` | Mega Charizard Y | In-page action | in-page | 0 | **PASS** |
| `/types` | 2 | `button` | Whimsicott | In-page action | in-page | 0 | **PASS** |
| `/types` | 3 | `button` | Basculegion | In-page action | in-page | 0 | **PASS** |
| `/practice` | 1 | `button` | Use My Team Sun Tailwind (sample) against real t | In-page action | in-page | 0 | **PASS** |
| `/practice` | 2 | `button` | Practice With a Real Team A strong player's six  | In-page action | in-page | 0 | **PASS** |
| `/practice` | 3 | `button` | Start | In-page action | in-page | 0 | **PASS** |
| `/test-run` | 1 | `button` | Mega Staraptor Shaky in all 7 7 of 20 teams | `/test-run#pokemon=staraptor-mega` | back-ok | 0 | **PASS** |
| `/test-run` | 2 | `button` | Excadrill Shaky in all 3 3 of 20 teams | `/test-run#pokemon=excadrill` | back-ok | 0 | **PASS** |
| `/test-run` | 3 | `button` | Sylveon Shaky in all 2 2 of 20 teams | `/test-run#pokemon=sylveon` | back-ok | 0 | **PASS** |
| `/meta` | 1 | `button` | ? | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/meta` | 2 | `a` | How Ratings Work › | `/meta#method=rating` | back-ok | 0 | **PASS** |
| `/meta` | 3 | `a` | Track Record › | `/meta#track` | back-ok | 0 | **PASS** |
| `/usage` | 1 | `a` | Ratings › | `/usage#meta` | back-ok | 0 | **PASS** |
| `/usage` | 2 | `a` | Popular Sets › | `/usage#sets` | back-ok | 0 | **PASS** |
| `/usage` | 3 | `button` | OPEN ITS FILE. | `/usage#pokemon=sneasler` | back-ok | 0 | **PASS** |
| `/sets` | 1 | `a` | Ratings › | `/sets#meta` | back-ok | 0 | **PASS** |
| `/sets` | 2 | `a` | Usage › | `/sets#usage` | back-ok | 0 | **PASS** |
| `/sets` | 3 | `button` | Mega Charizard Y | In-page action | in-page | 0 | **PASS** |
| `/winning-teams` | 1 | `button` | Official events · 32 | In-page action | in-page | 0 | **PASS** |
| `/winning-teams` | 2 | `button` | Last 7 days · 58 | In-page action | in-page | 0 | **PASS** |
| `/winning-teams` | 3 | `button` | Mega Swampert | `/winning-teams#pokemon=swampert-mega` | back-ok | 0 | **PASS** |
| `/this-week` | 1 | `button` | SHARE THIS WEEK. | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/this-week` | 2 | `button` | Rillaboom | `/this-week#pokemon=rillaboom` | back-ok | 0 | **PASS** |
| `/this-week` | 3 | `button` | Politoed 2.2% → 5.4% ▲3.2 | `/this-week#pokemon=politoed` | back-ok | 0 | **PASS** |
| `/events` | 1 | `button` | all 114 | In-page action | in-page | 0 | **PASS** |
| `/events` | 2 | `button` | official 10 | In-page action | in-page | 0 | **PASS** |
| `/events` | 3 | `button` | 100+ players 20 | In-page action | in-page | 0 | **PASS** |
| `/archetypes` | 1 | `button` | OPEN YOUR PLAYBOOK. | `/archetypes#archetypes` | back-ok | 0 | **PASS** |
| `/archetypes` | 2 | `button` | No. 1 YOUR STYLE Tailwind 48% of top teams 43 of | `/archetypes#archetypes` | back-ok | 0 | **PASS** |
| `/archetypes` | 3 | `button` | No. 2 YOUR STYLE Sun 37% of top teams 33 of 90 O | `/archetypes#archetypes` | back-ok | 0 | **PASS** |
| `/natures` | 1 | `button` | Adamant 26.6% | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/natures` | 2 | `button` | Modest 22.3% | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/natures` | 3 | `button` | Timid 14.7% | Sheet / dialog | sheet-ok | 0 | **PASS** |
| `/track-record` | 1 | `a` | SEE HOW WE RATE. | `/track-record#method=rating` | back-ok | 0 | **PASS** |
| `/track-record` | 2 | `button` | Sneasler 359 top 8s won 36 97 rated | `/track-record#pokemon=sneasler` | back-ok | 0 | **PASS** |
| `/track-record` | 3 | `button` | Rillaboom 329 top 8s won 43 97 rated | `/track-record#pokemon=rillaboom` | back-ok | 0 | **PASS** |
| `/how-it-works` | 1 | `a` | How right have they been? › | `/how-it-works#track` | back-ok | 0 | **PASS** |
| `/how-it-works` | 2 | `a` | CHECK THE RECEIPTS. Track Record How right have  | `/how-it-works#track` | back-ok | 0 | **PASS** |
| `/gifts` | 1 | `a` | ‹ Home | `/gifts#home` | back-ok | 0 | **PASS** |
| `/gifts` | 2 | `button` | COPY CODE. | In-page action | in-page | 0 | **PASS** |
| `/gifts` | 3 | `button` | all · 8 | In-page action | in-page | 0 | **PASS** |
| `/about` | 1 | `button` | Show email | In-page action | in-page | 0 | **PASS** |
| `/about` | 2 | `button` | Show Email | In-page action | in-page (reveals hello@nastyplot.org; also verified in privacy-public-test) | 0 | **PASS** |
| `/privacy` | 1 | `button` | Show email | In-page action | in-page | 0 | **PASS** |
| `/privacy` | 2 | `button` | Show Email | In-page action | in-page (reveals hello@nastyplot.org; also verified in privacy-public-test) | 0 | **PASS** |
| `/pokemon` | 1 | `a` | Abomasnow | `/pokemon/abomasnow` | back-ok | 0 | **PASS** |
| `/pokemon` | 2 | `a` | Mega | `/pokemon/abomasnow-mega` | back-ok | 0 | **PASS** |
| `/pokemon` | 3 | `a` | Absol | `/pokemon/absol` | back-ok | 0 | **PASS** |

## Pokémon routes (346 `/pokemon/*` routes, checked in Chromium)

- **Routes tested:** `346` (every `/pokemon/*` entry in `sitemap.xml`, from `/pokemon/venusaur` through `/pokemon/meowstic-f`).
- **Clicks tested:** `1038` (`0` URL navigations, `0/0` Back returns verified; remaining clicks open item/ability/move info sheets or in-page tabs with content).
- **Errors / failures:** `0` console errors, `0` page errors, `0` empty targets, `0` Back failures.

### Sample `/pokemon/*` rows (first 5)

| Route | # | Element | Label | Opens / action | Back / close | Status |
|---|---:|---|---|---|---|---|
| `/pokemon/venusaur` | 1 | `button` | Focus Sash | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/venusaur` | 2 | `button` | Life Orb | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/venusaur` | 3 | `button` | Chlorophyll | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/venusaur-mega` | 1 | `button` | Venusaurite | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/venusaur-mega` | 2 | `button` | Venusaurite | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/venusaur-mega` | 3 | `button` | Thick Fat | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard` | 1 | `button` | Charcoal | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard` | 2 | `button` | Choice Scarf | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard` | 3 | `button` | Blaze | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-x` | 1 | `button` | Charizardite X | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-x` | 2 | `button` | Charizardite X | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-x` | 3 | `button` | Tough Claws | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-y` | 1 | `button` | Charizardite Y | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-y` | 2 | `button` | Charizardite Y | Sheet / dialog | sheet-ok | **PASS** |
| `/pokemon/charizard-mega-y` | 3 | `button` | Drought | Sheet / dialog | sheet-ok | **PASS** |

## What was checked vs not checked

- **Checked:** Every route in `site/sitemap.xml` (`369` routes) on `origin/alt/hh-launch6` (`e24da78b`) at `1440x900` day theme: first 3 visible interactive buttons/links in `main` (excluding nav/footer/external links), console/page errors, non-empty destination/sheet content, and `page.goBack()` return on every route-changing click.
- **Not checked:** External `https://` source links (excluded to avoid off-host requests in offline local test), code changes (report-only job).
