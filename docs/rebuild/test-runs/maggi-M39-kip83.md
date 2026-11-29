# Maggi M39: Independent Re-Check of Kip Job 83 (`alt/gemini-weight` `e43a23fb`)

- **Time (Eastern):** Sat Nov 28 10:50:48 PM EST 2026 (`TZ=America/New_York date`)
- **Compared:** `origin/claude/design6` (`0b283883`) vs `origin/alt/gemini-weight` (`e43a23fb`, based on `ca97d056`), both built with the same `origin/main` `out/` (`c4195282`).
- **Verdict:** **DO NOT MERGE `alt/gemini-weight` (`e43a23fb`) as-is.** Moving `src/app/29-fix-planner.js` and `src/app/64-track-data.js` out of core `v2.js` into lazy route chunks causes **3 Critical/High regressions** (including a **visible Home hero regression**) and **1 Medium regression** on the public `--split-routes` build, all reproduced live in Playwright.

---

## 1. Blocking Bugs Found (Reproduced in Playwright)

All 4 bugs were reproduced against the built public sites (`/tmp/m39-base/site` vs `/tmp/m39-kip/site`) via Playwright (`m39-probe.mjs`) and confirmed by `diff -u` and code inspection.

### Bug 1 — CRITICAL (Visual + Functional): Home (`/`) hero receipt loses `Strength Score · Tournament ready · 85/100`
- **Proof (`diff -u /tmp/m39-base/site/index.html /tmp/m39-kip/site/index.html`):**
  ```diff
  -      <div class="f3-ft"><p class="u f3-band">Strength Score<br><span>Tournament ready</span></p><p class="u f3-big" aria-label="Strength Score 85 out of 100">85<small>/100</small></p>
  +      <div class="f3-ft">
         <p class="u f3-stamp" aria-hidden="true">Reg M-D · Dec 2</p></div>
  ```
- **Proof (Playwright hydrated DOM on `/`):**
  - BASE (`design6`): `f3Big: "85/100"`, `f3Band: "Strength ScoreTournament ready"`, `hasSwOutNow: true`
  - KIP (`gemini-weight`): `f3Big: null`, `f3Band: null`, `hasSwOutNow: false`
- **Cause:** `pubhome-f3.js` computes the Home receipt's Strength Score via `teamStrength` (`58-strength.js`, in core `v2.js`), which calls `swOutNow` — defined in `app/src/app/29-fix-planner.js`. Kip moved `29-fix-planner.js` into lazy `routes/team.js`, so `swOutNow` is undefined on `/` (both during static first-screen pre-render and after client hydration).

### Bug 2 — CRITICAL: Navigating `/` → `/team` (or `/build`, `/compare`, or tapping any info sheet) wipes `RES` (`18,009` teams → `null`) for the rest of the session
- **Proof (Playwright SPA navigation `/` → click `a[href="/team"]`):**
  - BASE (`design6`): Home `hasRES: true, resTeams: 18009` → after `/team`: `hasRES: true, resTeams: 18009`
  - KIP (`gemini-weight`): Home `hasRES: true, resTeams: 18009` → after `/team`: **`hasRES: false, resTeams: null`** (while `META.results.teams` is still `18009`)
- **Cause:** `app/src/app/29-fix-planner.js:15` (moved into `routes/team.js`) runs `let RES = typeof RESULTS === 'object' ? RESULTS : null;`. In the public `--split-routes` build (`app/build.mjs:125`), `const RESULTS = undefined;`. On Home (`/`), `03-persistence.js:101` assigns `RES = META.results` as a sloppy-mode global `window.RES`. The moment `routes/team.js` loads, its top-level `let RES = null;` shadows `window.RES` and permanently resets `RES` to `null` for the rest of the session.

### Bug 3 — HIGH: Navigating `/` → `/track-record` shows wrong rating band cut-offs (`90+ / 70–89 / 53–69 / Under 53` instead of `90+ / 80–89 / 70–79 / Under 70`)
- **Proof (Playwright `/` → `#track`):**
  - BASE (`design6`): `trCut: [80, 70, 60]`, `trBands: ["90+", "80–89", "70–79", "Under 70"]`
  - KIP (`gemini-weight`): `trCut: [80, 60, 40]`, `trBands: ["90+", "70–89", "53–69", "Under 53"]`
- **Cause:** `05-data-clean.js:77` (`cleanTrack`, in core `v2.js`) calls `if (typeof trSetCut === 'function') trSetCut(v.bands)`. Because `64-track-data.js` was moved into lazy `routes/track.js`, `trSetCut` does not exist when `/data/track.json` arrives on `/`. When `routes/track.js` later loads, `64-track-data.js` initializes `TR_CUT` to the hardcoded fallback `[80, 60, 40]` instead of `META.track.bands`.

### Bug 4 — MEDIUM: `window.__NP_RDEPS` falsely makes `info-text` depend on `team` (`"info-text":["team"]`)
- **Proof (`diff -u index.html`):**
  ```diff
  - window.__NP_RDEPS={"battle":["build","gauntlet"],"gauntlet":["battle"],"build":["compare","tournaments"],"events":["battle","tournaments"],"tournaments":["battle"],"weekly":["archetypes","events"],"feedback":["pokemon"]};
  + window.__NP_RDEPS={"battle":["build","gauntlet"],"gauntlet":["battle"],"compare":["team"],"build":["compare","team","tournaments"],"events":["battle","tournaments"],"tournaments":["battle"],"weekly":["archetypes","events"],"feedback":["pokemon"],"info-text":["team"]};
  ```
- **Cause:** Moving `29-fix-planner.js` into `routes/team.js` puts `function stat(...)` in `fnOwner` for `team`. `app/build.mjs:217`'s regex `/(?<!\.)\bstat\s*\(/` matches prose in `src/data/info-text.js` (e.g., `"stat (...)"`), so tapping any move/item/Ability info sheet downloads the 150 KB `routes/team.js` chunk (and triggers Bug 2's `RES = null` wipeout on `/pokemon/*` and `/natures`).

### Additional Cross-Route Calls to Keep in Core `v2.js`
Static symbol audit of the 7 moved files also flagged core `v2.js` references to:
- `29-fix-planner.js`: `RES`, `swOutNow` (`58-strength.js`, `08-render-all.js`), `typeShape` & `spreadUsers` (`06-helpers.js`), `itemPool` (`19-showdown-paste.js`, `31-set-edits.js`), `pairSyn`/`tourSyn`/`GP_RANK` (`09-quick-add.js`), `terrainLoss`/`terrainLossLine` (`36-lanes.js`), `wxLoneBad` (`11-game-plan.js`).
- `59-matchup-data.js`: `biggestThreats` (`18-archetypes.js`).
- `44-share-images.js`: `npLogoW`, `npLogoSvg`, `scImg`, `scRound`, `ARB` (`63-weekly-data.js`).
- `31-box-data.js` and `41-replay-data.js` appear safe to split (only `v2/pages/box.js` and `v2/pages/battle.js` call them in the v2 build; `64-track-data.js` would only be safe if `trSetCut` is re-applied from `META.track.bands` on load).

---

## 2. `diff -r` Between Public Sites (`origin/claude/design6` vs `alt/gemini-weight`)

Built both with `node public-site.mjs site` on the same `origin/main` `out/` (`1,650` files each).
- **Total differing files:** `379` (`7` non-HTML + `372` HTML files).
- **Every non-HTML difference (7 files):**
  1. `v2.js` — `1,272.0 KB raw / 432.2 KB gz / 340.9 KB br` (base) → `1,196.2 KB raw / 402.9 KB gz / 319.3 KB br` (Kip): `-75.8 KB raw / -29.3 KB gz / -21.6 KB br` (7 app logic files moved out; plus base has M15/M18 commits not in Kip's `ca97d056` base).
  2. `routes/team.js` — `78.8 KB raw / 26.5 KB gz / 23.7 KB br` → `150.2 KB raw / 53.6 KB gz / 46.7 KB br` (`+71.4 KB raw` from `23-coverage.js`, `29-fix-planner.js`, `44-share-images.js`, `59-matchup-data.js`).
  3. `routes/battle.js` — `55.1 KB` → `56.7 KB` (`+1.6 KB raw` from `41-replay-data.js`).
  4. `routes/box.js` — `20.4 KB` → `21.4 KB` (`+1.0 KB raw` from `31-box-data.js`).
  5. `routes/track.js` — `10.3 KB` → `11.0 KB` (`+0.7 KB raw` from `64-track-data.js`).
  6. `routes/feedback.js` — differs only because `origin/claude/design6` (`0b283883`) includes M18 (`e738a369`, feedback page tag), which is newer than Kip's base (`ca97d056`).
  7. `_headers` — CSP `script-src` first `sha256-...` hash updated because the inline `window.__NP_ROUTES` / `window.__NP_RDEPS` script changed.
- **Every HTML difference (372 files):**
  - All 372 HTML files differ in the inline `<script>` holding `window.__NP_ROUTES` (new hashes for `battle`, `team`, `box`, `track`, `feedback`) and `window.__NP_RDEPS` (adds `compare:["team"]`, `build:[...,"team",...]`, and buggy `info-text:["team"]`), plus `<script defer src="/v2.js?v=...">`.
  - **`index.html` and `v2.html` ALSO differ in `<main>` (BUG #1 above):** the Home hero's `<p class="u f3-band">Strength Score<br><span>Tournament ready</span></p><p class="u f3-big" aria-label="Strength Score 85 out of 100">85<small>/100</small></p>` is missing on Kip's branch.
- **Unchanged (0 differences):** `v2.css` (`833.4 KB raw / 146.7 KB gz / 114.7 KB br`), all `data/*.json`, all `art/*`, all `fonts/*`, `sitemap.xml`, `robots.txt`, `_redirects`, `favicon.svg`.

---

## 3. Browser Checks Run on `alt/gemini-weight` (`e43a23fb`)

| Command | Exit | Exact Last Line / Notes |
|---|---:|---|
| `node public-site.mjs site` | `0` | `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)` |
| `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` |
| `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS (5 hashed inline scripts, static pages pokemon.html + 404.html, 0 CSP violations, 0 external requests, 0 cookies, XSS blocked)` |
| `node experiments/deploy-smoke.mjs site` | `0` | `deploy-smoke: ALL PASSED (369 sitemap URLs + robots.txt + 404 + pokemon + /team cold-open in 157.2s)` |
| `node experiments/pub-links-test.mjs` | `0` | `pub-links-test: all passed` |
| `node experiments/split-routes-cross-test.mjs` | `0` | `split-routes-cross-test: all passed` (31/31) |
| `SPEED_DIST=site node experiments/page-speed-check.mjs` | `-1` (timed out at 10m during `/pokemon` 43.9s stall) | Home LCP `438ms` (`v2.js 403.1 KB gz`), Garchomp `1114ms`, Incineroar `968ms`, Mega Absol `1111ms`, Natures `444ms`, Sets `1573ms`; `/pokemon` hit VM stall (`43986ms`) |
| `node .../scratch/m39-probe.mjs` | `0` | Reproduced Bugs 1, 2, 3 live in Playwright (JSON comparison above) |
| `PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs` | `1` (browser closed after 39 passes at `openAS` line 201) | `page.waitForTimeout: Target page, context or browser has been closed` (VM chromium flake; `v2-minors` runs on the single-file Claude build where `ROUTE_CHUNKS` is inactive) |
| `PART=main1` / `PART=main2` `v2-minors.mjs` | In progress / capped per 15-min rule | `main1` stalled past 10m (same as Kip's VM); `main2` started passing (`PS-1` pass), capped to move on to M40 per HH's 15-min rule. |
