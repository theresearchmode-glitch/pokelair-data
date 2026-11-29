# Maggi M83: Fact-Check of Kip 152 `docs/rebuild/after-launch-list-nov29.md` (`origin/alt/gemini-job152`, `10345c303`)

- **Time (Eastern):** Sun Nov 29 06:04:53 AM EST 2026 (`TZ=America/New_York date`)
- **Document checked:** `origin/alt/gemini-job152:docs/rebuild/after-launch-list-nov29.md` (`10345c303`)
- **Method:** `git fetch origin --prune`, `git rev-parse`, `git merge-base --is-ancestor`, `git cat-file`, `git ls-tree`, and exact line inspection on `origin` refs.
- **Code/doc changes:** None (report-only; changed nothing else).

---

## Summary Verdict

- **Overall:** **Mostly accurate — `2` WRONG/stale items and `2` minor precision notes** (out of 8 branches + 16 finding/file citations):
  1. **WRONG (missing report/branch):** **`Maggi M27`** (Section 3, Replay parsing) — no `alt/maggi-m27-*` branch or report exists on `origin` (M27 was started at 9:11 PM and paused/never pushed; only **`M20`** `origin/alt/maggi-m20-replays:docs/rebuild/test-runs/maggi-M20-replays.md` `f78e69a9` exists).
  2. **WRONG (stale tip hash):** **`batch7 (2572db5d)`** (Section 4, Reg M-D day-1 minor notes) — `origin/alt/hh-batch7` has moved on to **`f5aafcd58`** (`2572db5d` is still an ancestor of `f5aafcd58`).
  3. **Minor note (`Sky S6` tip):** `9b78fa1d` exists as the S6 commit, while `origin/alt/sky-link-asset-check` tip is now **`ca0917a30`** (S6b follow-up).
  4. **Minor note (`test.yml:145–155`):** Cited line range is on `origin/alt/hh-batch7` (where lines `145–155` hold `10` test commands `helper-modules-test.mjs` through `reg-switch-test.mjs`, not `6`), whereas `origin/alt/gemini-ci-split` has not merged `batch7` yet (its lines `145–155` are `md-countdown-test.mjs` through `post-news-test.mjs`).

---

## 1. Branch Verification (Every Branch Named in the Doc)

| Branch | Exists on `origin`? | Claimed Hash | Actual Tip Hash | In `origin/main`? | In `origin/claude/design6`? | Verdict |
|---|---|---|---|---|---|---|
| `alt/gemini-job144` | Yes | `60458d96d` | `60458d96d` | No | No | **OK** |
| `alt/gemini-ci-split` | Yes | `7b18dc624` | `7b18dc624` | No | No | **OK** |
| `alt/gemini-job149` | Yes | `56a2f980a` | `56a2f980a` | No | No | **OK** |
| `alt/gemini-job136` | Yes | `a7efe977e` | `a7efe977e` | No | No | **OK** |
| `alt/gemini-job121` | Yes | `dd0d399e1` | `dd0d399e1` | No | No | **OK** |
| `claude/design6` | Yes | `7ab9d844` | `7ab9d8442` | No | Yes (tip) | **OK** |
| `alt/hh-batch7` | Yes | `2572db5d` | `f5aafcd58` | No | No | **WRONG (stale hash)** — `2572db5d` is an ancestor of current tip `f5aafcd58` |
| `main` | Yes | *(none)* | `e0d3f5a56` | Yes (tip) | No | **OK** |

*(All 5 "Ready Branches to Merge" — `job144`, `ci-split`, `job149`, `job136`, `job121` — are confirmed NOT yet in `origin/main`, NOT yet in `origin/claude/design6`, and NOT yet in `origin/alt/hh-batch7`.)*

---

## 2. Finding IDs & Cited Files / Reports

| Finding ID / Citation | Verdict | Exact Checked Location on `origin` |
|---|---|---|
| **M43** (`928778fc`/`023a913f`) | **OK** | Both commits exist on `origin/alt/maggi-m43-devices` with report & cropped shots (`docs/rebuild/test-runs/m43-shots/...`). |
| **M44** (`bc9c9c22`) | **OK** | `origin/alt/maggi-m44-speed:docs/rebuild/test-runs/maggi-M44-speed.md` (`bc9c9c22a`). |
| **M64** (`69feffa9`) | **OK** | `origin/alt/maggi-m64-ipad-symmetry` (`69feffa99`, report + 46 shots). |
| **M72** | **OK** | `origin/alt/maggi-m72-speed-split:docs/rebuild/test-runs/maggi-M72-speed-split.md`. |
| **M74** (`44d85b1b`) | **OK** | `origin/alt/maggi-m74-ipad-night` (`44d85b1b0`, report + 46 shots). |
| **M77** | **OK** | `origin/alt/maggi-m77-a11y-batch7:docs/rebuild/test-runs/maggi-M77-a11y-batch7.md`. |
| **M78** | **OK** | `origin/alt/maggi-m78-label-in-name:docs/rebuild/test-runs/maggi-M78-label-in-name.md`. |
| **M80** (`2121b4fe`) | **OK** | `origin/alt/maggi-m80-a11y-job148:docs/rebuild/test-runs/maggi-M80-a11y-job148.md` (`2121b4fe8` + 3 shots). |
| **M20 / M27** | **WRONG (M27 missing)** | `M20` **OK**: `origin/alt/maggi-m20-replays:docs/rebuild/test-runs/maggi-M20-replays.md` (`f78e69a9`). `M27` **WRONG**: no `alt/maggi-m27-*` branch or report exists on `origin` (started at 9:11 PM on `alt/maggi-status`, paused/never pushed). |
| **Sky S5** | **OK** | `origin/alt/sky-md-dayone:docs/rebuild/test-runs/sky-s5-md-dayone.md` (`013b0990e` + 8 shots). |
| **Sky S6** (`9b78fa1d`) | **OK (note S6b tip)** | `origin/alt/sky-link-asset-check:docs/rebuild/test-runs/sky-s6-link-asset-check.md`; `9b78fa1d1` exists (S6), branch tip is now `ca0917a30` (S6b). |
| **Sky S7** | **OK** | `origin/alt/sky-s7-md-rehearsal:docs/rebuild/test-runs/sky-s7-md-rehearsal.md` (`e5684e809`). |
| **Sky S8** | **OK** | `origin/alt/sky-s8-launch6-rehearsal:docs/rebuild/test-runs/sky-s8-launch6-rehearsal.md` (`ebd8326bd` + 12 shots). |
| **Kip 95** (`b068c56d`) | **OK** | `origin/alt/gemini-score-report:docs/rebuild/test-runs/kip-job95-score-honesty.md` (`b068c56dc`). |
| **Kip 114** (`5e403ae9`) | **OK** | `origin/alt/gemini-job114:docs/rebuild/test-runs/kip-job114-score-check-plan.md` (`5e403ae93`). |
| **Kip 150** | **OK** | `origin/alt/gemini-job150:docs/rebuild/test-runs/kip-job150-post-launch-merge-order.md`. |
| **`docs/rebuild/wow-3d-prompt.md`** | **OK** | Exists on `origin/claude/design6` and `origin/alt/hh-batch7`. |
| **`app/test/behaviour/adapters/v2.B-build.mjs:408`** | **OK** | Line 408 on `origin/claude/design6` is `archGuides` with strict `aria-label` regex `/^(.+?), (\d+)% of top teams, (\d+ of \d+)\./`. |
| **`experiments/words-guard.mjs` & `docs/rebuild/merge-check.sh`** | **OK** | Both exist on `origin/alt/gemini-job144`. |
| **`test.yml:145–155`** | **WRONG (line count/branch nuance)** | On `origin/alt/hh-batch7`, lines `145–155` contain `10` test steps (`helper-modules-test.mjs` through `reg-switch-test.mjs`, not `6`); `origin/alt/gemini-ci-split` has not merged `batch7` yet (its lines `145–155` are `md-countdown-test.mjs` through `post-news-test.mjs`). |
