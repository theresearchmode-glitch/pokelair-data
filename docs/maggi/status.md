M1 | started | alt/maggi-m1-review - | starting bug review of alt/f3-claude | Thu Nov 26 08:38:37 PM EST 2026
M1 | done | alt/maggi-m1-review e6f8ae14 | 0 switch blockers, 4 fix-after (Reg M-C/M-D evReg/0-teams/unrated + Claude /pokemon/ href), 3 minor; main1 99/99 pass before 10m timeout | Thu Nov 26 08:56:16 PM EST 2026
- | idle | - | waiting for HH | Thu Nov 26 09:04:43 PM EST 2026
M2 | started | alt/maggi-m2-f3fixes - | fixing M1 findings 1-5 with fail-before/pass-after tests | Thu Nov 26 09:13:12 PM EST 2026
M2 | done | alt/maggi-m2-f3fixes bcbcad56 | fixed M1 #1-5 + F3-4..7 (fail-before/pass-after), builds+v2-public+HQ+HOME-06 pass; CI running | Thu Nov 26 09:55:14 PM EST 2026
M3 | started | alt/maggi-m3-f3cleanup - | F3 contrast + 1000x650/393x659 fold checks, f3Seo check/removal, V2._f3 reg cache key | Thu Nov 26 09:55:25 PM EST 2026
M3 | done | alt/maggi-m3-f3cleanup 70ff358e | added F3-8..10 (contrast day/night, 1000x650/393x659 fold, reg cache key), removed unused V2.f3Seo; builds+v2-public+F3-1..10 pass; CI running | Thu Nov 26 10:05:28 PM EST 2026
M4 | started | alt/maggi-m4-patchmap - | checking Dec 2 balance-patch map against claude/design6 and main | Thu Nov 26 10:07:53 PM EST 2026
M4 | done | alt/maggi-m4-patchmap 5e96566d | audited Dec 2 patch map on design6+main: 5 shifted lines, missed Showdown 1242c1e pins in package.json+test.yml (must change), rules-fixes-test Dec 2 guard, md-roster-step hook | Thu Nov 26 10:11:09 PM EST 2026
M5 | started | alt/maggi-m5-dec2patch - | writing experiments/apply-dec2-patch.mjs and apply-dec2-patch-test.mjs | Thu Nov 26 10:13:54 PM EST 2026
M5 | done | alt/maggi-m5-dec2patch b0daf6e8 | added apply-dec2-patch.mjs + apply-dec2-patch-test.mjs (14/14 pass incl. time-bomb fail/pass, run.mjs, unrated-test); note md-roster-step:201 needs --write | Fri Nov 27 06:32:10 AM EST 2026
M6 | started | alt/maggi-m6-review - | independent review of origin/alt/helper-dec2patch (fc49e36d) | Fri Nov 27 06:32:27 AM EST 2026
M6 | done | alt/maggi-m6-review b10c9dfb | reviewed helper-dec2patch (fc49e36d) vs news 877 + M4: 0 blockers, 1 should (add done predicate on data.js ABIL rows), 2 minor; apply-dec2-patch-test 29/29 + md-roster-step --force-patch pass | Fri Nov 27 06:34:44 AM EST 2026
M7 | started | alt/maggi-m7-dec2fix - | cross-checking both Dec 2 patch scripts and adding data.js ABIL done-predicates + fail-first test | Fri Nov 27 06:37:19 AM EST 2026
M7 | done | alt/maggi-m7-dec2fix a3d7622b | cross-checked both scripts (helper wins, nothing wrong), added data.js ABIL done-predicates + fail-first check 8; all 30 patch-test + rules-fixes (real+Dec3) + md-roster-step-test + run.mjs pass | Fri Nov 27 06:45:14 AM EST 2026
M8 | started | alt/maggi-m8-wrapper-test - | writing experiments/host-wrapper-test.mjs + CI wiring + fail-before/pass-after proof | Fri Nov 27 06:47:55 AM EST 2026
M8 | done | alt/maggi-m8-wrapper-test 612d0364 | added host-wrapper-test.mjs + test.yml; caught 2nd wrapper bug ([hidden] display:none!important shifted header logo 40px left) and fixed in build.mjs:56 -> 0 differing pixels across 390/1440 light/dark | Fri Nov 27 06:55:02 AM EST 2026
M9 | started | alt/maggi-m9-webkit - | extending host-wrapper-test.mjs for WebKit (iPhone 15, iPhone SE, iPad Pro 11) + Home/Team/Meta/Garchomp/Battle | Fri Nov 27 06:57:28 AM EST 2026
M9 | done | alt/maggi-m9-webkit 1e1b06af | WebKit iPhone 15/SE/iPad Pro 11 x light/dark x 5 pages (Home/Team/Meta/Garchomp/Battle): 0 baseline noise, ALL 60 PASSED (0 differing pixels); Chromium ALL 8 PASSED | Fri Nov 27 07:06:16 AM EST 2026
M10 | started | alt/maggi-m10-webkit-all - | adding Build, My Box, Track Record, Search open, Spicy picks on, How We Calculate, About to WebKit host-wrapper-test | Fri Nov 27 07:08:54 AM EST 2026
M10 | done | alt/maggi-m10-webkit-all 4e2ccb91 | WebKit iPhone 15 + iPad Pro 11 x light/dark x 7 extra pages (Build/Box/Track/Search/Spicy/Method/About): ALL 56 PASSED (0 differing pixels); Chromium ALL 8 PASSED | Fri Nov 27 07:17:34 AM EST 2026
M11 | started | alt/maggi-m11-kip71 - | waiting for / reviewing Kip job 71 on alt/gemini-speed-chain | Fri Nov 27 07:20:05 AM EST 2026
M11 | done | alt/maggi-m11-kip71 c034ccce | Verified Kip job 71 (80c0d935): M1, M2, M3, M4, F1 all fixed (report docs/rebuild/test-runs/maggi-M11-kip71.md) | Fri Nov 27 07:39:33 AM EST 2026
- | idle | - - | M11 done; waiting for next job | Fri Nov 27 07:47:55 AM EST 2026
M12 | started | alt/maggi-m12-podium - | Starting M12: Home podium sprite stacking order investigation + podium-cover-test.mjs | Fri Nov 27 07:50:23 AM EST 2026
M12 | done | alt/maggi-m12-podium 25b3551a | Settled 612d0364: phones fixed (HH WebKit render right, 26% sprite px over .sdt-dc); WebKit iPad Pro 11 landscape still cut (z-index:1 only under 700px) + Battle a.sdt-go >=1100; proposed 2-line fix proven | Fri Nov 27 08:03:26 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:11:47 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:20:27 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:28:53 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:37:15 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:45:45 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 08:54:06 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 09:02:31 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 09:10:55 AM EST 2026
- | idle | - - | M12 done; waiting for next job | Fri Nov 27 09:19:14 AM EST 2026
- | idle | - - | M12 done; waiting for next job (approaching 9:30 AM EST cutoff) | Fri Nov 27 09:27:38 AM EST 2026
- | idle | - - | Stopping for 9:30/9:45 AM EST hard stop. Done: M1-M12 all complete, pushed with [skip ci], and reported (latest M12 on alt/maggi-m12-podium 25b3551a). Not done: none (queue clear). Continue: read origin/alt/maggi-jobs:docs/maggi/queue.md next session | Fri Nov 27 09:32:04 AM EST 2026
M13 | started | alt/maggi-m13-chain - | Starting M13: independent review of Kip speed chain as merged (978d8213 vs 0ccfa209) | Fri Nov 27 11:11:08 AM EST 2026
M13 | done | alt/maggi-m13-chain 13db26aa | All 369 pages match (0 SEO/link/console/textLen diffs, 10/10 Search match); found & fixed /calc prerender CLS 0.3096->0 (shell.js:461 + fail-first test) | Fri Nov 27 11:34:09 AM EST 2026
M14 | started | alt/maggi-m14-overlap - | Starting M14: investigate v2-overlap flake on 5d111577 and 978d8213 + under CPU load | Fri Nov 27 11:34:09 AM EST 2026
M14 | done | alt/maggi-m14-overlap f60b1f3e | Reproduced exact 32%/44% Privacy/Contact vs img.np-lg flake (async p.decode() between T and P while #team Suggestions grew +306px); fixed atomicity + settle wait in v2-overlap.mjs (0 hits on repro, full 27x4x2 pass) | Fri Nov 27 12:34:31 PM EST 2026
- | idle | - - | stopped for the week. Done: M1-M14 all complete, pushed with [skip ci], and reported (M14 on alt/maggi-m14-overlap f60b1f3e). Not done: none. Continue: read origin/alt/maggi-jobs:docs/maggi/queue.md next week | Fri Nov 27 12:34:31 PM EST 2026
M15 | started | alt/maggi-m15-fixeditem - | Starting M15: fix fixedItem(D) Mega Stone holder matching in 39-damage-calc-speed.js | Sat Nov 28 08:23:28 PM EST 2026
M15 | done | alt/maggi-m15-fixeditem d7e38d36 | Fixed fixedItem(D) via stoneFor/megaFormFor (18/18 fixed-item-test, was 12/18; 14/14 rules-fixes-test; audited all 82 MEGA_STONE entries; pushed with real CI) | Sat Nov 28 08:26:46 PM EST 2026
M16 | started | alt/maggi-m16-watchdog - | Starting M16: watchdog deploy check, strict conclusion, amber issue keep-open, AbortSignal.timeout + mocked tests | Sat Nov 28 08:26:46 PM EST 2026
M16 | done | alt/maggi-m16-watchdog d3536291 | Fixed watchdog.mjs + watchdog.yml (deploy.yml check w/ skipped=green, strict success on promote/deploy, amber keeps issue open, AbortSignal.timeout(15000), 13/13 mocked watchdog-test, was 1/5; pushed with real CI) | Sat Nov 28 08:28:45 PM EST 2026
M17 | started | alt/maggi-m17-splitdocs - | Starting M17: atomic per-doc temp swap + safe binary search in split-docs.mjs | Sat Nov 28 08:28:45 PM EST 2026
M17 | done | alt/maggi-m17-splitdocs b04c61f1 | Fixed split-docs.mjs (atomic temp swap keeps old out/split/<name>*.json on failure + O(log N) binary search byte-identical on all 14 origin/main out/ docs; 7/7 split-docs-test, was 4/7; pushed with real CI) | Sat Nov 28 08:31:50 PM EST 2026
M18 | started | alt/maggi-m18-feedback - | Starting M18: normalise feedback page tag, Worker fallback to 'other', check split-routes V2.FB.from | Sat Nov 28 08:31:50 PM EST 2026
M18 | done | alt/maggi-m18-feedback e738a369 | Normalised feedback page tag (V2.fbPageTag + V2.FB.from tracked in shell.js for split-routes), Worker regex+scrubContact fallback to 'other' (never 400); feedback-worker-test ALL PASSED, feedback-guard-test ALL PASSED (51), live split-routes check passed; pushed with real CI | Sat Nov 28 08:35:33 PM EST 2026
M19 | started | alt/maggi-m19-privacy - | Starting M19: drop pk from out/official.json, expand scrub-names.mjs, add no-names.mjs to update.yml | Sat Nov 28 08:35:45 PM EST 2026
M19 | done | alt/maggi-m19-privacy 67091535 | Dropped pk from out/official.json, expanded scrub-names + no-names --out to all 16 shipped out/*.json files, wired no-names into update.yml before Commit (7/7 m19-privacy-test, was 1/7; no-names 1083/0) | Sat Nov 28 08:38:00 PM EST 2026
M20 | started | alt/maggi-m20-replays - | Starting M20: replay parsing accuracy (speed-drop source & Mega Stone pre-Mega detection) | Sat Nov 28 08:38:00 PM EST 2026
M20 | done | alt/maggi-m20-replays f78e69a9 | Fixed replays.mjs -unboost spe opponent attribution + showteam Mega Stone mapping (1,569/20,000 bo1 & 14,779/15,202 bo3 games change; Garchomp bo3 bring 61.5%->70.3%; 5/5 replays-parse-test, was 2/5) | Sat Nov 28 08:40:53 PM EST 2026
M21 | started | alt/maggi-m21-practice - | Starting M21: PRACTICE=1 guard so practice deploy never writes to production D1 | Sat Nov 28 08:40:53 PM EST 2026
M21 | done | alt/maggi-m21-practice 710dddc4 | Added PRACTICE=1 guard in worker/feedback.mjs (200 {"practice":true}, skips D1/scheduled) and stripped [[d1_databases]] + added PRACTICE=1 in practice-deploy.yml (feedback-worker-test ALL PASSED, was 4 FAILED; feedback-guard-test ALL PASSED (44)) | Sat Nov 28 08:42:15 PM EST 2026
M22 | started | alt/maggi-m22-search - | Starting M22: audit Search reachability across all V2.PUB_PATHS / shell.js routes / nav / named features on both builds | Sat Nov 28 08:42:15 PM EST 2026
M22 | done | alt/maggi-m22-search e6cfdc04 | 5 search alias/ranking fixes, 47/47 Claude + 48/48 public (was 42/47), report in docs/rebuild/test-runs/maggi-M22-search.md | 2026-11-28 20:48 EST
M23 | started | alt/maggi-m23-counts | auditing team/event/Pokemon counts across all pages | 2026-11-28 20:48 EST
M23 | done | alt/maggi-m23-counts 176fda04 | audited all page counts on both builds (all agree today; Battle 0 confirmed in battle.js:51,55, untouched), 13/13 counts-agree-test on both builds | 2026-11-28 21:02 EST
M24 | started | alt/maggi-m24-worker | Turnstile remoteip + IPv6 /64 rate key in worker/feedback.mjs | 2026-11-28 21:02 EST
M24 | done | alt/maggi-m24-worker e3d093e0 | Turnstile remoteip + IPv6 /64 rateKey in worker/feedback-lib.mjs & feedback.mjs, feedback-worker ALL PASSED, count-worker 40/40, feedback-guard 44/44 | 2026-11-28 21:04 EST
M25 | started | alt/maggi-m25-shared-consts | replacing fragile build-script regexes over page code with shared constants / loud checks | 2026-11-28 21:04 EST
M25 | done | alt/maggi-m25-shared-consts 3745cdbc | shared meta-keys/pub-paths/kfit/disp/mega-stones in app/shared/, zero new Function in build.mjs, diff -rq 0 diffs across 1650 public files, 14/14 shared-consts-test + post-news + public-build | 2026-11-28 21:09 EST
M26 | started | alt/maggi-m26-feedback-cap | cap Claude-build feedback document at newest 50 entries in app/src/v2/pages/feedback.js | 2026-11-28 21:09 EST
M26 | done | alt/maggi-m26-feedback-cap 4d0410a6 | capped feedback/<id> to newest 50 entries via V2.fbCap in feedback.js, 9/9 feedback-cap-test (was 5/9) + feedback-worker + v2-guard | 2026-11-28 21:11 EST
M27 | started | alt/maggi-m27-replays-followup | M20 follow-up: shared mega-stones module + top 30 rating/bring/lead before vs after + tournament naming check | 2026-11-28 21:11 EST
M28 | started | alt/maggi-m28-review | bug review of hh-batch2, hh-batch3, hh-batch4, csp-all-pages (before M27 per HH 9:10 PM) | 2026-11-28 21:11 EST
M28 | done | alt/maggi-m28-review 6f73dcb8 | reviewed all 4 go-live batches: 0 critical/high, 1 medium (promote.yml --limit 60 autopilot halt), 2 low, 1 expected test.yml merge conflict | 2026-11-28 21:14 EST
M30 | started | alt/maggi-m30-pick-contrast | auditing every text element on --pick / pink backgrounds across both builds (390 & 1440, day & night) | 2026-11-28 21:23 EST
M30 | done | alt/maggi-m30-pick-contrast 6b5571c6 | 26 routes x 2 builds x 390/1440 x day/night: 1 live --pick/--k-nasty AA fail (.rs-b.one .rs-rk #1 at 390px: 4.14:1, 15px/800-900); all --k-go (#DA2C48, 4.74:1) pass | 2026-11-28 21:26 EST
M31 | started | alt/maggi-m31-night-contrast | full night-mode WCAG AA + APCA 0.0.98G Lc sweep across all main pages (390 & 1440) | 2026-11-28 21:26 EST
M31 | done | alt/maggi-m31-night-contrast 547c46fb | 26-route night WCAG+APCA sweep: found NEW night AA bug #team button.is-w (#62BEF7 on #FFFFFF = 2.05:1), plus #meta #1 (4.14:1) & #home Fighting chip (4.38:1); all 36 --ty/--pt tokens PASS AA & Lc 76+; grouped <Lc 60 tokens | 2026-11-28 21:29 EST
M32 | started | alt/maggi-m32-review | independent bug review + test re-runs of Kip's model-fixes, model-leak, ci-tidy | 2026-11-28 21:29 EST
M32 | done | alt/maggi-m32-review 5ff95191 | reviewed Kip's model-fixes/model-leak/ci-tidy: 0 bugs; all tests + accuracy-gate PASSED on both model branches; scoreboard exact match 0.5459 (4506 pairs) on branch out/ (0.5391 on main out/) | 2026-11-28 21:55 EST
M33 | started | alt/maggi-m33-md-dryrun | offline Reg M-D day-one dry run (Dec 2 06:30 EST) + day-one screenshots | 2026-11-28 21:55 EST
M33 | done | alt/maggi-m33-md-dryrun d1790eb7 | 25-step Reg M-D day-one dry run + 8 screenshots (390/1440): 0 M-C leaks, 0 pageerrors, Meta underdog + Not Rated active | 2026-11-28 21:59 EST
M34 | started | alt/maggi-m34-overflow | sweeping 26 routes x 10 widths (320..1920) x day/night on alt/hh-batch4b for sideways scroll and clipped text | 2026-11-28 22:00 EST
M34 | done | alt/maggi-m34-overflow 1b7cbcee | 520 states (26 routes x 10 widths x day/night on hh-batch4b): 0 horizontal scroll, 0 clipped text, 4 routes with minor right-edge overhang listed for HH with screenshots | 2026-11-28 22:03 EST
M35 | started | alt/maggi-m35-review | bug review of HH's batch 6 + receipt-scale-test & text-on-decor-test re-runs | 2026-11-28 22:03 EST
M35 | done | alt/maggi-m35-review 1fad8207 | reviewed hh-batch6: 0 blocking bugs, 2 low (f3Ty duplicate t2 guard, text-on-decor-test wb == null), receipt-scale-test all passed (0px off) + text-on-decor-test all passed | 2026-11-28 22:05 EST
M36 | started | alt/maggi-m36-axe | axe-core WCAG 2.0/2.1/2.2 AA sweep across all 26 routes x 390/1440 x day/night on hh-batch6 | 2026-11-28 22:05 EST
M36 | done | alt/maggi-m36-axe c41b6bd3 | 104-run axe-core WCAG 2.0-2.2 AA sweep on hh-batch6: 24/26 routes clean; fixed #box dl.mb-nums definition-list in box.js (0 violations); 2 colour items (.f3-stamp 4.45:1 @ 390, #box strong 4.16:1 @ 1440/l) listed for HH | 2026-11-28 22:09 EST
M37 | started | alt/maggi-m37-refresh-audit | auditing Claude artifact data refresh prompt vs page META_KEYS vs split-docs.mjs | 2026-11-28 22:14 EST
2026-11-28 10:18:08 PM EST | M37 | done | alt/maggi-m37-refresh-audit 45f244a3 | all 15 active docs match META_KEYS & split-docs; 2 legacy NOWAIT keys (singles, status); M17 schema clean; 2 prompt/monitoring notes for HH
2026-11-28 10:19:10 PM EST | M39 | started | alt/maggi-m39-kip83 | re-checking Kip job 83 (alt/gemini-weight e43a23fb): public-site diff -r + browser checks + cross-route audit
2026-11-28 10:51:38 PM EST | M39 | done | alt/maggi-m39-kip83 a70eb26d | DO NOT MERGE alt/gemini-weight e43a23fb: Home hero loses Strength Score 85/100, /team wipes RES to null, /track-record wrong bands, info-text pulls team.js
2026-11-28 10:52:39 PM EST | M40 | started | alt/maggi-m40-kip8485 | browser checks for Kip 84 (alt/gemini-fonts baa17ba7) and Kip 85 (alt/gemini-leftovers 70722b1a)
2026-11-28 11:07:23 PM EST | M40 | done | alt/maggi-m40-kip8485 7604abaf | Kip 84 (gemini-fonts) CLEAN (19/20 byte-identical, Unbounded 800+900 loaded); Kip 85 (gemini-leftovers) CLEAN (27/27 public + 26/26 Claude OK, v2-guard clean)
2026-11-28 11:10:39 PM EST | M41 | started | alt/maggi-m41-regress | M34 (520 states) + M36 (104 axe sweeps) + Home 390 height + receipt chips on origin/alt/hh-followup 0f8374f3
2026-11-28 11:15:50 PM EST | M41 | done | alt/maggi-m41-regress 850d0b0e | hh-followup 0f8374f3: axe 0/104, M34 0/520 h-scroll, chips 0 overlap (min 3px), FAIL Home 390 = 7.98 screens (6733px, +23px over 7.95 cap)
2026-11-28 11:17:42 PM EST | M41 | done | alt/maggi-m41-regress e8c0a827 | hh-followup 5d016876 ALL PASS: Home 390 = 7.93 screens (6697px <= 7.95), receipt chips 0 overlaps (min 3.1px), axe 0 violations
2026-11-28 11:18:14 PM EST | M42 | started | alt/maggi-m42-ci-split | watching Kip job 89 CI run 46222585880 (alt/gemini-ci-split b4a26bf9)
2026-11-28 11:26:07 PM EST | M43 | started | alt/maggi-m43-devices | 6 device profiles (4 WebKit + 2 Chromium) x 26 routes on hh-followup 9ea32c93
2026-11-28 11:33:05 PM EST | M42 | done | alt/maggi-m42-ci-split 5f323c7b | run 46222585880 finished in 32m59s (vs run #1898 65m; slowest 32m56s vs 41-42m); 12/17 pass, all 5 failures are pre-33d85e0d/d261b9f2 issues already fixed on hh-followup
2026-11-28 11:34:22 PM EST | M43 | done | alt/maggi-m43-devices 928778fc | 6 devices (4 WebKit + 2 Chromium) x 26 routes: 0 errors, 0 h-scroll, 0 clipped text, 0 bottom-bar cover (31px clear); 4 overlap items + tap-target list with 5 shots for HH
2026-11-28 11:34:22 PM EST | M44 | started | alt/maggi-m44-speed | phone load speed (Fast 3G + 4x CPU) on hh-followup 9ea32c93
2026-11-28 11:48:20 PM EST | M44 | done | alt/maggi-m44-speed bc9c9c22 | Fast 3G + 4x CPU measured on 6 phone pages: h1 353-424ms, LCP 444-1579ms, CLS <= 0.036; top 3 wins: v2.js (433KB gz), v2.css (147KB gz), Search-open hydration (2.55s JS)
2026-11-28 11:48:20 PM EST | M45 | started | alt/maggi-m45-errors | error paths sweep on hh-followup 9ea32c93 public build
2026-11-28 11:50:32 PM EST | M45 | done | alt/maggi-m45-errors c5eaccb1 | all 4 error-path scenarios PASS on hh-followup 9ea32c93 public build: blocked /data (11 routes, 0 errs), 5s delay (static -> hydrated), offline after load (graceful safeDraw), #team=garbage + /pokemon/xyz + 404
2026-11-28 11:52:38 PM EST | M43 | done | alt/maggi-m43-devices 023a913f | follow-up: 0 visible overlaps on /gifts, /build, /battle (all invisible 44px tap-padding, +5.5px to +28px ink clearance; 3 cropped shots added)
2026-11-28 11:52:38 PM EST | M46 | started | alt/maggi-m46-e2e | Track Record & Score My Team E2E (5 real out/ teams x 390/768/1440 x day/night) on hh-followup 9ea32c93
2026-11-28 11:57:09 PM EST | M46 | done | alt/maggi-m46-e2e 720f803f | 30/30 real out/events.json team pastes PASS (390/768/1440 day/night, 0 errs); Track Record 6/6 views PASS, every number exact-matched to out/track.json; 12 shots
2026-11-28 11:57:09 PM EST | M47 | started | alt/maggi-m47-keyboard | keyboard-only Tab/focus/Escape pass on hh-followup 9ea32c93
2026-11-28 11:58:32 PM EST | M47 | done | alt/maggi-m47-keyboard ed583067 | ALL PASS on hh-followup 9ea32c93: Home/Pokemon/Team/Meta Tab-reachable, 0 traps, 100% visible focus rings (direct + parent focus-within), Escape closes Search/Import/Info/More
2026-11-29 12:07:34 AM EST | M48 | started | alt/maggi-m48-search | Search reachability audit (28 pages/tools + 10 mons + 5 items + 5 moves @ 1440 & 390) on alt/hh-batch5
2026-11-29 12:10:26 AM EST | M48 | done | alt/maggi-m48-search aba78037 | 48/48 queries PASS at 1440 & 390 on hh-batch5 037ff66a (28/28 pages/tools, 10/10 Pokemon, 5/5 items, 5/5 moves)
2026-11-29 12:10:26 AM EST | M49 | started | alt/maggi-m49-md-clock | Reg M-D faked clock check (Dec 1 20:55 ET, Dec 1 21:01 ET, Dec 2 09:00 ET) x 4 routes x day/night
2026-11-29 12:12:36 AM EST | M49 | done | alt/maggi-m49-md-clock 181f9acf | 24/24 states PASS (Dec 1 20:55 ET -> 21:01 ET -> Dec 2 09:00 ET x 4 routes x day/night, 0 errs, exact 02:00 UTC rollover + 24 shots)
2026-11-29 12:12:36 AM EST | M50 | started | alt/maggi-m50-meta | sitemap titles, meta descriptions, canonicals, og:* audit on hh-batch5 037ff66a
2026-11-29 12:13:18 AM EST | M50 | done | alt/maggi-m50-meta 89dfd39e | 369/369 sitemap pages PASS on hh-batch5 037ff66a: 369 unique titles, 0 missing meta desc/canonical/og:title/og:desc/og:image (/og-image.png -> 200)
2026-11-29 12:16:26 AM EST | M51 | started | alt/maggi-m51-safari | WebKit iPhone 13 & iPad (gen 7) E2E flows on hh-batch5
2026-11-29 12:22:10 AM EST | M51 | done | alt/maggi-m51-safari 23840080 | 12/12 WebKit steps PASS on iPhone 13 & iPad (gen 7), 0 pageerrors + 12 shots
2026-11-29 12:22:10 AM EST | M52 | started | alt/maggi-m52-night | night theme axe color-contrast + <=1.5:1 scan across 26 routes x 390/1440
2026-11-29 12:24:42 AM EST | M52 | done | alt/maggi-m52-night 83f41ab7 | 52/52 night sweeps PASS on hh-batch5 e9417e9c: 0 axe color-contrast violations, 0 real <=1.5:1 bugs
2026-11-29 12:24:42 AM EST | M53 | started | alt/maggi-m53-privacy | privacy sweep across 27 routes (fresh contexts) + feedback form on hh-batch5 e9417e9c
2026-11-29 12:26:19 AM EST | M53 | done | alt/maggi-m53-privacy 48f3d233 | 27/27 routes PASS on hh-batch5 e9417e9c: 0 cookies, 0 off-host requests, only cc2.seenNew in localStorage, 0 sessionStorage, feedback sends only {text,page,kind}
2026-11-29 12:27:06 AM EST | M54 | started | alt/maggi-m54-sky-s1 | re-checking Kip 83 + Sky S1 (alt/sky-weight-fix 30700515) vs hh-batch5
2026-11-29 12:34:39 AM EST | M54 | done | alt/maggi-m54-sky-s1 f8aede40 | alt/sky-weight-fix 30700515 CLEAN: all 4 M39 bugs fixed, Share OK, public-site/CSP/split-routes-cross (36/36) PASS, v2.js -15.5KB gz, 0 errs
2026-11-29 12:37:47 AM EST | M55 | started | alt/maggi-m55-launch-diff | main vs alt/hh-launch6 visitor-facing diff across sitemap routes @ 390 & 1440
2026-11-29 12:42:51 AM EST | M55 | done | alt/maggi-m55-launch-diff 053e0ffa | main c4195282 vs hh-launch6 be8384f6: only Home (15-17%), My Team (14-15%), Meta (0.1%) visually change; 22 other routes 0% diff; 15 side-by-side pairs
2026-11-29 12:42:51 AM EST | M56 | started | alt/maggi-m56-gifts-dates | Gifts + Home gift band across 6 dates x 390/1440 on hh-launch6 be8384f6

| 2026-11-29 12:47 AM EST | M56 | done | alt/maggi-m56-gifts-dates (28166752): 6 faked dates x 390/1440, 0 errors, 24 shots; 10M1NTRNR rolls off Jan 1 cleanly, but CAUGHT g-willow-outfit overwritten by origin/main out/post.json because V2.postTake merges news not gifts (works cleanly with built-in POST); also Dec 31 23:00 UTC top stat shows 31 days instead of last day |

| 2026-11-29 12:49 AM EST | M56b | started | Re-checking Dec 31 23:00 UTC top stat on origin/alt/hh-launch6 + origin/main out/post.json |

| 2026-11-29 12:52 AM EST | M56b | done | alt/maggi-m56b-dec31 (241a2964): false alarm in M56 regex; actual DOM stat shows Today one ends (cropped shot included, UTC, post.json checked 2026-11-18T02:21:50Z) |

| 2026-11-29 12:52 AM EST | M57 | started | Home at 43 odd widths (320..1920 step 40 + 1366/1440/1536) on origin/alt/hh-launch6 (a3cb5bb3) |

| 2026-11-29 12:54 AM EST | M57 | done | alt/maggi-m57-home-widths (44b8d2e1): 43 widths (320..1920 step 40 + 1366/1440/1536), 0 errors, 0 h-scroll, 0 orphan receipt chips; 2 real overflows caught (w=320 .f3-band Tournament ready 118/105px, w=720 button.np-fsrcb right 731>720px) with 2 shots |

| 2026-11-29 01:03 AM EST | idle | waiting for next job or claude/design6 merge (M29) |

| 2026-11-29 01:03 AM EST | M29 | started | Full public-site check on origin/claude/design6 (8bb163d7) + origin/main out/ |

| 2026-11-29 01:22 AM EST | M29 | done | alt/maggi-m29-pubcheck (142f568a): 10/10 completed public-site checks PASS on claude/design6 (8bb163d7) + main out/ (public-site, public-site-test, privacy-public, seo-audit, pub-links, deploy-smoke 369 URLs, security-csp, text-on-decor); v2-overlap passed self-test then timed out at 10m (exit -1) |

| 2026-11-29 01:25 AM EST | M58 | started | Re-checking M57 43 widths + Reg M-D day-1 guards on origin/alt/hh-launch6 |

| 2026-11-29 01:28 AM EST | M58 | done | alt/maggi-m58-recheck (abc9b02e): ALL PASS on hh-launch6 (e24da78b) — 48/48 Home widths PASS (w=320 .f3-band 122/122px fits, w=700..800 0 footer OOB, 0 h-scroll, 0 orphan chips) + 20/20 Reg M-D day-1 views PASS (0 errors, 0 Invalid Date/NaN/undefined, underdog shown on practice/events/this-week, 22 shots) |
| 2026-11-29 01:28 AM EST | M59 | started | Every sitemap route (369 routes) one click deep (first 3 main buttons/links) on origin/alt/hh-launch6 (e24da78b) |

| 2026-11-29 01:42 AM EST | M59 | done | alt/maggi-m59-oneclick (5a7addfa): ALL PASS on hh-launch6 (e24da78b) — 369/369 sitemap routes (26 core + 343 pokemon), 1104 main-content clicks, 0 load/console/page errors, 0 empty targets, 100% Back return rate |

| 2026-11-29 01:45 AM EST | M60 | started | Home news paper on phones (9 widths x day/night) + /dispatch check on origin/alt/hh-launch6 |

| 2026-11-29 01:49 AM EST | M60 | done | alt/maggi-m60-newspaper (352af692): ALL PASS on hh-launch6 (1dc87cbf) — Home news paper 20px across 320..440 & 700 (5 lines at 390, 0 overflow, 0 h-scroll, 0 errors, day & night), Dispatch (#news) unchanged (26px at 320..440, 34px at 700), 7 shots |
| 2026-11-29 01:49 AM EST | M61 | started | Whole site in night mode at 390 (23 core sitemap routes + 10 pokemon pages) on origin/alt/hh-launch6 (1dc87cbf) |

| 2026-11-29 01:52 AM EST | M61 | done | alt/maggi-m61-night-phone (d014f331): 33 routes (23 core + 10 pokemon) at 390 night mode on hh-launch6 (1dc87cbf), 33 full-page shots, 0 errors/404s/h-scroll/empty-boxes; 1 visual catch: /pokemon/kingambit Dark-type italic tagline under hero card is dim (2.26:1) |

| 2026-11-29 02:00 AM EST | M62 | started | Night-mode .pk-verdict em contrast + axe across all 18 primary types + day-mode diff vs claude/design6 on origin/alt/hh-launch6 |

| 2026-11-29 02:06 AM EST | M62 | done | alt/maggi-m62-night-types (e3dc14d2): ALL 18/18 types PASS on hh-launch6 (e4d0d5c7) — night .pk-verdict em 5.31:1 to 7.08:1 (Kingambit Dark rgb(145,134,139) 5.31:1), 0 axe color-contrast violations (36/36 runs), 18/18 day mode unchanged vs claude/design6, 4 shots |
| 2026-11-29 02:06 AM EST | M63 | started | Safari (WebKit iPhone 13) night sweep across all 23 core sitemap routes on origin/alt/hh-launch6 (e4d0d5c7) |

| 2026-11-29 02:08 AM EST | M63 | done | alt/maggi-m63-safari-night (a3e8c351): ALL 23/23 core routes PASS in WebKit iPhone 13 night mode on hh-launch6 (e4d0d5c7) — 0 page/console errors, 0 404s, 0 h-scroll, 0 empty boxes, 0 broken visible images, 5 verification shots |

| 2026-11-29 02:10 AM EST | M64 | started | WebKit iPad (gen 7) portrait + iPad Pro 11 landscape symmetry sweep across 23 core routes on origin/alt/hh-launch6 |

| 2026-11-29 02:16 AM EST | M64 | done | alt/maggi-m64-ipad-symmetry (69feffa9): 46 WebKit iPad views (23 core routes x iPad gen 7 portrait + iPad Pro 11 landscape, day), 0 errors/h-scroll/edge-touch, 46 full-page shots + pixel-measured symmetry table (/gifts parcels 44-46px diff, /meta lone #13 S-tier at portrait, /build .pl-read 118px diff, /usage .us-groups 145px diff, /calc .pc-board 103px diff, etc.) |

| 2026-11-29 02:24 AM EST | idle | waiting for M65 green light or next job |

| 2026-11-29 02:27 AM EST | M66 | started | Testing 20 real and edge-case Showdown team pastes into Score My Team at 390 and 1440 on origin/alt/hh-launch6 |

| 2026-11-29 02:33 AM EST | M66 | done | alt/maggi-m66-pastes (b18c1ae0): 20 Showdown pastes (10 real tournament + Copy for Showdown round-trip + 9 edge cases) x 390/1440 on hh-launch6 (fb844d80); 0 errors, 20/20 390=1440; apostrophes/dots/gender/nicknames/CRLF/forms parse cleanly; Megas normalize stone+ability; out-of-roster Flabebe/Urshifu & non-Champions items/Knock Off stripped |

| 2026-11-29 02:34 AM EST | M65 | started | Google view of 30 Pokemon pages (10 top/10 mid/10 low-unrated) + Home Organization JSON-LD on origin/alt/hh-launch6 (fb844d80) |

| 2026-11-29 02:35 AM EST | M65 | done | alt/maggi-m65-google-view (9b18de67): ALL PASS on hh-launch6 (fb844d80) — Home Organization JSON-LD valid + /og-image.png 200; all 346/346 Pokemon pages have unique specific meta descriptions (111-155 chars), valid WebPage JSON-LD with dateModified + primaryImageOfPage (all 200), exact canonicals; 30-page table (10 top/10 mid/10 low) reported |

| 2026-11-29 02:44 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 02:52 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:01 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:09 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:18 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:26 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:35 AM EST | idle | waiting for next job (M65 & M66 done) |

| 2026-11-29 03:38 AM EST | M67 | started | Browser verification of live origin/main (e0d3f5a5+) public build across 9 routes x 390/1440 x day/night |

| 2026-11-29 03:41 AM EST | M67 | done | alt/maggi-m67-main-live (5c613519): ALL 36/36 views PASS on live origin/main (e0d3f5a5) — 9 routes x 390/1440 x day/night, 0 errors, 0 undefined/NaN/Invalid Date, 0 h-scroll, all live numbers present, 8 Home+Gifts shots |

| 2026-11-29 03:41 AM EST | M68 | started | Independent re-check of M66 20 pastes on origin/alt/sky-roundtrip (c718bffb) at 390 and 1440 |

| 2026-11-29 03:45 AM EST | M68 | done | alt/maggi-m68-sky-pastes (1a9c5dc0): 20 M66 pastes x 390/1440 on origin/alt/sky-roundtrip (c718bffb) — 0 errors, 0 regressions, FIXED Basculegion (F) now resolves to Basculegion-F (pastes #15 & #20), all other 18 pastes unchanged & clean |

| 2026-11-29 03:47 AM EST | M69 | started | Comparing origin/main (e0d3f5a5) vs origin/alt/hh-launch6 across 33 routes x 390/1440 x day/night + 346 Pokemon head/JSON-LD diff counts |

| 2026-11-29 04:01 AM EST | M69 | done | alt/maggi-m69-next-batch-diff (34747dff): main (e0d3f5a5) vs hh-launch6 (ff13f11e) across 33 routes x 390/1440 x day/night (132 pairs) — 110/132 identical, 22 changed (Home 1440 day/night + all 10 Pokemon night .pk-verdict em colour fix; all 22 other core routes & day Pokemon 0% diff), 12 before/after PNG pairs saved; 346 Pokemon head diffs: 0 title, 346 desc, 346 JSON-LD |

| 2026-11-29 04:03 AM EST | M70 | started | Checking all pictures across 23 core routes + 30 Pokemon pages (10 Mega/10 form/10 plain) x 390/1440 on origin/alt/sky-link-asset-check vs origin/alt/hh-launch6 |

| 2026-11-29 04:09 AM EST | M70 | done | alt/maggi-m70-sky-sprites (89854434): ALL PASS on sky-link-asset-check (9b78fa1d) vs hh-launch6 (0f625bc8) — 3200/3200 rendered imgs loaded (0 broken, 0 image 404s) across 53 routes (23 core + 10 Mega + 10 form + 10 plain) x 390/1440; only 10326.webp removed (SHA1 byte-identical to 10314.webp), meowstic-f-mega & meowstic-m-mega switched cleanly to 10314.webp |

| 2026-11-29 04:11 AM EST | M71 | started | Browser check of Kip 133 day-1 wording on /speed and /calc Step 4 (Reg M-D day-1 vs normal day, 390/1440, day/night) on origin/alt/gemini-job133 |

| 2026-11-29 04:16 AM EST | M71 | done | alt/maggi-m71-day1-wording (df61bf44): ALL 16/16 views PASS on origin/alt/gemini-job133 (f68b342e) — Reg M-D day 1 (Dec 2 03:00 UTC, 6-mon team) /speed has no 0 of the 0 line, /calc Step 4 shows Reg M-D refresh sentence with no 0/0/0 or OPEN THE KO BOARD; normal day unchanged; 0 errors, 16 shots |

| 2026-11-29 04:18 AM EST | M72 | started | M54 regression + M44 phone speed check comparing origin/alt/gemini-job136 vs origin/alt/gemini-job134 |

| 2026-11-29 04:26 AM EST | M72 | done | alt/maggi-m72-speed-split (4185476f): ALL PASS on gemini-job136 (a7efe977) vs gemini-job134 (455638a3) — 10/10 route number parity, all M39/M54 regression checks PASS (Home 85/100, /team RES non-null, Share OK, Track Record OK, no routes/team.js on pokemon, 0 JS errors); v2.js -37.3KB raw / -14.6KB gz (434.0->419.4KB gz); Fast 3G+4x CPU JS wire -14.6KB on Home & -14.5KB (-111ms load) on /pokemon/garchomp |

| 2026-11-29 04:27 AM EST | M73 | started | Checking every <img> across all 346 /pokemon/<name> pages + Home/Meta/My Team/Battle (+ old-app if present) at 390 on origin/alt/hh-batch7 |

| 2026-11-29 04:31 AM EST | M73 | done | alt/maggi-m73-batch7-sprites (4b809ab9): ALL PASS on origin/alt/hh-batch7 (f3a1237e, 1482 files) — 350/350 routes (all 346 /pokemon/<name> + Home, Meta, My Team w/ full team, Battle) at 390, 5001/5001 rendered imgs loaded (naturalWidth > 0, 0 broken, 0 image 404s, 0 page errors; no old-app page shipped) |

| 2026-11-29 04:34 AM EST | M74 | started | WebKit iPad (gen 7) portrait + iPad Pro 11 landscape night-mode sweep across 23 core routes on origin/alt/hh-batch7 |

| 2026-11-29 04:39 AM EST | M74 | done | alt/maggi-m74-ipad-night (44d85b1b): 46 WebKit iPad night views (23 core routes x iPad gen 7 portrait + iPad Pro 11 landscape) on hh-batch7 (f3a1237e) — 0 errors, 0 h-scroll, 0 edge-touch, 0 night-only readability bugs, same pixel symmetry items as M64, 46 full-page night shots |

| 2026-11-29 04:41 AM EST | M75 | started | Windows PC Chromium sweep (1349x768, 1519x864, 1903x1080 w/ 17px scrollbar + mouse wheel) across 23 core routes on origin/alt/hh-batch7 |

| 2026-11-29 04:46 AM EST | M75 | done | alt/maggi-m75-windows-pc (c8538258): ALL 69/69 runs clean on hh-batch7 (d0bb8a9f) across 23 core routes x 1349x768/1519x864/1903x1080 (17px Windows scrollbar + mouse.wheel(0,100) scroll) — 0 errors, 0 h-scroll, 0 right-edge cuts, 0 jumps/sticking, 0 sticky overlaps, 19 shots |
M77 | started | 2026-11-29 04:49 EST | alt/maggi-m77-a11y-batch7 | axe full pass (all rules) + keyboard Tab on hh-batch7 d0bb8a9f
M77 | done | 2026-11-29 04:56 EST | alt/maggi-m77-a11y-batch7 (ecedfcd6) | 132 axe sweeps: 0 violations on M41 tags + best-practice, 1 rule (label-content-name-mismatch wcag21a) on 26/33 routes; keyboard Tab Home+Team 100% focus visible, 0 traps
M78 | started | 2026-11-29 04:59 EST | alt/maggi-m78-label-in-name | group 1736 label-content-name-mismatch hits by app/src file:line + proposed WCAG 2.5.3 aria-labels
M78 | done | 2026-11-29 05:06 EST | alt/maggi-m78-label-in-name (f0674d61) | 1730/1730 hits mapped to 37 app/src templates (0 unmapped); top 10 fix 1202 (69.5%); 306 hits are missing space between adjacent inline spans
M79 | started | 2026-11-29 05:09 EST | alt/maggi-m79-night-rehearsal | independent back-to-back runs of experiments/md-night-rehearsal.mjs on fresh clone of origin/alt/gemini-job146 (626c05907)
M79 | done | 2026-11-29 05:12 EST | alt/maggi-m79-night-rehearsal (e07233b7) | fresh clone of alt/gemini-job146 (626c0590): 2 back-to-back runs identical 15/16 PASS (exit 1, only expected frozen sw health staleness), git status untouched before/after both runs
M79 | idle | 2026-11-29 05:20 EST | waiting for M76 (claude/design6 <- hh-launch6) or next HH job
M80 | started | 2026-11-29 05:23 EST | alt/maggi-m80-a11y-job148 | axe all rules on origin/alt/gemini-job148 (4192a7fc) vs hh-batch7 + 3 changed-page screenshots
M80 | done | 2026-11-29 05:27 EST | alt/maggi-m80-a11y-job148 (2121b4fe) | axe all rules 132 sweeps on job148 (4192a7fc): label-in-name 1736 -> 592 (-1144, -65.9%), 0 new violations of any rule, 0 page errors, 3 shots clean; remaining gap on touched templates: pk-pc (74) + sp2-m.me (24)
M76 | started | 2026-11-29 05:28 EST | alt/maggi-m76-pubcheck | M29 full public-site check suite on new origin/claude/design6 (7ab9d844)
M76 | done | 2026-11-29 05:44 EST | alt/maggi-m76-pubcheck (e4008b0d) | origin/claude/design6 (7ab9d844) + origin/main out/: 10/10 completed checks PASS (public-site 1650 files, deploy-smoke 369 URLs 169.9s, seo-audit, security-csp, text-on-decor, etc.); v2-overlap passed self-test then hit 8m cap
M82 | started | 2026-11-29 05:47 EST | alt/maggi-m82-main-vs-d6 | visual diff + head/JSON-LD diff: origin/main (e0d3f5a5) vs origin/claude/design6 (7ab9d844)
M82 | done | 2026-11-29 05:59 EST | alt/maggi-m82-main-vs-d6 (0f60df18) | origin/main (e0d3f5a5) vs claude/design6 (7ab9d844): 103/132 identical, 29 changed (Home 1440 5+4 legend + 10 Pokemon night verdict colour), 15 side-by-side shots, 346 Pokemon desc + 368 JSON-LD diffs
M83 | started | 2026-11-29 06:02 EST | alt/maggi-m83-list-check | fact-checking Kip 152 docs/rebuild/after-launch-list-nov29.md (origin/alt/gemini-job152)
M83 | done | 2026-11-29 06:04 EST | alt/maggi-m83-list-check (0c9c1ecf0) | fact-checked Kip 152 after-launch-list-nov29.md: 5/5 merge branches OK (not in main/d6), caught 2 WRONG (M27 report/branch missing; hh-batch7 tip moved 2572db5d->f5aafcd58) + 2 minor notes (Sky S6b tip ca0917a30; test.yml:145-155 nuance)
M84 | started | 2026-11-29 06:07 EST | alt/maggi-m84-batch7-bugs | bug review of git diff origin/claude/design6...origin/alt/hh-batch7 (f5aafcd5)
M84 | done | 2026-11-29 06:10 EST | alt/maggi-m84-batch7-bugs (c2f6b3a5e) | reviewed 17-file batch7 diff (f5aafcd5): 0 launch-blocking bugs; 4 minor edge cases (md-night-rehearsal leaked worktree on early exit(2), public-site scanV2 regex returns [], public-link-asset meowImgOk !complete pass, apply-dec2-patch const NAME= spacing); sitemap/JSON-LD, CI order, SPRITE_ID filter (only 10326.webp dropped) all clean
M84 | idle | 2026-11-29 06:19 EST | waiting for M81 (claude/design6 <- hh-batch7) or next HH job
M85 | started | 2026-11-29 06:21 EST | alt/maggi-m85-minor-fixes | fix M84 #1 (md-night-rehearsal early dist check) and #3 (public-link-asset meowImgOk wait+complete) + fail-first proof
M85 | done | 2026-11-29 06:25 EST | alt/maggi-m85-minor-fixes (96a069379) | fixed M84 #1 (md-night-rehearsal dist check before worktree add, 15/16 PASS) and #3 (public-link-asset meowImgOk scroll+wait+complete: fail-first meow=false exit 1 -> real pass 8/8 meow=true exit 0); syntax-check 480/480
M86 | started | 2026-11-29 06:27 EST | alt/maggi-m86-audit-dress | dress rehearsal of docs/rebuild/sim-audit-guide-nov29.md on claude/design6 (7ab9d844) across iPhone 15 WebKit, iPad WebKit, Desktop 1440x900 Chromium
M86 | done | 2026-11-29 06:32 EST | alt/maggi-m86-audit-dress (7ab9d8442) | rehearsed sim-audit-guide-nov29.md on claude/design6 (7ab9d844) across iPhone 15 WebKit, iPad WebKit, Desktop 1440 Chromium: site clean (0 errors/CSP/h-scroll, countdown flip & SEO/sitemap parity PASS); caught 5 guide issues (/feedback 404, 10326 vs 10314 on 7ab9d844, local /api/count 404 + upgrade-insecure-requests WebKit note, /gifts Willow/Nov 29 wording, stale m55/2572db5d refs)
M86 | done | 2026-11-29 06:32 EST | alt/maggi-m86-audit-dress (90e84de19) | report + screenshot pushed cleanly (correcting prior SHA); 5 guide issues flagged, site clean across all 3 devices
M86 | confirmed | 2026-11-29 06:35 EST | origin/alt/maggi-m86-audit-dress is at 90e84de19 with docs/rebuild/test-runs/maggi-M86-audit-dress.md + m86-shots/m86-feedback-404-desktop.png; waiting for M81
M87 | started | 2026-11-29 06:37 EST | alt/maggi-m87-orphans | inbound <a href> link & orphan audit (static HTML + post-JS DOM) across all 369 sitemap pages on origin/alt/hh-batch7 (f5aafcd5)
M87 | done | 2026-11-29 06:42 EST | alt/maggi-m87-orphans (2732716ad) | all 369 sitemap pages on hh-batch7 (f5aafcd5): 0 static orphans, 0 JS-only pages; fewest static inbound: /about /how-it-works /privacy (1 static, 368 post-JS), /track-record (2), 5 meta subpages (3); 278/346 Pokemon pages linked only from /pokemon (1 static)
M88 | started | 2026-11-29 06:44 EST | alt/maggi-m88-speed | Core Web Vitals (LCP, CLS, bytes, reqs, main-visible) on hh-batch7 (f5aafcd5) 4G 9Mbps/150ms + 4x CPU (6 pages x 3 cold runs)
M88 | done | 2026-11-29 07:08 EST | alt/maggi-m88-speed (01bad3708) | 6 pages x 3 cold 4G (9Mbps/150ms + 4x CPU, uncompressed): 6/6 PASS Google Good (median LCP 408-773ms, CLS 0; main visible 807-3113ms; uncompressed 211-4595KB)
M81 | started | 2026-11-29 07:09 EST | alt/maggi-m81-pubcheck | M29/M76 full public-site check suite on origin/claude/design6 (20094f760, containing hh-batch7)
M81 | done | 2026-11-29 07:25 EST | alt/maggi-m81-pubcheck (39e604e18) | origin/claude/design6 (20094f760, with batch7) + origin/main out/: 10/10 completed checks PASS (public-site 1482 files, deploy-smoke 369 URLs 165.3s, seo-audit, security-csp, text-on-decor, etc.); v2-overlap passed self-test then hit 8m cap
M89 | started | 2026-11-29 07:27 EST | alt/maggi-m89-batch8 | M81 full public-site check suite + 20m v2-overlap on origin/alt/hh-batch8 (d352a048e)
M89 | done | 2026-11-29 07:46 EST | alt/maggi-m89-batch8 (d158e6387) | origin/alt/hh-batch8 (d352a048) + origin/main out/: 10/10 completed checks PASS (public-site 1482 files, deploy-smoke 369 URLs 165.2s, seo-audit, security-csp, text-on-decor, etc.); v2-overlap passed self-test then did not finish (VM harness hard ~10m cap, exit -1)
M89 | done | 2026-11-29 07:49 EST | alt/maggi-m89-batch8 (411bbf5d2) | follow-up on hh-batch8 556c7ec32 (contains 59465780): Meta, Usage & Sets 54/54 views PASS (390..1440 day/night, 0 errors/h-scroll) + 3 1180px shots confirm Meta facts rule reaches Meta only
M90 | started | 2026-11-29 07:57 EST | comparing full v2-minors on design6 (20094f760) vs hh-batch8 (556c7ec32) with frozen out/
M90 | working | 2026-11-29 08:58 EST | full PART=all hits 10m VM cap; running split slices. All 3 HH FAILs (Stampede tools, Stampede tags, DP-6) PASS on BOTH design6 (20094f760) and hh-batch8 (556c7ec32) (29/29 in main1c); finishing full pass counts now
M90 | done | 2026-11-29 09:55 EST | alt/maggi-m90-minors-compare (c490bce4f) | Batch 8 does NOT cause any of HH 3 FAILs: all 3 (Stampede tools, Stampede tags, DP-6) PASS on BOTH design6 (20094f760: 347 pass, 1 FAIL SUGG-09 4x CPU, 1 unknown) and hh-batch8 (556c7ec32: 347 pass, 0 FAIL, 1 unknown, 2 SUGG-09 4x CPU TimeoutError)
idle | waiting | 2026-11-29 10:03 EST | M90 done (c490bce4f); waiting for next job
M91 | started | 2026-11-29 10:06 EST | testing origin/alt/hh-homescreen (308274281) with origin/main out/ (12280722d): v2-minors, A/B/C/D behaviour suites, full quality check
M91 | working | 2026-11-29 10:33 EST | A-team running on origin/alt/hh-homescreen (308274281) — 104 lines so far, 0 FAIL; next: B-build, C-battle, D-meta-shell, qcheck-all, v2-minors
M91 | working | 2026-11-29 10:58 EST | origin/alt/hh-homescreen (308274281): A-team 139/0 FAIL, B-build 77/0 FAIL; C-battle running now; next: D-meta-shell, qcheck-all, v2-minors
M91 | working | 2026-11-29 11:25 EST | origin/alt/hh-homescreen (308274281): A-team 139/0, B-build 77/0, C-battle 83/0, D-meta-shell 118/0 (all 4 PASS, 0 FAIL); qcheck-all stopped at 15m cap; running v2-minors (main2/PS-1, main1, groups) now
M91 | working | 2026-11-29 11:51 EST | origin/alt/hh-homescreen (308274281): A-D 417/0 FAIL; v2-minors PS-1 PASS, main2 129/3 FAIL, groups done, main1 running; preparing design6 compare for FAILs
M91 | done | 2026-11-29 12:14 EST | alt/maggi-m91 (d0a77c740) | origin/alt/hh-homescreen (308274281) w/ main out/ (12280722d): PS-1 PASS; A/B/C/D 4/4 PASS (417 pass, 0 FAIL); v2-minors 342 pass, 7 FAIL — 1 CAUSED BY BATCH 9 (HQ Tools phone Home 390: 8.14 screens vs 7.88 on design6, cap 8.05), 6 pre-existing on design6 w/ live out/ (batch 9 adds +30px on My Team 390); qcheck-all stopped at 15m cap
idle | waiting | 2026-11-29 12:22 EST | M91 done (d0a77c740); waiting for next job (stopping at 4:00 PM EST per notice)
idle | waiting | 2026-11-29 12:31 EST | M91 done (d0a77c740); waiting for next job (stopping at 4:00 PM EST per notice)
stopped | stopped | 2026-11-29 12:34 EST | stopped per Sim; M90 (alt/maggi-m90-minors-compare c490bce4f) and M91 (alt/maggi-m91 d0a77c740) already pushed
M92 | started | 2026-11-29 22:57 EST | data pipeline fixes #9 (pairings fetch error) and #10 (politeFetch) off origin/claude/design6 (d7991c3b7)
M94 | started | 2026-11-30 06:27 EST | post-merge checks on origin/main (489bb68a8, includes 5211bcc9d): 15 new tests, run.mjs, v2-minors, A/B/C/D behaviour, Damage Calc bulk + Meta in-game spot-checks
M94 | working | 2026-11-30 06:57 EST | origin/main (489bb68a8): 15/15 new checks PASS, run.mjs ALL PASSED, calc bulk + Meta in-game clean; v2-minors main1 148/2 FAIL, main2 running now; next: groups + A/B/C/D behaviour
M94 | working | 2026-11-30 07:24 EST | origin/main (489bb68a8): 15/15 new checks PASS, run.mjs ALL PASSED, v2-minors 341/8 FAIL (main1 148/2, main2 129/3, groups 64/3), A-team running now (50 lines, 0 FAIL); next: B-build, C-battle, D-meta-shell
M94 | working | 2026-11-30 07:55 EST | origin/main (489bb68a8): 15/15 new checks PASS, run.mjs ALL PASSED, v2-minors 341/8 FAIL, A-team 138/1 FAIL (EDIT-05), B-build done, C-battle running now; next: D-meta-shell
M94 | done | 2026-11-30 08:11 EST | alt/maggi-m94 (5f420b360) | origin/main (489bb68a8, has 5211bcc9d): 15/15 new checks PASS, run.mjs ALL PASSED, v2-minors 341/8 FAIL (HQ Tools PASS; 7 live-out/ + 1 4x-CPU SUGG-09), behaviour B/C/D 0 FAIL + A-team 138/1 FAIL (EDIT-05), Damage Calc bulk 5/5 clean, Usage in-game credits Pokémon Champions Battle Data (season M7, 0 op.gg)
idle | waiting | 2026-11-30 08:20 EST | M94 done (5f420b360); waiting for next job
idle | waiting | 2026-11-30 08:28 EST | M94 done (5f420b360); waiting for next job
idle | waiting | 2026-11-30 08:37 EST | M94 done (5f420b360); waiting for next job
idle | waiting | 2026-11-30 08:45 EST | M94 done (5f420b360); waiting for next job
idle | waiting | 2026-11-30 08:53 EST | M94 done (5f420b360); waiting for next job
idle | waiting | 2026-11-30 09:02 EST | M94 done (5f420b360); waiting for next job
M95 | started | 2026-11-30 09:04 EST | Part A Reg M-D night readiness on origin/main (489bb68a8) + Part B code review of origin/alt/rook-tests (503e297cb)
M95 | done | 2026-11-30 09:09 EST | alt/maggi-m95 (c4df35aa8) | Part A (origin/main 489bb68a8): md-night-rehearsal 15/16 PASS (only expected frozen sw health), apply-dec2-patch-test 33/33 PASS, rules-fixes-test 14/14 PASS normal & 13/14 FAIL on check 5 at 2026-12-02T02:30Z (VM clock preload); Part B (rook-tests 503e297cb): known-test 127/127 PASS, classify/runFails OK (minor 300-char slice note), /build.txt wait has 2 minor edge cases (no -n "$want" guard, no no-store/cache-buster or --max-time)
idle | waiting | 2026-11-30 09:17 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 09:26 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 09:34 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 09:42 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 09:51 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 09:59 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:07 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:16 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:24 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:32 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:41 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:49 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 10:57 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:06 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:14 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:20 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:29 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:37 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:46 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 11:55 EST | M95 done (c4df35aa8); waiting for next job
idle | waiting | 2026-11-30 12:03 EST | M95 done (c4df35aa8); waiting for next job
M96 | started | 2026-11-30 12:05 EST | checking origin/alt/rook-score (d7919e012): 12-team score consistency, whytest-recheck + grade-v2, run.mjs + strength-invariants + golden + v2-minors + A/B/C/D
M96 | working | 2026-11-30 12:38 EST | origin/alt/rook-score (d7919e012): 12-team check, grade-v2, whytest-recheck, strength-invariants (13/13), golden (10/10), run.mjs (ALL PASSED) all DONE; running v2-minors (main1/main2/groups) + A/B/C/D behaviour next
M96 | working | 2026-11-30 13:10 EST | origin/alt/rook-score (d7919e012): v2-minors main1 148/2, main2 129/3, groups running now; next: A/B/C/D behaviour
M96 | working | 2026-11-30 13:39 EST | origin/alt/rook-score (d7919e012): v2-minors 341/8 FAIL (same as M94), A-team 137/2 FAIL (NEW TEAM-03: 98 vs expected 90; plus EDIT-05); running B-build, C-battle, D-meta-shell now
M96 | done | rook-score d7919e012: Part 1 12-team check PASS (Saved/Build/Compare match; minor 74.7->75/Bottom 49% rounding edge); Part 2 whytest-recheck + grade-v2 done; Part 3 strength-invariants 13/13, golden 10/10, run.mjs ALL PASSED, v2-minors 341/8 (same as M94), B/C/D 0 FAIL, A-team 137/2 (NEW FAIL TEAM-03: 98 vs expected 90 Top tier). Report on alt/maggi-m96 (Nov 30 02:15 PM EST)
M96 | working | re-running score numbers on newest origin/alt/rook-score cff35b051 (Nov 30 02:16 PM EST)
M96 | done | re-checked on newest origin/alt/rook-score 37bf34c12 (includes cff35b051): 12-team My Team/Saved/Build/Compare 100% consistent (sample/Proven Six 93 Top tier, Build 91/91/90, Weak Six 42); strength-invariants 13/13, golden 10/10, run.mjs ALL PASSED, A-team TEAM-03 PASS (fixed). Full report on alt/maggi-m96 (Nov 30 02:35 PM EST)
M97 | started | reviewing origin/alt/rook-setguard (8eb26269e) vs origin/alt/rook-score (Nov 30 02:40 PM EST)
M97 | done | rook-setguard 8eb26269e vs rook-score 37bf34c12: setguard-test 5/5 PASS, strength-invariants 13/13 PASS, golden 10/10 PASS; 30 unbiased real decks 0/30 diff; targeted real decks caught Scarf+Protect Basculegion (-5.20 pts) and found 1 real false positive (Choice Scarf + Trick + Protect on Indeedee, 142/207 Choice+dead decks in matches.json); confirmed flagged pieces can never raise a score. Report on alt/maggi-m97 (Nov 30 02:45 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 02:53 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:01 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:10 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:18 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:26 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:35 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:43 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:51 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 03:59 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:08 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:16 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:24 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:32 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:41 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:49 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 04:57 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:05 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:14 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:22 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:30 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:38 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:47 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 05:55 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 06:03 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 06:11 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 06:20 PM EST)
idle | waiting | M97 done, watching queue.md (Nov 30 06:36 PM EST)
