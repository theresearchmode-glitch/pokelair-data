# Sky Job S1: Fix Route-Split Regressions in `alt/gemini-weight` (`alt/sky-weight-fix`)

What I'd need to know that I wasn't told: Nothing missing.

- **Time (Eastern):** Sun Nov 29 12:23:32 AM EST 2026 — checked (`TZ=America/New_York date`)
- **Base branch:** `origin/alt/gemini-weight` (`e43a23fb`) — checked (`git log -2 --oneline`)
- **Pushed branch / code commit:** `alt/sky-weight-fix` (`3b25438a`, plus this report commit) — checked (`git log -2 --oneline`)
- **Visual / design changes:** None (code and tests only; restores Home's hero Strength Score, Track Record bands, and `TC.Dark`/`TC.Normal` type colours to match `origin/claude/design6` `0b283883`) — checked (`split-routes-cross-test.mjs` and `v2-guard.mjs`)

---

## 1. Root Causes & Proof for Each Finding

Every symbol defined by the 7 moved files (`31-box-data.js`, `41-replay-data.js`, `64-track-data.js`, `23-coverage.js`, `29-fix-planner.js`, `44-share-images.js`, `59-matchup-data.js`) was audited statically across every file in `app/parts-v2.json` and reproduced live in Playwright — checked (static symbol scan + `experiments/split-routes-cross-test.mjs`).

### Bug 1 — CRITICAL: Home (`/`) hero receipt loses its Strength Score (`85/100`)
- **Root cause (checked by reading `app/src/v2/pages/pubhome-f3.js:28` and `app/src/app/06-helpers.js:91-111`):** `V2.f3Data()` in `pubhome-f3.js:28` runs `try { const RD = prepOf(ms); G = RD ? CH.gradeOf(RD, proChecks(ms, true), ms) : null; } catch (e) { G = null; }`. `proChecks` (`06-helpers.js:107`) calls `proGrades` (`06-helpers.js:93`) -> `typeShape(a)` and `spreadUsers(fullMs)` (`06-helpers.js:111`), both defined in `app/src/app/29-fix-planner.js`. Moving `29-fix-planner.js` into lazy `routes/team.js` caused `proChecks` to throw `ReferenceError: typeShape is not defined` inside `try/catch`, setting `G = null` both during static first-screen pre-rendering (`index.html`, `v2.html`) and after hydration on `/`. (`29-fix-planner.js` also owns `swOutNow`, `itemPool`, `pairSyn`, `tourSyn`, `GP_RANK`, `mcell`, `dcell`, `planFixesG`, `planListOf`, and `terrainLossLine`, all called from core `v2.js`.)
- **Proof (`/` cold + `app/dist/index.html`, checked by `experiments/split-routes-cross-test.mjs`):**
  - Input: build public `--split-routes` site and open `/` cold.
  - On `e43a23fb`: `FAIL  Home (cold + static HTML): hero receipt shows Strength Score out of 100 (cold on /) -> / | step failed: static index.html missing .f3-big Strength Score`
  - On `3b25438a`: `pass  Home (cold + static HTML): hero receipt shows Strength Score out of 100 (cold on /) -> /`

### Bug 2 — CRITICAL: Navigating `/` -> `/team` (or loading `routes/team.js`) wipes `RES` to `null`
- **Root cause (checked by reading `app/src/app/29-fix-planner.js:15`, `app/build.mjs:119,125`, and `app/src/app/03-persistence.js:101`):** Under `--split-routes`, `app/build.mjs:119` strips the outer IIFE so core `v2.js` and lazy route scripts share top-level global scope, and `app/build.mjs:125` sets `const RESULTS = undefined;`. On `/`, `03-persistence.js:101` assigns `RES = META.results` on `window.RES`. When `routes/team.js` later runs `29-fix-planner.js:15` (`let RES = typeof RESULTS === 'object' ? RESULTS : null;`), that top-level lexical `let RES = null;` shadows `window.RES` across all scripts for the rest of the session.
- **Proof (Playwright `/` -> click `/team`, checked by `experiments/split-routes-cross-test.mjs`):**
  - Input: open `/` cold (`RES.teams = 17002` on `HEAD` `out/`, `18009` on `origin/main` `out/`), then click My Team.
  - On `e43a23fb`: `FAIL  Home -> My Team: loading routes/team.js keeps RES intact (cold on /) -> /#team | step failed: RES wiped after opening /team (17002 -> null)`
  - On `3b25438a`: `pass  Home -> My Team: loading routes/team.js keeps RES intact (cold on /) -> /#team`

### Bug 3 — HIGH: Navigating `/` -> `#track` shows wrong rating band cut-offs (`90+ / 70–89 / 53–69 / Under 53` instead of `90+ / 80–89 / 70–79 / Under 70`)
- **Root cause (checked by reading `app/src/app/05-data-clean.js:74-88` and `app/src/app/64-track-data.js:9-11`):** When `/data/track.json` (with `bands: [80, 70, 60]`) arrives on `/` before `routes/track.js` has loaded, `cleanTrack` (`05-data-clean.js:77`) skips `if (typeof trSetCut === 'function')` AND did not include `bands` on the returned `META.track` object (`05-data-clean.js:88`). When `routes/track.js` later loads, `64-track-data.js:9-11` runs `var TR_CUT = [80, 60, 40]; ... trSetCut(TR_CUT);`, overwriting `TR_BANDS` with the fallback cut-offs.
- **Proof (Playwright `/` -> `#track` with `bands: [80, 70, 60]`, checked by `experiments/split-routes-cross-test.mjs`):**
  - Input: open `/` cold with `/data/track.json` carrying `bands: [80, 70, 60]`, then navigate to `#track`.
  - On `e43a23fb`: `FAIL  Home -> Track Record: bands from /data/track.json apply when routes/track.js loads later (cold on /) -> /#track | step failed: wrong Track Record bands: ["90+","70–89","53–69","Under 53"]`
  - On `3b25438a`: `pass  Home -> Track Record: bands from /data/track.json apply when routes/track.js loads later (cold on /) -> /#track`

### Bug 4 — MEDIUM: `window.__NP_RDEPS` makes `info-text` depend on `team` (`"info-text":["team"]`)
- **Root cause (checked by reading `app/build.mjs:214-220` and `app/src/app/29-fix-planner.js:411`):** Putting `29-fix-planner.js` into `ROUTE_CHUNKS.team` placed `function stat(...)` into `fnOwner` for `team`. `app/build.mjs:217` scanned `src/data/info-text.js` with `/(?<!\.)\bstat\s*\(/`, matching English prose `"stat ("` inside `INFO_TEXT` descriptions and emitting `"info-text":["team"]`, so tapping any Ability/move/item info sheet fetched `routes/team.js` (and triggered Bug 2's `RES = null` wipeout).
- **Proof (Playwright `/pokemon/garchomp` -> click `[data-v2info="ab"]`, checked by `experiments/split-routes-cross-test.mjs`):**
  - Input: open `/pokemon/garchomp` cold and tap Garchomp's Ability button.
  - On `e43a23fb`: `FAIL  Info sheet (cold): ability tap does not pull in routes/team.js or wipe RES (cold on /pokemon/garchomp) -> /pokemon/garchomp | step failed: __NP_RDEPS["info-text"] falsely depends on team: ["team"]`
  - On `3b25438a`: `pass  Info sheet (cold): ability tap does not pull in routes/team.js or wipe RES (cold on /pokemon/garchomp) -> /pokemon/garchomp`

### Additional Cross-Route Findings Fixed During Static Audit — LOW
1. **`TC.Dark` / `TC.Normal` in `app/src/v2/bridge.js:28`:** `bridge.js` ran `try { Object.assign(TC, AR.TC_FIX); } catch (e) {}`, where `AR` lives in `44-share-images.js` (`routes/team.js`). Before `routes/team.js` loaded, `TC.Dark` stayed `#705848` instead of `#5E5068`. Fixed by falling back to `{Dark: '#5E5068', Normal: '#A6A2AE'}` in `bridge.js:28` — checked (`split-routes-cross-test.mjs` verifies `TC.Dark === '#5E5068'` on `/` cold).
2. **Async share-card draws (`app/src/v2/pages/team.js:318`, `app/src/v2/pages/thisweek.js:68`):** `V2.shDraw0` and `V2.wkDraw0` now `await new Promise(r => V2.needRoute('team', r))` so `44-share-images.js` is guaranteed loaded before `buildWeeklyCard()` or `v2slide` redraws run — checked (`split-routes-cross-test.mjs` `This Week (cold): Share This Week`).

---

## 2. What Changed (`file:line`) & Final Byte Savings

### Code & Test Changes
- `app/build.mjs:98`: Moved `src/app/29-fix-planner.js` back out of `ROUTE_CHUNKS.team` into core `v2.js` (needed across Home, Import, Ratings/Meta, Quick Add, Strength Score, and owns top-level `let RES`). Kept the **6** safe single-route/lazy logic files split out (`31-box-data.js` in `box`, `41-replay-data.js` in `battle`, `64-track-data.js` in `track`, and `23-coverage.js`, `44-share-images.js`, `59-matchup-data.js` in `team`).
- `app/build.mjs:213`: Skipped pure `src/data/*` chunks (`info-text`) when scanning chunks for outgoing `V2.*` / function calls so prose in `INFO_TEXT` can never match a route helper name.
- `app/src/app/05-data-clean.js:77,87`: Stored the validated `bands` array (`[80, 70, 60]` or `[80, 60, 40]`) on `META.track` in `cleanTrack` in addition to calling `trSetCut(bands)` when already loaded.
- `app/src/app/64-track-data.js:11`: Initialized `trSetCut(...)` from `META.track.bands` when `64-track-data.js` loads after `/data/track.json` has already arrived.
- `app/src/v2/bridge.js:28`: Applied `{Dark: '#5E5068', Normal: '#A6A2AE'}` directly when `AR` has not loaded yet.
- `app/src/v2/pages/team.js:318` & `app/src/v2/pages/thisweek.js:68`: Awaited `V2.needRoute('team', ...)` at the start of `V2.shDraw0` and `V2.wkDraw0`.
- `experiments/split-routes-cross-test.mjs:58-97`: Added 5 Playwright regression checks covering Bugs 1–4 plus `TC.Dark` and `This Week` cold share image (all existing 31 checks untouched).

### Exact Asset Byte Comparison (`node public-site.mjs site` on `origin/main` `out/`) — Checked

| Asset | `origin/claude/design6` (`0b283883`) | Kip `e43a23fb` (broken 7-file split) | `alt/sky-weight-fix` (`3b25438a`, 6-file split) | Net vs `origin/claude/design6` |
|---|---:|---:|---:|---:|
| `site/v2.js` | `1,302,510 B` (`1,272.0 KB` raw / `432.2 KB` gz / `340.9 KB` br) | `1,196.2 KB` raw / `402.9 KB` gz / `319.3 KB` br | `1,263,648 B` (`1,234.0 KB` raw / `417.5 KB` gz / `329.7 KB` br) | **`-38,862 B` (`-38.0 KB`) raw / `-15,120 B` (`-14.8 KB`) gz / `-11,499 B` (`-11.2 KB`) br** |
| `site/v2.css` | `853,435 B` (`833.4 KB` / `146.7 KB` / `114.7 KB`) | `833.4 KB` / `146.7 KB` / `114.7 KB` | `853,435 B` (`833.4 KB` / `146.7 KB` / `114.7 KB`) | `0 B` |
| `site/routes/team.js` | `80,688 B` (`78.8 KB` / `26.5 KB` / `23.7 KB`) | `150.2 KB` / `53.6 KB` / `46.7 KB` | `115,543 B` (`112.8 KB` / `40.0 KB` / `34.9 KB`) | `+34,855 B` raw (`+13.5 KB` gz / `+11.2 KB` br, lazy) |
| `site/routes/battle.js` | `56,454 B` (`55.1 KB` / `18.7 KB` / `16.3 KB`) | `56.7 KB` / `19.4 KB` / `16.9 KB` | `58,056 B` (`56.7 KB` / `19.4 KB` / `16.9 KB`) | `+1,602 B` raw (lazy) |
| `site/routes/box.js` | `20,885 B` (`20.4 KB` / `7.4 KB` / `6.7 KB`) | `21.4 KB` / `7.7 KB` / `6.9 KB` | `21,874 B` (`21.4 KB` / `7.7 KB` / `6.9 KB`) | `+989 B` raw (lazy) |
| `site/routes/track.js` | `10,570 B` (`10.3 KB` / `4.3 KB` / `3.9 KB`) | `11.0 KB` / `4.5 KB` / `4.1 KB` | `11,321 B` (`11.1 KB` / `4.6 KB` / `4.1 KB`) | `+751 B` raw (lazy) |

- **Cost of returning `src/app/29-fix-planner.js` to core `v2.js`:** `+37.8 KB` raw / `+14.6 KB` gzip / `+10.4 KB` brotli vs Kip's `e43a23fb` — checked (`zlib.gzipSync` / `zlib.brotliCompressSync`).
- **`window.__NP_RDEPS` after fix:** `{"battle":["build","gauntlet"],"gauntlet":["battle"],"compare":["team"],"build":["compare","team","tournaments"],"events":["battle","tournaments"],"tournaments":["battle"],"weekly":["archetypes","events"],"feedback":["pokemon"]}` (no `"info-text"` dependency) — checked (`site/index.html`).

---

## 3. Every Check Run

| Command | Exit | Exact Last Line | Plain Meaning |
|---|---:|---|---|
| `node app/build.mjs --v2 --split --split-routes --one-art-size --art=../src/v2/art/ --public && node experiments/split-routes-cross-test.mjs` *(on `e43a23fb` before fix)* | `1` | `split-routes-cross-test: 4 failed` | Proves all 4 new regression checks fail on Kip's `e43a23fb`. |
| `node app/build.mjs --v2 --split --split-routes --one-art-size --art=../src/v2/art/ --public && node experiments/split-routes-cross-test.mjs` *(after fix, `HEAD` `out/`)* | `0` | `split-routes-cross-test: all passed` | All 36 cold-route and cross-route checks pass after fix on `HEAD` data. |
| `node app/build.mjs --v2 --split --split-routes --one-art-size --art=../src/v2/art/ --public && node experiments/split-routes-cross-test.mjs` *(after fix, frozen `0c992f6` `out/`)* | `0` | `split-routes-cross-test: all passed` | All 36 checks also pass on CI's frozen Nov 9 data. |
| `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 441 scripts parse` | Every script in the repo parses cleanly. |
| `node app/test/v2-guard.mjs` | `0` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` | All CSS and inline style guard rails pass. |
| `node experiments/security-csp-test.mjs --self-test` | `0` | `security-csp-test --self-test: PASS (positive + 2 negative assertions verified)` | CSP test harness self-test passes. |
| `node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public && node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (5 hashed inline scripts, static pages pokemon.html + 404.html, 0 CSP violations, 0 external requests, 0 cookies, XSS blocked)` | Public CSP hashes, headers, zero external requests, and XSS block all pass. |
| `node experiments/pub-links-test.mjs` | `0` | `pub-links-test: all passed` | Public hrefs and SPA hash navigation work with zero page errors. |
| `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` | `public-site.mjs` builds cleanly (`v2.js` 330 KB brotli, 0 inlined item images, 0 missing files). |
| `node public-site.mjs site` | `0` | `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` | Full production folder built cleanly on `origin/main` `out/`. |
| `SEO_DIST=site node app/test/seo-check.mjs` | `0` | `seo-check: ALL PASSED` | All 371 public HTML pages pass titles, descriptions, canonicals, alt text, h1, JSON-LD, and sitemap checks. |
| `node experiments/deploy-smoke.mjs site` | `0` | `deploy-smoke: ALL PASSED (369 sitemap URLs + robots.txt + 404 + pokemon + /team cold-open in 169.6s)` | Every sitemap URL, `/404`, `/pokemon`, and `/team` cold-open pass smoke check. |
| `SPEED_DIST=site node experiments/page-speed-check.mjs` | `0` | `speed-check: ALL PASSED` | All 10/10 throttled phone pages pass LCP (`442ms` Home, `963–1116ms` Pokémon, `1610ms` My Team), CLS (`<= 0.0075`), and transfer budgets (`v2.js` `417.7 KB` gz). |
| `timeout 540 env PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs` *(frozen `0c992f6` `out/`)* | `124` | `pass  HQ polish 1: the hero's Score My Team / Build Me a Team keep one line each in a desktop window with a classic scrollbar, 360-520` *(followed by `ONLY=HQ` -> exit `0`, `v2-minors:all passed`)* | In run 1, `BR`, `MQ`, `AS`, `SP`, `TF`, `My Team move pills`, and `Speed Tiers` all passed (59 passes); `HQ Q13f/Q7a` initially missed `art/` because an earlier `--public` build left a real `app/dist/art/items` dir. Rebuilding clean `app/dist` and running `ONLY=HQ` exited `0` (`v2-minors:all passed`, all 14 HQ checks pass). |
| `timeout 540 env PART=main2 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` *(frozen `0c992f6` `out/`)* | `124` | `pass  Stampede polish 2 (Nov 18): the receipt's five band names are 13px or more, inside the strip, at least 8px apart and clear of the chosen bar's ring at 320-2560, day and night, team and no team` | 74/74 checks printed `pass` (0 `FAIL`) before the 9-minute command cap (`v2-minors` runs on the single-file Claude build, where `SPLIT_ROUTES` is inactive). |
| `timeout 540 env PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` *(frozen `0c992f6` `out/`)* | `124` | `pass  Pre-launch 2b (Nov 17): before any code runs, the page shows the logo and "Getting today's numbers" (main: "Getting today’s numbers…", logo true)` | 98/98 checks printed `pass` (0 `FAIL`), including `Player review 3h` (`90+ / 80–89 / 70–79 / Under 70 | 90+ / 70–89 / 53–69 / Under 53`), before the 9-minute command cap. |

---

## 4. Anything Unsure or Unfinished

- **Unfinished within local 9m per-command cap:** `v2-minors.mjs` `PART=main1` (98 passes, 0 FAIL) and `PART=main2` (74 passes, 0 FAIL), plus `wkPair` at the tail of `PART=groups`, hit `timeout 540` on this VM's CPU speed; note `v2-minors.mjs` tests the single-file `--preview-data` Claude build where `SPLIT_ROUTES` is off, and `Player review 3h` (which directly calls `cleanTrack` + `TR_BANDS`) ran and passed in `PART=main1`. GitHub's parallel 35-minute runners execute the full tail of each `v2-minors` part.
- **Note on `alt/gemini-weight`'s base (`ca97d056`):** `alt/sky-weight-fix` is branched directly from `origin/alt/gemini-weight` (`e43a23fb`, based on `ca97d056`), as instructed. Commits merged into `origin/claude/design6` after `ca97d056` (such as M15/M18) will join naturally when HH merges into `claude/design6` or `alt/hh-followup` (not merged here per hard rule: never merge).
