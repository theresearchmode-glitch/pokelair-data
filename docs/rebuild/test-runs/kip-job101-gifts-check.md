# Job 101 — Pokémon Champions Gift List Freshness Check (Nov 28, 2026)

- **Date:** Sat Nov 28, 11:51 PM EST (`2026-11-29T04:51Z`)
- **Compared:** `app/src/data/post.js` on `origin/alt/hh-followup` (`9ea32c93`, `POST.checked: '2026-11-18T02:21:50Z'`) + `origin/main:out/post-suggest.json` (`c4195282`) against current official Pokémon Champions news and reputable outlets.
- **Rules followed:** `app/src/data/post.js:21-37`, `docs/legal-sources.md:49-76`, `experiments/post-data-test.mjs:22-59`. No code redemption or login site was called or linked. Report only (HH edits `post.js`).

---

## Summary of Findings

| Category | Item | Action for HH in `app/src/data/post.js` |
|---|---|---|
| **ENDED (drop `code`)** | `g-laic-training-tickets` (`LA1CTRA1N1NG27`, Training Ticket ×2) | Ended `2026-11-22T23:59:00Z`. **Must remove `code`** and move under `// ---- past ----` when updating `POST.checked` (Rule 9d; `experiments/post-data-test.mjs:50` will fail otherwise). |
| **MISSING (upcoming Event Gift)** | **Professor Willow Outfit Set** + `Training Ticket ×10` (Pokémon GO collab, from `out/post-suggest.json` `n879`) | **Qualifies as `Event Gift`** (claimed from the in-game mailbox, same mechanism as `g-vivillon-icon`). **Not live yet:** `2026-12-08T01:00:00Z` to `2026-12-18T14:59:59Z`. Can be added to `POST.gifts` now: `V2.postNow()` (`app/src/v2/pages/post-data.js:10`) automatically hides it until `start`, activates it on Dec 8, and moves it to `past` on Dec 18 (`experiments/post-data-test.mjs:56-58` allows future `start < end`). |
| **STILL LIVE (no change)** | `g-coupons-10m1ntrnr` (`10M1NTRNR`, Quick Coupons ×100) | Still live through `2026-12-31T23:59:59Z`. No date conflict found. |
| **STILL LIVE (no change)** | `g-vivillon-icon` (Vivillon Trainer Icon + Training Ticket ×6 + 666 VP) | Still live through `2027-01-31T14:59:59Z`. |
| **WRONG DATES** | None found | All live and past gift dates checked match current sources. |
| **NEW SERIAL CODES** | None found since Nov 18 | No new Pokémon Champions serial code announced between Nov 18 and Nov 28, 2026. *(Note: `CELEBRATE30TH` Shiny Xerneas and Poké Ball Pattern Vivillon are for **Pokémon Legends: Z-A**, not Pokémon Champions.)* |

---

## Detailed Item-by-Item Check

### 1. Ended — `g-laic-training-tickets` (`app/src/data/post.js:55-62`)
- **In `post.js` now:** `code: 'LA1CTRA1N1NG27'`, `start: '2026-11-11T00:00:00Z'`, `end: '2026-11-22T23:59:00Z'`, listed under `// ---- live on Nov 18 (UTC) ----`.
- **Status today (Nov 28):** **ENDED** (expired Nov 22, 2026).
- **Why action is required:** Per `docs/legal-sources.md:71-72` (Rule 9d) and `experiments/post-data-test.mjs:50`, once `POST.checked` is bumped past `2026-11-22T23:59:00Z`, keeping `code` on an ended gift fails `post-data-test.mjs`.
- **Sources (`checked via browse`):**
  - Nintendo Life (updated Nov 28, 2026): https://www.nintendolife.com/guides/pokemon-champions-mystery-gift-codes-list (lists `LA1CTRA1N1NG27` expiry `22nd Nov 2026`, now in expired table).
  - GamesRadar+ (updated Nov 12, 2026): https://www.gamesradar.com/games/pokemon/pokemon-champions-mystery-gift-codes/ (lists `LA1CTRA1N1NG27` expiry `November 22, 2026`).

### 2. Missing (Upcoming) — Professor Willow Outfit Set (`origin/main:out/post-suggest.json` `n879`)
- **In `out/post-suggest.json`:** `n879` (`2026-11-25T21:00:00Z`, `Campaign`), *"Announcing a Campaign Linked to Pokémon GO! You Can Get Professor Willow’s Outfit Set!"*
- **Verified official details (`checked via browse` of official page `879`):**
  - **Official page:** https://champions-news.pokemon-home.com/en/page/879.html
  - **Reputable outlet confirmation:** Nintendo Life (Nov 27, 2026): https://www.nintendolife.com/news/2026/11/pokemon-champions-x-pokemon-go-collab-taking-place-next-month
  - **Delivery:** *"By transferring Pokémon you befriended in Pokémon GO to Pokémon HOME, then bringing them to Pokémon Champions as visitors during the campaign period, you can obtain the rewards listed below in your Pokémon Champions mailbox."* -> Qualifies as `how: 'Event Gift'` (same category and mailbox delivery as `g-vivillon-icon`).
  - **Exact Campaign Period:** Tuesday, December 8, 2026, at `01:00 UTC` to Friday, December 18, 2026, at `14:59 UTC`.
  - **Rewards:** Clothing: **Professor Willow Outfit Set** (obtained once by bringing any Pokémon befriended in Pokémon GO as a visitor) + **Training Ticket ×10** (1 ticket the first time you bring a Pokémon GO visitor first discovered in each of the 10 regions: Kanto, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar, Hisui, Paldea). Available on Switch and mobile.
  - **Proposed `POST.gifts` entry for HH:**
    ```js
    {id: 'g-willow-outfit', kind: 'item', item: 'Clothing', name: 'Professor Willow Outfit Set', amount: 1, how: 'Event Gift',
      start: '2026-12-08T01:00:00Z', end: '2026-12-18T14:59:59Z', extras: ['Training Ticket ×10'],
      src: ['https://champions-news.pokemon-home.com/en/page/879.html',
        'https://www.nintendolife.com/news/2026/11/pokemon-champions-x-pokemon-go-collab-taking-place-next-month'],
      note: 'Pokémon GO collaboration campaign. Transfer Pokémon befriended in Pokémon GO via Pokémon HOME and bring them as visitors; ' +
        '1 Training Ticket per region (Kanto through Paldea, up to 10).'},
    ```
  - *(Note on `end`: official page writes `14:59 UTC`; `:59Z` matches `g-vivillon-icon`'s `2027-01-31T14:59:59Z` convention.)*

### 3. Still Live — `g-coupons-10m1ntrnr` (`app/src/data/post.js:63-70`)
- **In `post.js` now:** `code: '10M1NTRNR'`, Quick Coupons ×100, `start: '2026-09-09T00:00:00Z'`, `end: '2026-12-31T23:59:59Z'`, `approx: ['start', 'end']`.
- **Status today (Nov 28):** **LIVE** (33 days remaining).
- **Sources (`checked via search + browse`):**
  - Existing 2-outlet sources in `post.js`: LevelUp, Critical Hits, Nintendo Everything *(note: Nintendo Everything URL was blocked by browse tool today, so not re-fetched directly; its inclusion in `post.js` from Nov 18 stands)*.
  - Additional confirmation today: Eurogamer (https://www.eurogamer.net/pokemon-champions-mystery-gift-codes) and GamesRadar+ (https://www.gamesradar.com/games/pokemon/pokemon-champions-mystery-gift-codes/) both still list `10M1NTRNR` as active.

### 4. Still Live — `g-vivillon-icon` (`app/src/data/post.js:71-74`)
- **In `post.js` now:** Vivillon Trainer Icon + `['Training Ticket ×6', '666 VP']`, `how: 'Event Gift'`, `start: '2026-10-29T06:00:00Z'`, `end: '2027-01-31T14:59:59Z'`.
- **Status today (Nov 28):** **LIVE** through Jan 31, 2027.
- **Source:** https://champions-news.pokemon-home.com/en/page/850.html *(not re-fetched directly today: browse tool returned access error for page 850; no cancellation or date-change notice appeared in `origin/main:out/post.json` news feed through Nov 28)*.

### 5. Recent Official News Check (`origin/main:out/post.json` since Nov 15)
- `2026-11-18` `n877` (Update): *Wednesday, December 2, 2026 Battle Balance Adjustments* — not a gift.
- `2026-11-25` `n878` (Regulations): *Regulation Set M-D* — not a gift.
- `2026-11-25` `n879` (Campaign): *Announcing a Campaign Linked to Pokémon GO! You Can Get Professor Willow’s Outfit Set!* — **Event Gift** (item #2 above).

---

## Sources & Verification Log

- `checked (local repo)`: `app/src/data/post.js:1-90` (`9ea32c93`), `docs/legal-sources.md:49-76`, `app/src/v2/pages/post-data.js:1-25`, `experiments/post-data-test.mjs:21-112`, `origin/main:out/post-suggest.json`, `origin/main:out/post.json`.
- `checked (google_search + browse)`:
  - Official: `https://champions-news.pokemon-home.com/en/page/879.html` (browsed in full)
  - Nintendo Life: `https://www.nintendolife.com/guides/pokemon-champions-mystery-gift-codes-list` (browsed in full; updated Nov 28, 2026) and `https://www.nintendolife.com/news/2026/11/pokemon-champions-x-pokemon-go-collab-taking-place-next-month` (search snippets)
  - Eurogamer: `https://www.eurogamer.net/pokemon-champions-mystery-gift-codes` (browsed in full)
  - GamesRadar+: `https://www.gamesradar.com/games/pokemon/pokemon-champions-mystery-gift-codes/` (browsed in full)
  - Insider Gaming: `https://insider-gaming.com/pokemon-champions-mystery-gift-codes/` (search snippets)
  - `not checked (browse blocked)`: `https://nintendoeverything.com/pokemon-champions-mystery-gift-codes-list/`, `https://champions-news.pokemon-home.com/en/page/850.html`.
- `not called`: `serial-web-front.app.pokemonchampions.jp`, `rewards.pokemon.com`, or any login/redemption site.
