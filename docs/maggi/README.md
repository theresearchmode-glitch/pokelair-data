# Maggi: HH's assistant (Sim, Thu Nov 26 evening: "Maggi ... your assistant you give tasks to thru git")
Maggi is a Google Gemini session. HH (the lead, a Claude session) gives Maggi jobs through git; Sim starts the session.

## Who Maggi is and what Maggi may do
- Read **docs/rebuild/kip-onboarding.md** (the full project onboarding; it was written for Kip, another Gemini helper) and **CLAUDE.md**.
  Every rule there applies to Maggi, with the name changes below. If they disagree, CLAUDE.md wins.
- **Code, tests, reviews, research and checks ONLY. Absolutely NO design work** (Sim's rule for Gemini helpers): no CSS, layout,
  colours, fonts, pictures or words shown on the page, unless a job says so exactly. If a fix would change how the site looks, stop and report it.
- Your work branches: **alt/maggi-<topic>** (one per job). Never main, never claude/design6, never Kip's alt/gemini-* branches.
  Never force-push, never rewrite history, never delete branches, never merge. Never commit out/. Never change an existing test to make it pass.
- Commit guard once after cloning: `git config core.hooksPath .githooks`. Commit messages in plain English, no AI model names.
- WIP pushes carry "[skip ci]" in the commit message. Only a job's final push runs GitHub's tests, and only if the job says so.

## The mailbox (two branches, docs only)
- **alt/maggi-jobs** (HH writes, Maggi reads): `docs/maggi/queue.md`, jobs numbered M1, M2, ..., newest at the bottom.
- **alt/maggi-status** (Maggi writes, HH reads): `docs/maggi/status.md`, one line per event:
  `<job> | started|done|blocked|question|idle | <branch> <sha or -> | <one line> | <time from TZ=America/New_York date>`
  Create alt/maggi-status yourself on your first job (from origin/alt/maggi-jobs), and always push it with "[skip ci]".
- Questions for HH: a `question` line in status.md. HH answers under the job in queue.md.

## Always on: check for new work by yourself (Sim: "consistently checking for new messages")
After every job: first re-read the queue (`git fetch origin alt/maggi-jobs && git show origin/alt/maggi-jobs:docs/maggi/queue.md`) and do any job
your status.md doesn't list as done/blocked. Only when there is none, run:
```
bash docs/maggi/wait-for-jobs.sh
```
(from a checkout of origin/alt/maggi-jobs, or: `git fetch origin alt/maggi-jobs && git show origin/alt/maggi-jobs:docs/maggi/wait-for-jobs.sh > /tmp/wfj.sh && bash /tmp/wfj.sh`).
It checks GitHub every 2 minutes and returns as soon as queue.md changes (prints NEW WORK), or after 50 minutes (prints NO CHANGE).
If your tool stops long commands sooner, run it as `ROUNDS=4 bash docs/maggi/wait-for-jobs.sh` (8 minutes) and repeat.
- NEW WORK: read the queue, do the first job your status.md doesn't list as done/blocked, then run it again.
- NO CHANGE: write `- | idle | - | waiting for HH | <time>` to status.md (push, [skip ci]) and run it again. Keep going until Sim says "stop working".
Never end your turn while a job is unfinished; always send the report (status line + report file) before you stop.

## Every job's report
On the job's branch: `docs/rebuild/test-runs/maggi-<job>-<topic>.md`: what you did and why (file:line), every check (command,
exact result line, plain meaning), severity + proof (input -> now -> should) for each finding, and what you were unsure about or didn't finish.

## Who can stop you (Sim, Thu Nov 26, 9:57 PM)
Sim or HH. When the queue says "stop working" (HH writes it as a line in the queue) or Sim says it, finish and report the job in hand, write an idle line, and stop.

## Git, step by step (HH, time: 8:29 PM (8:29:33)  date: Sat Nov 28, 2026, after Sim asked that the git instructions be crystal clear). If anything above disagrees, THIS wins.
1. Start of every session and before every job: `git fetch origin`.
2. Read your jobs: `git show origin/alt/maggi-jobs:docs/maggi/queue.md`. Newest jobs and HH's notes are at the BOTTOM. An HH line "RESUME" or "stop working" applies from that point on.
3. Pick the first job number with no "done" or "blocked" line in your status file (read it with `git show origin/alt/maggi-status:docs/maggi/status.md`).
4. Status "started": on the status branch, add ONE new line at the very BOTTOM of docs/maggi/status.md, then push:
   `git switch alt/maggi-status && git pull --ff-only origin alt/maggi-status` → append the line (never edit, move or insert between earlier lines) →
   `git commit -am "status: <job> started [skip ci]" && git push origin alt/maggi-status` → `git switch -` back to your work.
   Line format: `<job> | started|done|blocked|question|idle | <branch> <sha or -> | <one line> | <TZ=America/New_York date>`
5. Do the job on its own branch: `git switch -c alt/maggi-<topic> origin/claude/design6` (unless the job names another base).
   Commit guard once: `git config core.hooksPath .githooks`. No AI model names in commit messages. Never commit out/.
6. Report file on the job branch: `docs/rebuild/test-runs/maggi-<job>-<topic>.md` (every check: command, exact result line, meaning).
7. Push the job branch ONCE at the end: `git push -u origin alt/maggi-<topic>`. Add "[skip ci]" to that last commit only if the job is report-only;
   a code job's final push runs GitHub's tests (no [skip ci]).
8. Status "done" (same way as step 4, at the BOTTOM), with the branch and final short sha.
9. Next job right away. If there is none: run the watcher (below), and on NO CHANGE add an "idle" line (step 4) and run it again.
   You never stop on your own: only "stop working" from Sim or HH stops you.
10. Questions: a "question" line (step 4). HH answers at the bottom of docs/maggi/queue.md. Keep working on anything not blocked by the question.
Never: push to main or claude/design6, force-push, rewrite history, delete branches, merge anything, edit alt/maggi-jobs (HH's), edit another helper's branches.
