# Kip Job 89 — Parallelize `v2-checks` and `v2-checks-2` in `test.yml` (`alt/gemini-ci-split`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/alt/hh-followup` (`0f8374f3`)
- **Branch:** `alt/gemini-ci-split` (pushed **without `[skip ci]`** as requested so GitHub proves the split live)

## 1. Split Summary

- **`v2-checks`** (40 test steps, ~41 min) →
  - **`v2-checks-a`** (`new site code checks, part 1a (frozen data)`): setup + `pokemon-showdown` build + `v2-guard` + `no-names` + `--v2 --preview-data` build + **22** lighter test steps (`v2-caches` .. `podium-cover-test`, keeping `md-switch-page-gaps-test` with the `pokemon-showdown` build).
  - **`v2-checks-b`** (`new site code checks, part 1b (frozen data)`): setup + `--v2 --preview-data` build + **18** heavier test steps (`v2-q25` .. `v2-q59`, including the 1–3 min tests `v2-q47`, `v2-kob`, `v2-q52`, `v2-q59`).
- **`v2-checks-2`** (59 test steps, ~42 min) →
  - **`v2-checks-2a`** (`new site code checks, part 2a (frozen data)`): setup + `v2-guard` + `no-names` + `--v2 --preview-data` build + **40** Preview `v2.html` & doc tests (`v2-q60` .. `test-ids`).
  - **`v2-checks-2b`** (`new site code checks, part 2b — public & workers (frozen data)`): setup + **19** public-site, worker, CSP, split-routes, privacy, a11y, and saved-data tests (`v2-split` .. `v2-saved`), keeping every shared `app/dist/` build-artifact dependency in exact original order (`v2-public` → `seo-check`/`prerender-test`/`public-build-test`/`pokemon-pages-test`/`static-pages-test`, and `security-csp` build → `public-dataready-test`).
- **`needs:` references checked (`git grep -n "needs:" .github/workflows/`):** `0` references to `v2-checks` or `v2-checks-2`.

## 2. Local Verification Commands

| Command | Exit | Exact Result |
|---|---:|---|
| `ruby -ryaml -e 'YAML.load_file(".github/workflows/test.yml"); puts "YAML valid (ruby)"'` | `0` | `YAML valid (ruby)` |
| Node multiset comparison of test `run:` lines (`origin/alt/hh-followup` vs working `.github/workflows/test.yml`) | `0` | `Before test steps: v2-checks=40, v2-checks-2=59, total=99` / `After test steps: a=22, b=18, 2a=40, 2b=19, total=99` / `Multiset identical?: true (diffs=0)` |

## 3. Complete Step-to-Job Mapping (99 Test Steps)

### `v2-checks-a` (22 test steps)
| Step (`run:`) | New Job |
|---|---|
| `PAGE=app/dist/v2.html node app/test/v2-caches.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-folds.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-partial.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-redraws.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-trwarm.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-back.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-toast.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-rmjump.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-clear.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-formerr.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-pksrc.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-trkfit.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-usagepicks.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-pbppair.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node app/test/v2-q21.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/commander-test.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/score-src-test.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/unrated-test.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/md-switch-page-gaps-test.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/rank-tiebreak-test.mjs` | `v2-checks-a` |
| `PAGE=app/dist/v2.html node experiments/host-wrapper-test.mjs` | `v2-checks-a` |
| `BROWSERS=chromium PAGE=app/dist/v2.html node experiments/podium-cover-test.mjs` | `v2-checks-a` |

### `v2-checks-b` (18 test steps)
| Step (`run:`) | New Job |
|---|---|
| `PAGE=app/dist/v2.html node app/test/v2-q25.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q26.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q24.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-w5.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q31.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q32.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q33.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-arena.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q41.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q45.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q44.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q42.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q43.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q46.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q47.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-kob.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q52.mjs` | `v2-checks-b` |
| `PAGE=app/dist/v2.html node app/test/v2-q59.mjs` | `v2-checks-b` |

### `v2-checks-2a` (40 test steps)
| Step (`run:`) | New Job |
|---|---|
| `PAGE=app/dist/v2.html node app/test/v2-q60.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-swapname.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q68.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s1.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s26.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s17.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s13.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q69.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q78.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q72.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s16.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s2.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-s33.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-wnew.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q83.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q84.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q16.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q17.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q22.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q19.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q18.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q14.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-q23.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-t1rules.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-cxev.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-oddaddr.mjs` | `v2-checks-2a` |
| `LT_ALERT=1 PAGE=app/dist/v2.html node app/test/v2-longtask.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-post-doc.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-unbounded.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-sixof.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-shown-score.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-ckwin.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/v2-paste.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/share-fz.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/data-swap.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/forms-contrast.mjs` | `v2-checks-2a` |
| `PAGE=app/dist/v2.html node app/test/tap-size.mjs` | `v2-checks-2a` |
| `node app/test/tokens-doc.mjs` | `v2-checks-2a` |
| `node app/test/perf-docs.mjs` | `v2-checks-2a` |
| `node app/test/test-ids.mjs` | `v2-checks-2a` |

### `v2-checks-2b` (19 test steps)
| Step (`run:`) | New Job |
|---|---|
| `node app/build.mjs --v2 --preview-data --split && node app/test/v2-split.mjs` | `v2-checks-2b` |
| `node app/test/v2-public.mjs` | `v2-checks-2b` |
| `node app/test/seo-check.mjs` | `v2-checks-2b` |
| `node app/test/prerender-test.mjs` | `v2-checks-2b` |
| `node experiments/public-build-test.mjs` | `v2-checks-2b` |
| `node experiments/pokemon-pages-test.mjs` | `v2-checks-2b` |
| `node experiments/static-pages-test.mjs` | `v2-checks-2b` |
| `node experiments/feedback-worker-test.mjs && node experiments/feedback-guard-test.mjs` | `v2-checks-2b` |
| `node experiments/count-worker-test.mjs && node experiments/teamcheck-count-test.mjs` | `v2-checks-2b` |
| `node experiments/turnstile-page-test.mjs` | `v2-checks-2b` |
| `node experiments/pub-links-test.mjs` | `v2-checks-2b` |
| `node experiments/security-csp-test.mjs --self-test` | `v2-checks-2b` |
| `node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public && node experiments/security-csp-test.mjs` | `v2-checks-2b` |
| `node experiments/public-dataready-test.mjs` | `v2-checks-2b` |
| `node app/build.mjs --v2 --split --split-routes --one-art-size --art=../src/v2/art/ --public && node experiments/split-routes-cross-test.mjs` | `v2-checks-2b` |
| `node experiments/privacy-public-test.mjs` | `v2-checks-2b` |
| `node app/build.mjs --v2 && node experiments/v2-words.mjs` | `v2-checks-2b` |
| `node app/build.mjs --v2 --preview-data && PAGE=app/dist/v2.html node experiments/a11y-code.mjs` | `v2-checks-2b` |
| `node app/build.mjs && node app/build.mjs --v2 && node app/test/v2-saved.mjs` | `v2-checks-2b` |
