# M33 — Reg M-D Day-One Offline Data Dry Run

- **Date (EST):** Sat Nov 28 09:59:19 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m33-md-dryrun` (branched from `origin/claude/design6` `0b283883`)
- **Setup:** Clean detached worktree of `origin/claude/design6` (`0b283883`) with today's `origin/main` `out/` and `data/` copied in, `out/reg.json` switched to `M-D` (`since: "2026-12-02"`, `switched: "2026-12-02"`), and Playwright clock frozen to `2026-12-02T11:30:00Z` (Dec 2, 06:30 EST). Network fetchers (`reg.mjs`, `replays.mjs`, `update.mjs`, `official.mjs`, `calendar.mjs`, `post-news.mjs`, `ladder.mjs`, `sources.mjs`, `opgg.mjs`) skipped offline.

## Pipeline Dry-Run Results (Exact Command, Exit Code, Last Line)

| # | Command | Exit | Last Line |
|---|---------|------|-----------|
| 1 | `node reg-guard.mjs` (initial switch) | `0` | `emptied weekly.json (was M-C)` |
| 2 | `node practice.mjs` | `0` | `practice: no replays, out/practice.json left as it was` |
| 3 | `node events.mjs` | `0` | `events: 0 (0 official), 0 KiB` |
| 4 | `node weekly.mjs` | `0` | `::warning::weekly: no tournament sheets found; out/weekly.json left unchanged` |
| 5 | `node model.mjs` | `0` | `model: M-D not ready (0 games, 0 events); wrote stamped not-ready model` |
| 6 | `node six.mjs` | `0` | `six: model not shipped, nothing added` |
| 7 | `node ctr.mjs` | `0` | `ctr: model not shipped, nothing added` |
| 8 | `node model-guard.mjs` | `0` | `model guard: M-D not ready (0 games, 0 events); no previous M-D model, accepted` |
| 9 | `node leads.mjs` | `0` | `leads: 0 Pokémon · best leads  · worst` |
| 10 | `node reg-guard.mjs` (before perf) | `0` | `ok weekly.json` |
| 11 | `node perf.mjs` | `0` | `perf: tour none, adj none, ingame none, official none, smogon none, ladder none, outside none` |
| 12 | `node regstate.mjs` | `0` | `regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games` |
| 13 | `node crosscheck.mjs` | `0` | `crosscheck official-vs-liquipedia: 0/0 differ beyond tolerance` |
| 14 | `node ratings-snapshot.mjs` | `0` | `ratings snapshot (M-D): 346 Pokémon saved for 2026-11-29 (1 days kept)` |
| 15 | `node ckwin-snapshot.mjs` | `0` | `ckwin snapshot: the page did not finish (or the model is not usable), skipped: the page will compute as before` |
| 16 | `node scoreboard.mjs` | `0` | `scoreboard {"date":"2026-11-29","reg":"M-D","replays":{"games":0,"rated1300":0},"warnings":[]}` |
| 17 | `node track.mjs` | `0` | `track: since 2026-11-29, 1 snapshots, 0 events checked, 0 KiB` |
| 18 | `node scrub-names.mjs` | `1` | `::error::scrub-names: NP_PID_KEY is missing (add it under the repository's Settings > Secrets and variables > Actions)` |
| 19 | `node scrub-names.mjs --check` | `1` | `::error::scrub-names: NP_PID_KEY is missing (add it under the repository's Settings > Secrets and variables > Actions)` |
| 20 | `node app/test/no-names.mjs --out` | `1` | *(non-zero because `0b283883` does not yet have M19's `--out` flag; `no-names.mjs` expects file paths until M19 merges)* |
| 21 | `node reg-guard.mjs` (before split) | `0` | `ok weekly.json` |
| 22 | `node split-docs.mjs` | `0` | `split-docs: every document fits in one part` |
| 23 | `node health.mjs --now=2026-12-02` | `1` | `::error::Ratings scoreboard: data from 2026-11-29, 3 days old (limit 3)` *(artifact of host OS clock being Nov 29 while `--now` was Dec 2; on real Dec 2 `scoreboard.mjs` stamps `2026-12-02`)* |
| 24 | `node health.mjs --now=2026-12-16` | `1` | `::error::Limitless: newest tournament is 17 days old (limit 4)` *(expected failure on day 15 past the 14-day launch grace window with no new M-D data)* |
| 25 | `node app/build.mjs --v2 --preview-data` | `0` | `built dist/v2.html (3129 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |

## Day-One UI Verification & Screenshots (`2026-12-02 06:30 EST`)

All 8 screenshots saved in `docs/rebuild/test-runs/m33-shots/`:

| Screenshot | Underdog? | Reg M-D shown? | M-C numbers leaked? | Not Rated state? | JS `pageerror`s |
|------------|-----------|----------------|---------------------|------------------|-----------------|
| `docs/rebuild/test-runs/m33-shots/home-390.png` | no (hero active) | yes | **no** | yes | `0` |
| `docs/rebuild/test-runs/m33-shots/home-1440.png` | no (hero active) | yes | **no** | yes | `0` |
| `docs/rebuild/test-runs/m33-shots/meta-390.png` | **yes** | yes | **no** | yes | `0` |
| `docs/rebuild/test-runs/m33-shots/meta-1440.png` | **yes** | yes | **no** | yes | `0` |
| `docs/rebuild/test-runs/m33-shots/team-390.png` | no (sample team) | yes (`Legal for Reg M-D ✓`) | **no** | n/a | `0` |
| `docs/rebuild/test-runs/m33-shots/team-1440.png` | no (sample team) | yes (`Legal for Reg M-D ✓`) | **no** | n/a | `0` |
| `docs/rebuild/test-runs/m33-shots/pokemon-390.png` | no (Pokémon file) | yes (`Reg M‑D`) | **no** | yes (`No tournament teams yet: not rated yet.`) | `0` |
| `docs/rebuild/test-runs/m33-shots/pokemon-1440.png` | no (Pokémon file) | yes (`Reg M‑D`) | **no** | yes (`No tournament teams yet: not rated yet.`) | `0` |

## What Looks Wrong / Notes for HH

1. **All 17 offline data/model/guard/split steps and the `--preview-data` build succeeded cleanly with 0 M-D games** — no M-C numbers leaked onto Home, Meta, My Team, or Pokémon pages, and Meta properly displays Today's Underdog (`meta-390.png`, `meta-1440.png`) while Pokémon pages show `"No tournament teams yet: not rated yet."`.
2. **Expected offline artifacts (not bugs):**
   - `scrub-names.mjs` requires `NP_PID_KEY` (present in GitHub Actions Secrets, unset locally).
   - `health.mjs --now=2026-12-02` flagged `scoreboard.json` as 3 days old solely because the local OS clock is `2026-11-29` when `scoreboard.mjs` ran.
   - `file://` preview logged local CORS font / relative art path warnings in console, with `0` JS `pageerror`s.
3. **Minor observation on Home & Meta banner (`shell.js` `V2.dataNote`):** On `0b283883`, `PAGE_REG` is still `'M-C'`, so Home and Meta show `"Numbers are from Reg M-D. Anything new in Reg M-D may be missing until NastyPlot is updated for it."` — that is the intended safety banner until `PAGE_REG` is bumped to `'M-D'` on Dec 2.
