# Maggi M19 — Privacy: drop `pk` from `out/official.json`, expand `scrub-names.mjs`, run `no-names.mjs` in `update.yml` (audit L-8)

- **Time:** Sat Nov 28 08:37:30 PM EST 2026
- **Branch:** `alt/maggi-m19-privacy` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `official.mjs`
  - `scrub-names.mjs`
  - `app/test/no-names.mjs`
  - `.github/workflows/update.yml`
  - `experiments/m19-privacy-test.mjs` (new fail-first test)
- **What I'd need to know that you haven't told me:** Nothing missing.

## Audit of `pk` writers and readers

Checked via `rg -n "\.pk\b|['\"]pk['\"]|\bpk:|official\.json"` across the entire repo (excluding `app/dist/` and `out/`):
- **Writers:** `official.mjs:142` (cache `data/official/<slug>.json`), `official.mjs:179` (`out/official.json`), and `scrub-names.mjs:39,57`.
- **Readers:** **Only** `official.mjs:175` (in-memory Liquipedia placement matching, reading `E.teams[].pk` from the cache) and `official.mjs:208` (`compare()`, which already falls back to `o.player` / `t.player`, the `opid` IDs). Nothing in `app/`, `public-site.mjs`, `events.mjs`, `crosscheck.mjs`, or any other script reads `pk` from `out/official.json`.

## Shipped / committed `out/*.json` files (all 16 now scanned by `scrub-names.mjs` and `no-names.mjs --out`)

Derived from `split-docs.mjs:13-17` (`DOC_SOURCES`), `public-site.mjs:48` (`perf.json`), `app/build.mjs:149`, and `official.mjs`:
1. `out/limitless.json`
2. `out/meta_tour.json`
3. `out/teams.json`
4. `out/history.json`
5. `out/model.json`
6. `out/meta_ladder.json`
7. `out/meta_ingame.json`
8. `out/events.json`
9. `out/track.json`
10. `out/practice.json`
11. `out/weekly.json`
12. `out/calendar.json`
13. `out/post.json`
14. `out/info.json`
15. `out/perf.json`
16. `out/official.json`

## Changes

1. `official.mjs:179`: omitted `pk` from `out.events[].teams[]` written to `out/official.json` (kept `t.pk` in memory for Liquipedia matching on line 175).
2. `scrub-names.mjs:53-65`: expanded the `out/` scan from 4 files to all 16 files in `SHIPPED_OUT`, and stripped `pk` keys from `out/official.json` instead of populating them.
3. `app/test/no-names.mjs:12-23`: added `--out` mode scanning all 16 `SHIPPED_OUT` files via `eachPlayer()` plus failing if any `pk` key exists in `out/official.json`.
4. `.github/workflows/update.yml:112-113`: added `node app/test/no-names.mjs --out` step right before `Commit`.

## Fail-first proof & local CI checks

- **Before fix (`ca97d056`):**
  - `node experiments/m19-privacy-test.mjs` → exit 1, `m19-privacy-test: 1 passed, 6 failed`
- **After fix:**
  - `node --check official.mjs` → exit 0
  - `node --check scrub-names.mjs` → exit 0
  - `node --check app/test/no-names.mjs` → exit 0
  - `node experiments/m19-privacy-test.mjs` → exit 0, `m19-privacy-test: 7 passed, 0 failed`
  - `node app/test/no-names.mjs` → exit 0, `no-names: 1083 player fields checked, 0 not an ID or stand-in`

## Not checked
- Live `official.mjs` network run against Victory Road / Liquipedia, or live `update.yml` workflow run (pushed with `[skip ci]` per HH's 8:32 PM rule).
