# Maggi M44: Phone Load Speed, Measured (Fast 3G + 4× CPU)

- **Time (Eastern):** Sat Nov 28 11:47:21 PM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-followup` `9ea32c93` with `origin/main` `out/` (`c4195282`), served locally with gzip compression (`127.0.0.1`).
- **Profile:** Playwright Chromium `390×844` (`isMobile: true`, `hasTouch: true`), cache disabled, Fast 3G (`1.6 Mbps` down = `200 KB/s`, `750 kbps` up = `93.75 KB/s`, `150 ms` RTT), `4×` CPU slowdown (`Emulation.setCPUThrottlingRate(4)` applied on `domcontentloaded`, matching `experiments/page-speed-check.mjs`), CDP `Performance.getMetrics` for JS `ScriptDuration` / `TaskDuration`.
- **Code changes:** None (report-only).

---

## 1. Measured Results Table

Checked via `scratch/m44-speed.mjs` (`exit 0`).

| Page | First Headline (`h1`) | FCP | LCP (element) | CLS | Total Transfer (gzip) | Requests | JS Parse/Exec (`ScriptDuration`) | Total Main-Thread (`TaskDuration`) | Top 2 Assets (gzip) |
|---|---:|---:|---|---:|---:|---:|---:|---:|---|
| **Home (`/`)** | `422 ms` | `444 ms` | `444 ms` (`p.k-lead.f3-lead`) | `0.0084` | `905.6 KB` | `18` | `90 ms` | `529 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |
| **My Team (`/team`)** | `419 ms` | `428 ms` | `603 ms` (`div.tm-name.k-h1`) | `0.0157` | `1,122.8 KB` | `27` | `57 ms` | `1,241 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |
| **Meta (`/meta`)** | `424 ms` | `452 ms` | `1,579 ms` (`img`) | `0.0359` | `998.9 KB` | `20` | `52 ms` | `688 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |
| **Battle (`/battle`)** | `353 ms` | `374 ms` | `444 ms` (`span`) | `0.0011` | `811.5 KB` | `12` | `79 ms` | `349 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |
| **Pokémon (`/pokemon/garchomp`)** | `415 ms` | `440 ms` | `1,116 ms` (`img.k-art`) | `0.0225` | `878.5 KB` | `16` | `50 ms` | `562 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |
| **Search open (on `/`)** | `407 ms` | `426 ms` | `426 ms` (`p.k-lead.f3-lead`) | `0.0084` | `1,309.1 KB` | `43` | `2,547 ms` | `4,690 ms` | `v2.js` (`433.1 KB`), `v2.css` (`147.3 KB`) |

Notes:
- All 5 landing routes paint their first headline (`h1`) in **`353–424 ms`** from the pre-rendered static first screen, achieve **LCP `444–1,579 ms`** (all well under the `2,500 ms` budget), and keep **CLS `0.0011–0.0359`** (all well under `0.10`).
- On `Search open (on /)`, opening Search right after load triggers full client hydration + deferred `/data/*.json` downloads (`+403.5 KB`, `+25` requests) and **`2,547 ms`** of `ScriptDuration` (`4,690 ms` total `TaskDuration`) under 4× CPU.

---

## 2. Top 3 Biggest Wins (No Changes Made)

1. **Shrink core `/v2.js` (`433.1 KB` gzip — `39%–53%` of every cold page's bytes):**
   - `v2.js` is by far the single largest download on every route (`433.1 KB` gzip, ~`2.2 s` of Fast 3G transfer on its own, plus parse/eval cost on hydration).
   - Once Sky's job S1 lands a safe version of route-only `src/app/*.js` splitting (keeping `RES`, `swOutNow`, `cleanTrack`/`trSetCut`, and other core-called helpers in `v2.js`), moving truly route-only logic and bulky lookup tables out of core `v2.js` is the highest-leverage reduction across every cold landing page.
2. **Split route-specific CSS out of `/v2.css` (`147.3 KB` gzip — `13%–18%` of every cold page's bytes):**
   - Every cold visit downloads all 28 CSS layers (`833 KB` raw / `147.3 KB` gzip) even though most layers belong to a single route (Battle arena, Calc, Practice, Box, Natures, Dispatch, etc.).
   - Shipping shared shell/kit/tokens CSS in `v2.css` and lazy-loading route-only CSS alongside `routes/*.js` would save an estimated ~60–90 KB gzip on every landing page without changing appearance.
3. **Defer Search index build / heavy hydration work off the Search-open critical path (`2,547 ms` `ScriptDuration` / `+25` reqs / `+403.5 KB` on Home+Search):**
   - Opening Search on Home currently coincides with full hydration and deferred `/data/*.json` fetches (`results.json` `53.6 KB` gz, `model.json`, `events.json`, etc.), causing a `2.55 s` JS execution spike under 4× CPU.
   - Deferring non-essential data parsing until after the Search dialog paints (or building Search's index incrementally on first keystroke) and trimming Home's non-critical `/data/*.json` fetches would make Search open feel instant on phones.

---

## 3. Commands Run

- `node .../scratch/m44-speed.mjs > /tmp/m44-out.json` — **exit 0** — measured all 6 phone profiles cleanly.
