# Maggi M88: Google Page-Speed Signals (Core Web Vitals) on Batch 7 (`origin/alt/hh-batch7`, `f5aafcd5`)

- **Time (Eastern):** Sun Nov 29 07:08:47 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public build of `origin/alt/hh-batch7` (`f5aafcd58`) with `origin/main` (`e0d3f5a5`) `out/` (`node public-site.mjs site`, `1,482` files), served locally over HTTP with **gzip/brotli OFF (all byte totals are uncompressed)**.
- **Profile:** Playwright Chromium `390×844` (`isMobile: true`, `hasTouch: true`), cold cache (`Network.setCacheDisabled: true`, fresh context per run), 4G mid-phone throttling (`Network.emulateNetworkConditions`: `9 Mbps` down = `1,179,648 B/s`, `1.5 Mbps` up, `150 ms` RTT; `Emulation.setCPUThrottlingRate: 4` applied on `domcontentloaded`, matching `experiments/page-speed-check.mjs`).
- **Google "Good" thresholds:** `LCP <= 2,500 ms`, `CLS <= 0.1`.
- **Code changes:** None (report-only).

---

## Summary Verdict

**ALL `6 / 6` pages PASS Google's "Good" Core Web Vitals thresholds (`0` flags over `2.5 s` LCP or `0.1` CLS):**
- **Median LCP:** `408 ms` to `773 ms` across all 6 pages (well under `2,500 ms`, thanks to the pre-rendered static first screen).
- **Median CLS:** `0` across all 6 pages (well under `0.1`).
- **Time to hydrated main content visible (`#main h1` + no `.np-load`):** `807 ms` on static `/pokemon` and `2,770–3,113 ms` on the 5 hydrated app routes (downloading `2.68–4.59 MB` **uncompressed** locally; live Cloudflare Pages serves gzip/brotli, cutting text/JSON transfer by ~65–75%).

---

## Median Results (3 Cold Runs per Page)

| Page | Median LCP | Median CLS | Main Content Visible | Total Bytes *(uncompressed)* | Reqs | LCP Element | Google "Good" Check |
|---|---:|---:|---:|---:|---:|---|---|
| `/` | **408 ms** | **0** | 2865 ms | 2,702 KB *(uncompressed)* | 25 | `p.k-lead.f3-lead ("NastyPlot rings it up out of 100 against 18,0")` | PASS (Good) |
| `/pokemon/garchomp` | **551 ms** | **0** | 2788 ms | 2,677 KB *(uncompressed)* | 19 | `img.k-art ("Garchomp")` (`/art/445.webp`) | PASS (Good) |
| `/pokemon` | **773 ms** | **0** | 807 ms | 211.3 KB *(uncompressed)* | 6 | `h1.k-h1.u ("Every Pokémon. One page each.")` | PASS (Good) |
| `/this-week` | **686 ms** | **0** | 3032 ms | 4,594.9 KB *(uncompressed)* | 41 | `img.k-art ("/art-s/812.webp")` (`/art-s/812.webp`) | PASS (Good) |
| `/meta` | **655 ms** | **0** | 2770 ms | 2,697.6 KB *(uncompressed)* | 21 | `img ("/art/812.webp")` (`/art-s/812.webp`) | PASS (Good) |
| `/team` | **534 ms** | **0** | 3113 ms | 3,664.9 KB *(uncompressed)* | 32 | `div.tm-name.k-h1.u ("Sun Tailwind (sample)")` | PASS (Good) |

---

## Per-Run Breakdown (18 Cold Runs)

| Page | Run | LCP | CLS | Main Visible | Total Bytes *(uncompressed)* | Reqs |
|---|---:|---:|---:|---:|---:|---:|
| `/` | #1 | 416 ms | 0 | 2865 ms | 2702.0 KB | 25 |
| `/` | #2 | 403 ms | 0 | 2815 ms | 2702.0 KB | 25 |
| `/` | #3 | 408 ms | 0 | 2880 ms | 2702.0 KB | 25 |
| `/pokemon/garchomp` | #1 | 551 ms | 0 | 2800 ms | 2677.0 KB | 19 |
| `/pokemon/garchomp` | #2 | 553 ms | 0 | 2785 ms | 2677.0 KB | 19 |
| `/pokemon/garchomp` | #3 | 547 ms | 0 | 2788 ms | 2677.0 KB | 19 |
| `/pokemon` | #1 | 773 ms | 0 | 788 ms | 211.3 KB | 6 |
| `/pokemon` | #2 | 799 ms | 0 | 807 ms | 211.3 KB | 6 |
| `/pokemon` | #3 | 724 ms | 0 | 816 ms | 211.3 KB | 6 |
| `/this-week` | #1 | 681 ms | 0 | 3024 ms | 4594.9 KB | 41 |
| `/this-week` | #2 | 691 ms | 0 | 3036 ms | 4594.9 KB | 41 |
| `/this-week` | #3 | 686 ms | 0 | 3032 ms | 3754.4 KB | 40 |
| `/meta` | #1 | 672 ms | 0 | 2768 ms | 2697.6 KB | 21 |
| `/meta` | #2 | 655 ms | 0 | 2803 ms | 2697.6 KB | 21 |
| `/meta` | #3 | 652 ms | 0 | 2770 ms | 2697.6 KB | 21 |
| `/team` | #1 | 537 ms | 0 | 3113 ms | 3664.9 KB | 32 |
| `/team` | #2 | 531 ms | 0 | 3095 ms | 3664.9 KB | 32 |
| `/team` | #3 | 534 ms | 0 | 3289 ms | 4451.1 KB | 32 |

---

## Commands Run

- `git worktree add --detach /tmp/m88-batch7 origin/alt/hh-batch7` (`f5aafcd58`) + `git archive origin/main out | tar -x` + `(cd /tmp/m88-batch7 && node public-site.mjs site)` — **exit 0** — `public-site: 1482 files in site`
- `node .../scratch/m88-cwv.mjs` — **exit 0** — `6` pages × `3` cold runs (`18` runs total), `0` LCP > 2.5 s, `0` CLS > 0.1
