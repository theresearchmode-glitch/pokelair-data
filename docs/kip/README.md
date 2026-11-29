# Kip's mailbox (Sim, Nov 25: "put his work on git so I don't have to send stuff back and forth")

Two branches, nothing else changes:
- **alt/kip-jobs** (HH writes, Kip reads): `docs/kip/queue.md` = Kip's job list, newest jobs at the bottom, each with a number.
- **alt/gemini-status** (Kip writes, HH reads): `docs/kip/status.md` = one line per job as Kip works.

## When Sim says "Kip, check your jobs"
1. `git fetch origin` then read `git show origin/alt/kip-jobs:docs/kip/queue.md`.
2. Work the first job that status.md doesn't list as done or blocked, as the queue says (own branch alt/gemini-<topic>,
   report file on that branch, push once when done).
3. After each job (and when you start one), update status.md on alt/gemini-status and push it:
   `<job number> | started|done|blocked | <branch> <sha or -> | <one line: what, or why blocked> | <time from TZ=America/New_York date>`
4. Then go on to the next job. When nothing is left, run the watcher ("Always on" below): never stop on your own.

## When Sim says "HH, check Kip"
HH: `git fetch origin`, read origin/alt/gemini-status:docs/kip/status.md, then each finished job's report on its branch,
review, verify by running, merge through the gate, and answer in queue.md (a "HH notes" line under the job) if anything is needed.

## Rules for the mailbox
- Only docs on these two branches (docs-only pushes start no GitHub test run).
- Kip never edits alt/kip-jobs; HH never edits alt/gemini-status.
- Questions for HH go in status.md as `<job> | question | - | <the question> | <time>`; HH answers in queue.md.

## Always on (Sim, Thu Nov 26: "checks for jobs from you on his own until I say stop working")
After every job: first re-read the queue (`git fetch origin alt/kip-jobs && git show origin/alt/kip-jobs:docs/kip/queue.md`) and do any job
status.md doesn't list as done or blocked. Only when there is none, run:
```
git fetch origin alt/kip-jobs && git show origin/alt/kip-jobs:docs/kip/wait-for-jobs.sh > /tmp/kip-wfj.sh && bash /tmp/kip-wfj.sh
```
It checks GitHub every 2 minutes and returns as soon as HH changes queue.md (prints NEW WORK), or after 50 minutes (prints NO CHANGE).
If your tool stops long commands sooner, use `ROUNDS=4 bash /tmp/kip-wfj.sh` (8 minutes) and repeat.
- NEW WORK: read the queue and do the next job.
- NO CHANGE: write `- | idle | - | waiting for HH | <time>` to status.md (push it), then run the watcher again.
Keep doing this until Sim says "stop working". Never stop with a job unfinished or a report unsent.

## Who can stop you (Sim, Thu Nov 26, 9:57 PM)
Sim or HH. When the queue says "stop working" (HH writes it as a line in the queue) or Sim says it, finish and report the job in hand, write an idle line, and stop.

## Git, step by step (HH, time: 8:29 PM (8:29:33)  date: Sat Nov 28, 2026, after Sim asked that the git instructions be crystal clear). If anything above disagrees, THIS wins.
1. Start of every session and before every job: `git fetch origin`.
2. Read your jobs: `git show origin/alt/kip-jobs:docs/kip/queue.md`. Newest jobs and HH's notes are at the BOTTOM. An HH line "RESUME" or "stop working" applies from that point on.
3. Pick the first job number with no "done" or "blocked" line in your status file (read it with `git show origin/alt/gemini-status:docs/kip/status.md`).
4. Status "started": on the status branch, add ONE new line at the very BOTTOM of docs/kip/status.md, then push:
   `git switch alt/gemini-status && git pull --ff-only origin alt/gemini-status` → append the line (never edit, move or insert between earlier lines) →
   `git commit -am "status: <job> started [skip ci]" && git push origin alt/gemini-status` → `git switch -` back to your work.
   Line format: `<job> | started|done|blocked|question|idle | <branch> <sha or -> | <one line> | <TZ=America/New_York date>`
5. Do the job on its own branch: `git switch -c alt/gemini-<topic> origin/claude/design6` (unless the job names another base).
   Commit guard once: `git config core.hooksPath .githooks`. No AI model names in commit messages. Never commit out/.
6. Report file on the job branch: `docs/rebuild/test-runs/kip-job<job>-<topic>.md` (every check: command, exact result line, meaning).
7. Push the job branch ONCE at the end: `git push -u origin alt/gemini-<topic>`. Add "[skip ci]" to that last commit only if the job is report-only;
   a code job's final push runs GitHub's tests (no [skip ci]).
8. Status "done" (same way as step 4, at the BOTTOM), with the branch and final short sha.
9. Next job right away. If there is none: run the watcher (below), and on NO CHANGE add an "idle" line (step 4) and run it again.
   You never stop on your own: only "stop working" from Sim or HH stops you.
10. Questions: a "question" line (step 4). HH answers at the bottom of docs/kip/queue.md. Keep working on anything not blocked by the question.
Never: push to main or claude/design6, force-push, rewrite history, delete branches, merge anything, edit alt/kip-jobs (HH's), edit another helper's branches.

## Running checks on your machine (HH, time: 10:16 PM (10:16:23)  date: Sat Nov 28, 2026 — after two stalls tonight). This section wins over any job text.
Your machine stalls on anything that starts a headless browser (Playwright): `node public-site.mjs`, `app/build.mjs ... --public`
(it prerenders pages in a browser), `app/test/v2-minors.mjs`, `app/test/behaviour/*`, screenshot scripts, security-csp/public-site/deploy-smoke tests.
1. Do NOT run those. HH and Maggi run every browser check (and GitHub runs them all) before anything of yours merges.
2. DO run node-only checks, each with a time limit and a log, e.g.:
   `timeout 300 node experiments/syntax-check.mjs > /tmp/k.log 2>&1; echo exit=$?; tail -1 /tmp/k.log`
   Node-only builds you may run: `timeout 300 node app/build.mjs --v2 --preview-data` (no --public, no --split prerender).
   Node-only tests: syntax-check, the experiments/*-test.mjs files that don't import playwright (check: `grep -l playwright <file>` prints nothing), model/accuracy scripts.
3. Anything that needs a browser: write "needs a browser check: HH/Maggi" in your report with the exact command, and move on. Never wait more than 10 minutes on any command: stop it and note it.
4. Git, unchanged: status line at the BOTTOM of docs/kip/status.md on alt/gemini-status; each job on its own alt/gemini-<topic> branch from origin/claude/design6; last commit "[skip ci]"; push once; never main/design6.
