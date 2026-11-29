# Kip Job 125 — Structured Data (JSON-LD / schema.org) Audit (`alt/gemini-job125`)

- **Date:** Sun Nov 29, 2026, ~1:54 AM EST (`2026-11-29T06:54Z`)
- **Base audited:** `origin/alt/hh-launch6` (`1dc87cbf`) — all **374** built HTML files in `app/dist/` (`node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static`)
- **Generators inspected:** `app/public-jsonld.mjs`, `app/build.mjs:253-255, 430`, `app/static-pages.mjs:92`

---

## 1. Inventory & Parse Validation (All 374 Built HTML Pages)

| Metric | Count | Status |
|---|---:|---|
| Total built `.html` pages | `374` | Checked |
| Pages with `<script type="application/ld+json">` | `373` | Checked |
| Pages without JSON-LD | `1` (`app/dist/404.html`) | Expected (404 page) |
| Total JSON-LD blocks parsed | `373` | **`0` JSON parse errors** |
| `WebSite` nodes | `372` | Home, 23 tool pages, `/pokemon/404.html`, and 346 `/pokemon/<slug>.html` (inside `@graph`) |
| `BreadcrumbList` nodes | `347` | `/pokemon.html` (2 levels) + 346 `/pokemon/<slug>.html` (3 levels) |
| `CollectionPage` nodes | `1` | `/pokemon.html` |

---

## 2. Validation Against Google's schema.org Rules

### `BreadcrumbList` (347 pages: `/pokemon` + 346 `/pokemon/<slug>`) — **VALID**
Sample (`/pokemon/garchomp`):
```json
{
  "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "NastyPlot", "item": "https://nastyplot.org/"},
    {"@type": "ListItem", "position": 2, "name": "Pokémon A to Z", "item": "https://nastyplot.org/pokemon"},
    {"@type": "ListItem", "position": 3, "name": "Garchomp", "item": "https://nastyplot.org/pokemon/garchomp"}
  ]
}
```
- Checked against Google's Breadcrumb requirements: `@context: "https://schema.org"`, 1-indexed integer `position`, non-empty `name`, absolute `https://nastyplot.org/...` `item` URLs, 2–3 levels. **All 347 pass.**

### `WebSite` (372 pages) — **VALID (Minimal)**
Sample (`index.html` / tool pages):
```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "NastyPlot",
  "url": "https://nastyplot.org/",
  "description": "Build a winning Pokémon Champions team: Strength Score, damage calc, speed tiers, usage stats and winning tournament teams, updated every day."
}
```
- Valid schema.org `WebSite` (satisfies Google's Site Names structured data guidance: `name` + `url` on homepage).

### `CollectionPage` (1 page: `/pokemon`) — **VALID**
- Includes `@id`, `url`, `name`, `description`, `isPartOf: {"@type": "WebSite", "name": "NastyPlot", "url": "https://nastyplot.org/"}`.

---

## 3. Concrete Gaps for Home, Pokémon Pages, and Tool Pages (Post-Launch)

| Priority | Scope | Gap | Recommendation (Post-Launch) |
|---|---|---|---|
| **1 (Highest)** | **346 Pokémon pages** (`/pokemon/<slug>`) | Only emit `WebSite` + `BreadcrumbList` (`app/public-jsonld.mjs`, `app/build.mjs:430`). Missing a page-level `WebPage` node with `dateModified` and `primaryImageOfPage`. | Add a `WebPage` node to each Pokémon page's `@graph` with `@id`, `url`, `name`, `description` (matching the page's unique description from Job 124), `dateModified` (ISO date from `out/limitless.json`), `primaryImageOfPage` (`https://nastyplot.org/art/<id>.webp`), and `isPartOf: {"@id": "https://nastyplot.org/#website"}`. |
| **2** | **Home** (`/`) | No `Organization` node with `logo` (`https://nastyplot.org/og-image.png`), and no `alternateName` (`"NastyPlot.org"`). | Add `Organization` (or `publisher` with `logo`) + stable `@id: "https://nastyplot.org/#website"` on Home so Google consistently picks up the site name and logo. |
| **3** | **Home `SearchAction`** | No `potentialAction` (`SearchAction`) on `WebSite`. | **Do NOT add `SearchAction` yet** unless the site first supports a real query URL like `/?q={search_term_string}` or `/meta?q={search_term_string}` (Google flags `SearchAction` targets that don't actually filter/search on load). Also note Google retired the Sitelinks Search Box in Nov 2024, so this is low priority. |
| **4** | **23 Tool pages** (`/team`, `/calc`, `/meta`, `/events`, `/gifts`, etc.) | Every tool page repeats the exact homepage `WebSite` JSON-LD with no page-specific `WebPage` / `WebApplication` or `BreadcrumbList`. | Reference `WebSite` by `@id` (`isPartOf`) and give each tool page its own `WebPage` (`name`, `description`, `url`, `dateModified`) + 2-step `BreadcrumbList` (`NastyPlot › <Tool>`). |
| **5 (Low)** | **Duplicate `WebSite` on inner pages** | `WebSite` is repeated inline on all `372` pages (and `app/dist/pokemon/404.html` carries `WebSite` even though it is a 404). | Keep full `WebSite` on Home only; inner pages reference `{"@id": "https://nastyplot.org/#website"}` via `isPartOf`, and drop JSON-LD on `pokemon/404.html` (matching root `404.html`). |

## Commands Run
1. `timeout 300 node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` → `exit=0`
2. Node JSON-LD parser & type audit across all `374` `.html` files in `app/dist/` → `exit=0` (`373` blocks, `0` parse errors: `372` `WebSite`, `347` `BreadcrumbList`, `1` `CollectionPage`).
