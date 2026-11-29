# Kip Job 98 — Launch Files Check on a Fresh Build (`alt/gemini-job98`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/alt/hh-followup` (`9ea32c93`)
- **Branch:** `alt/gemini-job98` (report-only; 0 misses found, no code fix needed)
- **Build command (node-only, zero browser):** `node app/build.mjs --v2 --split --split-routes --one-art-size --art=/art/ --public --no-static`

## Summary Table

| Check | Result | Counts | Misses |
|---|---|---|---:|
| 1. `app/dist/robots.txt` | **PASS** | `User-agent: *`, `Allow: /`, `Sitemap: https://nastyplot.org/sitemap.xml` | `0` |
| 2. `app/dist/sitemap.xml` → built pages | **PASS** | `369` `<loc>` URLs checked (`index.html`, 22 tool pages, 346 Pokémon pages) | `0` |
| 3. `app/dist/_headers` security headers + CSP hashes | **PASS** | `/*` wildcard security block present; `5` CSP inline `<script>` sha256 hashes verified against all `374` `.html` files | `0` |
| 4. Local `href`/`src` links in every `.html` | **PASS** | `3,745` local refs checked across `374` `.html` files (`3,398` `dist/` assets/pages + `347` `/art/*.webp` refs verified in `app/src/v2/art/`) | `0` |

## Commands Run

| Command | Exit | Exact Result |
|---|---:|---|
| `rm -rf app/dist && timeout 300 node app/build.mjs --v2 --split --split-routes --one-art-size --art=/art/ --public --no-static` | `0` | `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |
| Node audit script over `app/dist/` (`robots.txt`, `sitemap.xml`, `_headers`, all `374` `.html` files) | `0` | `URLs in sitemap.xml: 369, missing built pages: 0` / `HTML files checked: 374 \| Missing script hashes: 0` / `Checked 3745 local refs (347 /art/ refs) across 374 HTML files: Missing in dist/: 0, Missing in app/src/v2/art/: 0` |

*(Note: `--no-static` skips Playwright prerendering per HH's node-only rule; Maggi/GitHub run the full prerendered `public-site.mjs` build + `seo-check.mjs` + `security-csp-test.mjs`.)*
