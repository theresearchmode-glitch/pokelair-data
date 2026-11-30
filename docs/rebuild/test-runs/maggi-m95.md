# M95 — Reg M-D Night Readiness (`origin/main` `489bb68a8`) & Code Review of `origin/alt/rook-tests` (`503e297cb`)

- **Date:** 2026-11-30 09:08 AM EST (from `TZ=America/New_York date`)
- **Branches checked:**
  - Part A: `origin/main` (`489bb68a8`, `Limitless data 2026-11-30`) in isolated detached worktree `/tmp/m95-main`
  - Part B: `origin/alt/rook-tests` (`503e297cb`, Rook's #33 + #34) vs `origin/main` (`489bb68a8`) in isolated detached worktree `/tmp/m95-rook`
- **Report branch:** `alt/maggi-m95` (report only; no code changes, no design)

---

## Part A — Reg M-D night readiness (`origin/main` `489bb68a8`)

### A.1 `node experiments/md-night-rehearsal.mjs`
- **Command:** `node experiments/md-night-rehearsal.mjs` (fakes `2026-12-02T02:30:00Z`, frozen `out/` `0c992f69`)
- **Exit:** `1`
- **Exact summary line:** `md-night-rehearsal: 15/16 PASSED (1 FAILED)`
- **Full checklist table:**

| step | command | exit | last line | status |
|---|---|---:|---|---|
| 3a patch | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 6 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js, app` | PASS |
| 6a roster | `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write` | 0 | `md-roster-step: DONE` | PASS |
| 6b move-meta | `node experiments/gen-move-meta.mjs "$PWD" "$PWD"` | 0 | `moves 510, under 100% accuracy 113, weights 347/347` | PASS |
| 6c fetch-ps-raw | `node experiments/fetch-ps-raw.mjs --out <psraw>` | 0 | `fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-2F6Xqx/psraw` | PASS |
| 6c gen-info-text | `PSDIR=<psraw> node experiments/gen-info-text.mjs` | 0 | `PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, P` | PASS |
| 6d patch-again | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 4 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js` | PASS |
| 6e patch-test | `node experiments/apply-dec2-patch-test.mjs` | 0 | `apply-dec2-patch-test: ALL 34 PASSED` | PASS |
| 6e fields-dec2 | `node experiments/fields-audit-dec2-test.mjs` | 0 | `fields-audit-dec2-test: ALL 7 PASSED` | PASS |
| 6e rules-fixes | `node -r <clock> experiments/rules-fixes-test.mjs --src` | 0 | `14/14 passed (source vm)` | PASS |
| 6e md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw reg.json->M-D | `write out/reg.json (id=M-D, since=2026-12-02)` | 0 | `out/reg.json set to M-D since 2026-12-02` | PASS |
| sw reg-guard | `node -r <clock> reg-guard.mjs` | 0 | `ok weekly.json` | PASS |
| sw regstate | `node -r <clock> regstate.mjs` | 0 | `regstate: M-D day 1 (since 2026-12-02), 431 events, 5504 players, 40202 games` | PASS |
| sw split-docs | `node split-docs.mjs` | 0 | `split-docs: events 235730 bytes -> 192759 + 43093 (joins back identical)` | PASS |
| sw md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw health | `node health.mjs --now=2026-12-02` | 1 | `::error::Ratings scoreboard: data from 2026-11-09, 23 days old (limit 3)` | FAIL |

- **Plain meaning:** Every Reg M-D switchover step (15/15) passes on `origin/main` `489bb68a8`; the only failure is the expected frozen-data staleness check (`sw health` checking `2026-11-09` frozen `out/` against `--now=2026-12-02`).

### A.2 `node experiments/apply-dec2-patch-test.mjs`
- **Command:** `node experiments/apply-dec2-patch-test.mjs`
- **Exit:** `0`
- **Exact result line:** `apply-dec2-patch-test: ALL 33 PASSED`
- **Plain meaning:** Dry-run, pre-02:00Z refusal, unexpected-text abort, full 6-file Dec 2 patch, idempotency, renumbered moves/learnsets, Dec 3 guard check, and reordered-key checks all pass.

### A.3 `node experiments/rules-fixes-test.mjs --src` (normal clock & after `01:59Z`)
- **Normal clock (Nov 30, 2026):**
  - **Command:** `node experiments/rules-fixes-test.mjs --src`
  - **Exit:** `0`
  - **Exact result line:** `14/14 passed (source vm)`
  - **Plain meaning:** All 14 rules checks pass on today's pre-Dec-2 `origin/main`.
- **Clock after `01:59Z` (`2026-12-02T02:30:00Z`) on unpatched `origin/main`:**
  - **How faked:** `rules-fixes-test.mjs` has no built-in `--now` flag, and check 5 evaluates `Date.now() >= Date.parse('2026-12-02T01:59:00Z')` inside a Node `vm` context (so `-r` overriding outer `Date.now` alone does not reach inside `vm.runInContext`). Using the same `--import` preload pattern as `apply-dec2-patch-test.mjs:180-189` (patching both `Date.now` and `vm.runInContext` to inject `Date.now = () => Date.parse('2026-12-02T02:30:00Z')`):
  - **Command:** `FAKE_NOW=2026-12-02T02:30:00Z node --import file:///tmp/m95-clock.mjs experiments/rules-fixes-test.mjs --src`
  - **Exit:** `1`
  - **Exact result lines:**
    ```
    FAIL  5. data.js ABIL updated for Healer, Unseen Fist, Run Away (Flash Fire, Stalwart from Dec 2) — Flash Fire text: This Pokemon's Fire attacks do 1.5× damage if hit by one Fire move; Fire immunity.
    13/14 passed (source vm)
    AssertionError [ERR_ASSERTION]: 1 check(s) failed
    ```
  - **Plain meaning:** Confirmed — after `2026-12-02T01:59:00Z`, check 5 genuinely fails on unpatched `origin/main` (catching a missed Dec 2 Flash Fire / Stalwart patch), and passes (`14/14`) once the Dec 2 patch is applied (verified in A.1 step `6e rules-fixes`).

---

## Part B — Non-design code review of `origin/alt/rook-tests` (`503e297cb`)

Checked via `git diff origin/main...origin/alt/rook-tests` and reading `app/test/behaviour/classify.mjs`, `app/test/behaviour/run.mjs`, `.github/workflows/deploy.yml`, `.github/workflows/practice-deploy.yml`, and `app/build.mjs` (cache headers).

### (a) `app/test/behaviour/classify.mjs` — does it name every case right?
- **Verdict: Yes (all 5 cases correct), with 1 minor edge case to note.**
- Checked `classify(known, err)` (`app/test/behaviour/classify.mjs:8-15`):
  - Unmarked + passes (`!err && !why`) -> `{r: 'pass', why: ''}` (right).
  - Marked + passes (`!err && why`) -> `{r: 'FIXED?', why: 'marked known (...) but passed: remove the mark from known-v2.json'}` (right).
  - Unmarked + fails (`err && !why`) -> `{r: 'FAIL', why: msg}` (right).
  - Marked + fails with `expect` NOT in `msg` (case-insensitive) -> `{r: 'FAIL', why: 'marked known, but failed in a NEW way ...'}` (right).
  - Marked + fails with `expect` in `msg` (or plain-string mark without `expect`) -> `{r: 'known', why: msg}` (right).
- **Minor edge case (`classify.mjs:11,13`):** `msg` is sliced to `300` chars (`String((err && err.message) || err).slice(0, 300)`) **before** checking `msg.toLowerCase().includes(expect.toLowerCase())`. If a failing test emits an error whose matching `expect` text appears past character 300, it would be misclassified as a new `FAIL`. (Low practical risk since `expect` strings match near the start of error messages, and `known-test.mjs` enforces `knownWhy(k).length >= 10` and `knownExpect(k).length >= 6` on every `known-v2.json` entry.)

### (b) `app/test/behaviour/run.mjs` — does it exit `1` on `FAIL` and on `FIXED?`?
- **Verdict: Yes.**
- Checked `app/test/behaviour/run.mjs:23,33` and `classify.mjs:17`:
  - `run.mjs:23` calls `({r, why} = classify(knownOf(T), err))` and records `res.push({..., r, why})`.
  - `run.mjs:33` calls `process.exit(runFails(res) ? 1 : 0)`, where `runFails = res => res.some(x => x.r === 'FAIL' || x.r === 'FIXED?')`.
  - Confirmed: exits `1` on any `FAIL` or `FIXED?`, and `0` when all results are `pass`, `known`, or `skip`.

### (c) `.github/workflows/deploy.yml` & `.github/workflows/practice-deploy.yml` — `/build.txt` wait review
Checked both workflow diffs and `app/build.mjs:319` (`_headers` cache rules). Found **3 minor edge cases** (no blockers for normal GitHub Actions runs, but worth tightening):

1. **Can pass a bad deploy if `BUILD_TOKEN` is ever empty in the Smoke step (`deploy.yml:79`, `practice-deploy.yml:75`):**
   - The build step guards `BUILD_TOKEN` with `grep -qE '^[0-9]+-[0-9]+$'`, which is good.
   - The smoke step does **not** check `-n "$want"` before `[ "$got" = "$want" ]`. If `BUILD_TOKEN` were ever empty (`want=""`) and `curl -s "$SITE/build.txt"` returned empty (network failure or empty 500 body), `[ "" = "" ]` would be **true** and report `"ok this build is live"`.
   - *Fix:* require `[ -n "$want" ] && [ "$got" = "$want" ]` (or re-run the `^[0-9]+-[0-9]+$` check on `want`).
2. **Can fail a good deploy via edge caching or a stalled `curl` (`deploy.yml:79`, `practice-deploy.yml:75`, `app/build.mjs:319`):**
   - `app/build.mjs:319` (`cacheHeaders`) does **not** set `Cache-Control: no-store` on `/build.txt`, and `curl -s "$SITE/build.txt"` sends neither a cache-buster query string (`?t=$i`) nor `Cache-Control: no-cache`. If Cloudflare's edge caches the previous deploy's `/build.txt` (or a transient 404) for >120 s, the smoke step could time out and fail a good deploy.
   - Also `curl -s "$SITE/build.txt"` has no `--max-time` (e.g. `--max-time 10`), so a hung connection could stall the loop well past 120 s.
   - *Fix:* add `/build.txt\n  Cache-Control: no-store\n` to `_headers` (or pass `--max-time 10 -H 'Cache-Control: no-cache' "$SITE/build.txt?t=$i"` in `curl`).
3. **Minor comment drift (`deploy.yml:78`, `practice-deploy.yml:74`):**
   - The smoke-step comment says `(public-site.mjs wrote BUILD_TOKEN to /build.txt)`, whereas the build-step comment right above (lines 57–58 / 42–43) correctly says `(written here, not in public-site.mjs)`.
- **Token regex check:** `^[0-9]+-[0-9]+$` matches `${{ github.run_id }}-${{ github.run_attempt }}` (both positive integers in GitHub Actions) and rejects empty/missing values (e.g. `-`, `123-`, `-1`) as well as HTML 404/500 pages.

### (d) `node experiments/known-test.mjs` on `origin/alt/rook-tests` (`503e297cb`)
- **Command:** `node experiments/known-test.mjs`
- **Exit:** `0`
- **Exact result line:** `known-test: PASS (127 checks)`
- **Plain meaning:** All 127 checks for `classify()`, `runFails()`, every `known-v2.json` entry (`why` + `expect`), `run.mjs` wiring, and workflow `/build.txt` markers pass.
