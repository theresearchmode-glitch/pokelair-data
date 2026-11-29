# NastyPlot audit guide

For: an independent coder auditing the site before its quiet launch on nastyplot.org (Sun Nov 29, 2026, evening).
Audit target: **the launch commit `c4195282` (main, Sat Nov 28, 2026)** on `main`. This guide was written from `origin/main` at
`7f9699d4` (Sat Nov 28); `c4195282` adds today's last small fixes on top (tool-slip picture stubs and long event names, a herd test,
workflow hardening, the address removal), all merged through the same checks. Paths and commands were checked against `7f9699d4`
unless marked "(not checked)"; the findings table below shows status on `c4195282`.

---

## 1. What NastyPlot is, and the scope

NastyPlot rates teams for Pokémon Champions VGC doubles. You build or paste a team of six and get a Strength Score out
of 100, plus matchups and suggestions. All of it comes from real tournament data. The site is static pages with one small
Cloudflare Worker. There are no accounts, and teams stay on the player's own device.

**In scope**
- `public-site.mjs`: builds the folder that goes to nastyplot.org (the public build, art, and `data/*.json`).
- `app/build.mjs` and its helpers in `app/` (`static-pages.mjs`, `crit-css.mjs`, `public-jsonld.mjs`, `data-docs.mjs`):
  the page build, security headers, `_redirects`, `sitemap.xml`, `robots.txt`.
- Page code: `app/src/v2/` (`shell.js`, `kit.js`, `bridge.js`, `pages/*.js`, `head.html`, `body.html`, `css/`) and the
  shared logic in `app/src/app/*.js` (for example `03-persistence.js`, `19-showdown-paste.js`, `45-team-links.js`,
  `53-feedback-data.js`).
- The Worker: `worker/feedback.mjs`, `worker/feedback-lib.mjs`, `worker/schema.sql`, and `wrangler.toml`.
- The data pipeline: `update.mjs` and the scripts that `.github/workflows/update.yml` runs (for example `scrub-names.mjs`,
  `pid.mjs`, `reg.mjs`, `replays.mjs`, `official.mjs`, `model.mjs`, `model-guard.mjs`, `perf.mjs`, `reg-guard.mjs`,
  `split-docs.mjs`, `health.mjs`). They write `out/*.json`.
- Workflows in `.github/workflows/`: `test.yml`, `update.yml`, `promote.yml`, `deploy.yml`, `practice-deploy.yml`,
  `watchdog.yml`, `weekly.yml`, `monthly.yml`, `md-watch.yml`.
- Tests: `app/test/` and the test scripts in `experiments/` that the workflows run.

**Out of scope**
- `docs/`. These are working notes. They are worth a skim for context only.
- `experiments/`, except the test scripts named in this guide or in `test.yml`.
- The data files themselves (`out/*.json`, `data/`). Audit the code that writes and reads them, not the numbers.
- The non-public build (`node app/build.mjs --v2` without `--public`). It feeds an internal preview, not nastyplot.org.

## 2. Architecture

The data job runs once a day (`update.yml`, cron `7 9 * * *` UTC, plus optional 4-hourly runs when `FAST_DATA=1`). It
pulls tournaments from the Limitless public API (`https://play.limitlesstcg.com/api` in `update.mjs`). Other inputs are
Showdown replays, official event pages (Victory Road, checked against Liquipedia), outside usage sites, and the official
in-game news feed. Player names become keyed IDs, and the job commits `out/*.json` to `main`. That commit starts
`test.yml`. Only if the whole test run passes does `promote.yml` move the `live` branch forward to that commit. Moving
`live` starts `deploy.yml`. It checks out `live`, runs `node public-site.mjs site`, deploys with wrangler to Cloudflare
Workers static assets, and smoke-tests the live address.

- **Flow:** Limitless API (+ other sources) -> `update.yml` -> `out/*.json` on `main` -> `test.yml` -> `promote.yml`
  (moves `live`, forward only) -> `deploy.yml` -> Cloudflare (static assets from `./site` + Worker `nastyplot`).
- **Static files:** pages, `v2.js`/`v2.css`, `art/`, `art-s/`, `fonts/`, `data/*.json`. These are served by the assets
  binding without running the Worker (`run_worker_first = ["/api/feedback", "/api/count"]` in `wrangler.toml`).
- **Worker** (`worker/feedback.mjs`) handles exactly two endpoints:
  - `POST /api/feedback`: anonymous feedback, guarded by Turnstile. Stores `(at, page, kind, text)` in D1 table `feedback`.
  - `POST /api/count`: body `{"k":"teamcheck"}`. Adds 1 to that day's total in D1 table `counts` (`day, k, n`). There is
    no GET, so no stats are public.
  - A daily cron (`17 7 * * *`) deletes feedback older than 180 days (`PURGE_SQL` in `feedback-lib.mjs`).
- **What is stored:** feedback date (day only), page route, kind, and scrubbed text. Daily counts.
- **What is not stored:** no IP, user agent, headers, cookies, referrer, time of day, or any ID (see the comments in
  `worker/schema.sql`). The rate limiter keys on `CF-Connecting-IP`, but only Cloudflare's limiter holds that key, for
  60 s. Feedback text has emails, phone numbers and @handles replaced before it is saved (`scrubContact`).
- **Privacy stance:** kids use the site. There are no accounts. Teams live only on the device (`localStorage`) or in a
  team code/link. The feedback form collects no name or email. Player names are never stored in the data (see section 4).

## 3. Build and run locally

Requirements: Node 22 (CI uses `actions/setup-node` with `node-version: '22'`), and Playwright Chromium. Playwright is
pinned at 1.49.1 in `package.json`. The page build also uses Chromium to snapshot the static first screen, so the build
fails without it.

```sh
npm ci && npx playwright install --with-deps chromium
cd node_modules/pokemon-showdown && node build && cd -   # needed by the logic tests in test.yml, not by the page build
```

**Public site folder** (what deploy.yml ships). This uses whatever is in `out/`:
```sh
node public-site.mjs site          # last line: "public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; ...)"
```

**UI tests use frozen data.** CI checks out the `out/` folder of commit `0c992f6977bc1cecc4e03eb269969a82b99681cf`, so a
red result means the code broke, not that the data changed:
```sh
git fetch --depth=1 origin 0c992f6977bc1cecc4e03eb269969a82b99681cf
git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/      # restore later with: git checkout HEAD -- out/
node app/build.mjs --v2 --preview-data                              # writes app/dist/v2.html
PAGE=app/dist/v2.html node app/test/v2-caches.mjs                   # one quick page test
```
(`site` and `site-test` are build output folders. Note that `public-site-test` runs on today's data, not the frozen data.)

**Main test entry points** (from `.github/workflows/test.yml`):
- Logic tests, frozen data: `node app/test/run.mjs`, then about 40 `node experiments/*.mjs` checks (for example
  `golden.mjs`, `same-grade.mjs`, `calc-check.mjs 2000`, `legality-check.mjs`, `no-rk9-test.mjs`, `syntax-check.mjs`).
- Page behaviour: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs <A-team|B-build|C-battle|D-meta-shell>`.
  WebKit runs are alert-only.
- Full quality pass: `PAGE=app/dist/v2.html node app/test/qcheck-all.mjs` (slow, about 28 min in CI).
- Page checks: many `PAGE=app/dist/v2.html node app/test/v2-*.mjs` files, plus
  `PART=<part> node app/test/v2-minors.mjs`.
- Public build, security and privacy: `app/test/no-names.mjs`, `app/test/v2-public.mjs`, `app/test/seo-check.mjs`,
  `experiments/public-build-test.mjs`, `experiments/security-csp-test.mjs`, `experiments/privacy-public-test.mjs`,
  `experiments/pub-links-test.mjs`, `experiments/a11y-code.mjs`, `app/test/tap-size.mjs`, `app/test/forms-contrast.mjs`.
- Today's data: `app/test/v2-today.mjs`, `experiments/public-site-test.mjs`. Accuracy gate: `experiments/accuracy-gate.mjs`.

**Worker tests.** These need no network and run on Node 22's built-in SQLite:
```sh
node experiments/feedback-worker-test.mjs   # last line: ALL PASSED
node experiments/feedback-guard-test.mjs    # last line: ALL PASSED (44)
node experiments/count-worker-test.mjs      # last line: ALL PASSED (36)
```

**Launch checks** (run after `node public-site.mjs site`):
```sh
node experiments/public-site-test.mjs                 # builds site-test/ itself from today's out/
node experiments/deploy-smoke.mjs site                # or: node experiments/deploy-smoke.mjs https://nastyplot.org (read-only)
SEO_DIST=site node app/test/seo-check.mjs
node experiments/public-asof-test.mjs site
SPEED_DIST=site node experiments/page-speed-check.mjs # LCP < 2500 ms, CLS < 0.1, first load < 1.5 MB (not run for this guide)
node experiments/privacy-public-test.mjs
node experiments/pub-links-test.mjs
```
`deploy-smoke`, `public-asof-test` and `page-speed-check` are not in any workflow. They are run by hand.

## 4. Security measures already in place

| Measure | Where |
|---|---|
| CSP and headers: `default-src 'none'`; `script-src 'self'` plus a sha256 hash per inline script (no `unsafe-inline`/`unsafe-eval` for scripts) plus Turnstile; `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'none'`, `object-src 'none'`; `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `COOP`, `X-Frame-Options: DENY`; `X-Robots-Tag: noindex` on `/v2`, `/404`, `/pokemon/404` | generated by `securityHeaders()` in `app/build.mjs` (around line 259) into `dist/_headers`; checked by `experiments/security-csp-test.mjs` |
| `style-src` keeps `'unsafe-inline'` (for `style=""` attributes) | same place. This is intentional, but worth reviewing |
| No source map shipped (`v2.js.map` skipped; the smoke test requires a 404 for it) | `public-site.mjs`, `deploy.yml` smoke step |
| Body size caps read before parsing (16 KB feedback, 256 B count), even when Content-Length is missing or false | `readCapped`, `MAX_BODY_BYTES`, `COUNT_MAX_BYTES` in `worker/feedback-lib.mjs` |
| Strict validation: feedback allows only the keys `text/page/kind`, with `text` 3-2000 characters, `page` matching `^[A-Za-z0-9=._%\/-]{1,40}$`, and `kind` from an allow-list; count accepts exactly `{"k":"teamcheck"}` | `validateFeedback`, `validateCount` in `worker/feedback-lib.mjs` |
| Origin check: refuses a cross-site `Sec-Fetch-Site` or a foreign `Origin`; with `REQUIRE_ORIGIN = "1"` it also refuses requests with no Origin | `originAllowed` in `feedback-lib.mjs`; `[vars] REQUIRE_ORIGIN = "1"` in `wrangler.toml` |
| Rate limits: feedback 5 per 60 s, counts 30 per 60 s, per sender | `[[ratelimits]]` in `wrangler.toml`; used in `worker/feedback.mjs`. Note: with no binding there is no limit (fail-open) |
| Turnstile on feedback: the token must be valid AND match our hostname and the `feedback` action | `verifyTurnstile`, `turnstileOk` in `feedback-lib.mjs`. The Worker secret is named `TURNSTILE_SECRET` (where it is set in Cloudflare: not checked) |
| Parameterised D1 queries only (`prepare(...).bind(...)`) | `worker/feedback.mjs`, `PURGE_SQL`/`COUNT_SQL` in `feedback-lib.mjs` |
| Errors answer a plain 503 with no details | `fetch` handler in `worker/feedback.mjs` |
| Secrets live only in GitHub Actions. Secrets: `CLOUDFLARE_API_TOKEN`, `NP_PID_KEY` (also read as `THE_NP_PID_KEY`). Variables: `CLOUDFLARE_ACCOUNT_ID`, `CF_ANALYTICS_TOKEN`, `DEPLOY_ENABLED` | `deploy.yml`, `practice-deploy.yml`, `update.yml`. The API token is set only on steps that call Cloudflare, and wrangler is installed in a step without it |
| Deploy gate: runs only if `vars.DEPLOY_ENABLED == 'true'`, only after "Promote to live" succeeds (or by hand), and checks out `live`. `live` moves only forward, and only to a commit whose full test run passed. A post-deploy smoke test rolls back automatically; a manual rollback input also exists | `deploy.yml`, `promote.yml` |
| No duplicate addresses: `workers_dev = false`, `preview_urls = false` | `wrangler.toml` |
| Player names: each name is replaced by `P` + 10 digits using HMAC-SHA256 keyed with `NP_PID_KEY`. With no key the job stops before writing. A final guard runs `node scrub-names.mjs && node scrub-names.mjs --check` before commit. Every `data/*.json` is name-checked again at deploy | `pid.mjs`, `scrub-names.mjs`, `update.yml` step "No player names", `app/test/no-names.mjs` called from `public-site.mjs` |
| URLs from data are allowed only if they are https | `V2.safeUrl` in `app/src/v2/pages/post-data.js` |
| HTML escaping helper | `V2.esc` in `app/src/v2/shell.js` (line 13) |

## 5. Reviews already done (go deeper, don't repeat)

Pre-launch security and code review: `docs/rebuild/test-runs/kip-job78-launch-review.md` on branch
`origin/alt/gemini-launch-review` (reviewed `main` at `fa15f917`, Nov 28). Result: **0 HIGH, 2 MEDIUM, 6 LOW**. It covered:
Worker validation, SQL and rate limits; workflow secrets and triggers (no `pull_request` triggers, and only a
GitHub-generated SHA is interpolated in `run:`); a leak scan of the built `site/`; a static `innerHTML` audit of the page
code plus Playwright XSS tries (team name, Showdown import, `#team=` link: 0 alerts); a repo scan for secrets and PII; and
`npm audit`.

| ID | Finding | Status on `c4195282` |
|---|---|---|
| M1 | `REQUIRE_ORIGIN` unset, so bare scripts could POST `/api/count` | **Fixed**: `[vars] REQUIRE_ORIGIN = "1"` in `wrangler.toml` |
| M2 | A personal email address in a tracked log file (`docs/rebuild/decisions.md`, around line 2609) | **Fixed** in the current files (branch alt/redact-log, merged Nov 28). Still in git history: history is never rewritten by policy |
| L1 | `/api/feedback` 405 had no `Allow` header | **Fixed** (`worker/feedback.mjs`) |
| L2 | No index for the 180-day purge | **Fixed**: `idx_feedback_at` in `worker/schema.sql` |
| L3 | `test.yml` had no top-level `permissions: contents: read` | **Fixed** (Dos, branch alt/dos-workflow-hardening 23c7d5c6, merged Nov 28) |
| L4 | Actions pinned by tag, not SHA; `${{ vars.* }}` inside `run:` | **Fixed** for the four GitHub actions (pinned to commit SHAs) and practice-deploy.yml. Not changed: two `vars.MODEL_SHADOW` uses in update.yml's `run:` lines (admin-controlled repository variable; after launch) |
| L5 | Two harmless internal comments in built pages (from `app/src/v2/head.html`) | Open, by choice (no secrets or PII) |
| L6 | Home phone layout renders 96 herd tiles | **Measured, no change needed**: phones fetch 48 sprite files, all for visible tiles; a test now guards it (v2-minors main2) |

Also from that review: `npm audit --omit=dev` found 0. The full `npm audit` found 13 advisories, all in dev, build and
test tools (the `pokemon-showdown` chain, `esbuild`, `playwright`). None of these ship: the site has no runtime npm
dependencies, and the Worker imports nothing from npm.

## 6. Known open items (you may notice these)

1. **Git history contains a personal email address** in an old version of a log file. History is never rewritten, by
   policy. Removing it from the current files is item M2 above.
2. **Today's main merge commit message reused an older description.** The merge commit's subject describes an earlier
   batch. The content is correct; only the message is stale.
3. **One Playwright check is flaky locally under heavy CPU load:** "Item pictures in Search" (stand-in pictures), in
   `app/test/v2-minors.mjs` (around line 2217, part `main2`). It has failed locally when the machine was overloaded and
   passes in CI.

## 7. Suggested checklist for this codebase

- [ ] **Worker requests:** try odd methods, a missing or false Content-Length, chunked oversize bodies, non-JSON bodies,
      extra keys, unicode in `text`, a spoofed `Origin`, and a missing `Sec-Fetch-Site`. Confirm that no path stores
      anything but the four columns. Check that a rate-limit binding missing in production fails safe enough.
- [ ] **Scrubbing:** look for gaps in `scrubContact` (emails, phones, @handles) that a child might type, for example
      spaced or Unicode-lookalike addresses. Compare it with the page-side scrub in `app/src/app/53-feedback-data.js`.
- [ ] **XSS from user input:** Showdown paste import (`app/src/app/19-showdown-paste.js`), team names, `#team=` links
      (`decodeTeam` in `app/src/app/45-team-links.js`), and saved teams read back from `localStorage`
      (`app/src/app/01-state.js`, `03-persistence.js`, `app/src/v2/pages/box.js`, `compare.js`). Look for any
      `innerHTML` or template string that skips `V2.esc`.
- [ ] **XSS from data:** event names, news headlines and links in `data/*.json` (`app/src/v2/pages/post-data.js`,
      `postroom.js`, `events.js`). Assume a source site could be compromised and feeds hostile text into `out/`.
- [ ] **CSP:** confirm the hashes match every inline script on every page (static pages included), and that nothing needs
      `unsafe-eval`. Judge whether `style-src 'unsafe-inline'` is acceptable. Confirm Turnstile and analytics are the
      only third parties. `experiments/security-csp-test.mjs` checks the main page; check the other HTML files too.
- [ ] **Workflows:** default token permissions per workflow (for `test.yml`, see L3), action pinning (L4), whether a
      secret could reach a step that runs third-party code (`npm ci`, Playwright install), and the `workflow_run`
      chain test -> promote -> deploy (can `live` ever move to an untested commit?).
- [ ] **Pipeline failure modes:** a source down, returning garbage, or returning a different shape. Check that
      `|| node skip.mjs` keeps yesterday's file and does not commit a half file; check what `model-guard.mjs`,
      `reg-guard.mjs` and `health.mjs` catch; check what happens on a push race in the Commit step.
- [ ] **Name privacy:** can any player name reach `out/`, `data/*.json`, or the built pages? Look at `pid.mjs`,
      `scrub-names.mjs` and `app/test/no-names.mjs`. Is the HMAC key strength check (at least 16 characters) enough?
- [ ] **Privacy on the wire:** with analytics off, does the page contact any host besides nastyplot.org and Turnstile?
      Is anything identifying sent to `/api/count`? Does the Privacy page match what the code does?
- [ ] **Built-output leaks:** scan `site/` for internal notes, emails, tokens and debug flags, and check what the
      `ALLOW` list in `public-site.mjs` would let through.
- [ ] **Routing and SEO:** `_redirects`, the 404 handling (no soft 404s), the canonical tags, and `sitemap.xml`.
      `app/test/seo-check.mjs` covers most of this.
- [ ] **Accessibility basics:** keyboard use of the team builder, search and sheets; focus handling; labels on icon
      buttons; contrast in light and dark modes. Existing checks: `experiments/a11y-code.mjs`, `app/test/tap-size.mjs`,
      `app/test/forms-contrast.mjs`.
- [ ] **Performance budget:** run `experiments/page-speed-check.mjs` on `site/`. The page is large (`v2.js` was about
      1.27 MB when built for this guide), so check what the first load costs on a phone.
- [ ] **Cloudflare limits:** at about 17 data files per visit, the static files stay off the Worker. Confirm the
      Free plan's Worker quota (100,000 requests a day) can't be exhausted through `/api/*`.

## 8. How to report findings

Send findings to Sim as one document (Markdown is fine). Give each finding:
- **Severity**, on the scale the earlier review used:
  - **HIGH:** blocks launch (a security hole, a privacy leak, data loss, or a wrong score shown).
  - **MEDIUM:** fix soon after launch, or before it if cheap.
  - **LOW:** hardening or tidy-up.
- **Where:** `file:line` on the launch commit (give the hash).
- **Repro:** the exact input or request, what happens now, and what should happen.
- **Suggested fix:** the smallest change that works.
- **Status:** "checked" (say how: the command and its result line) or "not checked".

Please don't include real player names, emails or secrets in the report. Describe them instead, for example
"a personal Gmail address at `file:line`".
