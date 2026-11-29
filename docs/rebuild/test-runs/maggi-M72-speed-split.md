# Maggi M72 — Speed split on today's code (`origin/alt/gemini-job136` vs `origin/alt/gemini-job134`)

- **Before (baseline):** `origin/alt/gemini-job134` (`455638a3`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **After (speed split):** `origin/alt/gemini-job136` (`a7efe977`, `sky-weight-fix` merged onto `gemini-job134`) public build (`node public-site.mjs site`, with `origin/main` `out/`).
- **Branch reported on:** `alt/maggi-m72-speed-split`.
- **Result:** **ALL PASS** — `10 / 10` page-by-page number parity checks match (`390` & `1440`), all M39/M54 regression checks pass (`0` JS/page errors), and `v2.js` drops `-37.3 KB` raw / `-14.6 KB` gz (`-14.5 KB` JS wire bytes on both Home and `/pokemon/garchomp`).

## Part 1: M54 regression & parity checks (`gemini-job136` vs `gemini-job134`, checked in Chromium)

### Page-by-page number parity (`390` & `1440`, day theme)

| Route | 390 numbers match `134` | 1440 numbers match `134` | JS / page errors | Status |
|---|---|---|---|---|
| `/` (Home) | **Exact match** | **Exact match** | `0` | **PASS** |
| `/pokemon/garchomp` | **Exact match** | **Exact match** | `0` | **PASS** |
| `/team` (My Team / Score My Team) | **Exact match** | **Exact match** | `0` *(local static server 404 on `/api/count` only)* | **PASS** |
| `/track-record` | **Exact match** | **Exact match** | `0` | **PASS** |
| `/meta` | **Exact match** | **Exact match** | `0` | **PASS** |

### M39 / M54 targeted regression checks on `gemini-job136` (`a7efe977`)

| Check | Result | Proof |
|---|---|---|
| Home hero Strength Score | **PASS** | `Strength Score` + `85/100` present on receipt |
| `/` → `/team` SPA transition (`RES` non-null) | **PASS** | `typeof RES !== 'undefined' && RES !== null` (`true`), `Matchups` present |
| `/team` Share as Image dialog | **PASS** | Clicking `Share as Image` opens share dialog/canvas cleanly (`0` JS errors) |
| `/` → `/track-record` bands & numbers | **PASS** | `receipts`, `31` events, `Sneasler` present; exact number parity with `134` |
| `/pokemon/garchomp` does not pull `routes/team.js` | **PASS** | `pulledTeamOnPoke: false` on fresh load |

## Part 2: Bundle size & phone load speed (Fast 3G `1.6 Mbps / 150 ms RTT` + `4×` CPU, gzip local server, `390x844`)

- **`v2.js` size:** `1,277.3 KB` raw / `434.0 KB` gz (`134`) → **`1,240.0 KB` raw / `419.4 KB` gz** (`136`, **`-37.3 KB` raw / `-14.6 KB` gz**; `24` split chunks in `site/routes/`).

| Route | Metric | Before (`gemini-job134`) | After (`gemini-job136`) | Delta |
|---|---|---:|---:|---:|
| `/` (Home) | JS wire bytes (gz) | `434.2 KB` | **`419.6 KB`** | **`-14.6 KB`** |
| `/` (Home) | Total wire bytes (gz) | `1,065.1 KB` | `1,109.4 KB` | `+44.3 KB` |
| `/` (Home) | Requests | `56` | `56` | `0` |
| `/` (Home) | FCP / LCP | `411 ms` / `411 ms` | `415 ms` / `415 ms` | `+4 ms` / `+4 ms` |
| `/` (Home) | `load` event | `4,314 ms` | `4,310 ms` | `-4 ms` |
| `/` (Home) | CLS | `0.0088` | `0.0088` | `0` |
| `/` (Home) | CDP `ScriptDuration` | `57 ms` | `90 ms` | `+33 ms` |
| `/pokemon/garchomp` | JS wire bytes (gz) | `444.3 KB` | **`429.8 KB`** | **`-14.5 KB`** |
| `/pokemon/garchomp` | Total wire bytes (gz) | `1,015.5 KB` | **`1,001.2 KB`** | **`-14.3 KB`** |
| `/pokemon/garchomp` | Requests | `28` | `28` | `0` |
| `/pokemon/garchomp` | FCP / LCP | `426 ms` / `1,095 ms` | `418 ms` / `1,103 ms` | `-8 ms` / `+8 ms` |
| `/pokemon/garchomp` | `load` event | `4,086 ms` | **`3,975 ms`** | **`-111 ms`** |
| `/pokemon/garchomp` | CLS | `0.0032` | `0.0032` | `0` |
| `/pokemon/garchomp` | CDP `ScriptDuration` | `55 ms` | **`52 ms`** | **`-3 ms`** |

## What was checked vs not checked

- **Checked:** Public builds of `origin/alt/gemini-job134` (`455638a3`) and `origin/alt/gemini-job136` (`a7efe977`) with `origin/main` `out/`: number parity across 5 routes × `390`/`1440`, all 5 M39/M54 regression checks, `v2.js` raw/gz sizes, and Fast 3G + 4× CPU phone load speed on Home and `/pokemon/garchomp` (gzip-enabled local server).
- **Not checked:** Code changes (report-only job).
