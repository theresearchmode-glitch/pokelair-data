# Authority Summary — Tue Dec 1, 8:30 AM (Draft)

- **Drafted:** Sun Nov 29, 2026, 6:23 AM EST (Kip, Job 155)
- **Source:** `origin/alt/t3-pending:docs/rebuild/decisions.md` (`16178ee6d`), every entry from **Sat Nov 28, 8:11 PM** (line 3103, when Sim gave HH full authority until launch) through **Sun Nov 29, 5:28 AM** (line 3162).
- **Note on picture files:** No specific picture filenames are named in `decisions.md` for this window; entries record only whether pictures were sent to Sim (noted below).
- **Schedule note:** The scheduled authority-summary task fires at **Tue Dec 1, 8:30 AM ET** (it was moved after the `8:37 PM` log line below that says 3 PM).

---

## 1. Visual Decisions (Design & Colour)

- **9:01 PM:** DESIGN (HH full authority; Sim's OK to fix decoration behind text): (1) Home `'New here?'` box on a solid band-ink plate with a slanted right edge (herd no longer shows through its words; layout identical at 7 widths); (2) My Team band stripes flipped from light 7% to dark 8% (white text `4.24 -> 5.44:1`); (3) `'(sample)'` sky blue -> white (`2.06 -> 4.73+`); (4) `'Blue words are buttons. Jump to:'` grey -> white on the band (`2.78 -> 4.73+`). Added `experiments/text-on-decor-test.mjs`. Picture file: not named (`"Pictures sent to Sim"`).
- **9:28 PM:** DESIGN (HH authority): Ratings `#1` rank badge changed from `--k-nasty` to `--k-go` (white 15px text `4.14 -> 4.74:1`, the only white-on-pink AA fail in Maggi M30), checked in `text-on-decor-test`, on `alt/hh-batch6`. Picture file: not named (`"Picture sent"`).
- **9:32 PM:** COLOUR (Sim's site-wide colour OK, `9:30 PM`, from Maggi M31 night sweep): My Team white set card word buttons switched to `--pty-card-link` (`2.05 -> 5.86:1` at night); `--f3-Fighting` `#D0582A -> #D65F30` (`4.38 -> 4.75`); on `alt/hh-batch6` (`aacd1af9`), checked in `text-on-decor-test`. Picture file: not named (`"pictures sent"`).
- **9:51 PM:** DESIGN (Sim asked: both types, keep it gorgeous): Home receipt shows both types — two chips per row (stacked on desktop, own line on phone), bar split in both type colours with a 4px shade seam + two-colour glow, number in the second type's ink, legend lists all types; on `alt/hh-batch6` (`51eec676`). Picture file: not named (`"Pictures sent"`).
- **9:54 PM:** DESIGN (Sim: make the two type colours look better together, be creative): tried 5 versions on the real page and chose the thinning-stripe hand-off (numbers always on solid second-type colour); on `alt/hh-batch6` (`76275c03`). Picture file: not named (`"Pictures sent"`).
- **10:00 PM:** DESIGN (Sim: `"why does 92 look longer than 94"`): Home receipt bars and ruler put on one track, ruler `60-100` (`1 point >= 3px` at every desktop width), marks at true points, `'Rating'` word only `>= 1600`; `receipt-scale-test` wired into CI; on `alt/hh-batch6` (`c6a1cb6b`). Picture file: not named (`"Picture sent"`).
- **10:12 PM:** COLOUR (Sim's site-wide colour OK, from Maggi M36 axe sweep): Reg M-D stamp words given own token `--f3-stamp-ink` (`#EB4058` day `4.74:1`, `#F0708A` night `5.48:1`); My Box band word uses `--band-top-text` `#0068AD` (`5.16:1`); plus Maggi's `box.js` `dl` fix + test on `alt/hh-followup`. No pictures recorded.
- **12:17 AM:** Legend lone-chip fix added on `alt/hh-launch6` (`eec4cee5`). No pictures recorded.
- **1:01 AM:** Design (HH authority): footer link gap `16px` at `700-799` and receipt score `28px + 12px` padding under `360`, fixing Maggi M57's two overflows; on `alt/hh-launch6`. Picture file: not named (`"pictures sent to Sim"`).
- **1:34 AM:** Design (HH authority): phone Home news lead `20px` for long headlines; phone Home cap `7.95 -> 8.05` screens (main's real data `8.04` failed CI; `8.00` after); folded into main merge `e0d3f5a5` and `alt/hh-launch6`. Picture file: not named (`"Pictures to Sim"`).
- **1:55 AM:** Colour (HH, Sim's colour permission): Pokémon page verdict moves line in night mode `60%` type + `40%` ink (all 18 types `5.3:1+`, was `2.3-4.4`); on `alt/hh-launch6`. Picture file: not named (`"pictures to Sim"`).

---

## 2. Executive Decisions (Merges, Schedule, Helper Jobs)

- **8:11 PM:** Sim: email in git history is fine, move past it; launch moved to Dec 1 (was Sun Nov 29 evening); 1 helper beside HH; HH given full authority until launch (`"go according to what you see is best"`).
- **8:22 PM:** Sim: Kip and Maggi back at full usage via git mailbox for constant work until Sim says stop; HH posted `RESUME`, Kip jobs 79–82, and Maggi M15–M18, with watcher on both status branches.
- **8:36 PM:** Batch 2 `alt/hh-batch2` (`a0830209`) assembled: `stop-check.sh` silent outside HH's cloud session (`L-1`) + Maggi M15 (Knock Off `fixedItem`), M16 (watchdog), M17 (`split-docs` atomic), M18 (feedback page tag).
- **8:37 PM:** Hourly check (`disk 9.5 GB`, Game Plan v151); updated hourly-check scheduled task text for Dec 1 launch / full authority / Kip & Maggi mailboxes and moved the authority-summary task to Tue Dec 1 3 PM Eastern.
- **8:39 PM:** Sim approved launch time **Tue Dec 1 at 10 AM Eastern** (~11 h before Reg M-D starts at 9 PM).
- **8:49 PM:** Batch 3 `alt/hh-batch3` (`991abced`) assembled and gate-chained after batch 2: Maggi M19 (`pk` out of `official.json`), M21 (practice deploy `wrangler.toml`), M22 (search ranking + aliases).
- **8:50 PM:** Sim: independent audit runs only after everything is done. HH schedule set: all launch work merged + on `main` + NastyPlot republished by Sun Nov 29 ~10 PM Eastern (estimate); Sim audits Mon Nov 30; only audit fixes after that; launch Tue Dec 1 10 AM.
- **8:53 PM:** Sim approved the schedule plan; before launch, visual work limited to spots where decoration sits behind text (with before/after pictures).
- **9:04 PM:** Reviewed `alt/helper-a11y` (`7e1a78dd`, 7 real fixes with red->green AUD checks; Home H1 kept per Sim Nov 26). Caught and fixed forward an HH mistake where `43f6d663` on `alt/hh-text-bg` carried frozen `out/` (`07d144e5`). Assembled Batch 4 `alt/hh-batch4` (`38e20463` = `helper-a11y` + `hh-text-bg` + Maggi M23), gate-chained after batch 3.
- **9:07 PM:** Dos cancelled 8 duplicate GitHub runs; new rule set: every feeder branch gets `[skip ci]` on its last commit so GitHub runs once per merge batch.
- **9:13 PM:** Decided (Rule 21) after Kip 80b: model fixes `H-3 + M-10 + 81 + 82` go live; Kip job 80c queued to split `L-5` out.
- **9:16 PM:** Maggi M28 go-live review (0 critical/high); fixed her medium (promote guard queries GitHub for push/manual runs by event) on `alt/csp-all-pages` (`cd58fb6b`); rebuilt batch 4 on batch 1 as `alt/hh-batch4b` (`a3e115cf`); gate order set to `batch 2 -> 3 -> 1 -> 4b`.
- **9:23 PM:** Sim: Kip and Maggi must do heavy lifting, HH stays on top of it, and for Dos just give prompts (no asking). Queued Kip 80c-first + 86–88 and Maggi M32–M34; watcher alarm tightened to 25 min without a status line.
- **9:23 PM:** Helper M-D readiness found a launch/Dec 2 blocker (`fields-audit` fails after Dec 2 patch because Showdown PR `#12475` is still draft); fix `alt/helper-md-ready` (`2b4eae6f`) accepted for batch 5; queued `alt/helper-md-countdown` for UTC/relative-day countdown and `02:00Z` flip. (Note: `"Patch hour (news 877) not stated: 02:00Z is an assumption."`)
- **9:25 PM:** Dos confirmed `DEPLOY_ENABLED` and `FAST_DATA` are both missing (deploy stays off until launch); launch prompt updated for Tue Dec 1 10 AM.
- **9:31 PM:** Sim (`9:30 PM`) gave full permission to change colours anywhere on the site where needed (`"just do it"`), with HH still logging each change and sending before/after pictures.
- **9:32 PM:** Kip 80c completed (`alt/gemini-model-fixes-golive` `ca8c2467`, `H-3 + M-10` only); Batch 2 GitHub green, gate running.
- **9:36 PM:** Hourly check: freed disk (`3.7 GB -> 7.1 GB`) by removing finished worktrees `a11y` and `csp`; Game Plan v153.
- **10:00 PM:** Maggi M33 completed (M-D day-one dry run: 0 M-C leaks, 0 page errors).
- **10:08 PM:** Combined batches 3–6 + Kip 80c + countdown fix + night plan into one branch `alt/hh-golive` (`be299eb4`) and started gate; HH mistake caught before push (a `test.yml` merge step wrote an empty file; rebuilt cleanly); started `alt/hh-followup`; told Kip to stop waiting on stalled `v2-minors`; Dos cancelling `#1896`/`#1897`.
- **10:12 PM:** Maggi M37/M38 queued.
- **10:19 PM:** Verified Maggi M25 (0 of 1,484 public files differ) and merged into `alt/hh-followup`. Switched Kip's README + queue to node-only checks (machine stalls on headless browsers) and moved job 86 to Maggi (`M39`).
- **10:29 PM:** Kip 87 found a 2nd Dec 2 night blocker (`fields-audit-dec2-test` failed 2/6 once patch is committed); fixed on `alt/hh-followup` with post-patch mode + full commit ID baseline fetch; runbook steps 4–5 updated.
- **10:36 PM:** Hourly check (`disk 12 GB`, Game Plan v154, go-live gate run `#1899` in progress).
- **10:51 PM:** CI speed improvements: `gate2.sh` now puts `[skip ci]` on the `design6` merge commit (main still gets its full run); removed the 9 two-minute sleeps (`alt/hh-followup`); queued Kip 89 (split 41-min jobs) and Kip 90 (cache npm + browsers).
- **10:58 PM:** Sim approved a 3rd Gemini helper (**Sky**); HH created `alt/sky-jobs` (`dd620712`) with S1–S3, added Sky to watcher, updated `CLAUDE.md`.
- **11:12 PM:** Caught 2nd HH mistake where `d261b9f2` on `alt/hh-followup` carried frozen `out/`; fixed forward (`5d016876`) and added `scratchpad/hhcommit.sh` guard refusing commits with `out/` staged.
- **11:19 PM:** Sent `alt/hh-followup` (`9ea32c93`, including `alt/hh-golive` + go-live fixes + Kip 84/85 after Maggi M40/M41) to GitHub via `workflow_dispatch`; Kip 91 and 92 done.
- **11:23 PM:** Sim: Kip/Maggi/Sky are the workforce, HH the brains; all non-design work goes to them overnight. Posted overnight queues: Kip 93–96, Maggi M43–M45, Sky S4–S6.
- **11:31 PM:** Game Plan v155: fixed script broken since v151 (`8:37 PM`); all sections rewritten to checked facts; day labels now use Eastern time.
- **11:37 PM:** Reviewed Kip 94 (download timeouts/retries) and folded into `alt/hh-batch5`.
- **11:38 PM:** Checked Kip 96 runbook and merged into `alt/hh-batch5`; queued Kip 97–100 and Maggi M46–M47; rewrote `main-queue` top.
- **11:40 PM:** Checked Kip 97 (`alt/gemini-ci-split` `7b18dc62`): all `hh-followup` test steps present (0 missing); GitHub proof run scheduled after `hh-followup` lands.
- **11:41 PM:** Sim nudged Sky; queue note posted asking for a status line every 20 min.
- **11:44 PM:** Queued Kip 101 (gift list freshness check).
- **11:45 PM:** Kip 99 Reg M-D dry run (15 node-only steps pass); reviewed and merged Kip 93 into `alt/hh-batch5` (`174b2a4e`) with test wired.
- **11:50 PM:** Read Kip 100 (`update.mjs` and `official.mjs` can re-date old data on partial outage); queued Kip 102 to fix both with fail-first test.
- **11:55 PM:** Updated gift list in `alt/hh-batch5` (`d4e92fa6`): Willow outfit added (official page 879 read by HH), LA1C code moved to past, checked Nov 29 (noted Kip 101's Nintendo Life date was wrong; Eurogamer/GamesRadar not confirmable).
- **12:12 AM:** Fixed `security-csp-test` to check only published pages (not stray `page.html`/`test.html` in `dist/`); to save one GitHub run, combined launch branch into `alt/hh-batch5` (contains `hh-followup` + Kip 93/94/96/102 + gift list, GitHub run `46228067133`, `gate2` pid 11360); main estimate moved from `~1:15 AM` to `~2:20 AM`.
- **12:17 AM:** Reviewed Kip 104 and reconciled the 3 night/launch docs on `alt/hh-launch6` (patch first, `FAST_DATA` after patch on `main`, roster second; clarified 7:41 job is HH's Claude scheduled task).
- **12:34 AM:** Kip 108 caught an HH mistake in `THE NIGHT ORDER` (`gen-move-meta ./ ./` fails); fixed with `"$PWD"` on `alt/hh-launch6`; queued Kip 110 for `SPECIES_WT` regeneration diff.
- **1:07 AM:** Hand-resolved `main` merge (`585f348b` on `alt/main-launch`, 15 conflict hunks in 6 files, keeping main's Nov 25–26 work + tonight's fixes) and fixed a merge-induced crash in `MODEL_SHADOW`; started GitHub run `46232022741` + local main `merge-check` in parallel.
- **1:10 AM:** Kip 116 found 2 Reg M-D day-1 crashes + 4 empty-data crashes; confirmed in code; Kip 117 fixing with fail-first tests on `alt/hh-launch6` (must be on `main` before Dec 1 9 PM ET).
- **1:14 AM:** Local main check caught a switch-day merge bug (Kip 94's `sources.mjs` guard exited 1 on M-D `'not available yet'`); fixed and folded main merge to `b658d45c` (`alt/main-launch2`, GitHub run `46232519694`, superseding `46232022741`); restarted local check clean after worktree collision; main ETA `~2:30 AM`.
- **2:26 AM:** **`main` pushed (`e0d3f5a5`)**: `main` `c4195282` + `alt/hh-batch5` + sources switch-day fix + phone Home headline/cap; GitHub run `46234047017` all green, local `merge-check` ALL PASSED, Kip 118 independent check clean; Sim pinged.
- **3:37 AM:** After ~1-hour worker restart (`~2:35-3:35 AM`): main's post-push run passed and Promote moved `live` to `e0d3f5a5` (deploy skipped, `DEPLOY_ENABLED` off). `launch6` run `46238088963` failed on Kip 126b `vm` hydration (`META is not defined`) + 2 JSON-LD errors -> Kip 126c (priority). Sky S5 found M-C threat list leaking as current on M-D day 1 + 3 empty states -> Kip 130. Refilled all 3 helper queues.
- **3:59 AM:** Sent `launch6` `0f625bc8` (adds Kip 126c, 129, 130, 131, Sky S4) to GitHub (`workflow_dispatch`) + `gate2`; re-ran Kip 131 test with browser path (`11/11 pass`) after committing before reading the test result.
- **4:17 AM:** Corrected `CLAUDE.md` where it named nonexistent `docs/rebuild/audit-gameplan-nov28.md` (summary is in `decisions.md` from Sat `8:10 PM`); told Kip 137 the right source.
- **4:38 AM:** `launch6` run `46245167769` failed `D-meta-shell` `SHELL-29/META-07` because Kip 130 dropped Usage's `'No meta data loaded yet'` line; restored (`5e979489`), started new run `46248366062` + `gate2`.
- **5:01 AM:** Kip 145's `md-night-rehearsal` caught a real Tuesday-night bug (`'Steel Wing':90` lands as last `MOVE_ACC` key with no trailing comma, aborting `apply-dec2-patch` step 6d); queued Kip 146 (priority) to parse the object with fail-first tests and re-run rehearsal.
- **5:28 AM:** Merged `launch6` into `claude/design6` (`7ab9d844`) after GitHub run `46248366062` green + local `merge-check` ALL PASSED; sent `batch 7` (`2572db5d`) to GitHub (run `46252416432`) + `gate2`.

---

## 3. Things Held Until After Launch (or Not Changed on HH Authority)

- **8:36 PM:** `'Nothing to fix'` / `'Twelve tools'` wording not changed on HH authority (Sim's own words Nov 11/19/20): left as a question for Sim.
- **8:41 PM:** Maggi M20 (replay parsing: self speed drops, Mega Stone holders) held until after launch — changes 97% of Bo3 games + bring rates feeding ratings; needs a Rule-21 before/after ratings check; follow-up queued as M27.
- **8:53 PM:** My Team header (pictures + Sim's yes, early Dec) and design-system cleanup (over Dec) held until after launch.
- **9:13 PM:** Model fix `L-5` (drop `'-1'` no-result pairings) held until after launch for an independent Rule-21 check (full refit moved 5/20 top teams' Strength Scores by up to 3, `#2 95->92`, with identical gate log-loss `0.68048`).
- **10:51 PM:** `L-5` kept held until after launch even after Kip 88 showed it is an exact no-op on model + 5 walk-forward weeks (`23,614` games).
- **11:44 PM:** Garchomp tap-box overlap left for after launch. **11:55 PM:** follow-up found all 4 overlaps are invisible tap padding.
- **3:37 AM:** NastyPlot republish held for the morning (`"never-overnight-without-Sim rule; Sim's answer to the question did not arrive before the restart"`).
- **4:57 AM:** Maggi M77 WCAG 2.1 A `label-content-name-mismatch` (SC 2.5.3 Label in Name: `26/33` routes, `1,736` element hits; pre-existing, not from tonight) held until after launch and listed for Sim's audit (`"needs a careful pass over every aria-label; the six-audit accessibility fixes stand"`).
