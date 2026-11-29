# Sky Job S3 — Review of Kip's GitHub Job Split (`origin/alt/gemini-ci-split`)

What I'd need to know that I wasn't told: Nothing missing.

- **Reviewer:** Sky
- **Report branch:** `alt/sky-ci-review` (branched from `origin/claude/design6` `8bb163d78`)
- **Reviewed branch:** `origin/alt/gemini-ci-split` (`7b18dc624`, synced with `origin/alt/hh-followup` `9ea32c932` in Kip Job 97)
- **Baseline branch specified in job:** `origin/alt/hh-followup` (`9ea32c932`)
- **Also cross-checked against:** `origin/claude/design6` (`8bb163d78`, current trunk tip)
- **Date (ET):** `Sun Nov 29 02:09:53 AM EST 2026` (checked via `TZ=America/New_York date`)

---

## Executive Verdict

- **Split correctness vs `origin/alt/hh-followup` (`9ea32c932`):** **PASS — 0 blockers, 0 missing test steps, 0 duplicated test steps, 0 missing setup/build dependencies, 0 broken `needs:` or external workflow references.** Checked via both Ruby `YAML.safe_load(..., aliases: true)` AST comparison and a standalone Node workflow/script dependency scanner across all 99 test steps and all `.github/workflows/*.yml` files.
- **Two non-blocking merge/process notes for HH (severity: `minor`):**
  1. **Merge-drift note vs `origin/claude/design6` (`8bb163d78`):** Since `origin/alt/hh-followup` (`9ea32c932`), `origin/claude/design6` added 5 entries to `on.push.paths` (`experiments/fetch-limits-test.mjs`, `experiments/health-md-switch-test.mjs`, `experiments/stale-date-test.mjs`, `calendar.mjs`, `sources.mjs`) and 3 `run:` steps to the `test` job (`node experiments/fetch-limits-test.mjs`, `node experiments/health-md-switch-test.mjs`, `node experiments/stale-date-test.mjs`). When merging `alt/gemini-ci-split` into `claude/design6`, keep `claude/design6`'s `paths:` and `test` job additions alongside `gemini-ci-split`'s 4-way `v2-checks-*` split (checked via YAML AST diff).
  2. **Helper git-rule note:** `origin/alt/gemini-ci-split` contains merge commit `c3cf6dba8` (`Merge remote-tracking branch 'origin/alt/hh-followup' into alt/gemini-ci-split`), although the net file diff against `origin/alt/hh-followup` touches only `.github/workflows/test.yml` and Kip's two report files (`docs/rebuild/test-runs/kip-job89-ci-split.md`, `docs/rebuild/test-runs/kip-job97-ci-split-sync.md`) with zero `out/` or code changes (checked via `git diff --name-status origin/alt/hh-followup...origin/alt/gemini-ci-split`).

---

## 1. Checks Run (Commands, Exit Codes, Verbatim Last Lines, Plain Meaning)

### Check 1 — Changed files & commit history between `origin/alt/hh-followup` and `origin/alt/gemini-ci-split`
- **Command:**
  ```bash
  git diff --name-status origin/alt/hh-followup...origin/alt/gemini-ci-split
  ```
- **Exit code:** `0`
- **Exact output / last line:**
  ```text
  M	.github/workflows/test.yml
  A	docs/rebuild/test-runs/kip-job89-ci-split.md
  A	docs/rebuild/test-runs/kip-job97-ci-split-sync.md
  ```
- **Plain meaning:** Checked (`git diff --name-status`): Kip's branch modifies only `.github/workflows/test.yml` and adds two markdown reports; zero `out/` or application files were touched.

### Check 2 — Full YAML 1.2 parse, untouched-job AST equality, 99-step 1-to-1 `run:` + `if:` comparison, and all-workflow `needs:` check
- **Command:**
  ```bash
  timeout 540 ruby -ryaml -e '
    hh = YAML.safe_load(`git show origin/alt/hh-followup:.github/workflows/test.yml`, aliases: true)
    kip = YAML.safe_load(`git show origin/alt/gemini-ci-split:.github/workflows/test.yml`, aliases: true)
    d6 = YAML.safe_load(`git show origin/claude/design6:.github/workflows/test.yml`, aliases: true)
    puts "YAML_SAFE_LOAD_OK: hh_jobs=#{hh["jobs"].keys.size}, kip_jobs=#{kip["jobs"].keys.size}, d6_jobs=#{d6["jobs"].keys.size}"
    untouched = hh["jobs"].keys - ["v2-checks", "v2-checks-2"]
    untouched_diffs = untouched.select { |k| hh["jobs"][k] != kip["jobs"][k] }
    puts "UNTOUCHED_JOBS_AST_DIFFS: #{untouched_diffs.size} #{untouched_diffs.inspect}"
    setup_cmds = [
      "npm ci && npx playwright install --with-deps chromium",
      "cd node_modules/pokemon-showdown && node build",
      "node app/test/v2-guard.mjs",
      "node app/test/no-names.mjs && node app/build.mjs --v2 --preview-data && node app/test/no-names.mjs app/dist/v2.html",
      "node app/build.mjs --v2 --preview-data"
    ]
    extract = ->(wf, jids) {
      jids.flat_map { |jid|
        wf["jobs"][jid]["steps"].filter_map { |s|
          next nil unless s["run"]
          r = s["run"].strip
          next nil if r.include?("git checkout $TEST_DATA -- out/") || setup_cmds.include?(r)
          [r, s["if"].to_s, jid]
        }
      }
    }
    hh_steps = extract.call(hh, ["v2-checks", "v2-checks-2"])
    kip_steps = extract.call(kip, ["v2-checks-a", "v2-checks-b", "v2-checks-2a", "v2-checks-2b"])
    puts "SPLIT_TEST_STEPS: hh=#{hh_steps.size}, kip=#{kip_steps.size}"
    puts "EXACT_RUN_AND_IF_MATCH: #{hh_steps.map{|x| x[0..1]} == kip_steps.map{|x| x[0..1]}}"
    per_job = ["v2-checks-a", "v2-checks-b", "v2-checks-2a", "v2-checks-2b"].map { |j| "#{j}=#{kip_steps.count{|x| x[2]==j}}" }.join(", ")
    puts "PER_JOB_COUNTS: #{per_job}"
    wfs = `git ls-tree -r --name-only origin/alt/gemini-ci-split .github/workflows/`.lines.map(&:strip)
    bad_needs = []; needs_found = []
    wfs.each do |wf_path|
      doc = YAML.safe_load(`git show origin/alt/gemini-ci-split:#{wf_path}`, aliases: true)
      jnames = doc["jobs"].keys
      doc["jobs"].each do |jid, jbody|
        next unless jbody["needs"]
        nlist = Array(jbody["needs"])
        needs_found << "#{wf_path}:#{jid}->#{nlist.inspect}"
        nlist.each { |n| bad_needs << "#{wf_path}:#{jid} needs missing #{n}" unless jnames.include?(n) }
      end
    end
    puts "ALL_WORKFLOWS_NEEDS: found=#{needs_found.size} (#{needs_found.join("; ")}), broken=#{bad_needs.size}"
  '
  ```
- **Exit code:** `0`
- **Exact full output (and last line):**
  ```text
  YAML_SAFE_LOAD_OK: hh_jobs=10, kip_jobs=12, d6_jobs=10
  UNTOUCHED_JOBS_AST_DIFFS: 0 []
  SPLIT_TEST_STEPS: hh=99, kip=99
  EXACT_RUN_AND_IF_MATCH: true
  PER_JOB_COUNTS: v2-checks-a=22, v2-checks-b=18, v2-checks-2a=40, v2-checks-2b=19
  ALL_WORKFLOWS_NEEDS: found=0 (), broken=0
  ```
- **Plain meaning:** Checked (`YAML.safe_load`): `test.yml` is valid YAML; all 8 unsplit jobs (`behaviour-v2`, `behaviour-webkit`, `quality-v2`, `test`, `v2-minors`, `data-checks`, `live-audits`, `accuracy-gate`) have zero AST differences vs `origin/alt/hh-followup`; all 99 test `run:` steps from `v2-checks` (40) + `v2-checks-2` (59) appear in exact order with identical `if:` conditions across `v2-checks-a` (22) + `v2-checks-b` (18) + `v2-checks-2a` (40) + `v2-checks-2b` (19), each running once; and zero workflows in `.github/workflows/` have broken `needs:` references.

### Check 3 — Implicit test-script dependency scan (`pokemon-showdown` build & `app/dist/` build state before each test)
- **Command:**
  ```bash
  timeout 540 node scratch/s3-audit.mjs
  ```
- **Exit code:** `0`
- **Exact last lines:**
  ```text
  === IMPLICIT DEPENDENCY SCAN OF EVERY TEST SCRIPT IN SPLIT JOBS ===
    v2-checks-a: showdownBuild=true, finalDistState=v2-preview-onefile, issues=0 (all clean)
    v2-checks-b: showdownBuild=false, finalDistState=v2-preview-onefile, issues=0 (all clean)
    v2-checks-2a: showdownBuild=false, finalDistState=v2-preview-onefile, issues=0 (all clean)
    v2-checks-2b: showdownBuild=false, finalDistState=v2-preview-onefile, issues=0 (all clean)

  === ALL WORKFLOWS needs: AUDIT ===

  === NEWER STEPS ON origin/claude/design6 SINCE origin/alt/hh-followup ===
  Added in design6 since hh-followup: [
    'test :: node experiments/fetch-limits-test.mjs',
    'test :: node experiments/health-md-switch-test.mjs',
    'test :: node experiments/stale-date-test.mjs'
  ]
  Removed in design6 vs hh-followup: []
  ```
- **Plain meaning:** Checked (Node source scan of every `.mjs` test invoked across `v2-checks-a`, `v2-checks-b`, `v2-checks-2a`, `v2-checks-2b`): every test script exists on `origin/alt/gemini-ci-split`, only `experiments/md-switch-page-gaps-test.mjs` (in `v2-checks-a`) imports from `node_modules/pokemon-showdown` (and `v2-checks-a` builds `pokemon-showdown` beforehand), and every test reading `app/dist/` is preceded by the right build step in its job.

### Check 4 — Repo-wide search for hardcoded `v2-checks` / `v2-checks-2` job IDs in scripts, gates, and workflows
- **Command:**
  ```bash
  timeout 540 bash -c 'git grep -n "v2-checks" origin/claude/design6 -- ":!docs/rebuild/test-runs/*" ; echo "EXIT=$?"'
  ```
- **Exit code:** `0`
- **Exact last line:**
  ```text
  EXIT=0
  ```
  (Matches appeared only in `.github/workflows/test.yml`, `docs/rebuild/decisions.md`, `docs/rebuild/kip-job38-files.txt`, and `docs/rebuild/switch-runbook-nov19.md` prose; zero matches in `promote.yml`, `deploy.yml`, `docs/rebuild/merge-check.sh`, or `experiments/*.mjs`.)
- **Plain meaning:** Checked (`git grep`): `promote.yml` and `docs/rebuild/merge-check.sh` gate on overall workflow name `"Test NastyPlot page"` / `test.yml` run conclusion (`completed\tsuccess`) and `grep -q "app/test/v2-public.mjs" .github/workflows/test.yml` + `TEST_DATA:`, all of which remain intact in `origin/alt/gemini-ci-split`.

---

## 2. Detailed Audit Breakdown

### A. 1-to-1 `run:` Step Accounting (`hh-followup` vs `gemini-ci-split`)
Checked via `YAML.safe_load` + `s3-audit.mjs`:

| Original Job (`hh-followup`) | Original Test Steps | New Jobs (`gemini-ci-split`) | New Test Steps | First -> Last Test Step | Order & `if:` Match |
|---|---:|---|---:|---|---|
| `v2-checks` (`timeout-minutes: 120`) | `40` | `v2-checks-a` (`timeout-minutes: 60`) | `22` | `v2-caches.mjs` -> `podium-cover-test.mjs` | Exact (`checked`) |
| *(continued)* | | `v2-checks-b` (`timeout-minutes: 60`) | `18` | `v2-q25.mjs` -> `v2-q59.mjs` | Exact (`checked`) |
| `v2-checks-2` (`timeout-minutes: 120`) | `59` | `v2-checks-2a` (`timeout-minutes: 60`) | `40` | `v2-q60.mjs` -> `tap-size.mjs` | Exact (`checked`) |
| *(continued)* | | `v2-checks-2b` (`timeout-minutes: 60`) | `19` | `v2-split.mjs` -> `v2-saved.mjs` | Exact (`checked`) |
| **Total** | **99** | **Total** | **99** | **0 missing, 0 extra, 0 duplicated** | **100% match (`checked`)** |

- **Guard steps (`v2-guard.mjs` and `no-names.mjs && build.mjs --v2 --preview-data && no-names.mjs app/dist/v2.html`):** Run in `v2-checks-a` and `v2-checks-2a` (twice total, matching `v2-checks` and `v2-checks-2` on `hh-followup`; `checked`).
- **Step-level `if:` conditions:** Preserved 1-for-1 across all 99 test steps — including the 5 steps in `v2-checks-a` (`v2-q21.mjs`, `commander-test.mjs`, `score-src-test.mjs`, `unrated-test.mjs`, `md-switch-page-gaps-test.mjs`) that had no `if: ${{ !cancelled() }}` on `hh-followup` and the remaining 94 steps that have `if: ${{ !cancelled() }}` (`checked`).

### B. Per-Job Setup & Build-Prerequisite Verification
Checked step-by-step on `origin/alt/gemini-ci-split:.github/workflows/test.yml`:

| Requirement | `v2-checks-a` | `v2-checks-b` | `v2-checks-2a` | `v2-checks-2b` |
|---|---|---|---|---|
| `if: github.event_name != 'workflow_run'` | Yes (`checked`) | Yes (`checked`) | Yes (`checked`) | Yes (`checked`) |
| `runs-on: ubuntu-latest` & `timeout-minutes: 60` | Yes (`checked`) | Yes (`checked`) | Yes (`checked`) | Yes (`checked`) |
| `actions/checkout@fbc6f399...` (v5) | Step 0 (`checked`) | Step 0 (`checked`) | Step 0 (`checked`) | Step 0 (`checked`) |
| Frozen `TEST_DATA: 0c992f6977bc1cecc4e03eb269969a82b99681cf` -> `out/` | Step 1 (`checked`) | Step 1 (`checked`) | Step 1 (`checked`) | Step 1 (`checked`) |
| `actions/setup-node@a0853c24...` (`node-version: '22'`) | Step 2 (`checked`) | Step 2 (`checked`) | Step 2 (`checked`) | Step 2 (`checked`) |
| `npm ci && npx playwright install --with-deps chromium` | Step 3 (`checked`) | Step 3 (`checked`) | Step 3 (`checked`) | Step 3 (`checked`) |
| `cd node_modules/pokemon-showdown && node build` | Step 4 — needed by `md-switch-page-gaps-test.mjs` (`checked`) | Not needed — 0 scripts import `pokemon-showdown` (`checked`) | Not needed — 0 scripts import `pokemon-showdown` (`checked`) | Not needed — 0 scripts import `pokemon-showdown` (`checked`) |
| Initial `app/dist/` build before tests | Step 6: `node app/build.mjs --v2 --preview-data` (`checked`) | Step 4: `node app/build.mjs --v2 --preview-data` (`checked`) | Step 5: `node app/build.mjs --v2 --preview-data` (`checked`) | Step 4: `node app/build.mjs --v2 --preview-data --split && node app/test/v2-split.mjs`, then Step 5 `node app/test/v2-public.mjs` builds public `app/dist/` for `seo-check`..`pub-links-test`, followed by explicit `--public`, `--split-routes`, `--v2`, `--v2 --preview-data`, and `v2-saved` builds (`checked`) |

### C. Non-Blocking Notes for HH When Merging

1. **Severity: `minor` — Newer `claude/design6` commits since `hh-followup` added 5 `paths:` entries and 3 `test`-job steps**
   - **Proof (`input -> now -> should`):**
     - `input`: Merging `origin/alt/gemini-ci-split` (`7b18dc624`, synced to `hh-followup` `9ea32c932`) into `origin/claude/design6` (`8bb163d78`).
     - `now`: `origin/alt/gemini-ci-split:.github/workflows/test.yml` matches `hh-followup` `9ea32c932`, while `origin/claude/design6` `8bb163d78` has 5 newer `on.push.paths` entries (`experiments/fetch-limits-test.mjs`, `experiments/health-md-switch-test.mjs`, `experiments/stale-date-test.mjs`, `calendar.mjs`, `sources.mjs`) and 3 newer `test` job steps (`node experiments/fetch-limits-test.mjs`, `node experiments/health-md-switch-test.mjs`, `node experiments/stale-date-test.mjs`) in different hunks of `test.yml`.
     - `should`: Keep both sides in the merge (`claude/design6`'s `on.push.paths` + `test` job additions, and `gemini-ci-split`'s replacement of `v2-checks`/`v2-checks-2` with `v2-checks-a`/`b`/`2a`/`2b`). Git 3-way merge should auto-merge cleanly because the hunks are over 130 lines apart (`on.push.paths` lines 6-36 and `test` job lines 180-232 vs `v2-checks` starting at line 233), but worth verifying after merge (`checked` via line inspection).

2. **Severity: `minor` — Merge commit present on `origin/alt/gemini-ci-split`**
   - **Proof (`input -> now -> should`):**
     - `input`: `git log --merges --oneline origin/claude/design6..origin/alt/gemini-ci-split`
     - `now`: Shows `c3cf6dba8 Merge remote-tracking branch 'origin/alt/hh-followup' into alt/gemini-ci-split`.
     - `should`: Helper workflow rules forbid `git merge` on helper branches, though the tree state of `.github/workflows/test.yml` at `7b18dc624` is completely clean (`checked`).

---

## 3. What I Am Unsure About / Not Checked

- **Live GitHub Actions runner wall-clock timing on `origin/alt/gemini-ci-split`:** **Not checked** (Kip's tip `7b18dc624` ended with `[skip ci]`, and helper rules do not trigger GitHub Actions runs). Based on step counts (`22`, `18`, `40`, `19` vs `40` and `59` previously), each of the 4 split jobs is smaller than or equal to the old `v2-checks` (`40` steps) and well below `timeout-minutes: 60`, though `v2-checks-2a` (`40` lightweight `v2-q*` checks) will still take longer than `v2-checks-b` (`18` steps).
