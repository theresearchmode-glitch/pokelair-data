# Maggi M54: Independent Re-Check of Kip 83 + Sky S1 Fix (`alt/sky-weight-fix` `30700515`)

- **Time (Eastern):** Sun Nov 29 12:33:58 AM EST 2026 (`TZ=America/New_York date`)
- **Compared:** `origin/alt/sky-weight-fix` (`30700515`, based on Kip 83 `e43a23fb` / `ca97d056`) vs `origin/alt/hh-batch5` (`e9417e9c`), both built via `node public-site.mjs site` with the same `origin/main` `out/` (`c4195282`).
- **Verdict:** **ALL M39 BLOCKING BUGS FIXED — READY FOR HH'S POST-LAUNCH MERGE DECISION.** All 4 M39 regressions, Share, `public-site-test`, `security-csp-test`, `split-routes-cross-test` (`36/36`), and all page-by-page checks pass with `0` console/page errors.
- **Code changes:** None (report-only).

---

## 1. Re-Run of M39 Blocking Bug Checks + Share

| Check | Kip 83 (`e43a23fb`) Before | Sky S1 (`30700515`) After | Result |
|---|---|---|---|
| **Bug 1: Home hero `Strength Score` (static HTML + hydrated DOM)** | **FAIL** (missing `85/100`) | Static `index.html` has `Strength Score` + `.f3-big`; hydrated `f3Big: "85/100"`, `f3Band: "Strength ScoreTournament ready"`, `hasSwOutNow: true` | **PASS** |
| **Bug 2: `/` → `/team` `RES` preserved** | **FAIL** (`18009` → `null`) | Home `resTeams: 18009` → after `/team`: `resTeams: 18009`, `score: "94"` | **PASS** |
| **Bug 3: `/` → `#track` `TR_CUT` & `TR_BANDS`** | **FAIL** (`[80,60,40]` / `70–89`) | `trCut: [80, 70, 60]`, `trBands: ["90+", "80–89", "70–79", "Under 70"]`, `has90Plus: true` | **PASS** |
| **Bug 4: `window.__NP_RDEPS` `info-text` does not pull `team`** | **FAIL** (`"info-text":["team"]`) | `skyInfoTextPullsTeam: false` (`info-text` omitted from `__NP_RDEPS`) | **PASS** |
| **Share on `/team` (open Share sheet & draw image)** | — | `sheetOpen: true`, `hasImgOrCanvas: true`, `0` errors | **PASS** |

### Bundle Size Savings (`node public-site.mjs site`)

| File | `origin/alt/hh-batch5` (`e9417e9c`) | `origin/alt/sky-weight-fix` (`30700515`) | Delta |
|---|---:|---:|---:|
| `v2.js` | `1,274.5 KB raw / 433.0 KB gz / 341.4 KB br` | `1,234.0 KB raw / 417.5 KB gz / 329.7 KB br` | **`-40.5 KB raw / -15.5 KB gz / -11.7 KB br`** |
| `routes/team.js` | `78.8 KB raw / 26.5 KB gz / 23.7 KB br` | `112.8 KB raw / 40.0 KB gz / 34.9 KB br` | `+34.0 KB raw / +13.5 KB gz` (lazy) |

---

## 2. Page-by-Page Comparison vs `origin/alt/hh-batch5` (`390` & `1440`)

| Route | Viewport | `h1` Match | Numbers Match | Console / Page Errors | Result |
|---|---:|---|---|---:|---|
| `/` (Home) | `390` | Yes | **Exact** | `0` | **PASS** |
| `/pokemon/garchomp` | `390` | Yes | **Exact** | `0` | **PASS** |
| `/team` (My Team / Score My Team) | `390` | Yes | **Exact** | `0` | **PASS** |
| `/track-record` | `390` | Yes | **Exact** | `0` | **PASS** |
| `/meta` | `390` | Yes | **Exact** | `0` | **PASS** |
| `/` (Home) | `1440` | Yes | First 12 identical (`100`, `18,009`, ..., `91`); ruler label differs only because `sky-weight-fix` predates `hh-batch6` (`40/70/100` vs `60/80/100`) | `0` | **PASS** |
| `/pokemon/garchomp` | `1440` | Yes | **Exact** | `0` | **PASS** |
| `/team` (My Team / Score My Team) | `1440` | Yes | **Exact** | `0` | **PASS** |
| `/track-record` | `1440` | Yes | **Exact** | `0` | **PASS** |
| `/meta` | `1440` | Yes | **Exact** | `0` | **PASS** |

---

## 3. Commands Run on `origin/alt/sky-weight-fix` (`30700515`)

| Command | Exit | Exact Last Line |
|---|---:|---|
| `node public-site.mjs site` | `0` | `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` |
| `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` |
| `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (5 hashed inline scripts, static pages pokemon.html + 404.html, 0 CSP violations, 0 external requests, 0 cookies, XSS blocked)` |
| `node experiments/split-routes-cross-test.mjs` | `0` | `split-routes-cross-test: all passed` (`36/36`, including Sky's 5 new regression tests) |
| `node .../scratch/m54-sky-check.mjs` | `0` | All 4 M39 bug checks + Share + 10 page comparisons passed (`0` errors) |
