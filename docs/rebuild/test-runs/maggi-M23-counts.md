# M23 — Cross-Page Team, Event & Pokémon Count Audit

- **Date (EST):** Sat Nov 28 09:01:38 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m23-counts` (branched from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `experiments/counts-agree-test.mjs`
  - `docs/rebuild/test-runs/maggi-M23-counts.md`
  - `app/src/v2/pages/battle.js`: **not touched** (per M23 instructions — HH's helper is fixing Battle's `0` on `alt/helper-a11y`).

## Findings

Audited every team, event, and Pokémon count printed across Home, Meta, Battle, Winning Teams, Events, My Team, This Week, Usage, Popular Sets, Natures, Archetypes, Build, Test Run, Track Record, How We Calculate, Pokémon pages, and the footer data line on **both** the Claude build (`app/dist/v2.html` with `origin/main` `out/`) and the public build (`public-site.mjs` with `origin/main` `out/`).

1. **All counts that represent the same quantity agree across both builds on today's data (`origin/main`, Nov 28):**
   - **Total tournament teams (`18,009`):** Home hero, Home tools, Meta kicker, Meta About (`Limitless` source line), Build Cores, and How We Calculate all read `RES.teams` (and `out/limitless.json` `tour.label` built from the same `E.length` in `update.mjs:174-184`). Pokémon pages display `18k` via `basisNum(H.tot, true)` (intentional short rounding of `18,009`).
   - **Recent tracked events (`114`):** Home tools (`114 events tracked`), Events (`114 events` = `104 online` + `10 official`, and `all 114` filter chip), and Meta About (`in 114 recent events` via `ratingTrack()`) all read `META.events.events.length`.
   - **Top-cut teams pool (`90`):** Winning Teams (`90 top-cut teams`), Archetypes (`90 top tournament teams`), and Battle opponent sheet (`pick one of 90 top tournament teams` when `META.teams` is loaded) all read `META.teams.teams.length`.
   - **28-day team sheets (`7,693` teams / `46,158` Pokémon):** Usage (`7,693 teams`) and Natures (`7,693 teams`, `46,158 Pokémon` = `6 × 7,693`) agree (`out/meta_tour.json` and `out/info.json` built from the same `recent` window in `update.mjs:225,245`).
   - **Pokémon counts (`346` rated vs `321` with tournament results):** Home hero (`346 Pokémon`), Home tools (`346 rated Pokémon`), and Meta (`346 rated`) agree via `V2.ratedRows().length` / `V2.sdData().herd.length`; Meta (`ranked among 321 with tournament results`), Popular Sets (`of 321`), Pokémon page (`of 321`), and How We Calculate (`321 Pokémon`) agree via `lairRank(p).of`.
   - **Intentionally distinct counts (clearly labeled):**
     - `568` Reg M-C tournaments (`out/limitless.json` `tournaments` / `out/model.json` `events`, full regulation Sep 12 – Nov 27).
     - `106` events checked on Track Record & How We Calculate (`META.track.ev.length`, events evaluated against saved daily ratings).
     - `44` events / `1,733` teams (this week) and `57` events / `2,203` teams (week before) on This Week (`META.weekly`).
     - `20` top teams on Test Run (`gauntletTeams().length`, top 20 slice of `META.teams.teams`).
2. **Battle's `"pick one of 0 top tournament teams"` above a filled list:**
   - **Confirmed root cause is solely in `app/src/v2/pages/battle.js:49-55`** (not elsewhere):
     - Line 49: `teams = gauntletTeams().slice(0, 10)` — falls back to built-in `TEAMS` when `META.teams` is absent/not loaded yet, so the list renders 10 teams.
     - Line 51 & 55: `all = (META.teams && META.teams.teams) || []` → `pick one of ${all.length} top tournament teams` renders `0` whenever `META.teams` is null/empty.
   - Left untouched per M23 instructions (being fixed on `alt/helper-a11y`).
3. **Origin of the historical `"10,209 vs 10,208 teams"` note:**
   - Built-in `app/src/data/data.js` still holds the fallback snapshot `"teams":10209` (Oct 24). On live/current `out/` data (`origin/main`), both `out/limitless.json` `results.teams` and `tour.label` come from the same `E.length` (`18,009`), so no off-by-one discrepancy exists on either build today.

## Complete Count Audit Table (Both Builds, `origin/main` `out/` Data)

All values checked via Playwright on `app/dist/v2.html` (Claude build) and `public-site.mjs` served over HTTP (Public build).

| Count | Where Shown | Source Expression | Claude Build | Public Build |
|-------|-------------|-------------------|--------------|--------------|
| Total tournament teams | Home hero (`stampede-hero.js:41` / `pubhome-f3.js:43`) | `RES.teams` | `18,009` | `18,009` |
| Total tournament teams | Home tools (`stampede-tools.js:99`) | `V2.sdData().teams` (`RES.teams`) | `18,009` | `18,009` |
| Total tournament teams | Meta kicker (`meta.js:89,93`) | `RES.teams` | `18,009` | `18,009` |
| Total tournament teams | Meta About sources (`meta.js:120,124`) | `pf.sources.tour` (`limitless.json` `E.length`) | `18,009` | `18,009` |
| Total tournament teams | Build Cores (`build.js:116`) | `RES.teams` | `18,009` | `18,009` |
| Total tournament teams | How We Calculate (`method.js:28,35`) | `RES.teams` | `18,009` | `18,009` |
| Total tournament teams (short) | Pokémon page lead (`pokemon.js:204` / `shell.js:450`) | `basisNum(RES.teams, true)` | `18k` | `18k` |
| Recent tracked events | Home tools (`stampede-tools.js:98,101`) | `V2.sdData().events` (`META.events.events.length`) | `114` | `114` |
| Recent tracked events | Events header & filters (`events.js:46-48,95`) | `META.events.events.length` (`online` + `official`) | `114` (`104` + `10`) | `114` (`104` + `10`) |
| Recent tracked events | Meta About track line (`meta.js:122`) | `ratingTrack().events` (`META.events.events.length`) | `114` | `114` |
| All reg tournaments | Meta About / How We Calculate (`limitless.json` / `model.json`) | `limitless.tournaments` / `META.model.events` | `568` | `568` |
| Track Record events checked | Track Record & How We Calculate (`track.js` / `method.js:30`) | `META.track.ev.length` | `106` | `106` |
| Top-cut teams pool | Winning Teams (`winning.js:12,85`) | `META.teams.teams.length` | `90` | `90` |
| Top-cut teams pool | Archetypes (`archetypes.js:50`) | `guideCounts().n` (`META.teams.teams.length`) | `90` | `90` |
| Top-cut teams pool | Battle opponent sheet (`battle.js:51,55`) | `(META.teams && META.teams.teams) \|\| []` | `90` (`0` if `META.teams` null) | `90` (`0` if `META.teams` null) |
| Test Run gauntlet pool | Test Run (`gauntlet.js`) | `gauntletTeams().length` (top 20 slice) | `20` | `20` |
| 28-day online teams | Usage (`usage.js`) | `META.doubles_tour.source` (`out/meta_tour.json`) | `7,693` | `7,693` |
| 28-day online teams / mons | Natures (`natures.js:46`) | `META.info.N` / `META.info.N * 6` | `7,693` / `46,158` | `7,693` / `46,158` |
| This Week (7d vs prior 7d) | This Week (`thisweek.js:59`) | `META.weekly.a.{n,ev}` / `META.weekly.b.{n,ev}` | `1,733` (`44` ev) / `2,203` (`57` ev) | `1,733` (`44` ev) / `2,203` (`57` ev) |
| Rated legal Pokémon | Home hero / Home tools / Meta (`stampede*.js`, `meta.js:119,123`) | `V2.ratedRows().length` / `V2.sdData().herd.length` | `346` | `346` |
| S-tier Pokémon | Meta board & About (`meta.js:116,123`) | `lTier(x.r.total).k === 'S'` / `x.r.total >= 80` | `13` | `13` |
| Pokémon with tour results | Meta / Popular Sets / Pokémon / Method (`lairRank`) | `lairRank(p).of` | `321` | `321` |
| My Team slots | My Team (`team.js`) | `members().length` of `6` | `6 of 6` | `6 of 6` |
| Footer data line | Every page (`shell.js:414,618,622`) | `V2.asOf()` (`dataDateText()`) | `Data as of Nov 28.` | `Data as of Nov 28.` |

## Local Checks (`[skip ci]`)

- **Syntax check:**
  - Command: `node --check experiments/counts-agree-test.mjs`
  - Exit code: `0` (clean)
- **Claude build (`app/dist/v2.html`):**
  - Command: `node app/build.mjs --v2 --preview-data && node experiments/counts-agree-test.mjs`
  - Exit code: `0`
  - Last line: `counts-agree-test: 13 passed, 0 failed`
- **Public build (`public-site.mjs` served over HTTP):**
  - Command: `node public-site.mjs site-m23` + `URL=http://127.0.0.1:18723/ node experiments/counts-agree-test.mjs`
  - Exit code: `0`
  - Last line: `counts-agree-test: 13 passed, 0 failed`
- **Other suites:** not checked (no production code modified; pushed with `[skip ci]`).
