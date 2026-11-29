# Kip Job 113 — `launch-preflight.mjs` on `origin/main` Real Data (`alt/gemini-job113`)

- **Date:** Sun Nov 29, 2026, ~12:48 AM EST (`2026-11-29T05:48Z`)
- **Data checked:** `origin/main` (`c4195282`) — real `out/` as of today's daily update (`87cebcc3`, `2026-11-28 17:54:14 +0000`)
- **Preflight script:** `experiments/launch-preflight.mjs` from `origin/alt/hh-launch6` (`a3cb5bb3`)
- **Browser check note:** Per standing rule, this machine cannot run `node public-site.mjs` (Playwright/Chromium stalls here). Instead, we built the public files with node-only `node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` into `app/dist/` and ran `node experiments/launch-preflight.mjs --skip-build --site-dir=<scratch>/app/dist`. **Full `node experiments/launch-preflight.mjs` (running `public-site.mjs` + static render) needs a browser check: HH/Maggi.**

## Headline Verdict (What Tue Dec 1 at 10:00 AM ET Will Look Like)

1. **`0` STALE `out/*.json` files right now (`25/25` checked files `OK`)** — checked (ran `launch-preflight.mjs` against `origin/main` `c4195282`). Every daily file was refreshed by `.github/workflows/update.yml` at `2026-11-28 17:54:14 +0000` (`87cebcc3`, ~12.0h old at run time).
2. **1 WARNING (not NO-GO):** `out/post.json` gift list `checked` is `2026-11-18` (`11.1d / 267.4h` old; `> 7d`). This will remain a warning until HH updates `app/src/data/post.js` (per Job 101: drop expired `LA1CTRA1N1NG27` and bump `checked`).
3. **1 NO-GO artifact of `--skip-build --site-dir=app/dist` only:** `stray file in site/: v2.js.map`. `app/build.mjs` writes `app/dist/v2.js.map` for local debugging, while `public-site.mjs` strips `*.map` when assembling `site/`. On a real `node experiments/launch-preflight.mjs` run (via `public-site.mjs`), `v2.js.map` is not copied into `site/`, so the preflight verdict on today's data would be **GO** (with the 1 `post.json` gift-list warning).
4. **Watch item for Tue 10:00 AM ET (`15:00Z`):** `out/history.json` is the closest file to its freshness cap (`41.8h / 48h`, dated `2026-11-27`, last committed in `580b7fbd` at `2026-11-28 13:04:37 +0000`). Because `history.json` is dated by the newest finished tournament day (`YYYY-MM-DD`), if no new finished tournament lands on Monday `2026-11-30` before the Tuesday morning `update.yml` run, `history.json` could approach or cross 48h on Tuesday morning. All other daily files use the `update.yml` run timestamp and will be ~3–4h old at 10:00 AM ET after the 7:00 AM ET / `12:00Z` daily update.

---

## Full Verbatim Output of `launch-preflight.mjs`

Ran in a detached worktree of `origin/main` (`c4195282`) with `origin/alt/hh-launch6` (`a3cb5bb3`) `experiments/launch-preflight.mjs`:

```text
1. Build skipped (--skip-build); checking /tmp/kip-j113-run/app/dist
2. Checking public site files ...
   robots.txt: checked
   sitemap.xml: 369 URLs (0 missing)
   _headers CSP: 374 HTML files checked (0 without CSP, 0 missing inline script hashes)
   stray files check: 1 found
3. Checking out/*.json freshness (age in hours vs health.mjs limits) ...
   limitless.json         2026-11-28T17:47:17     12.0h / 48h     OK
   meta_tour.json         2026-11-28T17:47:17     12.0h / 48h     OK
   teams.json             2026-11-28T17:47:17     12.0h / 48h     OK
   matches.json           2026-11-28T17:47:19     12.0h / 48h     OK
   history.json           2026-11-27              41.8h / 48h     OK
   model.json             2026-11-28T17:49:00     12.0h / 48h     OK
   meta_ingame.json       2026-11-17T11:25:13    282.4h / paused  OK
   meta_ladder.json       2026-10                677.8h / 960h    OK
   events.json            2026-11-28T17:47:25     12.0h / 72h     OK
   official.json          2026-11-28T17:47:23     12.0h / 72h     OK
   perf.json              2026-11-28              17.8h / 48h     OK
   practice.json          2026-11-28T17:43:11     12.1h / 96h     OK
   replays.json           2026-11-28T17:40:51     12.1h / 96h     OK
   replays_bo3.json       2026-11-28T17:43:08     12.1h / 96h     OK
   weekly.json            2026-11-28T17:47:25     12.0h / 48h     OK
   calendar.json          2026-11-28              17.8h / 72h     OK
   track.json             2026-11-28T17:54:12     11.9h / 48h     OK
   sources.json           2026-11-28T17:50:50     12.0h / 48h     OK
   crosscheck.json        2026-11-28T17:53:58     11.9h / 48h     OK
   ratings_log.json       2026-11-28T17:54:03     11.9h / 48h     OK
   scoreboard.json        2026-11-28T17:54:12     11.9h / 72h     OK
   reg.json               2026-11-28              17.8h / 48h     OK
   regstate.json          2026-11-28T17:53:58     11.9h / 48h     OK
   post.json              2026-11-28T17:47:27     12.0h / 48h     OK
   WARNING: out/post.json gift list checked 2026-11-18 (11.1d / 267.4h old; > 7d)
   split/index.json       2026-11-28T17:54:13     11.9h / 48h     OK
   model_shadow.json      2026-11-28T17:49:00     12.0h / info
   shadow_scoreboard.json 2026-11-28T12:57:13     16.9h / info

Reasons:
  - stray file in site/: v2.js.map
NO-GO (1 issue)
```

---

## Every `out/*.json` File on `origin/main` (`c4195282`): Last Commit & Writer

Checked via `git log -n 1 --format="%h | %ai | %s" -- out/<file>` on `origin/main`:

| File | Preflight Status | Age / Cap | Last `origin/main` Commit | Last Updated (UTC) | Workflow / Writer |
|---|---|---:|---|---|---|
| `limitless.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`update.mjs`) |
| `meta_tour.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`update.mjs`) |
| `teams.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`update.mjs`) |
| `matches.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`update.mjs`) |
| `history.json` | OK (closest to cap) | 41.8h / 48h | `580b7fbd` | `2026-11-28 13:04:37 +0000` | `update.yml` (`update.mjs`; dated by newest tournament day `2026-11-27`) |
| `model.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`model.mjs` + `six.mjs` + `mu.mjs`) |
| `meta_ingame.json` | OK (paused) | 282.4h / paused | `9f93e296` | `2026-11-17 11:25:13 +0000` | `update.yml` (`update.mjs` — paused on HOME/in-game freeze) |
| `meta_ladder.json` | OK | 677.8h / 960h | `9f93e296` | `2026-11-17 11:25:21 +0000` | `update.yml` / Smogon monthly (`2026-10`; refreshes early each month) |
| `events.json` | OK | 12.0h / 72h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`update.mjs` + `ckwin`) |
| `official.json` | OK | 12.0h / 72h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`official.mjs`) |
| `perf.json` | OK | 17.8h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`perf.mjs`) |
| `practice.json` | OK | 12.1h / 96h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`replays.mjs` / `practice`) |
| `replays.json` | OK | 12.1h / 96h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`replays.mjs`) |
| `replays_bo3.json` | OK | 12.1h / 96h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`replays.mjs`) |
| `weekly.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`weekly.mjs`) |
| `calendar.json` | OK | 17.8h / 72h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`calendar.mjs`) |
| `track.json` | OK | 11.9h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`track.mjs`) |
| `sources.json` | OK | 12.0h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`sources.mjs`) |
| `crosscheck.json` | OK | 11.9h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`crosscheck.mjs`) |
| `ratings_log.json` | OK | 11.9h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`ratings-log.mjs`) |
| `scoreboard.json` | OK | 11.9h / 72h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`scoreboard.mjs`) |
| `reg.json` | OK | 17.8h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`reg.mjs`) |
| `regstate.json` | OK | 11.9h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`regstate.mjs`) |
| `post.json` | OK (1 WARN) | 12.0h / 48h (`checked` 11.1d) | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`post-news.mjs`; `checked` bumped manually in `app/src/data/post.js`) |
| `split/index.json` | OK | 11.9h / 48h | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`split-docs.mjs`) |
| `model_shadow.json` | info | 12.0h / info | `87cebcc3` | `2026-11-28 17:54:14 +0000` | `update.yml` (`MODEL_SHADOW=1 node model.mjs`) |
| `shadow_scoreboard.json` | info | 16.9h / info | `580b7fbd` | `2026-11-28 13:04:37 +0000` | `update.yml` (`shadow-scoreboard.mjs`; appends when new post-model games arrive) |
| `info.json` | (not in preflight) | — | `580b7fbd` | `2026-11-28 13:04:37 +0000` | `update.yml` |
| `monthly.json` | (not in preflight) | — | `9f93e296` | `2026-11-17 11:25:21 +0000` | `monthly.yml` |
| `official_compare.json` | (not in preflight) | — | `aea648c1` | `2026-11-26 11:51:53 +0000` | `update.yml` (`official.mjs` when official events change) |
| `post-suggest.json` | (not in preflight) | — | `b7d60ef3` | `2026-11-27 07:19:24 +0000` | `update.yml` (`post-news.mjs` gift suggestions) |
| `recheck.json` | (not in preflight) | — | `c7a2c3a2` | `2026-11-22 12:12:08 +0000` | Weekly settings re-check workflow (`2026-11-22`) |
| `skips.json` | (not in preflight) | — | `9f93e296` | `2026-11-17 11:25:21 +0000` | `update.yml` (`skip.mjs` — untouched since Nov 17 because no step skipped) |

---

## Commands Run

1. `timeout 300 node "$SCR/app/build.mjs" --v2 --split --split-routes --item-files --art=art/ --public --no-static` → `exit=0`, last line: `built dist/v2.html (875 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
2. `timeout 300 node "$SCR/experiments/launch-preflight.mjs" --skip-build --site-dir="$SCR/app/dist"` → `exit=1` (sole reason: `stray file in site/: v2.js.map`, which only exists in `app/dist/` and is stripped by `public-site.mjs`), last line: `NO-GO (1 issue)`
3. Full `node experiments/launch-preflight.mjs` (without `--skip-build`) → **needs a browser check: HH/Maggi**.
