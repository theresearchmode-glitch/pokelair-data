# Job 82 — GitHub Workflow Tidy-Ups (Audit L-7, L-3)

- **Date (America/New_York):** Checked via `TZ=America/New_York date` (Sat Nov 28, 2026)
- **Branch:** `alt/gemini-ci-tidy` (from `origin/claude/design6` `ca97d056`; pushed with a real GitHub Actions run)

---

## Changes in `.github/workflows/test.yml`

1. **L-7 (`Live-data audit issue`):** Replaced single-page `github.rest.issues.listForRepo({...context.repo, state: 'open', per_page: 100})` with `github.paginate(github.rest.issues.listForRepo, {...context.repo, state: 'open', per_page: 100})` and `.find(i => !i.pull_request && i.title === title)` (matching `update.yml`), so an open `'Live-data audit'` issue past item 100 is still found and PRs are skipped.
2. **L-3 (`Wait for the rest of a multi-commit change`):** Added `if: github.event_name == 'push'` to all **9** `run: sleep 120` steps in `test.yml` (8 original jobs + `accuracy-gate`), so `workflow_dispatch` and `workflow_run` runs start immediately without sleeping 2 minutes.

---

## Proof

- **YAML diff check (Node):** `sleep 120 blocks: 9 all push-only: true` (exit `0`).
- **Dry run of extracted `Live-data audit issue` script (Node, mocked `github.paginate`):**
  - Case 1 (`BAD=1`, PR `#1` with title `'Live-data audit'` + real issue `#105` on page 2): `[["paginate","open",100],["update",105,"open"]]` (skips PR `#1`, finds & updates `#105`).
  - Case 2 (`BAD=0`, open issue `#105`): `[["paginate","open",100],["comment",105,"Clean on https://github.com/o/r/actions/runs/999"],["update",105,"closed"]]`.
  - Case 3 (`BAD=1`, only PR `#1` present): `[["paginate","open",100],["create","Live-data audit"]]`.
  - Result: `DRY RUN ALL PASSED` (exit `0`).
