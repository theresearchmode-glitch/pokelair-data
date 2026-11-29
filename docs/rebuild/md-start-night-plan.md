# Reg M-D start night: Tue Dec 1, 2026 (US evening) = Wed Dec 2, 02:00 UTC — the exact plan (HH, Nov 25, 3:40 PM)
Times: M-C ends 01:59 UTC Dec 2 (Tue Dec 1 5:59 PM PT / 8:59 PM ET); M-D starts 02:00 UTC (6:00 PM PT / 9:00 PM ET).
Source of truth: Pokémon HOME news 878 (in-game). pokemon.com's "Wed Dec 2 6 PM PST" is a slip (checked Nov 25).


## UPDATE (time: 9:25 PM (9:25:14)  date: Sat Nov 28, 2026; HH, from the helper's readiness check that night) — this section wins over anything older below
- **nastyplot.org launches the same day, Tue Dec 1 at 10:00 AM ET** (Sim). The site must be stable by then; the M-D switch is 11 hours later.
- **The patch is no longer 4 cherry-picks.** HIGH 1 (8b1a2dd8, a381ae97, 33daaf70, 47607635 from alt/patch-dec2) is out of date: those commits
  are in neither design6 nor main. The patch is applied by `experiments/apply-dec2-patch.mjs` (in design6 and main, date-gated to 02:00Z).
  New step 4: on a test branch from origin/main, after 02:00Z: `node experiments/apply-dec2-patch.mjs --write` (or `--now 2026-12-02T02:01:00Z`
  for the afternoon rehearsal), commit, run every test it names, merge gate, push main.
- **fields-audit blocker fixed:** after the patch, fields-audit failed (Showdown's champions mod lacks the new accuracies; PR #12475 still a
  draft) and would have held Promote = live frozen. Fix: fields-audit takes the patch accuracies as the reference from 02:00Z
  (alt/helper-md-ready, in batch 5). Until it is on main this is a launch-day must.
- **Roster (HIGH 2):** Showdown has no M-D format yet and only 5 of the 28 new forms are public, so `md-roster-step.mjs` will need
  `--add <file>` made from the in-game Roster Info on the night. Nothing to prepare before the official list; Sim OKs the change list.
- **Patch hour:** news 877 gives no hour; every gate assumes 02:00Z. MEDIUM 3's afternoon rehearsal on Dec 1 now happens AFTER the 10 AM launch.
- **Countdown text:** fixed and in the launch branch (prerendered line in ET; an open page flips at 02:00Z by itself; md-countdown-test).

## THE NIGHT ORDER (final, Sun Nov 29, 12:20 AM, HH; after Kip job 104 found the three documents disagreeing). This wins over every other list.
0. Tue Dec 1 afternoon (after the 10 AM launch): `node experiments/md-night-rehearsal.mjs` (Kip jobs 145-146) rehearses steps 3 and 6 on an isolated copy with frozen data and the clock at 02:30Z. Expect 15/16: the only fail is health on the old frozen data. Any other fail: fix before 9 PM. Its first run (Nov 29) caught a real bug in step 6d, fixed.
1. 8:45 PM ET: main's last test run green, no data job running, FAST_DATA still OFF.
2. 9:00 PM: M-D live from an official source (in-game news). If not: wait, recheck every 15 min, change nothing.
3. 9:05 PM: PATCH FIRST. Test branch from origin/main; `node experiments/apply-dec2-patch.mjs --write`; commit; GitHub green; merge gate; push main.
4. Run "Update Limitless data" by hand; watch data job -> tests -> Promote -> live. Then check live's out/reg.json says M-D.
5. THEN FAST_DATA=1 (repo variable; Sim, or Dos with Sim's OK). Not before the patch is on main.
6. ROSTER SECOND, only once the in-game Roster Info is read: file for `--add`; Sim OKs the change list; after 02:00Z run
   (Kip job 105 ran these literally: the bare commands fail. Exact forms below.)
   Setup once, in the checkout: `npm ci && (cd node_modules/pokemon-showdown && node build)` (Showdown pinned in package.json).
   a. `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <file> --write`
   b. `node experiments/gen-move-meta.mjs "$PWD" "$PWD"` (full paths: `./ ./` fails, ERR_INVALID_ARG_VALUE, found by Kip job 108 and
      re-checked by HH; dir 1 holds node_modules/pokemon-showdown, dir 2 node_modules/@smogon/calc + @pkmn/dex)
   c. `node experiments/fetch-ps-raw.mjs --out /tmp/psraw` (Kip job 107; add `--commit <id>` once the Showdown pin moves), then
      `PSDIR=/tmp/psraw node experiments/gen-info-text.mjs`
   d. `node experiments/apply-dec2-patch.mjs --write` again (safe to repeat)
   e. tests: apply-dec2-patch-test, fields-audit-dec2-test, `node experiments/rules-fixes-test.mjs --src`, md-day-one-test;
   then the same branch -> GitHub -> gate -> main flow as step 3.
7. Log every step with its time; morning summary to Sim. (Kip job 99 rehearsed steps 3-4 and the switch checks: 15/15 pass.)

## Before (by Mon Nov 30)
- The Dec 2 balance-patch batch is ready and tested on ONE branch (patch-dec2-map.md + patch-dec2-psychup.md: move accuracies,
  Flash Fire / Stalwart texts, the Psych Up list...), with experiments/rules-fixes-test.mjs passing against a faked clock after 01:59Z.
  Reason: from 01:59Z that test fails CI until the patch data is in, and a red main blocks Promote (live data would freeze).
- The "Reg M-D has started; numbers switch at the next update" line (design6) merged, pictures shown to Sim.
- Re-read HOME news 878 and the in-game notice for any change to the times (a day early, so there's time to adjust).

## On the night (HH, Sim watching if he likes; times ET)
1. 8:45 PM: check main's last test run is green and no data job is running (gh api).
2. 8:59 PM (01:59Z): M-C ends. The site still shows M-C data, the countdown hides, the "M-D has started" line shows from 9:00 PM.
3. 9:00 PM: confirm M-D is live from an official source (in-game news / official account). If not: wait, recheck every 15 min, change nothing.
4. 9:05 PM: land the patch batch on main through a test branch (GitHub green first; the merge gate for any merge).
5. 9:05 PM, or right after step 4 is green: run "Update Limitless data" by hand (workflow_dispatch) so the switch to M-D doesn't wait
   for the 09:07 UTC daily run (a 3-7 hour hole otherwise). Watch: data job -> tests -> Promote -> live.
6. After Promote: check live's out/reg.json says M-D, since 2026-12-02; the site shows "Day 1 of Reg M-D", "Not rated yet", the
   Strength Score labelled "Graded against Reg M-C's teams until Reg M-D results arrive".
7. Tell NP - Marketing M-D is live (nastyplot.org has been live since 10 AM ET Dec 1).
8. Log everything with its time; morning summary to Sim.

## If something goes wrong
- Tests red after the patch: fix forward on a branch; live keeps yesterday's data (it never moves while main is red).
- Data job fails: its last good data stays live (each step keeps the old file); rerun by hand after a fix.
- Official times change: update regulation.json + tests first, then everything else.

## Changes from Scout's review (Nov 25, 5:53 PM; docs/rebuild/test-runs/scout-reports-nov25.txt), adopted
- HIGH 1 (OUT OF DATE, see UPDATE and THE NIGHT ORDER: the patch is apply-dec2-patch.mjs now): the night's test branch is made from origin/main with ONLY the 4 patch commits cherry-picked (8b1a2dd8, a381ae97,
  33daaf70, 47607635 or their rebased copies), never the whole alt/patch-dec2 branch (it carries 44 design6 commits).
- HIGH 2: the 24 new M-D Pokémon + 4 Megas are not in our data yet. Add a roster step AFTER the patch: confirm the roster
  generator, run it, then re-run experiments/apply-dec2-patch.mjs (a regenerated LEARN would drop the patch's moves) and
  require apply-dec2-patch-test (patch-dec2-test no longer exists). Sim OKs the change list.
- MEDIUM 3: get that main+patch test branch GREEN on Tue Dec 1 afternoon (it passes before 01:59Z too). At 9 PM ET only: confirm
  M-D live AND the balance patch in the game (MEDIUM 5: news 877 gives no hour), merge gate, push main, start the data job.
- MEDIUM 4: FAST_DATA stays off until the patch is on main (step 1 checks it).
