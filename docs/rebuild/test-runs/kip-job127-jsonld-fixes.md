# Kip Job 127 — Structured Data (JSON-LD) Fixes (`alt/gemini-job127`)

- **Date:** Sun Nov 29, 2026, ~2:05 AM EST (`2026-11-29T07:05Z`)
- **Base:** `origin/alt/hh-launch6` (`e4d0d5c7`)
- **Changes (added to existing `<script type="application/ld+json" id="np-jsonld">` block; `0` new inline scripts, `0` CSP changes needed):**
  - `app/public-jsonld.mjs`:
    - Added `organizationJsonLd()` (`@type: "Organization"`, `@id: "https://nastyplot.org/#organization"`, `name: "NastyPlot"`, `url: "https://nastyplot.org/"`, `logo` `ImageObject` `https://nastyplot.org/og-image.png`, `720×720`) and `homePageGraphJsonLd(homeRow)` combining `WebSite` (`@id: "https://nastyplot.org/#website"`, `publisher` ref) + `Organization`.
    - Extended `pokemonPageGraphJsonLd(name, displayName, homeRow, opts)` to add a `WebPage` node (`@id`, `url`, `name`, `description`, `isPartOf`, `dateModified`, `primaryImageOfPage` `ImageObject` pointing to `https://nastyplot.org/art/<id>.webp`) alongside `WebSite` and `BreadcrumbList`.
  - `app/build.mjs:253-257, 425-437`: wired `homePageGraphJsonLd` for the static `np-jsonld` block (keeping `websiteJsonLd` for `ldRuntime` so client-side navigation never nests `@graph`), and passed `dataDate` (from `out/limitless.json` `updated` or `out/reg.json` `checked`) + absolute `imageUrl` into `pokemonLd(...)`.
  - `experiments/jsonld-test.mjs`: fail-first pure-Node test validating all `374` built HTML pages' JSON-LD blocks, absolute `https://nastyplot.org/` URLs, zero personal data, Home `Organization`, and all `346` Pokémon pages' `WebPage` (`dateModified`, `primaryImageOfPage`) + `BreadcrumbList`.

## Commands Run (Fail-First → Pass)

1. **Before changes:** `timeout 300 env NO_BUILD=1 node experiments/jsonld-test.mjs` → `exit=1`, last line: `jsonld-test: 4 FAILED`
2. **After changes:** `timeout 300 node experiments/jsonld-test.mjs` → `exit=0`, last line: `jsonld-test: ALL PASSED`
3. `timeout 300 node experiments/security-csp-test.mjs --self-test` → `exit=0`, last line: `security-csp-test --self-test: PASS (positive + 2 negative assertions verified)`
4. `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, last line: `syntax-check: all 469 scripts parse`
5. `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
6. `node app/test/seo-check.mjs` → **needs a browser check: HH/Maggi** (imports Playwright, which stalls on this machine per standing rule).
