# Maggi M50: Page Titles & Link Previews Audit (`alt/hh-batch5` `037ff66a`)

- **Time (Eastern):** Sun Nov 29 12:13:00 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-batch5` `037ff66a` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Verdict:** **ALL 369 / 369 SITEMAP PAGES PASS (`0` misses).**
- **Code changes:** None.

---

## Summary Counts (Checked via `scratch/m50-meta.mjs`)

| Check | Pass / Total | Misses |
|---|---:|---:|
| Sitemap URLs checked | `369 / 369` | `0` |
| Unique `<title>` | `369 / 369` | `0` duplicates, `0` missing |
| `<meta name="description">` present & non-empty | `369 / 369` | `0` |
| `<link rel="canonical">` exact match to sitemap URL | `369 / 369` | `0` |
| `<meta property="og:title">` present & non-empty | `369 / 369` | `0` |
| `<meta property="og:description">` present & non-empty | `369 / 369` | `0` |
| `<meta property="og:image">` present & returns HTTP `200` | `369 / 369` (`/og-image.png` → `200`) | `0` |

---

## Commands Run

- `node .../scratch/m50-meta.mjs` — **exit 0** — `369` sitemap URLs, `369` unique titles, `0` misses across all checks.
