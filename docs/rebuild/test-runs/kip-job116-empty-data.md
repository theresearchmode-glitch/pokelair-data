# Kip Job 116 — Empty, Missing & Reg M-D Day-1 Data Audit Across All Public Pages (`alt/gemini-job116`)

- **Date:** Sun Nov 29, 2026, ~1:08 AM EST (`2026-11-29T06:08Z`)
- **Branch / Base audited:** `origin/alt/hh-launch6` (`9e296ba9`)
- **Method (node-only, report only):**
  1. Static scan of all `app/src/v2/pages/*.js` for `META.*` / `POST` daily documents, empty-state guards, and `V2.underdog()` / `V2.dayDog()` calls (`file:line` verified).
  2. Built `app/dist/v2.html` (`node app/build.mjs --v2 --preview-data`, node-only) and executed `V2.pages[<route>].draw()` in a Node `vm` sandbox (`window.__PL_TEST = true`) across **all 27 public routes** under three failure/day-1 states:
     - **Missing (`null`):** every key in `app/shared/meta-keys.json` set to `null`, `POST` arrays empty, empty team slots.
     - **Empty object (`{}`):** every `META.*` key set to `{}` (malformed/truncated doc).
     - **Reg M-D Day 1 (real writer shapes):** exact day-1 JSON shapes written by `track.mjs:23`, `weekly.mjs`, `update.mjs`, `calendar.mjs`, `model.mjs:22`, and `replays.mjs` when a new regulation has `0` events/games/snapshots.
  3. **Browser check note:** Live DOM rendering & visual layout of empty states **needs a browser check: HH/Maggi** (this audit ran `draw()` in pure Node only).

---

## Summary of Real Findings (Crashes, `Invalid Date`, Broken Day-1 States)

| Severity | Page / Route | File & Line | Trigger | What Happens Now | Smallest Fix |
|---|---|---|---|---|---|
| **HIGH** | `/track-record` | `app/src/v2/pages/track.js:42-43, 67` | **Real Reg M-D Day 1** (`track.mjs:23` writes `{since: null, last: null, ev: []}`) | **`days = NaN`** at L43, then **`RangeError: Invalid time value`** at L67 (`trAdd(null, 14)`) — **crashes `/track-record` on Reg M-D Day 1!** Also crashes (`TypeError`) on `META.track = {}`. | Change L42 guard to `if (!T || !T.since || !Array.isArray(T.ev))` and add `${V2.dayDog()}`. |
| **HIGH** | `/how-it-works` | `app/src/v2/pages/method.js:30` | **Real Reg M-D Day 1** (`META.track = {since: null, ev: []}`) | Renders literal **`Tracking since Invalid Date · 0 events checked`** on `/how-it-works`. | Guard `T && T.since && T.ev` at L30 instead of `T && T.ev`. |
| **MEDIUM** | `/events` | `app/src/v2/pages/events.js:40-41, 46, 82, 91` | Empty `{}` doc, or `META.calendar` without `src`, or Reg M-D Day 1 (`events: []`) | **Crashes (`TypeError`)** on `C.src.url` (L40), `C.ev.filter` (L41), and `E.events.filter` (L46) if a doc is `{}` or missing `src`. On Day 1 (`events: []`), bypasses `if (!D)` (L91) and skips `V2.dayDog()`. | Guard `C && Array.isArray(C.ev)`, `C.src && C.src.url`, `Array.isArray(D.events)`, and show `V2.dayDog()` when `!ev.length`. |
| **MEDIUM** | `/practice` | `app/src/v2/pages/practice.js:33, 36` | **Reg M-D Day 1** (`META.practice = {opp: [], rounds: []}`) | `if (!P)` (L33) is bypassed; drops `V2.dayDog()` and renders the "Start" button with **0 opponents** (clicking Start cannot start a round). | Change L33 guard to `if (!P || !Array.isArray(P.opp) || !P.opp.length)`. |
| **MEDIUM** | `/this-week` | `app/src/v2/pages/thisweek.js:33-34` | Empty `{}` doc (`META.weekly = {}`) | **Crashes (`TypeError: Cannot read properties of undefined (reading 'n')`)** at L34 (`W.a.n`). (On `!W`, cleanly shows `V2.dayDog()`; on real Day 1 shape with `th`/`a`/`b`, renders `"Needs more teams this week"` cleanly.) | Guard `if (!W || !W.a || !W.b || !W.th)` at L33. |
| **MEDIUM** | `/meta` | `app/src/v2/pages/meta.js:86-135` | Empty `{}` docs (`META.* = {}`) | **Crashes (`TypeError: Cannot read properties of undefined (reading 'length')`)**. (On `null` and real Reg M-D Day 1, `meta.js:133-135` cleanly shows the hero underdog card when `noRatings()` is true.) | Guard array fields before `.length` in ratings/meta helpers. |
| **LOW** | `/usage`, `/winning-teams`, `/natures`, `/track-record`, `/gifts`, `/test-run`, `/compare` | `usage.js:107`, `winning.js:94`, `natures.js:62`, `track.js:42`, `postroom.js:165`, `gauntlet.js:35`, `compare.js:52` | Missing / Day-1 empty data (Rule 23 check) | Show plain-text empty messages with **no featured underdog (`V2.dayDog()` / `V2.underdog()`)**; `/usage` on Day 1 (`top: []`) renders an empty `"The top ten"` sheet without an empty-state note. | Add `${V2.dayDog()}` to empty-data branches (never beside grades). |

---

## Complete Page-by-Page Table (All 27 Public Routes)

Checked by executing `V2.pages[<route>].draw()` in Node (`app/dist/v2.html` built from `9e296ba9`) + reading `app/src/v2/pages/*.js`:

| Route (Public URL) | Source File(s) | Daily Docs Read (`META.*` / `POST`) | Missing (`null`) | Empty (`{}`) | Reg M-D Day 1 (0 items) | Underdog (Rule 23) |
|---|---|---|---|---|---|---|
| `home` (`/`) | `stampede.js`, `stampede-hero.js`, `stampede-six.js`, `stampede-tools.js`, `pubhome-f3.js`, `home.js` | `events`, `calendar`, `teams`, `track`, `history`, `POST` | OK (`3,679` chars) | OK (`3,679` chars) | OK (`3,679` chars) | Yes (`stampede-hero.js:45-46` gate card when `noRatings()`, `home.js:90-91`) |
| `team` (`/team`) | `team.js`, `team-frame.js`, `sugs.js`, `matchups.js`, `six.js` | `model`, `doubles*`, `events`, `teams` (via shared helpers) | OK + Dog (`923` chars) | OK + Dog (`923` chars) | OK + Dog (`923` chars) | Yes (`team.js:272-276`, Flapple first, never beside grades) |
| `build` (`/build`) | `build.js`, `build-plot.js`, `build-sheet.js` | `events`, `results` | OK + Dog (`1,711` chars) | OK + Dog (`1,711` chars) | OK + Dog (`1,711` chars) | Yes (`build-plot.js:41-45, 219-221`) |
| `battle` (`/battle`) | `battle.js`, `battle-target.js`, `battle-pbp.js` | `teams` | OK (`614` chars) | OK (`614` chars) | OK (`614` chars) | Prompt to add team/opponent (no crash) |
| `calc` (`/calc`) | `calc.js`, `calc-plot.js` | (static calc data) | OK + Dog (`11,802` chars) | OK + Dog (`11,802` chars) | OK + Dog (`11,802` chars) | Yes (`calc-plot.js:74-75`) |
| `speed` (`/speed`) | `speed.js` | (static dex + usage) | OK (`1,312` chars) | OK (`1,312` chars) | OK (`1,312` chars) | Static speed tiers still render cleanly |
| `types` (`/types`) | `types.js` | (static type chart) | OK (`1,885` chars) | OK (`1,885` chars) | OK (`1,885` chars) | Static type chart still renders cleanly |
| `practice` (`/practice`) | `practice.js:32-44` | `practice` | OK + Dog (`245` chars, `practice.js:33`) | **Drops Dog** (`658` chars, broken Start with 0 opps) | **Drops Dog** (`658` chars, broken Start with 0 opps) | Only on `!P`, NOT on `P.opp.length === 0` |
| `gauntlet` (`/test-run`) | `gauntlet.js`, `test-piles.js` | `teams`, `model` (via helpers) | OK (`192` chars) | OK (`192` chars) | OK (`192` chars) | No underdog on empty prompt (`gauntlet.js:35`) |
| `meta` (`/meta`) | `meta.js:40, 86, 133-135` | `track`, `doubles*`, `perf` | OK (`4,507` chars) | **CRASH** (`TypeError: reading 'length'`) | OK (`4,507` chars; hero underdog when `noRatings()`) | Yes (`meta.js:133-135` hero card when `noRatings()`) |
| `usage` (`/usage`) | `usage.js:95-118` | `doubles`, `doubles_tour`, `doubles_ingame` | OK (`400` chars, plain text L107) | OK (`388` chars, blank top-10 sheet) | OK (`388` chars, blank top-10 sheet) | **No** (`usage.js:107` plain text; Day 1 `top: []` shows empty sheet) |
| `sets` (`/sets`) | `sets.js:23-25, 46` | `doubles` | OK (`1,190` chars) | OK (`1,190` chars) | OK (`1,190` chars) | Static/fallback sets still render |
| `tournaments` (`/winning-teams`) | `winning.js:81-94` | `teams` | OK (`379` chars, plain text L94) | OK (`379` chars) | OK (`379` chars) | **No** (`winning.js:94` plain text only) |
| `weekly` (`/this-week`) | `thisweek.js:30-60` | `weekly`, `events` | OK + Dog (`237` chars, L33) | **CRASH** (`TypeError: reading 'n'` at L34) | OK (`1,593` chars, `"Needs more teams"`) | Yes on `!W` (L33); none on `enough: false` |
| `events` (`/events`) | `events.js:40-41, 46, 80-91` | `events`, `calendar` | OK + Dog (`385` chars, L91) | **CRASH** (`TypeError: reading 'filter'` at L41/46) | **CRASH** if `calendar.src` missing (L40); drops Dog when `events: []` | Yes on `!META.events` (L91); skipped on `events: []` |
| `archetypes` (`/archetypes`) | `archetypes.js:47-51` | `teams` (via `V2.arData()`) | OK + Dog (`373` chars, L51) | OK + Dog (`373` chars, L51) | OK + Dog (`373` chars, L51) | Yes (`archetypes.js:51`, `V2.dayDog()`) |
| `natures` (`/natures`) | `natures.js:8, 13, 59-65` | `info` | OK (`1,238` chars, L62 `kNone`) | OK (`1,238` chars) | OK (`1,238` chars) | No underdog on L62 (25-nature grid still works) |
| `track` (`/track-record`) | `track.js:37-79` | `track` | OK (`384` chars, plain `"Collecting"` L42) | **CRASH** (`TypeError: reading 'length'` at L43) | **CRASH** (`RangeError: Invalid time value` at L67 + `NaN` days at L43) | **No** (`track.js:42` plain text only) |
| `method` (`/how-it-works`) | `method.js:28-30` | `model`, `track` | OK (`15,547` chars) | OK (`15,547` chars) | **BAD (`Invalid Date`)** at L30 (`npDay(null)`) | Static explainer (no empty screen needed) |
| `gifts` (`/gifts`) | `postroom.js:141, 165`, `post-data.js` | `POST` / `post` | OK (`778` chars) | OK (`778` chars) | OK (`778` chars) | No underdog when `POST.gifts` empty |
| `news` (`/gifts` alias) | `dispatch.js:24, 53, 65, 169` | `calendar`, `POST` | OK (`2,627` chars) | OK (`2,627` chars) | OK (`2,627` chars) | Static sections + empty notices render cleanly |
| `compare` (`/compare`) | `compare.js:52`, `compare-faceoff.js` | (saved teams + shared) | OK (`264` chars) | OK (`264` chars) | OK (`264` chars) | No underdog on empty prompt (`compare.js:52`) |
| `box` (`/box`) | `box.js:78, 82` | (saved box + ratings) | OK (`1,210` chars) | OK (`1,210` chars) | OK (`1,210` chars) | Yes (`box.js:78` `V2.bxEmpty()` uses `V2.underdog()`) |
| `about` (`/about`) | `about.js:43` | (none) | OK (`6,981` chars) | OK (`6,981` chars) | OK (`6,981` chars) | Static page |
| `pokemon` (`/pokemon/garchomp`) | `pokemon.js:9-29, 200` | `events`, `doubles*`, `model` | OK + Dog (`200` chars) | OK + Dog (`200` chars) | OK + Dog (`200` chars) | Yes (`pokemon.js:203` `V2.nfDog()` when not found) |
| `pokemon-404` (`/pokemon/notarealmon`) | `pokemon.js:203` | (none) | OK + Dog (`200` chars) | OK + Dog (`200` chars) | OK + Dog (`200` chars) | Yes (`V2.nfDog()`) |
| `feedback` (`/feedback`) | `feedback.js:18, 51` | `POST` | OK (`513` chars) | OK (`513` chars) | OK (`513` chars) | Form works with 0 daily docs |

---

## Commands Run

1. `timeout 300 node app/build.mjs --v2 --preview-data > /tmp/j116-bld.log 2>&1` → `exit=0`, last line: `built dist/v2.html (4458 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
2. `timeout 300 node /tmp/j116-probe3.mjs > /tmp/j116-probe3.log 2>&1` (executed `V2.pages[<route>].draw()` across all 27 routes for `miss`, `empty={}`, and exact `mdDay1Real` writer shapes) → `exit=0`, reproduced `track` `RangeError: Invalid time value`, `method` `BAD[InvalidDate]`, `events` `TypeError` on missing `src`/`ev`, `thisweek` `TypeError` on `{}`, `meta` `TypeError` on `{}`, and `practice` dropping `V2.dayDog()` on `opp: []`.
