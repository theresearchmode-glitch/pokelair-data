# Job 79 — Independent Review of `origin/alt/csp-all-pages`

- **Date (America/New_York):** Checked via `TZ=America/New_York date` (Sat Nov 28, 2026)
- **Diff reviewed:** `git diff origin/claude/design6...origin/alt/csp-all-pages` (`ca97d056`..`142f85d7`, 6 commits, 14 files, +93 / -13)
- **Review branch:** `alt/gemini-job79` (report only, `[skip ci]`)

---

## Summary of Findings

| Severity | File:Line | One-line summary |
|---|---|---|
| **HIGH** | `.github/workflows/promote.yml:40,45` | Unquoted `$PATHS` expands globs in bash against the working tree (`HEAD`) instead of git pathspecs — deleting a tracked file in a failing push commit hides the change from `git diff` and bypasses the H-1 guard; fixing it with quoting also requires `:(glob)` so `*.mjs` matches root-only (43 files) instead of all subfolders (441 files). |
| **HIGH** | `.github/workflows/promote.yml:37,42` + `.github/workflows/test.yml:16-18` | `workflow_run` data tests share `test.yml`'s `concurrency: cancel-in-progress: true` group with `push` code tests, so a data commit cancels an in-progress `push` run; then `promote.yml` blocks promotion AND rejects manual `workflow_dispatch` full runs because it only allows `--event push`. |
| **LOW** | `.github/workflows/promote.yml:40` | Reads `.github/workflows/test.yml` from checked-out `HEAD` instead of `$SHA`, and relies on single-line inline YAML array format (`paths: [...]`); fails closed (`exit 1`) if reformatted. |

All other changes in the batch (`app/build.mjs`, `experiments/security-csp-test.mjs`, `health.mjs`, `experiments/health-official-empty-test.mjs`, `replays.mjs`, `experiments/replays-outage-test.mjs`, `weekly.yml`, `monthly.yml`, `update.yml`, `official.mjs`, and the two renamed `calc-320` PNGs) were checked and had **no bugs found**.

---

## Detailed Findings

### F1 — `.github/workflows/promote.yml:40,45`: Unquoted `$PATHS` bash globbing bypasses guard on deleted files; `*.mjs` needs `:(glob)` (**HIGH**)
- **What's wrong:**
  ```bash
  PATHS=$(grep -m1 "^    paths:" .github/workflows/test.yml | sed "s/^[^[]*\[//; s/\].*$//" | tr -d "' " | tr ',' '\n' | grep -vx 'out/\*\*')
  ...
  if git diff --quiet "$C" "$SHA" -- $PATHS ':(exclude)out/**' ':(exclude)app/src/data/post.js'; then OK="$C"; break; fi
  ```
  1. Because `$PATHS` is unquoted in bash, bash performs pathname expansion against the checked-out working tree BEFORE `git diff` runs. Verified on this repo: `73` raw patterns expand to `158` concrete filenames/top-level entries (`app/**` expands without `globstar` to only the 15 top-level entries currently in `app/`; `worker/**`, `sources/**`, `experiments/*-check.mjs`, `experiments/reg-*.mjs`, and `*.mjs` expand to only the files currently on disk in `HEAD`).
  2. **Bypass (S3):**
     - **Input:** A broken code push `$SHA` deletes `worker/feedback-lib.mjs` (or any root `*.mjs` or `experiments/reg-*.mjs`) and fails its `push` test run. Later, a data run commits on top of `$SHA` and passes `workflow_run`.
     - **What happens now:** Because the deleted file no longer exists in the working tree (`HEAD`), bash's expansion of `worker/**` (or `*.mjs`) omits the deleted file. `git diff --quiet "$C" "$SHA" -- $PATHS ...` never checks that deleted path, exits `0`, and **promotes the broken commit to `live`**.
     - **What should happen:** Git itself evaluates every pathspec against both `$C` and `$SHA`, detects the deletion, exits `1`, and refuses to promote.
  3. **Pathspec glob trap:** If bash globbing is disabled (`set -f` / array quoting) *without* `:(glob)`, git's default pathspec lets `*` match `/` — verified via `git ls-files -- '*.mjs'` (**441** files across `app/`, `experiments/`, `docs/`) vs `git ls-files -- ':(glob)*.mjs'` (**43** root-level `.mjs` files, matching GitHub Actions' `paths:` semantics).
- **Smallest fix:** Build a bash array with `:(glob)` prefixes and quote `"${ARGS[@]}"`:
  ```bash
  ARGS=()
  while IFS= read -r p; do [ -n "$p" ] && ARGS+=(":(glob)$p"); done <<< "$PATHS"
  ...
  if git diff --quiet "$C" "$SHA" -- "${ARGS[@]}" ':(exclude)out/**' ':(exclude)app/src/data/post.js'; then OK="$C"; break; fi
  ```
- **Status:** checked (ran exact `PATHS` extraction + `set -- $PATHS` + `git ls-files` comparison in bash).

### F2 — `.github/workflows/promote.yml:37,42` + `.github/workflows/test.yml:16-18`: Concurrency cancels `push` runs + `workflow_dispatch` full runs are rejected (**HIGH**)
- **What's wrong:**
  1. In `test.yml:16-18`, all triggers share one concurrency group:
     ```yaml
     concurrency:
       group: test-${{ github.ref }}
       cancel-in-progress: true
     ```
     And all 6 skipped jobs (`test.yml:28,58,89,225,340,514`) use `if: github.event_name != 'workflow_run'`, meaning both `push` AND `workflow_dispatch` run the **full** suite.
  2. In `promote.yml:37,42`:
     ```bash
     if [ "${{ github.event.workflow_run.event }}" != "push" ]; then
       ...
       for C in $(gh run list -R "$GITHUB_REPOSITORY" --workflow "Test NastyPlot page" --branch main --event push --status success --limit 40 --json headSha -q '.[].headSha'); do
     ```
- **Concrete failure (S3):**
  - **Input:** A code merge pushes commit `B` to `main` (starting a ~20 min `push` test run). Before it finishes, `update.yml` pushes data commit `D` on top of `B`, triggering a `workflow_run` test run on `main`.
  - **What happens now:** The `workflow_run` run **cancels** `B`'s in-progress `push` run (same concurrency group). `D`'s `workflow_run` passes and triggers `promote.yml`, which fails (`not promoting $D: its code has no passing full (push) test run on main`). Worse, if Sim/HH clicks "Run workflow" (`workflow_dispatch`) on `Test NastyPlot page` to run the full suite and recover, `promote.yml` STILL rejects it because `event == "workflow_dispatch" != "push"` and `gh run list` only queries `--event push`. `live` stays stuck until an empty/dummy code push is made.
  - **What should happen:** (a) A `workflow_run` data test run never cancels an in-progress `push` code test run, and (b) `promote.yml` treats `workflow_dispatch` full runs the same as `push` full runs.
- **Smallest fix:**
  1. In `promote.yml:37`: `EV="${{ github.event.workflow_run.event }}"; if [ "$EV" != "push" ] && [ "$EV" != "workflow_dispatch" ]; then`
  2. In `promote.yml:42`: omit `--event push` and filter in jq: `gh run list -R "$GITHUB_REPOSITORY" --workflow "Test NastyPlot page" --branch main --status success --limit 40 --json headSha,event -q '.[] | select(.event == "push" or .event == "workflow_dispatch") | .headSha'`
  3. In `test.yml:17`: `group: test-${{ github.ref }}-${{ github.event_name == 'workflow_run' && 'data' || 'code' }}`
- **Status:** checked (read `promote.yml`, `test.yml`, and tested `gh run list` live against `theresearchmode-glitch/pokelair-data`).

### F3 — `.github/workflows/promote.yml:40`: `test.yml` read from `HEAD` instead of `$SHA` (**LOW**)
- **What's wrong:** `grep -m1 "^    paths:" .github/workflows/test.yml` reads the checked-out `main` `HEAD`, not `$SHA` (`git show "$SHA:.github/workflows/test.yml"`). Also assumes `paths:` stays a single-line inline YAML array (fails closed via `[ -n "$PATHS" ] || exit 1` if ever split across lines).
- **Smallest fix:** `git show "$SHA:.github/workflows/test.yml" | grep -m1 "^    paths:" ...`.
- **Status:** checked (read `promote.yml`).

---

## Other Items Verified Clean

- **Docs-only push on `promote.yml`:** checked. Docs files (other than `docs/rebuild/merge-check.sh` and `pre-push-hook.sh`) are outside `test.yml`'s `paths:`, so `git diff --quiet` between the last passing push commit `$C` and the subsequent data commit `$SHA` exits `0` and promotes cleanly.
- **`gh run list` flags on runner:** checked live (`gh run list -R theresearchmode-glitch/pokelair-data --workflow "Test NastyPlot page" --branch main --event push --status success --limit 5 --json headSha -q '.[].headSha'` returned 5 SHAs, exit `0`; `actions: read` permission added in `promote.yml:14`).
- **`app/build.mjs:460-461` (CSP hashes from every built page):** checked (`git show origin/alt/csp-all-pages:app/build.mjs`). `walk(dir + 'dist/')` collects all `.html` files recursively, `securityHeaders()` deduplicates SHA-256 hashes (`!hashes.includes(h)`), skips `src=` and `application/ld+json`, and `security-csp-test.mjs` verifies hashes on every built HTML file plus browses tool pages, 404s, and 2 Pokémon pages.
- **`health.mjs:40` (`official.json` floor):** checked. Floor lowered from `1e3` to `80` bytes while keeping `Array.isArray(d.events)` shape check. Empty `official.json` from `emptyFor()` (~104 bytes) passes after day 14; malformed `official.json` without `events` still fails (`experiments/health-official-empty-test.mjs`).
- **`replays.mjs:78-83,92` (exit 1 on outage):** checked (`rg 'replays\.mjs' .github/workflows/`). Only `.github/workflows/update.yml` (lines 37 and 40) calls `replays.mjs`, both with `|| node skip.mjs "..."`, so exit 1 will not break any workflow. Empty `200 OK` `[]` on Day 1 does not hit `catch`, so it saves cleanly with exit `0`; page-0 failure leaves `replays.json` untouched and exits `1`.
- **`weekly.yml`, `monthly.yml`, `update.yml` (`git rebase --abort` + `exit 1`):** checked. Aborting a failed rebase before sleeping/retrying prevents stuck rebase state, and `exit 1` after 3 failed pushes prevents silent green runs.
- **`official.mjs:34` (`AbortSignal.timeout(60000)`):** checked. Valid in Node 22; prevents hung fetches from stalling the 150-min daily job.
