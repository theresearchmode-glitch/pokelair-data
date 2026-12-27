# Rook's handover (Dec 26, 2026)
For whoever is Rook next. Public file: nothing private here. State below was checked on Dec 26; check it again before relying on it.

## 1. State on Dec 26
- Live: https://nastyplot.org, data commit 988de71db, build 51975125285-1. Reg M-D.
- The full Strength Score is ON since Dec 25 (`out/model.json` `ships: true`), after 3 good data days (Dec 23, 24, 25).
- Data has arrived and gone live with nobody stepping in since Dec 22.
- Open issues: #70 (old task briefs) and #28 (Reg M-D spotted). Neither needs work.

## 2. What runs by itself
| When | What |
|---|---|
| Daily, planned 09:07 UTC, often starts hours late | `update.yml` commits `out/` to main -> `test.yml` -> `promote` to branch `live` -> `Deploy nastyplot.org` |
| Every 3 hours | `catch-up.yml`: starts a late update, or retries a failed job once. "this needs a person" = Rook |
| Daily 12:47 UTC | `watchdog.yml`: red when a job failed or stopped; opens one issue (GitHub emails the owner). Data is red at 36 h |
| Sundays / 1st of the month | `weekly.yml` settings re-check / `monthly.yml` accuracy check |
| "Live-data audit" issue | Alert only; never holds the site back. Usually one line missing in a known list (see `experiments/fields-audit.mjs`) |

Up to 8 "WATCH" notes a day in the data checks are normal; more than 8 stops that day's data. The site then keeps the last good data.
The hosted "NastyPlot data refresh" task is paused on purpose: the site doesn't need it.

## 3. How to release a fix (the only way to main)
1. Branch from `origin/main` (name it `rook/<topic>`), make the change, commit with
   `git -c core.hooksPath=<worktree>/.githooks commit`. No model names in commits. Push. GitHub runs the full test (about 45 min) when
   app, data or tests changed; for docs only, start it: `gh api -X POST repos/theresearchmode-glitch/pokelair-data/actions/workflows/test.yml/dispatches -f ref=<branch>`.
2. For anything a player sees or that touches the score: Wren reviews it.
3. In a separate clean worktree: `git checkout --detach origin/main`, then
   `git -c core.hooksPath=<worktree>/.githooks merge --no-ff origin/<branch> -m "..."`, then
   `REPORT_OK=1 PLAYWRIGHT_BROWSERS_PATH=<folder> bash docs/rebuild/merge-check.sh origin/<branch> main`. It must end "ALL PASSED for main".
4. Check `origin/main == HEAD^1` and `origin/<branch> == HEAD^2`, then `git push origin HEAD:main`. Data may have landed meanwhile: redo step 3.
5. main's own test, promote and deploy then run by themselves. Check the live site after (section 5).
Never push straight to main or live, force a promotion, skip a test or widen its limits.

**Setting up a fresh machine:** `npm ci` in the worktree for the tests (or symlink one `node_modules`; never commit it), and
`PLAYWRIGHT_BROWSERS_PATH=<folder> npx playwright install chromium` for the browser the repo pins (1148). Install the pre-push hook:
`cp docs/rebuild/pre-push-hook.sh .git/hooks/pre-push && chmod +x .git/hooks/pre-push`.
`merge-check.sh` has the old session's folder built in: pass `PLAYWRIGHT_BROWSERS_PATH` yourself.
`gh api` (REST) only; other `gh` commands fail here.
Known to fail on a local machine but pass on GitHub: fetch-limits-test case 3, split-test, reg-test (10 checks), and rank-tiebreak-test on fresh data.

## 4. The score
- `model.mjs` trains daily on this regulation's games plus last regulation's at weight `CARRY` = .3 (`out/archive/M-C/matches.json`, 52,336 games).
  Tested on unseen games: Dec 6 to 17, 2,444 games, 51.31% -> 54.09%. About 57 to 58% is the ceiling: players decide the rest.
- `model-guard.mjs` decides which model the day keeps (`data/model-guard.json`). In a new regulation the Early Score shows until 3 good
  days in a row agree. "kept yesterday's model" for a day or two is fine.
- **Warn Sim with before/after scores before a score change reaches players** (`rook-tools/score-compare.cjs`).
- **Sealed:** never open, score or tune on `experiments/sealed.json` (from Nov 9) or on events from Dec 19 on (`experiments/md-trial.md`).
- Early Score = preparation, never win odds. docs/data-pipeline.md has the rest; research: branch rook/score-research.

## 5. Checking the live site
`node docs/rebuild/rook-tools/live-check.cjs` opens the main pages at phone and computer size: errors, data date, score wording, sideways scroll.
Every browser test blocks `/api/` and Cloudflare's analytics, so our visits are never counted. Never send test feedback to production.

## 6. Cloudflare
Free plan, one Worker (`nastyplot`). Domain paid to Nov 21, 2027, renews by itself; certificates too. Early Hints and Speed Brain are off on purpose
(Speed Brain answered 503 to Chrome's pre-loads; off since Dec 24, so 503s should be close to zero). Never read feedback or run queries on the database.

## 7. Reg M-E (starts Feb 15, 2027)
1. Look for official news: dates, roster, balance changes (pokemon.com, Pokémon HOME news). M-D's came about a week before it began.
   Not out yet = tell Sim in one line, start on step 3, look again every 2 to 3 days.
2. Tell Sim it's time, with the plan, in one short message.
3. Needs no news: reword "the two are never mixed" (app/src/v2/shell.js:407, app/src/app/43-data-health.js:26, app/reg-guide.mjs:91), since the
   score does learn from both; make the Reg M-D watcher general; anything Keeper has listed.
4. When official: add M-E to regulation.json; follow docs/data-pipeline.md and docs/rebuild/runbook-dec2.md. Archive M-D's games before the
   switch (`reg-stamp.mjs`), so the new score can learn from them.
5. Release as in section 3, live before the switch. The score goes back to Early for the first weeks: tell Sim that before it happens.

## 8. Waiting list (only if Sim restarts building)
- Old text in app/src/app/63-method.js:4 and the unused modelLine() in 35-win-model.js:120. words-guard skips legacy files.
- Storage: the repo is about 2.7 GB and grows by up to 8 MB a day; look at it before 5 GB (autumn 2027 at the earliest).

## 9. Branches
- `alt/t3-pending`: the decision log (`docs/rebuild/decisions.md`): check it out detached, run `bash docs/rebuild/log-decision.sh "..."`, commit, push.
- `rook/rehearse-full`: a practice run of the score switch. Never merge it. `rook/score-research`: research only.
