# Sky S9 — Reg M-D Day-1 Rehearsal in Safari / WebKit (`origin/alt/hh-launch6` @ `0f625bc86`)

What I'd need to know that I wasn't told: Nothing missing.

## 1. Scope & Setup

- **Branch / commit tested:** `origin/alt/hh-launch6` at `0f625bc86` (`0f625bc86c7f535ec8cbc60cf005a5ba67c01eed`), which includes Kip 130 (`61cb0364c`, merged at `e820f4763`) and Kip 131 (`1ca3694e7`, merged at `0f625bc86`) — checked (`git rev-parse HEAD` -> `0f625bc86c7f535ec8cbc60cf005a5ba67c01eed`).
- **Browser engine & Safari device profiles:** Playwright `WebKit 18.2 (playwright build v2104)` using Playwright's built-in `devices['iPhone 13']` (`390×664` CSS viewport, `isMobile: true`, `hasTouch: true`, `deviceScaleFactor: 3`, iOS Mobile Safari UA) and `devices['iPad (gen 7)']` (`810×1080` CSS viewport, `isMobile: true`, `hasTouch: true`, `deviceScaleFactor: 2`, iPadOS Safari UA) — checked (`npx playwright install webkit` and `s9-safari.mjs`).
- **Clock & day-1 `out/` data shapes:** Identical to S7 and S8:
  - Build clock: `NP_PRERENDER_NOW=2026-12-02T03:00:00Z` (`Dec 1, 2026 10:00 PM EST`, three hours into Reg M-D day 1) — checked (env var passed to `public-site.mjs`).
  - Browser clock: `context.clock.setFixedTime(new Date('2026-12-02T03:00:00Z'))` on both Safari contexts — checked (`s9-safari.mjs`).
  - Day-1 `out/*.json` shapes generated before build (and cleaned back out of the working tree immediately after build):
    - `out/champions-dex.json` set to `regulation: "M-D"` with all 346 Reg M-D entries (`179` base + `49` Mega + `118` newly legal M-D entries) — checked (`s7-write-out.mjs`).
    - `out/ratings.json`, `out/champions-usage.json`, `out/meta-snapshot.json`, `out/events.json`, `out/practice-scenarios.json`, `out/track-record.json`, `out/weekly-report.json`, `out/archetypes.json` populated with day-1 Reg M-D empty/sparse `0`-event shapes (`reg: "M-D"`, `events: 0`, `mons: []` / `{}`) — checked (`s7-write-out.mjs` + `public-site.mjs` output).

---

## 2. Commands Run

1. **Build day-1 public site into `/tmp/sky-s9-launch6` and restore clean repo state**
   - Command:
     ```bash
     node <scratch>/s7-write-out.mjs . post
     NP_PRERENDER_NOW=2026-12-02T03:00:00Z node scripts/build/public-site.mjs --out /tmp/sky-s9-launch6
     git reset HEAD -- out/ app/dist/ && git checkout -- out/ app/dist/ && git clean -fd -- out/ app/dist/
     ```
   - Exit code: `0`
   - Exact build summary line: `public site -> /tmp/sky-s9-launch6 (1650 files)`
   - Plain meaning: The full Reg M-D day-1 static build (including all 346 `/pokemon/<slug>` prerendered pages and bundles) succeeded cleanly at `2026-12-02T03:00:00Z`, and `out/` + `app/dist/` in the repo were immediately restored to clean `HEAD` — checked (`git status --short`).

2. **Install Playwright WebKit runtime**
   - Command: `npx playwright install webkit`
   - Exit code: `0`
   - Exact last line: `Webkit 18.2 (playwright build v2104) downloaded to /opt/ms-playwright/webkit-2104`
   - Plain meaning: Playwright's WebKit 18.2 engine installed cleanly in the Linux environment — checked (exit `0`).

3. **Run 66-view Safari (`iPhone 13` + `iPad (gen 7)`) HTTP rehearsal + Kip 131 WebKit check**
   - Command: `node <scratch>/s9-safari.mjs /tmp/sky-s9-launch6 && rm -rf /tmp/sky-s9-launch6`
   - Exit code: `0`
   - Exact last lines:
     ```text
     KIP131_WEBKIT: {"hasNaN":false,"snippet":"META · THE RECEIPTS We called it. Check the receipts. How right have our ratings been? Each morning's ratings are saved, then checked against events they never saw. Dec 2 tracking since 1 day of ratings saved 0 events ch"}
     S9_SAFARI_SUMMARY: views=66 pageErrs=0 consoleErrs=0 http4xx=0 badTokens=0 overflows=0 mcThreatRows=0
     ```
   - Plain meaning: Across all 33 routes × 2 Safari devices (`66` views served over local HTTP with `_redirects` + 404 fallback rules) plus the direct Kip 131 WebKit check, there were `0` `pageerror` exceptions, `0` `console.error` messages, `0` unexpected HTTP 4xx/5xx responses, `0` rendered `undefined`/`NaN`/`Infinity`/`Invalid Date`/`[object ` strings, `0` horizontal overflows, and `0` Reg `M-C` threat rows — checked (`s9-results.json`).

---

## 3. Verification Against Every S9 Requirement

| Check | Result on `iPhone 13` (`390×664`) | Result on `iPad (gen 7)` (`810×1080`) | How Checked |
| --- | --- | --- | --- |
| `0` page errors (`pageerror`) | `0` across 33 routes | `0` across 33 routes | Checked (`page.on('pageerror')` in WebKit 18.2) |
| `0` console errors (`console.error`) | `0` across 33 routes | `0` across 33 routes | Checked (`page.on('console')` in WebKit 18.2; expected 404 status on the 2 intentional 404 routes excluded) |
| `0` broken sub-resources (HTTP `>= 400`) | `0` across 33 routes | `0` across 33 routes | Checked (`page.on('response')` across HTML, JS, CSS, JSON, fonts, sprites, SVG) |
| No `undefined` / `NaN` / `Infinity` / `Invalid Date` / `[object ` | `0` tokens across 33 routes | `0` tokens across 33 routes | Checked (`document.body.innerText` regex scan on all 66 views) |
| Kip 131 (`since: '2026-12-02', last: null` in `track.js`) | Shows `1 day of ratings saved` (`hasNaN: false`) | Same `track.js` guard active | Checked (`KIP131_WEBKIT` in WebKit `iPhone 13` context at `2026-12-02T03:00:00Z`) |
| Underdog shown on empty day-1 pages | `13/13` empty/404 routes (`team-empty`, `build`, `practice`, `test-run`, `meta`, `usage`, `winning-teams`, `this-week`, `events`, `archetypes`, `box-empty`, `pokemon-404`, `site-404`) | `13/13` empty/404 routes | Checked (`hasUnderdog === true` via DOM + copy check on both devices; Flygon underdog card visible in `safari-ipad7-usage.png`) |
| No Reg `M-C` threats shown as current | `0` `.sp2-fr` rows on `/speed`, `0` `.arn-row`/`.dctab tbody tr`/`.pc-krs li` rows on `/calc`, `0` `.pk-ko li` rows on `/pokemon/*`, `0` `"M-C"` mentions in body text | `0` across all threat selectors and `0` `"M-C"` mentions in body text | Checked (DOM selector counts + `bodyText` scan across all 66 views + visual inspection of `safari-iphone13-speed.png` and `safari-ipad7-speed.png`) |
| Horizontal overflow (`scrollWidth > innerWidth + 1`) | `0` of 33 routes | `0` of 33 routes | Checked (`document.documentElement.scrollWidth <= window.innerWidth + 1` on all 66 views) |

---

## 4. All 33 Routes Across Both Safari Devices (`66` Views)

Columns:
- **Errs:** `pageErrs / consoleErrs / http4xx / badTokens`
- **Ov:** horizontal overflow (`scrollWidth > innerWidth + 1`)
- **Dog:** `Today's underdog` / empty-state dog present (`yes` on the 13 empty/404 views, `-` on populated/tool/static views)
- **M-C:** threat row count + `"M-C"` text mentions

| # | Route ID | URL | iPhone 13 (`390×664`) Errs | iPad 7 (`810×1080`) Errs | Ov (iPhone / iPad) | Dog (iPhone / iPad) | M-C (iPhone / iPad) | Rendered `<h1>` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `home` | `/` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Sharply raise your win rate. Rate your Pokémon Champions team for Reg M-D. |
| 2 | `team` | `/team` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Sun Tailwind (sample) |
| 3 | `team-empty` | `/team` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Six spots, all yours. |
| 4 | `build` | `/build` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Build |
| 5 | `battle` | `/battle` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Who are you facing? Plan the match. |
| 6 | `calc` | `/calc` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Plot the hit. |
| 7 | `speed` | `/speed` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Who moves first. Your six. |
| 8 | `types` | `/types` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | What hits Mega Charizard Y hard. |
| 9 | `practice` | `/practice` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Pick your four. |
| 10 | `test-run` | `/test-run` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Your six vs the top. |
| 11 | `meta` | `/meta` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Who wins right now. |
| 12 | `usage` | `/usage` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Who gets picked right now. |
| 13 | `sets` | `/sets` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | How it's built right now. |
| 14 | `sets-garchomp` | `/sets` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | How it's built right now. |
| 15 | `winning-teams` | `/winning-teams` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | The teams that won it. |
| 16 | `this-week` | `/this-week` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | This week, who moved. |
| 17 | `events` | `/events` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Every event. Every winning crew. |
| 18 | `archetypes` | `/archetypes` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | What you'll face, style by style. |
| 19 | `natures` | `/natures` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Natures. |
| 20 | `track-record` | `/track-record` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | We called it. Check the receipts. |
| 21 | `how-it-works` | `/how-it-works` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Every number, and where it comes from. |
| 22 | `gifts` | `/gifts` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Special delivery. No postage due. |
| 23 | `compare` | `/compare` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Compare Teams. |
| 24 | `box` | `/box` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | My Box |
| 25 | `box-empty` | `/box` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | My Box |
| 26 | `about` | `/about` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Made by fans, for doubles players. |
| 27 | `privacy` | `/privacy` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Made by fans, for doubles players. |
| 28 | `feedback` | `/about#feedback` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Tell us what's off. |
| 29 | `pokemon-index` | `/pokemon` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | Every Pokémon. One page each. |
| 30 | `pokemon-garchomp` | `/pokemon/garchomp` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | The file on Garchomp. |
| 31 | `pokemon-raichu-mega-y` | `/pokemon/raichu-mega-y` | `0/0/0/0` | `0/0/0/0` | `no / no` | `- / -` | `0 / 0` | The file on Mega Raichu Y. |
| 32 | `pokemon-404` | `/pokemon/not-a-pokemon` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | No Pokémon here. |
| 33 | `site-404` | `/not-a-real-route` | `0/0/0/0` | `0/0/0/0` | `no / no` | `yes / yes` | `0 / 0` | Nothing here. Wrong turn. |

---

## 5. Required Screenshots (`8` PNGs, Visually Inspected)

All 8 screenshots are committed under `docs/rebuild/test-runs/sky-s9-shots/` and were visually inspected — checked (`view_file` on all 8 PNGs):

1. `docs/rebuild/test-runs/sky-s9-shots/safari-iphone13-home.png` — Home (`/`) on `iPhone 13` (`390×664`): `Numbers are from Reg M-D.` notice, `Rate your Pokémon Champions team for Reg M-D.`, `Day 1 of Reg M-D · 0 events`, bottom tab bar aligned cleanly.
2. `docs/rebuild/test-runs/sky-s9-shots/safari-iphone13-speed.png` — `/speed` on `iPhone 13` (`390×664`): `Battle · Speed Tiers · level 50`, `Who moves first. Your six.`, Tailwind / Trick Room / Weather chips crisp with zero horizontal overflow.
3. `docs/rebuild/test-runs/sky-s9-shots/safari-iphone13-track-record.png` — `/track-record` on `iPhone 13` (`390×664`): `META · THE RECEIPTS`, `We called it. Check the receipts.`, numbered steps `1` & `2` above the mobile tab bar, zero `NaN` or broken tokens.
4. `docs/rebuild/test-runs/sky-s9-shots/safari-iphone13-usage.png` — `/usage` on `iPhone 13` (`390×664`): `Meta · Usage`, `Who gets picked right now.`, `Pokemon / Tournaments` and `Ratings / Usage / Popular Sets / Natures` tabs; below the `664px` fold `Usage appears after the next data refresh.` and `Today's underdog` (Flygon) are present in the DOM (`hasUnderdog: true`).
5. `docs/rebuild/test-runs/sky-s9-shots/safari-ipad7-home.png` — Home (`/`) on `iPad (gen 7)` (`810×1080`): 2-column hero with `Day 1 of Reg M-D · 0 events` on the left and the empty day-1 receipt (`No winning team in today's data yet. The receipt prints after the next event.`) on the right.
6. `docs/rebuild/test-runs/sky-s9-shots/safari-ipad7-speed.png` — `/speed` on `iPad (gen 7)` (`810×1080`): `Your six cut the line.` showing only the sample team's `YOURS` entries (`172 Sneasler`, `168 Whimsicott`) with `0` Reg `M-C` threat bars.
7. `docs/rebuild/test-runs/sky-s9-shots/safari-ipad7-track-record.png` — `/track-record` on `iPad (gen 7)` (`810×1080`): 3-step strip plus `Collecting — The first results appear here after the next morning's data refresh.`
8. `docs/rebuild/test-runs/sky-s9-shots/safari-ipad7-usage.png` — `/usage` on `iPad (gen 7)` (`810×1080`): `Count the picks on` ladder chips, `Usage appears after the next data refresh.`, and the Flygon `Today's underdog` artwork card right in the viewport.

---

## 6. Bugs / Regressions Found

- **Blockers:** None (`0`) — checked across all 66 Safari WebKit views.
- **Majors:** None (`0`) — checked across all 66 Safari WebKit views.
- **Minors:** None new beyond the two tiny zero-count copy polish notes already reported in S8 (`moves first against 0 of the 0 here` on `/speed` — visible in `safari-ipad7-speed.png` on `0f625bc86` before Kip 133 is merged — and `from 0 events` on `/pokemon/<slug>`) — checked (`safari-ipad7-speed.png` and `s9-results.json`).

---

## 7. What Was Not Checked / Remaining Uncertainty

- **Real iOS / iPadOS hardware Safari vs Linux Playwright WebKit 18.2 (`v2104`):** Playwright's WebKit engine runs the same WebKit JS/CSS layout engine with `iPhone 13` and `iPad (gen 7)` viewport/UA/touch emulation, but OS-level iOS Safari dynamic address-bar collapse, rubber-band overscroll, and Apple system font fallback metrics on physical iPhone/iPad hardware were **not checked** (no physical iOS device in the Linux VM).
- **Interactive multi-step flows inside WebKit on day 1:** All 33 routes (including `localStorage`-seeded empty `/team`, empty `/box`, and `/sets` with Garchomp selected) plus the dynamic `cleanTrack` Kip 131 re-render were exercised in WebKit; full Showdown paste / URL `#team=` round-trips in WebKit were already covered by S2's WebKit behaviour run and S4's 56-case round-trip suite, not re-run inside `s9-safari.mjs` — **not checked** in this script.
