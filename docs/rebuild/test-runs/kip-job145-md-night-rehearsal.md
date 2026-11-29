# Kip Job 145 — One-Command Rehearsal of `THE NIGHT ORDER`

- **Date:** Sun Nov 29, 4:58 AM EST
- **Branch:** `alt/gemini-job145` (from `origin/alt/hh-batch7` `d0bb8a9fb`)
- **Script:** `experiments/md-night-rehearsal.mjs` (node-only; uses an isolated detached `git worktree`, symlinks built `node_modules`, loads frozen `out/` from `0c992f6977bc1cecc4e03eb269969a82b99681cf`, fakes the clock to `--now 2026-12-02T02:30:00Z`, never touches the real checkout, and cleans up the worktree in `finally`).
- **Command fidelity:** Mirrors `THE NIGHT ORDER` steps 3 and 6 from `docs/rebuild/md-start-night-plan.md:23-36` and asserts at startup that the doc still contains all 7 expected command tokens. Uses a 1-mon test `--add` fixture (`Testmon`, `sprite: 485`, `learnFrom: "Heatran"`).

## Real Tuesday-Night Bug Caught on the First Run

**`6d patch-again` FAILED (`exit=1`) — and cascaded into `6e patch-test` and `6e fields-dec2`:**
- After `6a` (`md-roster-step.mjs`) and `6b` (`gen-move-meta.mjs`), `gen-move-meta.mjs` emits `"Steel Wing":90` as the **last key** of `MOVE_ACC` in `app/src/data/move-acc.js`:
  ```js
  ..."Metal Sound":85,"Screech":85,"Steel Wing":90};
  ```
- `experiments/apply-dec2-patch.mjs:105` hardcodes `old text: "Steel Wing":90,` (with a trailing comma).
- When Step 6d re-runs `node experiments/apply-dec2-patch.mjs --write`, it aborts with nothing written (`expected the old text once, found it 0 times`), leaving all 47 `LEARN` additions, `INFO_TEXT` updates, and `MOVE_ACC`/`MOVE_META` edits unapplied after Step 6b/6c.
- **Smallest fix (not applied on this branch — awaiting HH's go-ahead):** make `apply-dec2-patch.mjs` remove `"Steel Wing":90` whether it has a trailing comma or a leading comma before `}` (or parse/serialize `MOVE_ACC` via `JSON.parse`/`JSON.stringify`).

## Full Rehearsal Run (`timeout 300 node experiments/md-night-rehearsal.mjs`)

**Exit code:** `1` (`12/16 PASSED`, `4 FAILED`)

| step | command | exit | last line | status |
|---|---|---:|---|---|
| 3a patch | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 6 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js, app` | PASS |
| 6a roster | `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write` | 0 | `md-roster-step: DONE` | PASS |
| 6b move-meta | `node experiments/gen-move-meta.mjs "$PWD" "$PWD"` | 0 | `notes: Testmon (no weight)` | PASS |
| 6c fetch-ps-raw | `node experiments/fetch-ps-raw.mjs --out <psraw>` | 0 | `fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-.../psraw` | PASS |
| 6c gen-info-text | `PSDIR=<psraw> node experiments/gen-info-text.mjs` | 0 | `PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, P` | PASS |
| 6d patch-again | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 1 | `old text: "Steel Wing":90,` | **FAIL** *(real bug above)* |
| 6e patch-test | `node experiments/apply-dec2-patch-test.mjs` | 1 | `apply-dec2-patch-test: 1 FAILED (0 passed)` | **FAIL** *(cascade from 6d)* |
| 6e fields-dec2 | `node experiments/fields-audit-dec2-test.mjs` | 1 | `fields-audit-dec2-test: 5 FAILED, 1 passed` | **FAIL** *(cascade from 6d)* |
| 6e rules-fixes | `node -r <clock> experiments/rules-fixes-test.mjs --src` | 0 | `14/14 passed (source vm)` | PASS |
| 6e md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw reg.json->M-D | `write out/reg.json (id=M-D, since=2026-12-02)` | 0 | `out/reg.json set to M-D since 2026-12-02` | PASS |
| sw reg-guard | `node -r <clock> reg-guard.mjs` | 0 | `emptied weekly.json (was unstamped)` | PASS |
| sw regstate | `node -r <clock> regstate.mjs` | 0 | `regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games` | PASS |
| sw split-docs | `node split-docs.mjs` | 0 | `split-docs: every document fits in one part` | PASS |
| sw md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw health | `node health.mjs --now=2026-12-02` | 1 | `::error::Limitless: newest tournament is 8 days old (limit 4)` | **FAIL** *(expected staleness on frozen `0c992f69` Nov 9/24 data; 0 M-D false alarms)* |

## Notes on `sw health`
On frozen `0c992f69` `out/` checked at `--now=2026-12-02`, the only 4 `::error::` lines are expected age limits on the frozen Nov 9 / Nov 24 files (`Event calendar` 23d, `Ratings snapshots` 23d, `Ratings scoreboard` 23d, `Limitless` 8d); zero Reg M-D day-1 false alarms.

## Verification
- Real checkout untouched: `git status --short` showed only `experiments/md-night-rehearsal.mjs` (untracked) and `git worktree list` showed only the main checkout.
- `timeout 300 node experiments/syntax-check.mjs`: verified after writing.
