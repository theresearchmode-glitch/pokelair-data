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
