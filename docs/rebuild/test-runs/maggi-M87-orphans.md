# Maggi M87: SEO Inbound Plain-HTML Link & Orphan Audit (`origin/alt/hh-batch7`, `f5aafcd5`)

- **Time (Eastern):** Sun Nov 29 06:42:16 AM EST 2026 (`TZ=America/New_York date`)
- **Build audited:** Public build of `origin/alt/hh-batch7` (`f5aafcd58`) with `origin/main` (`e0d3f5a5`) `out/` (`node public-site.mjs site`, `1,482` files, `369` URLs in `sitemap.xml`).
- **Method:**
  1. **Static served HTML (before JS):** Stripped `<script>` and `<style>` blocks from all `369` served HTML files so inline JS strings are never miscounted, then counted unique OTHER sitemap pages linking to each target with a plain `<a href>` (self-links excluded).
  2. **Post-JS rendered DOM:** Opened all `369` sitemap pages in headless Chromium via Playwright, waited for client hydration (`!document.querySelector('[data-v2pre]')`), and counted unique OTHER sitemap pages linking to each target with `<a href="/...">`.
- **Code changes:** None (report-only).

---

## Summary Verdict

| Metric | Count (of `369` sitemap pages) | Details |
|---|---:|---|
| **Orphans (`0` inbound plain HTML `<a href>`)** | **`0`** | Every single page in `sitemap.xml` (`369 / 369`) has at least **`1`** plain HTML `<a href>` from another public page. |
| **Pages reachable ONLY through JavaScript** | **`0`** | No page has `0` static inbound links and `> 0` post-JS links. |
| **Total orphans (`0` static AND `0` post-JS)** | **`0`** | All `369` pages are reachable in both static HTML and post-JS DOM. |
| **Pages with only `1` static inbound link** | **`281`** | `3` core pages (`/about`, `/how-it-works`, `/privacy`) + `278` of `346` Pokémon pages (`80.3%`, linked only from `/pokemon`). |

---

## Fewest Inbound Plain-HTML Links

### 5 Core Pages With the Fewest Static Inbound Links
1. **`/about`** — **`1`** static inbound link (from `/pokemon`); **`368`** post-JS (JS footer adds `<a href="/about">` on every page).
2. **`/how-it-works`** — **`1`** static inbound link (from `/pokemon`); **`368`** post-JS (JS footer).
3. **`/privacy`** — **`1`** static inbound link (from `/pokemon`); **`368`** post-JS (JS footer).
4. **`/track-record`** — **`2`** static inbound links (from `/how-it-works`, `/meta`); **`3`** post-JS.
5. **`/archetypes`, `/events`, `/natures`, `/sets`, `/this-week`** — tied at **`3`** static inbound links each (`3–4` post-JS).

### Overall Fewest (Including Pokémon Pages)
**`281` pages tie for the minimum of `1` static inbound link** (`3` core pages above + `278` Pokémon pages linked only from `/pokemon`). First 5 alphabetically among the `278` single-link Pokémon pages (all `1` static / `1` post-JS, linked only from `/pokemon`):
- `/pokemon/venusaur` (`1` static, `2` post-JS; source: `/pokemon`)
- `/pokemon/venusaur-mega` (`1` static, `2` post-JS; source: `/pokemon`)
- `/pokemon/charizard` (`1` static, `1` post-JS; source: `/pokemon`)
- `/pokemon/charizard-mega-x` (`1` static, `1` post-JS; source: `/pokemon`)
- `/pokemon/blastoise` (`1` static, `1` post-JS; source: `/pokemon`)

---

## All `23` Core Sitemap Pages — Inbound Link Counts

| Route | Static Plain `<a href>` Inbound | Post-JS `<a href>` Inbound | Static Inbound Sources |
|---|---:|---:|---|
| `/about` | **1** | 368 | `/pokemon` |
| `/how-it-works` | **1** | 368 | `/pokemon` |
| `/privacy` | **1** | 368 | `/pokemon` |
| `/track-record` | **2** | 3 | `/how-it-works`, `/meta` |
| `/archetypes` | **3** | 4 | `/events`, `/this-week`, `/winning-teams` |
| `/events` | **3** | 4 | `/archetypes`, `/this-week`, `/winning-teams` |
| `/natures` | **3** | 3 | `/meta`, `/sets`, `/usage` |
| `/sets` | **3** | 4 | `/meta`, `/natures`, `/usage` |
| `/this-week` | **3** | 4 | `/archetypes`, `/events`, `/winning-teams` |
| `/practice` | **5** | 6 | `/battle`, `/calc`, `/speed`, `/test-run`, `/types` |
| `/types` | **5** | 6 | `/battle`, `/calc`, `/practice`, `/speed`, `/test-run` |
| `/calc` | **21** | 6 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/gifts` | **21** | 1 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/speed` | **21** | 6 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/test-run` | **21** | 6 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/usage` | **21** | 4 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/winning-teams` | **21** | 8 | `/`, `/about`, `/archetypes`, `/battle` *(+17 more)* |
| `/pokemon` | **346** | 346 | `/pokemon/abomasnow`, `/pokemon/abomasnow-mega`, `/pokemon/absol`, `/pokemon/absol-mega` *(+342 more)* |
| `/` | **368** | 368 | `/about`, `/archetypes`, `/battle`, `/build` *(+364 more)* |
| `/battle` | **368** | 368 | `/`, `/about`, `/archetypes`, `/build` *(+364 more)* |
| `/build` | **368** | 368 | `/`, `/about`, `/archetypes`, `/battle` *(+364 more)* |
| `/meta` | **368** | 368 | `/`, `/about`, `/archetypes`, `/battle` *(+364 more)* |
| `/team` | **368** | 368 | `/`, `/about`, `/archetypes`, `/battle` *(+364 more)* |

- **Notable SEO observation on `/gifts`:** Has `21` static inbound links (via the prerendered `<nav aria-label="NastyPlot tools">` on static tool pages), but only `1` post-JS inbound `<a href>` (from Home `/`).
- **Notable SEO observation on `/about`, `/how-it-works`, `/privacy`:** Linked from all `368` other pages after JS renders `footer.np-foot`, but only `1` page in static served HTML because the prerendered shell omits the footer links.

---

## All `346` Pokémon Pages (`/pokemon/<slug>`) — Inbound Link Distribution

| Static Inbound Links | Pokémon Pages | Share of `346` | Notes |
|---:|---:|---:|---|
| **`0` (orphans)** | **`0`** | `0.0%` | Every Pokémon page is linked in plain HTML from `/pokemon`. |
| **`1`** | **`278`** | `80.3%` | Linked in static HTML only from `/pokemon` (Pokémon A to Z). |
| **`2`** | **`57`** | `16.5%` | Linked from `/pokemon` + 1 other prerendered page (e.g. Home/Meta top list). |
| **`3`** | **`8`** | `2.3%` | Linked from `/pokemon` + 2 other prerendered pages. |
| **`4`** | **`3`** | `0.9%` | Max static inbound links: `/pokemon/charizard-mega-y`, `/pokemon/floette-mega`, `/pokemon/raichu-mega-y`. |

- **Post-JS range across all `346` Pokémon pages:** min **`1`**, max **`3`** (because `/pokemon` links all `346`, while Meta/Usage/Team cards use `<button data-v2mon>` rather than `<a href>` except on `a.gs-mon` / `a.pk-pc` / `a.pk-hr`).

---

## Commands Run

- `git worktree add --detach /tmp/m87-batch7 origin/alt/hh-batch7` (`f5aafcd58`) + `git archive origin/main out | tar -x` + `(cd /tmp/m87-batch7 && node public-site.mjs site)` — **exit 0** — `public-site: 1482 files in site`
- `node .../scratch/m87-orphans.mjs` — **exit 0** — `369` sitemap pages checked statically and in Playwright (`0` static orphans, `0` JS-only pages, `0` total orphans)
