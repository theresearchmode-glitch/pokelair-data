# Kip Job 157 — Dry Run of `docs/rebuild/main-merge-sheet-nov29.md`

- **Date:** Sun Nov 29, 2026, 6:30 AM EST (`TZ=America/New_York date`)
- **Worktree:** isolated detached scratch worktree (`/tmp/np-j157-run-*`), removed cleanly after run; nothing pushed to `main` or `alt/main-launch4`.
- **Target merged in dry run:** `origin/main` (`e0d3f5a56`) ← `origin/alt/hh-batch7` (`f5aafcd58`, simulating `claude/design6` after `batch 7` lands, per the sheet's precondition).
- **Sheet fixed on `alt/gemini-job156`:** commit `906ae3362` (`[skip ci]`).

---

## 1. Remote `alt/main-launch*` Name Check (`alt/main-launch4` is FREE)

Command: `git ls-remote origin 'refs/heads/alt/main-launch*'`

Exact output:
```text
585f348b406a9adc302b876a2f53fa36f27e69d6	refs/heads/alt/main-launch
b658d45ce306bea2cb6af69b3923b5af9c5940f6	refs/heads/alt/main-launch-folded
fc343e763a78f9a5408eea3d217c09b0307086e9	refs/heads/alt/main-launch2
e0d3f5a561f97eabc239ede961ff350ce33efc02	refs/heads/alt/main-launch3
```

`alt/main-launch4` does **not** exist on `origin` — the sheet's branch name is free.

---

## 2. Two Bugs Caught in the Sheet & Fixed on `alt/gemini-job156` (`906ae3362`)

1. **Hunk 2 (`.github/workflows/test.yml`, lines 147–166) would have duplicated 3 test steps:** Git's actual conflict block ends at line 166 (`>>>>>>>`), immediately **above** `- run: node experiments/reg-switch-test.mjs` (167), `- run: node experiments/no-rk9-test.mjs` (168), and `- run: node experiments/date-switch-test.mjs` (169). The original sheet included those 3 lines inside Hunk 2's replacement text. **Fix:** Removed those 3 lines from Hunk 2's replacement block (ends at `- run: node experiments/reg-profile-test.mjs`) and added an explicit note not to duplicate them. Verified after applying the fixed Hunk 2: `reg-profile-test.mjs` (158), `reg-switch-test.mjs` (159), `no-rk9-test.mjs` (160), `date-switch-test.mjs` (161) each appear once.
2. **Step 3 conflict-marker `git grep` false-matched `=======` dividers in `docs/`:** The original sheet ran `git grep -l -E '^(<<<<<<< |=======|>>>>>>> )'`, which matched `docs/naming/gemini-job9-calcd-name-check-nov25.txt`, `docs/naming/kip-job29-name-research-prompt-nov25.txt`, `docs/rebuild/ALL-RULES.txt`, `docs/rebuild/kip-job34-files.txt`, `docs/rebuild/kip-job35-files.txt` (`exit=0`). **Fix:** Changed to `docs/rebuild/merge-check.sh`'s exact regex `git grep -l -E '^(<<<<<<< |>>>>>>> )' -- ':!*.png' ':!*.jpg' ':!*.webp'`, which returned empty cleanly.

---

## 3. Exact Command-by-Command Output (Scratch Worktree)

| Sheet Step | Command | Exact Output Line |
|---|---|---|
| Step 1 | `git rev-parse --short HEAD` | `e0d3f5a56` |
| Step 1 | `git rev-parse --short origin/claude/design6` | `7ab9d8442` |
| Step 1 | `git rev-parse --short origin/alt/hh-batch7` | `f5aafcd58` |
| Step 2 | `git merge --no-ff --no-commit origin/alt/hh-batch7` | `Automatic merge failed; fix conflicts and then commit the result.` |
| Step 2 | `git diff --name-only --diff-filter=U` | `.github/workflows/test.yml app/test/v2-minors.mjs` |
| Step 3 | Apply fixed Hunks 1–3 + `git add .github/workflows/test.yml app/test/v2-minors.mjs` | `applied all 3 hunks cleanly` |
| Step 3 | `git diff --name-only --diff-filter=U` | *(empty)* |
| Step 3 | `git grep -l -E '^(<<<<<<< |>>>>>>> )' -- ':!*.png' ':!*.jpg' ':!*.webp'` | *(empty)* |
| Step 3 | `git diff --cached --name-only -- out/` | *(empty)* |
| Step 3 | `grep -n "run: node experiments/reg-switch-test.mjs\|..." .github/workflows/test.yml` | `158: reg-profile-test.mjs`, `159: reg-switch-test.mjs`, `160: no-rk9-test.mjs`, `161: date-switch-test.mjs` (1 occurrence each) |
| Step 3 | `git commit -m "merge claude/design6 (launch6 + batch 7) into main"` | `[detached HEAD 62e01d397] merge claude/design6 (launch6 + batch 7) into main` |
| Step 4 | `git push -u origin alt/main-launch4` | *Not run (job stops before any push).* |
| Step 5 | `REPORT_OK=1 bash docs/rebuild/merge-check.sh origin/claude/design6 main` | *Not run — needs a browser check: HH/Maggi (`merge-check.sh` runs Playwright suites).* |
| Step 5 (node-only sanity) | `timeout 300 node experiments/syntax-check.mjs` | `exit=0 syntax-check: all 499 scripts parse` |
| Step 6 (parent checks) | `test "$(git rev-parse HEAD^1)" = "$(git rev-parse origin/main)"` | `OK: HEAD^1 == origin/main` |
| Step 6 (parent checks) | `test "$(git rev-parse HEAD^2)" = "$(git rev-parse origin/alt/hh-batch7)"` | `OK: HEAD^2 == origin/alt/hh-batch7` |
| Step 6 | `git push origin HEAD:main` | *Not run (job stops before any push).* |
