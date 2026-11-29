# Kip Job 122 — Launch-Morning Go/No-Go on `origin/alt/main-launch3` (`alt/gemini-job122`)

- **Date:** Sun Nov 29, 2026, ~1:46 AM EST (`2026-11-29T06:46Z`)
- **Code + data tested:** Fresh detached worktree of `origin/alt/main-launch3` (`e0d3f5a5`) with `experiments/launch-preflight.mjs` and `experiments/launch-preflight-test.mjs` copied from `origin/alt/hh-launch6` (`1dc87cbf`).
- **Browser check note:** Per standing rule, this machine cannot run `node public-site.mjs` (Playwright/Chromium stalls here). Built with node-only `node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` into `app/dist/`, then ran `launch-preflight.mjs --skip-build` both before and after removing `v2.js.map` (which `public-site.mjs` strips when assembling `site/`). **Full `node experiments/launch-preflight.mjs` (running `public-site.mjs` + static prerender) needs a browser check: HH/Maggi.**

## Verdict: **GO** (`0` STALE, `0` CSP gaps, `369/369` sitemap URLs)

1. **With `v2.js.map` removed (matching `public-site.mjs` `site/`):** **`GO` (`exit=0`)**.
2. **With raw `app/dist/` (`--skip-build`):** `NO-GO (1 issue)` solely for `stray file in site/: v2.js.map` (stripped by `public-site.mjs` in real runs).
3. **Only remaining warning (not NO-GO):** `WARNING: out/post.json gift list checked 2026-11-18 (11.2d / 268.4h old; > 7d)`. Because `e0d3f5a5` already has `checked: '2026-11-29T04:53:22Z'` in `app/src/data/post.js`, **the very next daily `update.yml` run (`post-news.mjs`, 09:07 UTC / 4:07 AM ET) will refresh `out/post.json` and clear this warning before launch.**
4. **Watch item:** `out/history.json` is `42.8h / 48h` (dated `2026-11-27`, newest tournament day); refreshed automatically by `update.yml` (`update.mjs`) once a new tournament day finishes.
5. `experiments/launch-preflight-test.mjs` on `e0d3f5a5`: **`launch-preflight-test: ALL PASSED` (`exit=0`)**.

---

## Full Verbatim Output (`launch-preflight.mjs --skip-build` on `e0d3f5a5`)

```text
1. Build skipped (--skip-build); checking /tmp/kip-j122-wt/app/dist
2. Checking public site files ...
   robots.txt: checked
   sitemap.xml: 369 URLs (0 missing)
   _headers CSP: 374 HTML files checked (0 without CSP, 0 missing inline script hashes)
   stray files check: 1 found
3. Checking out/*.json freshness (age in hours vs health.mjs limits) ...
   limitless.json         2026-11-28T17:47:17     13.0h / 48h     OK
   meta_tour.json         2026-11-28T17:47:17     13.0h / 48h     OK
   teams.json             2026-11-28T17:47:17     13.0h / 48h     OK
   matches.json           2026-11-28T17:47:19     13.0h / 48h     OK
   history.json           2026-11-27              42.8h / 48h     OK
   model.json             2026-11-28T17:49:00     13.0h / 48h     OK
   meta_ingame.json       2026-11-17T11:25:13    283.3h / paused  OK
   meta_ladder.json       2026-10                678.8h / 960h    OK
   events.json            2026-11-28T17:47:25     13.0h / 72h     OK
   official.json          2026-11-28T17:47:23     13.0h / 72h     OK
   perf.json              2026-11-28              18.8h / 48h     OK
   practice.json          2026-11-28T17:43:11     13.0h / 96h     OK
   replays.json           2026-11-28T17:40:51     13.1h / 96h     OK
   replays_bo3.json       2026-11-28T17:43:08     13.0h / 96h     OK
   weekly.json            2026-11-28T17:47:25     13.0h / 48h     OK
   calendar.json          2026-11-28              18.8h / 72h     OK
   track.json             2026-11-28T17:54:12     12.9h / 48h     OK
   sources.json           2026-11-28T17:50:50     12.9h / 48h     OK
   crosscheck.json        2026-11-28T17:53:58     12.9h / 48h     OK
   ratings_log.json       2026-11-28T17:54:03     12.9h / 48h     OK
   scoreboard.json        2026-11-28T17:54:12     12.9h / 72h     OK
   reg.json               2026-11-28              18.8h / 48h     OK
   regstate.json          2026-11-28T17:53:58     12.9h / 48h     OK
   post.json              2026-11-28T17:47:27     13.0h / 48h     OK
   WARNING: out/post.json gift list checked 2026-11-18 (11.2d / 268.4h old; > 7d)
   split/index.json       2026-11-28T17:54:13     12.9h / 48h     OK
   model_shadow.json      2026-11-28T17:49:00     13.0h / info
   shadow_scoreboard.json 2026-11-28T12:57:13     17.8h / info

Reasons:
  - stray file in site/: v2.js.map
NO-GO (1 issue)
```

After `rm -f app/dist/v2.js.map` (matching `public-site.mjs`):
```text
   WARNING: out/post.json gift list checked 2026-11-18 (11.2d / 268.4h old; > 7d)
   split/index.json       2026-11-28T17:54:13     12.9h / 48h     OK
   model_shadow.json      2026-11-28T17:49:00     13.0h / info
   shadow_scoreboard.json 2026-11-28T12:57:13     17.8h / info
GO
```

## Commands Run

1. `timeout 300 node "$SCR/app/build.mjs" --v2 --split --split-routes --item-files --art=art/ --public --no-static` → `exit=0`, last line: `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
2. `timeout 300 node "$SCR/experiments/launch-preflight.mjs" --skip-build --site-dir="$SCR/app/dist"` (raw `app/dist`) → `exit=1`, last line: `NO-GO (1 issue)` (`v2.js.map` only)
3. `rm -f "$SCR/app/dist/v2.js.map" && timeout 300 node "$SCR/experiments/launch-preflight.mjs" --skip-build --site-dir="$SCR/app/dist"` → `exit=0`, last line: `GO`
4. `(cd "$SCR" && timeout 300 node experiments/launch-preflight-test.mjs)` → `exit=0`, last line: `launch-preflight-test: ALL PASSED`
5. Full `node experiments/launch-preflight.mjs` (via `public-site.mjs`) → **needs a browser check: HH/Maggi**.
