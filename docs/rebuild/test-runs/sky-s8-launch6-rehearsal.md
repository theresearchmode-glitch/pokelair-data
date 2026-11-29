# Sky S8 Report — Reg M-D Night Rehearsal on Newest `origin/alt/hh-launch6` (With Kip 130)

What I'd need to know that I wasn't told: Nothing missing.

- **Job:** S8 (`origin/alt/sky-jobs:docs/sky/queue.md` — report only, no code changes)
- **Branch:** `alt/sky-s8-launch6-rehearsal` (from `origin/alt/hh-launch6` at `e820f4763`, including Kip 130 `61cb0364c`, Kip 126c `37263893c`, Sky S4 `ff13f11e3`, and Kip 117 `c990eb3cd`)
- **Browser & Clock:** Playwright Chromium over HTTP (`public-site.mjs`) across all **33 routes × 2 widths (`390x844` and `1440x900` = 66 views)** with `ctx.clock.setFixedTime(new Date('2026-12-02T03:00:00Z'))` and `NP_PRERENDER_NOW=2026-12-02T03:00:00Z` (`checked`).

---

## 1. Commands Run

1. **Build newest `origin/alt/hh-launch6` (`e820f4763`) with S7 day-1 `out/` shapes:**
   - Command:
     ```bash
     git switch -C alt/sky-s8-launch6-rehearsal origin/alt/hh-launch6 &&
     git checkout origin/main -- out/calendar.json out/post.json &&
     node .../s7-write-out.mjs &&
     PUBLIC_SITE_ANYWHERE=1 NP_PRERENDER_NOW=2026-12-02T03:00:00Z node public-site.mjs /tmp/sky-s8-launch6 &&
     git reset --hard HEAD && git clean -fd -- out/ app/dist
     ```
   - Exit code: `0`
   - Last line: `public-site: 1650 files in ../../../../tmp/sky-s8-launch6 (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
   - Plain meaning: Built the full public site from `origin/alt/hh-launch6` (`e820f4763`) with the exact S7 day-1 `out/` shapes (`checked`).

2. **66-view HTTP Playwright rehearsal (`33` routes × `390` & `1440` at `2026-12-02T03:00:00Z`):**
   - Command: `timeout 540 node .../s8-rehearsal.mjs /tmp/sky-s8-launch6`
   - Exit code: `0`
   - Exact summary line: `S8_SUMMARY: views=66 pageErrs=0 consoleErrs=0 http4xx=0 badTokens=0 overflows=0`
   - Plain meaning: All 33 routes at both `390` and `1440` loaded over HTTP with **`0` `pageerror`s**, **`0` unexpected `console.error`s**, **`0` unexpected HTTP 4xx/5xx responses**, **`0` `'undefined'`/`'NaN'`/`'Invalid Date'` strings**, and **`0` horizontal overflows** (`checked`).

---

## 2. Confirmation of Kip 130 Fixes (With `390` & `1440` Screenshots)

1. **#2 `/usage` underdog empty state — CONFIRMED FIXED (`checked` in DOM & visually):**
   - Renders `"Usage appears after the next data refresh."` followed by **`Today's underdog`** (`hasUnderdog=true`, `0` blank `"The top ten"` table rows) at both `390` and `1440`.
   - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-usage-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-usage-1440.png`.

2. **#3 `/winning-teams` underdog empty state — CONFIRMED FIXED (`checked` in DOM & visually):**
   - Renders `"Top teams appear here after the next data refresh."` followed by **`Today's underdog`** (`hasUnderdog=true`) at both `390` and `1440`.
   - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-winning-teams-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-winning-teams-1440.png`.

3. **#4 No `M-C` threats on `/speed`, `/calc`, and Pokémon pages — CONFIRMED FIXED (`checked` in DOM & visually):**
   - **`/speed`:** `U(p)` returns `0` when `!builtinOk()`, so `0` Reg `M-C` threat rows (`.sp2-fr = 0`) appear; headline switches from `"Your six vs the top 20."` to **`"Who moves first. Your six."`** and draws only the player's own 6 blue bands (`spMe = 6`).
     - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-speed-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-speed-1440.png`.
   - **`/calc`:** `0` Reg `M-C` threat rows (`calcThreatRows = 0`); opening `OPEN THE KO BOARD.` shows `"Top threats for Reg M-D appear after the next data refresh."`.
     - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-calc-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-calc-1440.png`.
   - **`/pokemon/garchomp` & `/pokemon/raichu-mega-y`:** `0` Reg `M-C` KO rows (`pkKoRows = 0`); Step 2 (`Hit list. And who's hunting it.`) cleanly displays **`"Top threats for Reg M-D appear after the next data refresh."`** above the static type-matchup rows.
     - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-pokemon-garchomp-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-pokemon-garchomp-1440.png`.

4. **Bonus `/sets` day-1 copy fix in Kip 130 — CONFIRMED FIXED (`checked` in DOM & visually):**
   - With `Garchomp` on `"Best data"`, both the source subtitle and the loadout panel cleanly read **`"Set data appears after the first Reg M-D data refresh."`** (`hasOpggPaused=false`, `hasBestDataContra=false`).
   - Screenshots: `docs/rebuild/test-runs/sky-s8-shots/s8-sets-garchomp-390.png`, `docs/rebuild/test-runs/sky-s8-shots/s8-sets-garchomp-1440.png`.

---

## 3. Two Tiny Day-1 Copy Polish Notes Spotted Visually in the New Screenshots (`minor`, Non-Blocking)

Neither leaks any `M-C` data or throws any error (`checked`), noted only in case HH wants a 2-line polish:

1. **`/speed` (`app/src/v2/pages/speed.js:36-37`, visible in `s8-speed-1440.png`) — `minor`:**
   - **Input:** Open `/speed` on Reg M-D day 1 with a 6-Pokémon team (`D.thr.length === 0`, `s.os === null`).
   - **Now:** Each of your 6 blue bands prints **`"moves first against 0 of the 0 here"`** under `YOURS` (`V2.spCutParts` fallback when `!s.os`).
   - **Should:** Return `null` from `V2.spCutParts` when `!D.thr.length` so the `"0 of the 0 here"` sub-line is omitted until threats exist.

2. **`/calc` Step 4 collapsed summary (`app/src/v2/pages/calc-plot.js:76-79`, visible in `s8-calc-1440.png`) — `minor`:**
   - **Input:** Open `/calc` on Reg M-D day 1 (`V2.dcKB()` returns `[]`).
   - **Now:** Kip 130 guarded `V2.dcBoard(C)` inside the `<details>` body, while the outer collapsed Step 4 (`V2.pcKoStep(C)` in `calc-plot.js:76-79`) still renders `0 down in one hit · 0 can go down · 0 survive` + `OPEN THE KO BOARD.` above that `<details>`.
   - **Should:** If `!L.length` in `V2.pcKoStep(C)` (`calc-plot.js:76`), show `"Top threats for Reg M-D appear after the next data refresh."` directly in Step 4 instead of `0 / 0 / 0`.

---

## 4. Full 33-Route Summary on `origin/alt/hh-launch6` (`e820f4763`)

| Check (`390x844` & `1440x900` across all 33 routes) | Result (`checked`) |
|---|---|
| Total HTTP views checked | `66` (`33` routes × `2` widths) |
| `pageerror` exceptions | **`0`** |
| Unexpected `console.error` messages | **`0`** |
| Unexpected HTTP 4xx / 5xx responses | **`0`** |
| `'undefined'` / `'NaN'` / `'Invalid Date'` tokens | **`0`** |
| Horizontal overflows (`scrollWidth > innerWidth + 1`) | **`0`** |
| Unlabelled `Reg M-C` mentions or `M-C` threat leaks | **`0`** (only `/team`'s explicit `"Graded against Reg M‑C's teams until Reg M‑D results arrive."`) |
| Empty-data routes showing `Today's underdog` | **`11 / 11`** (`/meta`, `/usage`, `/winning-teams`, `/this-week`, `/events`, `/archetypes`, `/practice`, `/test-run`, `/build`, empty `/team`, empty `/box`, plus both 404 pages) |

---

## 5. What I'm Unsure About / Not Checked

1. **Kip 131 (`!T.last` guard in `track.js`):** Not yet merged to `origin/alt/hh-launch6` at `e820f4763` (`not checked` here; ready to re-verify as soon as HH notes Kip 131 in `queue.md`).
2. **Dark theme & Safari/WebKit on `e820f4763` (`not checked` in S8):** S8 ran in Chromium light mode at `390` and `1440`.
