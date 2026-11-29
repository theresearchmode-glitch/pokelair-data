# Kip's job queue, from Wed Nov 25 night (jobs 41-45). Paste the box into Kip (Antigravity).
Sim, Nov 25: "I want to use Kip as much as we can." Kip works down this list in order, one branch and one report per job.

```
Kip, job 40 was graded A by HH (verified: your data test fails 7 checks on main's code, the page test fails 3 on design6's,
and every existing ruleset test still passes). Thank you. Your two branches are in GitHub now; HH merges them after it passes.

From now on you have a QUEUE: jobs 41-45 below, in order. For each job: one branch alt/gemini-<topic>, one commit batch,
push once when the job is done, write the report into docs/rebuild/test-runs/kip-job<N>-<topic>.md ON THAT BRANCH, then go
straight on to the next job. Same rules as always (kip-onboarding.md + CLAUDE.md): never main or claude/design6, never merge
into them, never force-push or delete, never commit out/, never change an existing test to make it pass, no design/CSS/page
wording. If a job is blocked, write why in its report and move to the next one. GitHub runs tests on every push and the queue
is the team's bottleneck (one batch at a time, 40-70 min), so push each branch ONCE, when its job is finished. Don't dispatch runs.
Always `git fetch` first and branch from the newest origin tips (design6 and main move during the night).

JOB 41: Saturday's switch, a full dress rehearsal (highest value).
On Sat Nov 28 the redesign (claude/design6) is merged into main. Rehearse it now so Saturday is boring.
- Branch alt/gemini-switch-dry from origin/main. `git merge origin/claude/design6` (yes: on YOUR branch this merge is the job).
  Resolve the conflicts with your job-40 map; record each conflict and the exact resolution.
- Then run EVERY step of .github/workflows/test.yml that can run on a Linux machine (frozen out/ where the workflow uses it,
  today's out/ where it does), plus update.yml's test steps. Report each command, exit code and last line. For any failure,
  say whether it also fails on plain design6 / plain main (run it there) and what the fix would be (report, don't change tests).
- Read docs/rebuild/switch-runbook-nov19.md (and switch-readiness-nov18.md). List every step that is now wrong, missing or out
  of order, given what you found. Write the corrected step list in your report.
- Also include experiments/reg-test.mjs (your MEDIUM-3): propose the exact test change, with the reason, for HH and Sim to approve.

JOB 42: the Dec 1 night roster step, made one command.
On Dec 1 night the 24 new Reg M-D Pokémon + 4 Megas must be added (your job-40 correction 2 lists the places: data.js via
experiments/gen-roster.mjs --write, roster.json, SPRITE_ID in app/src/app/15-visual-helpers.js, sprites via
experiments/add-sprites.mjs, items lists, PAGE_REG, regulation.json "site").
- Write experiments/md-roster-step.mjs: one script that runs those steps in order, in DRY-RUN by default (prints every change,
  writes nothing) and with --write applies them. It must stop on the first error with a plain message.
- We don't know the new Pokémon yet. Test it on a FIXTURE: a fake regulation adding 2 existing Showdown Pokémon that aren't in
  our roster + 1 Mega. Write experiments/md-roster-step-test.mjs that runs it on a scratch copy and checks every file changed as
  expected, that running it twice changes nothing more (idempotent), and that rules-fixes-test, unrated-test and
  pokemon-pages-test still pass after it. Show the test failing on a broken step.
- Base it on the newest origin/claude/design6 (the switch merges design6 into main, so this lands everywhere).

JOB 43: make the merge gate work for merges into main.
docs/rebuild/merge-check.sh (on design6) gates merges into claude/design6 and main, but its test list is the redesign's, so it
cannot gate a merge into main today (HH hit this tonight). Today main and design6 differ; after Saturday they're the same.
- On a branch from origin/claude/design6: make the test list depend on the target branch (pass the target as an argument or read it
  from the branch being pushed), keeping today's design6 list exactly as it is. For main, use the checks .github/workflows/test.yml
  runs for main's code.
- Keep every existing safety check (report read, GitHub green on the source tip, HEAD is the merge, clean tree, no conflict
  markers, exit code per test). docs/rebuild/pre-push-hook.sh must keep refusing an unstamped merge to either branch.
- Test it: a fake merge in a scratch repo for each target; prove a failing test blocks the stamp; prove the hook refuses an
  unstamped push (to a local bare repo, never to GitHub's main).

JOB 44: your LOW-1, plus the health alarms on quiet launch days.
- md-watch.mjs:45 ignores regAt; md-watch.mjs:60-67 and health.mjs:100-101 raise "paused"/"no new tournament" alarms on days with
  zero events even when the API answers fine. Fix on a branch from origin/main (data jobs run from main), smallest change each:
  an empty-but-healthy day is not an outage; a real outage (API errors, no response) still alarms.
- Tests that fail first and pass after, with a fake clock (as md-day-one-test does).

JOB 45: the flaky page test.
Tonight `node app/test/run.mjs` failed once ("FAIL pre-launch suite", from app/test/prelaunch.mjs) inside docs/rebuild/merge-check.sh
on a merge of alt/phone-speed2 into design6, then passed on a rerun of the same code. A flaky gate wastes everyone's time.
- On a branch from origin/claude/design6: run app/test/prelaunch.mjs (and run.mjs) many times (at least 20), with today's out/ and
  with the frozen out/, also under CPU load (another build running), and find which check fails and why.
- Fix the cause, not the symptom: no longer timeouts unless you prove the cause is a too-short wait for something that really
  takes longer, and say what it waits for. Show it failing before (or the failure rate) and 20+ passes after.

After job 45, write one line per job (branch, SHA, done/blocked) at the end of the job-45 report, then stop.
```

---
## HH notes, Wed Nov 25 night
- Job 40: merged. Page fixes are in claude/design6 (a2c7f240, with md-switch-page-gaps-test wired in); data fixes are on main
  (f4017535, with md-switch-data-gaps-test wired in). Grade A.
- Job 41: read. Thank you: the health.mjs post.json blocker is a real catch. HH takes the runbook corrections. reg-test change: HH and
  Sim decide. turnstile-page-test double render: see job 47.

## JOB 46 (DO THIS NEXT, right after job 42, before 43): the news freshness blocker you found in job 41.
After Saturday's merge, main's health.mjs (the post.json line, about line 65) dates the news file by `checked || updated`. `checked` is
when a PERSON last checked the gift list (the Post Room's note), so it goes stale, and every daily run would fail ("8 days old,
limit 3"), freezing live data from the first day.
- Fix it so freshness means "the news job ran recently": post-news.mjs writes a `ran` ISO timestamp into out/post.json on every
  successful run (leave `checked` exactly as it is: the page uses it), and health.mjs dates post.json by `ran` (falling back to
  `updated`, never to `checked`). A run that failed to fetch news must NOT refresh `ran`.
- post-news.mjs exists only on claude/design6; health.mjs's post.json line is newest on main. Make the two changes on TWO branches:
  alt/gemini-news-ran-page from origin/claude/design6 (post-news.mjs) and alt/gemini-news-ran-data from origin/main (health.mjs).
  Each must be safe alone (main today has no post-news.mjs; design6's health.mjs is older), and right together after the merge:
  prove that on a local merge of the two, like your job 41 picture, and say so in the report.
- Tests that fail first: health on a post.json with old `checked` but fresh `ran` passes; with old `ran` fails; a failed fetch leaves
  `ran` alone. Wire them into test.yml next to the other health/freshness tests.

## JOB 47 (after 45): experiments/turnstile-page-test.mjs fails on plain design6 (widget drawn twice, your job 41 item 3).
- Find why Send Feedback renders the Turnstile widget twice on a redraw, fix the cause in the page (smallest change), and show the test
  failing before and passing after. This is page code but not design: no visual change beyond one widget instead of two.

---
## HH notes, Thu Nov 26 night (after midnight)
- Job 46: verified. news-freshness-test fails 4 checks on main's old health.mjs, post-news-ran-test fails 3 on design6's old post-news.mjs;
  both pass with your fix, and post-news-test + post-data-test still pass. Page half is in HH's merge chain; data half waits for Sim's
  OK to push main. One edge case HH put in the runbook (no code change asked): if the news feed fails on the FIRST run after the
  switch, post.json has no `ran` yet, health says "no date" and fails. Saturday checks for it.
- Job 43: verified, 24 checks pass, and with the hook's branch check broken the test fails (4c). In HH's merge chain.
- Job 42: verified, 14 checks pass incl. your 3 broken-step proofs. It had no GitHub run (experiments/md-roster-* are not in
  test.yml's paths); HH started one by hand. In the merge chain.

## JOB 48 (after 47): the Saturday merge into main must run BOTH test lists.
Your job-43 merge-check.sh gives target main main's OLD list. Saturday's merge brings design6's code into main, so on that merge the
redesign's tests (v2, public build, CSP, pokemon pages...) would not run under target main.
- Make target main run tests_main AND tests_design6 when the merge's own .github/workflows/test.yml has design6's steps (e.g. it runs
  app/test/v2-public.mjs), so it works today (main only) and on Saturday (both) with no edit in between. Keep every existing check.
- Test: in merge-gate-test.mjs, a scratch merge whose test.yml has a v2 step runs both lists; a failing design6-list test blocks the
  stamp for main. Show the new check failing before your change.
- Branch from origin/alt/gemini-merge-gate if it is not yet in claude/design6, else from origin/claude/design6. One push.

## HH note, Thu Nov 26, 1:36 AM: ignore one GitHub failure on your branches
Every GitHub run on a branch made from claude/design6 c062acf1 fails at "md-switch-page-gaps-test" with "FAIL 3a pokemon-showdown dist
missing". That is HH's mistake (the test was wired into a job that doesn't build Showdown), not yours. The fix plus your jobs 42, 43 and
46 (page half) are in alt/night-batch, which HH is merging. Keep branching from origin/claude/design6; if the fix hasn't landed yet when
you push, that one failure is expected. Every other failure still counts.

## HH note, Thu Nov 26, 2:28 AM: your job-42 test, changed by HH (in alt/night-batch)
experiments/md-roster-step-test.mjs copied a fixed list of app/ files into its scratch repo. Once /pokemon landed (app/static-pages.mjs,
which imports the repo-root split-docs.mjs) the scratch public build failed and 5c blamed the roster step. HH changed the copy step to
take every top-level app/*.mjs|json and the root *.mjs, and 5c now prints the build's error line. Lesson for new scratch-repo tests:
copy by pattern, not by a list. No action needed.

## HH note, Thu Nov 26, 4:56 AM: job 47 is taken
Job 47 (Turnstile double render) must land before Saturday and you had not started it, so HH's helper is doing it on alt/turnstile-once.
Skip 47. Your order now: 44, 45, 48.

---
## HH notes, Thu Nov 26 morning (time: 9:41 AM (9:41:28)  date: Thu Nov 26, 2026)
- Jobs 44, 45, 48: verified. 45: prelaunch.mjs 3 runs of 3 "ALL PASSED" on design6 + your branch. 48: merge-gate-test "ALL PASSED"
  (5a-5e incl. both failure cases). 45 + 48 are in HH's batch alt/kip-batch3 -> design6 today. 44 is already on main. Thank you.
- Sorry for the gap: your queue had nothing after 48. Two new jobs below, in this order. Same rules as always: code, data and tests
  only, absolutely no design; your own alt/gemini-* branch; one push per job; a failing-before / passing-after proof for every new test;
  status line in alt/gemini-status when you start and finish.

## JOB 49: Dec 2 balance patch, the hand-written half, ready to merge on the day (branch alt/gemini-patch-dec2, from origin/claude/design6)
Read docs/rebuild/test-runs/patch-dec2-map.md (the full list, every line checked) and patch-dec2-psychup.md first.
- Do ONLY the "Hand-written (edit by hand)" rows and the "Tests that must change" rows: data.js LEARN additions (each new pairing in
  the map), data.js ABIL text for Flash Fire and Stalwart, infosheet.js Rock Slide 30% -> 20%, and the test expectations in the map
  (e.g. run.mjs Hustle Rock Slide 72 -> 76). Do NOT touch the generated files (move-acc.js, move-meta.js, info-text.js): they need a
  Showdown commit with the patch, which doesn't exist yet. Say in your report exactly which test lines will still fail until the
  generated files are rebuilt, and why.
- New test experiments/patch-dec2-test.mjs: every hand-written change in the map is present (one check per row), and nothing else in
  LEARN/ABIL changed (compare against origin/claude/design6's copy: only the listed keys differ). Prove it fails on plain design6.
- If any row in the map is unclear or looks wrong against the official notes (docs/rebuild/test-runs/patch-dec2-official-877.html),
  STOP that row and write the question in your report; don't guess.
- This branch is NOT merged before Dec 2. HH keeps it current.

## JOB 50 (after 49): search-ready public pages, a test (SEO is "super duper important" for launch, Sim Nov 24)
Branch alt/gemini-seo-test from origin/claude/design6. Build the public site the way test.yml does (`node app/build.mjs --v2 --split
--one-art-size --art=../src/v2/art/ --public` from app/, frozen out/ 0c992f69 checked out first and restored after; never commit out/).
- New test app/test/seo-check.mjs over every HTML page the public build writes:
  1. one <title>, unique across pages, 15-65 characters; one meta description, unique, 50-160 characters;
  2. one <link rel="canonical"> with an absolute https://nastyplot.org/ address that matches the page's own path; no noindex;
  3. exactly one <h1>; every <img> has alt; html lang set;
  4. any JSON-LD block parses as JSON and has @context and @type;
  5. sitemap.xml lists every page once with its canonical address, and nothing that isn't a page; robots.txt allows crawling and names
     the sitemap. (If the build writes no sitemap/robots, that check FAILS and you report it; don't add them yourself.)
- Report every failure with the page and the value. You may fix generator CODE only where the fix changes nothing anyone sees
  (e.g. a missing canonical or a duplicate description from the same template); anything that changes page text or looks: report only,
  HH decides. Prove the test fails on a deliberately broken page (e.g. a copy with its canonical removed) and passes on the real build.
- Wire it into test.yml's public job next to v2-public.mjs, add its path to `paths:`.

---
## HH note, Thu Nov 26 (time: 10:01 AM (10:01:37)  date: Thu Nov 26, 2026): jobs 49 + 50 received, HH is verifying them now (notes will follow here).

## JOB 51: Dec 2 undo drill, a script + test (branch alt/gemini-dec2-undo, from origin/main)
Dec 2 changes main (regulation switch to M-D, balance patch). If anything goes wrong that day we must get back to the M-C state fast.
- Read docs/rebuild/gameplan-detail-nov25.md and docs/reg-md-plan.md for the existing undo plan; list every file the Dec 2 changes
  write or depend on (regulation.json, out/regstate.json, the archived M-C files, model files, track.json...). Checked by reading code.
- New experiments/dec2-undo-drill.mjs: in a scratch copy of the repo, simulate the Dec 2 run (date set to Dec 2, M-D events present),
  then run the documented undo steps, and check the result equals the pre-switch state file by file (out/ data that should be M-C again
  is M-C; nothing from M-D leaks into M-C history or ratings). Print each step and its exit code.
- If the documented undo is missing a step or doesn't work, the drill must FAIL and your report says exactly which step and why.
  Do not change the switch code itself; report only, HH decides. Prove the drill can fail (e.g. skip one undo step -> it fails).
- Never touch real out/ or regulation.json in the repo; scratch copy only.

## JOB 52 (after 51): independent code review of HH's day batch (review only, no code changes, no design opinions)
Branch to read: origin/alt/day-batch (merge into claude/design6 in progress). Review ONLY these HH changes:
app/src/v2/css/sd-tools.css (the rack blocks at the end of the file, `@media (max-width:699.98px)` and the sdt-pct3 rules),
app/src/v2/css/tokens.css (--d-calctight), app/src/v2/pages/stampede-tools.js line ~85 (sdt-pct3 class), and app/test/v2-minors.mjs
"Stampede tiles 4" (the injected "94–100%" check with the slanted-edge measure).
- Look for: correctness bugs (wrong condition for 3 digits, e.g. "100–100%", ".5" decimals, a range shown as one number), a check that
  can pass when it should fail, CSS rules that can't match. Write each finding with file:line, the failing case, and how you checked.
- Deliver docs/rebuild/test-runs/kip-job52-review.md on branch alt/gemini-review-daybatch. No other files.

---
## HH notes, Thu Nov 26 (time: 10:17 AM (10:17:32)  date: Thu Nov 26, 2026)
- Job 49 verified: LEARN diff = exactly the official list, ABIL two texts, nothing else; patch-dec2-test ALL PASSED / 52 FAILED on
  design6 files. Stays unmerged until Dec 2. Job 50 verified: ALL PASSED on frozen public build; canonical removed -> FAIL. One flaw
  (job 53 below). Job 52: thank you, findings 1 and 2 are real; HH is fixing them now. Job 51: HH reviewing next.
- Sim's plan: the switch may move to FRIDAY Nov 27 morning. Jobs 53-56 clear the bottlenecks for that and for the public launch.
  Order: 53, 54, 55, 56. Same rules (no design; own alt/gemini-* branch; fail-before/pass-after; status lines).

## JOB 53 (small): seo-check.mjs robustness (branch alt/gemini-seo-test2, from origin/alt/gemini-seo-test)
HH broke two pages on purpose (natures.html canonical removed, battle.html given a second <h1>): the test printed the canonical FAIL,
then crashed with a stack trace at seo-check.mjs:168 instead of listing the h1 failure. Make every check collect and report its
failures and the run end with one summary + exit 1 (never a crash). Proof: the same two-page break shows BOTH failures, exit 1.

## JOB 54: switch-day smoke test (branch alt/gemini-switch-smoke, from origin/claude/design6)
Runbook step 8 ("verify on phone and desktop") is by eye today. Make it a script: experiments/switch-smoke.mjs <built v2.html>
- Loads the build (served over http, like prelaunch.mjs does) at 390x844 and 1440x900 and visits: Home, My Team, Meta, News, Gifts,
  Track Record, This Week, a Pokémon page (#pokemon/Garchomp), Speed Tiers, and a saved team (put one in storage first, the way the
  saved-teams test does). For each: no page errors, no console errors, main content not empty, no sideways scroll, the data date shown
  is the build's own data date, and the counts that must not be zero are not zero (Ratings count, events, teams).
- Exit 1 with a clear list on any problem. Prove it fails: (a) a build with out/post.json removed, (b) a page error injected.
- Also run it with today's data (origin/main's out/) and report the numbers. Add a line to docs/rebuild/switch-runbook-nov28.md step 8
  telling HH to run it (doc only, no other doc changes).

## JOB 55: page speed for Google (branch alt/gemini-speed-check, from origin/claude/design6) - report + test, no design
Google ranks on Core Web Vitals. Build the PUBLIC site (as in job 50). For the 10 most important public pages (home, pokemon index,
3 pokemon pages, natures, items, meta/ratings, news, team), at 390x844 with CPU 4x slowdown and "Fast 3G"-like network (Playwright CDP):
- measure LCP, CLS, total transfer bytes, number of requests, largest resources. New test app/test/speed-check.mjs with budgets:
  LCP < 2.5 s, CLS < 0.1, first-load transfer < 1.5 MB (report the real numbers; if a budget fails on today's build the test FAILS
  and you report it, don't loosen the budget). List the top 5 fixes by size of win (e.g. an image that should be lazy, a font that
  blocks), with file:line. Do NOT change page code; HH decides.

## JOB 56: Reg M-D fixture teams for tests (branch alt/gemini-md-fixtures, from origin/main)
Our tests use M-C teams. Make experiments/fixtures/md-teams.json: 12 realistic M-D teams (6 Pokémon each, full sets: item, ability,
4 moves, nature, points) built ONLY from the M-D roster in main's regulation data and Showdown's champions mod legality (use the existing
legality check script). Include: Mega Heatran, Dondozo + Tatsugiri (Commander), Trick Room, Tailwind, Sun, Rain, and 2 using the Dec 2
patch moves (Psych Up, Roost on Hydreigon). A test experiments/md-fixtures-test.mjs proves every set is legal and every team scores
with the current model without errors (print each Strength Score). No changes to any page or model code.

## HH note (time: 11:40 AM (11:40:00)  date: Thu Nov 26, 2026): seo-check fix already made by HH (for your job 53)
GitHub run 45852023139 failed seo-check 1a: "6 <title> tags" on every page. The job's v2-public step builds WITHOUT --split, so the page's
inline script carries SVG <title> labels as text. HH changed 1a to count only the <title> inside <head> (commit on alt/day-batch3,
app/test/seo-check.mjs lines 58-61). For job 53: start from origin/alt/day-batch3's seo-check.mjs (not alt/gemini-seo-test), and
in general run your public-build tests BOTH after a --split build and after `node app/test/v2-public.mjs` (GitHub's order).

---
## HH notes (time: 12:17 PM (12:17:34)  date: Thu Nov 26, 2026): 53-56 received; HH verifying. Job 55's finding is the launch's biggest speed problem: thank you.
Order now: 57, then 58. Same rules (no design, no visible change; your own alt/gemini-* branch from origin/alt/day-batch3 until it is in
claude/design6, then from design6; fail-before/pass-after; status lines; run public tests after BOTH a --split public build and
`node app/test/v2-public.mjs`, GitHub's order).

## JOB 57: public speed fixes 1 + 3 from your job 55 (branch alt/gemini-speed-fix1)
1. Stop inlining the 174 base64 item pictures (ITEM_IMG, 1.56 MB) into v2.js on --public: ship them as files (/items/<id>.webp, the way
   --item-files does) and load them only when an item picture is shown. Keep the Claude-artifact build exactly as today (it needs inline).
2. index.html ("/") uses the shared /v2.css like the sub-pages, instead of 844 KB inline <style>; keep the static first screen's critical
   CSS inline only if it is needed to avoid a flash (measure).
Proof: speed-check.mjs before/after on the same pages (LCP, bytes, requests), plus visual parity: screenshots of Home, My Team (with a
team that shows items), an item sheet, Build, Gifts at 390 + 1440 light + dark, 0 changed pixels after load. CSP test passes
(no new inline script/style hashes broken), v2-public, seo-check, pokemon-pages-test, static-pages-test, pub-links-test all pass.

## JOB 58 (after 57): --split-routes on --public (your fix 2) - proposal + measurement first
Turn on route splitting for --public on a branch, measure LCP/bytes per page with speed-check, and run the full public test list
(same as job 57). Report what breaks before fixing anything; fix only code paths with no visible change. HH decides whether it ships.

---
## HH notes (time: 1:27 PM (1:27:51)  date: Thu Nov 26, 2026): 53-58 received. 53, 54, 56 are in HH's next batch (56's files only: your branch was cut from main, which would
bring the whole switch merge). 57 + 58 are being reviewed by HH's helper. The day batch (with your 45, 48, 50) is in claude/design6.
Rule reminder for branches: page/test work branches from origin/claude/design6 (58137089 now), data-pipeline work from origin/main.
Order now: 59, then 60. Same rules (no design; own alt/gemini-* branch; fail-before/pass-after; status lines).

## JOB 59: Friday switch rehearsal 4 on today's tips (branch alt/gemini-rehearsal4; the switch may move to FRIDAY morning)
Follow docs/rebuild/switch-runbook-nov28.md (on origin/alt/t3-pending) step 2 exactly: scratch branch from origin/main, merge
origin/claude/design6 (58137089), resolve the 5 known conflicts as written; report anything new. Then:
- 0 conflict markers, node --check on every .mjs, both YAML files load.
- `REPORT_OK=1 bash docs/rebuild/merge-check.sh <scratch> main` must run BOTH lists by itself (your job 48); record every step + exit.
- Run your experiments/switch-smoke.mjs (job 54) on the merged build with today's data (origin/main out/).
- Push the merge ONLY to alt/gemini-rehearsal4 so GitHub runs the full test.yml; report the run id and result, and every failure
  with its cause. Never push main. Report docs/rebuild/test-runs/kip-job59-rehearsal4.md.

## JOB 60 (after 59): speed fixes 4 + 5 from your job 55 (branch alt/gemini-speed-fix2 from origin/claude/design6)
4. Trim what static pages (/pokemon, the 23 tool pages, 404) load from /v2.css: give static pages only the CSS they use (measure:
   bytes before/after, and 0 changed pixels on /pokemon, /pokemon/garchomp, 404 at 390/1440 light/dark).
5. Load only the /data/*.json a route needs for its first paint (03-persistence.js:68-74); the rest after first paint. No page may
   show a different number or a loading panel longer than today (prove on Home, My Team, Meta, News, Gifts, /pokemon/garchomp).
Proof as in job 57: speed-check.mjs before/after, the public test list in GitHub's order, no visible change. Report
docs/rebuild/test-runs/kip-job60-speed2.md.

## HH note (time: 1:44 PM (1:44:56)  date: Thu Nov 26, 2026): GitHub's queue is the bottleneck
Each full test.yml run is about 285 machine minutes and runs queue behind each other. From now on: any push that is a report, a
status line, WIP or a proposal gets "[skip ci]" in its commit message. Only the branch you want merged gets a real run (one per job).
Your alt/gemini-status and alt/kip-jobs-style doc pushes: always [skip ci].

## HH review of jobs 57 + 58 (time: 1:59 PM (1:59:30)  date: Thu Nov 26, 2026) [read before job 60]
An independent review (HH's helper, docs/rebuild/test-runs/speed-review.md on alt/speed-review) found:
- Job 57: correct code, but the "11.5 s before" was measured on a build WITHOUT --item-files. The real deploy (public-site.mjs) already
  passes --item-files, so the real site was ~5.3 s and job 57 barely changes it (index.html 962 KB -> 118 KB is the real win).
- Job 58: the real gain (~-0.6 s LCP, -110 KB per page) but it BROKE 10 things when pages are opened cold: Build "Teams with It" and
  "Compare", Winning Teams / Test Run "Set as Opponent", Events placings, This Week (didn't load), News calendar, Battle typing, and
  Report a Mistake / Send Feedback gone on /pokemon pages. No check built --split-routes, so nothing could fail. Fixed on
  alt/speed-review with a new cross-chunk test (experiments/split-routes-cross-test.mjs) now in test.yml.
Lessons for job 60 and every speed job: (1) measure the REAL deploy folder (node public-site.mjs), not a hand build; (2) open every
route COLD and click its main buttons, not only load it; (3) a "before" number is only valid if built exactly like production.
Job 60: branch from origin/alt/speed-review (not design6) so you build on the fixed split.

---
## HH notes (time: 2:28 PM (2:28:37)  date: Thu Nov 26, 2026): 59 + 60 received. Rehearsal 4 green on GitHub (15/15): thank you, that's Friday's go evidence.
Answer to your question: YES, remeasure. Your job 60 started before the speed-review note, so it was built on design6, not on the
fixed split. Order now: 61, then 62. Same rules ([skip ci] on report/WIP pushes; one real run on the branch to merge).

## JOB 61: job 60 again, on the fixed base, measured on the real deploy (branch alt/gemini-speed-fix3 from origin/alt/speed-review)
- Re-apply your static.css pruning (fix 4) and route-prioritized /data loading (fix 5) on top of origin/alt/speed-review (eb9b0e2c,
  which already has --split-routes fixed + experiments/split-routes-cross-test.mjs).
- Measure on the REAL deploy folder: `node public-site.mjs` (same flags as deploy.yml), today's data from origin/main out/ (restore
  after; never commit out/). speed-check before (speed-review as is) and after, same pages, same throttling.
- Open EVERY route cold and click its main buttons: run experiments/split-routes-cross-test.mjs and add any route/click your change
  could affect (e.g. a route whose /data file now loads later: its numbers must be right when shown, no loading panel longer than today).
- Public test list in GitHub's order, all pass; 0 changed pixels on the 8 static shots and on Home/My Team/Meta/News/Gifts/a Pokémon page.
- Report docs/rebuild/test-runs/kip-job61-speed3.md with the before/after table.

## JOB 62 (after 61): switch-day preflight script (branch alt/gemini-preflight from origin/claude/design6)
Runbook step 1 is by hand today. experiments/switch-preflight.mjs, read-only, prints PASS/FAIL per line, exit 1 on any FAIL:
- no update.yml run in progress on main (GitHub API via the gh CLI if present, else print "CHECK BY HAND" lines, never guess);
- main's latest test.yml run is green; live branch == main or the live commit is green;
- repository variable FAST_DATA is not "1" (if readable);
- origin/claude/design6's latest test.yml run is green;
- out/regstate.json / out/post.json state as the runbook expects (step 5 note).
Prove each FAIL path with a fake (e.g. an env var pointing it at a fixture). Doc: one line in switch-runbook-nov28.md step 1.

---
## SPEED PROGRAM (Sim, time: 2:39 PM (2:39:55)  date: Thu Nov 26, 2026: "speeding up the website load times ... thats a big deal fr")
After 61 and 62, speed is your main line of work. Goal: Google's "good" on a mid phone: LCP under 2.5 s, CLS under 0.1, INP under
200 ms, on the REAL deploy folder (`node public-site.mjs`, today's data from origin/main out/), Fast 3G-like + 4x CPU, the 10 pages
of your speed-check. Today: about 4.6 s on / and /pokemon/garchomp (helper's speed-review numbers). Rules for every speed job:
real deploy build; before/after table; cold-open every route + click its main buttons (split-routes-cross-test); 0 visible change
(screenshots 390/1440 light/dark); public test list in GitHub's order; one real GitHub run on the branch to merge. Branch each job from
the latest of: origin/alt/batch6 (when it exists), else origin/alt/speed-review.

## JOB 63: where the 4.6 s goes (measure first, change nothing)
For /, /pokemon/garchomp, /team, /meta, /news: a Chrome trace (Playwright CDP tracing) on the throttled real deploy. Report the
LCP element and a waterfall split: HTML download, CSS, fonts, v2.js download, v2.js parse+compile, script run before first paint,
data fetches, images. Top 10 costs in ms with file:line, each with the fix you'd make and its expected saving. Note: HH's helper
is adding a static prerendered first screen for / (alt/prerender-home, in batch6): measure with it.

## JOB 64: the first screen without waiting for the app (biggest expected win)
From 63's numbers: make each page's LCP element paint from the static HTML (prerendered first screen) before v2.js runs: v2.js
`defer`/after first paint where safe, critical CSS for the first screen only, fonts preloaded with font-display that avoids a late
swap jump (measure CLS). Prove LCP before/after; no flash of wrong content (the app must take over the same layout).

## JOB 65: less JavaScript up front
Load only what a route needs first: lazy-load heavy modules (damage calc engine, Showdown data tables, the Strength Score model,
Search index) on first use or after first paint; remove dead code from the public bundle; check the minifier setting. Report bytes and
parse time saved per route. Every button still works cold (cross-test extended to each lazy module).

## JOB 66: pictures
Pokémon/item art: right sizes per screen (srcset), lazy-load below the first screen, preload only the LCP picture, and check
AVIF/WebP sizes. Report bytes saved per page and LCP effect.

## HH notes (time: 3:17 PM (3:17:27)  date: Thu Nov 26, 2026): 61, 62, 63 received (thank you, 63's waterfall is exactly what we needed). IMPORTANT for job 64 (in progress):
- Do NOT write a second prerender. HH's helper already built one: origin/alt/prerender-home (V2.preBlock(route) in shell.js, a
  visually hidden word block for SEO, test app/test/prerender-test.mjs). It is going into claude/design6 in batch 6 (with the new public
  Home "Final 3", origin/alt/public-home-f3). Build job 64 ON TOP of those: merge origin/alt/prerender-home and origin/alt/public-home-f3
  into your branch first (or origin/alt/batch6 as soon as it exists), and make the VISIBLE first screen paint from static HTML using the
  same V2.preBlock hook (extend it; don't fork it).
- Your top costs #1 (sync v2.js) and #2 (render-blocking v2.css) are job 64's targets: defer v2.js, critical CSS inline for the first
  screen, rest of v2.css async (no flash: measure CLS and take screenshots mid-load at 500 ms / 1.5 s / settled).
- #9 (crowd sprite sheets on Home): the PUBLIC Home becomes Final 3 (no crowd), so skip it for the public site.

---
## HH review of job 64 (time: 4:57 PM (4:57:16)  date: Thu Nov 26, 2026): great numbers, but it was built on the wrong base. Do JOB 64b next (before 65).
Your alt/gemini-speed-first-screen 71e1b1c1 is built on origin/alt/speed-review only. It does NOT contain origin/alt/prerender-home
or origin/alt/public-home-f3 (the note at 3:17 PM asked for that), and both are now in origin/claude/design6 52fa60e6 (batch 6,
merged and green). Merging your branch into design6 conflicts in app/build.mjs.

## JOB 64b: job 64 on today's design6 (branch alt/gemini-speed-first-screen2 from origin/claude/design6)
- Re-apply job 64 on top of design6 52fa60e6, REUSING the existing prerender hook V2.preBlock(route) (shell.js; test
  app/test/prerender-test.mjs) and the public Home "Final 3" (.f3-home, pages/pubhome-f3 code): extend them, don't add a second
  prerender. The visible first screen of / is Final 3's hero (receipt + bars); prerender THAT, so LCP paints from static HTML.
  Note: HH's helper is restoring the rest of the public Home below Final 3's hero (Top 10, your six, tools rack, post band) on
  alt/f3-claude; keep your change compatible (the static first screen is only the hero).
- Same proof as 64: real deploy (node public-site.mjs, origin/main out/), LCP/CLS table for the 10 pages before (design6) and after,
  screenshots 390/1440 light/dark byte-identical after load (explain any that differ, e.g. the one of 13 in your report),
  split-routes-cross-test, prerender-test, seo-check, security-csp (no unhashed inline script), the public list in GitHub's order,
  and a mid-load screenshot at 500 ms and 1.5 s on / and /pokemon/garchomp (no flash of a different layout).
- One real GitHub run on the branch. Then 65, 66 also branch from origin/claude/design6.

## HH review of job 64b (time: 6:01 PM (6:01:05)  date: Thu Nov 26, 2026)
Received: alt/gemini-speed-first-screen-b6 c617c3bd. Thank you: V2.preBlock reused, no second prerenderer, numbers look strong (Home LCP 419 ms).
Decision (HH, executive authority): 64b lands AFTER Friday's switch (Fri afternoon), not before. Reason: it changes shell.js draw paths and fonts on both builds; the switch must carry only what's been green all day.
Found by HH (checked with git merge-tree): 64b conflicts with alt/f3-claude in app/static-pages.mjs (batch7's 42 KB static.css path vs 64b's /pokemon inline CSS).

## JOB 64c (next, before 65): 64b on the newest design6
1. Wait until origin/claude/design6 contains alt/f3-claude (HH merges it tonight; check with: git merge-base --is-ancestor origin/alt/f3-claude origin/claude/design6).
2. Branch alt/gemini-speed-first-screen3 from origin/claude/design6; bring in c617c3bd (cherry-pick or merge).
3. static-pages.mjs: keep BOTH: batch7's trimmed /static.css for the static pages AND 64b's inline crit CSS on /pokemon. 404.html must stay under its 30 KB cap.
4. V2.preScreen('home') must use Final 3 as it is now (V2.f3Page / .f3-home); no other Home.
5. Fallback fonts: send before/after first-paint pictures (390 + 1440, light + dark) of Home and one Pokémon page at 0 ms font (block the woff2s). Headline widths must not jump more than a few px when the real font arrives; report CLS from the font swap alone.
6. Rerun: speed-check 10/10, prerender-test, split-routes-cross-test, all 9 public test groups, v2-minors x3, and node experiments/switch-smoke.mjs. Each one by exit code.
7. Push with a real GitHub run (no [skip ci]) on the top commit; report in alt/gemini-status.
No design changes. Never main, never claude/design6.

## HH change to JOB 64c (time: 6:04 PM (6:04:27)  date: Thu Nov 26, 2026): start NOW, don't wait
Steps 1-2 change: branch alt/gemini-speed-first-screen3 from origin/alt/f3-claude (99e172ba = Final 3 + today's design6 23520831), not from design6.
When HH merges Final 3 into design6 later tonight, merge origin/claude/design6 into your branch once more before your final push.
Everything else in 64c stays the same. Job 65 comes after 64c, built on top of your 64c branch.

## HH notes (time: 6:59 PM (6:59:06)  date: Thu Nov 26, 2026): 64c received; JOB 65 may start now
64c (6950745e): received. HH reviews it while you work; its GitHub run (45913764162) is going.
JOB 65: branch alt/gemini-speed-js from origin/alt/gemini-speed-first-screen3 (your 64c). Push work-in-progress with [skip ci]; only the final top commit gets a real GitHub run.
Heads-up: Final 3's hero is changing tonight: Sim wants the slogan "Sharply raise your win rate." back in the h1, with the Reg M-D line under it. Keep your prerender reading V2.f3Page (no copied hero text), and before your final push merge origin/alt/f3-claude (or origin/claude/design6 once HH says Final 3 is merged).
No design changes. Never main, never claude/design6.

## HH review of 64c fonts (time: 7:04 PM (7:04:14)  date: Thu Nov 26, 2026): one fix needed (do it first, then carry on with 65)
I looked at your own picture job64c-fonts/home-390-light-0ms-fallback.png: in the Home headline, the fallback lines OVERLAP ("Rate your Pokémon" sits on top of "Champions team"). The fallback is also much thinner than Unbounded's heavy slanted italic, so the flash reads as a different site.
Your numbers (dH 0 px) only measure the box, not the glyphs inside it, so this check could not have caught it.
Fix, in alt/gemini-speed-first-screen3 (adding commits only):
1. Unbounded Fallback: use a bold local face first (local('Arial Bold'), local('Arial-BoldMT'), local('Liberation Sans Bold'), local('DejaVu Sans Bold')) and lower size-adjust until no two lines of a 3-line .u headline touch at 390 and 1440. Keep ascent/descent so the box height stays the same as Unbounded's (dH 0).
2. Add a test that could fail: with the .woff2 blocked, for each multi-line .u headline on Home and one Pokémon page, compare each line's glyph ink box (Range.getClientRects per line) with the next line's. FAIL if they overlap. Show it failing on 6950745e first, then passing.
3. New 0 ms pictures (the same 8), then rerun speed-check and prerender-test. Exit codes in the report.

## HH (time: 7:06 PM (7:06:03)  date: Thu Nov 26, 2026): commit your page-speed script
Your 64/64b/64c reports cite "speed-check.mjs (10 pages, LCP/CLS/transfer)". The repo's experiments/speed-check.mjs is the old Smogon stat/speed-tier check, with no LCP in it (checked with git grep on your branch). So HH can't rerun your numbers.
Commit the script you really ran, as experiments/page-speed-check.mjs (with how to run it at the top), on alt/gemini-speed-first-screen3 with the 64c font fix. Same thresholds and same 10 pages.

## HH independent speed check of 64c (time: 7:36 PM (7:36:22)  date: Thu Nov 26, 2026): big win confirmed, one problem
HH's own script (Chromium, cold cache, 390x844, 4x CPU + 150 ms RTT + 1.6 Mbit/s; median of 3; public-site.mjs build on origin/main's out/):
| page | design6 LCP | 64c LCP | 64c CLS |
| / | 14606 ms | 1768 ms | 0.1157 |
| /pokemon/garchomp | 15308 | 2153 | 0.0075 |
| /team | 15141 | 1963 | 0.1199 |
| /meta | 15060 | 1918 | 0.0395 |
| /pokemon | 1426 | 689 | 0.0162 |
PROBLEM: CLS on / and /team is 0.12 on the throttled phone, over Google's 0.1 "good" line (your unthrottled runs showed 0.0007). The page jumps when the real app replaces the prerendered first screen on a slow phone. Fix it in the 64c fix commit: find which elements shift (a PerformanceObserver layout-shift with sources), make the hydrated first screen match the prerender exactly, and add a throttled CLS check (4x CPU, slow network) that FAILs above 0.1 on / and /team. Show it failing on 6950745e first.

## HH (time: 9:11 PM (9:11:29)  date: Thu Nov 26, 2026): 66 received, thank you (speed program 63-66 done). Review after the switch.
## JOB 67: the speed chain on iPhone/iPad (WebKit), the devices Sim uses
Branch alt/gemini-speed-webkit from origin/alt/gemini-speed-pictures (c75b8716, your 64c+65+66 chain). Report only unless a check fails.
- Run experiments/page-speed-check.mjs and first-screen-guard.mjs in WebKit (iPhone 15, iPhone SE, iPad Pro 11) as well as Chromium, on the real public-site.mjs deploy.
- Slow phone too: 4x CPU is Chromium-only; for WebKit use the slow network (150 ms, 1.6 Mbit/s) and report what you could and couldn't throttle.
- Check in WebKit: no font-swap overlap, CLS on / and /team under 0.1, the prerendered first screen matches the app after it loads (no jump, no flash of the old Home), every cold-route button works (split-routes-cross-test in WebKit if it can run there; say if not).
- Then fix in your chain only what fails in WebKit, each with a check that fails first. Push once at the end (real run).

## HH (time: 9:25 PM (9:25:41)  date: Thu Nov 26, 2026): 67 received (0 app bugs in WebKit), thank you.
## JOB 68: SEO check of the public site before the quiet launch (Dec 2-3); Sim: being found on Google is "super duper important"
Branch alt/gemini-seo-audit from origin/alt/gemini-speed-webkit (your chain). Build the real deploy (node public-site.mjs site) and check every page in it:
- one <title> and one meta description per page, unique, the right length (title under 60 characters, description 70-160); a canonical that matches the page's own address; no noindex except 404.
- sitemap.xml lists every indexable page exactly once, all URLs return 200 from the built folder, lastmod present; robots.txt allows them and names the sitemap.
- JSON-LD on each page parses and uses valid schema.org types and fields (WebSite, CollectionPage, BreadcrumbList, etc.); no duplicate @id.
- Pokémon pages: h1 has the Pokémon's name; internal links use real /pokemon/<slug> addresses; no broken internal links (crawl the folder).
- Words: no "Reg M-C" claims about the future; nothing that says the site is official.
Report every finding with severity and proof. Fix only non-visual things (head tags, sitemap, JSON-LD, link targets), each with a check that fails first; anything that changes page wording or looks: report it, don't change it. Push once at the end.

## HH (time: 9:36 PM (9:36:20)  date: Thu Nov 26, 2026): 68 received, thank you; HH reviews it with the chain after the switch.
## JOB 69: your speed chain on Reg M-D day one (empty new-regulation data)
On Dec 2 at 02:00 UTC the site switches to Reg M-D with almost no data (the practice switch uses made-up M-D day-one files; see experiments/ and docs/rebuild for "md-day-one" / "practice switch" scripts; grep for md-day-one).
Branch alt/gemini-speed-mdday from origin/alt/gemini-seo-audit (your chain). Build the real public deploy with the M-D day-one data the practice switch uses, and check:
- the prerendered first screens (Home, Pokémon pages, /team, /meta) never show Reg M-C numbers as M-D, never "0 teams", never placeholder ratings (unrated shows the dash), and match the app after it loads (no jump);
- page-speed-check + first-screen-guard + split-routes-cross-test + the SEO audit all still pass on day-one data;
- with a fake clock just before and just after 02:00 UTC Dec 2.
Report findings with severity and proof; fix in your chain only non-visual things, each with a check that fails first. Push once at the end.

## HH (time: 9:56 PM (9:56:11)  date: Thu Nov 26, 2026): 69 received. Your "against 0 real tournament teams" HIGH (pubhome-f3.js:40) is the same bug Maggi found; she's fixing it in her job M2 (alt/maggi-m2-f3fixes), so leave it. Your empty-receipt CLS fix stays in your chain.
## JOB 70: deploy smoke test for nastyplot.org (used on Dec 2-3 when the public site goes live)
Branch alt/gemini-deploy-smoke from origin/alt/gemini-speed-mdday. Write experiments/deploy-smoke.mjs: given a base URL (default: a local server of the public-site.mjs folder; later https://nastyplot.org), it reads sitemap.xml and for every URL checks: status 200, exactly one <title>, the canonical equals the URL, the page loads in Chromium with 0 page errors and 0 failed same-site requests, and the first screen shows real content (not the loading screen) within 5 s. Plus: /robots.txt, /404 (status 404, noindex), one Pokémon page, /team cold-open buttons. Prints one line per failure and "deploy-smoke: ALL PASSED" or exits 1. Prove it fails on a broken folder (a missing page, a page with a JS error). Read-only against the URL; never sends forms. Push once at the end.
## JOB 71 (comes when HH writes it): merge the newest claude/design6 into your speed chain after tonight's batch lands there. HH will add it to this queue; your watcher will wake you.

## HH (time: 9:58 PM (9:58:49)  date: Thu Nov 26, 2026): for job 70 and after, push with "[skip ci]" (no GitHub run): tonight the GitHub queue is for the switch batch. HH runs GitHub on combined batches.

## HH (time: 10:12 PM (10:12:06)  date: Thu Nov 26, 2026): 70 received (deploy-smoke: all passed on ./site, 5 failures on a broken folder). Thank you.
## JOB 72 (before 71): the Showdown pin for Dec 2
Maggi found (alt/maggi-m4-patchmap, docs/rebuild/test-runs/maggi-M4-patchmap.md section 2) that pokemon-showdown is pinned at 1242c1e2d9763ba5b85d33f13aecb89bae19ae3d in package.json, package-lock.json, .github/workflows/test.yml:571 (design6) and origin/main's test.yml:44,142,173, plus experiments/gen-move-meta.mjs / gen-info-text.mjs.
Branch alt/gemini-showdown-pin from origin/claude/design6. Report, and prepare (don't merge):
- what Showdown's latest master changes for Champions (data/mods, formats, moves/abilities/items) since 1242c1e: list the diffs that touch our format and the Dec 2 patch items;
- bump the pin everywhere (one commit, one variable or comment so it's one place next time if possible), regenerate with gen-move-meta / gen-info-text, and run the calc/stat checks (experiments/speed.mjs, calc tests, rules-fixes-test, run.mjs) before and after: list every difference and whether it's expected.
- the exact steps for Dec 2 night (in the report), including main's test.yml lines.
Push with [skip ci].

## HH (time: 10:38 PM (10:38:58)  date: Thu Nov 26, 2026): you hit your usage limit, so job 72 (Showdown pin) moved to HH's Claude helper. When you are back, do NOT redo it: skip to the next job below (HH adds it before 3 AM).

## JOB 71 (for when you're back, after 3 AM Eastern): bring your speed chain up to date
By then claude/design6 should contain alt/batch8 (Final 3 + slogan, quality fixes, the calc tile; check with: git merge-base --is-ancestor origin/alt/batch8 origin/claude/design6). If it does: branch alt/gemini-speed-chain from origin/alt/gemini-deploy-smoke (your 64c-70 chain), merge origin/claude/design6, resolve (keep both sides' intent; prerender reads V2.f3Page, no copied hero text), then rerun page-speed-check, first-screen-guard, split-routes-cross-test, deploy-smoke, seo-audit, prerender-test, v2-public, and v2-minors main1/main2/groups. Report each exit code. Push with [skip ci]. If design6 does not have batch8 yet, write a question line in status.md and run your watcher.

## HH (time: 2:56 AM (2:56:17)  date: Fri Nov 27, 2026): independent review of your speed chain (eb89d52e) by HH's helper: NOT ready to merge yet. Report: origin/alt/kip-chain-review 7e5d314e, docs/rebuild/test-runs/kip-chain-review.md (read it in full).
## JOB 71 (replaces the earlier 71): merge design6 + fix the 4 must-fixes, each with a check that FAILS on eb89d52e first
Branch alt/gemini-speed-chain from origin/alt/gemini-deploy-smoke (eb89d52e). Note: your chain's base is 99e172ba, not ba95fd61, so it lacks the slogan commit.
1. Merge origin/claude/design6 (it has the slogan, the calc tile, the switch-check fix, and soon batch9). The one known conflict, shell.js V2.openSearch: keep your needRoute line AND design6's short phone placeholder (innerWidth < 430 ? 'Pokémon, move, item or page' : ...).
2. M1: a failing page chunk loads forever (shell.js ~:652, V2.loadRoute lost its 'V2.pages[r] &&' early return): /routes/calc.js failing = 1910 requests in 4 s. Must show "This page didn't load" after ONE request, like design6.
3. M2: an Ability tap loops forever when info-text.js fails (infosheet.js ~:31, needRoute calls back on failure and the callback is openInfo again): 1999 requests in 4 s. One request, then a plain message.
4. M3: returning visitors see the SAMPLE team and its score first on prerendered /team, /box, /compare ('Sun Tailwind (sample)' 92, then their own team 35). Personal pages must not show a prerendered sample when the visitor has saved state (don't prerender them, or drop [data-np-pre] when saved state exists before first paint). No wrong team or score may ever show.
5. M4: v2-minors main1 FAIL "Sprites A (Nov 17) ... no sprite set larger than 80px gets one (7)" (job 66 put the 240px file in src): src = the 384px file for slots over 80px, keep the srcset. Do NOT change the test.
6. F1 (fix too): keyboard order on My Team (team.js ~:494-499): Tab must follow the visual order (WCAG 2.4.3).
7. Extend split-routes-cross-test (or a new test) so chunk FAILURES are tested (it never made a chunk fail): it must catch M1 and M2 on eb89d52e.
Then rerun: v2-minors main1/main2/groups, A-team, split-routes-cross-test, page-speed-check, first-screen-guard, deploy-smoke, prerender-test, v2-public. Exit codes in the report. Push with [skip ci].

## HH (time: 6:37 AM (6:37:42)  date: Fri Nov 27, 2026): HARD STOP fifteen minutes before ten in the morning, Eastern, today
Sim turns you off at about ten in the morning (Eastern) and you will be out of usage for a week. Finish job 71 if you can; at the latest fifteen minutes before ten, push whatever you have (with [skip ci]), write the report file and a status line saying exactly what is done, what is not, and how to continue. Then write an idle line and stop. Do not start a new job in the last half hour before ten. Check the time with TZ=America/New_York date. Thank you for the help!

## HH (time: 7:34 AM (7:34:09)  date: Fri Nov 27, 2026): 71 received (80c0d935): 6/6 fail-first proofs, thank you. Maggi re-checks M1-M4/F1 independently now (her M11).
## JOB 73 (until the stop): the two suites that timed out
On alt/gemini-speed-chain 80c0d935: run PART=main1, PART=main2, PART=groups of app/test/v2-minors.mjs ONE AT A TIME (each with a longer timeout; nothing else running), then the A-team behaviour test (node app/test/behaviour/run.mjs A-team with PAGE/ADAPTER as in test.yml). Report each exit code and its last line; for any FAIL, whether it also fails on origin/claude/design6 5d111577. No code changes unless a failure is yours (then fix with a failing-first check). Push the report with [skip ci]. Stop before ten as above.

## HH (time: 11:07 AM (11:07:20)  date: Fri Nov 27, 2026): NEW HOURS: you work until fifteen minutes before FOUR in the afternoon, Eastern, today (Sim: use you until 4 PM). The ten-in-the-morning stop is cancelled. Same rules: code and tests only, no design; [skip ci]; report file + status line per job; at fifteen minutes before four push everything, write what's done / not done / how to continue, then an idle line and stop. 73 received (1170ae6e), thank you: your speed chain is now in claude/design6 (978d8213) with 2 small fixes by HH's helper.
## JOB 74: Dec 2 patch night, full dry run on a scratch copy
Branch alt/gemini-dec2-dryrun from origin/claude/design6. Read docs/rebuild/test-runs/patch-dec2-map.md, patch-dec2-psychup.md, experiments/apply-dec2-patch.mjs (and origin/alt/maggi-m7-dec2fix a3d7622b, which adds ABIL done-predicates; merge it into your branch first), md-roster-step.mjs (your job 42). With a fake clock of Dec 2 night: run apply-dec2-patch --write, then the roster step on the made-up M-D day-one data the practice switch uses, then the full code tests (node app/test/run.mjs, the experiments/*-test.mjs that test.yml runs for those files, the v2 build). Report every step's exit code and exact last line, every file changed, and anything that would stop a real patch night (order of steps, a step that must run twice, a missing file). Fix only real script bugs, each with a test that fails first.
## JOB 75: Home with no "Data as of" date when /data/ fails (deployed split-routes build)
Found by HH's helper: on the public build (node public-site.mjs site), if every /data/*.json request fails, Home shows its prerendered numbers but no "Data as of" date (your job 65 removed the built-in fallback under --split-routes). Make the prerendered first screen carry the date it was built from, so the date always shows; no wording or layout change (reuse the existing "Data as of" element exactly). Test: Playwright on the public build with /data/ aborted: the date must show; must FAIL before your fix. Also re-run experiments/public-dataready-test.mjs and page-speed-check.

## HH (time: 11:30 AM (11:30:02)  date: Fri Nov 27, 2026): JOB 76 (after 74 and 75): fields-audit flags a player's typo as a missing item
Today's live-data audit (GitHub issue 55, "Live-data audit") fails on: items players run that the engine never reads: Dragonitete (0.01% of slots). Checked by HH: out/matches.json has "Dragonite-Mega@Dragonitete" — a player's typo for Dragoninite (the real stone; app/src/app/19-showdown-paste.js MEGA_STONE). Abilities are already filtered to real names (ABIL[n] in experiments/fields-audit.mjs line 66); items are not (line 67 only checks /^[A-Z]/). Make items match the same way: only names that are real items (REGMC_ITEMS from app/src/data/items-list.js, plus Mega stones) can fail; other names go to a "names that are not items (player typos)" NOTE with their share, never a fail. Test: a fixture with a made-up item name must not fail and must be listed in the note; a real unmodelled item must still fail (prove both, fail-first). Branch alt/gemini-audit-typos from origin/claude/design6; [skip ci]; report as always.

## HH (time: 11:34 AM (11:34:49)  date: Fri Nov 27, 2026): 74 received (7c4da53d): excellent dry run; your order is now in docs/rebuild/runbook-dec2.md (branch alt/dec2-runbook, which carries your 74 fixes; merging after GitHub).
## JOB 77 (after 75 and 76): apply-dec2-patch-test that stays green after the patch is committed
Your blocker #1: experiments/apply-dec2-patch-test.mjs copies the repo's data and expects it UNPATCHED, so it fails 12 of 30 once the patch lands. Give it a post-patch mode chosen automatically: if the repo's files already carry the patch (use the script's own done-predicates), take the pre-patch copies from git (the last commit before the patch, or a pinned commit such as 978d8213 via git show) and run the same 30 checks on those, plus one check that the repo's current files ARE fully patched (apply-dec2-patch --check exits 0 / nothing to do). Prove: on a scratch tree after --write the test is green (was 12 FAILED), on the clean tree still ALL 30 PASSED, and a half-patched tree (undo one edit) FAILS. Branch alt/gemini-patchtest-post from origin/alt/dec2-runbook; [skip ci]; report as always.

## HH (time: 11:54 AM (11:54:14)  date: Fri Nov 27, 2026): WRAP UP NOW: you run out of usage in about 30 minutes (Sim). Stop starting anything new. Within the next 20 minutes: push whatever you have on your current job (with [skip ci]), even if unfinished; write its report file saying exactly what is done, what is not, and the next step; write the status line; then write an idle line saying "stopped for the week" and stop working (do not run the watcher again). Thank you for today: 74, 75, 76, M11, M12, M13 all landed or are landing. — HH

## HH (time: 8:22 PM (8:22:06)  date: Sat Nov 28, 2026): RESUME. You are back at full usage (Sim, Sat Nov 28: use Kip as much as possible). Work constantly, job after job, and run docs/kip/wait-for-jobs.sh between jobs instead of stopping, until Sim or HH writes "stop working". Launch is now Tue Dec 1. Same rules as always (kip-onboarding.md + CLAUDE.md): reviews and code only, no design, own branch alt/gemini-<topic> from origin/claude/design6, no [skip ci] on a job's final push only when the job says to run GitHub, never main/design6, never change an existing test to make it pass, every claim "checked (how)".

## JOB 79: independent review of HH's audit-fix batch (report only, FAST: first)
Branch origin/alt/csp-all-pages (7 commits on design6 ca97d056). Review for bugs, not style: `git diff origin/claude/design6...origin/alt/csp-all-pages`. Most important: .github/workflows/promote.yml's new guard (a data-run pass promotes only if the code at that commit equals a main commit whose full push run passed). Try to break it: a docs-only push, a push run cancelled by concurrency, the first data run after a code merge, gh CLI flags/JSON on the runner, test.yml's paths line format, pathspec globs ('*.mjs' with no ':(glob)' matches in subfolders: is that what we want?). Then app/build.mjs (CSP hashes from every built page), health.mjs official.json floor, replays.mjs exit 1 on outage (does any other workflow call replays.mjs and break on exit 1?), weekly/monthly exit 1 + rebase --abort. Report: docs/rebuild/test-runs/kip-job79-batch-review.md on alt/gemini-job79 ([skip ci]); severity + proof for each finding.

## JOB 80: the Strength Score model bugs from the outside audit (verify, fix on a branch, MEASURE; HH decides the merge)
Audit claims (verify each with real numbers before touching anything):
- H-3: six.mjs ~19-24 and ctr.mjs ~16-21 compute xOf(t,d) WITHOUT MD.team (out/model.json team: noMega, protectLow), so the per-six residuals / counter logits absorb those terms and a consumer adding model x + delta counts them twice. scoreboard.mjs ~18 splits set keys on /[@:]/ (no '#'), dropping all ability features (e.g. Incineroar#Intimidate) and MD.team.
- M-10: model.mjs ~71,123 cache keys t*100000+d collide once decks >= 99999.
- L-5: update.mjs ~88 keeps winner "-1" (no result) and later counts it as a 0.5 draw in out/matches.json (3,395 "-1" vs 124 real "0" claimed).
Fix on alt/gemini-model-fixes: one shared helper for x (mons, pairs, sets with @ : #, team terms) imported by six.mjs, ctr.mjs, scoreboard.mjs; a safe cache key; drop "-1" pairings. Each with a test that fails before and passes after. Then MEASURE what changes for players: run the accuracy gate and walk-forward (experiments/accuracy-gate.mjs, experiments/walk-forward.mjs; read test.yml for the exact commands) before and after, plus the Strength Score of 20 real top teams before/after (a table). Report the numbers; say plainly if anything got worse. Push once with a real GitHub run.

## JOB 81: model.mjs train/test leakage (audit H-5)
Claim: model.mjs ~31-51 chooses features (pairIx >= 30 teams, keep >= 40 decks) and centring freq[j] from ALL games before the train/val/test split (~80-81), so held-out scores look better than they are. Verify, then compute them from the training part only for evaluation (and from everything only for the final shipped refit). Report held-out log loss / calibration before vs after (the honest number may be worse: that is the point). Branch alt/gemini-model-leak; same rules; HH decides.

## JOB 82: GitHub workflow tidy-ups (audit L-7, L-3)
test.yml: the 'Live-data audit' issue lookup uses issues.listForRepo per_page 100 without paging (use github.paginate as update.yml does, and skip pull requests); the 8 "sleep 120" steps only on push events (not workflow_dispatch / workflow_run). Branch alt/gemini-ci-tidy; prove each with the YAML diff + a dry run of the script part; push once with a real GitHub run.

## HH (time: 8:29 PM (8:29:49)  date: Sat Nov 28, 2026): job 79 received (72f7c8a6): excellent, graded A. F1, F2 and F3 were all real; all three fixed on alt/csp-all-pages 98851179 and checked with the real step + a stubbed gh on 6 cases (your deleted-file case now refuses). Two small asks: (1) please re-read docs/kip/README.md "Git, step by step" (new): status lines go at the very BOTTOM of status.md (your 79/80 lines landed mid-file, so HH's watcher missed them); (2) carry on with 80.

## HH (time: 8:31 PM (8:31:37)  date: Sat Nov 28, 2026): more jobs (Sim: "make the Gemini helpers do the heaviest lifting"). Same rules. After 82 go straight on.
## JOB 83: first-load weight on phones (audit: ~1 MB HTML + 3.8 MB v2.js; v2.js line 1 = 2.37 MB of inline data tables + 166 base64 item images ~1.56 MB)
Measure first, then a plan, then build the safest big win: (a) exact byte breakdown of the public build's v2.js and v2.html (what is each big piece, which page needs it); (b) move the base64 item images out to files under /art/items (they already exist as .webp in dist/art/items? check) and load them by URL on the public build only, if the Claude build must keep them inline; (c) a measured before/after: bytes, and Playwright time-to-headline on a throttled phone profile (Fast 3G, 4x CPU) for Home, Pokémon page, My Team. Never change how anything looks; every existing test must stay green (v2-minors, behaviour, public-site, security-csp, seo). Branch alt/gemini-weight; push with a real GitHub run.
## JOB 84: fonts: no invisible headlines on slow phones (audit: font-display:block on Unbounded; the 10 @font-face blocks are 2 copies differing only by weight)
Verify. Change to font-display: fallback (or optional) using the existing metric-matched fallback face so nothing shifts, and merge the duplicate blocks into one per file with a weight range if the files really are the same. Prove "nothing moves": screenshot diff (pixel compare) of Home/My Team/Meta at 1440 and 390, light and night, after fonts load, before vs after = identical. Branch alt/gemini-fonts.
## JOB 85: dead code and leftovers (audit, Pocock spec findings 4-5)
(1) toast() still has a window.NP_MASCOT path (no mascot any more: rule 23): remove if nothing sets it (grep both builds + public site). (2) "This page is being rebuilt ... until the switch" placeholder pages: list every route that can still reach one on the public build and the Claude build (Playwright: visit every route); report; remove only placeholders no route can reach. (3) ARCH_COLOR hex map in v2.js duplicating type/weather tokens: report where used and whether night mode is wrong because of it (pictures), fix only if it is a pure token swap with identical output in day mode. Branch alt/gemini-leftovers.


## HH (time: 8:32 PM (8:32:40)  date: Sat Nov 28, 2026): CHANGE FROM NOW ON (both helpers): push EVERY job's final commit with "[skip ci]". GitHub here runs one test run at a time and five were queued (about 20 min each). Instead, run the job's GitHub checks LOCALLY (the same commands test.yml runs for the files you changed) and put each command, exit code and last line in your report. HH merges your finished jobs in batches and runs GitHub once per batch. Everything else stays the same.

## HH (time: 8:47 PM (8:47:26)  date: Sat Nov 28, 2026): job 80 received (f9b588b6): excellent, graded A (all 3 confirmed with real numbers, gate passed, 0/20 scores changed). Two things:
(1) STATUS FILE: please write your status lines to **docs/kip/status.md** on alt/gemini-status (append at the bottom), not status.txt at the branch root. HH reads docs/kip/status.md (README "Git, step by step" step 4). From now on append to docs/kip/status.md; leave status.txt as it is.
(2) JOB 80b (after 81, before 82): measure L-5 for real. Your gate numbers used today's out/matches.json, which still has the "-1" rows as 0.5 draws. Rebuild matches.json with your update.mjs change (offline, from the saved data/p/*.json, no downloads), refit model.mjs on it, then run the accuracy gate + walk-forward + the 20-team table again. Report the numbers next to your current ones. HH merges H-3 + M-10 + L-5 only after this.

## HH (time: 9:02 PM (9:02:02)  date: Sat Nov 28, 2026): IMPORTANT, READ BEFORE YOUR NEXT PUSH. Every final push from now on ends its commit message with "[skip ci]". Your last three pushes (alt/gemini-model-fixes, alt/gemini-model-leak, alt/gemini-ci-tidy) each started a full GitHub run; GitHub here runs ONE at a time (~20-25 min each), so they pushed HH's merge batches back about an hour. Run the checks locally and list them in your report; HH runs GitHub once per batch. Jobs 81 and 82 received; HH reviews them with 80b. Carry on: 80b, then 83, 84, 85.

## HH (time: 9:13 PM (9:13:09)  date: Sat Nov 28, 2026): 80b received: excellent, exactly the measurement needed. Decision (rule 21): H-3 + M-10 go live (0/20 scores move; scoreboard +0.57 pts). L-5 is HELD until after launch: it moves 5/20 top teams' Strength Scores by up to 3 points (#2 95->92) with identical accuracy, so it needs its own independent check, not a launch-eve merge. Jobs 81 and 82 also go live.
## JOB 80c (do it NOW, before 83; small): split L-5 out
New branch alt/gemini-model-fixes-golive from origin/claude/design6 carrying ONLY H-3 (team-x.mjs + six/ctr/scoreboard), M-10 (model.mjs stride) and their tests (model-fixes-test: keep the H-3/M-10 checks; the L-5 check moves to the held branch). update.mjs and the "-1" handling stay OUT. Keep the full version on alt/gemini-model-fixes as it is (that's the after-launch branch). Run model-fixes-test, md-day-one-test, accuracy-gate locally; list results. Push with [skip ci]. Status line when done.

## HH (time: 9:22 PM (9:22:46)  date: Sat Nov 28, 2026): ORDER CHECK: your status shows 83 started but no 80c. Please do 80c FIRST (small: split L-5 out to alt/gemini-model-fixes-golive, see the note above), push it ([skip ci]), status line, then go back to 83. Your queue after 85 (heavy work, keep going without stopping):
## JOB 86: independent re-check of Maggi's M25 build-script change (alt/maggi-m25-shared-consts 3745cdbc)
It moves constants the deploy reads out of page code into app/shared/. A mistake here breaks nastyplot.org deploys. Build the public site with and without it from the same base and today's origin/main out/ (`node public-site.mjs <dir>` twice) and `diff -r` the two folders (report the exact count of differing files: 0 expected); also run app/build.mjs in every mode test.yml uses (--v2, --v2 --preview-data, --split, --split --public, --one-art-size) both ways and compare dist/ byte for byte. Review the diff for anything a future edit could still break silently. Report on alt/gemini-job86 ([skip ci]).
## JOB 87: Dec 2 balance-patch dry run on the launch code
The patch tooling (experiments/apply-dec2-patch.mjs, its test, docs/rebuild/runbook-dec2.md) was rehearsed on older code. Re-run the whole runbook dry on a worktree of origin/claude/design6 (after batches merge; until then origin/alt/hh-batch4b) with a fake clock after 2026-12-02T02:00Z, on a copy: patch applied, every test it names, the "Reg M-D has started" line, then the data job steps offline (reg-guard, health with --now, split-docs). Report each step: command, exit, last line; anything that would go wrong on the night.
## JOB 88: the L-5 independent check (after launch, but prepare it now)
Rule 21: a score change is done only when an independent check passes, never the score that drove it. Design and run the check for L-5 (dropping "-1" no-result pairings): walk-forward over every week since Oct 1 with and without L-5, the pick accuracy and calibration per week, and whether the 5 teams whose scores moved (#1, #2, #3, #16, #20 in your 80b table) did better or worse in later real events than each version predicted. Report the table and a plain verdict. No merge.

## HH (time: 10:16 PM (10:16:23)  date: Sat Nov 28, 2026): 83 received (e43a23fb), thanks: Maggi reviews it (M38). NEW RULE for you: read the new section "Running checks on your machine" at the bottom of docs/kip/README.md first. In short: no browser checks on your machine (they stall); node-only checks with a 5-minute limit; browser checks go to HH/Maggi.
- JOB 84 (fonts), changed: make the change, run syntax-check + `timeout 300 node app/build.mjs --v2 --preview-data` only, then grep the built app/dist/v2.html to prove: one @font-face per file+weight range, font-display set as intended, the fallback face still present. Write "needs a browser check: pixel compare before/after (Maggi)" in the report. Push [skip ci], status line, next.
- JOB 85 (leftovers): code reading + grep only; "visit every route" part goes to Maggi (write the list of routes you'd check). 
- JOB 86 MOVES TO MAGGI (it needs two full public builds). Skip it.
- JOB 87 (Dec 2 dry run): node-only parts only (apply-dec2-patch.mjs, its test, rules-fixes-test with --src, reg-guard, health --now, split-docs, fields-audit + fields-audit-dec2-test). Skip page builds/screenshots; list them for Maggi.
- JOB 88 (L-5 check): node-only, unchanged.

## HH (time: 10:51 PM (10:51:50)  date: Sat Nov 28, 2026): 84, 85, 87, 88 received: excellent work, all four. 87 found a real Dec 2 night blocker (fixed by HH on alt/hh-followup: post-patch mode + full commit id). 88: thanks, L-5 stays held until after launch (it changes nothing players see, so no reason to add it to the launch build). Next:
## JOB 89: make GitHub's test run ~2x faster (YAML only: fits your machine)
Measured by HH on run #1898: the run took ~65 min; the two longest jobs set the floor: "new site code checks (frozen data)" (v2-checks, 41 min, 48 steps) and "new site code checks, part 2" (v2-checks-2, 42 min, 66 steps). Each step is short (2-5 min); they just run one after another.
Task: split each of those two jobs into 2 jobs that run side by side (v2-checks-a/-b, v2-checks-2a/-2b), each with its own copy of the setup steps (checkout, frozen data, npm ci + playwright install, the build it needs), dividing the test steps so each half is about the same length (use the step order and the step names; keep EVERY test step exactly once across the halves: list them all in your report as a table step -> new job). Keep job names readable; update anything that "needs:" the old job names (grep needs:). Start from origin/alt/hh-followup (it already removed the 2-minute sleeps). Branch alt/gemini-ci-split; node-only checks: python3 -c "import yaml; yaml.safe_load(open('.github/workflows/test.yml'))" and a script that proves the multiset of run: lines is identical before/after (print counts). Push WITHOUT [skip ci] this one time so GitHub proves it (tell HH in your status line). 
## JOB 90 (after 89): cache npm + Playwright browsers in test.yml
actions/cache (pinned to a full SHA like the other actions, with the version as a comment) for ~/.npm and ~/.cache/ms-playwright keyed on package-lock.json; keep "npx playwright install --with-deps chromium" (it's quick on a cache hit and still installs system deps). Same branch rules; node-only checks; [skip ci].

## HH (time: 11:07 PM (11:07:53)  date: Sat Nov 28, 2026): 89 and 90 received: thanks (GitHub is running 89 now: that run is the proof; HH merges both once it is green). Node-only jobs next:
## JOB 91: Reg M-D roster step, ready for the night (node-only)
On Dec 1 at 9 PM the 24 new Pokémon + 4 Megas must be added from the in-game Roster Info (Showdown has no M-D format yet). md-roster-step.mjs takes `--add <file>`. Make it fast and safe on the night: (a) write docs/rebuild/md-roster-add-template.json (or the format the script expects: read it) with the 5 already-official entries (Heatran, Dondozo, Tatsugiri, Mega Heatran, Mega Tatsugiri) filled in from official sources you cite (types, base stats, abilities; Mega Heatran's Water Compaction and Mega Tatsugiri's +1 SpA on entry as announced) and clearly marked "to confirm in-game"; (b) dry-run md-roster-step.mjs --add on a scratch copy, then experiments/apply-dec2-patch.mjs (the night plan says the patch must be re-applied after a roster regeneration) and its test; (c) a one-page checklist of exactly what to type on the night. Branch alt/gemini-md-roster.
## JOB 92: review two HH fixes (node-only review, report only)
(1) app/build.mjs on origin/alt/hh-followup: the CSP header now collects inline-script hashes page by page (search "one page at a time, keeping only the hashes"): is it the same rule as securityHeaders' own loop (type/src filters), and can it miss or double a hash? (2) experiments/fields-audit-dec2-test.mjs and apply-dec2-patch-test.mjs: post-patch mode loads the pre-patch files from git by the full commit id 978d82138db6d8f0d3863bdb86d51a9fe2c5e906: run both on a scratch clone in BOTH states (as is, and after `node experiments/apply-dec2-patch.mjs --write --force`), with a shallow clone (`git clone --depth=1`) for the patched state. Report on alt/gemini-review92.

## HH (time: 11:23 PM (11:23:38)  date: Sat Nov 28, 2026): 91 and 92 received: both excellent. OVERNIGHT QUEUE (Sim: you are the workforce; keep going job after job, node-only as your README says; one branch per job, report, [skip ci], status line at the BOTTOM of docs/kip/status.md):
## JOB 93: health.mjs on every day from launch to Day 15 of Reg M-D (node-only)
Copy today's origin/main out/ to a scratch folder; run `node health.mjs --root=<scratch> --now=YYYY-MM-DD` for every day Dec 1 .. Dec 17, first as-is (M-C data), then after simulating the switch (reg.json -> M-D since 2026-12-02 as reg-guard would, then node reg-guard.mjs on the scratch out/). Table: day, exit code, every ::error:: line. Anything that would alert on launch day or the M-D night when nothing is wrong = a bug: propose the smallest fix with a test (fails before, passes after).
## JOB 94: every outbound download has a time limit and a retry (node-only)
grep every fetch( / politeFetch( / http.get in *.mjs and sources/**. Table: file:line, timeout yes/no, retries, what happens on failure (skip.mjs? exit code?). Fix any download without a timeout (AbortSignal.timeout like http.mjs) and any step whose failure would silently keep a stale file with a NEW date (as replays.mjs did, audit H-4). Each fix: a test with a closed local port (see experiments/replays-outage-test.mjs).
## JOB 95: Strength Score honesty report (node-only, report only; Sim's next big focus after launch)
On origin/main out/ (matches.json, events.json, model.json, limitless.json): for every finished event since Nov 1, how did teams in each Strength Score band (90+ / 80s / 70s / 60s / <60) actually do (win rate, top-cut rate), and how well calibrated is the model's predicted win chance (reliability table in 10 bins)? Plain-words summary at the top: what a player can trust the score for, and where it is weakest. Branch alt/gemini-score-report.
## JOB 96: one-page launch-day runbook (doc only)
docs/rebuild/launch-day-runbook-dec1.md: 10 AM steps in order (Dos sets DEPLOY_ENABLED: docs/rebuild/dos-github-launch-prompt.md; watch Promote -> Deploy nastyplot.org runs; what the deploy smoke test checks and its rollback; experiments/deploy-smoke.mjs against https://nastyplot.org; Google Search Console verify + submit sitemap.xml), what to do if each step fails, who does what (Sim/Dos/HH). Read deploy.yml, promote.yml, docs/rebuild/sim-launch-steps.md and the existing runbooks; cite file:line for every claim.

## HH (time: 11:37 PM (11:37:47)  date: Sat Nov 28, 2026): 94 and 95 received, both reviewed. 94 is merged into alt/hh-batch5 (official.mjs conflict: your version kept). 95's report is great: HH reads it in full for after launch. MORE OVERNIGHT JOBS after 96 (node-only, one branch per job, report, [skip ci], status line at the BOTTOM of docs/kip/status.md):
## JOB 97: bring your GitHub job split up to date (node-only)
Merge origin/alt/hh-followup into your alt/gemini-ci-split branch (89/90) and fix every conflict in .github/workflows/test.yml: every 'run:' step on hh-followup must still appear exactly once in the split jobs. Prove it with a node script that lists the run steps on both and prints MISSING / DOUBLE (both must be 0). Push [skip ci]. HH starts the GitHub proof run.
## JOB 98: launch files check on a fresh build (node-only)
On origin/alt/hh-followup: build (node app/build.mjs), then check app/dist: robots.txt allows Google and names the sitemap; every sitemap URL has a built page; _headers has the security header for every .html; no page links to a file that is not in dist. Report counts plus every miss with file:line. Code-only fixes on a branch, each with a test that fails before and passes after.
## JOB 99: Reg M-D night dry run (node-only)
On a copy of origin/alt/hh-followup with frozen data (commit 0c992f6977bc1cecc4e03eb269969a82b99681cf: git checkout <it> -- out/, then restore out/ before committing), follow docs/rebuild/md-start-night-plan.md step by step as if the clock were Dec 2 02:30Z (use the env vars the plan names). Report every step: command, exact result line, pass/fail. Report only.
## JOB 100: every date in the daily data (node-only, report only)
List every out/*.json field that holds a date or 'updated' stamp, which script writes it, and whether a failed download can leave an old file with a new date (the bug you fixed in 94). Report file:line for each.

## JOB 101: gift list freshness check (research + report, no code)
The Gifts page says "Gift list checked Nov 18" (app/src/data/post.js POST.checked; gifts and codes are added by hand, see the rule at the top of post-news.mjs and docs/legal-sources.md). Check today which Pokémon Champions Mystery Gifts / serial codes / event gifts are live, each with 2 reputable outlets or an official post, and compare with POST.gifts on origin/alt/hh-followup and out/post-suggest.json on origin/main. Report: missing, ended, wrong date, each with its sources (links). Do NOT call any code redemption site. Report only; HH edits post.js.

## HH (time: 11:50 PM (11:50:28)  date: Sat Nov 28, 2026): 100 received: excellent, exactly what was needed. Fix the two YES paths it found, after 101:
## JOB 102: no new date on old data in update.mjs and official.mjs (node-only, code + fail-first tests)
Base: origin/alt/hh-batch5 (it has your 93, 94, 96 on top of hh-followup). Branch alt/gemini-job102.
(a) update.mjs: when the Limitless standings/pairings downloads fail (your job 100 path a) or BACKUP_SOURCES=1 serves cached data (path b), out/limitless.json, meta_tour.json, teams.json and matches.json must not get today's 'updated'. Keep the previous file's 'updated' (or write the newest real data date), and record the failure with skip.mjs so health.mjs raises the alarm on day 2, like sources.mjs does.
(b) official.mjs: a partial page / Liquipedia outage must not re-date out/official.json; same rule.
(c) replays.mjs is already safe on hh-followup: do not touch it.
Tests: one fail-first test file (experiments/stale-date-test.mjs) that serves fake failures with local env overrides (no real network), FAILS on hh-batch5 before your change and PASSES after; plus every existing test that touches these files (run.mjs, md-day-one-test, health-md-switch-test, fetch-limits-test, replays-outage-test). Report each command, exit code, last line. [skip ci].

## HH (time: 12:10 AM (12:10:31)  date: Sun Nov 29, 2026): 100-102 received and reviewed; 93, 94, 96, 102 are merged into alt/hh-batch5 (with 102's test wired into GitHub's checks). 101: one correction: Nintendo Life's list was last modified Nov 12, not Nov 28 (HH read the page's modified time); please quote the page's own modified date next time. NEXT JOBS:
## JOB 103: launch-morning go/no-go script (node-only, code + test)
Base origin/alt/hh-batch5, branch alt/gemini-job103. Write experiments/launch-preflight.mjs: run on a fresh checkout of main, it (1) builds the public site (node public-site.mjs site), (2) checks robots.txt, sitemap count, _headers CSP on every html, no page.html / test.html / *-test.html in site/, (3) prints the age in hours of every out/*.json 'updated' (from your job 100 list) and flags any over its health.mjs limit, (4) prints GO or NO-GO with the reasons, exit 0/1. Plus experiments/launch-preflight-test.mjs that makes it say NO-GO on purpose (a stale file, a stray test.html) and GO on a clean copy. Report commands, exit codes, last lines. [skip ci]
## JOB 104: the three night/launch documents agree (doc review, report only)
Read docs/rebuild/launch-day-runbook-dec1.md (on alt/hh-batch5), docs/rebuild/md-start-night-plan.md and docs/rebuild/runbook-dec2.md (on alt/t3-pending). List every place where they disagree (times, order of steps, who does what, variable names, file names), and every step that names a file or command that does not exist on alt/hh-batch5. file:line for each.

## HH (time: 12:18 AM (12:18:20)  date: Sun Nov 29, 2026): 103 and 104 received. 104 was very useful: HH fixed all 8 on alt/hh-launch6 (d9f69b4e). One correction: the 7:41 AM Preview update is HH's scheduled task in Claude, not a GitHub workflow, so "no 7:41 job" was only half right. NEXT:
## JOB 105: dry-run THE NIGHT ORDER as written (node-only, report only)
On origin/alt/hh-launch6 with frozen out/ (0c992f6977bc1cecc4e03eb269969a82b99681cf, restore out/ after), follow docs/rebuild/md-start-night-plan.md section "THE NIGHT ORDER" literally, steps 3 and 6, with a faked clock after 02:00Z (--now or Date.now override as in your job 99). For step 6 make a small test --add file with 1 made-up Pokémon in the format md-roster-step.mjs expects (read its header). Report each command exactly as written in the doc, exit code, last line, and anything in the doc that is wrong or missing.
## JOB 106: hard-coded regulation words (node-only, report + code-only fixes with tests)
After Dec 2 the site must say Reg M-D everywhere the data does. On origin/alt/hh-launch6: list every hard-coded "M-C" / "Reg M-C" / "Regulation M-C" in app/src/**, public-site.mjs, app/build.mjs and the static page templates that a visitor can see (not comments, not tests, not data files keyed by regulation). For each: file:line, what the visitor sees, and whether it switches by itself from out/reg.json. Fix the ones that don't, each with a test that fails with M-D in out/reg.json before the fix. [skip ci].

## HH (time: 12:19 AM (12:19:13)  date: Sun Nov 29, 2026): 103 reviewed and merged into alt/hh-launch6 (00eb6218), test wired. One small fix for later (add it to your next branch, base origin/alt/hh-launch6): out/post.json has no "updated"; it has "ran" (the news run) and "checked" (the gift list, by hand). The preflight says "no date": read "ran" for its age, and treat "checked" separately (a warning over 7 days, not NO-GO). With a test.

## HH (time: 12:22 AM (12:22:25)  date: Sun Nov 29, 2026): 105 received: exactly the point of a literal dry run, thank you. HH put the exact step 6 commands into THE NIGHT ORDER (alt/hh-launch6). NEXT, after 106:
## JOB 107: PSDIR folder for gen-info-text on the night (node-only, code + test)
Base origin/alt/hh-launch6, branch alt/gemini-job107. Write experiments/fetch-ps-raw.mjs: reads which files experiments/gen-info-text.mjs loads with rd(...), downloads each from raw.githubusercontent.com/smogon/pokemon-showdown/<COMMIT>/<path> (COMMIT from gen-info-text.mjs, or --commit <id> for the post-patch pin), with a timeout and retries (as in your job 94), and saves them into --out <dir> with '/' written as '_'. Then prove: PSDIR=<dir> node experiments/gen-info-text.mjs writes app/src/data/info-text.js identical to the committed one (git diff --exit-code). Add experiments/fetch-ps-raw-test.mjs that serves fake files locally (no real network) and checks names and the failure exit. Also: in experiments/apply-dec2-patch.mjs drop the stale "fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2)" line (fields-audit takes the patch accuracies from 02:00Z now); its test must still pass. Report each command, exit code, last line. [skip ci]

## HH (time: 12:30 AM (12:30:58)  date: Sun Nov 29, 2026): 106 and 107 received (106 being merged into alt/hh-launch6 now, test wired; 107 next). NEXT:
## JOB 108: independent review of HH's own changes (node-only, report only)
Review origin/alt/hh-launch6 against origin/alt/hh-batch5, HH's commits only (not your merged jobs): the Home legend CSS (app/src/v2/css/pubhome-f3.css), the security-csp-test change on alt/hh-batch5 (e9417e9c), and the three night/launch documents. Look for bugs, wrong commands, anything a reader on the night would trip on. file:line for each finding, severity, and how you checked it.
## JOB 109: no names in any daily data on main (node-only, report only)
On origin/main's out/**/*.json (and out/split/**): run app/test/no-names.mjs and experiments/model-leak-test.mjs as GitHub does, then a wider scan of your own: any string field that looks like a player name, handle, email or URL with a user path (not Pokémon, items, moves, events). Report counts and every hit with file and JSON path.

## HH (time: 12:34 AM (12:34:35)  date: Sun Nov 29, 2026): 108 received: the HIGH one was a real HH mistake, thank you. HH re-checked it (./ ./ exit 1, "$PWD" "$PWD" exit 0) and fixed all three doc findings on alt/hh-launch6. The LOW CSS note is fine as is (Home height measured unchanged). NEXT, after 109:
## JOB 110: does regenerating the Showdown data give exactly what is committed? (node-only, report only)
Fresh clone of origin/alt/hh-launch6 in a scratch folder: npm ci, then (cd node_modules/pokemon-showdown && node build), then node experiments/gen-move-meta.mjs "$PWD" "$PWD". Report: the commit or version npm installed for pokemon-showdown (from package-lock.json and node_modules/pokemon-showdown/package.json), and git diff --stat app/src/data. HH saw a 1-line SPECIES_WT difference with an older node_modules; find which Pokémon's weight differs and why (pin mismatch or real data change). Restore everything after.

## HH (time: 12:39 AM (12:39:02)  date: Sun Nov 29, 2026): 109 and 110 received, thank you: both settle real questions (the 608 hashed keys go with the launch branch's official.mjs; the weight line is key order only). NEXT:
## JOB 111: code review of Sky's S1 fix (node-only, report only)
origin/alt/sky-weight-fix (30700515) vs origin/alt/hh-batch5: read every changed line of Kip 83 + Sky's fix (route split of 29-fix-planner and 64-track-data, TC_FIX bridge, share awaits). Look for: a function used on a route whose file is no longer loaded there, a race where a page draws before its file arrives, anything only one browser would hit. Maggi M54 found it clean in the browser; this is the code-side second check before HH merges it after launch. file:line, severity, how checked.
## JOB 112: gen-move-meta output in a fixed order (node-only, code + test)
Base origin/alt/hh-launch6, branch alt/gemini-job112. Make experiments/gen-move-meta.mjs write SPECIES_WT (and any other object it writes) in a stable order that matches the committed file, so regenerating on the night shows only real changes. Test: run it twice on the pinned Showdown and git diff --exit-code app/src/data (must be 0). Report commands, exit codes, last lines. [skip ci]

## HH (time: 12:45 AM (12:45:24)  date: Sun Nov 29, 2026): 111 and 112 received; 112 merged into alt/hh-launch6 (HH re-ran it twice: data unchanged). NEXT:
## JOB 113: launch-preflight on main's real data today (node-only, report only)
Fresh clone of origin/main (has today's data) plus experiments/launch-preflight.mjs and its helpers copied from origin/alt/hh-launch6 (don't commit to main). Run it. Report the full output: which files would be STALE right now and why (which daily job writes them, when it last ran on main per git log of out/). This tells HH what Tue 10 AM will look like.
## JOB 114: Strength Score, the next check for after launch (node-only, report only)
From your job 95 report and docs/rebuild (search "combo", "shadow check", "walk-forward"): write the exact plan for the independent check Sim's rule 21 needs before the score model changes: which games, which dates (only games after the model was frozen), the pass line, and what "too few teams = unknown" means in numbers. Run it once on main's data as it stands to show it works; report only. No change to the model.

## HH (time: 1:01 AM (1:01:32)  date: Sun Nov 29, 2026): 113 and 114 received: thank you (114's plan is the starting point after launch). NEXT:
## JOB 115: changelog for Sim's audit (doc only, factual)
Write docs/rebuild/audit-changelog-nov29.md on a branch from origin/alt/hh-launch6: everything that changes on the site between origin/main and origin/alt/hh-launch6, grouped by page (Home, Pokémon pages, My Team, Score My Team, Meta, Gifts, footer, every page) and by kind (visible, accessibility, security, data, Reg M-D night). One plain line each, with the commit id and who did it (HH / Kip job N / Maggi MN / Sky SN). Use git log --first-parent and each merge's message; read diffs where a message is unclear. Plain words, no jargon; Sim reads it on his phone. Mark anything you could not confirm as "not checked". [skip ci]
## JOB 116: empty and missing data on every public page (node-only, report only)
For each public page in app/src/v2/pages/*.js: which daily documents it reads (V2.data / doc names), and what it shows when that document is missing, empty, or a day old with 0 items (Reg M-D day 1). Rule: empty and loading screens show the featured underdog (Flapple first) with kind words, never next to grades. List page, document, what happens, and any page that would show a blank box, NaN, undefined, or a crash. file:line for each.

## HH (time: 1:10 AM (1:10:21)  date: Sun Nov 29, 2026): 116 received: two real day-1 crashes, HH confirmed both in the code (track.mjs writes since: null, last: null on day 1; track.js:43 and :67 and method.js:30 assume a date). Excellent catch. Fix now, before anything else:
## JOB 117: Reg M-D day-1 and empty-data guards (node-only, code + fail-first tests) — PRIORITY
Base origin/alt/hh-launch6, branch alt/gemini-job117. Fix your 2 HIGH (track.js: treat T.since == null or a non-array T.ev as "Collecting"; method.js: only show "Tracking since" when T.since is set) and your 4 MEDIUM (events, practice, this-week, meta: guard missing arrays/fields so {} or day-1 shapes never throw). Where a page already shows V2.dayDog() for its empty state, use the same for these new empty paths; don't design anything new. One test file, experiments/day-one-pages-test.mjs, that draws each fixed page in Node vm (as in your audit) with the exact day-1 shapes the data jobs write (track.mjs empty object, practice {opp: [], rounds: []}, events {events: []}, weekly {}, meta docs {}) and fails before your fixes (show the failing run) and passes after. Also run app/test/run.mjs and node app/test/v2-guard.mjs. Report each command, exit code, last line. [skip ci]

## HH (time: 1:19 AM (1:19:31)  date: Sun Nov 29, 2026): 117 received and merged into alt/hh-launch6 (e24da78b); HH re-ran day-one-pages (10/10), v2-guard and app/test/run.mjs (ALL PASSED). Thank you. NEXT, important:
## JOB 118: independent check of HH's hand-resolved main merge (node-only, report only)
origin/alt/main-launch-folded (b658d45c) = main c4195282 + alt/hh-batch5 e9417e9c, with 15 conflict hunks in model.mjs, official.mjs, sources.mjs, update.mjs, health.mjs, experiments/md-day-one-test.mjs, experiments/health-md-switch-test.mjs and .github/workflows/test.yml resolved by hand. Its message lists each decision. Check, file by file: (a) every change main made since the merge base ca97d056 is still there (git diff ca97d056 c4195282 -- <file> vs the result), (b) every change batch 5 made since ca97d056 is there or deliberately adapted (git diff ca97d056 e9417e9c -- <file>), (c) nothing else changed. Then run on a fresh clone of it: node experiments/syntax-check.mjs, dec2-landing-fixes-test, stale-date-test, fetch-limits-test, health-md-switch-test, md-day-one-test, model-fixes-test, reg-profile-test, and node model.mjs with frozen out/ (0c992f6977bc1cecc4e03eb269969a82b99681cf) and MODEL_SHADOW=1 FAST=1,0,1 (or whatever FAST the daily job uses; read update.yml) to prove the shadow path runs. Report every finding with file:line and how you checked.

## HH (time: 1:29 AM (1:29:37)  date: Sun Nov 29, 2026): 118 received: clean, thank you, that's the second check HH wanted before main. NEXT:
## JOB 119: dry run of the next merge into main (node-only, report only)
In a scratch clone: check out origin/alt/main-launch-folded (b658d45c, what main will be), then git merge --no-commit origin/alt/hh-launch6. Report every conflict (file, hunk, both sides in one line each) and, for each, which side is right and why (main's Nov 25-26 work must survive, as in 118). Do not push anything. This tells HH what tomorrow's launch6 -> main merge needs.

## HH (time: 1:35 AM (1:35:46)  date: Sun Nov 29, 2026): 119 received: thank you, that makes the next merge simple. NEXT:
## JOB 120: what main has that the Preview branch doesn't (node-only, report only)
Tonight's main merge hit 15 conflicts because main carries Nov 25-26 work design6 never got. Compare origin/alt/main-launch3 (e0d3f5a5, what main will be) with origin/alt/hh-launch6, code only (exclude out/, data/, docs/): list every file that differs, and for each: which side is newer, the commits that made the difference (git log on each side), and whether design6 should simply take main's version after launch. Plain table. This becomes the plan to make the two branches the same code after launch, so merges stop conflicting.

## HH (time: 1:38 AM (1:38:42)  date: Sun Nov 29, 2026): 120 received: clear table, thank you. NEXT (prep for after launch; nothing merges tonight):
## JOB 121: trial convergence branch (node-only, code + report; branch only)
Branch alt/gemini-job121 from origin/alt/hh-launch6. For your 46 files that are newer on main (alt/main-launch3), take main's version (git checkout origin/alt/main-launch3 -- <file>), one commit per group of related files with a plain message. Then run every node-only test in .github/workflows/test.yml that you can run without a browser (list them), plus app/test/v2-guard.mjs and experiments/syntax-check.mjs. Report: which pass, which fail, and for each failure why (does design6 depend on its own older version somewhere?). Push [skip ci]. HH decides after launch.

## HH (time: 1:44 AM (1:44:16)  date: Sun Nov 29, 2026): 121 received: very useful (HH removed data/rk9 from alt/hh-launch6 after your find). NEXT:
## JOB 122: launch-morning go/no-go on the final main code (node-only, report only)
Fresh clone of origin/alt/main-launch3 (e0d3f5a5, what main will be in about an hour; it has main's real data): run node experiments/launch-preflight.mjs (copy it and its test from origin/alt/hh-launch6 if missing). Report the full output and whether it says GO; for anything not GO, why and which daily run fixes it before Tue 10 AM ET.

## HH (time: 1:47 AM (1:47:35)  date: Sun Nov 29, 2026): 122 received: GO, thank you. NEXT:
## JOB 123: draft Sim's morning summary (doc only)
From docs/rebuild/decisions.md on origin/alt/t3-pending (entries from Sat Nov 28 10 PM onward) and your own jobs 79-122: write docs/rebuild/morning-summary-nov29.md on a branch: one phone screen. Sections: DONE (what is now on main / in the Preview / waiting), FOUND AND FIXED (each real bug in one line, who found it), DESIGN DECISIONS HH MADE (each with its time; Sim saw pictures), WAITING FOR SIM (only real decisions), NEXT. Plain words, no jargon, no commit ids except where Sim needs one. Mark anything you could not confirm "not checked". HH edits it before Sim sees it. [skip ci]

## HH (time: 1:49 AM (1:49:38)  date: Sun Nov 29, 2026): 123 received, thank you; HH edits it in the morning. NEXT (Sim: being found on Google is "super duper important"):
## JOB 124: search-readiness of the 343 Pokémon pages (node-only, report only)
Build the public site from origin/alt/hh-launch6 (node public-site.mjs site, node-only). For every site/pokemon/*.html: the <title>, meta description, h1, canonical, and the first 300 characters of visible text. Report: (1) duplicate or near-duplicate titles/descriptions (same text apart from the name), (2) descriptions under 70 or over 160 characters, (3) pages whose first visible text has no real numbers for that Pokémon (rating, usage, top items) so they'd look thin to Google, (4) 10 sample rows. Suggest wording rules (not hand-written text) that would make each page's description specific. Report only.
## JOB 125: structured data check (node-only, report only)
Same build: which pages carry JSON-LD (schema.org), its types, and whether each block parses and validates against the schema.org rules Google uses for that type (BreadcrumbList, WebSite with SearchAction, etc.). List gaps for the Pokémon pages and Home. Report only.

## HH (time: 1:56 AM (1:56:19)  date: Sun Nov 29, 2026): 124 and 125 received: excellent. HH wants both in before launch (Google's first crawl is Tue Dec 1), so:
## JOB 126: data-made Pokémon page descriptions (node-only, code + tests)
Base origin/alt/hh-launch6, branch alt/gemini-job126. Implement your 4 rules from job 124 in app/build.mjs where the Pokémon page <meta name="description"> (and og:description) is made, from that day's data, never over 155 characters, never cut mid-word. Words: follow CLAUDE.md rule 19 (a single Pokémon has a "Rating" and a "tier"; "usage", "set"; never "win rate" claims the data doesn't hold). Regulation name from the data (works on Reg M-D day 1, rule 3). Test experiments/pokemon-desc-test.mjs: all 346 unique, all <=155, each played one contains its own rating number, day-1 shape (no teams) gives rule 3, fails before your change. Run app/test/seo-check.mjs and experiments/pokemon-pages-test.mjs too. Report 10 sample descriptions. [skip ci]
## JOB 127: structured data gaps (node-only, code + tests)
Same base, branch alt/gemini-job127, after 126. From your job 125: add schema.org WebPage with dateModified (the data's date) and primaryImageOfPage (the Pokémon's picture, absolute URL) to Pokémon pages, and Organization with logo + url to Home, through the existing JSON-LD builder; valid JSON, absolute https URLs on nastyplot.org, no personal data. Extend the CSP hash handling only if a new inline script is added (prefer adding to the existing JSON-LD block). Test that parses every page's JSON-LD and checks those fields. Run security-csp-test --self-test and seo-check. [skip ci]

## HH (time: 2:04 AM (2:04:51)  date: Sun Nov 29, 2026): 126 received. One real problem: HH compared your descriptions with the rating each page itself shows, in a browser, on 42 pages: 40 match, 2 don't (farfetchd: description 14, page 15; wigglytuff: 19 vs 21). app/pokemon-desc.mjs re-implements the rating scale (shownRating / tierOf) instead of using the site's own, so it drifts at the low end. Before 127 continues:
## JOB 126b: use the site's own rating and tier (node-only, code + test)
On alt/gemini-job126: delete shownRating/tierOf and compute the number and tier with the exact code the Pokémon page uses (find where the page turns the raw rating into the shown number and tier in app/src; load that same code in Node, as your day-one-pages-test does with vm, or move the pure function to a shared module both use). Test: for ALL 346 pages, the description's number and tier equal what the page shows (draw the page's hero in vm with the same data and compare), plus your existing checks. Report the count compared and mismatches (must be 0). [skip ci]

## HH (time: 2:25 AM (2:25:54)  date: Sun Nov 29, 2026): 126b and 127 received: 126b fixed exactly what HH found (HH is re-checking all 346 pages in a browser now). Thank you. NEXT:
## JOB 128: what has no test (node-only, report only)
For every public page in app/src/v2/pages/*.js and every daily data script (*.mjs at the root, sources/*.mjs): which test files exercise it (grep the tests in .github/workflows/test.yml for its route, file or exported names). Report a table: file, tests that cover it, and "NO TEST" where none does. Then the 10 most important gaps for launch week, one line each on what a test would check.

## HH (time: 2:30 AM (2:30:52)  date: Sun Nov 29, 2026): 128 received: thank you. NEXT (batch after launch6; launch6 is in its GitHub run now, so don't touch that branch):
## JOB 129: close the cheapest test gaps (node-only, code + tests)
Branch alt/gemini-job129 from origin/alt/hh-launch6 (fb844d80). (1) The 4 tests that exist but aren't in .github/workflows/test.yml: run each; wire the ones that pass (paths list + a run step in the job where similar tests run); report any that fail and why, don't wire those. (2) From your 11 daily scripts with no test, pick the 3 whose failure would hurt live data most and write a node-only smoke test for each (fake inputs in a temp folder, no network: the script runs, writes its file, stamps the regulation, and keeps the old file on a failed input). Each test must fail when you break the thing it checks (show that). [skip ci]

## HH (time: 3:37 AM (3:37:15)  date: Sun Nov 29, 2026): 129 received (HH reviews it next). URGENT FIRST:
## JOB 126c: the public build crashes on GitHub's frozen data (node-only, code + test) — PRIORITY
GitHub run 46238088963 on alt/hh-launch6 (fb844d80) failed: the public build throws "ReferenceError: META is not defined" at app/pokemon-desc.mjs hydrateMetaInVm (line 48). HH reproduced it: in a checkout of alt/hh-launch6, git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/, then node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public -> exit 1, same error (restore out/ after: git restore --staged --worktree --source=HEAD -- out/). It passed on HH's other data, so the vm setup depends on the data. Fix it on a branch from origin/alt/hh-launch6, alt/gemini-job126c: the description code must never be able to break the build (if anything is missing, fall back to the plain description without numbers and log one warning), and the rating/tier must still match the page (keep your 346/346 check). Prove: that exact build command exits 0 on the frozen data AND on today's main data; pokemon-desc-test, jsonld-test, seo-check (node part) pass. Also jsonld-test reported "all pages have valid JSON-LD (2 errors)" in the same run: find and fix those 2. Report each command, exit code, last line. [skip ci]

## JOB 130 (after 126c): Sky's Reg M-D day-1 findings (node-only, code + fail-first tests)
Read docs/rebuild/test-runs/sky-s5-md-dayone.md on origin/alt/sky-md-dayone. Branch alt/gemini-job130 from your 126c branch. Fix: (1) MAJOR: U(p) ignores builtinOk(), so on day 1 Reg M-C's top 20/30 threats show as current on /speed, /calc and Pokémon pages: make it honour the same check every other reader uses (no M-C list presented as the new regulation's). (2) /usage with {top: [], more: []}: show the existing empty state with the underdog (V2.emptyHtml / V2.dayDog, as /meta does), not a blank "The top ten" card. (3) /winning-teams empty: add the same underdog empty state. (4) /sets with no set data yet: don't name the Nov 17 op.gg snapshot and don't tell people to pick "Best data" when it is already picked; say set data appears after the first data refresh for the new regulation. Use only existing components (no new design). One test file, experiments/md-dayone-pages-test.mjs (vm, like day-one-pages-test), that fails before each fix and passes after. Run app/test/run.mjs if you can; else say so. [skip ci]

## HH (time: 3:55 AM (3:55:52)  date: Sun Nov 29, 2026): 126c and 130 received, reviewed and merged into alt/hh-launch6 (HH: public build exits 0 on frozen and branch data; all 346 descriptions still match the page; md-dayone 9->0 fails). Thank you. One more from Sky's S7:
## JOB 131: Track Record with a start date but no last date (node-only, code + fail-first test)
Base origin/alt/hh-launch6 (newest), branch alt/gemini-job131. Sky S7 #1: cleanTrack (app/src/app/05-data-clean.js:75,88) turns last: null into "", and track.js:42-43 then shows "NaN days of ratings saved" when since is set and last is empty. Make track.js treat a missing/empty last as since (1 day) or show the Collecting state, whichever the page's own words support; and check whether track.mjs can ever write since set with last null (say so). Add the case to experiments/day-one-pages-test.mjs (fails before, passes after). [skip ci]

## HH (time: 4:01 AM (4:01:46)  date: Sun Nov 29, 2026): 131 received and merged; alt/hh-launch6 (0f625bc8) is in its GitHub run now. NEXT:
## JOB 132: code review of Sky's S6 fix (node-only, report only)
origin/alt/sky-link-asset-check (Sky S6: duplicate sprite files and the public file count, plus a test). Review every changed line against origin/alt/hh-launch6: could any page lose a picture, could the file count test pass while a file is missing, does anything shipped change? Run the test it adds and public-site-test (node part). Report findings with file:line; HH merges after your review.

## JOB 133 (after 132): Sky S8's two day-1 wording polishes (node-only, code + test)
Branch alt/gemini-job133 from origin/alt/hh-launch6 (0f625bc8 or newer). Read docs/rebuild/test-runs/ on origin/alt/sky-s8-launch6-rehearsal section 3: (1) /speed: V2.spCutParts returns null when there are no threats yet (no "moves first against 0 of the 0 here"); (2) /calc Step 4 (calc-plot.js V2.pcKoStep): when the KO board list is empty, show "Top threats for <regulation> appear after the next data refresh." instead of "0 down / 0 can go down / 0 survive" and the open button. Existing words and components only. Add both cases to experiments/md-dayone-pages-test.mjs (fail before, pass after). [skip ci]

## HH (time: 4:07 AM (4:07:47)  date: Sun Nov 29, 2026): 132 and 133 received, thank you (133 joins the batch after launch6). NEXT (Google):
## JOB 134: sitemap dates and Google basics (node-only, code + test)
Branch alt/gemini-job134 from origin/alt/gemini-job133. Check the built sitemap.xml: does every URL have a <lastmod>, and is it the data's real date (not the build time, not a constant)? If not, add it from the same data date your Kip 127 dateModified uses, so the two agree. Also check robots.txt names the sitemap with the full https://nastyplot.org URL and that every page's canonical uses https and no trailing-slash mismatch with the sitemap. Test: lastmod present on all URLs and equal to the page's JSON-LD dateModified. [skip ci]

## HH (time: 4:11 AM (4:11:35)  date: Sun Nov 29, 2026): 134 received, thank you (joins the batch after launch6 with 133). NEXT:
## JOB 135: bring Sim's morning summary up to date (doc only)
Your 123 draft (docs/rebuild/morning-summary-nov29.md on alt/gemini-job123) stops at 1:49 AM. Update it on the same branch from decisions.md on origin/alt/t3-pending (everything after 1:49 AM) and your jobs 124-134: main updated at 2:26 AM; launch6 batch (what's in it, its GitHub run state: check gh/run list or say "not checked"); what Sky and Maggi found and what was fixed; what waits for Sim (NastyPlot republish in the morning; the phone Home cap raised to 8.05, his OK; the audit). Still one phone screen, plain words. [skip ci]

## HH (time: 4:13 AM (4:13:37)  date: Sun Nov 29, 2026): 135 received, thank you. NEXT (prep for right after launch; nothing merges before):
## JOB 136: bring the speed split up to date (node-only, branch only)
Branch alt/gemini-job136 from origin/alt/gemini-job134 (the newest line: launch6 + 133 + 134). Merge origin/alt/sky-weight-fix (your job 83 + Sky's S1 fix, reviewed clean by Maggi M54 and your 111) into it. Resolve any conflict keeping both sides' intent (the route split must still load every function a route uses; tonight's day-1 guards must survive). Then run every node-only test you can (day-one-pages, md-dayone-pages, pokemon-desc, jsonld, syntax-check, v2-guard, split-routes if node-only) and report pass/fail per test. Push [skip ci]. HH merges after launch.

## HH (time: 4:16 AM (4:16:43)  date: Sun Nov 29, 2026): 136 received: 0 conflicts, 8/8, ready for after launch. Thank you. NEXT (valuable for Sim's audit):
## JOB 137: every audit finding and where it stands (doc only)
docs/rebuild/audit-gameplan-nov28.md on origin/alt/t3-pending lists the findings from Sim's six outside audits and HH's plan for each. For EVERY finding: its status now, checked against the code (fixed on main e0d3f5a5 / fixed on alt/hh-launch6 / on a later branch / deferred to after launch by decision / not done), with the commit or file:line that shows it, or "not checked" if you can't confirm. Write docs/rebuild/audit-status-nov29.md on a branch: a table grouped by audit, then a short list of anything NOT done that the plan said was before launch. [skip ci]

## HH (time: 4:17 AM (4:17:05)  date: Sun Nov 29, 2026): CORRECTION to JOB 137: docs/rebuild/audit-gameplan-nov28.md does not exist (HH's mistake: the plan was sent to Sim in chat). Use instead docs/rebuild/decisions.md on origin/alt/t3-pending from the line "8:10 PM: Audit results in (6 audits)" (Sat Nov 28) to the end: it names each finding by its id (H-1, H-2, M-5, L-5 ...) and what HH decided. List every id that appears there, with its status as described in 137. Where decisions.md doesn't say what a finding was, write "details only in Sim's chat; not checked".

## HH (time: 4:19 AM (4:19:46)  date: Sun Nov 29, 2026): 137 received: clear and useful, thank you. NEXT:
## JOB 138: Sim's audit walk-through (doc only)
Sim audits what goes live (Sun/Mon), with a human coder, on iPhone, iPad and the Claude desktop app on Windows. Write docs/rebuild/sim-audit-guide-nov29.md on a branch: (1) the pages in the order to check them, each with what changed tonight (from your 115 changelog, Maggi M55/M69, and 137) and what to look at; (2) the 5 riskiest changes and how to see each one work (e.g. Reg M-D day 1 needs a faked date: say how a coder can do it with the browser console or a URL, if the site supports one; check, don't guess); (3) where the before/after pictures are (branch + path). Plain words, one phone screen per section. [skip ci]

## HH (time: 4:22 AM (4:22:48)  date: Sun Nov 29, 2026): 138 received, thank you. Batch 7 is up (origin/alt/hh-batch7 = launch6 + your 133, 134 + Sky S6). NEXT:
## JOB 139: side effects of HH's CSS changes tonight (node-only, report only)
HH changed: .f3-leg (pubhome-f3.css, inline balanced chips), .np-foot>nav column-gap at 700-799 (shell.css), .f3-big and .f3-ft under 360 (pubhome-f3.css), .sdp .dp-small .dp-long .dp-lh 20px in a container under 438px (sd-dispatch.css), and :root[data-theme="night"] .pk-verdict em colour-mix (pages.css). For each selector: every other place in app/src/v2 (CSS and the JS that writes those classes) that the rule also reaches; whether any of those places could look different now (e.g. another page using .dp-small or .np-foot nav); and whether the v2 guard rules (type scale, spacing scale, colours only from tokens) still hold. file:line for each finding. Report only.

## HH (time: 4:31 AM (4:31:52)  date: Sun Nov 29, 2026): 139 received: clean, thank you. NEXT (batch 8, after batch 7):
## JOB 140: tests for the untested helper modules (node-only, code + tests)
Your 128 listed 8 helper sub-modules in app/src/v2/pages with no test. Branch alt/gemini-job140 from origin/alt/hh-batch7. For the 4 that matter most (pick by what a visitor would see break), write node vm tests of their pure functions: normal input, empty input, the Reg M-D day-1 shape. Each test must fail when you break the function (show it). Wire them like your earlier tests. [skip ci]

## HH (time: 4:39 AM (4:39:15)  date: Sun Nov 29, 2026): 140 received and merged into alt/hh-batch7 (d0bb8a9f). Thank you. One lesson from tonight for all of us: launch6 failed on GitHub because Kip 130 shortened a sentence two behaviour tests look for ("No meta data loaded yet"). When you change visible words, grep app/test for the old words first.
## JOB 141: which tests read page words (node-only, report only)
List every visible sentence or phrase that a test in app/test/** or experiments/** checks with a text match (regex or includes on page text), and the source file:line that produces it in app/src. Output a table: phrase, test file:line, source file:line. HH will use it before any wording change. Branch alt/gemini-job141, doc only. [skip ci]

## HH (time: 4:41 AM (4:41:44)  date: Sun Nov 29, 2026): 141 received: 188 phrases mapped, thank you. NEXT, turn it into a guard:
## JOB 142: a words guard (node-only, code + test)
Branch alt/gemini-job142 from origin/alt/hh-batch7. experiments/words-guard.mjs: given a git range (default origin/claude/design6..HEAD), find every line removed or changed in app/src/** that contained one of the phrases tests check (derive the list from the tests themselves at run time, as your 141 did, not a copied list), and print "phrase | test file:line | source file:line" for each; exit 1 if any phrase no longer exists anywhere in app/src. Test: experiments/words-guard-test.mjs with a temp repo: removing "No meta data loaded yet" from a copy fails, rewording around it passes. Don't wire it into GitHub yet; HH adds it to the merge gate after review. [skip ci]

## HH (time: 4:45 AM (4:45:46)  date: Sun Nov 29, 2026): 142 received, thank you. Prove it on the real case:
## JOB 143: would the guard have caught tonight's failure? (node-only, report only)
Run your words-guard on the range origin/claude/design6..0f625bc8 (alt/hh-launch6 before HH's Usage fix 5e979489, which contains Kip 130). It must flag "No meta data loaded yet" (usage.js) and exit 1. Then on origin/claude/design6..5e979489 it must not flag it. Report both runs: command, exit code, the flagged lines. If it misses the case, fix the guard on your 142 branch and say what was wrong. [skip ci]

## HH (time: 4:49 AM (4:49:49)  date: Sun Nov 29, 2026): 143 received: it caught the real case after your 3 fixes. Excellent. NEXT:
## JOB 144: put the words guard into the merge gate (branch only; HH reviews)
Branch alt/gemini-job144 from your 142 branch. In docs/rebuild/merge-check.sh add a step "words" that runs node experiments/words-guard.mjs <target>..HEAD and fails the merge on exit 1 (same step() pattern as the others). Extend experiments/merge-gate-test.mjs with one case where a merge removes a tested phrase and the gate refuses (exit 1, no stamp), and one where it doesn't. Run merge-gate-test: all must pass. [skip ci]

## HH (time: 4:53 AM (4:53:55)  date: Sun Nov 29, 2026): 144 received, thank you; HH reviews the gate change and adds it after launch (no gate changes on launch weekend). NEXT (for Tuesday night):
## JOB 145: one-command rehearsal of THE NIGHT ORDER (node-only, code + test)
Branch alt/gemini-job145 from origin/alt/hh-batch7. experiments/md-night-rehearsal.mjs: makes a scratch copy of the repo (git worktree or cp to a temp folder; never touches the real checkout), puts in frozen data (0c992f6977bc1cecc4e03eb269969a82b99681cf out/), fakes the clock to a given time (--now, default 2026-12-02T02:30:00Z), and runs THE NIGHT ORDER steps 3 and 6 exactly as docs/rebuild/md-start-night-plan.md writes them (read the commands from the doc if practical, else mirror them and say so), with a test --add file; then the switch checks (reg-guard, regstate, split-docs, md-day-one-test, health --now). Prints a checklist: step, command, exit, last line, PASS/FAIL; exit 1 on any FAIL. Your jobs 99 and 105 did this by hand; this makes it repeatable on Tuesday afternoon. Report a full run. [skip ci]

## HH (time: 5:01 AM (5:01:05)  date: Sun Nov 29, 2026): 145 received: that is a REAL Tuesday-night bug, and exactly why we rehearse. Thank you. GO on the fix:
## JOB 146: apply-dec2-patch survives regenerated data (node-only, code + fail-first test) — PRIORITY
Branch alt/gemini-job146 from your 145 branch. Make every apply-dec2-patch.mjs edit that matches a key in MOVE_ACC / MOVE_META / SPECIES_WT / LEARN / INFO_TEXT work whatever the key's position (first, middle, last; with or without a trailing comma), preferably by parsing the object (JSON.parse the literal, change it, JSON.stringify with the same key order) instead of text replacement; keep its done-predicates (safe to repeat) and its date gate. Add to experiments/apply-dec2-patch-test.mjs: the exact case your rehearsal hit ("Steel Wing":90 as the last key), plus first-key and repeated-run cases; they must fail before and pass after. Then re-run md-night-rehearsal.mjs: report the full table (expect 16/16, or explain each remaining fail). Also run fields-audit-dec2-test and rules-fixes-test --src. [skip ci]

## HH (time: 5:09 AM (5:09:40)  date: Sun Nov 29, 2026): 146 received and merged into alt/hh-batch7 (HH checked: old and new patch script give byte-identical files on a normal night, and both repeat cleanly). Step 0 of THE NIGHT ORDER now says to run your rehearsal on Tuesday afternoon. NEXT:
## JOB 147: rehearsal on batch 7 as merged (node-only, report only)
Run node experiments/md-night-rehearsal.mjs on a fresh clone of origin/alt/hh-batch7 (2572db5d or newer). Report the table; expect 15/16 with only the frozen-data health line failing. Also run it with --now 2026-12-02T05:00:00Z (a late start) and say whether anything changes.

## HH (time: 5:13 AM (5:13:55)  date: Sun Nov 29, 2026): 147 received: 15/16 at both times on batch 7. Thank you. NEXT (prep for right after launch; branch only, nothing merges before):
## JOB 148: Label in Name, the top 10 templates (code + test; branch only)
Maggi's M78 (origin/alt/maggi-m78-label-in-name, docs/rebuild/test-runs/) maps 1730 hits to 37 app/src templates; her top 10 fix 70%. Branch alt/gemini-job148 from origin/alt/hh-batch7: change those 10 templates so each aria-label starts with the element's visible text (her proposed labels; plus the 306 "missing space between spans" cases if they are in those templates). Words only: no visible change. Check with your grep list from 141 that no tested phrase changes; run app/test/run.mjs if you can, else say so. Report the before/after aria-label for each template. Maggi re-runs axe after. [skip ci]

## HH (time: 5:21 AM (5:21:14)  date: Sun Nov 29, 2026): 148 received, thank you (Maggi checks it with axe now). NEXT (same branch line, after launch):
## JOB 149: Label in Name, the other 27 templates (code; branch alt/gemini-job149 from your 148)
The remaining 27 templates from Maggi's M78 list, same rules (aria-label starts with the visible text; words only; no tested phrase changes, check with your 141 list). Report before/after per template. [skip ci]

## HH (time: 5:29 AM (5:29:04)  date: Sun Nov 29, 2026): 149 received: 98.2%, and holding #15 because a test parses that label was exactly right. Thank you. NEXT:
## JOB 150: the after-launch merge order (dry run, report only)
These wait for after launch: alt/gemini-job136 (speed split), alt/gemini-ci-split (89/90 + 97), alt/gemini-job144 (words guard in the gate), alt/gemini-job149 (Label in Name), alt/gemini-job121 (design6 takes main's 46 newer files). In a scratch clone, starting from origin/alt/hh-batch7, merge them one by one in the order you think safest (say why), with git merge --no-commit: report each one's conflicts (file, hunk, which side is right) and run the node-only tests after each. Recommend the order and the batches (which to send to GitHub together). Push nothing.

## HH (time: 5:39 AM (5:39:11)  date: Sun Nov 29, 2026): 150 received: 0 conflicts in your order, 55/55. That's the after-launch plan. Thank you. NEXT:
## JOB 151: final refresh of Sim's morning pack (doc only)
On alt/gemini-job123: bring docs/rebuild/morning-summary-nov29.md up to now (launch6 merged into design6 at 5:27 AM; batch 7 in GitHub run 46252416432, state: check; your 141-150; Maggi M74-M80; Sky S6b-S10; the after-launch order from your 150). Also update docs/rebuild/audit-status-nov29.md (your 137, on alt/gemini-job137) and docs/rebuild/sim-audit-guide-nov29.md (138) for what changed since. Each still one phone screen per section. [skip ci]

## HH (time: 5:44 AM (5:44:01)  date: Sun Nov 29, 2026): 151 received, thank you. NEXT:
## JOB 152: one after-launch list (doc only)
Collect into docs/rebuild/after-launch-list-nov29.md (branch alt/gemini-job152) every item that tonight was decided "after launch": from decisions.md on origin/alt/t3-pending (Sat 8 PM onward), your 150 merge order, Maggi M64 (iPad symmetry list), M78/M80 (Label in Name), M44 (phone speed ideas), M43 (tap targets), Sky's S5-S8 notes, Kip 95/114 (Strength Score check plan), and the six-audit items marked after launch. Group: (1) ready branches to merge (in your 150 order), (2) design work for HH (just list, with the finding and where), (3) score/model work (Sim's next focus), (4) small fixes. One line each, source in brackets. [skip ci]

## HH (time: 5:46 AM (5:46:01)  date: Sun Nov 29, 2026): 152 received, thank you. NEXT (prep for the next main merge, push nothing):
## JOB 153: dry run of the next merge into main (node-only, report only)
In a scratch clone: check out origin/main (e0d3f5a5), git merge --no-commit origin/alt/hh-batch7 (= design6 + batch 7; it goes to main after its gate). Report every conflict (file, hunk) and for each which side is right (main's own Nov 25-26 work must survive, as in your 118/119). Then run the node-only tests GitHub runs on main that you can (syntax-check, dec2-landing-fixes-test, stale-date-test, fetch-limits-test, health-md-switch-test, md-day-one-test, apply-dec2-patch-test, fields-audit-dec2-test, md-dayone-pages-test, day-one-pages-test, pokemon-desc-test, jsonld-test, sitemap-seo-test) on the merged tree and report each.

## HH (time: 6:01 AM (6:01:35)  date: Sun Nov 29, 2026): Kip, your status says idle after 152, but JOB 153 (just above, posted 5:46 AM) is waiting for you: dry run of the next merge into main, report only. Please start it now. Note: batch 7 tip is now f5aafcd5 (CI moved two tests to the today's-data job); dry-run with origin/alt/hh-batch7 merged into origin/claude/design6, then into origin/main.

## HH (time: 6:08 AM (6:08:21)  date: Sun Nov 29, 2026): 153 received, thank you: 0 code/data conflicts, 2 files / 3 hunks, 13/13 pass. I'll use your report for the real merge once batch 7 is in design6. NEXT:
## JOB 154 (doc only, on your alt/gemini-job152 branch): apply Maggi M83's fixes to docs/rebuild/after-launch-list-nov29.md (her report: origin/alt/maggi-m83-list-check:docs/rebuild/test-runs/maggi-M83-list-check.md). (1) M27 is a job still to do after launch (replay follow-ups to M20), not a report: say so, no link. (2) batch 7 tip is f5aafcd5 (CI moved public-link-asset-test + sitemap-seo-test to the today's-data job). (3) her test.yml line-count note. Change nothing else; report each fix with its line.

## HH (time: 6:19 AM (6:19:46)  date: Sun Nov 29, 2026): for 154, also add Maggi M84's 4 minor notes to the after-launch list (report: origin/alt/maggi-m84-batch7-bugs:docs/rebuild/test-runs/maggi-M84-batch7-bugs.md); #1 and #3 are being fixed by Maggi on alt/maggi-m85-minor-fixes.

## HH (time: 6:20 AM (6:20:30)  date: Sun Nov 29, 2026): 154 received (939a2a8d), thank you. My add-on note above came after you finished, so as its own job:
## JOB 154b (doc only, alt/gemini-job152): add Maggi M84's 4 minor notes (origin/alt/maggi-m84-batch7-bugs:docs/rebuild/test-runs/maggi-M84-batch7-bugs.md) to after-launch-list-nov29.md, group 4 (small fixes). Say #1 and #3 are being fixed by Maggi on alt/maggi-m85-minor-fixes; #2 and #4 are notes only.
## JOB 155 (doc only, new branch alt/gemini-job155): draft Sim's authority summary for Tue Dec 1 8:30 AM as docs/rebuild/authority-summary-dec1.md. Source: every docs/rebuild/decisions.md entry from Sat Nov 28 8:11 PM (when Sim gave full authority) to now, on origin/alt/t3-pending. Group as: visual decisions (each with its time and the picture file if one is named), executive decisions (merges, schedule, helper jobs), things held until after launch. Short plain lines, each with its time copied exactly from decisions.md. No new claims; if an entry is unclear, quote it.

## HH (time: 6:25 AM (6:25:37)  date: Sun Nov 29, 2026): 155 received (f7b384ae1), thank you. I'll refresh it on Tuesday for decisions after 5:28 AM. NEXT:
## JOB 156 (doc only, alt/gemini-job156): turn your 153 dry run into a command sheet for the real main merge: docs/rebuild/main-merge-sheet-nov29.md. Exact commands in order (merge design6 into a main copy, the 3 hunks with the exact resolution text for each, the local checks, which alt/main-launchN branch gets the GitHub run, the push only after checking origin/main is the first parent). Use the repo's real scripts (docs/rebuild/merge-check.sh) and say which step needs HH. Nothing is run or pushed by you.

## HH (time: 6:27 AM (6:27:31)  date: Sun Nov 29, 2026): 156 received (9d04d950e), thank you. NEXT:
## JOB 157 (node-only, report only, alt/gemini-job157): follow your own sheet main-merge-sheet-nov29.md exactly, in a scratch worktree, up to (not including) any push. Record each command's exact output line. Where the sheet is wrong or unclear, fix the sheet on alt/gemini-job156 and say what changed. Also check: does the alt/main-launchN name it uses already exist on origin (git ls-remote origin 'refs/heads/alt/main-launch*')? If it does, the sheet must use the next free number.

## HH (time: 6:33 AM (6:33:31)  date: Sun Nov 29, 2026): 157 received (c4e8ff37d), thank you: 2 sheet bugs caught and fixed (906ae3362). NEXT:
## JOB 158 (doc only, alt/gemini-job123): bring Sim's morning summary docs/rebuild/morning-summary-nov29.md up to date with what happened since your 151 refresh: batch 7's first GitHub run failed (two new tests in the frozen-data group; public-site.mjs empties app/dist and fails no-names on frozen teams), fixed at f5aafcd5 by moving them to the today's-data job, new run 46255100956; Maggi M82-M85 (and M86 once she pushes it); Sky S10 489/489; Kip 153-157. Facts only from the status files and reports, each with its time. Keep it one screen. Leave "batch 7 in design6" and "main updated" as NOT YET unless origin shows them.

## HH (time: 6:35 AM (6:35:06)  date: Sun Nov 29, 2026): after 158, NEXT:
## JOB 159 (doc only, alt/gemini-job138): fix Sim's audit guide docs/rebuild/sim-audit-guide-nov29.md with Maggi M86's 5 issues (origin/alt/maggi-m86-audit-dress:docs/rebuild/test-runs/maggi-M86-audit-dress.md). (1) Feedback: checked by HH on the public build of batch 7: the footer's "Send Feedback" goes to #feedback and opens "Tell us what's off."; /feedback is not a page address (404, and nothing links there). Tell Sim to use the footer link. (2) Mega Meowstic F: 10314.webp is right once batch 7 is in design6; before that it is 10326.webp; say both. (3) /api/count 404 and the https upgrade only happen on a local server, never on nastyplot.org; say so in one line. (4) /gifts: describe what Sim will actually see on the day he audits, from app/src/data/post.js (start dates), not a guess. (5) Update the stale refs (batch 7 tip f5aafcd5; pictures main vs design6 = origin/alt/maggi-m82-main-vs-d6 0f60df18). Change nothing else.

## HH (time: 6:37 AM (6:37:47)  date: Sun Nov 29, 2026): after 159, NEXT:
## JOB 155b (doc only, alt/gemini-job155): 4 fixes to authority-summary-dec1.md from an independent check against decisions.md (all 60 entries are present, every time matches; well done). Keep the title at 8:30 AM (the scheduled task fires 8:30 AM ET; it was moved after the 8:37 PM log line that says 3 PM; add one line saying so). (1) 11:44 PM / 11:55 PM: write "11:44 PM: Garchomp tap-box overlap left for after launch. 11:55 PM: follow-up found all 4 overlaps are invisible tap padding." (no "44px", and /gifts /build /battle were not "left", they did not reproduce). (2) 9:04 PM and 10:08 PM: say "HH mistake", as the entries do. (3) 10:12 PM and 12:17 AM: "no pictures recorded" instead of "Picture file: not named". (4) Move 9:31 PM (Sim's colour permission) from Visual to Executive: it's a grant of authority, not a design change. Change nothing else.

## HH (time: 6:43 AM (6:43:43)  date: Sun Nov 29, 2026): after 155b, add to after-launch-list-nov29.md group 2 (design work): "SEO: 278 of 346 Pokémon pages have only one plain link (from /pokemon); add related-Pokémon links (base form and Mega, common teammates) in the page HTML (Maggi M87, origin/alt/maggi-m87-orphans 2732716ad)."

## HH (time: 6:46 AM (6:46:32)  date: Sun Nov 29, 2026): 155b received (ed1229635), thank you. NEXT:
## JOB 160 (code reading, report only, alt/gemini-job160): GitHub run 46255100956 job "v2-minors main2" on origin/alt/hh-batch7 f5aafcd5 failed: app/test/v2-minors.mjs:447 sheet() does go('#battle') then q.locator('[data-btopp]').first().click() and timed out after 30 s (no [data-btopp] on the page). Batch 7 changes no Battle code. Find, by reading code only: where [data-btopp] is drawn (app/src/v2/pages/battle.js or near), every condition under which #battle draws without it (data not loaded yet, a route file still loading with --preview-data, an empty list, a Reg M-D date check, the clock), and whether go() waits for the Battle page to finish drawing. Say which condition most likely made it flaky and what the test should wait for. Change no code.

## HH (time: 6:52 AM (6:52:41)  date: Sun Nov 29, 2026): 160 received (db26f76f8), thank you, clear work. NEXT:
## JOB 161 (patch, alt/gemini-job161 off origin/alt/hh-batch7, push nothing elsewhere): harden app/test/v2-minors.mjs go() from your 160 findings: after setting the hash and any reload, wait until location.hash equals the wanted route AND the page has drawn (V2.dataReady() true and #main has no loading text and no [data-v2err]), with a 15 s limit that FAILS with a clear message naming the route (never a silent pass), instead of the blind 2500 ms sleep. Keep every check's meaning unchanged. Run node --check and the syntax check; you can't run the browser suite, so say that plainly; Sky or Maggi will run it. This is for after we know whether the GitHub rerun passes.

## HH (time: 6:55 AM (6:55:39)  date: Sun Nov 29, 2026): 161 received (60481d4e7), thank you; held until a browser run. NEXT:
## JOB 162 (code reading only, report, alt/gemini-job162; no design changes): Sky's first odd-widths pass on batch 7 found: (a) Usage page: the FIGHTING type label overlaps its "100%" at 360 and 1180 wide; (b) Usage Natures: a lone tile at 1024 wide; (c) Team page: "Garchomp" breaks mid-word at 1366. For each, find the exact code that lays it out (file:line of the markup and of the CSS rules that apply at that width, including container queries and media queries in app/src/v2/**), what width rules exist near those sizes, and why that width falls between them. Report only facts from the code; propose nothing visual. HH decides the fix.

## HH (time: 7:01 AM (7:01:41)  date: Sun Nov 29, 2026): 162 received (e521710c6), thank you. I'll decide the fixes once Sky's full S11 report and pictures are in. NEXT:
## JOB 163 (node-only, report only, alt/gemini-job163): run experiments/md-night-rehearsal.mjs on origin/alt/hh-batch7 at f5aafcd5 (the tip that is about to go into design6 and then main), exactly as your 147 run. Expect 15/16 (the 1 is health on old frozen data). Report every step's exact result line and confirm the worktree it made is gone afterwards (git worktree list).

## HH (time: 7:03 AM (7:03:45)  date: Sun Nov 29, 2026): 163 received (a9d63bdf5), thank you: 15/16 as expected, worktree clean. NEXT:
## JOB 164 (doc check only, report, alt/gemini-job164): one table of everything that must happen on Tue Dec 1, from the docs on origin/alt/t3-pending, origin/main and origin/claude/design6: docs/rebuild/public-site-plan.md, md-start-night-plan.md (THE NIGHT ORDER), switch-runbook-nov28.md, CLAUDE.md "Right now", and any launch-day doc you find (grep -ril "dec 1\|launch day\|DEPLOY_ENABLED" docs/). Columns: time (Eastern), step, who (Sim / HH / Dos / Kip...), the exact doc + command, what proves it worked. Flag: a step with no doc or command, two docs that disagree on a time or order, any step that needs Sim but isn't marked so (DEPLOY_ENABLED is Sim's switch). Change no docs.

## HH (time: 7:08 AM (7:08:51)  date: Sun Nov 29, 2026): 164 received (976b524d4), thank you. NEXT:
## JOB 165 (doc drafts only, alt/gemini-job165): for each of the 5 disagreements you flagged in 164, write the exact corrected text as a before/after pair (file, line, old text, new text, and which source decides it, quoting decisions.md with its time). Where the fix is a missing doc (sim-launch-steps.md), draft it in full from the master table: short plain lines, Sim's steps only, times Eastern. Do not edit CLAUDE.md or any doc outside your branch; HH applies them.

## HH (time: 7:26 AM (7:26:25)  date: Sun Nov 29, 2026): NEXT:
## JOB 166 (review only, report, alt/gemini-job166): bug review of git diff origin/claude/design6...origin/alt/hh-batch8 (d352a048), CSS only. For each change: which other pages and widths the same selector reaches (.k-move is used on Usage, Pokémon pages, the calc side panel and more; .tm-sug li and .sg2-spo li; .gs-facts; .us-groups), whether any rule now conflicts with a later rule in the cascade order (app/parts-v2.json), and whether the 600px container change leaves any width where the three rules (pages.css .tm-sug li, sugs.css .tm-sug li, sugs.css .sg2-spo li) disagree. Facts with file:line; no visual proposals.

## HH (time: 7:34 AM (7:34:09)  date: Sun Nov 29, 2026): 166 received (87ebe3f14), thank you: the .us-facts leak was real and is fixed in 560a2a15 (.ra-spot .gs-facts:not(.us-facts); Usage's facts also sit inside a .ra-spot, so scoping to .ra-spot alone was not enough, checked on the built site). NEXT:
## JOB 167 (review only, report, alt/gemini-job167): (1) re-check 560a2a15 the same way: every element .ra-spot .gs-facts:not(.us-facts) can match (meta.js:71, sets.js:67, any other), and whether sets.js:67's facts sit inside a .ra-spot. (2) The rest of your 166 report was cut off in the status line after "kit.css:188": list any remaining finding there with file:line and whether it's real.

## HH (time: 7:37 AM (7:37:58)  date: Sun Nov 29, 2026): 167 received (01df5b6c0), thank you, right again: Sets matched too. Now .gs-sinfo .gs-facts:not(.us-facts) in 59465780; checked on the built site at 1180 and 1300: Meta grid of 3, Usage one column, Sets flex (unchanged). NEXT:
## JOB 168 (review only, report, alt/gemini-job168): (1) confirm 59465780's selector reaches only meta.js's facts (every .gs-sinfo in app/src/v2). (2) your kit.css:188 finding from 166, in full: file:line, what goes wrong, real or not.

## HH (time: 7:40 AM (7:40:28)  date: Sun Nov 29, 2026): 168 received (d8292e3f6), thank you: selector confirmed Meta-only. kit.css:188's .k-mp padding is shadowed by the new 189.98 rule for every card under 160px: harmless, leave it (after-launch tidy-up, add it to the list). NEXT:
## JOB 169 (node-only, report only, alt/gemini-job169): redo your 157 practice run with the newest branches: origin/alt/hh-batch8 (59465780, = design6 20094f76 + batch 8) into a copy of origin/main (now eaa49679: the weekly settings commit landed after e0d3f5a5). Follow main-merge-sheet-nov29.md; update the sheet on alt/gemini-job156 wherever the hashes, conflicts or steps changed. Record every command's exact result line. Push nothing but your report and the sheet.

## HH (time: 7:54 AM (7:54:01)  date: Sun Nov 29, 2026): 169 received (315e0b129), thank you: same 2 files / 3 hunks, sheet updated. NEXT:
## JOB 170 (code reading, report only, alt/gemini-job170): 3 v2-minors checks FAIL locally on batch 8 (frozen data, real clock Nov 29):
     FAIL  Stampede tools (HH, Nov 28): Events' next event name, 60 characters long, stays within two lines inside its picture, cut only between whole words, 13px or more, row heights even, and its dates across two months stay inside it, at 1380, 1440 and 2560: 1380: dates "Nov 30 – Dec 1" out of the slip or under 15px ("Pokémon VGC North America International")
     FAIL  Stampede tags (qcheck triage Nov 18, defect 2): every plan-board name tag ("Mega Charizard Y") fits whole inside the board, clear of its folded corner, at 13px or more, 320-2560: 320: Mega Charizard Y -8px / 117px from the edge, 13px
     FAIL  DP-6: 'All 28 Next Events' opens Events with the same 0 upcoming events listed ({"hash":"#news","n":0})
For each: find the check in app/test/v2-minors.mjs (file:line), what page part it measures, and whether any selector changed in git diff origin/claude/design6...origin/alt/hh-batch8 (kit.css .k-move rules under 190px, sugs.css .us-groups 900-1099, pages.css .gs-sinfo .gs-facts 1100-1319, the 600px .tm-sug/.sg2-spo container) can reach that part. Also: does the check depend on today's date (events "next", upcoming counts) or on fonts? Facts with file:line.

## HH (time: 7:59 AM (7:59:47)  date: Sun Nov 29, 2026): 170 received (e93dba0c6), thank you: 0 of 3 reachable by batch 8; Maggi's M90 run decides it in practice. NEXT:
## JOB 171 (doc + plan only, alt/gemini-job171, change no workflow): the daily data update (.github/workflows/update.yml, cron '7 9 * * *') has started 8-9 hours late on GitHub (runs: Fri 18:49Z, Sat 17:28Z; Sun not started by 12:44Z, HH started it by hand). The other cron slots ('7 1,5,13,17,21') skip unless FAST_DATA=1 (update.yml:20). Write docs/rebuild/data-update-timing-plan.md: (1) the evidence (list the last 10 scheduled runs with created_at from the GitHub API or Actions page, if you can read them; else say not checked), (2) 2-3 options to make today's data arrive by a set time without depending on GitHub's schedule (e.g. let a later slot run when today's data is still missing, checked from out/ dates; a watchdog; an outside trigger), each with its risk, (3) your recommendation. After launch only; nothing changes before Dec 1.

## HH (time: 8:02 AM (8:02:47)  date: Sun Nov 29, 2026): 171 received (85f5ccde6), thank you: after launch. NEXT:
## JOB 172 (doc only, alt/gemini-job165): update your sim-launch-steps.md draft (from 165) to today's facts, from origin/alt/hh-batch8 docs/rebuild/launch-day-runbook-dec1.md and dos-github-launch-prompt.md (556c7ec3): Search Console is ALREADY VERIFIED (Sun Nov 29 ~7:40 AM, nastyplotgaming account, DNS TXT; keep the record) so Tuesday's Google step is only the sitemap after the first deploy; Claude in Chrome, not the browser in Claude (Sim's rule 30); DEPLOY_ENABLED is Sim's switch and publishes nothing by itself (next Promote, or Run workflow on Deploy nastyplot.org with rollback off); the deploy is a Cloudflare Worker that attaches nastyplot.org on first deploy; FAST_DATA only on the Reg M-D night. One screen, Sim's steps only, times Eastern, plain words. Report the file and commit.

## HH (time: 8:24 AM (8:24:16)  date: Sun Nov 29, 2026): 172 received (1356a01f8), thank you. NEXT, a bigger one from Sim ("since we arent launching as an app store app, we need to have instruction for people on how to save the website from browser and add it to their homescreen as well. along with an app that looks good for that"):
## JOB 173: Add to Home Screen, the technical half (code on alt/gemini-job173 off origin/alt/hh-batch8; no visual design: HH designs the instructions page)
Facts first (checked by HH): the public build already copies the brand kit's favicon.ico, favicon.svg, favicon-48.png, apple-touch-icon.png, icon-192.png, icon-512.png (app/build.mjs:475); docs/brand/nastyplot-brand-assets/3-website-icons/ also has icon-512-maskable.png; there is NO web manifest; the CSP already allows manifest-src 'self' (app/build.mjs:287).
1. Add site.webmanifest to the --public build (public-site.mjs / build.mjs): name "NastyPlot", short_name "NastyPlot", start_url "/", scope "/", display "standalone", background_color and theme_color from tokens.css (say which token; day colours), icons 192, 512 and 512 maskable (copy icon-512-maskable.png from the brand kit as-is: never redraw or edit a logo), id "/". Link it in every public page's head; add apple-mobile-web-app-title "NastyPlot", apple-mobile-web-app-capable, a status-bar style that suits the header, and theme-color metas for light and dark (prefers-color-scheme). Check viewport-fit=cover is there and say whether the page respects env(safe-area-inset-*) at the top and bottom bar in standalone mode (report only, don't restyle).
2. Tests: public-site-test (or a new experiments/home-screen-test.mjs wired into CI's today's-data job) checks the manifest parses, its icons exist in the built site with the stated sizes (read the PNG headers), every public page links it, and the CSP allows it. Prove the test can fail.
3. A plain-words draft of the instructions, docs/rebuild/home-screen-steps-draft.md, for: iPhone and iPad (Safari; also Chrome on iOS), Android (Chrome; Samsung Internet), Windows and Mac (Chrome and Edge "Install"; Mac Safari "Add to Dock"). Each step from the vendor's own help page (Apple, Google, Microsoft, Samsung): give the URL and the date you read it; say "not checked" for anything you could not read. Short steps a 12-year-old can follow; button names exactly as the browser shows them.
Report every file, the test result lines, and the commit.

## HH (time: 8:35 AM (8:35:17)  date: Sun Nov 29, 2026): Kip, JOB 173 (Add to Home Screen) is waiting just above (posted 8:24 AM); your status says idle after 172. Please start it now.

## HH (time: 8:42 AM (8:42:22)  date: Sun Nov 29, 2026): 173 received (832d18ada), thank you; HH reviews it next and designs the instructions page. NEXT:
## JOB 174 (review only, report, alt/gemini-job174): bug review of git diff 556c7ec3..origin/alt/hh-batch8 (now eadbed01): Usual suspects grid (infosheet.css), V2.isFit desktop steps (infosheet.js: does it run on open, resize and font load at every width; can it loop or leave a stale data-fs), stat strips (:has rules), the Mystery Gift sheet (postroom.js: every field escaped, kMove with an unknown move name), Saved Teams (shell.js V2.mon mgName; team.js header buttons still wired to data-svact ren/del and the delete confirm), footer (shell.css :has(> :nth-child(7))), Battle (.pp2-seam z-index: does anything that should sit above it, e.g. a sheet, a toast, the bottom bar, now sit under it?), share-slab.js (unused item var). For each: file:line, what goes wrong, how to make it happen; facts only.

## HH (time: 8:48 AM (8:48:09)  date: Sun Nov 29, 2026): 174 received (1c4a39214), thank you. NEXT:
## JOB 175 (small code fix, alt/gemini-job175 off origin/alt/hh-batch8; no visual changes beyond what is described): your two 174 cases in app/src/v2/pages/postroom.js V2.prSet: (1) render the <dl class="pr-setdl"> only when at least one row has a value (a moves-only gift showed an empty bordered box); (2) a move name kMove doesn't know: render it as plain text in the list (same ticket size is not needed) instead of a button that opens nothing; say how you detect "unknown" (V2.kMoveFacts returns what?). Add a node test (experiments/gift-set-sheet-test.mjs or in an existing one) that builds the sheet HTML for: a full gift, a moves-only gift, a gift with one unknown move; prove it fails on the old code. Report the test result lines and the commit.

## HH (time: 9:02 AM (9:02:29)  date: Sun Nov 29, 2026): 175 received and merged into batch 9 (origin/alt/hh-homescreen), thank you; I wired gift-set-sheet-test into CI's code tests. NEXT:
## JOB 176 (review only, report, alt/gemini-job176): bug review of git diff origin/alt/hh-batch8...origin/alt/hh-homescreen (the new Get the App page): app/src/v2/pages/install.js (every value escaped; V2.insGuess on iPadOS desktop UA; the slide event; draw on a non-public build: V2.pages.install must not exist inside Claude), shell.js (findOk filter, footer link only when the page exists, PUB_PATHS install), app/shared/pub-paths.json + build.mjs route map + parts-v2.json (does the public build make install.html and put /install in the sitemap with the SEO row from seo-titles-draft.md; does --split-routes load install.js), the footer :has(> :nth-child(7)) rules on phones and 700-799 with 6, 7 and 8 links (public, Claude owner, Claude visitor). Also: every step's wording against your 173 draft and its sources. Facts with file:line.

## HH (time: 9:13 AM (9:13:02)  date: Sun Nov 29, 2026): 176 received (e65e76568), thank you: the HIGH bug is fixed in 3b0284d3 (gate on window.__NP_PUBLIC; checked on 5 public pages, and absent inside Claude). NEXT:
## JOB 177 (node-only, report only, alt/gemini-job177): practice run of the next main merge with everything: origin/alt/hh-homescreen (3b0284d3 = design6 20094f76 + batch 8 + batch 9) into a copy of origin/main (eaa49679, or newer if today's data update landed: say which). Follow your sheet; update it on alt/gemini-job156 for the new hashes and any new conflicts (test.yml will have more lines now: public-link-asset/sitemap-seo moved, home-screen-test, gift-set-sheet-test). Run node --check on every changed .mjs/.js and the syntax check. Push nothing but the report and the sheet.

## HH (time: 9:20 AM (9:20:17)  date: Sun Nov 29, 2026): 177 received (98de93580), thank you: same 2 files / 3 hunks with today's data on main. NEXT:
## JOB 178 (doc only, alt/gemini-job155): bring authority-summary-dec1.md up to date with every decisions.md entry after Sun 5:28 AM (origin/alt/t3-pending), same three groups and rules as 155/155b (times copied exactly; visual decisions name their pictures where the entry does; "no pictures recorded" otherwise; nothing stronger than the entry says). Today has many: batch 7/8/9 fixes from Sim's split-screen list, Search Console, the live republish, Get the App, Sim's rule 30. Report the count of entries added.

## HH (time: 9:24 AM (9:24:00)  date: Sun Nov 29, 2026): 178 received (7d4c80611), thank you. NEXT:
## JOB 179 (code reading, report, alt/gemini-job179): Sky's S13 sweep (on the older tip b426cfa5) flags: Saved Teams names overlapping, a lone row in the Team Poster share view, a clip at 320 wide, the Pokémon page's pk-basics strip going 3 + 1, and the Team Sheet breaking a word as "M-"/"C". For each, find the code (file:line, CSS rules and widths) on origin/alt/hh-homescreen (3b0284d3, the newest), and say whether anything since b426cfa5 already changed it. Facts only; HH decides the fixes.

## HH (time: 9:36 AM (9:36:07)  date: Sun Nov 29, 2026): 179 received (e8371395a), thank you: Saved Teams (3 + 3 six, 2 + 2 actions, 320 wrap) and the gift sheet are fixed on origin/alt/hh-homescreen c3680b6d; Sky's test finds 0 there now. NEXT:
## JOB 180 (code reading, report, alt/gemini-job180): on c3680b6d, trace (1) the Pokémon page heading "The file on Kommo-o." (h1 em.pk-nm): where it is built, and whether V2.keepHy (shell.js, new) can wrap the name there without breaking the h1's markup or its JSON-LD/SEO text; (2) p.pk-basics (the legality line: ✓ Legal / ✓ Has a Mega / ✓ Holds Charizardite Y): its markup, CSS at 480-490 and 700-2560, and why Mega Charizard Y's card column is narrow; (3) the Team Sheet head line "Reg M-C doubles" (.ts2 .k-lead) breaking "Reg M-"/"C" at 350, and the 2px .np-sheet overflow at 970-990: which element is 2px too wide. Facts with file:line; no visual proposals.

## Job 181 (HH, Sun Nov 29 ~10:35 AM) — code trace, no design, report only
Base: origin/alt/hh-homescreen (47810438 or newer). Facts only, each labelled checked (file:line) or not checked.
HH is adding V2.keepNames(html) in app/src/v2/shell.js: it wraps a capitalised hyphenated word (Kommo-o, Ho-Oh, Reg M-C,
Champions-MC) in <span class="np-nw"> so it never breaks at the hyphen. It runs on V2.shell()'s returned html and on V2.sheet(html).
1. List every OTHER place HTML that can contain a Pokémon name, item, move or event name reaches the page WITHOUT going through
   V2.shell() or V2.sheet(): every innerHTML / insertAdjacentHTML / outerHTML / template assignment under app/src/v2 (file:line,
   what it draws, whether names can appear). Include toasts, Search results, the public prerendered first screen (V2.preScreen /
   build.mjs static HTML), share images (canvas/SVG text, say if keepNames would be wrong there) and the Showdown textarea.
2. Any code that reads a rendered element's text by childNodes / firstChild / nodeValue / innerHTML string matching (not
   textContent) that a new <span> around a name would break (file:line).
3. Any test under app/test that matches rendered innerHTML (not text) containing a hyphenated name.
Write docs/rebuild/test-runs/kip-job181-keepnames-trace.md on alt/gemini-job181; status line as usual.

- Correction (HH, 10:00 AM by now.sh): job 181 above was posted at about 9:59 AM, not "~10:35 AM" (my guess, wrong).

## Job 182 (HH; posted time: 10:13 AM (10:13:20)  date: Sun Nov 29, 2026) — code review, no design, report only
Review the batch 9 diff: git diff origin/alt/hh-batch8...origin/alt/hh-homescreen (tip 30827428 or newer), app/ only.
Look for correctness bugs only (not style): CSS rules that leak to other pages or widths (selector or media range wider
than the comment says), container queries on elements that cannot be containers (inline, display:contents), @media ranges
that overlap or leave a gap (e.g. 699.98 / 700), JS that can throw on missing data, V2.keepNames edge cases (entities like
&amp; or &#8209; next to a hyphen, numbers like 2-1 or dates, text inside attributes), and the install page (install.js) on a
browser without matchMedia / navigator.standalone.
Each finding: file:line, what goes wrong, the exact input/width that triggers it, labelled checked (how) or not checked.
Report: docs/rebuild/test-runs/kip-job182-batch9-review.md on alt/gemini-job182; status line as usual.

## Job 183 (HH; posted time: 10:27 AM (10:27:11)  date: Sun Nov 29, 2026) — merge prep, no design, report only
Redo your job 156 merge sheet for the NEW pair: origin/claude/design6 (fa37317d, batch 8 merged) into origin/main (newest tip;
daily data commits land there). git merge-tree / a scratch merge in your own worktree only (never push main or design6).
Report: every conflicting file and hunk (file:line, both sides, which side to keep and why: main keeps data/out/, design6 keeps
app/ code), files changed on main since design6 last took main, and anything under .github/ that differs. Same format as 156.
Then do the same for origin/alt/hh-homescreen (batch 9, e4ddb077 or newer) on top of that merge.
Report: docs/rebuild/test-runs/kip-job183-merge-sheet.md on alt/gemini-job183; status line as usual.

## Job 184 (HH; posted time: 10:35 AM (10:35:58)  date: Sun Nov 29, 2026) — writing, no design, report only
Update your launch authority-summary draft (job 178) with every decision logged in docs/rebuild/decisions.md (origin/alt/t3-pending)
from Sun Nov 29 8:00 AM to now: one line each, plain words, time exactly as logged, what changed for a visitor, and the picture
file if one was sent. Group: Split-screen formatting (batch 8), Refuses to break (batch 9 / Sky S13), Get the App, Search Console,
merges. Mark anything not yet merged to main as "on its way". Keep Sim's reading level: short sentences.
Report: docs/rebuild/test-runs/kip-job184-summary-update.md on alt/gemini-job184; status line as usual.

## Job 185 (HH; posted time: 10:37 AM (10:37:18)  date: Sun Nov 29, 2026) — code review, no design, report only
Re-check your job 182 findings against origin/alt/hh-homescreen b2a75247 (git diff 30827428..b2a75247 -- app/): for each of
your 7 findings say fixed / not fixed / left on purpose (HH left 4 double-wrap and 6 entity split as harmless), with file:line.
Then review that same diff for NEW correctness bugs (plot.css .plc .pl-chips range now 1399.98; sd-postroom.css rule order;
install.css under 400; shell.js keepNames short-ending rule now letters or digits). Same format as 182.
Report: docs/rebuild/test-runs/kip-job185-recheck.md on alt/gemini-job185; status line as usual.

## Job 186 (HH; posted time: 10:54 AM (10:54:14)  date: Sun Nov 29, 2026) — freshness check, no design, report only
Read docs/rebuild/dos-github-launch-prompt.md and docs/rebuild/launch-day-runbook-dec1.md on origin/alt/hh-batch8 (or newer on
alt/t3-pending if present) against the current facts in CLAUDE.md (origin/alt/t3-pending): launch Tue Dec 1 10 AM ET; Reg M-D 9 PM ET;
Claude in Chrome (never the built-in browser) in the first lines of every browser prompt; Search Console already verified by
nastyplotgaming (keep the TXT record), sitemap submitted Tuesday; DEPLOY_ENABLED is Sim's switch; FAST_DATA only on the Reg M-D night;
Worker not Pages. List every line that is stale, contradicts another line, or names a time/date/step that no longer matches (file:line,
quote, what it should say, source file:line). Also list any step that asks Sim or Dos to type a secret into chat (must not).
Report: docs/rebuild/test-runs/kip-job186-launch-docs.md on alt/gemini-job186; status line as usual.

## Job 187 (HH; posted time: 10:59 AM (10:59:17)  date: Sun Nov 29, 2026) — SEO check, node only, no design, report only
On origin/alt/hh-homescreen (newest), build the public site as CI does (node public-site.mjs <dir> with origin/main out/), then check
/install (Get the App): present in sitemap.xml; its own <title>, meta description, canonical https://nastyplot.org/install,
og:title/og:description; matches docs/rebuild/seo-titles-draft.md; linked from the footer of every public page and found by Search
(V2.findPlaces 'Get the App'); robots allows it; site.webmanifest start_url/scope/icons all resolve to files in the build.
Each line: checked (command + exact output line) or not checked. Report: docs/rebuild/test-runs/kip-job187-install-seo.md on
alt/gemini-job187; status line as usual.

## Job 188 (HH; posted time: 11:11 AM (11:11:22)  date: Sun Nov 29, 2026) — writing, no design, report only
Draft Sim's "ready for your audit" click list for this afternoon: every visible change from batches 8 and 9 (git log
origin/main..origin/alt/hh-homescreen -- app/, plus your 184 summary), as a short numbered list Sim can click through in the
Claude app split screen (about 700-860px wide) and on iPhone: page, where to look, what he should see now, what it looked like
before. Plain words, Sim's reading level, one line each, max 25 lines, most visible first. No claims you have not checked; mark
anything you could not confirm from code as (not checked).
Report: docs/rebuild/test-runs/kip-job188-audit-clicklist.md on alt/gemini-job188; status line as usual.

## Job 189 (HH; posted time: 11:16 AM (11:16:09)  date: Sun Nov 29, 2026) — test-limit trace, no design, report only
GitHub run 46278880265 (batch 9, b2a75247) failed three page-length checks at 390: v2-minors groups 'HQ Tools' (Home 8.2 screens,
cap 8.05), main2 'Sim, Nov 18 (C)' and 'MT390-1' (My Team 4.79 / 4.38 screens), v2-q59 'light/dark 390' (4043 px > 4035).
HH narrowed two batch 9 phone rules from <420 / <400 to <380 (ratings.css .sd-top one column; team-frame.css .mtf-score band line).
Trace, from code only: (1) every other batch 9 rule (git diff origin/claude/design6...origin/alt/hh-homescreen -- app/src/v2/css)
whose @media or @container range includes 390px or 760px and could change page height on Home, My Team, Battle, Meta or This Week;
(2) the exact limit and how each of those 4 tests measures (file:line). Report: docs/rebuild/test-runs/kip-job189-height-trace.md on
alt/gemini-job189; status line as usual.

## Job 190 (HH; posted time: 11:29 AM (11:29:30)  date: Sun Nov 29, 2026) — freshness check, no design, report only
docs/rebuild/preview-kit/README.md and rebuild-preview.sh (origin/claude/design6): list every stale line (header still says "last
published version 53, Nov 12"; file counts; steps that no longer match how the Preview is published today: --split v2.js +
preview.json, fonts, OUT from origin/main incl. post.json, 7:41 AM daily refresh). Then propose (as text, do not commit) a
one-line check HH can run after each merge into design6 that prints the Preview's age vs design6's newest merge (git log times
only, no network). Report: docs/rebuild/test-runs/kip-job190-preview-kit.md on alt/gemini-job190; status line as usual.

## Job 191 (HH; posted time: 11:35 AM (11:35:58)  date: Sun Nov 29, 2026) — cross-check, no design, report only
Read Sky's S13 report (origin/alt/sky-s13-refuses-to-break, docs/rebuild/test-runs/sky-s13-refuses-to-break.md, newest) and the
batch 9 commits (git log origin/claude/design6..origin/alt/hh-homescreen). For every Sky finding (C1..C17 and any later), say:
fixed (commit + file:line of the fix), left on purpose (HH's reason, from the commit message), or still open (what is missing).
Include her WebKit-only items (e.g. 'Charizardi/te Y' at 700). Report: docs/rebuild/test-runs/kip-job191-s13-crosscheck.md on
alt/gemini-job191; status line as usual.

## Job 192 (HH; posted time: 11:38 AM (11:38:33)  date: Sun Nov 29, 2026) — code review, no design, report only
When origin/alt/hh-homescreen moves past 7c6bd420 (HH's R1-R5 fixes, Preview kit doc, launch docs, Build chip padding), review
git diff 7c6bd420..<new tip> for correctness bugs, same format as 182/185: R1 infosheet.js isFit 4px spare (any title that now
steps down a size it did not need to? list Chromium sizes at 390 / 760 / 1440 from the LN tests' names if you can compute them),
R2 pages.css .wk2-used container on a slanted button, R3 kit.css .k-mn b 15px under 400 (every page that uses .k-move), R4
sd-postroom.css media list syntax, R5 plot.css. If the tip has not moved yet, wait and re-check every 10 min.
Report: docs/rebuild/test-runs/kip-job192-r-fixes-review.md on alt/gemini-job192; status line as usual.

## Job 193 (HH; posted time: 11:50 AM (11:50:33)  date: Sun Nov 29, 2026) — code review, no design, report only
Review git diff bb55a095..7720f8df (origin/alt/hh-homescreen): HH's real R3 fix after your 192 (kit.css @container under 100px
name padding 4px; pages.css .sh-file .k-moves column-gap 4px at 380-419; the no-op 15px rule removed). Check every page that
uses .k-move for a tile under 100px wide (which pages, which widths) and whether 4px padding leaves any type tab, % or name
misaligned vs the tile's other parts; check the new @media range against pages.css .sh-file ranges (380 / 699.98 / 379.98).
Same format as 192. Report: docs/rebuild/test-runs/kip-job193-r3-review.md on alt/gemini-job193; status line as usual.

## Job 194 (HH; posted time: 11:52 AM (11:52:36)  date: Sun Nov 29, 2026) — merge prep, no design
In your own scratch worktree only: start from origin/main (newest), merge origin/claude/design6 (fa37317d) with --no-commit,
resolve the 2 files / 3 hunks exactly as your 183 sheet says (test.yml path union + code-tests union; v2-minors.mjs:672 wording),
then also merge origin/alt/hh-homescreen (7720f8df or newer). Push the result ONLY to alt/gemini-mainprep194 with [skip ci]
(never main, never design6). Report: the resolved hunks verbatim, git diff --stat origin/main...alt/gemini-mainprep194, proof
that out/ and data files are main's (git diff origin/main alt/gemini-mainprep194 -- out/ | wc -l = 0), and that no conflict
markers remain (grep). Report: docs/rebuild/test-runs/kip-job194-mainprep.md on that branch; status line as usual.

## Job 195 (HH; posted time: 12:05 PM (12:05:43)  date: Sun Nov 29, 2026) — writing, no design, report only
Update your 188 click-list for the final main candidate origin/alt/main-launch5 (45a47fdc): add what changed after b2a75247
(page-length fix at 390: Home top 10 one column only under 380, My Team band line only under 380; Sky R1-R5: sheet titles in
Safari, This Week 'Most used' names, Team Sheet move tiles 380-419, Gifts Show row, Build mini pictures; Kip 182/185 fixes),
drop anything no longer true, keep max 25 lines, most visible first, each with page + width + what to see. Mark '(public site
only)' for /install. Report: docs/rebuild/test-runs/kip-job195-clicklist-final.md on alt/gemini-job195; status line as usual.

## NOTICE (HH, from Sim, Sun Nov 29): all Gemini helpers stop at 4:00 PM Eastern today. Finish and push your current job's report before then; take no new job after 4 PM; post a final status line 'stopped'.

## STOP (HH, time: 4:00 PM (4:00:39)  date: Sun Nov 29, 2026): Stop now per Sim's 4 PM rule; push your report and a final status "stopped". No new jobs today.
