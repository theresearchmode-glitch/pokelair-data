# Kip Job 147 — Rehearsal on `origin/alt/hh-batch7` (`2572db5da`)

- **Date:** Sun Nov 29, 5:11 AM EST
- **Commit tested:** `origin/alt/hh-batch7` (`2572db5da`), run via `experiments/md-night-rehearsal.mjs` (each run creates a fresh detached `git worktree` at `2572db5da` with frozen `0c992f69` `out/`; main checkout untouched).
- **Check mode:** node-only (`timeout 300`, no browser checks).

## Summary
- **Run 1 (`--now 2026-12-02T02:30:00Z`, 9:30 PM ET):** **15/16 PASSED** (`exit=1`), only `sw health` fails on expected frozen `0c992f69` Nov 9/24 age limits (0 M-D false alarms).
- **Run 2 (`--now 2026-12-02T05:00:00Z`, 12:00 AM ET / late start):** **15/16 PASSED** (`exit=1`), **nothing changes** — every step's exit code, output line, and pass/fail status is identical to `02:30Z` (UTC date is still `2026-12-02`, so `regstate` stays `M-D day 1 (since 2026-12-02)` and all patch, roster, test, and switch checks behave identically).

## Run 1 — Default (`--now 2026-12-02T02:30:00Z`)

`timeout 300 node experiments/md-night-rehearsal.mjs` → `exit=1` (`15/16 PASSED`, `1 FAILED`)

| step | command | exit | last line | status |
|---|---|---:|---|---|
| 3a patch | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 6 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js, app` | PASS |
| 6a roster | `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write` | 0 | `md-roster-step: DONE` | PASS |
| 6b move-meta | `node experiments/gen-move-meta.mjs "$PWD" "$PWD"` | 0 | `moves 510, under 100% accuracy 113, weights 347/347` | PASS |
| 6c fetch-ps-raw | `node experiments/fetch-ps-raw.mjs --out <psraw>` | 0 | `fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-70bMv1/psraw` | PASS |
| 6c gen-info-text | `PSDIR=<psraw> node experiments/gen-info-text.mjs` | 0 | `PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, P` | PASS |
| 6d patch-again | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 4 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js` | PASS |
| 6e patch-test | `node experiments/apply-dec2-patch-test.mjs` | 0 | `apply-dec2-patch-test: ALL 34 PASSED` | PASS |
| 6e fields-dec2 | `node experiments/fields-audit-dec2-test.mjs` | 0 | `fields-audit-dec2-test: ALL 7 PASSED` | PASS |
| 6e rules-fixes | `node -r <clock> experiments/rules-fixes-test.mjs --src` | 0 | `14/14 passed (source vm)` | PASS |
| 6e md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw reg.json->M-D | `write out/reg.json (id=M-D, since=2026-12-02)` | 0 | `out/reg.json set to M-D since 2026-12-02` | PASS |
| sw reg-guard | `node -r <clock> reg-guard.mjs` | 0 | `emptied weekly.json (was unstamped)` | PASS |
| sw regstate | `node -r <clock> regstate.mjs` | 0 | `regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games` | PASS |
| sw split-docs | `node split-docs.mjs` | 0 | `split-docs: every document fits in one part` | PASS |
| sw md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw health | `node health.mjs --now=2026-12-02` | 1 | `::error::Limitless: newest tournament is 8 days old (limit 4)` | FAIL *(expected frozen `0c992f69` staleness only)* |

## Run 2 — Late Start (`--now 2026-12-02T05:00:00Z`)

`timeout 300 node experiments/md-night-rehearsal.mjs --now 2026-12-02T05:00:00Z` → `exit=1` (`15/16 PASSED`, `1 FAILED`)

- **Diff vs Run 1:** None (except the `--now` timestamp and temp dir name). All 15 passing steps pass with identical output lines; only `sw health` fails on the same frozen `0c992f69` staleness line (`::error::Limitless: newest tournament is 8 days old (limit 4)`).
