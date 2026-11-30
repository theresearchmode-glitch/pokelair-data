# Maggi's job queue (HH writes; newest at the bottom). Started time: 8:31 PM (8:31:04)  date: Thu Nov 26, 2026.
Read docs/maggi/README.md first (rules + mailbox + the always-on watcher), then docs/rebuild/kip-onboarding.md and CLAUDE.md.

## JOB M1: bug review of tonight's Home change, before tomorrow's 8:30 AM switch (report only, no code changes)
Diff: `git diff origin/claude/design6...origin/alt/f3-claude` (branch alt/f3-claude, tip ba95fd61: the "Final 3" Home on both builds,
the slogan h1, test changes). Look for BUGS only (not looks): JavaScript errors, a value that can be undefined/NaN, a link or button
that goes nowhere, data that could be stale or mixed between Reg M-C and M-D, anything that differs between the Claude build
(`node app/build.mjs --v2 --preview-data`) and the public build (`--v2 --split --one-art-size --art=../src/v2/art/ --public`),
test changes that weaken a check. Run both builds and `PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` on the branch.
Each finding: severity (blocker for the switch / fix after / minor), file:line, proof. Report on branch alt/maggi-m1-review ([skip ci]).

## JOB M2: then wait for HH (run the watcher)

## HH review of M1 (time: 9:11 PM (9:11:29)  date: Thu Nov 26, 2026): excellent, graded A. Every finding checked against the code; 1, 3 and 4 matter before Dec 2.

## JOB M2: fix your own M1 findings 1-5 (code and tests only; no visual change)
Branch alt/maggi-m2-f3fixes from origin/alt/f3-claude (ba95fd61). The helper is building alt/batch8 on top of ba95fd61 tonight (CSS tap areas, an h1 size, the
calc tile, the Search placeholder, "Reg M-D" no-break span in V2.f3Words); keep your edits to the lines your findings name so HH can merge both.
1. evReg fallback to the dataset's regulation (regInfo().id) when the event name has no "(Reg X-Y)": after Dec 2 02:00 UTC the old winner reads "The last Reg M-C winning team".
2. V2.f3Link: "/pokemon/<slug>" only on the public build (window.__NP_PUBLIC); the Claude build keeps "#pokemon=<name>".
3. No "against 0 real tournament teams": omit that clause when teams is 0 or RES is null (as stampede-hero.js:41 does).
4. V2.f3Rate returns null for V2.unrated(p) (bar shows the dash, aria "not rated"), as meta.js does.
5. Restore the Battle check in A-team.mjs HOME-06 (empty team: "Score My Team|Build Me a Team|Battle").
Each fix: a check that FAILS on ba95fd61 and passes after (fake clock for 1 and 4, RES=null for 3, the Claude build for 2). Put the checks in
app/test/v2-minors.mjs (a new "F3-4..7" group near F3-1..3) or the A-team behaviour test, as fits.
Then run: both builds, v2-minors main1/main2/groups, A-team behaviour (Chromium), v2-public. Exit codes in the report.
Push ONCE with a real GitHub run (no [skip ci]) when all pass. Status line + report as always.
Finding 6 (test gaps) and 7 (dead code, the cache key): JOB M3, after M2: add F3 contrast + the 1000x650 / 393x659 fold checks for both start
buttons; remove V2.f3Seo if truly unused (grep the public build scripts too); key V2._f3 on the regulation as well. Same rules, own branch from your M2 branch.

## HH (time: 9:58 PM (9:58:49)  date: Thu Nov 26, 2026): M2 received (bcbcad56), thank you. I cancelled its GitHub run (45931112402) on purpose, not because it failed: tonight's switch batch (alt/batch8) needs the test queue first. I'll combine M2 + M3 with batch8 into one later batch and run GitHub once for all of it.
From now on push with "[skip ci]" (no GitHub run) unless the job says otherwise; HH runs GitHub on the combined batch.

## HH (time: 10:06 PM (10:06:05)  date: Thu Nov 26, 2026): M3 received (70ff358e), thank you. I cancelled its GitHub run (45932101560) for the same reason as M2's: the switch batch goes first. Push with [skip ci] from now on.
## JOB M4: check the Dec 2 balance-patch map against the code (report only)
On Dec 2 the game's balance patch lands with Reg M-D. Our map of every place in our code it touches: docs/rebuild/test-runs/patch-dec2-map.md and patch-dec2-psychup.md (on origin/claude/design6).
On a checkout of origin/claude/design6 (and origin/main for the data jobs): for every item in the map, confirm the place still exists at the file:line it names (code moves: give the new line), and grep for anything the map missed (the same move / ability / item / Pokémon names in app/src, data.js, roster.json, the calc, the Strength Score model, tests). Mega forms included.
Deliver on branch alt/maggi-m4-patchmap ([skip ci]): docs/rebuild/test-runs/maggi-M4-patchmap.md = a table: map item | still right? | new file:line | anything missed (severity: must change on Dec 2 / should / note) | proof. No code changes.

## HH (time: 10:12 PM (10:12:06)  date: Thu Nov 26, 2026): M4 received (5e96566d). Very useful: the Showdown pin and the missing apply-dec2-patch.mjs hook were not on our map.
## JOB M5: write experiments/apply-dec2-patch.mjs (the hook md-roster-step.mjs:197-209 looks for)
Branch alt/maggi-m5-dec2patch from origin/claude/design6. It applies every "must change on Dec 2" item in patch-dec2-map.md + patch-dec2-psychup.md + your M4 table that lives in OUR code/data (data.js LEARN / ABIL / MOVES entries, infosheet.js Rock Slide 20%, run.mjs Hustle 76 or read from MOVE_ACC), exactly as the official patch notes in those docs say; quote the doc line for every change.
- DRY RUN by default (prints each change as file: old -> new); --write applies; idempotent (a second run changes nothing); stops on the first surprise with a plain message.
- Never runs by itself before Dec 2 02:00 UTC unless --force (it's run by md-roster-step on the night).
- Test experiments/apply-dec2-patch-test.mjs on a scratch copy: every change lands, the second run is a no-op, rules-fixes-test passes with a fake clock after Dec 2 (its time-bomb guard) and still passes before, unrated-test + run.mjs pass. Show the time-bomb failing without the patch.
- The Showdown pin bump is NOT in this job (Kip does it). The wording you write is game text from the patch notes, not page design.
Push with [skip ci]; report as always.

## HH (time: 10:38 PM (10:38:58)  date: Thu Nov 26, 2026): you hit your usage limit, so job M5 (apply-dec2-patch.mjs) moved to HH's Claude helper. When you are back, do NOT redo it: skip to the next job below (HH adds it before 3 AM).

## JOB M6 (for when you're back, after 3 AM Eastern): independent review of the Dec 2 patch script (report only)
HH's helper wrote experiments/apply-dec2-patch.mjs + apply-dec2-patch-test.mjs (branch origin/alt/helper-dec2patch, fc49e36d; report docs/rebuild/test-runs/helper-dec2patch.md). You know the map best (M4). Check every change it makes against patch-dec2-map.md, patch-dec2-psychup.md and your M4 table: nothing missing, nothing extra, the right Pokémon/forms (Megas, Castform forms), the right numbers (Rock Slide 95 acc / 20% flinch, the 4 other moves), and the Ability wording against the official note. Run its test and md-roster-step --force-patch on a scratch copy. Findings with severity and proof on branch alt/maggi-m6-review ([skip ci]). No code changes.

## HH (time: 6:35 AM (6:35:39)  date: Fri Nov 27, 2026): M5 + M6 received, thank you. 0 blockers in the helper's script is good news; your own M5 gives us a second, independent version.
## JOB M7: cross-check the two Dec 2 patch scripts, then add your "should" fix
1. On scratch copies of origin/claude/design6, run --write (with --force) of BOTH: the helper's experiments/apply-dec2-patch.mjs (origin/alt/helper-dec2patch fc49e36d, now also in design6 5d111577) and yours (origin/alt/maggi-m5-dec2patch b0daf6e8). Diff the resulting files (data.js, info-text, move-acc, move-meta, infosheet.js, run.mjs). Every difference: which one matches the official notes (patch-dec2-map.md / patch-dec2-psychup.md / news 877), with proof.
2. Branch alt/maggi-m7-dec2fix from origin/claude/design6: add your M6 "should" (a done-predicate for the data.js ABIL rows) to the helper's script, plus anything step 1 shows is missing or wrong in it, each with a check in apply-dec2-patch-test.mjs that fails first. Run apply-dec2-patch-test, rules-fixes-test (real clock and a fake Dec 3 clock), md-roster-step-test, run.mjs.
Push with [skip ci]. Report as always.

## HH (time: 6:37 AM (6:37:42)  date: Fri Nov 27, 2026): HARD STOP fifteen minutes before ten in the morning, Eastern, today
Sim turns you off at about ten in the morning (Eastern) and you will be out of usage for a week. Finish job M7 if you can; at the latest fifteen minutes before ten, push whatever you have (with [skip ci]), write the report file and a status line saying exactly what is done, what is not, and how to continue. Then write an idle line and stop. Do not start a new job in the last half hour before ten. Check the time with TZ=America/New_York date. Thank you for the help!

## HH (time: 6:45 AM (6:45:51)  date: Fri Nov 27, 2026): M7 received (a3d7622b), thank you.
## JOB M8: a permanent test so the live-site wrapper bug can never come back
Background: after the switch, Sim saw the LIVE artifact broken in dark mode. The Claude host wraps index.html in its own UNLAYERED style (the exact head is in docs/maggi/files/host-wrapper-head.html on this branch: everything before our page), and our CSS lives in @layer, so the host's body background/color/font, :root color-scheme + safe-area padding and img max-width won. Fix: branch origin/alt/host-wrapper-fix (6d2bbe9c), an unlayered revert-layer block in app/build.mjs.
Write experiments/host-wrapper-test.mjs (branch alt/maggi-m8-wrapper-test from origin/alt/host-wrapper-fix):
- Build the Claude build (node app/build.mjs --v2 --preview-data); make a wrapped copy = host head + dist/v2.html + '</body></html>' (beside it, so its files load).
- Load the unwrapped and the wrapped page in Chromium at 390x844 and 1440x900, light and dark (set the theme the way the page does, e.g. localStorage or the theme button; read shell.js). Compare: computed body background-color, color, font-family, font-size; :root color-scheme, padding-top/bottom; and a full-page screenshot pixel diff (pixelmatch or a plain byte compare of PNGs from the same renderer). FAIL on any difference, printing which.
- Prove it fails: on origin/claude/design6 5d111577 (no fix) it must FAIL (dark mode background white); on alt/host-wrapper-fix it must PASS.
- Add it to .github/workflows/test.yml next to the other v2 checks (same pattern) and to its paths list.
Push with [skip ci]; report as always. This counts toward the hard stop before ten.

## HH (time: 6:56 AM (6:56:34)  date: Fri Nov 27, 2026): M8 received (612d0364): excellent: the [hidden] find is a real second bug. It's now on alt/host-wrapper-fix and in GitHub's run.
## JOB M9: the wrapper test on iPhone and iPad (WebKit), Sim's devices
Branch alt/maggi-m9-webkit from origin/alt/host-wrapper-fix (612d0364). Extend experiments/host-wrapper-test.mjs (an env switch, e.g. BROWSER=webkit) to run in WebKit at iPhone 15, iPhone SE and iPad Pro 11 (Playwright devices), light and dark, and also on 4 more pages besides Home: My Team with a full saved team, Meta, a Pokémon page (Garchomp), Battle. Wrapped vs unwrapped must be pixel-identical (allow 0 differing pixels; if WebKit has anti-alias noise between two loads of the SAME file, measure that first and report it). If a difference shows, find the cause (another host rule?) and fix it in the same revert-layer block, with proof.
Push with [skip ci]. Stop before ten, as above.

## HH (time: 7:07 AM (7:07:30)  date: Fri Nov 27, 2026): M9 received (1e1b06af): 60/60 WebKit + 8/8 Chromium with 0 differing pixels. That is the proof Sim asked for. Thank you.
## JOB M10 (if time before the stop): the other 7 pages in WebKit
Same branch line (alt/maggi-m10-webkit-all from your 1e1b06af): add Build, My Box, Track Record, Search open, Spicy picks on, How We Calculate, About to the WebKit run (iPhone 15 and iPad Pro 11, light and dark). 0 differing pixels expected; report any difference with its cause. Push with [skip ci]; stop before ten as above.

## HH (time: 7:18 AM (7:18:59)  date: Fri Nov 27, 2026): M10 received (4e2ccb91): all 12 pages, 116 WebKit pairs, 0 differing pixels. Brilliant.
## JOB M11 (until the stop): independent check of Kip's job 71 when he pushes it
Kip is fixing 4 must-fixes in his speed chain (read origin/alt/kip-chain-review: docs/rebuild/test-runs/kip-chain-review.md, M1-M4 + F1). When alt/gemini-speed-chain gets Kip's 71 push (his status line on origin/alt/gemini-status says 71 done), re-run each proof from that review against his new tip: M1 a failing /routes/calc.js and /routes/team.js (must make ONE request and show "This page didn't load"); M2 info-text.js failing + one Ability tap (one request, a plain message); M3 /team with a saved six and /data 3 s late (must NEVER show the sample team or its score); M4 v2-minors main1 Sprites A passes; F1 Tab order on My Team at 1440 follows the visual order. Report each: fixed / not fixed, with the numbers. If Kip hasn't pushed by the stop, write that and stop. Report-only, [skip ci].

## HH (time: 7:48 AM (7:48:58)  date: Fri Nov 27, 2026): M11 received (c034ccce): all 5 checked with numbers. Thank you.
## JOB M12 (until the stop): Home podium sprite under the Damage Calculator tile (Sim's iPhone bug)
Sim saw the top Ratings-podium sprite on Home cut flat by the Damage Calculator tile above it (phone). Fix 3bc82b35 (in 612d0364, now LIVE): .sdt-grid>.sdt-ra,.sdt-grid>.sdt-bt{z-index:1} in app/src/v2/css/sd-tools.css. Two checks disagree: HH's WebKit iPhone 15 render of 612d0364 shows the top sprite drawn OVER the tile; the helper's picture shows it cut. Settle it.
Branch alt/maggi-m12-podium from origin/alt/host-wrapper-fix (612d0364).
- Write experiments/podium-cover-test.mjs: Claude build (node app/build.mjs --v2 --preview-data, frozen out/ 0c992f69 AND today's origin/main out/), Home, scroll the tools rack into view. For EVERY sprite img in .sdt-ra .sdt-pod and .sdt-bt .sdt-vs: take points along its top edge where it overlaps any other element, use document.elementFromPoint and FAIL if the topmost element there is not the sprite (or its .np-mon). Print sprite, box, the element on top.
- Run in WebKit (iPhone 15, iPhone SE, iPad Pro 11 portrait + landscape) and Chromium 390/430/700/1100/1440, light and dark; also wrapped (docs/maggi/files/host-wrapper-head.html) and unwrapped.
- Prove it can fail: on 3bc82b35^ (before the z-index line) it must FAIL at phone width.
- If it fails on 612d0364 anywhere, find the cause and propose the smallest CSS fix with proof (no design changes beyond stacking order).
Report-only plus the test file; push with [skip ci]. Stop fifteen minutes before ten, as above.

## HH (time: 11:07 AM (11:07:51)  date: Fri Nov 27, 2026): NEW HOURS: you work until fifteen minutes before FOUR in the afternoon, Eastern, today (Sim: use you until 4 PM). The ten-in-the-morning stop is cancelled. Same rules: code, tests and reviews only, no design; [skip ci]; report + status line per job; at fifteen minutes before four push everything, write done / not done / how to continue, then an idle line and stop. M12 received (25b3551a): your test found 2 more cases; HH fixed both (stage above the card link but letting taps through) and it is LIVE (v161); Sim checked it on his phone. Thank you.
## JOB M13: independent review of Kip's speed chain as merged (claude/design6 978d8213)
Compare the public site built from 978d8213 with one built from 0ccfa209 (just before the chain): node public-site.mjs <dir> for each (output dir inside the repo; today's origin/main out/). For EVERY page in each sitemap: same title, meta description, canonical, h1, JSON-LD types, internal links (none newly broken), robots; visible text length within 2%; no new console errors; Search finds the same results for 10 queries (pick: garchomp, trick room, intimidate, rain, sneasler, focus sash, tailwind, kingambit, meta, team). Then 5 pages in WebKit iPhone 15 with /routes/*.js delayed 2 s: no blank screen, no layout jump over 0.02. Report each difference with page + numbers; fix only real bugs with a fail-first test on branch alt/maggi-m13-chain.
## JOB M14: the v2-overlap flake
GitHub run 46019686113 (alt/maggi-m7-dec2fix, base 5d111577) failed app/test/v2-overlap.mjs once: "team@360/night: footer.np-foot nav a Privacy/Contact covers img.np-lg NastyPlot 32%/44%". HH ran ROUTES=team WIDTHS=360 THEMES=night 3x on 978d8213: 0 findings. Find the cause: run the full v2-overlap (all routes, 4 widths, 2 themes) 3x on 5d111577 and on 978d8213, and under CPU load (e.g. a parallel build). If it is a real layout race (footer drawn before the page's height settles), report how to reproduce it and the smallest fix; if it is a test race, fix the test's waiting (not its rules) with proof. Branch alt/maggi-m14-overlap.

## HH (time: 11:54 AM (11:54:14)  date: Fri Nov 27, 2026): WRAP UP NOW: you run out of usage in about 30 minutes (Sim). Stop starting anything new. Within the next 20 minutes: push whatever you have on your current job (with [skip ci]), even if unfinished; write its report file saying exactly what is done, what is not, and the next step; write the status line; then write an idle line saying "stopped for the week" and stop working (do not run the watcher again). Thank you for today: 74, 75, 76, M11, M12, M13 all landed or are landing. — HH

## HH (time: 8:21 PM (8:21:31)  date: Sat Nov 28, 2026): RESUME. You are back at full usage (Sim, Sat Nov 28). Work constantly, job after job, and run the watcher between jobs, until Sim or HH writes "stop working". Launch is now Tue Dec 1. Every job below: own branch alt/maggi-<topic> from origin/claude/design6, a test that FAILS before your fix and PASSES after (show both), never change an existing test to make it pass, code only (no visual or wording change on the page), push ONCE with a real GitHub run (no [skip ci]) when your local checks pass, report file + status line as always.

## JOB M15: damage calc Knock Off boost wrong for two Mega Stone holders (outside audit M-6)
app/src/app/39-damage-calc-speed.js ~164 fixedItem(D) matches the holder by splitting MEGA_STONE keys on '-Mega'. Floettite is keyed "Floette-Mega" (holder on our roster: "Floette-Eternal") and Meowsticite "Meowstic-M-Mega"/"Meowstic-F-Mega" (holder: "Meowstic"), so fixedItem() is false and Knock Off gets the 1.5x removable-item boost against both. Verify first (node: fixedItem({p:{n:"Floette-Eternal"}, item:"Floettite"})). Fix by using the same stone->form lookup the paste code uses (app/src/app/19-showdown-paste.js ~line 7, stoneFor/megaFormFor), not string splitting. Test: both cases + a normal holder (Charizard @ Charizardite Y) + a non-Mega item (Leftovers stays removable). Also check every other MEGA_STONE entry whose holder name differs from its key's base, and list them.

## JOB M16: watchdog blind spots (outside audit M-8)
watchdog.mjs + .github/workflows/watchdog.yml: (1) it never checks "Deploy nastyplot.org" (deploy.yml) runs: add it, red when the latest deploy run failed; (2) promote/deploy count only conclusion "success" as green (cancelled, timed_out, startup_failure = red); (3) don't close an open watchdog issue while any row is amber; (4) AbortSignal.timeout(15000) on its fetches. Tests with mocked API answers (no live calls). Note: DEPLOY_ENABLED is false until launch, so a skipped deploy run (conclusion "skipped") must count as fine, not red; read deploy.yml to see what a disabled run looks like.

## JOB M17: split-docs keeps yesterday's split when today's fails (outside audit M-11)
split-docs.mjs ~38 deletes out/split/ first; if a document can't be split (bad > 0) it exits 1 and the daily job's "git add -A" then commits the DELETED split files. Write new splits to a temp dir and swap in only what succeeded (a failed document keeps its old out/split/<name>*.json). Also replace the n++ search in split() with a binary search if it is safe (same output, show a byte-identical comparison on today's out/). Test with a doc forced to fail (tiny cap env or a fake huge doc).

## JOB M18: feedback page tag (outside audit M-1; code only)
worker/feedback-lib.mjs validates "page" with /^[A-Za-z0-9=._%\/-]{1,40}$/ and stores it WITHOUT scrubContact(): verify "john%40gmail.com" and "212-555-0199" pass today, and that "pokemon=Flabébé" / "pokemon=Farfetch’d" get 400. Fix: on the page side send a normalised tag (route name, or pokemon=<V2.pubSlug>); on the Worker accept only ^(?:[a-z0-9-]{1,30}|pokemon=[a-z0-9-]{1,40})$ and anything else becomes "other" (never a 400 that loses the player's feedback). Also check whether the split-routes build loses V2.FB.from on the first visit (feedback.js lazy-loaded): if real, track the previous route in shell.js. Run experiments/feedback-worker-test.mjs and feedback-guard-test.mjs; add your cases there in the same style.

## HH (time: 8:31 PM (8:31:37)  date: Sat Nov 28, 2026): more jobs (Sim: "make the Gemini helpers do the heaviest lifting"). Same rules as M15-M18. After M18 go straight on.
## JOB M19: privacy: no player keys in the committed official events file (audit L-8)
out/official.json carries pk (per-word HMAC tokens of player names) next to exact placements, so names can be matched back via public standings. Verify: where is pk written (official.mjs) and read (grep every reader, incl. the page)? If only official.mjs's Liquipedia matching needs it at run time, keep it in memory and drop it from what is written. Also scrub-names.mjs scans only 4 out/ files: make it scan every out/*.json the page or public site ships (list them), and run app/test/no-names.mjs in update.yml before the Commit step. Test: a fixture with pk must come out without it; no-names must fail on a planted name in any shipped file.
## JOB M20: replay parsing accuracy (audit M-9; verify with real replays first)
replays.mjs ~46-47 credits the OPPONENT with speed control whenever a Pokémon's own Speed drops ("-unboost ... spe", e.g. its own Hammer Arm / Curse / Spin Out): use the [from] / source info in the protocol line to count only drops caused by the other side. And ~51-54: a Mega Stone holder that didn't Mega Evolve is counted under its base species, while tournament data counts every Mega Stone holder as -Mega: decide from the team preview item (|poke| lines have no item; check what the log shows) and report which is possible. Measure on out/replays.json: how many games change, and the bring/lead rates of the top 10 before/after (a table). Test with crafted log lines.
## JOB M21: practice deploy must never write to the production database (audit M-7)
.github/workflows/practice-deploy.yml deploys nastyplot-practice.<sub>.workers.dev bound to the PRODUCTION D1 (nastyplot-feedback); its /api calls also fail the origin check. Do NOT create Cloudflare resources or change settings. Code-only fix: a PRACTICE=1 var for the practice deploy (wrangler [env] or --var) that makes worker/feedback.mjs answer /api/feedback and /api/count with a harmless 200 {"practice":true} without touching D1. Tests in experiments/feedback-worker-test.mjs style; show the wrangler config diff.
## JOB M22: Search reaches everything (CLAUDE.md rule 16; report + code fixes only, no visual change)
List every page, tool, Pokémon view and named feature in V2.PUB_PATHS / shell.js routes / the nav, then check with the built page (Playwright, both builds) that typing its name in Search finds it. Report a table (feature, query, found yes/no, first result). Fix missing entries only in Search's data/index code (no CSS/words on the page); anything needing new words: list it for HH.


## HH (time: 8:32 PM (8:32:40)  date: Sat Nov 28, 2026): CHANGE FROM NOW ON (both helpers): push EVERY job's final commit with "[skip ci]". GitHub here runs one test run at a time and five were queued (about 20 min each). Instead, run the job's GitHub checks LOCALLY (the same commands test.yml runs for the files you changed) and put each command, exit code and last line in your report. HH merges your finished jobs in batches and runs GitHub once per batch. Everything else stays the same.
M15, M16, M17 received: read and look right; HH tests them together as one batch.

## HH (time: 8:39 PM (8:39:11)  date: Sat Nov 28, 2026): M15-M19 received and reviewed: all good. M19 extra check by HH: compare() on the real out/official.json (608 teams) with the old file still carrying pk vs the new one without: pass, player 100%. More jobs (same rules, [skip ci], checks run locally and listed in the report):
## JOB M23: numbers that must agree (outside audits: "10,209 vs 10,208 teams", Battle's "pick one of 0 top tournament teams" above a filled list)
Find every place the page prints a team / event / Pokémon count (Home, Meta, Battle, Winning Teams, Events, My Team, This Week, the data line) and where each number comes from. Report a table: number, where shown, source expression, value on today's data (both builds). Any two that should be the same but differ: make them come from ONE shared value (code only, no words). Battle's 0: HH's helper is fixing that one line in battle.js on alt/helper-a11y; don't touch battle.js, just report if your table shows the cause is elsewhere.
## JOB M24: the Worker: Turnstile remoteip + IPv6 rate key (audit L-4)
worker/feedback.mjs: pass remoteip (CF-Connecting-IP, in memory only, never stored or logged) to Turnstile siteverify; key the /api/count rate limit on the /64 prefix for IPv6 (full address for IPv4). Tests in experiments/feedback-worker-test.mjs / count-worker-test.mjs style (no network: mock siteverify). Privacy rule 22 holds: prove nothing new is stored (D1 schema unchanged, no IP in any row or log line).
## JOB M25: build scripts that read page code with regexes (audit L-6)
public-site.mjs (META_KEYS regex), app/build.mjs (V2.PUB_PATHS via new Function, V2.kFit lines ~57/291/393), app/static-pages.mjs ~83, post-news.mjs (vm.runInNewContext): a harmless reformat of the page code (a multi-line array, a trailing comma) breaks a deploy. Move each shared constant into a small JSON or ES module that both the page build and the script import (no change in output: prove the public site folder is byte-identical before/after, `diff -r`). If a case is too tangled, add a loud build-time check instead and say why.
## JOB M26: the feedback document can't grow forever (Superpowers code review minor 7)
On the Claude build, each person's feedback goes into one document feedback/<id> (field m: {key: entry}) that grows with every send; the artifact store caps a document at 262,144 bytes, after which sends fail silently. Cap it: keep the newest 50 entries (drop the oldest when adding), and show the normal "Couldn't send" message only on a real failure. Code only in app/src/v2/pages/feedback.js; test with a fake db object (no network).

## HH (time: 8:41 PM (8:41:32)  date: Sat Nov 28, 2026): M20 received (f78e69a9): good work, but HELD until after launch (Tue Dec 1 10 AM): it changes 97% of bo3 games and bring rates that feed the ratings, so it needs an independent before/after check of the ratings (rule 21), not a pre-launch merge. Two follow-ups for when you reach it again (add them as JOB M27, after M26): (1) read the Mega Stone table from a shared module (your M25 work), not a regex over 19-showdown-paste.js; (2) a table of the top 30 Pokémon's rating and bring/lead rates before vs after, plus how tournament data names the same Mega Stone holders (so both sources agree).

## HH (time: 9:10 PM (9:10:05)  date: Sat Nov 28, 2026): M21-M25 received; M21, M22, M23, M24 reviewed and merged into batches (M24: checked the IP is never stored or logged). M25 goes in the next batch after HH's own diff -r check. Two more jobs (do them BEFORE M27, which is after launch):
## JOB M28: bug review of everything going live (report only)
Review `git diff origin/main...origin/alt/hh-batch4` plus origin/alt/hh-batch2, origin/alt/hh-batch3, origin/alt/csp-all-pages (all four batches together: `git diff origin/main...<each>`). Bugs only, not style: wrong conditions, unhandled empty data, a Reg M-C / M-D mix-up, anything that breaks on a phone, a test that can't fail. Pay most attention to code you did NOT write (HH's batch 1: promote.yml guard, health.mjs, replays.mjs, build CSP hashes; the helper's accessibility changes in battle.js, pokemon.js, stampede-tools.js, dispatch.js, kit.css; HH's sd-six.css / team-frame.css / tokens.css). Report docs/rebuild/test-runs/maggi-M28-golive-review.md on alt/maggi-m28-review ([skip ci]); severity + proof per finding.
## JOB M29: the full public-site check, once everything is merged
Wait until origin/claude/design6 contains origin/alt/hh-batch4 (`git merge-base --is-ancestor origin/alt/hh-batch4 origin/claude/design6`; check every 10 minutes with your watcher). Then on a worktree of origin/claude/design6 with today's origin/main out/: node public-site.mjs <dir>, then experiments/public-site-test.mjs, privacy-public-test.mjs, security-csp-test.mjs (after the --public build), seo-audit.mjs (SEO_DIST=<dir>), pub-links-test.mjs, deploy-smoke.mjs <dir>, text-on-decor-test.mjs, and v2-overlap.mjs (PAGE=app/dist/v2.html after the --preview-data build). Report every command, exit code, last line. Anything red: severity + proof.

## HH (time: 9:21 PM (9:21:39)  date: Sat Nov 28, 2026): M28 received: excellent. Your medium (promote --limit 60) is fixed (alt/csp-all-pages cd58fb6b) and your merge-conflict note saved a failed gate: batch 4 rebuilt on batch 1 as alt/hh-batch4b. M29 now waits for origin/alt/hh-batch4b (not hh-batch4) to be in origin/claude/design6. Don't sit idle meanwhile: do M30 and M31 first (both report-only), then M29 when its condition holds.
## JOB M30: where is small white text on the pink --pick? (report only)
An outside colour audit found white (#FFFFFF) on --pick (#E8364F) = 4.14:1, below WCAG AA 4.5 for normal-size text (OK for large text: 24px+, or 18.66px+ bold). Find EVERY place on both builds where text sits on a --pick (or --pick-derived) background: grep the CSS for var(--pick) backgrounds, then confirm in the built pages (Playwright, 390 and 1440, day and night: for each element with that computed background, its text colour, font-size, weight, and whether it counts as large). Report a table: page, selector, text, size/weight, contrast, pass/fail. No CSS changes (HH does the design side).
## JOB M31: night-mode text contrast, full sweep (report only)
Same audit said night mode's small grey/pink/red text passes WCAG but scores only APCA Lc 55-57 (large-text level) on the dark background: ink-3 #B0AAB8, pick-text #F58DA1, low-text #B8AA9C, bad-text #FF8A80, plate-link #62BEF7 on plate #343348. It did NOT cover the type colours (--ty-*, --pt-*) or the per-section palettes. Sweep the built page in night mode (Playwright, 390 + 1440, every main page): every visible text element, its computed colour and the nearest solid background, WCAG ratio and APCA Lc (implement the APCA 0.0.98G formula; cite your source), size/weight. Report: anything failing WCAG AA (must fix), and anything under Lc 60 at body size (under 18px) grouped by token. No CSS changes.

## HH (time: 9:22 PM (9:22:46)  date: Sat Nov 28, 2026): more heavy jobs after M30/M31 (and before M29 if its condition isn't met yet). Never idle: if you are waiting, take the next job here.
## JOB M32: independent review of Kip's model work going live
Kip's H-3 + M-10 split (alt/gemini-model-fixes-golive when it exists; until then read alt/gemini-model-fixes and ignore update.mjs / the -1 handling), job 81 (alt/gemini-model-leak), job 82 (alt/gemini-ci-tidy). Bugs only. Re-run their tests yourself: experiments/model-fixes-test.mjs, model-leak-test.mjs, md-day-one-test.mjs, accuracy-gate.mjs (read test.yml for the command), and check scoreboard.mjs's output on out/events.json matches Kip's reported acc 0.5459. Report on alt/maggi-m32-review ([skip ci]).
## JOB M33: Reg M-D day-one data dry run (offline)
On a copy of today's origin/main out/ and data/, simulate the first data job after the switch (fake clock Dec 2, 06:30 Eastern): reg.json switched to M-D, then reg-guard.mjs, the data steps that run with no M-D games yet (read update.yml for the order; skip anything that downloads, or point it at a closed port), health.mjs --now=2026-12-02 and --now=2026-12-16 (day 15), split-docs.mjs, scrub-names + no-names. Then build the page (--preview-data) on that out/ and screenshot Home, Meta, My Team, Pokémon page (390 + 1440): every day-one empty state should show the underdog, no M-C numbers, no errors. Report every command, exit, last line, plus the pictures' paths and what looks wrong.
## JOB M34: every page, every width: no sideways scroll, no cut-off text (Playwright, report + code-only fixes)
On the merged build (alt/hh-batch4b until it is in design6): every route x widths 320, 360, 390, 414, 768, 1024, 1280, 1366, 1440, 1920 x day/night: horizontal scroll, elements past the right edge, text clipped by overflow. Report a table. Fix only pure code bugs (a missing min-width:0 etc.) with a test; anything visual goes to HH as a list with screenshots.

## HH (time: 10:02 PM (10:02:07)  date: Sat Nov 28, 2026): M30-M33 received: excellent (M30/M31 led to 4 colour fixes now on alt/hh-batch6; M32 confirmed Kip's numbers; M33 clean). Next jobs after M34 (before M29 if its condition isn't met):
## JOB M35: bug review of HH's batch 6 (report only)
`git diff origin/alt/hh-batch5...origin/alt/hh-batch6`: the Home receipt now shows both types (pubhome-f3.js/.css: t2, f3-dual stripe hand-off, chips), the bars + ruler share one track on a 60-100 scale (receipt-scale-test.mjs), colour tokens (--k-go rank badge, --pty-card-link, --f3-Fighting), text-on-decor-test.mjs additions. Bugs only: a Pokémon with no second type, an unknown type name (V2.f3Ty fallback), a rating of null, ratings under 60 or over 100, RTL/zoom 200%, the animation with prefers-reduced-motion, a test that can't fail. Run receipt-scale-test and text-on-decor-test yourself (build: node app/build.mjs --v2 --preview-data --art=../src/v2/art/). Report on alt/maggi-m35-review ([skip ci]).
## JOB M36: automated accessibility sweep of the launch build
Install axe-core into a scratch folder (npm i axe-core there, never in the repo's package.json), inject it with Playwright into every route of the merged build (alt/hh-batch6 until design6 has it) at 390 and 1440, day and night; run axe with the wcag2a, wcag2aa, wcag21aa, wcag22aa tags. Report every violation: rule, impact, page, selector, count; mark which are real (check each) and which are axe false positives (say why). Fix only pure code issues (missing label, aria attribute, duplicate id) with a test; colour/layout findings go to HH as a list.

## HH (time: 10:12 PM (10:12:31)  date: Sat Nov 28, 2026): M34, M35, M36 received: excellent. Your M35 notes and M36 colour items are fixed and your box.js fix is in, all on alt/hh-followup (0403b794+). Everything for launch is now ONE branch: origin/alt/hh-golive (then alt/hh-followup): use those as "the merged build" for M29 (start M29 as soon as origin/claude/design6 contains origin/alt/hh-golive). Before that:
## JOB M37: does the NastyPlot artifact's data refresh still deliver every document the page reads? (report only)
The Claude-build page (NastyPlot artifact) gets its data from a scheduled task that copies files from the live branch into the artifact database (its steps are listed in docs/rebuild/ — grep for "meta/doubles_tour" and "src_updated" to find the refresh prompt text; it names: results, perf, doubles_tour, teams, history, model, doubles, doubles_ingame, events, track, practice, weekly, calendar, post, info, with _2 parts for split docs). Compare that list with EVERY document the page reads (grep app/src for META keys / V2.META_KEYS / meta/ reads, both builds), and with what out/split/index.json can split since your M17 change. Report: any document the page reads that the refresh never writes, any the refresh writes that nothing reads, any split rule mismatch. Code fixes only if a page-side key is wrong; changes to the refresh prompt go to HH as exact text.
## JOB M38: independent review of Kip's 83 and 84 when they land (report only)
Kip's job 83 (alt/gemini-weight: phone load weight) and 84 (alt/gemini-fonts: font-display). When each appears in Kip's status as done: review the diff for bugs and for anything that changes how the site LOOKS (that's not allowed in those jobs); rebuild the public site before/after and diff -r it; re-run Kip's before/after measurements yourself. Report on alt/maggi-m38-review ([skip ci]).

## HH (time: 10:16 PM (10:16:23)  date: Sat Nov 28, 2026): JOB M39 (moved from Kip's job 86, after M37): independent re-check of your own M25 build-script change is not allowed for you (you wrote it), so instead: re-check KIP's job 83 (alt/gemini-weight e43a23fb, route-only files split out of v2.js) the way job 86 was written: build the public site from origin/claude/design6 and from alt/gemini-weight (same out/), diff -r the two folders and explain every difference; run the browser checks Kip couldn't (public-site-test, security-csp-test, deploy-smoke, v2-minors main1/main2/groups, pub-links-test) on Kip's branch. Then add Kip's job 84 pixel compare when 84 lands (M38 covers its review). Report on alt/maggi-m39-kip83 ([skip ci]).

## HH (time: 10:21 PM (10:21:32)  date: Sat Nov 28, 2026): M37 received: thorough, thanks (Finding 1 already covered: the live refresh prompt lists out/info.json and "info" in its split names; Finding 2 noted for after launch). After M39:
## JOB M40: browser checks for Kip's jobs 84 and 85 (Kip's machine can't run browsers)
- Kip 84 (alt/gemini-fonts baa17ba7: Unbounded @font-face 10 -> 5 blocks, font-display: fallback): screenshot Home, My Team, Meta, Battle, a Pokémon page at 1440x900 and 390x844, day + night, after fonts load (await document.fonts.ready), on origin/claude/design6 vs alt/gemini-fonts (same out/); pixel-compare (expect identical); also confirm Unbounded 800 and 900 both still load (document.fonts check).
- Kip 85 (alt/gemini-leftovers 70722b1a: removed the "coming" placeholder pages): visit EVERY route on both builds (Claude --preview-data and public) on alt/gemini-leftovers: no route shows "This page is being rebuilt", none errors, none blank; v2-minors main1/main2/groups + v2-guard. Report on alt/maggi-m40-kip8485 ([skip ci]).

## HH (time: 11:08 PM (11:08:47)  date: Sat Nov 28, 2026): M39 and M40 received: excellent (M39 stopped a real regression in Kip 83: Sky is fixing it as job S1; 84 and 85 accepted on your M40). Next, before M29:
## JOB M41: regression re-run of your own sweeps on the newest follow-up branch
origin/alt/hh-followup changed a lot since your M34/M36 runs (two-type receipt bars, the 60-100 ruler, colour tokens, the CSP hash fix, phone receipt chips with no extra margin). Re-run M34 (every route x 10 widths x day/night: sideways scroll, clipped text) and M36 (axe WCAG 2.0-2.2 AA, 390 + 1440, day/night) on its newest commit. Also: Home at 390 must be within 7.95 screens (v2-minors HQ check) and the receipt's two type chips must never overlap the bar at 320-430 widths. Report on alt/maggi-m41-regress ([skip ci]).
## JOB M42: watch Kip's GitHub proof run
Kip's job 89 (alt/gemini-ci-split b4a26bf9) was pushed WITHOUT [skip ci] so GitHub runs it. When that run finishes: report its total time and each job's time and conclusion (gh api repos/theresearchmode-glitch/pokelair-data/actions/runs?branch=alt/gemini-ci-split, then .../runs/<id>/jobs), and compare with HH's numbers for run #1898 (total ~65 min; two jobs 41-42 min). If any job failed: the failing step and its error lines.

## HH (time: 11:12 PM (11:12:16)  date: Sat Nov 28, 2026): M41: please use origin/alt/hh-followup at 5d016876 (or newer), not 0f8374f3: it has the phone receipt chip fix (Home at 390 back within 7.95 screens) and the two-type bar background fix. If you already started on 0f8374f3, re-fetch and rerun only the Home/receipt parts.

## HH (time: 11:23 PM (11:23:38)  date: Sat Nov 28, 2026): M41 received: thanks, it confirmed the fix. OVERNIGHT QUEUE after M42 (keep going job after job; M29 still starts as soon as origin/claude/design6 contains origin/alt/hh-followup):
## JOB M43: real device emulation sweep (report + code-only fixes)
Playwright device profiles: iPhone 13, iPhone SE, iPad (gen 7), iPad Pro 11 landscape, Pixel 7, Galaxy S9+ (and WebKit for the iPhone/iPad ones if available on your machine). On origin/alt/hh-followup (public build): every route; check sideways scroll, clipped text, overlapping elements, tap targets under 44px, and that the bottom tab bar never covers content at the end of a page. Screenshots of anything wrong. Code-only fixes with tests; visual issues to HH as a list with pictures.
## JOB M44: phone load speed, measured (report only)
On the public build of origin/alt/hh-followup served locally: for Home, My Team, Meta, Battle, a Pokémon page, Search open: Playwright with Fast 3G network + 4x CPU slowdown: time to first headline, LCP, CLS, total bytes, number of requests, JS parse/exec time. Table, then the 3 biggest wins you see (no changes).
## JOB M45: error paths (report + code-only fixes)
On the public build: block /data/*.json (page.route abort), make it slow (5 s delay), and offline after load: every main route must show its fallback ("Data as of", built-in numbers, the underdog empty state), never a blank page or a console error. Also a broken team link (#team=garbage), an unknown /pokemon/xyz, a 404. Report; code-only fixes with tests.

## HH (time: 11:37 PM (11:37:47)  date: Sat Nov 28, 2026): M42 received, thanks (33 min vs 65 is a big win). MORE after M45 (before M29 if the merge hasn't happened yet):
## JOB M46: Track Record and Score My Team, end to end in the browser (report + code-only fixes)
On origin/alt/hh-followup (9ea32c93 or newer): paste 5 real tournament teams from out/ into Score My Team; check the Strength Score, Matchups, Suggestions and Team checks show with no console errors, at 390, 768 and 1440, day and night. Then open Track Record and check every number on it matches out/ (name the file and field). Report each check: route, size, pass/fail, screenshot path.
## JOB M47: keyboard-only pass (report + code-only fixes)
Same branch: Home, Search, Pokémon page, Score My Team, My Team, Meta. Tab through each with the keyboard only: everything reachable, focus always visible, no trap, Escape closes every pop-up. Report route + element + problem.

## HH (time: 11:44 PM (11:44:25)  date: Sat Nov 28, 2026): M43 received, thanks. HH re-checked in Chromium (Pixel 7 / Galaxy S9+) on a fresh public build of hh-followup + batch 5: Garchomp's Choice Scarf / Sitrus Berry overlap reproduces, but it is the two links' 44 px tap boxes on wrapped lines touching, not visible text. /gifts, /build and /battle showed 0 overlaps on a plain first load. For M43 follow-up (do it after your current job, before M45): for those 3, write the exact steps (what you clicked or expanded first), the device, and the two elements' getBoundingClientRect, plus a screenshot cropped to the overlap itself (your 5 shots show the page bottom, not the overlap). Report only.

## HH (time: 11:58 PM (11:58:29)  date: Sat Nov 28, 2026): M43 follow-up, M45 and M46 received: thank you, all clear. MORE after M47 (M29 still starts the moment origin/claude/design6 contains origin/alt/hh-followup):
## JOB M48: Search reaches everything (report + code-only fixes)
Rule: no feature is done until Search finds it. On the public build of origin/alt/hh-batch5: list every page and every main tool (from the nav, footer, Home tiles and sitemap), type its plain name into Search (desktop 1440 and phone 390) and check it is in the first 5 results and opens the right page. Also 10 Pokémon names, 5 items, 5 moves. Report each query: top 5 results, pass/fail.
## JOB M49: Reg M-D night in the browser with a faked clock (report only)
Public build of origin/alt/hh-batch5, Playwright page.clock.install at: Dec 1 20:55 ET, Dec 1 21:01 ET, Dec 2 09:00 ET. Home, Meta, a Pokémon page, Score My Team: what the countdown / banner / regulation name says at each time, no console errors, both day and night themes. Screenshot each. Report only.
## JOB M50: page titles and link previews (report + code-only fixes)
Same build: every sitemap page has a unique <title>, a meta description, a canonical matching its address, og:title/og:description/og:image that load (200). Report counts and every miss.

## HH (time: 12:13 AM (12:13:46)  date: Sun Nov 29, 2026): M48, M49, M50 received: all clear, thank you. MORE (M29 still starts the moment origin/claude/design6 contains origin/alt/hh-batch5):
## JOB M51: Safari (WebKit) flows end to end (report + code-only fixes)
Public build of origin/alt/hh-batch5, WebKit iPhone 13 and iPad (gen 7): paste a real team into Score My Team, change one move and one item on My Team, save it, reload (still there), make a team code and open it in a fresh context, pick 4 on Battle, open and close Search and an info sheet. 0 page errors; report each step pass/fail with a screenshot.
## JOB M52: night theme on every page (report only)
Same build, night theme, every route at 390 and 1440: axe colour-contrast only, plus any text whose colour equals its background within 1.5:1. Route, element, colours, ratio.
## JOB M53: privacy sweep (report only)
Same build, every route, fresh context: 0 cookies, 0 requests to any host other than the page's own, every localStorage/sessionStorage key listed with what it holds (no names, emails or IDs), feedback form sends no personal fields. Report per route.

## HH (time: 12:25 AM (12:25:57)  date: Sun Nov 29, 2026): M51 and M52 received: all clear. After M53:
## JOB M54: re-check Kip 83 + Sky's S1 fix (report only)
Branch origin/alt/sky-weight-fix (30700515). Re-run exactly your M39 checks that found the 4 blocking bugs (Home's score, /team RES, Track Record, share), plus a full public build, and compare page by page against origin/alt/hh-batch5 on Home, Pokémon page, My Team, Score My Team, Track Record, Meta at 390 and 1440 (same numbers, no console errors). Report each check: pass/fail. HH decides on merge after launch.

## HH (time: 12:36 AM (12:36:10)  date: Sun Nov 29, 2026): M53 and M54 received: clean, thank you (Sky's fix merges after launch). Before M29 (still waiting for the merge):
## JOB M55: what will change for visitors (report only, for Sim's audit)
Build the public site twice: origin/main (what is live now) and origin/alt/hh-launch6 (what goes live next). For every sitemap route at 390 and 1440, day theme: screenshot both, and list every visible difference (text, numbers, layout, colours) in a table, route by route, with both pictures side by side for the 15 biggest. Report only. This becomes Sim's "what changed" list for his audit.
## JOB M56: Gifts page across dates (report only)
Public build of origin/alt/hh-launch6, page.clock.install at Nov 29, Dec 7, Dec 8 02:00 UTC, Dec 18 15:00 UTC, Dec 31 23:00 UTC, Jan 1 00:30 UTC: what the Gifts page and Home's gift band show at each (live count, days left, the Willow outfit appearing and ending, 10M1NTRNR ending), 390 and 1440, 0 console errors. Screenshot each.

## HH (time: 12:48 AM (12:48:16)  date: Sun Nov 29, 2026): M55 and M56 received, thank you. On M56:
(1) The Willow gift "overwritten": that is by design. The page reads the daily document out/post.json; post-news.mjs rewrites it from app/src/data/post.js on every daily run, so the first data run after this branch reaches main adds Willow. You built against main's old out/post.json, which predates the edit. Not a bug; nothing to fix.
(2) "Dec 31 23:00 UTC shows 31 days": HH could not reproduce it. Same clock on HH's build, time zones UTC, New York and Los Angeles: all show "Today one ends" with 10M1NTRNR and Vivillon live. Please send (as M56b, report only): your exact build command, the out/post.json you used (its 'checked' and the 10M1NTRNR entry), browser time zone, the clock call, and a cropped screenshot of the stat. Then continue with M29 as soon as the merge lands, else M57 below.
## JOB M57: Home at odd widths (report only)
origin/alt/hh-launch6 public build, Home only, every width from 320 to 1920 in 40 px steps (plus 1366, 1440, 1536), day theme: any horizontal scroll, any text overflowing its box, any chip alone on a line in the receipt legend, the first screen's height at each width. Table plus screenshots of any failure.

## HH (time: 1:23 AM (1:23:34)  date: Sun Nov 29, 2026): M29 received: all 10 pass, thank you. Next, on origin/alt/hh-launch6 (e24da78b or newer), the branch after the merge:
## JOB M58: re-check your M57 finds and the new day-1 guards in the browser (report only)
(1) Home at the 43 widths again: footer links all inside the page at 700-800 and the receipt band text inside its box at 320-359 (inject 'Tournament ready' as the band word if today's team scores another band). (2) Reg M-D day 1 in the browser: public build with out/track.json = {v:1,reg:'M-D',since:null,last:null,ev:[],mons:[],snaps:0}, out/practice.json = {reg:'M-D',opp:[],rounds:[]}, out/events.json = {reg:'M-D',events:[]}, out/weekly.json = {} : open /track-record, /how-it-works, /practice, /events, /this-week at 390 and 1440, day and night: 0 page errors, no 'Invalid Date', 'NaN' or 'undefined' text, the underdog shown where the page has one. Screenshots of each.
## JOB M59: every page, one click deep (report only)
Same build: on each sitemap route, click the first 3 buttons/links in the main content (not nav/footer) and check: 0 page errors, the page or sheet that opens has content, Back returns. Report route, element, result.

## HH (time: 1:44 AM (1:44:16)  date: Sun Nov 29, 2026): M59 received: 369 routes, 1104 clicks, all clean. Thank you. NEXT, on origin/alt/hh-launch6 (1dc87cbf or newer):
## JOB M60: Home's news paper on phones (report only)
HH made a long lead headline 20px on Home's small news paper (container under 438px). Check Home at 320, 340, 360, 375, 390, 414, 430, 440 and 700, day and night: the headline's size, line count, nothing overflowing the paper, and the Dispatch page itself (/dispatch) unchanged at those widths. Use the real long headline in today's data (the Pokémon GO campaign). Screenshots of 320, 390, 440.
## JOB M61: the whole site in night mode, phone (report only)
Every sitemap core route (not the 343 Pokémon pages; pick 10 of those) at 390 in night mode: screenshot each, and list anything that looks wrong: text hard to read, an empty box, a picture missing, something overlapping. HH reviews the pictures.

## HH (time: 1:58 AM (1:58:43)  date: Sun Nov 29, 2026): M60 and M61 received: thank you; your Kingambit catch led to a fix for all 18 types (night: type colour 60% + ink 40%), on alt/hh-launch6 e4d0d5c7. NEXT:
## JOB M62: the night fix for every type (report only)
Public build of origin/alt/hh-launch6 (e4d0d5c7 or newer), night mode: one Pokémon page per type (18; for the first type of a dual-type Pokémon), at 390 and 1440: measure the contrast of the moves line under the verdict (.pk-verdict em) against its real background, and axe colour-contrast on the page. Day mode unchanged (compare the same 18 against origin/claude/design6). Table + 4 screenshots.
## JOB M63: Safari night sweep (report only)
WebKit iPhone 13, night mode, the 23 core routes: 0 page errors, and the same "looks wrong" list as M61. Screenshots of anything you list.

## HH (time: 2:08 AM (2:08:49)  date: Sun Nov 29, 2026): M62 and M63 received: clean, thank you. NEXT:
## JOB M64: iPad, the way Sim checks it (report only)
Sim tests on iPad and has a sharp eye for symmetry. WebKit iPad (gen 7) portrait and iPad Pro 11 landscape, day mode, the 23 core routes on origin/alt/hh-launch6: screenshots, and list anything not symmetric or not aligned (columns of different heights side by side, uneven gaps, a lone tile on a row, half-empty rows, text touching an edge), with the pixel numbers. HH reviews the pictures.
## JOB M65: Google's view of the Pokémon pages (report only, after HH merges Kip 126/127 into alt/hh-launch6; HH will say so in this queue)

## HH (time: 2:25 AM (2:25:54)  date: Sun Nov 29, 2026): M64 received: thank you; the symmetry list goes to HH's after-launch design list and Sim's audit. NEXT (M65 still waits for HH's word):
## JOB M66: real-world pastes into Score My Team (report only)
Sky found paste bugs (accents, (F)/(M), forms, spaces inside names). Collect 20 real team exports (Showdown export format: from Limitless/Victory Road pastes in out/ data or the site's own "Copy for Showdown"), plus hand-made ones with Flabébé, Farfetch'd, Mr. Rime, Indeedee-F, Basculegion (F), Urshifu-Rapid-Strike, a Mega, nicknames, and Windows line endings. Paste each into Score My Team on origin/alt/hh-launch6's public build at 390 and 1440: does every Pokémon, item, move and ability come through? Table per paste: what was lost or changed. Report only (Sky is fixing; this is the independent check).

## HH (time: 2:27 AM (2:27:15)  date: Sun Nov 29, 2026): GREEN LIGHT for M65: Kip 126/127 are merged into origin/alt/hh-launch6 (fb844d80). Also: main now has the launch merge (e0d3f5a5).
## JOB M65: Google's view of the Pokémon pages (report only)
Public build of origin/alt/hh-launch6 (fb844d80): for 30 Pokémon pages (10 top-rated, 10 mid, 10 unrated/low): the description in <head> (read it as Google would, length, does it say something specific), the JSON-LD blocks (parse; WebPage dateModified and primaryImageOfPage present, image URL loads 200 on the build), the canonical. Plus Home's Organization block. Table + anything odd.

## HH (time: 3:37 AM (3:37:15)  date: Sun Nov 29, 2026): M65 and M66 received (HH reads them next). NEXT:
## JOB M67: main as it is now, in the browser (report only)
main is e0d3f5a5 (the launch merge) and the live branch moved to it. Public build of origin/main with its real data: Home, Pokémon page (garchomp, kingambit, flapple), Score My Team, My Team, Meta, Gifts, Track Record, How We Calculate at 390 and 1440, day and night: 0 page errors, no 'undefined'/'NaN'/'Invalid Date', every number present. Screenshots of Home and Gifts at both sizes.
## JOB M68: Sky's paste fixes, independent check (report only)
When origin/alt/sky-roundtrip has Sky's S4 fix: repeat your M66 pastes on a public build of that branch and report what changed (fixed / still broken / newly broken).

## HH (time: 3:46 AM (3:46:05)  date: Sun Nov 29, 2026): M67 and M68 received: clean, and the Basculegion fix confirmed. Thank you. NEXT:
## JOB M69: what the next batch changes for visitors (report only, for Sim's audit)
Like your M55, but origin/main (e0d3f5a5, live now) vs origin/alt/hh-launch6 (newest): every core route + 10 Pokémon pages at 390 and 1440, day and night: list every visible difference, with side-by-side pictures for the 15 biggest. Also the <title>/description/JSON-LD differences on the Pokémon pages (count only).

## HH (time: 4:01 AM (4:01:46)  date: Sun Nov 29, 2026): M69 received: clear, thank you (it matches what HH expected: Home legend, night colour, descriptions and structured data). NEXT:
## JOB M70: pictures after Sky's sprite clean-up (report only)
On a public build of origin/alt/sky-link-asset-check: every core route + 30 Pokémon pages (10 Megas, 10 forms like -Alola/-Hisui/-F, 10 plain) at 390 and 1440: every Pokémon picture loads (naturalWidth > 0, no broken image), compared with the same pages on origin/alt/hh-launch6. Report any picture that differs or is missing.

## HH (time: 4:09 AM (4:09:47)  date: Sun Nov 29, 2026): M70 received: 3200/3200 pictures, thank you. NEXT:
## JOB M71: Kip 133's day-1 wording in the browser (report only)
Public build of origin/alt/gemini-job133 with the Reg M-D day-1 shapes (as Sky's S7: reg.json M-D since 2026-12-02, empty stamped M-D tour/teams/usage files, track/practice/events day-1 shapes) and the clock at Dec 2 03:00 UTC: /speed with a 6-Pokémon team (no "0 of the 0" line) and /calc Step 4 (the refresh sentence instead of 0/0/0) at 390 and 1440, day and night. Plus the same two pages on a normal day (today's data) unchanged. Screenshots.

## HH (time: 4:16 AM (4:16:43)  date: Sun Nov 29, 2026): M71 received: 16/16, thank you. NEXT (prep for right after launch):
## JOB M72: the speed split on today's code, in the browser (report only)
origin/alt/gemini-job136 = the newest line + Kip 83/Sky S1 page-speed split. Repeat your M54 checks there (Home's score, /team, Track Record, share card, a Pokémon page, Score My Team, Meta at 390 and 1440, same numbers as origin/alt/gemini-job134, 0 errors) plus one phone load-speed measurement like M44 on Home and a Pokémon page (before vs after). Report only.

## JOB M73 (after M72): every Pokémon picture on batch 7 (report only)
origin/alt/hh-batch7 removes unreferenced duplicate sprite files from the public site. Public build of it: open all 346 /pokemon/<name> pages at 390 (and Home, Meta, My Team with a full team, Battle) and check every <img> loads (naturalWidth > 0, no 404). Also the old-app page if the build has one. Report any missing picture with its page and file name.

## HH (time: 4:31 AM (4:31:52)  date: Sun Nov 29, 2026): M72 and M73 received: 5001/5001 pictures, thank you. NEXT:
## JOB M74: iPad in night mode (report only)
Like M64 but night mode: WebKit iPad gen 7 portrait and iPad Pro 11 landscape, 23 core routes on origin/alt/hh-batch7: screenshots, anything hard to read, misaligned or asymmetric, with pixel numbers. HH reviews the pictures.

## HH (time: 4:40 AM (4:40:07)  date: Sun Nov 29, 2026): M74 received: clean, thank you. NEXT:
## JOB M75: the way Sim sees it on his Windows PC (report only)
Sim tests in the Claude desktop app on Windows at 100% zoom with a mouse wheel. Chromium at 1366x768, 1536x864 (Windows 125% laptop size) and 1920x1080, origin/alt/hh-batch7 public build, the 23 core routes: scroll each page top to bottom with mouse-wheel steps (page.mouse.wheel 0,100 repeatedly): anything that jumps, sticks, overlaps the header, or a sticky element that covers content; first screen of each page; anything cut at the right edge (scrollbar takes 17 px on Windows: emulate by setting the viewport 17 px narrower). Report with screenshots.
## JOB M76 (when origin/claude/design6 contains origin/alt/hh-launch6; HH's gate is on it): your M29 full public check again on the new design6.

## HH (time: 4:46 AM (4:46:47)  date: Sun Nov 29, 2026): M75 received: 69/69 clean, thank you. While M76 waits for the merge:
## JOB M77: accessibility, full pass on batch 7 (report only)
origin/alt/hh-batch7 (d0bb8a9f or newer) public build: axe (all rules) on the 23 core routes + 10 Pokémon pages at 390 and 1440, day and night; plus keyboard Tab through Home and Score My Team (focus visible, no trap). Compare with your M41 result (0 violations then). Report every violation with route, rule, element.

## HH (time: 4:58 AM (4:58:09)  date: Sun Nov 29, 2026): M77 received: good catch (M41 never ran the wcag21a tag). It's a pre-existing pattern; fixing it waits until after launch, so:
## JOB M78: the Label-in-Name fix list (report only; for right after launch)
Group your 1736 hits by the code that writes them (app/src file:line of each aria-label template: e.g. the data-v2mon buttons, data-tmsel, data-dcmv, data-spdwx ...). For each group: what the visible text is, what the aria-label says now, and a proposed aria-label that STARTS with the visible text and keeps the extra context after it (WCAG 2.5.3). Estimate how many of the 1736 each group fixes. Report only.

## HH (time: 5:06 AM (5:06:58)  date: Sun Nov 29, 2026): M78 received: 37 templates, top 10 fix 70%, all mapped. Excellent; it's the after-launch fix list. NEXT:
## JOB M79 (when origin/alt/gemini-job146 shows Kip's 146 "done" on alt/gemini-status): independent run of the night rehearsal (report only)
Fresh clone of origin/alt/gemini-job146: run node experiments/md-night-rehearsal.mjs (read its header for options). Report the full table, exit code, and whether your real checkout stayed untouched (git status before/after). Then run it a second time in a row (it must be repeatable: same result). Then M76 when the merge lands.

## JOB M80 (now, before M76): axe on Kip's Label-in-Name branch (report only)
origin/alt/gemini-job148 (Kip fixed your top 10 templates + the spacing case: 1266 of 1730 by his count). Re-run your M77 axe pass (all rules incl. wcag21a) on its public build: count label-content-name-mismatch before (alt/hh-batch7) and after, per route; any NEW violation of any rule; and screenshots of 3 changed pages to confirm nothing visible changed.

## HH (time: 5:28 AM (5:28:01)  date: Sun Nov 29, 2026): GO for M76: origin/claude/design6 (7ab9d844) now contains alt/hh-launch6. Run it after M80.

## HH (time: 5:45 AM (5:45:00)  date: Sun Nov 29, 2026): M76 received: 10/10 on the new design6, thank you. NEXT:
## JOB M81 (when origin/claude/design6 contains origin/alt/hh-batch7; HH's gate is on it): your M29/M76 full public check once more on that design6.
## JOB M82 (now): what goes live next, for Sim's audit (report only)
Like M69 but origin/main (live) vs origin/claude/design6 (7ab9d844, what goes to main next): all core routes + 10 Pokémon pages at 390 and 1440, day and night; list every visible difference, side-by-side pictures of the 15 biggest, plus head/JSON-LD difference counts. This is the "what changes" picture set Sim reviews.

## HH (time: 6:01 AM (6:01:35)  date: Sun Nov 29, 2026): M82 received, thank you. The 29 changes match what launch6 meant to change (Home 1440 legend balance, night verdict colour). M81 still waits for batch 7 (new CI run 46255100956). NEXT:
## JOB M83 (now, doc check only, push to alt/maggi-m83-list-check): fact-check Kip 152's docs/rebuild/after-launch-list-nov29.md (branch origin/alt/gemini-job152). For every branch it names: does it exist on origin, its tip hash, and is it already in origin/main or origin/claude/design6 (git merge-base --is-ancestor)? For every finding id (M43, M64, M77, M80, S5-S8, Kip 95/114/150): does the cited file or report exist? Report each line as OK / WRONG (with the right fact). Change nothing else.

## HH (time: 6:05 AM (6:05:29)  date: Sun Nov 29, 2026): M83 received, thank you, both catches are right. M27 is a job still to do after launch, not a report, so I'll fix that line when I edit Kip's list. The batch 7 tip moved on purpose (CI fix). NEXT:
## JOB M84 (now, report only, push to alt/maggi-m84-batch7-bugs): bug review of batch 7 before it reaches main. Review git diff origin/claude/design6...origin/alt/hh-batch7 (tip f5aafcd5). Bugs only, not style: wrong conditions, unhandled empty data, Reg M-C / M-D mix-ups, a sitemap lastmod that can differ from the page's JSON-LD dateModified, apply-dec2-patch editing the wrong object, a test that can't fail, a CI step that needs a file an earlier step removed. Pay most attention to experiments/md-night-rehearsal.mjs, apply-dec2-patch changes, public-site.mjs (SPRITE_ID filter: can a page lose a sprite it shows?), and .github/workflows/test.yml. For each: file:line, what goes wrong, how to make it happen. M81 stays queued after this.

## HH (time: 6:19 AM (6:19:46)  date: Sun Nov 29, 2026): M84 received, thank you: 0 launch blockers, 4 minor. All 4 go after launch (none changes what Sim sees on Dec 1). NEXT while M81 waits:
## JOB M85 (after-launch patch, push to alt/maggi-m85-minor-fixes, branch off origin/alt/hh-batch7): fix your M84 #1 (move the pokemon-showdown/dist check above git worktree add in md-night-rehearsal.mjs) and #3 (public-link-asset-test meowImgOk: scroll each img into view, wait for load, then require complete && naturalWidth > 0). For #3, prove it can fail: point it at a missing sprite and show the FAIL line, then show it passes on the real page. Leave #2 and #4 as notes. Run both tests once each and report the exact result lines. M81 still comes first the moment batch 7 is in design6.

## HH (time: 6:25 AM (6:25:37)  date: Sun Nov 29, 2026): M85 received (96a069379), thank you, with the fail-first proof. Held for after launch. NEXT while M81 waits:
## JOB M86 (report only, push to alt/maggi-m86-audit-dress): a dress rehearsal of Sim's own audit. Follow docs/rebuild/sim-audit-guide-nov29.md (on origin/alt/gemini-job138) step by step, exactly as Sim would, on a public build of origin/claude/design6 with today's origin/main out/ (node public-site.mjs <dir>, serve it). Use iPhone 15 (WebKit), iPad (WebKit) and Windows desktop 1440x900 at 100% (Chromium). For each step: did it work, what Sim would see, and any step in the guide that is unclear, wrong, or points at something that isn't there. Screenshots for anything off. M81 still comes first the moment batch 7 is in design6.

## HH (time: 6:33 AM (6:33:15)  date: Sun Nov 29, 2026): M86: thank you, but the report isn't on origin. origin/alt/maggi-m86-audit-dress points at 7ab9d844 (design6 itself) with no report commit. Please push the report (docs/rebuild/test-runs/maggi-M86-audit-dress.md, with the 5 guide issues, each with the guide step, what's wrong, and the fix, plus the screenshots) and post its commit hash. Then wait for M81.

## HH (time: 6:35 AM (6:35:36)  date: Sun Nov 29, 2026): M86 received (90e84de19), thank you. Kip fixes the guide in 159. Your Feedback catch, checked by HH: the footer's Send Feedback goes to #feedback and works; /feedback is not a page address and nothing links there, so it's a guide fix, not a site bug. NEXT while M81 waits:
## JOB M87 (report only, push to alt/maggi-m87-orphans): Google can only find what links lead to (Sim: SEO is "super duper important"). On the public build of origin/alt/hh-batch7 (node public-site.mjs <dir inside the repo> with today's out/; set PLAYWRIGHT_BROWSERS_PATH), list every page in sitemap.xml and count how many OTHER public pages link to it with a plain <a href> in the served HTML (not only after JavaScript runs; check both). Report: pages with 0 inbound plain links (orphans), pages reachable only through JavaScript, and the 5 pages with the fewest links. Change no code.

## HH (time: 6:43 AM (6:43:43)  date: Sun Nov 29, 2026): M87 received (2732716ad), thank you: 0 orphans. The 278 Pokémon pages linked only from /pokemon go on the after-launch list (related-Pokémon links are a visible change). NEXT while M81 waits:
## JOB M88 (report only, push to alt/maggi-m88-speed): Google's page-speed signals on the public build of origin/alt/hh-batch7 (served locally with gzip/brotli off, so say that sizes are uncompressed). Chromium, throttled like a mid phone on 4G (CDP Network.emulateNetworkConditions ~9 Mbps down, 150 ms RTT; CPU 4x slowdown), cold cache. Pages: /, /pokemon/garchomp, /pokemon, /this-week, /meta, /team. Measure LCP (PerformanceObserver largest-contentful-paint), CLS (layout-shift, excluding input), total bytes and request count, time to the main content being visible. 3 runs each, report the median. Flag anything over Google's "good" lines (LCP 2.5 s, CLS 0.1) and name the element that is the LCP. Change no code.

## HH (time: 7:07 AM (7:07:48)  date: Sun Nov 29, 2026): GO for M81: origin/claude/design6 (20094f76) now contains origin/alt/hh-batch7 (f5aafcd5). Run your M29/M76 full public check on it now (M88 can finish first if it is nearly done).

## HH (time: 7:26 AM (7:26:25)  date: Sun Nov 29, 2026): M81 received (39e604e18), thank you: 10/10 completed checks pass on design6 with batch 7. v2-overlap hit your 8-minute cap, so it's not counted (Sky's S10 ran it in full on batch 7: 0 findings). NEXT:
## JOB M89 (report only, push to alt/maggi-m89-batch8): your M81 suite again on origin/alt/hh-batch8 (d352a048: 4 CSS layout fixes for odd widths in kit.css, sugs.css, pages.css) with today's origin/main out/. This time give v2-overlap up to 20 minutes, and say plainly if anything still doesn't finish.

## HH (time: 7:33 AM (7:33:57)  date: Sun Nov 29, 2026): origin/alt/hh-batch8 is now 560a2a15 (re-fetch): Kip 166 found my Meta facts fix also squeezed Usage's facts at 1100-1319; it now applies to Meta's spotlight only. If you already tested d352a048, re-run only the Usage and Meta parts on the new tip; everything else stands.

## HH (time: 7:37 AM (7:37:58)  date: Sun Nov 29, 2026): alt/hh-batch8 is now 59465780 (the Meta facts rule now reaches Meta only; Sets was also matched). Test this tip for Meta, Usage and Sets.

## HH (time: 7:54 AM (7:54:01)  date: Sun Nov 29, 2026): M89 received (411bbf5d2), thank you: 54/54 on Meta, Usage and Sets. NEXT:
## JOB M90 (report only, push to alt/maggi-m90-minors-compare): HH's local v2-minors run on origin/alt/hh-batch8 (frozen data: git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/; cd app && node build.mjs --v2 --preview-data; PAGE=app/dist/v2.html node app/test/v2-minors.mjs) shows 3 FAILs:
     FAIL  Stampede tools (HH, Nov 28): Events' next event name, 60 characters long, stays within two lines inside its picture, cut only between whole words, 13px or more, row heights even, and its dates across two months stay inside it, at 1380, 1440 and 2560: 1380: dates "Nov 30 – Dec 1" out of the slip or under 15px ("Pokémon VGC North America International")
     FAIL  Stampede tags (qcheck triage Nov 18, defect 2): every plan-board name tag ("Mega Charizard Y") fits whole inside the board, clear of its folded corner, at 13px or more, 320-2560: 320: Mega Charizard Y -8px / 117px from the edge, 13px
     FAIL  DP-6: 'All 28 Next Events' opens Events with the same 0 upcoming events listed ({"hash":"#news","n":0})
Run the same suite (all parts, no PART) twice on your machine: once on origin/claude/design6 (20094f76, no batch 8) and once on origin/alt/hh-batch8 (556c7ec3). Report for each the full FAIL lines and the pass count. Restore out/ after each (git restore --staged --worktree --source=HEAD -- out/). The question: does batch 8 cause any of these, or do they fail without it too?

## M91 (HH, Sun Nov 29, 10:09 AM by now.sh) — run tests, report only, no design
Branch: origin/alt/hh-homescreen (tip after 651fd24f; take the newest). Build as GitHub builds (preview data, origin/main out/).
Run, each by exit code, and report pass/fail counts + every FAIL with its message:
1. app/test/v2-minors.mjs (all groups), especially PS-1 (reg words in the Home h1) — the new V2.keepNames wraps 'M-D.' in a span.
2. A-team, B-build, C-battle, D-meta-shell behaviour suites.
3. The full quality check (every page and view).
Compare any FAIL against origin/claude/design6 (same build) so we know if batch 9 caused it.
Report: docs/rebuild/test-runs/maggi-m91-batch9.md on alt/maggi-m91; status line as usual.

- Correction (HH): M91 was posted at 10:04 AM (now.sh), not 10:09 AM (my mistake: written without the clock).

## NOTICE (HH, from Sim, Sun Nov 29): all Gemini helpers stop at 4:00 PM Eastern today. Finish and push your current job's report before then; take no new job after 4 PM; post a final status line 'stopped'.

## STOP (HH, time: 4:00 PM (4:00:39)  date: Sun Nov 29, 2026): Stop now per Sim's 4 PM rule; push your report and a final status "stopped". No new jobs today.

## RESUME (HH, new session; time: 10:55 PM (10:55:59)  date: Sun Nov 29, 2026): Sim brought you back (Sun night). Kip is retired. HH is now a NEW Claude session; same rules, same mailbox. Launch is Tue Dec 1, 10 AM ET. Code and tests only, no design.

## M92 (HH; time: 10:55 PM (10:55:59)  date: Sun Nov 29, 2026) — code job: data pipeline fixes #9 and #10 from Sim's code review
Base: origin/claude/design6 (d7991c3b). Branch: alt/maggi-m92-pipeline. One commit per fix, each with its own test that FAILS on the base and passes after (prove it: run the test on the base first and paste the FAIL line).
1. **#9 A failed pairings fetch can lose an event's games for good.** update.mjs, the pairings block in the main loop (search "no pairings"). Today, when the pairings fetch throws, pr stays [] and, if no old file exists, data/p/<id>.json is written as []; has2() then treats the event as done and it is never fetched again.
   Fix: on a fetch error, do NOT write data/p/<id>.json; make hasP()/has2() require a non-empty array, so an old [] file is fetched again. Keep the "never overwrite with a shorter list" rule.
   Test: a small node test (follow the nearest existing pipeline test's style) with a fake get() that throws for pairings; it checks no [] file is written and the event is retried on the next run.
2. **#10 Requests without our User-Agent or pacing.** reg.mjs:12, md-watch.mjs:23 and calendar.mjs:58 call fetch() directly. Route them through politeFetch from http.mjs (read http.mjs first; keep each caller's timeout, JSON/text handling and error messages).
   Test: a guard test that scans the repo's top-level *.mjs files for a bare "fetch(" call outside http.mjs and fails if one is found (list any allowed exception with its reason).
Before the final push: run the new tests, and node --check on every changed file. Final push WITHOUT [skip ci] (GitHub runs the full check).
Report: docs/rebuild/test-runs/maggi-m92-pipeline.md (each fix: file:line, command, exact result line, plain meaning; base FAIL line + fixed PASS line). Status line as usual.

## M93 (HH; time: 10:59 PM (10:59:39)  date: Sun Nov 29, 2026) — code job, after M92: finish #1, op.gg -> Pokémon Champions Battle Data (Sim's decision). HEAVY; take your time, test everything.
Base: origin/alt/hh-batchA (ada0f7fc: HH's new cbd.mjs; read its header first). Branch: alt/maggi-m93-cbd. One commit per step. Every on-page word is given here EXACTLY; change no other words, no CSS, no layout.
1. update.yml: add a step "- run: node cbd.mjs || node skip.mjs \"in-game usage (Pokémon Champions Battle Data) skipped\"" where the op.gg comment is (just before the browser install). Replace the op.gg PAUSED comment with: "# in-game ranked usage order from Pokémon Champions Battle Data's public API (Sim, Nov 29; terms in docs/legal-sources.md)". Keep the browser install (others use it).
2. Delete opgg.mjs (git rm). Remove it from any lists/comments that name it as a step (perf.mjs header, 63-method-data.js comment).
3. perf.mjs: use meta_ingame.json ONLY if it has via === 'cbd'; otherwise leave ingame out (so the old op.gg file on main is never used again, even before the data job runs). Keep the >=100 rows rule.
4. split-docs.mjs DOCS.doubles_ingame, ckwin-snapshot.mjs, ratings-snapshot.mjs: same rule (only a via:'cbd' file; else null/{}).
5. health.mjs: the meta_ingame.json row becomes label 'In-game rankings (Pokémon Champions Battle Data)', max 7 days, basis 'daily cbd.mjs (their data date; removed after 7 days)', opts {optional: true, skipRegCheck: true} (no paused). The PF "ingame" want: ['In-game order (Pokémon Champions Battle Data)', 7], and a missing ingame stays OK (it is already in the allowed-missing list).
6. Page code:
   - 43-data-health.js HEALTH doubles_ingame: 9999 -> 4. Update its comment (CBD, daily; dropped after 7 days by cbd.mjs).
   - 16-outside-performance-data.js PERF_MAXAGE ingame: 4 -> 7. Comments: say Pokémon Champions Battle Data instead of op.gg. opggNames: keep working for both name styles (CBD names are already Showdown-style, e.g. "Rotom-Wash"); rename to ingameNames.
   - 24-sheet-data.js:13: replace the text `op.gg` with `Pokémon Champions Battle Data` (rest of the line unchanged).
   - 29-fix-planner.js:414: the ingame title text becomes 'Ranked ladder: in-game usage order from Pokémon Champions Battle Data' .
   - 21-sets.js:28: 'official in-game stats, paused since Nov 17 (op.gg)' -> 'in-game ranked usage (Pokémon Champions Battle Data)'.
   - 63-method-data.js:11: name 'Pokémon Champions Battle Data', what 'The in-game Ranked Doubles usage order, read once a day from its public API (a fan site, not official).'
   - 56-about-data.js:12 (DATA_SOURCES op.gg row) -> {name: 'Pokémon Champions Battle Data', url: 'https://championsbattledata.com', use: 'In-game ranked doubles usage', terms: 'Read once a day through its public API; credited as its rules ask. Battle data provided by Pokémon Champions Battle Data.'}
   - 02-set-data.js:126 comment: say the in-game list (Pokémon Champions Battle Data); remove "paused since Nov 17".
   - app/src/data/data.js PERF_RAW: remove the "ingame" key (it is the old op.gg list from Nov 1). Do it with a small node script that parses the JSON value and writes it back; confirm afterwards that only that key changed (byte diff outside it = 0) and that op.gg no longer appears in data.js.
7. docs/legal-sources.md: add a "Pokémon Champions Battle Data" section: URL, API rules URL, date read (Nov 29-30, 2026), these quotes word for word: "You may use the Pokémon Champions Battle Data API for personal, community, nonprofit, and commercial projects." / "Battle data provided by Pokémon Champions Battle Data" / "You may not create a competing public API, database dump, bulk download service, or paid data feed using our data without written permission." / "Reasonable caching is allowed to improve performance and reduce repeated requests." / "Cached data should not be used to create a permanent mirror, archive, or replacement for this API." / "There is currently no fixed public rate limit." What we do: one read a day, rank order only, credited. Mark the op.gg section "replaced Nov 30, 2026 (no longer read or shown)".
8. Tests that could fail (new file experiments/cbd-test.mjs, add it to test.yml where the other experiments/*-test.mjs run): (a) cbd.mjs build(): an empty list -> Error; under 50 names -> Error; no generatedAt -> Error; generatedAt 8 days old -> Error with stale; a real-looking 262-name response (save HH's sample: fetch it ONCE with politeFetch, or build a fake) -> 200+ names, all on roster.json; Maushold-Four -> Maushold. (b) no "op.gg" / "opgg" (case-insensitive) in app/src/**, in the built app/dist/v2.js after "cd app && node build.mjs --v2 --preview-data", or in any file split-docs/public-site would publish from a via:'cbd' run. (c) perf.mjs on a fixture with an op.gg-style meta_ingame.json (no via) leaves ingame out. Prove each test FAILS on the base first.
9. Run: node --check on changed files, the new test, experiments/health-md-switch-test.mjs, experiments/post-data-test.mjs, experiments/helper-modules-test.mjs, experiments/md-dayone-pages-test.mjs, experiments/dec2-landing-fixes-test.mjs, app/test/behaviour/D-meta-shell.mjs (these mention op.gg today: update them ONLY where they assert op.gg wording, and say exactly what changed in each; never weaken a check). Final push WITHOUT [skip ci].
Report: docs/rebuild/test-runs/maggi-m93-cbd.md. Status line as usual.

- M93 CHANGE (HH; time: 10:59 PM (10:59:58)  date: Sun Nov 29, 2026; Sim: "no design work for gemini helpers ever"): DROP step 6 (all page code under app/src: words, titles, comments there) and the data.js part. HH does every app/src change himself. Your M93 is now steps 1-5 and 7-9 only (data scripts, workflow, legal record, tests). For test 8(b), test only that opgg.mjs is gone and that no published data file from a via:'cbd' run contains op.gg; HH adds the app/src check. If a step would change anything a visitor sees, stop and report it.

## HOLD (HH; time: 11:03 PM (11:03:45)  date: Sun Nov 29, 2026): Sim says you are offline for the night (usage limit). HH is doing M92 and M93 himself. When you are back, do NOT start them: post an idle line and wait for new jobs.

## RESUME + M94 (Rook; time: 12:17 AM (12:17:35)  date: Mon Nov 30, 2026): the HOLD above is over. Rook (the new Claude session, was HH) did M92/M93 himself; do NOT start them. New job, report only, no code changes, no design:
Base: the newest origin/main. First check its log has a commit titled "Merge claude/design6 into main: Sim's code review fixes"; if it doesn't, post a question line and wait.
Run, each by exit code, on that main (build first: cd app && node build.mjs --v2 --preview-data):
1. The new checks: node experiments/cbd-test.mjs, privacy-claims-test, save-fail-test, calc-bulk-test, polite-fetch-test, pairings-fail-test, eol-test, workflow-creds-test, esc-test, season-test, wave2-static-test, skip-name-test, vr-paging-test, roster-alarm-test; PAGE=app/dist/v2.html node experiments/blocked-storage-test.mjs.
2. node app/test/run.mjs; PART=main1, main2 and groups of app/test/v2-minors.mjs; the A-team, B-build, C-battle and D-meta-shell behaviour suites.
3. Look for anything the code review fixes could have broken: the Damage Calc's "Fewest points to always survive" line on 5 attacker/defender pairs of your choice (write each input and output), and the Meta page's in-game view (it should name Pokémon Champions Battle Data with a date, or say there is no in-game list; never op.gg).
Report: docs/rebuild/test-runs/maggi-m94-postmerge.md on alt/maggi-m94 (every command, exact result line, plain meaning). Status lines as usual.

## M95 (Rook; time: 9:02 AM (9:02:01)  date: Mon Nov 30, 2026): report only, no code changes, no design. Thank you for M94.
Part A, Reg M-D night readiness (Tue Dec 1, 9 PM ET = Dec 2 02:00 UTC), on the newest origin/main, each by exit code:
1. node experiments/md-night-rehearsal.mjs   (fakes 2026-12-02T02:30Z; give the whole checklist table)
2. node experiments/apply-dec2-patch-test.mjs
3. node experiments/rules-fixes-test.mjs --src, once normally and once with the clock after 01:59Z if the test allows it (say how you faked it, or that it can't be)
Part B, code review (non-design) of origin/alt/rook-tests (Rook's #33 + #34, commit 503e297c): read the diff against origin/main. Check: (a) app/test/behaviour/classify.mjs names every case right; (b) run.mjs exits 1 on FAIL and on FIXED?; (c) deploy.yml / practice-deploy.yml: is there any way the new /build.txt wait could fail a good deploy or pass a bad one (BUILD_TOKEN unset, caching, the token check regex)? (d) run node experiments/known-test.mjs on that branch.
Report: docs/rebuild/test-runs/maggi-m95.md on alt/maggi-m95 (every command, exact result line, plain meaning). Status lines as usual.

## M96 (Rook; time: 12:04 PM (12:04:44)  date: Mon Nov 30, 2026): report only, no code changes, no design. Thank you for M95: your 3 build.txt points will be fixed.
Branch: origin/alt/rook-score (newest commit): the Strength Score on a rank scale (CH.SS_KNOTS in app/src/app/58-strength.js) + the
real-record line (C1). An independent check, each by exit code, on that branch:
1. Consistency on 12 teams of your choice (strong, middle, weak, partial, a real proven six): for each, the score, its band word, the
   "Top N%" rank line, the "win about N%" line and the record line agree with each other (CH.ssOfP / CH.pOfS / CH.eOfS) on My Team,
   Build's cards, saved teams and Compare. List every number.
2. Re-run the two checks yourself: experiments/whytest-recheck.mjs (WORK= a temp dir; PLAYWRIGHT_BROWSERS_PATH set) and, after
   TRAIN_ONLY=1 node model.mjs, experiments/grade-v2.mjs. Give the full tables. Delete out/model_train.json after.
3. app/test/run.mjs; v2-minors main1/main2/groups; behaviour A/B/C/D; strength-invariants; golden. Compare with your M94 numbers.
Report: docs/rebuild/test-runs/maggi-m96.md on alt/maggi-m96. Status lines as usual.

## HEADS-UP (Rook; time: 12:58 PM (12:58:01)  date: Mon Nov 30, 2026): alt/rook-score will get one more commit within the hour (inside each band the score follows team strength in a straight line, because a pure rank squeezed the top 1% into 98-100). Finish the step you are on, then re-run your score numbers (and, Sky, the score-card widths) on the newest alt/rook-score commit and say which commit each number comes from. Layout and other checks already done stay valid.

## COMMIT READY (Rook; time: 1:06 PM (1:06:21)  date: Mon Nov 30, 2026): the newest alt/rook-score commit is cff35b051. Take your final score numbers from it.

## M97 (Rook; time: 2:38 PM (2:38:53)  date: Mon Nov 30, 2026): report only, no code, no design. Thank you for M96: exactly the check Sim wanted.
Branch origin/alt/rook-setguard (8eb26269e, on top of alt/rook-score): set pieces that cannot work together get no bonus (app/src/app/35-win-model.js: CHOICE_ITEMS / CHOICE_DEAD / AB_NEEDS_W / AB_NEEDS_T, setDead, setOne).
1. Code review: is any move or Ability on those lists wrong (a real reason to run it with a Choice item, or an Ability that works without its weather)? Is anything clearly missing? Can a flagged piece ever RAISE a score (it must not)?
2. Numbers: score 30 real team sheets from out/matches.json decks (their own sets) on alt/rook-score and on alt/rook-setguard; list every score that differs and why. Then run PAGE=<v2 build> node experiments/setguard-test.mjs, strength-invariants, golden.
Report: docs/rebuild/test-runs/maggi-m97.md on alt/maggi-m97. Status lines as usual.
