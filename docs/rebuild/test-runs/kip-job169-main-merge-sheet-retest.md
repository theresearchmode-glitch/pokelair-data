# Kip Job 169 — Retest of `docs/rebuild/main-merge-sheet-nov29.md` (`main eaa496798` ← `batch 8 594657800`)

- **Date:** Sun Nov 29, 2026, 7:45 AM EST (`TZ=America/New_York date`)
- **Worktree:** isolated detached scratch worktree (`/tmp/np-j169-full-*`), removed cleanly after run; nothing pushed to `main` or `alt/main-launch4`.
- **Branches merged in dry run:** `origin/main` (`eaa496798`) ← `origin/alt/hh-batch8` (`594657800`, = `origin/claude/design6` `20094f760` + `batch 8`).
- **Sheet updated on `alt/gemini-job156`:** commit `dcf7d900c` (`[skip ci]`).

---

## 1. What Changed on `main-merge-sheet-nov29.md` (`alt/gemini-job156` `dcf7d900c`)

- **Conflicts & 3 hunk resolutions:** **UNCHANGED** — the exact 2 unmerged files (`.github/workflows/test.yml`, `app/test/v2-minors.mjs`) and exact 3 hunk blocks from `main-merge-sheet-nov29.md` applied **verbatim** with 0 conflicts in `out/` or any other file (`79 files changed, 4149+, 217-`).
- **Hashes & step wording updated:**
  - Expected `origin/main` HEAD: `e0d3f5a5` → `eaa496798`
  - Precondition: `origin/alt/hh-batch7 (f5aafcd58)` → `origin/alt/hh-batch8 (594657800, on origin/claude/design6 20094f760 which already includes batch 7)`
  - Step 3 commit message & Step 5 HH report check: updated to include `batch 8` (and Job 168/169).
- **Remote `alt/main-launch*` check:** `git ls-remote origin 'refs/heads/alt/main-launch*'` still returns only `alt/main-launch`, `alt/main-launch-folded`, `alt/main-launch2`, `alt/main-launch3` — **`alt/main-launch4` is still FREE**.

---

## 2. Exact Command-by-Command Output (Scratch Worktree)

| Sheet Step | Command | Exact Output Line |
|---|---|---|
| Step 1 | `git rev-parse --short HEAD` | `eaa496798` |
| Step 1 | `git rev-parse --short origin/claude/design6` | `20094f760` |
| Step 1 | `git rev-parse --short origin/alt/hh-batch8` | `594657800` |
| Step 2 | `git merge --no-ff --no-commit origin/alt/hh-batch8` | `Automatic merge failed; fix conflicts and then commit the result.` |
| Step 2 | `git diff --name-only --diff-filter=U` | `.github/workflows/test.yml app/test/v2-minors.mjs` |
| Step 3 | Apply all 3 hunk blocks verbatim from `main-merge-sheet-nov29.md` + `git add` | `applied all 3 hunks verbatim from main-merge-sheet-nov29.md` |
| Step 3 | `git diff --name-only --diff-filter=U` | *(empty)* |
| Step 3 | `git grep -l -E '^(<<<<<<< |>>>>>>> )' -- ':!*.png' ':!*.jpg' ':!*.webp'` | *(empty)* |
| Step 3 | `git diff --cached --name-only -- out/` | *(empty)* |
| Step 3 | `grep -n "run: node experiments/reg-profile-test.mjs\|..." .github/workflows/test.yml` | `158: reg-profile-test.mjs`, `159: reg-switch-test.mjs`, `160: no-rk9-test.mjs`, `161: date-switch-test.mjs` (1 occurrence each) |
| Step 3 | `git commit -m "merge claude/design6 (launch6 + batch 7 + batch 8) into main"` | `[detached HEAD 2062a35f1] merge claude/design6 (launch6 + batch 7 + batch 8) into main` |
| Step 4 | `git push -u origin alt/main-launch4` | *Not run (job stops before any push).* |
| Step 5 | `REPORT_OK=1 bash docs/rebuild/merge-check.sh origin/claude/design6 main` | *Not run — needs a browser check: HH/Maggi (`merge-check.sh` runs Playwright suites).* |
| Step 5 (node-only sanity) | `timeout 300 node experiments/syntax-check.mjs` | `syntax-check exit=0 syntax-check: all 499 scripts parse` |
| Step 6 (parent checks) | `test "$(git rev-parse HEAD^1)" = "$(git rev-parse origin/main)"` | `OK: HEAD^1 == origin/main` |
| Step 6 (parent checks) | `test "$(git rev-parse HEAD^2)" = "$(git rev-parse origin/alt/hh-batch8)"` | `OK: HEAD^2 == origin/alt/hh-batch8` |
| Cleanup | `git worktree list` | `/home/antigravity/theresearchmode-glitch/pokelair-data 0b82b4200 [alt/gemini-status]` |
