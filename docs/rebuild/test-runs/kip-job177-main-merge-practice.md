# Kip Job 177 — Practice Merge Run (`origin/main` ← `origin/alt/hh-homescreen`)

- **Date / time:** Sun Nov 29, 9:18 AM EST (`TZ=America/New_York date`)
- **Base (`origin/main`):** `12280722d` (`Limitless data 2026-11-29`, landed after `eaa496798`)
- **Source (`origin/alt/hh-homescreen`):** `3b0284d37` (`origin/claude/design6` `20094f760` + batch 8 + batch 9)
- **Updated sheet:** `alt/gemini-job156` (`905ee0eab`), `docs/rebuild/main-merge-sheet-nov29.md`
- **Next free GitHub test branch:** `alt/main-launch4` (checked `git ls-remote --heads origin 'refs/heads/alt/main-launch*'`: only `alt/main-launch`, `alt/main-launch-folded`, `alt/main-launch2`, `alt/main-launch3` exist).
- **Nothing pushed to `main`, `claude/design6`, or `alt/main-launch4`.** Scratch worktree `/tmp/kip-job177-merge` removed afterwards (`git worktree list` clean).

---

## What Changed vs Job 169

1. **`origin/main` moved forward:** `eaa496798` → `12280722d` (`Limitless data 2026-11-29`). Zero conflicts with `out/` (`git status --short -- out/` empty).
2. **Same 2 conflicted files, same 3 conflict hunks:**
   - `.github/workflows/test.yml` (2 hunks):
     - **Hunk 1 (`paths:`):** `origin/alt/hh-homescreen` added `'experiments/home-screen-test.mjs'`. Union of both sides + `'experiments/gift-set-sheet-test.mjs'` = **127** paths.
     - **Hunk 2 (`test` job):** `origin/alt/hh-homescreen` added `- run: node experiments/gift-set-sheet-test.mjs` right after `jsonld-test.mjs` (now 15 new steps + `main`'s `reg-profile-test.mjs`).
     - **`data-checks` (`today's data` job):** Auto-merged cleanly (contains `public-link-asset-test.mjs`, `sitemap-seo-test.mjs`, and `home-screen-test.mjs` in order).
   - `app/test/v2-minors.mjs` (1 hunk, line 669): unchanged from Job 169 (`before that 7.95:`).

---

## Exact Command Results

| Step | Command / check | Exact result |
|---|---|---|
| Base & source | `git log -n 1 --oneline origin/main` / `git rev-parse --short origin/alt/hh-homescreen` | `12280722d Limitless data 2026-11-29` / `3b0284d37` |
| Merge | `git -C /tmp/kip-job177-merge merge --no-commit --no-ff origin/alt/hh-homescreen` | `merge_exit=1`; unmerged: `.github/workflows/test.yml`, `app/test/v2-minors.mjs` |
| `out/` untouched | `git -C /tmp/kip-job177-merge status --short -- out/` | `out-staged: []` |
| Post-resolution checks | `diff --diff-filter=U` / `git grep -lE '^(<<<<<<< |>>>>>>> )'` | `unmerged: []`, `markers: []`, `out-staged: []` |
| `node --check` | `node --check` on every changed `.mjs`/`.js` file (`git diff --cached --name-only --diff-filter=AM -- '*.mjs' '*.js'`) | `node --check: all 64 changed .mjs/.js files OK` (`exit=0`) |
| Job 175 test | `timeout 300 node experiments/gift-set-sheet-test.mjs` | `gift-set-sheet-test: all passed` (`exit=0`) |
| Job 173 self-test | `timeout 300 node experiments/home-screen-test.mjs --self-test` | `home-screen-test (--self-test): all passed` (`exit=0`) |
| Syntax check | `timeout 300 node experiments/syntax-check.mjs` | `syntax-check: all 501 scripts parse` (`exit=0`) |
| Worktree cleanup | `git worktree remove --force /tmp/kip-job177-merge && git worktree list` | `/home/antigravity/theresearchmode-glitch/pokelair-data c270057f8 [alt/gemini-status]` |
| Browser checks | Full `test.yml` / `merge-check.sh` / `--public` build | **Not checked** on this machine (needs a browser check: HH/Maggi/Sky) |
