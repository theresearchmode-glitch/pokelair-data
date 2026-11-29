# Kip Job 194 — Main Merge Prep (`alt/gemini-mainprep194`)

- **Date / time:** Sun Nov 29, 11:55 AM EST 2026 (`TZ=America/New_York date`)
- **Branch pushed:** `alt/gemini-mainprep194` (pushed with `[skip ci]`; neither `main` nor `claude/design6` touched).
- **Parents merged onto `origin/main` (`12280722d`):**
  1. `origin/claude/design6` (`fa37317d2`, batch 8) → merge commit `796aeadd4` (2 conflicting files / 3 hunks resolved per Job 183 sheet).
  2. `origin/alt/hh-homescreen` (`7720f8dfc`, batch 9 + R1–R5 fixes + Kip 192/193) → merge commit `c2959a25d` (**0 conflicts**, clean auto-merge).

---

## Proof Checks (`checked`)

- `git diff origin/main HEAD -- out/ | wc -l` → **`0`** (`out/` is 100% `origin/main`)
- `git diff origin/main HEAD -- data/ | wc -l` → **`0`** (`data/` is 100% `origin/main`)
- `git grep -nE "^(<<<<<<<|=======|>>>>>>>)" -- .github/ app/ | wc -l` → **`0`** (no conflict markers remain)
- `timeout 300 node experiments/syntax-check.mjs` → `exit=0`, **`syntax-check: all 411 scripts parse`**
- `timeout 300 node experiments/gift-set-sheet-test.mjs` → `exit=0`, **`gift-set-sheet-test: all passed`**
- Browser / `public-site.mjs` / `v2-minors` checks: `not checked — needs a browser check: HH/Maggi/Sky`.

---

## Resolved Hunks Verbatim (`checked`)

### 1. `.github/workflows/test.yml` — Hunk 1 (lines 4–7, `on.push.paths` union = 126 unique paths)
```yaml
    # page code, plus the data and model the page reads (a bad day of data can break it too), plus the replay parser
    paths: ['app/**', 'app/test/seo-check.mjs', 'out/**', 'model.mjs', 'model-settings.json', 'experiments/score-ebfix-lock-test.mjs', 'pilot.mjs', 'replays.mjs', 'official.mjs', 'experiments/replays-test.mjs', 'experiments/no-rk9-test.mjs', 'scrub-names.mjs', 'weekly.mjs', 'perf.mjs', 'experiments/static-pages-test.mjs', 'experiments/post-data-test.mjs', 'experiments/post-news-test.mjs', 'post-news.mjs', 'experiments/plan-cache-test.mjs', 'experiments/*-check.mjs', 'experiments/suggest-audit.mjs', 'experiments/lead-logic.mjs', 'experiments/sync-logic.mjs', 'experiments/typing-sync.mjs', 'experiments/sync-quiet.mjs', 'experiments/build-logic.mjs', 'experiments/fields-audit.mjs', 'experiments/suggest-gaps.mjs', 'experiments/gen-move-meta.mjs', 'experiments/golden.mjs', 'experiments/accuracy-gate.mjs', 'experiments/accuracy-baseline.json', 'experiments/walk-forward.mjs', 'experiments/board.mjs', 'experiments/same-grade.mjs', 'experiments/rules-fixes-test.mjs', 'experiments/apply-dec2-patch.mjs', 'experiments/apply-dec2-patch-test.mjs', 'experiments/host-wrapper-test.mjs', 'experiments/podium-cover-test.mjs', 'experiments/mega-calc-crosscheck.mjs', 'experiments/public-build-test.mjs', 'experiments/pokemon-pages-test.mjs', 'experiments/feedback-worker-test.mjs', 'experiments/feedback-guard-test.mjs', 'worker/**', 'wrangler.toml', 'experiments/security-csp-test.mjs', '.github/workflows/test.yml', 'package.json', 'package-lock.json', 'experiments/strength-invariants.mjs', 'experiments/a11y-code.mjs', 'regulation.json', 'formats.mjs', 'reg.mjs', 'reg-guard.mjs', 'reg-stamp.mjs', 'regstate.mjs', 'sources.mjs', 'names.mjs', 'practice.mjs', 'crosscheck.mjs', 'update.mjs', 'health.mjs', 'experiments/reg-*.mjs', 'experiments/date-switch-test.mjs', 'experiments/md-day-one-test.mjs', 'experiments/freshness-test.mjs', 'experiments/bo3-tagging-test.mjs', 'experiments/shadow-model-test.mjs', 'experiments/dec2-landing-fixes-test.mjs', 'ratings-snapshot.mjs', 'experiments/md-switch-data-gaps-test.mjs', 'experiments/news-freshness-test.mjs', 'experiments/quiet-launch-alarms-test.mjs', 'md-watch.mjs', 'experiments/backup-sources-test.mjs', 'public-site.mjs', 'split-docs.mjs', 'experiments/public-site-test.mjs', 'sources/**', 'experiments/count-worker-test.mjs', 'experiments/teamcheck-count-test.mjs', 'experiments/privacy-public-test.mjs', 'experiments/turnstile-page-test.mjs', 'experiments/pub-links-test.mjs', '*.mjs', 'experiments/syntax-check.mjs', 'experiments/post-news-ran-test.mjs', 'experiments/merge-gate-test.mjs', 'docs/rebuild/merge-check.sh', 'docs/rebuild/pre-push-hook.sh', 'experiments/replays-outage-test.mjs', 'experiments/fetch-limits-test.mjs', 'experiments/health-md-switch-test.mjs', 'experiments/stale-date-test.mjs', 'calendar.mjs', 'experiments/fields-audit-dec2-test.mjs', 'experiments/text-on-decor-test.mjs', 'experiments/box-dl-a11y-test.mjs', 'experiments/receipt-scale-test.mjs', 'experiments/md-countdown-test.mjs', 'experiments/health-official-empty-test.mjs', 'experiments/model-fixes-test.mjs', 'experiments/model-leak-test.mjs', 'experiments/launch-preflight.mjs', 'experiments/launch-preflight-test.mjs', 'experiments/reg-strings-test.mjs', 'experiments/fetch-ps-raw.mjs', 'experiments/fetch-ps-raw-test.mjs', 'experiments/day-one-pages-test.mjs', 'experiments/public-link-asset-test.mjs', 'experiments/sitemap-seo-test.mjs', 'experiments/home-screen-test.mjs', 'experiments/md-dayone-pages-test.mjs', 'experiments/helper-modules-test.mjs', 'experiments/team-roundtrip-test.mjs', 'experiments/jsonld-test.mjs', 'experiments/pokemon-desc-test.mjs', 'experiments/m19-privacy-test.mjs', 'experiments/canon-test.mjs', 'experiments/watchdog-test.mjs', 'experiments/events-smoke-test.mjs', 'experiments/weekly-smoke-test.mjs', 'experiments/practice-smoke-test.mjs']
  workflow_dispatch:
  # Nov 9: commits made by GitHub's own jobs (the daily data, the weekly re-check, the monthly check) never trigger a push run
```

### 2. `.github/workflows/test.yml` — Hunk 2 (lines 144–166, `code-tests` union + auto-merged `gift-set-sheet-test.mjs`)
```yaml
      - run: node experiments/reg-strings-test.mjs
      - run: node experiments/fetch-ps-raw-test.mjs
      - run: node experiments/day-one-pages-test.mjs
      - run: node experiments/md-dayone-pages-test.mjs
      - run: node experiments/helper-modules-test.mjs
      - run: node experiments/jsonld-test.mjs
      - run: node experiments/gift-set-sheet-test.mjs
      - run: node experiments/pokemon-desc-test.mjs
      - run: node experiments/m19-privacy-test.mjs
      - run: node experiments/canon-test.mjs
      - run: node experiments/watchdog-test.mjs
      - run: node experiments/events-smoke-test.mjs
      - run: node experiments/weekly-smoke-test.mjs
      - run: node experiments/practice-smoke-test.mjs
      # Dec 2 switch (Nov 24): regulation profile, date-based switch, never mixed (formats), the switch-day guard, and M-D day one
      - run: node experiments/reg-profile-test.mjs

      - run: node experiments/reg-switch-test.mjs
      - run: node experiments/no-rk9-test.mjs
      - run: node experiments/date-switch-test.mjs
      - run: node experiments/syntax-check.mjs
      - run: node experiments/model-fixes-test.mjs
      - run: node experiments/model-leak-test.mjs
```

### 3. `app/test/v2-minors.mjs` — Hunk 1 (lines 668–670, `design6` wording kept)
```js
       short-pages rule (Sim, Nov 19), so the limit follows the approved copy */
    ok(!tb.length && scr <= 8.05, `HQ Tools (Sim, Nov 28: option D; one rack everywhere since Nov 26): at every width 320-1440 the tools are two families of six slips, Play (Damage Calculator, Battle, Team Preview Practice, Speed Tiers, Type Chart, Winning Teams) and Read (Ratings, Archetypes, Winning Cores, Popular Sets, Events, How We Calculate), each 44px+ with its name inside, every tool on screen; phone Home at 390 is ${scr} screens (8.05 at most since Nov 29, HH under design authority: real news headlines vary by about 0.1 screen; before that 7.95: Sim OK Nov 22, 2:50 PM, Top 10 strip +422 px; Nov 26, Sim: +0.05 for the footer's copyright line; Nov 26, Sim: 7.95, the Preview-only data note over Final 3's hero)${tb.length ? ': ' + tb.join(' | ').slice(0, 700) : ''}`); }

```

---

## `git diff --stat origin/main...alt/gemini-mainprep194` (before adding this report)

```text
 .github/workflows/test.yml                         |  26 +-
 app/build.mjs                                      |  39 ++-
 app/parts-v2.json                                  |   4 +-
 app/pokemon-desc.mjs                               | 217 ++++++++++++
 app/public-jsonld.mjs                              |  48 ++-
 app/shared/pub-paths.json                          |   3 +-
 app/src/app/01-state.js                            |   2 +-
 app/src/app/02-set-data.js                         |   2 +-
 app/src/app/06-helpers.js                          |   2 +-
 app/src/app/08-render-all.js                       |   2 +-
 app/src/app/15-visual-helpers.js                   |   2 +-
 app/src/app/19-showdown-paste.js                   |  51 ++-
 app/src/app/21-sets.js                             |   2 +-
 app/src/app/24-sheet-data.js                       |   2 +-
 app/src/app/28-home.js                             |   2 +-
 app/src/app/30-saved-data.js                       |   4 +-
 app/src/app/44-share-card.js                       |   2 +-
 app/src/app/45-team-links.js                       |   6 +-
 app/src/app/60-concept-h.js                        |   6 +-
 app/src/app/61-concept-h-pages.js                  |   2 +-
 app/src/app/63-method.js                           |   2 +-
 app/src/app/63-weekly.js                           |   4 +-
 app/src/app/66-extras-b.js                         |   2 +-
 app/src/app/74-arena.js                            |   2 +-
 app/src/body.html                                  |   2 +-
 app/src/v2/css/battle-target.css                   |   3 +
 app/src/v2/css/components.css                      |   2 +-
 app/src/v2/css/infosheet.css                       |  10 +
 app/src/v2/css/install.css                         |  28 ++
 app/src/v2/css/kit.css                             |   6 +
 app/src/v2/css/pages.css                           |  49 ++-
 app/src/v2/css/plot.css                            |   5 +-
 app/src/v2/css/pubhome-f3.css                      |   5 +-
 app/src/v2/css/ratings.css                         |   7 +
 app/src/v2/css/sd-postroom.css                     |  20 +-
 app/src/v2/css/shell.css                           |   6 +
 app/src/v2/css/sugs.css                            |   7 +-
 app/src/v2/css/team-frame.css                      |   3 +
 app/src/v2/pages/battle-target.js                  |   2 +-
 app/src/v2/pages/calc-plot.js                      |   1 +
 app/src/v2/pages/calc.js                           |   1 +
 app/src/v2/pages/events.js                         |  15 +-
 app/src/v2/pages/home.js                           |   4 +-
 app/src/v2/pages/infosheet.js                      |  12 +-
 app/src/v2/pages/install.js                        |  41 +++
 app/src/v2/pages/method.js                         |   2 +-
 app/src/v2/pages/pokemon.js                        |   4 +-
 app/src/v2/pages/postroom.js                       |  14 +-
 app/src/v2/pages/practice.js                       |   2 +-
 app/src/v2/pages/sets.js                           |   3 +-
 app/src/v2/pages/share-slab.js                     |   3 +-
 app/src/v2/pages/speed.js                          |   8 +-
 app/src/v2/pages/team.js                           |   9 +-
 app/src/v2/pages/thisweek.js                       |   2 +-
 app/src/v2/pages/track.js                          |   5 +-
 app/src/v2/pages/usage.js                          |   2 +-
 app/src/v2/pages/winning.js                        |   2 +-
 app/src/v2/shell.js                                |  23 +-
 app/test/behaviour/A-team.mjs                      |   2 +-
 app/test/v2-minors.mjs                             |   3 +-
 docs/rebuild/dos-github-launch-prompt.md           |  35 ++
 docs/rebuild/home-screen-steps-draft.md            |  94 +++++
 docs/rebuild/launch-day-runbook-dec1.md            |  43 ++-
 docs/rebuild/md-start-night-plan.md                |  29 +-
 docs/rebuild/preview-kit/README.md                 |   1 +
 docs/rebuild/preview-kit/rebuild-preview.sh        |   2 +-
 docs/rebuild/runbook-dec2.md                       |  18 +-
 docs/rebuild/seo-titles-draft.md                   |   1 +
 docs/rebuild/test-runs/kip-job103-preflight.md     |  37 ++
 docs/rebuild/test-runs/kip-job106-reg-strings.md   |  61 ++++
 docs/rebuild/test-runs/kip-job107-fetch-ps-raw.md  |  35 ++
 .../test-runs/kip-job112-gen-move-meta-order.md    |  28 ++
 .../rebuild/test-runs/kip-job117-day-one-guards.md |  28 ++
 docs/rebuild/test-runs/kip-job126-pokemon-desc.md  |  46 +++
 .../test-runs/kip-job126c-public-build-fix.md      |  40 +++
 docs/rebuild/test-runs/kip-job127-jsonld-fixes.md  |  19 ++
 .../test-runs/kip-job129-cheap-test-gaps.md        |  44 +++
 .../test-runs/kip-job130-sky-md-dayone-fixes.md    |  31 ++
 .../test-runs/kip-job131-track-last-null.md        |  20 ++
 .../test-runs/kip-job145-md-night-rehearsal.md     |  47 +++
 .../test-runs/kip-job146-apply-patch-json.md       |  42 +++
 .../test-runs/kip-job173-home-screen-report.md     |  59 ++++
 docs/rebuild/test-runs/sky-s4-roundtrip.md         | 183 ++++++++++
 docs/rebuild/test-runs/sky-s6-link-asset-check.md  | 187 ++++++++++
 experiments/apply-dec2-patch-test.mjs              |  49 +++
 experiments/apply-dec2-patch.mjs                   | 160 +++++++--
 experiments/day-one-pages-test.mjs                 | 141 ++++++++
 experiments/events-smoke-test.mjs                  |  86 +++++
 experiments/fetch-ps-raw-test.mjs                  |  86 +++++
 experiments/fetch-ps-raw.mjs                       |  81 +++++
 experiments/gen-move-meta.mjs                      |  31 +-
 experiments/gift-set-sheet-test.mjs                |  91 +++++
 experiments/helper-modules-test.mjs                | 154 +++++++++
 experiments/home-screen-test.mjs                   | 191 +++++++++++
 experiments/jsonld-test.mjs                        | 177 +++++-----
 experiments/launch-preflight-test.mjs              | 127 +++++++
 experiments/launch-preflight.mjs                   | 276 +++++++++++++++
 experiments/md-dayone-pages-test.mjs               | 152 +++++++++
 experiments/md-night-rehearsal.mjs                 | 219 ++++++++++++
 experiments/pokemon-desc-test.mjs                  | 126 +++++++
 experiments/practice-smoke-test.mjs                |  66 ++++
 experiments/public-link-asset-test.mjs             | 343 +++++++++++++++++++
 experiments/public-site-test.mjs                   |   2 +-
 experiments/reg-strings-test.mjs                   |  88 +++++
 experiments/sitemap-seo-test.mjs                   | 115 +++++++
 experiments/team-roundtrip-test.mjs                | 378 +++++++++++++++++++++
 experiments/weekly-smoke-test.mjs                  |  78 +++++
 public-site.mjs                                    |  23 +-
 108 files changed, 4854 insertions(+), 263 deletions(-)
```
