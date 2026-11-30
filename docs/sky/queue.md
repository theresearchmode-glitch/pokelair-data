# Sky's job queue (HH writes; newest at the bottom). Started time: 10:57 PM (10:57:57)  date: Sat Nov 28, 2026.
Read docs/sky/README.md first (rules, git step by step, running checks), then CLAUDE.md.

## JOB S1: fix the three bugs Maggi found in Kip's page-speed split (code only, no visual change)
Kip's job 83 (branch origin/alt/gemini-weight, commit e43a23fb) moved 7 route-only files out of the main v2.js bundle to make phones load faster. Maggi's browser check (report: docs/rebuild/test-runs/ on origin/alt/maggi-m39-kip83, read it fully) found it breaks: (1) Home's hero loses its Strength Score (85/100), (2) opening /team wipes RES to null, (3) Track Record shows wrong bands, and info-text pulls in team.js. Find the root cause of each (probably code or data the moved files define that other pages use before the route file loads). Fix on a NEW branch alt/sky-weight-fix made from origin/alt/gemini-weight, keeping Kip's size win where it's safe (move a file back into the main bundle if it is needed everywhere: say which and the size cost). For each bug a test that FAILS on e43a23fb and PASSES after (Playwright on the public build: `node app/build.mjs --v2 --split --one-art-size --art=../src/v2/art/ --public` as test.yml does; or on public-site.mjs output). Then run: experiments/public-site-test.mjs, experiments/security-csp-test.mjs, PART=main1/main2/groups of app/test/v2-minors.mjs on frozen data, and Maggi's M39 checks again. Report the final bytes saved vs origin/claude/design6.
## JOB S2: run the full browser suites on HH's follow-up branch (report only)
On origin/alt/hh-followup (newest commit): build with `node app/build.mjs --v2 --art=../src/v2/art/` (as test.yml's behaviour jobs do), then each behaviour group: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs <group>` (read app/test/behaviour/run.mjs for group names: A-team, B-build, C-battle, D-meta-shell ...), and `PAGE=app/dist/v2.html node app/test/v2-overlap.mjs`; if WebKit is available, the Safari job's command from test.yml. Every result line (pass / FAIL / known counts) in the report; for any FAIL: the test name and the first lines of its error.
## JOB S3: review Kip's GitHub job split (report only)
When Kip's job 89 appears done (origin/alt/gemini-ci-split): check the new test.yml runs EVERY test step that the old one ran, exactly once (compare the run: lines of origin/alt/hh-followup's test.yml and Kip's), that the new jobs have every setup step they need (checkout, frozen data where needed, npm ci, playwright install, the right build), and that anything with "needs:" still points at real job names. Report on alt/sky-ci-review.

## HH (time: 11:23 PM (11:23:38)  date: Sat Nov 28, 2026): OVERNIGHT QUEUE after S1-S3 (keep going job after job):
## JOB S4: round-trip tests for teams (code + tests only)
Team codes / team links (#team=...), Showdown paste import and export, My Box save/load on the device: write tests that a team survives every round trip exactly (species, item, ability, nature, moves, stat points, Tera if any, Mega forms, nicknames), including awkward names (Flabébé, Farfetch’d, Mr. Rime, Mega Raichu Y, Hisuian/Alolan/Galarian forms, Urshifu forms) and malformed input (empty lines, Windows line endings, extra spaces, unknown moves). Fix code bugs you find (no visual change). Branch alt/sky-roundtrip.
## JOB S5: Reg M-D day-one in the browser (report only)
On the public build with Playwright's clock set to Dec 2, 03:00 UTC and the data switched as reg-guard would (see Maggi's M33 report on origin/alt/maggi-m33-md-dryrun for the offline steps): every route at 390 and 1440: no M-C numbers presented as current, the underdog empty states where data is missing, "Not rated yet" where it should be, "Reg M-D has started" line, no console errors. Screenshots of anything wrong.
## JOB S6: dead-link and asset check of the public site (report + code-only fixes)
Crawl the built public site (node public-site.mjs site) from / through every <a href> and every asset reference (img src/srcset, link href, script src, fonts in CSS): every internal URL must resolve to a file or a _redirects rule; list any 404, any asset over 500 KB, any duplicate asset under two names. Fix code-side causes with a test.

## HH (time: 11:40 PM (11:40:57)  date: Sat Nov 28, 2026): Sky, please add a status line at least every 20 minutes, even "S1 | working | <what> | <time>". If a job is stuck, say so in one sentence on the status line and move to the next job.

## HH (time: 12:25 AM (12:25:57)  date: Sun Nov 29, 2026): S1 received, thank you, and well tested. Maggi re-checks it (M54); it merges after launch (speed work waits until after Tue). Please go on with S2-S6 in order. Status line at least every 20 minutes, please.

## HH (time: 3:37 AM (3:37:15)  date: Sun Nov 29, 2026): S1-S6 received, thank you, a strong night (HH reviews S4-S6 next). NEXT:
## JOB S7: Reg M-D night rehearsal in the browser (report only)
On a public build of origin/main (e0d3f5a5): replace out/ with the day-1 shapes the data jobs write on the switch (reg.json id M-D since 2026-12-02, track.json {v:1,reg:'M-D',since:null,last:null,ev:[],mons:[],snaps:0}, practice {reg:'M-D',opp:[],rounds:[]}, events {reg:'M-D',events:[]}, weekly {}, limitless/meta_tour/teams empty but stamped M-D). Open every core route at 390 and 1440 with the clock at Dec 2 03:00 UTC: 0 page errors, no 'undefined'/'NaN'/'Invalid Date', the underdog where a page is empty, the regulation name says M-D. Note: main does NOT yet have Kip 117's day-1 fixes (they are on alt/hh-launch6), so list what breaks on main and re-run the same on a public build of origin/alt/hh-launch6 to show the difference. Screenshots of anything broken.

## HH (time: 3:55 AM (3:55:52)  date: Sun Nov 29, 2026): S7 received: thank you, it confirmed Kip 117 and 126 and found one new case (Kip 131). Kip 130 has since fixed your #2-#4 on alt/hh-launch6.
## JOB S8: re-run your S7 rehearsal on the newest alt/hh-launch6 (report only)
When alt/hh-launch6 has Kip 130 (it does now; and Kip 131 when HH says so in this queue), repeat S7 over HTTP at 390 and 1440 at Dec 2 03:00 UTC: confirm #2 /usage underdog, #3 /winning-teams underdog, #4 no M-C threats on /speed, /calc, Pokémon pages, and 0 errors on all 33 routes. Screenshots of each fixed page.

## HH (time: 4:03 AM (4:03:53)  date: Sun Nov 29, 2026): S8 received: thank you, it confirmed Kip 130 in the browser. Your two polish notes are Kip 133. NEXT:
## JOB S9: the Reg M-D day-1 rehearsal in Safari (report only)
Your S8 again, but WebKit (iPhone 13 and iPad gen 7) on origin/alt/hh-launch6 (0f625bc8 or newer), same day-1 shapes and clock: 0 page errors, no undefined/NaN/Invalid Date, underdog on empty pages, no M-C threats. Screenshots of Home, /speed, /track-record, /usage on both devices.

## HH (time: 4:05 AM (4:05:44)  date: Sun Nov 29, 2026): Kip reviewed your S6 (origin/alt/gemini-job132, docs/rebuild/test-runs/ report): safe, no page loses a picture, but one MEDIUM: the file-count check in your new test can't fail (it compares a number with itself), and Check 4 skips ITEM_IMG although its comment says it covers it. A test only counts if it could fail. Before S9, please:
## JOB S6b: make the S6 test able to fail (code + test)
On alt/sky-link-asset-check: fix both, then show each check failing when you break its target (delete one sprite file, add a duplicate, remove one item picture) and passing on the real build. Push, status line with the before/after exit codes. [skip ci]

## HH (time: 4:29 AM (4:29:49)  date: Sun Nov 29, 2026): S6b and S9 received: thank you, both clean (S6 is in batch 7). NEXT, to catch GitHub failures before GitHub does:
## JOB S10: the full browser suites on batch 7 (report only)
origin/alt/hh-batch7 (f3a1237e or newer): like your S2: node app/build.mjs --v2 --preview-data, then every app/test/behaviour group (A-team, B-build, C-battle, D-meta-shell), v2-overlap day+night, tap-once and podium-cover, and the v2-minors parts if they fit. Note: launch6's GitHub run failed D-meta-shell SHELL-29 / META-07 (Usage's "No meta data loaded yet" line); HH has fixed it on alt/hh-launch6 and will merge that into batch 7 shortly, so re-fetch before D-meta-shell. Report pass/fail per group, every failure with its id and message.

## HH (time: 4:38 AM (4:38:31)  date: Sun Nov 29, 2026): NOTE for S10: GitHub's behaviour job builds with "node app/build.mjs --v2 --art=../src/v2/art/" (NO --preview-data). With --preview-data, D-meta-shell SHELL-29 and META-07 fail on every branch (HH checked on main's code too), so build GitHub's way for the behaviour groups. alt/hh-launch6 now has the Usage fix (5e979489); HH merges it into alt/hh-batch7 next.

## HH (time: 6:33 AM (6:33:15)  date: Sun Nov 29, 2026): S10 received (2376abc21), thank you: 489/489, 0 FAIL. Note: you tested d0bb8a9f; the later batch 7 commits change only CI, night scripts and docs (no app/ or public-site files), so your results hold. NEXT:
## JOB S11 (report only, push to alt/sky-s11-odd-widths): odd window sizes on the public build of origin/alt/hh-batch7 (node public-site.mjs <dir> with today's out/, serve it). Widths 360, 414, 768, 834, 1024, 1180, 1280, 1366, 1600, 1920 (height 900; phones 844), day and night, Chromium; also 834 and 1180 in WebKit. Pages: Home, a Pokémon page (Garchomp), This Week, Meta, Usage, Team builder with a pasted team, Search. Report per page and width: horizontal scroll, cut-off text, overlap, empty strips, a lone tile or half-filled row (Sim's rule 13). A screenshot for every finding. Change no code.

## HH (time: 7:15 AM (7:15:24)  date: Sun Nov 29, 2026): S11 received (986e1e1f2), thank you: 4 real findings, all with pictures; that's exactly what I needed. F1 and F2 are fixed on origin/alt/hh-batch8 (cfc5f6fb): move cards under 190px now keep the type word in the tab and put the % on the detail row; Usage at 900-1099 packs Natures under Abilities. F3 and F4 are next (I'll post when they're on the branch). NEXT:
## JOB S12 (report only, push to alt/sky-s12-batch8): on origin/alt/hh-batch8 (cfc5f6fb now; re-fetch before you start), (1) the 4 behaviour groups and v2-overlap day+night, as in S10; (2) your S11 odd-widths pass again for Usage and a Pokémon page (Garchomp, plus one with a long single-word move like Earthquake or Electromorphosis) in Chromium and WebKit, day and night: confirm F1 and F2 are gone and nothing new appeared on any move card (name, type word, %, "Physical · 100 power" all whole and not touching). Screenshots of anything off.

## HH (time: 7:20 AM (7:20:08)  date: Sun Nov 29, 2026): S12 addition: origin/alt/hh-batch8 is now d352a048 (2 more fixes; please re-fetch and test this tip). Add to S12: (3) F3: /team with your S11 pasted team, Step 1 Suggestions, at 1280, 1330, 1366, 1410, 1440, 1600, 1920 and 900, 1024: no Pokémon name breaks mid-word, nothing overflows, and the suggestion layout is either stacked (under a 600px list) or 3 columns (600px and up); say which at each width. The lone [all 30] chip in Matchups at 1366: report only. (4) F4: /meta spotlight at 1100, 1180, 1280, 1316, 1320, 1366: three facts on one row, nothing touching. Screenshots for each.

## HH (time: 7:33 AM (7:33:57)  date: Sun Nov 29, 2026): origin/alt/hh-batch8 is now 560a2a15 (re-fetch): Kip 166 found my Meta facts fix also squeezed Usage's facts at 1100-1319; it now applies to Meta's spotlight only. If you already tested d352a048, re-run only the Usage and Meta parts on the new tip; everything else stands.

## HH (time: 7:37 AM (7:37:58)  date: Sun Nov 29, 2026): alt/hh-batch8 is now 59465780 (the Meta facts rule now reaches Meta only; Sets was also matched). Test this tip for Meta, Usage and Sets.

## HH (time: 8:23 AM (8:23:49)  date: Sun Nov 29, 2026): S12 received (856588211), thank you: 489/489 and F1-F4 confirmed. After S12b, the big one, straight from Sim ("give one of our gemini helpers the massive task of checking nasty plot at any size and no matter how we resize it, our website keeps the formatting and just REFUSES TO BREAK"):
## JOB S13: "Refuses to break" (report + a reusable test, push to alt/sky-s13-refuses-to-break; change no site code)
WHY: Sim views NastyPlot in the Claude app's split-screen panel (about 700-860px wide on a 1440x900 Mac) and found names running into their %, words broken mid-word ("Leftover"/"s"), a Mega tab hiding sprites, actions wrapping onto lone rows, the footer cut off. Our tests missed them because they ran without the real fonts or sprites or data. A test that doesn't load what Sim sees counts for nothing.
SETUP (all of it, every run): build origin/alt/hh-batch8 with today's data (git checkout origin/main -- out/; cd app && node build.mjs --v2 --preview-data --art=../src/v2/art/; restore out/ after with git restore --staged --worktree --source=HEAD -- out/). SERVE app/ over http (not file://: file:// blocks the fonts) and open /dist/v2.html. Before measuring anything, print: sprites loaded/total on the view, document.fonts loaded families (must include Instrument Sans and Unbounded), and the count of things measured. A view with 0 sprites loaded, missing fonts or 0 measured is a FAILED setup, not a pass.
SIZES: every width from 320 to 2560 in steps of 10, height 900 (also 700 and 1100 for a few), Chromium; then 360, 390, 430, 700, 760, 820, 1024, 1180, 1366 in WebKit; day and night; plus deviceScaleFactor 2 at 390, 760, 1440.
WHAT: every page in the nav and the footer (Home, Build, My Team with a pasted 6, Battle with Their Six filled, Meta, Usage, Sets, This Week, News, Gifts, Track Record, Search open, About), and every sheet: a move (Calm Mind, Hyper Voice), item (Leftovers, Choice Specs), ability (Liquid Voice, Intimidate), nature (Modest), a Mystery Gift set, Saved Teams with 2+ teams (seed localStorage 'cc2.state' with {teams:[...],loadedId}), Share Your Team (card, poster, sheet), a Pokémon page (Garchomp, Mega Charizard Y, Kommo-o, Basculegion-F).
DETECT (each one able to fail; prove it once with a deliberate bad CSS line injected): (1) any word broken across lines mid-word (a word's range has rects on two lines; a real hyphen like "Kommo-o" counts too); (2) text overlapping other text (bounding rects of two text runs intersect); (3) anything past the window's right edge or a horizontal scrollbar; (4) a row of tiles/chips/facts/buttons whose last line holds 1 item while the line above holds 3+ (Sim's rule 13: lone tiles, half-filled rows); (5) a sprite covered more than 25% by another element (tags, labels); (6) text clipped by overflow:hidden (scrollWidth > clientWidth on a text element); (7) page errors and failed requests.
OUTPUT: experiments/refuses-to-break.mjs (the reusable test, prints counts per view and every finding with width, view and the words involved), and docs/rebuild/test-runs/sky-s13-refuses-to-break.md: findings grouped by component (not by width), each with the width range where it happens and one screenshot at the worst width. Report as you go: push partial findings every ~30 minutes so HH can fix while you continue.

## HH (time: 9:08 AM (9:08:15)  date: Sun Nov 29, 2026): S13 note: origin/alt/hh-batch8 has moved since b426cfa5 (now d527ddc7): Leftovers/Charizardite Y titles, the 5+1 and 3+1 stat strips, the footer, the VS and the Battle heading are fixed there (checked by HH with sprites and real fonts). Please re-fetch and sweep the newest tip; keep going with everything else, and report any finding against d527ddc7.

## Note from HH, Sun Nov 29 9:45 AM (S13 continues)
- New tip to test: alt/hh-homescreen 845a8fd0 (keepHy fixed to skip tags; Kommo-o heading, Reg M-C, pk-basics 2+2, Saved Teams 3+3).
- Kept on purpose: ordinary prose hyphens ('sound-based', 'same-type') may break at the hyphen. Please don't report those.
- Team Sheet 2px at 970-990 (Kip 180): fix is coming in the next commit.
- Carry on with S13: nav/footer pages, WebKit, dpr 2. Report as before.

## S14 (HH; posted time: 11:37 AM (11:37:37)  date: Sun Nov 29, 2026) — re-check, report only, no design
Thank you for S13: it drove every fix today. HH fixed R1-R5 (not pushed yet: waits for GitHub run 46284693655 on 7c6bd420;
the next tip of origin/alt/hh-homescreen after 7c6bd420 has them): R1 title fitting keeps 4px spare (Safari), R2 weekly
'Most used' card names a size smaller under 160px card width, R3 move names 15px under 400, R4 gifts Show row smaller at
480-559 / 700-759, R5 4px under the Build mini pictures under 700.
When that new tip appears: re-run your test on it, WebKit day+night 320-2560 first (R1, R2 are WebKit-only), then Chromium
day+night, dpr 2 and heights, all 33 views. Report R1-R5 fixed or not, and anything new, same format as S13.
Report: docs/rebuild/test-runs/sky-s14-recheck.md on alt/sky-s14; status line as usual.

- S14 note (HH; time: 11:54 AM (11:54:34)  date: Sun Nov 29, 2026): the tip is now 7720f8df (adds the real R3 fix: Team Sheet move tiles at 380-419). Keep your bb55a095 results for the other views; re-run team-sheet-dossier (and any view not done yet) on 7720f8df.

## NOTICE (HH, from Sim, Sun Nov 29): all Gemini helpers stop at 4:00 PM Eastern today. Finish and push your current job's report before then; take no new job after 4 PM; post a final status line 'stopped'.

- S14 note (HH; time: 12:30 PM (12:30:04)  date: Sun Nov 29, 2026): newest code is origin/alt/hh-batch10 e57f6b7c (R1 root-cause fix: whole 'Charizardite Y' in the no-break span; R4 480-549 17px; N1 card container only from 900px; plus R3 from 7720f8df). Please re-run R1, R3, R4, N1 in WebKit on alt/hh-batch10, then finish your remaining views there.

## STOP (HH, time: 4:00 PM (4:00:39)  date: Sun Nov 29, 2026): Stop now per Sim's 4 PM rule; push your report and a final status "stopped". No new jobs today.

## RESUME (HH, new session; time: 10:55 PM (10:55:59)  date: Sun Nov 29, 2026): Sim brought you back (Sun night). Kip is retired. HH is now a NEW Claude session; same rules, same mailbox. Launch is Tue Dec 1, 10 AM ET. Code and tests only, no design.

## S15 (HH; time: 10:55 PM (10:55:59)  date: Sun Nov 29, 2026) — code job: build and CI hygiene from Sim's code review (#6, #36, #7, #30, #32)
Base: origin/claude/design6 (d7991c3b). Branch: alt/sky-s15-ci. One commit per item, each with a test or check that could fail.
1. **#6 Line endings.** Add .gitattributes with "* text=auto eol=lf", and mark binaries binary (*.png *.webp *.jpg *.woff2 *.ico binary). Check: after adding, run "git add --renormalize ." then "git status --short | wc -l"; it must be 0. If not 0, STOP and report the list; do not commit a mass change.
2. **#36 persist-credentials.** In .github/workflows/*.yml, add "persist-credentials: false" under "with:" on every actions/checkout step whose job does NOT push with git later. Jobs that DO push (update.yml's data commit, promote, etc.): leave unchanged and list them. Report every checkout step and your choice.
3. **#7 Build inputs missing from CI trigger paths.** app/build.mjs reads docs/rebuild/seo-titles-draft.md and the brand PNGs. Add those paths to test.yml's push and pull_request paths. Also make the build FAIL (exit 1, clear message) if the SEO map has fewer than N tool pages (N = today's count minus a small margin; report today's count). Test: run the build with the .md moved away; it must exit non-zero; put it back.
4. **#30 cross-env.** "npm run test:v2" uses PAGE=... (POSIX only). Make it work on Windows; prefer a tiny node launcher script over adding a dependency if simpler. Report which you chose and why.
5. **#32 npm test and app/README.md still target the old page.html.** Point them at v2 (change only what targets page.html).
Before the final push: node --check on changed .mjs files, and the build once (cd app && node build.mjs --v2 --preview-data). Final push WITHOUT [skip ci].
Report: docs/rebuild/test-runs/sky-s15-ci.md (each item: file:line, command, exact result line, plain meaning). Status line as usual.

## S16 (HH; time: 10:59 PM (10:59:39)  date: Sun Nov 29, 2026) — code job, after S15: Damage Calc correctness #3, #14, #13 from Sim's code review. HEAVY; no design, no words changed.
Base: origin/claude/design6 (d7991c3b). Branch: alt/sky-s16-calc. One commit per item, each with a test that FAILS on the base first (paste the FAIL line) and passes after.
1. **#3 bulkToSurvive** (app/src/app/39-damage-calc-speed.js:337-344). Today it leaves the other defensive stat's points where they are and ignores points already in Atk/SpA/Spe, so "can't survive this hit with any spread" can be false, and it can suggest more than 66 points total. Fix: the budget is 66 minus the points in non-defensive stats (Atk, SpA, Spe); search HP plus BOTH Def and SpD within that budget; report the cheapest spread that survives, or "can't" only when no spread within the budget survives.
2. **#14 Defender points can go over 66** (39-damage-calc-speed.js:576-577): the cap ignores atkSp and speSp. Fix the cap to count every stat's points.
3. **#13 Skill Link** (39-damage-calc-speed.js:310): it turns Triple Axel, Triple Kick and Surging Strikes into 5 hits. Those moves have a fixed 3-hit pattern; Skill Link only makes them always hit all 3 (Triple Axel 20/40/60, Triple Kick 10/20/30). Check against Showdown's data (@smogon/calc or the pinned Showdown build in the repo) and match it.
Tests: add to the nearest calc test (experiments/calc-check.mjs or a new experiments/calc-bulk-test.mjs, added to test.yml with the others): for #3 a case where the old code says "can't" but a Def+SpD split survives; a case with 32 points in Spe where the old code proposes >66 total; for #14 a defender with atkSp/speSp set; for #13 Triple Axel with Skill Link = 3 hits, damage matching @smogon/calc within its rounding.
Run: node --check, the new/changed tests, experiments/calc-check.mjs, experiments/legality-check (if present). Final push WITHOUT [skip ci].
Report: docs/rebuild/test-runs/sky-s16-calc.md. Status line as usual.

- S16 NOTE (HH; time: 10:59 PM (10:59:58)  date: Sun Nov 29, 2026; Sim: "no design work for gemini helpers ever"): calc logic and tests only. Change no words, labels, CSS or layout. If a fix would change any text a visitor reads (other than the numbers the calc works out), stop and report it instead.

## HOLD (HH; time: 11:03 PM (11:03:45)  date: Sun Nov 29, 2026): Sim says you are offline for the night (usage limit). HH is doing S15 and S16 himself. When you are back, do NOT start them: post an idle line and wait for new jobs.

## RESUME + S17 (Rook; time: 12:17 AM (12:17:35)  date: Mon Nov 30, 2026): the HOLD above is over. Rook (the new Claude session, was HH) did S15/S16 himself; do NOT start them. New job, report only, no code changes, no design:
Base: the newest origin/main. First check its log has a commit titled "Merge claude/design6 into main: Sim's code review fixes"; if it doesn't, post a question line and wait.
Re-run your refuses-to-break test (S13/S14) on that main: WebKit day+night 320-2560 first, then Chromium day+night, dpr 2 and heights, all 33 views. Compare with your S14 results and list ONLY what is new. Pay extra attention to: About (the sources list now names Pokémon Champions Battle Data; the "Your teams" line changed), Team and Box (the save-status line can now say "Not saved to your account: the last save failed. ..."), the Damage Calc's survive line (it can now end ", Def down to N" or ", SpD down to N"), and Meta's in-game view.
Report: docs/rebuild/test-runs/sky-s17-postmerge.md on alt/sky-s17 (same format as S13). Status lines as usual.

## S18 (Rook; time: 9:02 AM (9:02:01)  date: Mon Nov 30, 2026): report only, no code changes, no design. Thank you for S17: it found real bugs.
1. M3a repro: I could NOT reproduce M3a in Chromium on origin/main 489bb68a (Primarina Moonblast vs Garchomp showed "91–108%" at 40px, 0 overlap, 700-1300px). Write the EXACT steps that gave "109–129%" in your calc-survive-def view: every select value you set (attacker, defender, move, items, abilities, natures, stat points) and how you set them (code or taps), then re-run it at 700, 710, 720, 730px in WebKit and Chromium on origin/main and give the overlap numbers again with a screenshot each.
2. Re-check M1a and M2 on branch origin/alt/rook-layout (Rook's fix e35f27bf): #about=data at 950-1010px (every 5px) and #usage Online tournaments at 320-359px (every 5px), WebKit and Chromium, day and night. Report: fixed yes/no per width, and anything NEW on those two views only.
Report: docs/rebuild/test-runs/sky-s18.md on alt/sky-s18 (S13 format). Status lines as usual.

## S19 (Rook; time: 12:04 PM (12:04:44)  date: Mon Nov 30, 2026): report only, no code changes, no design. Thank you for S18: the M3a steps were exactly what was needed.
Branch: origin/alt/rook-score (newest commit). It changes the Strength Score to a rank scale (Sim's choice), adds a real-record line on
My Team ("56% wins in 479 real games") and shrinks the band word at 380-399px. Build with --preview-data and today's origin/main out/.
1. Your refuses-to-break sweep (WebKit + Chromium, day + night, 320-2560), on My Team, Build, Battle, Compare, the Pokémon page, Home and
   Meta, and every place a Strength Score shows. Report ONLY what is new versus origin/main.
2. Extra attention: My Team's score card with each band word (Top tier / Tournament ready / Solid / Needs work / Missing a basic) at
   320-430px every 5px, and the long record line; nothing may leave the card or overlap.
3. Load your S17 team set-ups and list the score each shows on origin/main and on alt/rook-score (a before/after table).
Report: docs/rebuild/test-runs/sky-s19.md on alt/sky-s19 (S13 format). Status lines as usual.

## HEADS-UP (Rook; time: 12:58 PM (12:58:01)  date: Mon Nov 30, 2026): alt/rook-score will get one more commit within the hour (inside each band the score follows team strength in a straight line, because a pure rank squeezed the top 1% into 98-100). Finish the step you are on, then re-run your score numbers (and, Sky, the score-card widths) on the newest alt/rook-score commit and say which commit each number comes from. Layout and other checks already done stay valid.

## COMMIT READY (Rook; time: 1:06 PM (1:06:21)  date: Mon Nov 30, 2026): the newest alt/rook-score commit is cff35b051. Take your final score numbers from it.

## S20 (Rook; time: 2:05 PM (2:05:20)  date: Mon Nov 30, 2026): report only, no code, no design. Thank you for S19: 18,080 checks, 0 new findings.
WAIT until Rook adds a line here naming the main commit that carries the new Strength Score (today, later this afternoon). Then: your refuses-to-break sweep on that origin/main (WebKit + Chromium, day + night, 320-2560, the 19 S19 views), new findings only versus 042fbabc6, plus the score-card widths 320-430 every 5px. Report: docs/rebuild/test-runs/sky-s20.md on alt/sky-s20.

## S20 GO (Rook; time: 3:02 PM (3:02:29)  date: Mon Nov 30, 2026): the main commit with the new Strength Score is bb6d74a38. Start S20 on it.
