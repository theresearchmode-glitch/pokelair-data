# Sky S5 Report — Reg M-D Day-One Browser Check

What I'd need to know that I wasn't told: Nothing missing.

- **Job:** S5 (`origin/alt/sky-jobs:docs/sky/queue.md` — report only, no code changes)
- **Branch:** `alt/sky-md-dayone` (from `origin/claude/design6` at `8bb163d78`)
- **Clock in Playwright:** `ctx.clock.setFixedTime(new Date('2026-12-02T03:00:00Z'))` — checked (verified `new Date().toISOString() === '2026-12-02T03:00:00.000Z'` inside `page.evaluate()` across all 70 views)
- **Viewports:** `390x844` (mobile) and `1440x900` (desktop) — checked (33 switched route states × 2 widths = 66 views, plus 2 pre-switch route states × 2 widths = 4 views; **70 browser views total**)

---

## 1. Commands Run

1. **Pre-switch public site build (`out/` still on `M-C` from `origin/main`, to verify the Dec 2 `03:00 UTC` gap before `reg-guard` runs):**
   - Command: `git checkout origin/main -- out/ && node public-site.mjs site-pre`
   - Exit code: `0`
   - Last line: `public-site: 1650 files in site-pre (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
   - Plain meaning: Built the clean pre-switch public site (`site-pre/`) with `M-C` data so the `02:00–06:00 UTC` window before `reg-guard` runs could be compared side by side with the post-switch state (`checked` by running `node public-site.mjs site-pre`).

2. **Offline `M-D` regulation switch + full 19-step offline pipeline + `public-site.mjs` build (following Maggi's `maggi-M33-md-dryrun.md` steps with Node clock fixed to `2026-12-02T02:05:00Z`):**
   - Command:
     ```bash
     NODE_OPTIONS="--import .../fake-dec2.mjs" bash -c '
       node reg-guard.mjs &&
       node practice.mjs --offline &&
       node events.mjs &&
       node weekly.mjs &&
       node model.mjs &&
       node six.mjs &&
       node ctr.mjs &&
       node model-guard.mjs &&
       node leads.mjs &&
       node reg-guard.mjs &&
       node perf.mjs &&
       node regstate.mjs &&
       node crosscheck.mjs &&
       node ratings-snapshot.mjs &&
       node ckwin-snapshot.mjs &&
       node scoreboard.mjs &&
       node track.mjs &&
       node reg-guard.mjs &&
       node split-docs.mjs &&
       node public-site.mjs site
     '
     ```
   - Exit code: `0`
   - Last lines:
     - First `reg-guard.mjs`: emptied 22 `M-C` / unstamped `out/*.json` files into `out/archive/M-C/` and preserved the 6 `EXEMPT` files (`calendar.json`, `official_perf.json`, `ratings_log.json`, `reg.json`, `scoreboard.json`, `skips.json`).
     - Second & third `reg-guard.mjs`: `ok` on every file (0 files re-emptied).
     - `public-site.mjs`: `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
   - Plain meaning: Every daily data file in `site/data/*.json` was stamped `M-D` (`2026-12-02`), passed `app/test/no-names.mjs`, and built cleanly into `site/` (`checked` by running all 19 scripts + `public-site.mjs`).

3. **70-view Playwright Chromium inspection (`390x844` & `1440x900` at `2026-12-02T03:00:00Z`):**
   - Command: `timeout 540 node .../s5-final-run.mjs`
   - Exit code: `0`
   - Last line: `S5_FINAL: pre=4 switched=66 total=70 consoleErr=0 pageErr=0 http4xx=0 badTokens=0 tierLeaks=0`
   - Plain meaning: Across all 4 pre-switch views and all 66 post-switch views (`33` route states × `2` widths), there were **0 `pageerror` exceptions**, **0 unexpected `console.error` messages**, **0 unexpected HTTP 4xx/5xx asset/data responses**, **0 `NaN`/`undefined`/`Infinity`/`[object ...]` text leaks**, and **0 numeric tier/rank badges (`S–F tier`, `#N of M`) on unrated Pokémon** (`checked` via Playwright listeners and DOM evaluation).

---

## 2. Summary Against HH's Five S5 Criteria

1. **No console / page errors:** **PASS** — `0` `pageerror`s and `0` unexpected `console.error`s across all 70 views (`390` and `1440`) (`checked` via `page.on('pageerror')` and `page.on('console')`; the two intentional 404 routes `/pokemon/not-a-pokemon` and `/not-a-real-route` only log Chromium's native resource 404 for the document URL itself).
2. **`"Not rated yet"` where it should be:** **PASS** — Shown with zero numeric rating and zero tier letter on `/pokemon/garchomp` (`"No tournament teams yet: not rated yet."` + pill `Not rated yet`), `/pokemon/raichu-mega-y` (`Mega · Not rated yet`), `/box` cards & Mega pills (`Not rated yet`), and `/sets` (`Not rated yet`), while Home's `.sd-top` (`V2.sdTop`) hides cleanly when `V2.ratedRows()` is empty (`checked` in DOM text at `390` and `1440`).
3. **`"Reg M-D has started"` line vs `"Day 1 of Reg M‑D · 0 events"`:** **CHECKED (two states at `Dec 2, 03:00 UTC`):**
   - **Pre-switch (`site-pre`, `02:00–06:00 UTC` before `reg-guard` switches `out/reg.json`):** Home renders `.f3-md-l` = `"Reg M-D has started: our numbers switch to it at the next data update."` at `1440` and `.f3-md-s` = `"Reg M-D has started."` at `390`, flips `h1` to `"Rate your Pokémon Champions team for Reg M-D."`, and labels the receipt `"The last Reg M-C winning team · ..."` (`checked` on `site-pre` at `390` and `1440`).
   - **Post-switch (`site`, after `reg-guard` switches `out/reg.json` to `M-D`):** `V2.mdCountdown` intentionally hides (`app/src/v2/shell.js:324`: *"It hides as soon as the data knows M-D"*) and `V2.regDay` renders **`"Day 1 of Reg M‑D · 0 events"`** on `/` and `/meta`, while Home's receipt switches to `"No winning team in today's data yet. The receipt prints after the next event."` (`checked` on `site` at `390` and `1440`). Also, because `PAGE_REG` in `app/src/app/24-sheet-data.js` is `'M-C'` until `md-roster-step.mjs --reg M-D` runs, `.np-dnote` displays `"Numbers are from Reg M-D. Anything new in Reg M-D may be missing until NastyPlot is updated for it."` (`checked`).
4. **No `M-C` numbers presented as current:** **1 MAJOR BUG FOUND (`U(p)` in `01-state.js:43`)** — Every explicit `M-C` string on the switched site is properly labelled as a temporary fallback (`/team`: `"Graded against Reg M‑C's teams until Reg M‑D results arrive"`), **except** `U(p)` in `app/src/app/01-state.js:43` falls back to `p.u || 0` (the built-in Reg `M-C` usage share on `ROSTER`) without checking `builtinOk()`. That causes `metaThreats(30)` (`app/src/app/12-meta-threats.js:11`) to feed **Reg `M-C`'s top 20 / top 30 most-used Pokémon** into `/speed`, `/calc`, and `/pokemon/<slug>` Step 2 (`Hit list`) presented as `"the top 20"` / `"the top 30"` with no `M-C` fallback notice (`checked` via DOM inspection, code trace, and screenshots).
5. **Underdog empty states where data is missing:** **1 MAJOR + 1 MINOR GAP FOUND** — `Today's underdog` renders cleanly on `/meta`, `/this-week`, `/events`, `/archetypes`, `/practice`, `/test-run`, `/build`, empty `/team`, empty `/box`, `/pokemon/not-a-pokemon`, and `/not-a-real-route` (`checked`), **but**:
   - **`/usage`** (`major`) renders a blank `"1 The top ten"` card with 0 rows and no empty message or underdog because `d` (`{top: [], more: []}`) is non-null (`app/src/v2/pages/usage.js:107`).
   - **`/winning-teams`** (`minor`) renders `<p class="tm-sub">Top teams appear here after the next data refresh.</p>` without `Today's underdog` (`app/src/v2/pages/winning.js:94`).

---

## 3. Bugs & Anomalies Found (With Proof & Screenshots)

### Finding 1 (`major`): `U(p)` ignores `builtinOk()`, leaking Reg M-C's top 20/30 threats into `/speed`, `/calc`, and `/pokemon/<slug>` as current
- **Where:** `app/src/app/01-state.js:43` -> `app/src/app/12-meta-threats.js:11` (`metaThreats(30)`) -> `app/src/v2/pages/speed.js:27,68`, `app/src/v2/pages/calc.js:42,97`, `app/src/v2/pages/pokemon.js:172,195`.
- **Root cause (`checked` by reading `01-state.js:37-43` and `16-outside-performance-data.js:97-98`):**
  - `builtinOk()` returns `false` once `META.reg.id === 'M-D' !== BUILTIN_REG ('M-C')`, which properly blocks `PERF_RAW`, `RESULTS`, `gameRow`, and `sdRow`.
  - However, `U(p)` in `01-state.js:43` is:
    `function U(p){const f=S.format;if(!(f in usageCache))usageCache[f]=liveUsage(f);const m=usageCache[f];if(m)return m.get(p.n)||0;return p.u||0}`
  - On M-D day 1, `meta_ladder.top`, `meta_tour.top`, and `meta_ingame.top` are all `[]`, so `liveUsage('doubles')` returns `null`, and `U(p)` returns `p.u || 0` — **Reg M-C's hardcoded usage share** on `ROSTER`!
- **Proof (`input -> now -> should`):**
  - **Input:** Open `/speed` (or `/calc` Step 2 `"Against the field"`, or `/pokemon/garchomp` Step 2 `"Hit list"`) at `2026-12-02T03:00:00Z` with `out/` switched to `M-D` (`0` M-D events/battles).
  - **Now:** `/speed` displays `Who moves first. Your six vs the top 20.`, `outspeeds 87% of the top 30 threats`, and `Each share counts all top 30 threats; the ladder shows the 20 most used that aren't on your team.` populated from Reg M-C's `p.u` (`Mega Garchomp Z`, `Mega Raichu Y`, `Mega Gengar`, `Mega Salamence`, etc.) with **no mention of Reg M-C**. `/calc` and `/pokemon/<slug>` likewise run `"against the top 30"` from Reg M-C `p.u`.
  - **Should:** Either `U(p)` should gate `p.u` on `builtinOk()` (so `/speed`, `/calc`, and `/pokemon/<slug>` show an honest day-one empty/team-only state when no M-D usage exists yet), **or** if M-C usage is kept as a day-one fallback like `/team`'s Strength Score, the copy on `/speed`, `/calc`, and `/pokemon/<slug>` must explicitly label those threats as Reg M-C's most-used until Reg M-D usage arrives.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s5-shots/speed-mc-threats-390.png`
  - `docs/rebuild/test-runs/sky-s5-shots/speed-mc-threats-1440.png`

### Finding 2 (`major`): `/usage` renders a blank `"1 The top ten"` card with 0 rows instead of an empty state + `Today's underdog`
- **Where:** `app/src/v2/pages/usage.js:97-118`.
- **Root cause (`checked` by reading `usage.js:97-118` and `reg-guard.mjs:17,30,31`):**
  - `reg-guard.mjs` writes `{reg: "M-D", top: [], more: [], ...}` to `meta_tour.json`, `meta_ingame.json`, and `meta_ladder.json`.
  - `cleanMeta` (`01-state.js:30`) returns a truthy object `{top: [], more: [], ...}` for each of the three sources.
  - `usage.js:107` checks `if (!d)` instead of `if (!d || !rows.length)` (and its line 107 fallback also lacks `V2.dayDog()` / `V2.emptyHtml`). So `usage.js` falls through to line 113 and renders `<section class="k-step us-s1">...<h2>The top ten</h2><span>This list ranks them; it gives no shares.</span><div class="us-sheet">...</div></section>` with **0 rows** on all three source tabs (`Ranked ladder`, `Online tournaments`, `Showdown ladder`).
- **Proof (`input -> now -> should`):**
  - **Input:** Open `/usage` at `390x844` or `1440x900` on M-D day 1 (`top: []` in all three usage docs).
  - **Now:** Renders `"1 The top ten — This list ranks them; it gives no shares."` above a blank card with an empty `0% 50% 100%` axis, zero Pokémon rows, no explanation that Reg M-D usage hasn't arrived yet, and no `Today's underdog`.
  - **Should:** When `!d || !rows.length`, render the day-one empty state (`V2.emptyHtml('Usage appears after the next data refresh.')` with `Today's underdog`), matching `/meta`, `/this-week`, `/events`, and `/archetypes`.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s5-shots/usage-empty-390.png`
  - `docs/rebuild/test-runs/sky-s5-shots/usage-empty-1440.png`

### Finding 3 (`minor`): `/winning-teams` empty state omits `Today's underdog`
- **Where:** `app/src/v2/pages/winning.js:94`.
- **Root cause (`checked` by reading `winning.js:94`):**
  - Line 94 returns `<div class="ra gsp wt wt2">${top}<div class="gs-body"><p class="tm-sub">Top teams appear here after the next data refresh.</p></div></div>` instead of calling `V2.emptyHtml('Top teams appear here after the next data refresh.')` (which appends `V2.dayDog()`, as `events.js`, `thisweek.js`, `archetypes.js`, `meta.js`, `practice.js`, and `gauntlet.js` all do).
- **Proof (`input -> now -> should`):**
  - **Input:** Open `/winning-teams` at `390x844` or `1440x900` on M-D day 1 (`META.teams.teams = []`).
  - **Now:** Shows a lone `<p class="tm-sub">Top teams appear here after the next data refresh.</p>` over empty whitespace with no `Today's underdog`.
  - **Should:** Include `V2.emptyHtml(...)` (`Today's underdog`) so every empty Meta Tournaments tab has the consistent underdog empty state.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s5-shots/winning-teams-390.png`
  - `docs/rebuild/test-runs/sky-s5-shots/winning-teams-1440.png`

### Finding 4 (`minor`): `/sets` on `"Best data"` shows stale `"Official in-game ranked battles, paused since Nov 17 (op.gg)"` subtitle and contradictory `"Best data covers every Pokémon"` empty text
- **Where:** `app/src/app/21-sets.js:40` (`mainSource`) and `app/src/v2/pages/sets.js:15,76`.
- **Root cause (`checked` by reading `02-set-data.js:45-64`, `21-sets.js:40`, and `sets.js:15,76`):**
  - On M-D day 1 (`!builtinOk()` and all live lists `top: []`), `setFor(p, 'doubles', 'ingame')` produces `st.mv = []` and `st.src.mv = undefined`.
  - `mainSource(st)` in `21-sets.js:40` checks `s === 'sd'`, `'tour'`, `'ladder'`, and unconditionally defaults its `else` branch to `'Official in-game ranked battles, paused since Nov 17 (op.gg)'` even when `s` (`st.src.mv`) is `undefined`.
  - Then for any non-Mega Pokémon (e.g. `Garchomp`), `hasSet(t)` is `false`, so `sets.js:76` prints `'Not among the top Pokémon in this list. "Best data" covers every Pokémon.'` **while `"Best data"` is the active chip**! (For a Mega like `Mega Charizard Y`, `hasSet(t)` is `true` only because its Mega Stone and Ability are fixed, so it renders Item + Ability with 0 moves under the op.gg subtitle.)
- **Proof (`input -> now -> should`):**
  - **Input:** Open `/sets` on M-D day 1 with `Garchomp` selected and `"Best data"` active (`390` and `1440`).
  - **Now:** Subtitle under `"Best data"` reads `"Official in-game ranked battles, paused since Nov 17 (op.gg)"`, and the panel body reads `'Not among the top Pokémon in this list. "Best data" covers every Pokémon.'` while `"Best data"` is already selected.
  - **Should:** When `!st.src.mv` (no set data exists in any source yet for the new regulation), `mainSource(st)` and `sets.js:76` should say set data appears after the first Reg M-D data refresh rather than naming the Nov 17 M-C op.gg snapshot or telling the user to switch to `"Best data"`.
- **Screenshots (`checked` visually):**
  - `docs/rebuild/test-runs/sky-s5-shots/sets-bestdata-garchomp-390.png`
  - `docs/rebuild/test-runs/sky-s5-shots/sets-bestdata-garchomp-1440.png`

---

## 4. Full Route-by-Route Results (`390x844` & `1440x900` at `2026-12-02T03:00:00Z`)

All 70 views below were checked in Playwright Chromium (`checked` via `scratch/s5-final-run.mjs`).

### A. Pre-Switch Window (`site-pre`, `out/reg.json` still `M-C` at `2026-12-02T03:00:00Z`)

| Route | Widths | Console / Page / 4xx Errors | Day-One / `Reg M-D has started` State (`checked`) |
|---|---|---|---|
| `/` (`home`) | `390`, `1440` | `0 / 0 / 0` | `h1` flips to `"Rate your Pokémon Champions team for Reg M-D."`; `.f3-md-l` (`1440`) = `"Reg M-D has started: our numbers switch to it at the next data update."`; `.f3-md-s` (`390`) = `"Reg M-D has started."`; receipt header = `"The last Reg M-C winning team · ..."` |
| `/meta` | `390`, `1440` | `0 / 0 / 0` | Shows `.np-dnote` age warning + `Reg M‑C doubles · 18,009 tournament teams` (explicitly labelled `Reg M‑C` until `reg-guard` switches `out/`) |

### B. Post-Switch Day One (`site`, `out/` switched to `M-D` as `reg-guard` does, at `2026-12-02T03:00:00Z`)

| Route | Widths | Underdog (`390`/`1440`) | `Not rated yet` (`390`/`1440`) | Console / Page / 4xx | Observed Day-One Behaviour (`checked`) |
|---|---|---|---|---|---|
| `/` (`home`) | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | `h1` = `"...for Reg M-D."`; `.f3-md` = `"Day 1 of Reg M‑D · 0 events"`; receipt = `"No winning team in today's data yet. The receipt prints after the next event."`; `.sd-top` hidden cleanly (`0` rated rows); zero `M-C` mentions |
| `/team` (sample 6) | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Legal badge = `"Legal for Reg M-D ✓"`; Strength Score `83` explicitly labelled `"Graded against Reg M‑C's teams until Reg M‑D results arrive."`; `#tm-yg` (`Your Games`) shows `"None logged yet"` cleanly |
| `/team` (empty) | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Six spots, all yours."` + `Today's underdog` card |
| `/build` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Build · Reg M-D doubles"`; Winning Cores empty state renders `Today's underdog` (`"Winning cores appear once enough tournament games are in."`) |
| `/battle` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Team preview tool loads cleanly; zero `M-C` teams offered |
| `/calc` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | 1v1 damage calculator works cleanly; Step 2 `"Against the field"` (`"Your best hit on each top threat"`) uses Reg `M-C` `p.u` via `U(p)` (**Finding 1**) |
| `/speed` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Shows `"Your six vs the top 20"` / `"top 30 threats"` from Reg `M-C` `p.u` via `U(p)` with no `M-C` label (**Finding 1**, screenshots saved) |
| `/types` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Pure type & ability chart; clean at `390` & `1440` |
| `/practice` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Practice games appear after the next data refresh."` + `Today's underdog` |
| `/test-run` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Top tournament teams load with the daily data. Check back after the next refresh."` + `Today's underdog` |
| `/meta` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Ratings start with the first Reg M‑D tournament results. Until a Pokémon has played, it isn't rated: no guesses."` + `"Day 1 of Reg M‑D · 0 events"` + `Today's underdog` |
| `/usage` | `390`, `1440` | **No / No** | No / No | `0 / 0 / 0` | **Finding 2 (`major`):** Blank `"1 The top ten"` card with 0 rows and no empty state / underdog (screenshots saved) |
| `/sets` (Mega default) | `390`, `1440` | No / No | **Yes / Yes** | `0 / 0 / 0` | Shows `Not rated yet`, `–` win rate; fixed Mega Stone + Ability with 0 moves under stale op.gg subtitle (**Finding 4**) |
| `/sets` (`Garchomp`) | `390`, `1440` | No / No | **Yes / Yes** | `0 / 0 / 0` | Shows `Not rated yet`; **Finding 4 (`minor`):** `"Official in-game ranked battles, paused since Nov 17 (op.gg)"` + contradictory `'Not among the top Pokémon in this list. "Best data" covers every Pokémon.'` (screenshots saved) |
| `/winning-teams` | `390`, `1440` | **No / No** | No / No | `0 / 0 / 0` | **Finding 3 (`minor`):** `"Top teams appear here after the next data refresh."` without `Today's underdog` (screenshots saved) |
| `/this-week` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"This week's changes appear after the next data refresh."` + `Today's underdog` |
| `/events` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Recent tournament top cuts appear after the next data refresh."` + `Today's underdog` |
| `/archetypes` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Team styles appear once tournament results are loaded."` + `Today's underdog` |
| `/natures` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Static 5×5 stat grid renders without `%` shares; Step 2 `"The line-up"` cleanly says `"Nature numbers appear after the next data refresh."` |
| `/track-record` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | `"Dec 2 tracking since · 1 day of ratings saved · 0 events checked so far"` + receipt `"Collecting. No event has been played after the first saved ratings yet. The first check appears the morning after one finishes."` |
| `/how-it-works` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Method explanation renders cleanly; zero `M-C` claims |
| `/gifts` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Mystery Gifts render cleanly (`post.json` is regulation-independent) |
| `/compare` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Side-by-side team comparison loads cleanly; zero `M-C` event winners listed |
| `/box` (sample 36) | `390`, `1440` | No / No | **Yes / Yes** | `0 / 0 / 0` | Every Pokémon card in My Box shows `Not rated yet` (no tier/score leak) |
| `/box` (empty) | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | `"Your box is empty... <Underdog> would love a spot."` + `Add <Underdog>` |
| `/about` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Static copy + `"Data as of Dec 2."` footer |
| `/privacy` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Clean |
| `/about#feedback` | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Feedback form renders cleanly |
| `/pokemon` (A–Z) | `390`, `1440` | No / No | No / No | `0 / 0 / 0` | Static 346-Pokémon A–Z index; zero `M-C` or numeric tier badges |
| `/pokemon/garchomp` | `390`, `1440` | No / No | **Yes / Yes** | `0 / 0 / 0` | `"Pokémon Champions · VGC doubles, Reg M‑D. No tournament teams yet: not rated yet."` + `Not rated yet` pill + `Legal in Reg M-D`; Step 2 (`Known associates`) omitted cleanly; Step 2 (`Hit list`) uses `metaThreats(30)` (**Finding 1**) |
| `/pokemon/raichu-mega-y` | `390`, `1440` | No / No | **Yes / Yes** | `0 / 0 / 0` | `"Mega · Not rated yet"` + `Legal in Reg M-D` + `Holds Raichunite Y`; Step 2 (`Hit list`) uses `metaThreats(30)` (**Finding 1**) |
| `/pokemon/not-a-pokemon` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | 404 page: `"This address doesn't match a Pokémon in Reg M-D."` + `Today's underdog` |
| `/not-a-real-route` | `390`, `1440` | **Yes / Yes** | No / No | `0 / 0 / 0` | 404 page: `"Nothing here. Wrong turn."` + `Today's underdog` |

---

## 5. What I'm Unsure About / Not Checked

1. **Post-`md-roster-step.mjs` roster update (`not checked`):** In production on Dec 2, once Showdown publishes `gen9championsvgc2026regmd` and `md-roster-step.mjs --reg M-D --write` updates `PAGE_REG` in `24-sheet-data.js` to `'M-D'`, the yellow `.np-dnote` banner (`"Numbers are from Reg M-D. Anything new in Reg M-D may be missing until NastyPlot is updated for it."`) will disappear. Here `PAGE_REG` remained `'M-C'`, matching day-one before the roster PR lands.
2. **Dark-theme screenshots (`not checked`):** All 70 day-one checks and 8 screenshots were run in the default light theme; dark-theme layout overlap was checked separately in S2 (`v2-overlap.mjs` night).
3. **WebKit / Firefox day-one clock (`not checked`):** Checked in Playwright Chromium at `390x844` and `1440x900`.
