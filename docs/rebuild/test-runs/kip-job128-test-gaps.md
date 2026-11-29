# Kip Job 128 — What Has No Test (`alt/gemini-job128`)

- **Date:** Sun Nov 29, 2026, 2:29 AM EST
- **Commit audited:** `origin/alt/hh-launch6` (`fb844d80`)
- **Method (`checked`):** Node script scanned `.github/workflows/test.yml` (all `node ...` test invocations, expanding `app/test/behaviour/*.mjs` → **166 test files** total) and grepped every test file for exact filenames, route hashes/paths (`#route`, `/route`, `go('route')`, `preScreen('route')`, `V2.pages.<route>`), and `V2.<symbol>` names across all **52** files in `app/src/v2/pages/*.js`, all **44** root `*.mjs` scripts, and all **3** `sources/*.mjs` scripts.
- **Exclusion rule:** Repo-wide lint/syntax checks (`experiments/syntax-check.mjs`, `app/test/v2-guard.mjs`, `app/test/no-names.mjs`) are **excluded** from coverage counts because parsing a file or scanning `out/` for names does not functionally test a page or data script. Broad multi-route smoke suites (`qcheck-all.mjs`, `v2-today.mjs`, `day-one-pages-test.mjs`, `v2-words.mjs`, `split-routes-cross-test.mjs`, `v2-overlap.mjs`, `v2-public.mjs`, `seo-check.mjs`) are listed separately from targeted tests.

## Headline Counts

- **`app/src/v2/pages/*.js` (52 files):**
  - **All 27 public routes** have at least 1 test in `test.yml` (`0` public routes with `NO TEST`; thinnest routes are `natures.js` and `guide.js`).
  - **8 helper/sub-module files** have **NO TEST** directly referencing them in `test.yml` (7 are sub-modules rendered inside a parent page; 1 is Preview-only `coming.js`).
- **Root `*.mjs` (44) + `sources/*.mjs` (3) = 47 data/pipeline scripts:**
  - **30** covered by at least 1 test in `test.yml`.
  - **17** have **`NO TEST`** in `test.yml` (**11** of those run daily in `.github/workflows/update.yml`!).
  - Notably, **4** of the 17 (`practice.mjs`, `scrub-names.mjs`, `watchdog.mjs`, `names.mjs`) already have tests on disk (`experiments/practice-check.mjs`, `experiments/m19-privacy-test.mjs`, `app/test/player-fields.mjs`, `experiments/watchdog-test.mjs`, `experiments/canon-test.mjs`) that are **not wired into `test.yml`**.

---

## 1. Public Pages & Page Modules (`app/src/v2/pages/*.js`)

| File | Route / Role | `test.yml` tests that cover it | Status |
|---|---|---|---|
| `about.js` | `route:about` | `behaviour/D-meta-shell`, `tap-size`, `v2-folds`, `v2-minors`, `privacy-public-test` (+4) | Covered |
| `archetypes.js` | `route:archetypes` | `behaviour/B-build`, `behaviour/D-meta-shell`, `tap-size`, `v2-minors`; smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `battle.js` | `route:battle` | `behaviour/A-team`, `behaviour/C-battle`, `behaviour/D-meta-shell`, `tap-size`, `v2-q18` (+9); smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `battle-pbp.js` | helper (`battle.js`) | `v2-t1rules` | Covered (thin) |
| `battle-target.js` | helper (`battle.js`) | `v2-t1rules` | Covered (thin) |
| `box.js` | `route:box` | `behaviour/A-team`, `behaviour/D-meta-shell`, `v2-minors`, `v2-saved`, `v2-toast`, `box-dl-a11y-test` (+5); smoke: `seo-check`, `v2-public`, `v2-words` | Covered |
| `build.js` | `route:build` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/D-meta-shell`, `prerender-test` (+5); smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `build-plot.js` | helper (`build.js`) | `v2-minors`, `v2-q83` | Covered |
| `build-sheet.js` | helper (`build.js`, `build-plot.js`) | — (indirectly rendered via `build.js`, 0 direct references) | **NO TEST** |
| `calc.js` | `route:calc` | `behaviour/C-battle`, `run`, `v2-arena`, `v2-kob` (+7); smoke: `split-routes-cross-test` | Covered |
| `calc-plot.js` | helper (`calc.js`) | — (indirectly rendered via `calc.js`, 0 direct references) | **NO TEST** |
| `coming.js` | helper (Preview-only) | — | **NO TEST** |
| `compare.js` | `route:compare` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/D-meta-shell`, `v2-cxev`, `v2-minors` (+2); smoke: `seo-check`, `split-routes-cross-test`, `v2-words` | Covered |
| `compare-faceoff.js` | helper (`compare.js`) | `v2-cxev`, `v2-partial` | Covered |
| `dispatch.js` | `route:news` | `tap-size`, `v2-minors`, `v2-post-doc`, `v2-q41`, `v2-w5` (+2); smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `events.js` | `route:events` | `behaviour/A-team`, `behaviour/D-meta-shell`, `behaviour/freeze`, `run` (+9); smoke: `v2-today`, `day-one-pages-test`, `split-routes-cross-test` | Covered |
| `feedback.js` | `route:feedback` | `tap-size`, `v2-formerr`, `feedback-worker-test`, `privacy-public-test`, `turnstile-page-test`; smoke: `split-routes-cross-test` | Covered |
| `gauntlet.js` | `route:gauntlet` | `behaviour/A-team`, `behaviour/C-battle`, `run`, `v2-caches`, `v2-trwarm` (+2) | Covered |
| `guide.js` | `route:guide` | `tap-size`, `a11y-code`; smoke: `v2-public` | Covered (thin) |
| `home.js` | `route:home` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/D-meta-shell`, `run` (+28); smoke: `qcheck-all`, `v2-overlap`, `v2-public`, `v2-today`, `day-one-pages-test` | Covered |
| `infosheet.js` | helper (move/item/ability sheet) | `v2-minors`, `apply-dec2-patch-test`, `fields-audit-dec2-test` | Covered |
| `matchups.js` | helper (`team.js`) | `behaviour/A-team`, `behaviour/B-build`, `v2-q59`, `v2-saved` | Covered |
| `meta.js` | `route:meta` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/C-battle`, `behaviour/D-meta-shell` (+15); smoke: `v2-today`, `day-one-pages-test`, `split-routes-cross-test` | Covered |
| `method.js` | `route:method` | `behaviour/A-team`, `behaviour/C-battle`, `behaviour/D-meta-shell`, `v2-arena` (+4); smoke: `day-one-pages-test` | Covered |
| `monsheet.js` | `route:sheet` | `behaviour/A-team`, `v2-minors`, `v2-q25`; smoke: `v2-public` | Covered |
| `natures.js` | `route:natures` | `v2-minors`; smoke: `split-routes-cross-test` | Covered (thin) |
| `owner.js` | `route:owner` (non-public) | `v2-q24` | Covered (thin) |
| `pokemon.js` | `route:pokemon` | `behaviour/A-team`, `behaviour/D-meta-shell`, `forms-contrast`, `prerender-test`, `pokemon-pages-test`, `pokemon-desc-test` (+12); smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `post-data.js` | helper (`dispatch.js`, `postroom.js`) | `v2-minors`, `v2-post-doc`, `v2-q41`, `v2-q43` | Covered |
| `postroom.js` | `route:gifts` | `tap-size`, `v2-minors`, `v2-post-doc`, `v2-q43` (+2); smoke: `v2-today`, `split-routes-cross-test` | Covered |
| `practice.js` | `route:practice` | `behaviour/A-team`, `behaviour/C-battle`, `behaviour/freeze`, `tap-size` (+2); smoke: `v2-today`, `day-one-pages-test`, `split-routes-cross-test` | Covered |
| `pubhome-f3.js` | helper (`home.js` public) | `v2-minors`, `pokemon-desc-test`, `pokemon-pages-test` | Covered |
| `record.js` | helper (`team.js` Your Games) | — (0 direct references in `test.yml`) | **NO TEST** |
| `sets.js` | `route:sets` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/D-meta-shell`, `run`, `a11y-code` (+2); smoke: `v2-today` | Covered |
| `share-slab.js` | helper (`team.js` Team Card) | — (0 direct references; canvas font fallback hit indirectly by `share-fz.mjs`) | **NO TEST** (direct) |
| `share-tape.js` | helper (`team.js` Team Sheet) | — (0 direct references) | **NO TEST** |
| `six.js` | helper (6-slot strip) | `v2-minors` | Covered (thin) |
| `speed.js` | `route:speed` | `behaviour/A-team`, `behaviour/C-battle`, `behaviour/D-meta-shell`, `run` (+2); smoke: `v2-today` | Covered |
| `stampede.js` | helper (`home.js` rack) | `v2-minors` | Covered (thin) |
| `stampede-hero.js` | helper (`home.js` hero) | `v2-minors` | Covered (thin) |
| `stampede-post.js` | helper (`home.js` post strip) | `v2-minors`, `v2-wnew` | Covered |
| `stampede-six.js` | helper (`home.js` six) | `v2-minors`, `v2-partial`, `v2-t1rules` | Covered |
| `stampede-tools.js` | helper (`home.js` tools) | `v2-minors` | Covered (thin) |
| `sugs.js` | helper (`team.js` suggestions) | `behaviour/A-team`, `behaviour/B-build`, `v2-minors`, `a11y-code` | Covered |
| `team.js` | `route:team,team-empty` | `behaviour/A-team`, `behaviour/D-meta-shell`, `prerender-test`, `run` (+42); smoke: `v2-overlap`, `v2-public`, `v2-today`, `split-routes-cross-test`, `v2-words` | Covered |
| `team-frame.js` | helper (`team.js` party frame) | — (indirectly rendered via `team.js`, 0 direct references) | **NO TEST** |
| `test-piles.js` | helper (`gauntlet.js` layout) | — (indirectly rendered via `gauntlet.js`, 0 direct references) | **NO TEST** |
| `thisweek.js` | `route:weekly` | `behaviour/D-meta-shell`, `behaviour/freeze`, `v2-minors`, `v2-q32`; smoke: `v2-today`, `day-one-pages-test` | Covered |
| `track.js` | `route:track` | `behaviour/A-team`, `behaviour/C-battle`, `behaviour/D-meta-shell`, `behaviour/freeze`, `tap-size` (+2); smoke: `v2-today`, `day-one-pages-test` | Covered |
| `types.js` | `route:types` | `behaviour/C-battle`, `run`, `v2-minors`; smoke: `split-routes-cross-test` | Covered |
| `usage.js` | `route:usage` | `behaviour/A-team`, `behaviour/B-build`, `behaviour/D-meta-shell`, `v2-minors`, `v2-pksrc` (+3); smoke: `v2-today` | Covered |
| `winning.js` | `route:tournaments` | `behaviour/A-team`, `behaviour/B-build`, `tap-size`, `v2-minors`, `a11y-code` (+1); smoke: `v2-today`, `split-routes-cross-test` | Covered |

---

## 2. Daily Data & Pipeline Scripts (`*.mjs` at root & `sources/*.mjs`)

| Script | Workflow(s) | `test.yml` tests that cover it | Unwired tests on disk | Status |
|---|---|---|---|---|
| `calendar.mjs` | `update.yml` | `fetch-limits-test` (timeout/retry only; no parse test) | — | Covered (thin) |
| `ckwin-snapshot.mjs` | `update.yml` | — | — | **NO TEST** |
| `crosscheck.mjs` | `update.yml` | — | — | **NO TEST** |
| `ctr.mjs` | `update.yml` | `md-day-one-test`, `model-fixes-test` | `sealed.mjs`, `site-board.mjs` | Covered |
| `events.mjs` | `update.yml` | — | `stress-pipeline.mjs` | **NO TEST** |
| `formats.mjs` | lib | `golden`, `md-day-one-test`, `reg-switch-test` | `formats-test.mjs` | Covered |
| `health.mjs` | `update.yml` | `health-md-switch-test`, `health-official-empty-test`, `md-day-one-test` | `launch-preflight.mjs`, `switch-preflight.mjs` | Covered |
| `http.mjs` | lib | `v2-minors`, `backup-sources-test`, `post-news-test` | — | Covered |
| `ladder.mjs` | `update.yml` | — | `stress-pipeline.mjs` | **NO TEST** |
| `leads.mjs` | `update.yml` | `md-day-one-test` | — | Covered (thin) |
| `md-watch.mjs` | `md-watch.yml` | `backup-sources-test` | — | Covered |
| `model-guard.mjs` | `update.yml` | `md-day-one-test` | — | Covered (thin) |
| `model.mjs` | `update.yml` | `golden`, `md-day-one-test`, `model-fixes-test`, `model-leak-test`, `suggest-gaps` | `board.mjs` | Covered |
| `monthly-check.mjs` | `monthly.yml` | — | — | **NO TEST** |
| `names.mjs` | lib (8 scripts) | — | `canon-test.mjs` | **NO TEST** |
| `official.mjs` | `update.yml` | `fetch-limits-test`, `stale-date-test` (no parse/schema test) | `m19-privacy-test.mjs` | Covered (thin) |
| `opgg.mjs` | `update.yml` | — | — | **NO TEST** |
| `perf.mjs` | `update.yml` | — | — | **NO TEST** |
| `pid.mjs` | `update.yml` + lib | — | `player-fields.mjs` | **NO TEST** |
| `pilot.mjs` | lib (`model.mjs`) | `md-day-one-test` | `pilot-compare.mjs` | Covered (thin) |
| `post-news.mjs` | `update.yml` | `v2-minors`, `post-data-test`, `post-news-ran-test`, `post-news-test` | — | Covered |
| `practice.mjs` | `update.yml` | — | `practice-check.mjs` | **NO TEST** |
| `public-site.mjs` | `deploy.yml`, `practice-deploy.yml` | `public-dataready-test`, `public-site-test`, `reg-strings-test`, `security-csp-test`, `static-pages-test` | `deploy-smoke.mjs` | Covered |
| `ratings-snapshot.mjs` | `update.yml` | — | — | **NO TEST** |
| `reg-guard.mjs` | `update.yml` | `health-md-switch-test`, `health-official-empty-test`, `reg-guard-test` | — | Covered |
| `reg-stamp.mjs` | lib (9 scripts) | `reg-guard-test` | — | Covered |
| `reg.mjs` | `update.yml` | — | — | **NO TEST** |
| `regstate.mjs` | `update.yml` | `md-day-one-test` | — | Covered (thin) |
| `replays.mjs` | `update.yml` | `replays-outage-test`, `replays-test` | `stress-pipeline.mjs` | Covered |
| `scoreboard.mjs` | `update.yml` | `md-day-one-test`, `model-fixes-test` | — | Covered |
| `scrub-names.mjs` | `update.yml` | — | `m19-privacy-test.mjs`, `app/test/player-fields.mjs` | **NO TEST** |
| `six.mjs` | `update.yml` | `md-day-one-test`, `model-fixes-test` | `board.mjs` | Covered |
| `skip.mjs` | `update.yml` | `replays-outage-test`, `stale-date-test` | — | Covered |
| `sources.mjs` | `update.yml` | `fetch-limits-test` (timeout/retry only; no parse test) | — | Covered (thin) |
| `split-docs.mjs` | `update.yml` | `v2-today`, `post-data-test`, `public-dataready-test`, `split-routes-cross-test` | `split-docs-test.mjs`, `split-join-check.mjs` | Covered |
| `team-basics.mjs` | lib | `md-day-one-test`, `suggest-gaps` | — | Covered |
| `team-x.mjs` | lib | `md-day-one-test`, `model-fixes-test` | — | Covered |
| `topcut.mjs` | lib (`update.mjs`) | — | — | **NO TEST** |
| `tour-modes.mjs` | lib (`update.mjs`) | `tour-modes-test` | — | Covered |
| `track.mjs` | `update.yml` | `day-one-pages-test`, `md-day-one-test` | — | Covered |
| `update.mjs` | `update.yml` | `backup-sources-test`, `model-fixes-test`, `stale-date-test` | `canon-test.mjs`, `stress-pipeline.mjs` | Covered |
| `watchdog.mjs` | `watchdog.yml` | — | `watchdog-test.mjs` | **NO TEST** |
| `weekly-recheck.mjs` | `weekly.yml` | — | — | **NO TEST** |
| `weekly.mjs` | `update.yml` | — | — | **NO TEST** |
| `sources/fallback.mjs` | lib (`update.mjs`) | `backup-sources-test` | — | Covered |
| `sources/showdown-ots.mjs` | lib (`update.mjs`) | `backup-sources-test` | — | Covered |
| `sources/victoryroad.mjs` | lib (`update.mjs`) | `backup-sources-test` | — | Covered |

---

## 3. Top 10 Most Important Gaps for Launch Week (Tue Dec 1 + Reg M-D Switch)

1. **`perf.mjs` (`NO TEST`, `update.yml`):** Feed a fixture `limitless.json` + `ladder`/`opgg` + `reg.json` (both normal Reg M-C and empty Reg M-D day-1) and assert `out/perf.json` carries valid `reg`, finite `adj` scores, and never writes `NaN` or drops `reg` on 0-team day 1.
2. **`reg.mjs` (`NO TEST`, `update.yml`):** Run with fake clocks before and after `2026-12-02T02:00:00Z` (Reg M-C → Reg M-D boundary) and assert `out/reg.json` switches `id`, `name`, `start`, and `end` cleanly without corrupting prior fields.
3. **`scrub-names.mjs` + `pid.mjs` (`NO TEST` in `test.yml`, `update.yml` — privacy):** Wire `experiments/m19-privacy-test.mjs` / `app/test/player-fields.mjs` into `test.yml` and assert injected real player names/handles in `limitless.json`, `events.json`, `official.json`, and `teams.json` are stripped or hashed to anonymous `pid`s with 0 leaks.
4. **`ratings-snapshot.mjs` (`NO TEST`, `update.yml`):** Run on a scratch `out/` across a regulation switch and assert `out/ratings_log.json` tags each day with the active `reg`, never overwrites prior days, and handles 0-team day 1 without crashing or writing `NaN`.
5. **`events.mjs` (`NO TEST`, `update.yml`):** Feed sample Limitless + official event fixtures (including 0 events on Reg M-D day 1) and assert `out/events.json` filters by active regulation, sorts newest-first, contains 0 player names, and preserves valid ISO dates.
6. **`weekly.mjs` (`NO TEST`, `update.yml`):** Feed a 7-day `ratings_log.json` and a 0-day Reg M-D day-1 log and assert `out/weekly.json` produces bounded biggest-movers without `NaN`/`Infinity` and degrades cleanly to an empty-week object on day 1.
7. **`ladder.mjs` + `opgg.mjs` (`NO TEST`, `update.yml`):** Hit a local stub HTTP server returning valid HTML/JSON, HTTP 500, and truncated payloads, and assert both parse active-reg usage cleanly on success and preserve the previous `out/meta_ladder.json` / `out/meta_ingame.json` (with `skip` stamp) on outage.
8. **`names.mjs` (`NO TEST` in `test.yml`, imported by 8 daily scripts):** Wire `experiments/canon-test.mjs` into `test.yml` and assert Reg M-D additions (Mega forms, Tatsugiri/Dondozo/regional forms, apostrophes like `Farfetch’d`) canonicalize identically across Limitless, Showdown, and official inputs.
9. **`practice.mjs` (`NO TEST` in `test.yml`, `update.yml`):** Wire `experiments/practice-check.mjs` into `test.yml` and assert `out/practice.json` generates valid puzzles on Reg M-C and exits cleanly with a valid empty/fallback structure on 0-team Reg M-D day 1.
10. **`watchdog.mjs` (`NO TEST` in `test.yml`, `watchdog.yml`):** Wire `experiments/watchdog-test.mjs` into `test.yml` so launch-week outage alerting is verified on every code push instead of only when an outage happens.

---

## Commands Run

1. `git fetch origin alt/hh-launch6 main && git checkout -B alt/gemini-job128 origin/alt/hh-launch6` → `Switched to a new branch 'alt/gemini-job128'` (`fb844d80`)
2. Inline Node coverage script scanning `.github/workflows/test.yml` (166 test files), `app/src/v2/pages/*.js` (52 files), root `*.mjs` (44 files), and `sources/*.mjs` (3 files) → `exit=0`
3. Inline Node inspection of the 8 helper page files + `app/test/share-fz.mjs`, `experiments/fetch-limits-test.mjs`, `experiments/md-day-one-test.mjs` → `exit=0`
4. `TZ=America/New_York date '+%a %b %e, %Y, %l:%M %p %Z'` → `Sun Nov 29, 2026,  2:29 AM EST`
