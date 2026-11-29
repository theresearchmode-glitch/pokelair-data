# Sky S7 Report — Reg M-D Night Rehearsal in the Browser (`origin/main` vs `origin/alt/hh-launch6`)

What I'd need to know that I wasn't told: Nothing missing.

- **Job:** S7 (`origin/alt/sky-jobs:docs/sky/queue.md` — report only, no code changes)
- **Branch:** `alt/sky-s7-md-rehearsal` (branched from `origin/alt/hh-launch6` at `fb844d803`)
- **Commits compared:**
  - `origin/main` at `e0d3f5a56` (before Kip 117 / Kip 126+126b / Kip 127 / Maggi M57 fixes)
  - `origin/alt/hh-launch6` at `fb844d803` (includes Kip 106 `50697d47c`, Maggi M57 `9e296ba9b`, Kip 117 `c990eb3cd`, Kip 126+126b `da6cef529`, Kip 127 `fb844d803`)
- **Day-1 `out/` shapes tested (`checked` via `scratch/s7-write-out.mjs`):**
  - `reg.json`: `{id: 'M-D', name: 'Reg M-D', sd: 'gen9championsvgc2026regmd', since: '2026-12-02', checked: '2026-12-02T03:00:00Z', switched: {from: 'M-C', to: 'M-D', on: '2026-12-02'}}`
  - `track.json`: `{v: 1, reg: 'M-D', since: null, last: null, ev: [], mons: [], snaps: 0}`
  - `practice.json`: `{reg: 'M-D', opp: [], rounds: []}`
  - `events.json`: `{reg: 'M-D', events: []}`
  - `weekly.json`: `{}`
  - `limitless.json`, `meta_tour.json`, `teams.json`, `meta_ladder.json`, `meta_ingame.json`, `history.json`, `model.json`, `info.json`, `perf.json`: empty day-1 shapes from `reg-guard.mjs` `emptyFor(..., 'M-D')` (plus empty `out/split/index.json`).
- **Browser & Clock:** Playwright Chromium at `390x844` and `1440x900` with `ctx.clock.setFixedTime(new Date('2026-12-02T03:00:00Z'))` and `NP_PRERENDER_NOW=2026-12-02T03:00:00Z` during build (`156` browser views total: `66` HTTP views + `12` page-guard views per branch; `checked`).

---

## 1. Commands Run

1. **Build `origin/main` (`e0d3f5a56`) and `origin/alt/hh-launch6` (`fb844d803`) public sites with S7 day-1 `out/` shapes:**
   - Command:
     ```bash
     git checkout --detach origin/main &&
     node .../s7-write-out.mjs &&
     PUBLIC_SITE_ANYWHERE=1 NP_PRERENDER_NOW=2026-12-02T03:00:00Z node public-site.mjs /tmp/sky-s7-main &&
     git reset --hard HEAD && git clean -fd -- out/ app/dist &&
     git switch -C alt/sky-s7-md-rehearsal origin/alt/hh-launch6 &&
     git checkout origin/main -- out/calendar.json out/post.json &&
     node .../s7-write-out.mjs &&
     PUBLIC_SITE_ANYWHERE=1 NP_PRERENDER_NOW=2026-12-02T03:00:00Z node public-site.mjs /tmp/sky-s7-launch6 &&
     git reset --hard HEAD && git clean -fd -- out/ app/dist
     ```
   - Exit code: `0`
   - Last lines:
     - `main`: `public-site: 1650 files in ../../../../tmp/sky-s7-main (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
     - `hh-launch6`: `public-site: 1650 files in ../../../../tmp/sky-s7-launch6 (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
   - Plain meaning: Both branches built full 1,650-file public sites cleanly with the exact S7 day-1 `out/` shapes (`weekly: {}` passes `public-site.mjs` `typeof v === 'object'` and `no-names.mjs`) (`checked`).

2. **Playwright 156-view browser rehearsal (`390` & `1440` at `2026-12-02T03:00:00Z`):**
   - Command: `timeout 540 node .../s7-rehearsal.mjs`
   - Exit code: `0`
   - Exact last line: `S7 DONE: mainHttp=66 mainRaw=12 launch6Http=66 launch6Raw=12`
   - Plain meaning: Completed all 66 HTTP route×width views and 12 direct page-guard views on `origin/main` and repeated the identical 66 + 12 views on `origin/alt/hh-launch6` (`checked`).

---

## 2. Key Architectural Finding: Why HTTP `/data/*.json` Shields `main`, and Where `main` Still Breaks vs `hh-launch6`

There are **two layers** between `out/*.json` and `V2.pages.<route>.draw()` (`checked` by reading `app/src/app/03-persistence.js:101` and `app/src/app/05-data-clean.js:17-88`):

1. **Layer 1 — HTTP `/data/*.json` fetch through `05-data-clean.js` (`Part A` below):**
   - When the browser fetches `/data/track.json` (`{since: null, ...}`), `/data/practice.json` (`{opp: [], rounds: []}`), `/data/events.json` (`{events: []}`), and `/data/weekly.json` (`{}`), the cleaners in `app/src/app/05-data-clean.js` reject incomplete/empty shapes and return **`null`**:
     - `cleanTrack(v)` (`line 75`): requires `/^\d{4}-\d{2}-\d{2}$/.test(String(v.since || ''))` -> returns `null` when `since: null`.
     - `cleanPractice(v)` (`lines 37, 48`): requires `Array.isArray(v.dict)` and `rounds.length > 0` -> returns `null`.
     - `cleanEvents(v)` (`lines 18, 34`): requires `Array.isArray(v.dict)` and `events.length > 0` -> returns `null`.
     - `cleanWeekly(v)` (`line 52`): requires `v.a && v.b` -> returns `null` on `{}`.
   - Because `META.track`, `META.practice`, `META.events`, and `META.weekly` all become `null` in `03-persistence.js`, **normal HTTP navigation hits `if (!T)` / `if (!P)` / `if (!D)` / `if (!W)` even on `origin/main`**, giving `0` `pageerror`s and `0` `'undefined'`/`'NaN'`/`'Invalid Date'` strings over plain HTTP on both branches (`checked`).
   - **What DOES change over plain HTTP between `origin/main` (`e0d3f5a56`) and `origin/alt/hh-launch6` (`fb844d803`):**
     - **All 346 `/pokemon/<slug>` `<meta name="description">` tags (Kip 126+126b):**
       - On **`origin/main`**: `<meta name="description">` claims `"Garchomp in Pokémon Champions doubles: its best tournament set, its rating and its best partners, from real tournament results. Free, no account."` even when Reg M-D has 0 tournament results and the page says `"Not rated yet"`.
       - On **`origin/alt/hh-launch6`**: `<meta name="description">` switches automatically to Rule 3 day-1 copy naming **Reg M-D**: `"Garchomp in Pokémon Champions (Reg M-D): Dragon/Ground, 102 base Speed. VGC doubles set, damage calc & speed tiers, updated daily."` (`checked` on `/pokemon/garchomp` and `/pokemon/raichu-mega-y` at `390` & `1440`).

2. **Layer 2 — Page-level `V2.pages.<route>.draw()` guards when `META.*` holds the raw day-1 objects (`Part B` below — Kip 117's 5 page fixes, `checked` in Chromium at `390` & `1440`):**
   - Whenever `META.*` holds those exact day-1 shapes directly without `05-data-clean.js` turning them into `null`, **`origin/main` (`e0d3f5a56`) breaks in all 5 ways**, and **`origin/alt/hh-launch6` (`fb844d803`) fixes all 5 cleanly**:

| Day-1 Shape / Route (`390` & `1440`) | `origin/main` (`e0d3f5a56`) (`checked` in Chromium) | `origin/alt/hh-launch6` (`fb844d803`) (`checked` in Chromium) | Screenshots of Broken State on `main` |
|---|---|---|---|
| `track.json` `{v:1, reg:'M-D', since:null, last:null, ev:[], mons:[], snaps:0}` on `/track-record` | **CRASH (`major`):** Throws `RangeError: Invalid time value` (`V2.safeDraw` renders **`"PAGE · DIDN'T LOAD — This page didn't load."`**) | **FIXED:** Renders `"Collecting — The first results appear here after the next morning's data refresh."` (`threw=null`, `0` bad tokens) | `sky-s7-shots/main-raw-track-null-since-390.png`, `sky-s7-shots/main-raw-track-null-since-1440.png` |
| `track.json` `{v:1, reg:'M-D', since:null, ...}` on `/how-it-works` | **BROKEN TEXT (`major`):** Step 2 (`Check the receipts.`) renders **`"Tracking since Invalid Date · 0 events checked"`** (`badTokens: ["Invalid Date"]`) | **FIXED:** Renders `"Every rating is saved daily and checked against later events"` (`0` bad tokens) | `sky-s7-shots/main-raw-method-null-since-390.png`, `sky-s7-shots/main-raw-method-null-since-1440.png` |
| `practice.json` `{reg:'M-D', opp:[], rounds:[]}` on `/practice` | **BROKEN UI (`major`):** Draws `Practice With a Real Team (? ? ? ? ? ?)` + live **`Start`** button (`[data-ppgo]`) with `0` opponents and **no `Today's underdog`** | **FIXED:** Draws `"Practice games appear after the next data refresh."` + **`Today's underdog`** (`hasStartBtn=false`, `hasUnderdog=true`) | `sky-s7-shots/main-raw-practice-empty-opp-390.png`, `sky-s7-shots/main-raw-practice-empty-opp-1440.png` |
| `events.json` `{reg:'M-D', events:[]}` + `calendar: {ev:[]}` on `/events` | **CRASH (`major`):** Throws `TypeError: Cannot read properties of undefined (reading 'url')` -> **`"This page didn't load."`** | **FIXED:** Draws `"Recent tournament top cuts appear after the next data refresh."` + **`Today's underdog`** (`threw=null`, `hasUnderdog=true`) | `sky-s7-shots/main-raw-events-empty-arr-390.png`, `sky-s7-shots/main-raw-events-empty-arr-1440.png` |
| `weekly.json` `{}` on `/this-week` | **CRASH (`major`):** Throws `TypeError: Cannot read properties of undefined (reading 'n')` -> **`"This page didn't load."`** | **FIXED:** Draws `"This week's changes appear after the next data refresh."` + **`Today's underdog`** (`threw=null`, `hasUnderdog=true`) | `sky-s7-shots/main-raw-weekly-empty-obj-390.png`, `sky-s7-shots/main-raw-weekly-empty-obj-1440.png` |

---

## 3. Remaining Day-1 Browser Issues Still Present on BOTH `origin/main` AND `origin/alt/hh-launch6`

Even on `origin/alt/hh-launch6` (`fb844d803`), four day-1 browser issues remain (`checked` at `390` & `1440`):

1. **`cleanTrack` + `track.js:42-43` renders `"NaN days of ratings saved"` if `since` is set while `last` is `null` (`minor`):**
   - **Input:** `cleanTrack({v: 1, reg: 'M-D', since: '2026-12-02', last: null, ev: [], mons: [], snaps: 0})` on `/track-record` (`390` & `1440`).
   - **Now:** `cleanTrack` (`05-data-clean.js:75,88`) checks `v.since` but coerces `last: str(null, 10)` to `""`, and Kip 117's guard in `track.js:42` checks `!T.since` without checking `!T.last`. `Date.parse('' + 'T12:00:00Z')` returns `NaN`, rendering **`"Dec 2 tracking since · NaN days of ratings saved · 0 events checked so far"`** on **both** `main` and `hh-launch6` (`checked`). *(Note: `track.mjs` always writes `since` and `last` together from `snaps`, so `track.mjs` itself won't emit `{since: '2026-12-02', last: null}`, making this `minor`; guarding `!T.since || !T.last` in `track.js:42` closes it.)*
   - **Screenshots:** `docs/rebuild/test-runs/sky-s7-shots/launch6-clean-track-null-last-390.png`, `docs/rebuild/test-runs/sky-s7-shots/launch6-clean-track-null-last-1440.png`, `docs/rebuild/test-runs/sky-s7-shots/main-clean-track-null-last-390.png`, `docs/rebuild/test-runs/sky-s7-shots/main-clean-track-null-last-1440.png`.

2. **`/usage` (`app/src/v2/pages/usage.js:107`) renders a blank `"1 The top ten"` card with `0` rows and no `Today's underdog` (`major`, same as S5 Finding 2):**
   - **Input:** Open `/usage` over HTTP at `390` or `1440` with `meta_tour.json` / `meta_ingame.json` / `meta_ladder.json` stamped `M-D` and `top: []`.
   - **Now:** `cleanMeta` returns truthy `{top: [], more: []}`, bypassing `if (!d)` on line 107 and drawing `"1 The top ten — This list ranks them; it gives no shares."` above an empty `.us-sheet` with **no empty message and no `Today's underdog`** on both `main` and `hh-launch6`.
   - **Screenshots:** `docs/rebuild/test-runs/sky-s7-shots/http-main-usage-390.png`, `docs/rebuild/test-runs/sky-s7-shots/http-main-usage-1440.png`.

3. **`/winning-teams` (`app/src/v2/pages/winning.js:94`) omits `Today's underdog` on empty `teams: []` (`minor`, same as S5 Finding 3):**
   - **Input:** Open `/winning-teams` over HTTP at `390` or `1440` with `teams.json` `{reg: 'M-D', teams: []}`.
   - **Now:** Renders `<p class="tm-sub">Top teams appear here after the next data refresh.</p>` without `Today's underdog` on both `main` and `hh-launch6`.
   - **Screenshots:** `docs/rebuild/test-runs/sky-s7-shots/http-main-winning-teams-390.png`, `docs/rebuild/test-runs/sky-s7-shots/http-main-winning-teams-1440.png`.

4. **`U(p)` (`app/src/app/01-state.js:43`) falls back to Reg `M-C` `p.u` without `builtinOk()`, populating `/speed`, `/calc`, and `/pokemon/<slug>` top-20/30 threats with `M-C` usage (`major`, same as S5 Finding 1):**
   - **Input:** Open `/speed` (or `/calc` Step 2 / `/pokemon/garchomp` Step 2) over HTTP at `390` or `1440`.
   - **Now:** Shows `"Your six vs the top 20"` / `"top 30 threats"` from Reg `M-C` `p.u` with no `M-C` fallback notice on both `main` and `hh-launch6`.
   - **Screenshots:** `docs/rebuild/test-runs/sky-s7-shots/http-main-speed-390.png`, `docs/rebuild/test-runs/sky-s7-shots/http-main-speed-1440.png`.

---

## 4. Full 33-Route HTTP Rehearsal Table (`390` & `1440` at `2026-12-02T03:00:00Z`)

Across all 66 HTTP views on `origin/main` (`e0d3f5a56`) and all 66 HTTP views on `origin/alt/hh-launch6` (`fb844d803`):
- **`pageerror`s:** `0` on `main`, `0` on `hh-launch6` (`checked`)
- **Unexpected `console.error`s:** `0` on `main`, `0` on `hh-launch6` (`checked`)
- **`'undefined'` / `'NaN'` / `'Invalid Date'` tokens over HTTP:** `0` on `main`, `0` on `hh-launch6` (`checked`)
- **Horizontal overflow (`scrollWidth > innerWidth + 1` at `390` & `1440`):** `0` on `main`, `0` on `hh-launch6` (`checked`)

| Route (`390` & `1440`) | Page Errors (`main` / `launch6`) | Bad Tokens (`main` / `launch6`) | Underdog (`main` / `launch6`) | Reg Name Says `M-D` (`checked`) | `main` vs `hh-launch6` HTTP Notes (`checked`) |
|---|---|---|---|---|---|
| `/` (`home`) | `0 / 0` | `0 / 0` | No / No | **Yes** (`for Reg M-D.`, `Day 1 of Reg M‑D · 0 events`) | Identical visible text; `hh-launch6` adds `Organization` JSON-LD (Kip 127) |
| `/team` (sample 6) | `0 / 0` | `0 / 0` | No / No | **Yes** (`Legal for Reg M-D ✓`) | Score explicitly says `"Graded against Reg M‑C's teams until Reg M‑D results arrive."` |
| `/team` (empty) | `0 / 0` | `0 / 0` | **Yes / Yes** | No reg text | Shows `Today's underdog` |
| `/build` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`Build · Reg M-D doubles`) | Winning Cores empty state shows `Today's underdog` |
| `/battle` | `0 / 0` | `0 / 0` | No / No | No reg text | Clean |
| `/calc` | `0 / 0` | `0 / 0` | No / No | No reg text | Uses `U(p)` `M-C` top-30 fallback in Step 2 (Section 3 #4) |
| `/speed` | `0 / 0` | `0 / 0` | No / No | No reg text | Uses `U(p)` `M-C` top-20/30 fallback (Section 3 #4) |
| `/types` | `0 / 0` | `0 / 0` | No / No | No reg text | Clean |
| `/practice` | `0 / 0` | `0 / 0` | **Yes / Yes** | No reg text | `cleanPractice` -> `null` over HTTP; raw `META.practice` fixed on `hh-launch6` |
| `/test-run` | `0 / 0` | `0 / 0` | **Yes / Yes** | No reg text | Shows `Today's underdog` |
| `/meta` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`first Reg M‑D tournament results`, `Day 1 of Reg M‑D · 0 events`) | Shows `Today's underdog` |
| `/usage` | `0 / 0` | `0 / 0` | **No / No** | **Yes** (`.np-dnote` `Reg M-D`) | Blank `"1 The top ten"` card, no underdog (Section 3 #2) |
| `/sets` (Mega & `Garchomp`) | `0 / 0` | `0 / 0` | No / No | **Yes** (`.np-dnote` `Reg M-D`) | Shows `Not rated yet`; stale op.gg subtitle on `"Best data"` |
| `/winning-teams` | `0 / 0` | `0 / 0` | **No / No** | **Yes** (`.np-dnote` `Reg M-D`) | Missing `Today's underdog` (Section 3 #3) |
| `/this-week` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`.np-dnote` `Reg M-D`) | `cleanWeekly({})` -> `null` over HTTP; raw `{}` crash fixed on `hh-launch6` |
| `/events` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`.np-dnote` `Reg M-D`) | `cleanEvents` -> `null` over HTTP; raw `{events:[]}` crash fixed on `hh-launch6` |
| `/archetypes` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`.np-dnote` `Reg M-D`) | Shows `Today's underdog` |
| `/natures` | `0 / 0` | `0 / 0` | No / No | **Yes** (`.np-dnote` `Reg M-D`) | Static 5×5 grid + `"Nature numbers appear after the next data refresh."` |
| `/track-record` | `0 / 0` | `0 / 0` | No / No | **Yes** (`.np-dnote` `Reg M-D`) | `cleanTrack` -> `null` -> `"Collecting"` over HTTP; raw `{since:null}` crash fixed on `hh-launch6` |
| `/how-it-works` | `0 / 0` | `0 / 0` | No / No | **Yes** (`.np-dnote` `Reg M-D`) | `cleanTrack` -> `null` over HTTP; raw `{since:null}` `Invalid Date` fixed on `hh-launch6` |
| `/gifts` | `0 / 0` | `0 / 0` | No / No | **Yes** (`.np-dnote` `Reg M-D`) | Clean |
| `/compare` | `0 / 0` | `0 / 0` | No / No | No reg text | Clean |
| `/box` (sample 36) | `0 / 0` | `0 / 0` | No / No | No reg text | Cards show `Not rated yet` |
| `/box` (empty) | `0 / 0` | `0 / 0` | **Yes / Yes** | No reg text | Shows `Today's underdog` |
| `/about`, `/privacy`, `/about#feedback` | `0 / 0` | `0 / 0` | No / No | No reg text | Clean (`Data as of Dec 2.`) |
| `/pokemon` (A–Z) | `0 / 0` | `0 / 0` | No / No | No reg text | Clean 346-link static index |
| `/pokemon/garchomp` | `0 / 0` | `0 / 0` | No / No | **Yes** (`Reg M‑D`, `Legal in Reg M-D`) | **`hh-launch6` fixes `<meta name="description">`** to day-1 `(Reg M-D)` stats copy + adds `WebPage` JSON-LD |
| `/pokemon/raichu-mega-y` | `0 / 0` | `0 / 0` | No / No | **Yes** (`Reg M‑D`, `Legal in Reg M-D`) | **`hh-launch6` fixes `<meta name="description">`** to day-1 `(Reg M-D)` stats copy + adds `WebPage` JSON-LD |
| `/pokemon/not-a-pokemon` | `0 / 0` | `0 / 0` | **Yes / Yes** | **Yes** (`doesn't match a Pokémon in Reg M-D`) | 404 + `Today's underdog` |
| `/not-a-real-route` | `0 / 0` | `0 / 0` | **Yes / Yes** | No reg text | 404 + `Today's underdog` |

---

## 5. What I'm Unsure About / Not Checked

1. **Sub-360 (`320px`) and `720px` widths (`not checked` in this S7 run):** S7 specified `390` and `1440`; Maggi M57's two narrow-width overflow fixes on `hh-launch6` (`9e296ba9b`) specifically target `320–359` and `700–775`.
2. **Post-roster-PR state (`not checked`):** Both builds had `PAGE_REG = 'M-C'` in `24-sheet-data.js` (before `md-roster-step.mjs --reg M-D --write` runs on Dec 2), so `.np-dnote` displayed `"Numbers are from Reg M-D. Anything new in Reg M-D may be missing until NastyPlot is updated for it."` on Home/Meta routes.
