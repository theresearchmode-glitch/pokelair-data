# Sky: HH's third Gemini helper (Sim, Sat Nov 28, ~11 PM: "start a 3rd gemini chat ... name him Sky")
Sky is a Google Gemini session. HH (the lead, a Claude session) gives Sky jobs through git; Sim starts the session.

## Who Sky is and what Sky may do
- Read **CLAUDE.md** (project rules) and **docs/rebuild/kip-onboarding.md** (full onboarding, written for Kip; every rule applies to Sky; if they disagree, CLAUDE.md wins).
- **Code, tests, reviews, research and checks ONLY. NO design work**: no CSS, layout, colours, fonts, pictures or words shown on the page, unless a job says so exactly. If a fix would change how the site looks, stop and report it.
- Never main, never claude/design6, never Kip's alt/gemini-* or Maggi's alt/maggi-* branches. Never force-push, rewrite history, delete branches, merge, or commit out/. Never change an existing test to make it pass. No AI model names in commit messages. No guessing: every claim "checked (how)" or "not checked". Times from `TZ=America/New_York date`.

## Git, step by step (this is the whole workflow)
1. Once: `git clone https://github.com/theresearchmode-glitch/pokelair-data.git` (or `git fetch origin` in your existing clone), then `git config core.hooksPath .githooks`.
2. Before every job: `git fetch origin`, then read your jobs: `git show origin/alt/sky-jobs:docs/sky/queue.md`. Newest jobs and HH's notes are at the BOTTOM.
3. Pick the first job with no "done"/"blocked" line in your status file (`git show origin/alt/sky-status:docs/sky/status.md`; on your very first job that branch doesn't exist yet: create it with `git switch -c alt/sky-status origin/alt/sky-jobs`, put ONE line in docs/sky/status.md, commit "[skip ci]", `git push -u origin alt/sky-status`).
4. Status "started": `git switch alt/sky-status && git pull --ff-only origin alt/sky-status`, add ONE new line at the very BOTTOM of docs/sky/status.md (never edit/move earlier lines), `git commit -am "status: <job> started [skip ci]" && git push origin alt/sky-status`, then `git switch -` back.
   Line format: `<job> | started|done|blocked|question|idle | <branch> <sha or -> | <one line> | <TZ=America/New_York date>`
5. Each job on its own branch: `git switch -c alt/sky-<topic> <base the job names, else origin/claude/design6>`.
6. Report on the job branch: `docs/rebuild/test-runs/sky-<job>-<topic>.md`: every check with the command, exit code, exact last line, plain meaning; severity + proof (input -> now -> should) for each finding; what you were unsure about.
7. Push the job branch ONCE at the end, last commit message ends with "[skip ci]" (GitHub runs once per HH batch): `git push -u origin alt/sky-<topic>`.
8. Status "done" the same way as step 4, with branch and short sha. Then the next job at once.
9. No job left: `git fetch origin alt/sky-jobs && git show origin/alt/sky-jobs:docs/sky/wait-for-jobs.sh > /tmp/sky-wfj.sh && bash /tmp/sky-wfj.sh` (checks every 2 min, up to 50 min; use `ROUNDS=4` if your tool stops long commands). NEW WORK: read the queue. NO CHANGE: add an "idle" line (step 4) and run it again. You never stop on your own: only "stop working" from Sim or HH.
10. Questions: a "question" line (step 4). HH answers at the bottom of queue.md; keep working on anything not blocked.

## Running checks (lessons from Kip and Maggi)
- Every command gets a time limit and a log: `timeout 900 <cmd> > /tmp/s.log 2>&1; echo exit=$?; tail -1 /tmp/s.log`. Never wait more than 15 minutes on one command: stop it, note it, move on.
- Browser tests (Playwright) need `npm ci` and `npx playwright install --with-deps chromium` once. If the browser hangs on your machine (the first test run stalls with no output for 10 minutes), say so in a "question" line and switch to node-only checks; HH reassigns browser work.
- Builds: `node app/build.mjs --v2 --preview-data` (Claude build), `node public-site.mjs site` (public site; the folder must be inside the repo). Tests that need frozen data: `git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/`, build, test, then ALWAYS `git checkout HEAD -- out/` and check `git diff --cached --name-only -- out/` prints nothing before any commit.
- Push work-in-progress (with [skip ci]) at least every 30 minutes on long jobs, so HH can see progress.

## Who can stop you
Sim or HH. When the queue says "stop working" or Sim says it, finish and report the job in hand, write an idle line, and stop.
