# Job 104 — Cross-Check of the Three Launch & Reg M-D Night Documents (Report Only)

- **Date:** Sun Nov 29, 12:14 AM EST
- **Documents compared (`checked by full line-by-line read`):**
  1. `docs/rebuild/launch-day-runbook-dec1.md` on `origin/alt/hh-batch5` (`037ff66a`)
  2. `docs/rebuild/md-start-night-plan.md` on `origin/alt/hh-batch5` (`037ff66a`) *(also diffed against `origin/alt/t3-pending`)*
  3. `docs/rebuild/runbook-dec2.md` on `origin/alt/t3-pending` *(also diffed against `origin/alt/hh-batch5` `037ff66a`)*
- **Existence checks:** `checked (node fs.existsSync + git grep + git ls-files on origin/alt/hh-batch5 037ff66a)`.

---

## 1. Disagreements Across the Three Documents

| # | Topic | Conflict (`file:line` vs `file:line`) | Impact / Recommended Resolution |
|---|---|---|---|
| 1 | **`FAST_DATA=1` timing** | `runbook-dec2.md:13` (`t3-pending` & `hh-batch5`): *"The night before (Tue Dec 1): Turn `FAST_DATA` on (`FAST_DATA=1`)"*. `launch-day-runbook-dec1.md:24` echoes this (*"for Dec 1 night before Reg M-D"*, citing `runbook-dec2.md:13`). **Conflicts with** `md-start-night-plan.md:53` (`hh-batch5` & `t3-pending`): *"`FAST_DATA` stays **off until the patch is on main** (step 1 checks it)."* | **Direct contradiction.** `md-start-night-plan.md:53` is safer (prevents an automated 4-hourly run firing while the patch isn't landed yet); update `runbook-dec2.md:13` and `launch-day-runbook-dec1.md:24` to say "turn `FAST_DATA=1` on **after** the Dec 2 patch is on `main`". |
| 2 | **Order: Balance Patch vs Reg M-D Roster** | `md-start-night-plan.md:10-11,15-16,32,48-50` (`hh-batch5`): **Patch FIRST** (`apply-dec2-patch.mjs --write` at 9:05 PM → push `main` → run `Update Limitless data`), **then Roster AFTER** (`md-roster-step.mjs --add <file>`, then re-run `apply-dec2-patch.mjs`). **Conflicts with** `runbook-dec2.md:19-24` (`t3-pending` & `hh-batch5`): **Roster FIRST** (`md-roster-step.mjs --write` after 02:00Z, which runs patch in step 8), then `gen-move-meta.mjs` + `gen-info-text.mjs`, then `apply-dec2-patch.mjs --write` again. **Also conflicts with** `runbook-dec2.md:31-60` (older Part 1 / Part 2): **Patch FIRST** by waiting for Showdown `#12475` (checking every 2h), **then Roster**. | **3-way order conflict.** On Dec 1 night, Showdown has no M-D format yet and only 5/28 new forms are public (`md-start-night-plan.md:15-16`), so **Patch first at 9:05 PM → Roster second once in-game Roster Info is read** (`md-start-night-plan.md`) is the realistic order; `runbook-dec2.md:19-24` only describes the order *when running `md-roster-step.mjs`*. Clarify both docs so HH doesn't have to reconcile them at 9 PM. |
| 3 | **`apply-dec2-patch-test.mjs` & `fields-audit` after patch** | `origin/alt/t3-pending:docs/rebuild/runbook-dec2.md:25-28`: says *"retire the `apply-dec2-patch-test.mjs` step in `test.yml`"* and *"`fields-audit` stays red on the 5 patched moves until the Showdown pin moves"*. **Conflicts with** `origin/alt/hh-batch5:docs/rebuild/runbook-dec2.md:25-30` and `md-start-night-plan.md:12-14`: **nothing to retire**; both `apply-dec2-patch-test.mjs` and `fields-audit-dec2-test.mjs` have post-patch mode, and `fields-audit` is green from 02:00Z. | `alt/t3-pending` has stale copies of both `runbook-dec2.md` and `md-start-night-plan.md` (missing the entire Nov 28 `## UPDATE` block at `md-start-night-plan.md:6-19`). Keep `alt/hh-batch5`'s versions. |
| 4 | **How the Dec 2 patch is applied** | `md-start-night-plan.md:8-11` (`hh-batch5` UPDATE): run `node experiments/apply-dec2-patch.mjs --write`; marks HIGH 1's 4 cherry-picks out of date. **Conflicts with** `md-start-night-plan.md:46-47` (older Scout section still in the file): still says cherry-pick `8b1a2dd8, a381ae97, 33daaf70, 47607635` from `alt/patch-dec2`. **Also conflicts with** `runbook-dec2.md:33-43` (older Part 1): still says wait for Showdown pin + run `gen-move-meta`/`gen-info-text`/`gen-roster` + hand-edit `infosheet.js:15` and `app/test/run.mjs:147`. | Legacy sections left at the bottom of both docs contradict their own top UPDATE sections. |
| 5 | **Branch flow for Dec 2 patch** | `md-start-night-plan.md:10-11,32`: branch from `origin/main` → test branch green → merge gate → push `main` → Promote → `live`. **Conflicts with** `runbook-dec2.md:48`: *"Push `design6` → GitHub full check → `main` (Sim's go) → `live`."* | Align on `origin/main` test branch (or specify `design6` sync after) so `main` isn't polluted with unapproved `design6` work on launch night. |
| 6 | **Launch date vs Marketing post timing** | `launch-day-runbook-dec1.md:1,4,17` & `md-start-night-plan.md:7`: `nastyplot.org` launches **Tue Dec 1 at 10:00 AM ET**. **Conflicts with** `md-start-night-plan.md:37`: *"Tell NP - Marketing M-D is live (their post still waits for nastyplot.org to be live, Dec 2-3)."* | Stale parenthetical in `md-start-night-plan.md:37` (nastyplot.org is already live 11 hours earlier on Dec 1 at 10 AM ET). |
| 7 | **Who does what** | `launch-day-runbook-dec1.md:11-13` defines **Sim / Dos / HH** (Dos flips `DEPLOY_ENABLED=true` and adds GSC DNS TXT). `md-start-night-plan.md:28` names **HH + Sim** (no Dos needed for M-D switch — except `FAST_DATA=1` in GitHub Variables requires whoever holds repo Settings access, which `launch-day-runbook-dec1.md:12,24` assigns to **Dos**). `runbook-dec2.md:13` says *"Turn `FAST_DATA` on"* without naming **Dos**. | Minor gap: note that **Dos** (or Sim/repo admin) sets `FAST_DATA=1` in GitHub Actions Variables after the Dec 2 patch lands on `main`. |
| 8 | **Countdown fix status** | `md-start-night-plan.md:18-19` (`hh-batch5`): says countdown fix is *"in progress (`alt/helper-md-countdown`)"*. On `hh-batch5`, `V2.mdCountdown` is already merged (`app/src/v2/pages/reg-ui.js`). | Minor stale note in `md-start-night-plan.md:19`. |

---

## 2. Files, Commands, or Line Numbers Named That Do Not Exist (or Have Shifted) on `origin/alt/hh-batch5` (`037ff66a`)

| Reference in Doc | Where Cited (`file:line`) | Status on `origin/alt/hh-batch5` (`037ff66a`) |
|---|---|---|
| `docs/rebuild/dos-github-launch-prompt.md` | `launch-day-runbook-dec1.md:4,5,11,12,13,20,21,22,23,24,25,52,53,62` | **MISSING** on `hh-batch5` (`fs.existsSync` = `false`; exists only in commit `a06019b2`). |
| `docs/rebuild/sim-launch-steps.md` | `launch-day-runbook-dec1.md:5` | **MISSING** on `hh-batch5` (explicitly noted as absent in line 5). |
| `patch-dec2-test` (`experiments/patch-dec2-test.mjs`, *"103/103"*) | `md-start-night-plan.md:50` | **MISSING** on `hh-batch5` (`fs.existsSync` = `false`; replaced by `experiments/apply-dec2-patch-test.mjs` and `experiments/rules-fixes-test.mjs`). |
| `tap-size` listed alongside `experiments/*` scripts | `runbook-dec2.md:44` | `experiments/tap-size.mjs` **MISSING** — actual path is `app/test/tap-size.mjs`. |
| Commits `8b1a2dd8, a381ae97, 33daaf70, 47607635` / `alt/patch-dec2` | `md-start-night-plan.md:46-47` | **Not on `hh-batch5` or `main`** (correctly marked out of date in `md-start-night-plan.md:8-9`, but lines 46–47 remain). |
| *"the 7:41 Preview job"* | `runbook-dec2.md:14` | **No `7:41` scheduled workflow** exists in `.github/workflows/` on `hh-batch5` (`practice-deploy.yml` has no 7:41 cron). |
| `infosheet.js:15` (Rock Slide `"30%"`) | `runbook-dec2.md:42` | **Shifted line:** `V2.IS_LEAD` Rock Slide `"30%"` is at `app/src/v2/pages/infosheet.js:16` (line 15 is a comment). |
| `app/test/run.mjs:147` (Hustle Rock Slide `72`) | `runbook-dec2.md:43` | **Shifted line:** `r.hustle === 72` is at `app/test/run.mjs:149` (line 147 is Iron Ball). |

### Variables Verified Present & Exact on `origin/alt/hh-batch5` (`checked via git grep`)
- `DEPLOY_ENABLED == 'true'` (`.github/workflows/deploy.yml:4,27`) — matches `launch-day-runbook-dec1.md:4,23`.
- `CF_ANALYTICS_TOKEN` (`.github/workflows/deploy.yml:7,57`) — matches `launch-day-runbook-dec1.md:22`.
- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (`.github/workflows/deploy.yml:6-7,63`) — matches `launch-day-runbook-dec1.md:21-22,62`.
- `NP_PID_KEY` / `THE_NP_PID_KEY` (`.github/workflows/update.yml:30,34,45,54,103`) — matches `launch-day-runbook-dec1.md:21`.
- `FAST_DATA == '1'` (`.github/workflows/update.yml:6,19-20`) — matches `runbook-dec2.md:13`.
- `REG_AUTO_SWITCH=0` (`formats.mjs:45,49,93`) — matches `runbook-dec2.md:68`.
