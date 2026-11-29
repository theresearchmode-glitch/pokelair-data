# Main Merge Command Sheet — Sun Nov 29, 2026

- **Prepared by:** Kip (Job 156; re-tested Job 157, Job 169 & Job 177, Sun Nov 29, 9:17 AM EST), from Job 153's dry run (`origin/alt/gemini-job153:docs/rebuild/test-runs/kip-job153-main-merge-dryrun.md`) and `docs/rebuild/merge-check.sh`.
- **Precondition:** `origin/alt/hh-homescreen` (`3b0284d37`, = `origin/claude/design6` `20094f760` + `batch 8` + `batch 9`) has passed its gate and been merged into `origin/claude/design6`.
- **Branch for the GitHub run:** `alt/main-launch4` (checked `git ls-remote origin 'refs/heads/alt/main-launch*'`: `alt/main-launch`, `alt/main-launch-folded`, `alt/main-launch2`, and `alt/main-launch3` already exist on `origin`, so `alt/main-launch4` is the next unused name).
- **Who runs what:** Every step below is executed by **HH** (Kip ran and pushed nothing to `main` or `alt/main-launch4`). Steps marked **[HH JUDGMENT]** require HH's explicit sign-off before proceeding.

---

## Step 1 — Fetch and start a clean `main` copy (`alt/main-launch4`)

```bash
git fetch origin
git checkout -b alt/main-launch4 origin/main
git rev-parse --short HEAD          # expect 12280722d (Limitless data 2026-11-29, or current origin/main tip)
git rev-parse --short origin/claude/design6
```

## Step 2 — Merge `origin/claude/design6` into `alt/main-launch4`

```bash
git merge --no-ff --no-commit origin/claude/design6
git diff --name-only --diff-filter=U
```

Expected unmerged files (verified in Job 177 on `12280722d` ← `3b0284d37`): **2 files, 3 conflict hunks** (0 conflicts in `app/src/`, `model.mjs`, `sources.mjs`, `update.mjs`, `health.mjs`, `reg*.mjs`, `worker/`, or `out/`; `data-checks` in `test.yml` with `public-link-asset-test.mjs`, `sitemap-seo-test.mjs`, and `home-screen-test.mjs` auto-merges cleanly):
1. `.github/workflows/test.yml` (2 hunks)
2. `app/test/v2-minors.mjs` (1 hunk)

*(If any other file appears in `git diff --name-only --diff-filter=U`, stop and inspect before resolving.)*

---

## Step 3 — Resolve the 3 conflict hunks (exact text)

### Hunk 1 — `.github/workflows/test.yml` line 5 (`on.push.paths:`)

**Rule:** UNION of both sides (all 106 paths from `origin/main` + all 20 new paths from `design6 + batch 8 + batch 9` including `home-screen-test.mjs`, plus `gift-set-sheet-test.mjs` = 127 total). Replace the conflict block with this exact single line:

```yaml
    paths: ['app/**', 'app/test/seo-check.mjs', 'out/**', 'model.mjs', 'model-settings.json', 'experiments/score-ebfix-lock-test.mjs', 'pilot.mjs', 'replays.mjs', 'official.mjs', 'experiments/replays-test.mjs', 'experiments/no-rk9-test.mjs', 'scrub-names.mjs', 'weekly.mjs', 'perf.mjs', 'experiments/static-pages-test.mjs', 'experiments/post-data-test.mjs', 'experiments/post-news-test.mjs', 'post-news.mjs', 'experiments/plan-cache-test.mjs', 'experiments/*-check.mjs', 'experiments/suggest-audit.mjs', 'experiments/lead-logic.mjs', 'experiments/sync-logic.mjs', 'experiments/typing-sync.mjs', 'experiments/sync-quiet.mjs', 'experiments/build-logic.mjs', 'experiments/fields-audit.mjs', 'experiments/suggest-gaps.mjs', 'experiments/gen-move-meta.mjs', 'experiments/golden.mjs', 'experiments/accuracy-gate.mjs', 'experiments/accuracy-baseline.json', 'experiments/walk-forward.mjs', 'experiments/board.mjs', 'experiments/same-grade.mjs', 'experiments/rules-fixes-test.mjs', 'experiments/apply-dec2-patch.mjs', 'experiments/apply-dec2-patch-test.mjs', 'experiments/host-wrapper-test.mjs', 'experiments/podium-cover-test.mjs', 'experiments/mega-calc-crosscheck.mjs', 'experiments/public-build-test.mjs', 'experiments/pokemon-pages-test.mjs', 'experiments/feedback-worker-test.mjs', 'experiments/feedback-guard-test.mjs', 'worker/**', 'wrangler.toml', 'experiments/security-csp-test.mjs', '.github/workflows/test.yml', 'package.json', 'package-lock.json', 'experiments/strength-invariants.mjs', 'experiments/a11y-code.mjs', 'regulation.json', 'formats.mjs', 'reg.mjs', 'reg-guard.mjs', 'reg-stamp.mjs', 'regstate.mjs', 'sources.mjs', 'names.mjs', 'practice.mjs', 'crosscheck.mjs', 'update.mjs', 'health.mjs', 'experiments/reg-*.mjs', 'experiments/date-switch-test.mjs', 'experiments/md-day-one-test.mjs', 'experiments/freshness-test.mjs', 'experiments/bo3-tagging-test.mjs', 'experiments/shadow-model-test.mjs', 'experiments/dec2-landing-fixes-test.mjs', 'ratings-snapshot.mjs', 'experiments/md-switch-data-gaps-test.mjs', 'experiments/news-freshness-test.mjs', 'experiments/quiet-launch-alarms-test.mjs', 'md-watch.mjs', 'experiments/backup-sources-test.mjs', 'public-site.mjs', 'split-docs.mjs', 'experiments/public-site-test.mjs', 'sources/**', 'experiments/count-worker-test.mjs', 'experiments/teamcheck-count-test.mjs', 'experiments/privacy-public-test.mjs', 'experiments/turnstile-page-test.mjs', 'experiments/pub-links-test.mjs', '*.mjs', 'experiments/syntax-check.mjs', 'experiments/post-news-ran-test.mjs', 'experiments/merge-gate-test.mjs', 'docs/rebuild/merge-check.sh', 'docs/rebuild/pre-push-hook.sh', 'experiments/replays-outage-test.mjs', 'experiments/fetch-limits-test.mjs', 'experiments/health-md-switch-test.mjs', 'experiments/stale-date-test.mjs', 'calendar.mjs', 'experiments/fields-audit-dec2-test.mjs', 'experiments/text-on-decor-test.mjs', 'experiments/box-dl-a11y-test.mjs', 'experiments/receipt-scale-test.mjs', 'experiments/md-countdown-test.mjs', 'experiments/health-official-empty-test.mjs', 'experiments/model-fixes-test.mjs', 'experiments/model-leak-test.mjs', 'experiments/launch-preflight.mjs', 'experiments/launch-preflight-test.mjs', 'experiments/reg-strings-test.mjs', 'experiments/fetch-ps-raw.mjs', 'experiments/fetch-ps-raw-test.mjs', 'experiments/day-one-pages-test.mjs', 'experiments/public-link-asset-test.mjs', 'experiments/sitemap-seo-test.mjs', 'experiments/home-screen-test.mjs', 'experiments/md-dayone-pages-test.mjs', 'experiments/helper-modules-test.mjs', 'experiments/team-roundtrip-test.mjs', 'experiments/jsonld-test.mjs', 'experiments/pokemon-desc-test.mjs', 'experiments/m19-privacy-test.mjs', 'experiments/canon-test.mjs', 'experiments/watchdog-test.mjs', 'experiments/events-smoke-test.mjs', 'experiments/weekly-smoke-test.mjs', 'experiments/practice-smoke-test.mjs', 'experiments/gift-set-sheet-test.mjs']
```

### Hunk 2 — `.github/workflows/test.yml` lines 147–167 (code-test steps)

**Rule:** Keep BOTH sides — all 15 new `design6 + batch 8 + batch 9` steps (including `gift-set-sheet-test.mjs`) AND `main`'s `# Dec 2 switch` comment + `reg-profile-test.mjs`. (`reg-switch-test.mjs`, `no-rk9-test.mjs`, and `date-switch-test.mjs` are already immediately below the `>>>>>>>` marker — do **not** duplicate them.) Replace the conflict block with this exact text:

```yaml
      - run: node experiments/launch-preflight-test.mjs
      - run: node experiments/reg-strings-test.mjs
      - run: node experiments/fetch-ps-raw-test.mjs
      - run: node experiments/day-one-pages-test.mjs
      - run: node experiments/md-dayone-pages-test.mjs
      - run: node experiments/helper-modules-test.mjs
      - run: node experiments/jsonld-test.mjs
      - run: node experiments/gift-set-sheet-test.mjs
      - run: node experiments/pokemon-desc-test.mjs
      - run: node experiments/m19-privacy-test.mjs
      - run: node experiments/canon-test.mjs
      - run: node experiments/watchdog-test.mjs
      - run: node experiments/events-smoke-test.mjs
      - run: node experiments/weekly-smoke-test.mjs
      - run: node experiments/practice-smoke-test.mjs
      # Dec 2 switch (Nov 24): regulation profile, date-based switch, never mixed (formats), the switch-day guard, and M-D day one
      - run: node experiments/reg-profile-test.mjs
```

### Hunk 3 — `app/test/v2-minors.mjs` line 669

**Rule:** Take `design6` (`before that 7.95:`) so `main` and `claude/design6` stay byte-identical on `v2-minors.mjs`. Replace the conflict block with this exact single line:

```js
    ok(!tb.length && scr <= 8.05, `HQ Tools (Sim, Nov 28: option D; one rack everywhere since Nov 26): at every width 320-1440 the tools are two families of six slips, Play (Damage Calculator, Battle, Team Preview Practice, Speed Tiers, Type Chart, Winning Teams) and Read (Ratings, Archetypes, Winning Cores, Popular Sets, Events, How We Calculate), each 44px+ with its name inside, every tool on screen; phone Home at 390 is ${scr} screens (8.05 at most since Nov 29, HH under design authority: real news headlines vary by about 0.1 screen; before that 7.95: Sim OK Nov 22, 2:50 PM, Top 10 strip +422 px; Nov 26, Sim: +0.05 for the footer's copyright line; Nov 26, Sim: 7.95, the Preview-only data note over Final 3's hero)${tb.length ? ': ' + tb.join(' | ').slice(0, 700) : ''}`); }
```

### Stage, verify zero markers and zero `out/` diff, and commit the merge

```bash
git add .github/workflows/test.yml app/test/v2-minors.mjs
git diff --name-only --diff-filter=U                                    # expect empty
git grep -l -E '^(<<<<<<< |>>>>>>> )' -- ':!*.png' ':!*.jpg' ':!*.webp'  # expect empty (same regex as merge-check.sh)
git diff --cached --name-only -- out/                                    # expect empty
git commit -m "merge claude/design6 (launch6 + batch 7 + batch 8 + batch 9) into main"
```

---

## Step 4 — Push `alt/main-launch4` for the GitHub `test.yml` run

```bash
git push -u origin alt/main-launch4
```

*(Note: do **not** put `[skip ci]` on this commit — `alt/main-launch4` is the branch that runs the full GitHub `Test NastyPlot page` suite on the merged `main` tree. If `push` does not trigger `test.yml` automatically, start it with:)*

```bash
gh workflow run test.yml --ref alt/main-launch4
```

---

## Step 5 — Run local gate (`docs/rebuild/merge-check.sh`) in parallel **[HH JUDGMENT]**

- **HH check before setting `REPORT_OK=1`:** confirm the final reports for `launch6` + `batch 7` + `batch 8` + `batch 9` (including Job 153, Job 168, Job 174, Job 176, Job 177, Maggi M84) are read, and confirm `origin/claude/design6`'s tip has a passing GitHub `test.yml` run (because `merge-check.sh` check #2 queries `actions/workflows/test.yml/runs?branch=claude/design6&head_sha=<TIP>`; if `claude/design6` was pushed with `[skip ci]`, `merge-check.sh` will stop at check #2 unless a `test.yml` run exists on `claude/design6`'s tip).

```bash
REPORT_OK=1 bash docs/rebuild/merge-check.sh origin/claude/design6 main
```

Expected final line:
`merge-check: ALL PASSED for main. Stamp written; the push to main may go.`

*(The stamp is written to `$(git rev-parse --git-common-dir)/merge-ok/$(git rev-parse HEAD)` holding `<HEAD sha> main`, required by `docs/rebuild/pre-push-hook.sh`.)*

---

## Step 6 — Verify both gates green AND first-parent lineage, then push `main` **[HH JUDGMENT]**

1. **Wait for `alt/main-launch4`'s GitHub `test.yml` run to finish `completed / success`** (every job green):

```bash
SHA=$(git rev-parse HEAD)
gh api "repos/theresearchmode-glitch/pokelair-data/actions/workflows/test.yml/runs?branch=alt/main-launch4&head_sha=$SHA&per_page=5" \
  --jq '.workflow_runs[0] | [.id, .status, .conclusion, .html_url] | @tsv'
```

2. **Verify `origin/main` is the exact first parent (`HEAD^1`), `origin/claude/design6` is the second parent (`HEAD^2`), and the local `merge-ok` stamp matches `HEAD`:**

```bash
git fetch origin
test "$(git rev-parse HEAD^1)" = "$(git rev-parse origin/main)" && echo "OK: HEAD^1 == origin/main" || echo "STOP: origin/main moved!"
test "$(git rev-parse HEAD^2)" = "$(git rev-parse origin/claude/design6)" && echo "OK: HEAD^2 == origin/claude/design6" || echo "STOP: design6 mismatch!"
cat "$(git rev-parse --git-common-dir)/merge-ok/$(git rev-parse HEAD)"
```

3. **Push to `main` ONLY after all three checks above pass (HH decision):**

```bash
git push origin HEAD:main
```
