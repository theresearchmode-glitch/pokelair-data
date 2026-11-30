S1 | started | alt/sky-weight-fix - | starting S1: fixing three bugs in Kip83 page-speed split | Sat Nov 28 11:07:42 PM EST 2026
S1 | working | alt/sky-weight-fix - | fixes verified (split-routes 36/36, public-site, CSP, seo, deploy-smoke, speed-check all pass); running v2-minors on frozen data | Sat Nov 28 11:43:27 PM EST 2026
S1 | working | alt/sky-weight-fix - | public-site + CSP + deploy-smoke + speed-check + split-routes (frozen+live) all pass; finishing v2-minors parts before pushing | Sat Nov 28 11:58:54 PM EST 2026
S1 | working | alt/sky-weight-fix - | v2-minors groups (HQ+all) and main2 (70+ checks, 0 FAIL before 9m cap) clean; running main1 now then pushing S1 | Sun Nov 29 12:13:53 AM EST 2026
S1 | done | alt/sky-weight-fix 30700515 | moved 29-fix-planner back (+37.8 KB raw, net -38.0 KB raw / -14.8 KB gz / -11.2 KB br vs design6), fixed 64-track-data bands + bridge TC_FIX + share awaits; 5 fail-before/pass-after tests + public-site/CSP/seo/deploy-smoke/speed-check/split-routes(36/36) pass, v2-minors 245 passes 0 FAIL | Sun Nov 29 12:25:19 AM EST 2026
S2 | started | alt/sky-s2-behaviour - | starting S2: full browser behaviour + overlap + WebKit suites on origin/alt/hh-followup (9ea32c93) | Sun Nov 29 12:26:28 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | A-team part 1/3 done (57 pass, 3 known, 1 skip, 0 FAIL); running A-team part 2/3 | Sun Nov 29 12:36:30 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | A-team complete (139 pass, 0 FAIL, 4 known, 2 skip) + tap-once + Z-smoke pass; starting B-build (1/2) | Sun Nov 29 12:50:32 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | B-build complete (77 pass, 0 FAIL, 14 known, 0 skip); starting C-battle (1/2) | Sun Nov 29 01:03:55 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | C-battle complete (83 pass, 0 FAIL, 0 known, 4 skip); starting D-meta-shell (1/3) | Sun Nov 29 01:12:38 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | all 4 Chromium behaviour groups + Z-smoke + tap-once complete (415 pass, 0 FAIL, 59 known, 13 skip across 487 tests); running v2-overlap.mjs now | Sun Nov 29 01:22:46 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | v2-overlap day clean (0 findings across 27 pages x 4 widths); running v2-overlap night now | Sun Nov 29 01:39:58 AM EST 2026
S2 | working | alt/sky-s2-behaviour - | v2-overlap day+night clean (0 findings), WebKit tap-once + podium-cover (36/36) pass; running WebKit A-team (1/3) | Sun Nov 29 01:51:34 AM EST 2026
S2 | done | alt/sky-s2-behaviour 9f69ca5a | Chromium behaviour 487/487 (415 pass, 0 FAIL, 59 known, 13 skip) + tap-once (4/4) + v2-overlap day&night (0 findings, 27 pages x 4 widths x 2 themes) + WebKit tap-once (4/4) + podium-cover (36/36) + WebKit A-team 25/25 (22 pass, 3 known, 0 FAIL after isolated recheck) | Sun Nov 29 02:03:28 AM EST 2026
S3 | started | alt/sky-ci-review - | starting S3: reviewing Kip89 test.yml split (origin/alt/gemini-ci-split vs origin/alt/hh-followup) | Sun Nov 29 02:04:07 AM EST 2026
S3 | done | alt/sky-ci-review 6aa1d8f6b | 0 missing/extra/dup across 99 split steps, 8 untouched jobs identical, setup+builds+needs clean (note: keep design6 3 newer test steps on merge) | Sun Nov 29 02:11:17 AM EST 2026
S4 | started | alt/sky-roundtrip - | starting S4: team round-trip tests and code bug fixes (#team=, Showdown paste, My Box) | Sun Nov 29 02:11:38 AM EST 2026
S4 | working | alt/sky-roundtrip - | probed all 346 ROSTER mons across #team=, paste, and box; found paste bugs on pnorm accents, (F)/(m) gender+form names, and internal spaces; testing public build + malformed edge cases | Sun Nov 29 02:23:32 AM EST 2026
S4 | working | alt/sky-roundtrip - | fixed 7 round-trip bugs; team-roundtrip-test (53/53), v2-paste, items, rules-fixes, syntax-check, v2-guard pass; running UI round-trips + v2-saved + copy-roundtrip + stress-paste | Sun Nov 29 02:38:45 AM EST 2026
S4 | done | alt/sky-roundtrip c718bffb0 | fixed 7 round-trip bugs (pnorm NFD accents, Mega Floette/Meowstic-F export abilities, form/gender/bracket names, CR/blank-in-block/tabs/spaces, #team= ability, ownKey/decodeBox, 40-char team names); team-roundtrip-test 56/56 + v2-paste + items + rules-fixes + v2-saved + copy-roundtrip pass | Sun Nov 29 02:43:23 AM EST 2026
S5 | started | alt/sky-md-dayone - | starting S5: Reg M-D day-one browser check across all routes at 390 and 1440 on public build (clock Dec 2 03:00 UTC) | Sun Nov 29 02:43:48 AM EST 2026
S5 | working | alt/sky-md-dayone - | finished 70-view M-D day-one sweep; capturing anomaly screenshots and writing report | Sun Nov 29 02:55:32 AM EST 2026
S5 | done | alt/sky-md-dayone 013b0990e | 70 views @ Dec 2 03:00 UTC (0 console/page errs); found U(p) M-C threat leak, /usage blank top-10, /winning-teams missing underdog, /sets stale op.gg line + 8 shots | Sun Nov 29 03:04:38 AM EST 2026
S6 | started | alt/sky-link-asset-check - | building public site and crawling every link, asset, redirect, >500KB file, and duplicate asset | Sun Nov 29 03:04:54 AM EST 2026
S6 | working | alt/sky-link-asset-check - | crawled 1484 site files + 38 live routes (0 404s); running regression suite on duplicate-sprite & file-count fixes | Sun Nov 29 03:16:07 AM EST 2026
S6 | done | alt/sky-link-asset-check 9b78fa1d1 | 0 dead links/404s across 374 HTML + 2618 CSS urls + 38 live routes; listed 2 >500KB files (v2.js, v2.css); fixed 10314/10326 duplicate sprite & +166 file count + test (7/7 pass) | Sun Nov 29 03:21:52 AM EST 2026
S6 | idle | - - | S1-S6 done and pushed; watching origin/alt/sky-jobs for new work | Sun Nov 29 03:30:36 AM EST 2026
S7 | started | alt/sky-s7-md-rehearsal - | building origin/main (e0d3f5a5) and origin/alt/hh-launch6 with M-D switch day-1 shapes for 390/1440 rehearsal | Sun Nov 29 03:39:27 AM EST 2026
S7 | working | alt/sky-s7-md-rehearsal - | mid-sweep across 152 browser views comparing origin/main (e0d3f5a5) vs origin/alt/hh-launch6 @ Dec 2 03:00 UTC | Sun Nov 29 03:50:03 AM EST 2026
S7 | done | alt/sky-s7-md-rehearsal e5684e809 | rehearsed main (e0d3f5a5) vs hh-launch6 (fb844d803) @ Dec 2 03:00 UTC (390/1440): 0 HTTP errs via 05-data-clean, proved all 5 Kip-117 page fixes + Kip-126 M-D meta descs + remaining gaps w/ 20 shots | Sun Nov 29 03:54:44 AM EST 2026
S8 | started | alt/sky-s8-launch6-rehearsal - | building newest origin/alt/hh-launch6 (with Kip 130) and rehearsing all 33 routes @ 390 & 1440 Dec 2 03:00 UTC | Sun Nov 29 03:57:36 AM EST 2026
S8 | done | alt/sky-s8-launch6-rehearsal ebd8326bd | confirmed Kip 130 on hh-launch6 (e820f4763): /usage & /winning-teams underdog, 0 M-C threats on /speed /calc /pokemon, /sets clean, 0 errs across 66 views + 12 shots (noted 2 tiny 0-of-0 copy items) | Sun Nov 29 04:03:12 AM EST 2026
S6b | started | alt/sky-link-asset-check - | reading Kip 132 review and fixing file-count & ITEM_IMG checks + mutation tests on alt/sky-link-asset-check | Sun Nov 29 04:06:15 AM EST 2026
S6b | working | alt/sky-link-asset-check - | running 3 target-breaking mutations + clean build on updated public-link-asset-test.mjs | Sun Nov 29 04:17:41 AM EST 2026
S6b | done | alt/sky-link-asset-check ca0917a30 | fixed manifest & ITEM_IMG checks + 3 Kip-132 LOWs; exit codes: delete-sprite=1, add-dup=1, delete-item=1 -> real-build=0 (8/8 pass) | Sun Nov 29 04:19:54 AM EST 2026
S9 | started | alt/sky-s9-safari-rehearsal - | building origin/alt/hh-launch6 (0f625bc86) and running WebKit iPhone 13 & iPad gen 7 day-1 rehearsal | Sun Nov 29 04:19:54 AM EST 2026
S9 | done | alt/sky-s9-safari-rehearsal 3cce8df2c | Checked 66 WebKit views (33 routes x iPhone 13 390x664 + iPad gen 7 810x1080) on launch6 0f625bc86 at Dec 2 03:00Z + Kip 131 WebKit check: 0 page/console/HTTP errors, 0 bad tokens/overflows, 0 M-C threats, 13/13 underdogs, 8 Safari screenshots | Sun Nov 29 04:28:52 AM EST 2026
S10 | started | alt/sky-s10-batch7-suites - | Starting full browser suites on origin/alt/hh-batch7 (f3a1237e5): behaviour groups, v2-overlap day+night, tap-once, podium-cover, v2-minors | Sun Nov 29 04:32:12 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | Re-fetched newest alt/hh-batch7 (d0bb8a9fb, includes 5e979489 Usage fix + Kip 140), built --v2 --art=../src/v2/art/, running A-team (145 tests) + tap-once | Sun Nov 29 04:43:59 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | tap-once 4/4 pass; behaviour (D-meta-shell): 118 pass, 0 FAIL, 41 known bugs, 0 fixed?, 7 skipped; batch 184s (completed 166/166) (SHELL-29 and META-07 both pass on d0bb8a9fb); running C-battle, B-build, A-team next | Sun Nov 29 05:00:38 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | behaviour (C-battle): 83 pass, 0 FAIL, 0 known bugs, 0 fixed?, 4 skipped; batch 279s (completed 87/87); behaviour (B-build): 77 pass, 0 FAIL, 14 known bugs, 0 fixed?, 0 skipped; batch 492s (completed 91/91); running A-team + v2-overlap + podium-cover + v2-minors next | Sun Nov 29 05:14:12 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | D-meta-shell 166/166 (0 FAIL), C-battle 87/87 (0 FAIL), B-build 91/91 (0 FAIL), tap-once 4/4 (0 FAIL), A-team 74/145 (0 FAIL) done; finishing A-team + overlap + podium-cover + minors | Sun Nov 29 05:23:14 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | All 4 behaviour groups done (489/489: 417 pass, 0 FAIL, 59 known, 13 skip), tap-once 4/4, podium-cover 36/36 (WebKit+Chromium); running v2-overlap day+night and v2-minors next | Sun Nov 29 05:39:03 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | v2-overlap day+night all 4 widths passed (0 findings); v2-minors main1 first 95 checks 0 FAIL; running v2-minors main2 and groups next | Sun Nov 29 05:55:58 AM EST 2026
S10 | working | alt/sky-s10-batch7-suites - | v2-minors BR/MQ/AS/SP/TF/SDE all passed (69/69); finishing HQ/AUD/TP3/MD/IMG/MT390 on clean app/dist, then writing S10 report | Sun Nov 29 06:13:52 AM EST 2026
S10 | done | alt/sky-s10-batch7-suites 2376abc21 | Checked origin/alt/hh-batch7 (d0bb8a9fb): behaviour 489/489 (A-team 139p/0F/4k/2s, B-build 77p/0F/14k, C-battle 83p/0F/4s, D-meta-shell 118p/0F/41k/7s incl SHELL-29 & META-07 pass), tap-once 4/4, podium-cover 36/36 (WebKit+Chromium), v2-overlap day+night 0 findings, v2-minors all 12 ONLY suites (122/122) + main1/main2/groups reached checks 0 FAIL | Sun Nov 29 06:31:46 AM EST 2026
S11 | started | alt/sky-s11-odd-widths - | Starting odd-widths check on public build of origin/alt/hh-batch7 (f5aafcd58): 10 widths day+night Chromium + 834/1180 WebKit across 7 pages | Sun Nov 29 06:34:39 AM EST 2026
S11 | working | alt/sky-s11-odd-widths - | First pass found Usage FIGHTING/100% overlap at 360 & 1180, Usage Natures lone tile at 1024, Team Garchomp mid-word break at 1366; running refined full 168-view Chromium+WebKit pass + screenshots | Sun Nov 29 06:52:14 AM EST 2026
S11 | done | alt/sky-s11-odd-widths 986e1e1f2 | Checked 168 views (10 Chromium widths + WebKit 834/1180 x day/night x 7 pages) on public build of batch7 f5aafcd58: 0 hscroll/errors/empty strips; 4 real findings w/ 18 screenshots (F1 /usage FIGHTING+100% overlap/clip at 360 & 1180 Cr+Wk, F2 /usage NATURES lone tile at 1024, F3 /team Garchomp mid-word break + lone all-30 chip at 1366, F4 /meta Base Speed [2+1] at 1180/1280) | Sun Nov 29 07:04:24 AM EST 2026
idle | idle | - - | S1-S11 (incl S6b) done; watching queue.md for new jobs | Sun Nov 29 07:13:12 AM EST 2026
S12 | started | alt/sky-s12-batch8 - | Starting S12 on origin/alt/hh-batch8 (cfc5f6fbb): (1) 4 behaviour groups + v2-overlap day+night, (2) odd-widths check on Usage + Garchomp + long-move Pokemon page in Chromium + WebKit | Sun Nov 29 07:18:02 AM EST 2026
S12 | working | alt/sky-s12-batch8 - | Re-fetched newest alt/hh-batch8 (d352a048e with F1-F4 fixes); Part (2) verified 928 move cards (minDetailPctGap 9.4px, F1 & F2 gone); running Parts (2)+(3)+(4) on d352a048e then Part (1) behaviour + overlap | Sun Nov 29 07:27:08 AM EST 2026
S12 | working | alt/sky-s12-batch8 - | Parts (2),(3),(4) verified on d352a048e (F1-F4 all fixed); Part (1) D-meta-shell 166/166 done (118p/0F/41k/7s); running C-battle, B-build, A-team, and v2-overlap next | Sun Nov 29 07:39:09 AM EST 2026
S12 | working | alt/sky-s12-batch8 - | D-meta-shell 166/166 (0 FAIL), C-battle 87/87 (0 FAIL), B-build 91/91 (0 FAIL) done on d352a048e; running A-team (145 tests) + v2-overlap day+night next | Sun Nov 29 07:52:56 AM EST 2026
S12 | working | alt/sky-s12-batch8 - | A-team 120/145 (0 FAIL); finishing final 25 A-team tests + v2-overlap day+night on d352a048e | Sun Nov 29 08:07:31 AM EST 2026
S12 | done | alt/sky-s12-batch8 856588211 | Checked batch8 d352a048e: (1) behaviour 489/489 (417p/0F/59k/13s) + v2-overlap day+night 0 findings; (2) 200 Cr+Wk views (928 move cards, minDetailPctGap 9.4px, F1 & F2 gone); (3) /team Suggestions stacked <600px (1280-1410) & 3-col >=600px (900,1024,1440-1920), 0 mid-word breaks; (4) /meta spotlight 1100-1366 1-row 12/24px gaps + 21 screenshots | Sun Nov 29 08:19:13 AM EST 2026
S12b | started | alt/sky-s12b-batch8 - | Re-testing Meta, Usage, and Sets on newest alt/hh-batch8 (556c7ec32, scoping .gs-facts rule to .gs-sinfo .gs-facts:not(.us-facts)) | Sun Nov 29 08:20:12 AM EST 2026
S12b | done | alt/sky-s12b-batch8 0222ac8ce | Checked Meta, Usage, and Sets across 156 Cr+Wk views (360-1920 day+night) on newest batch8 556c7ec32 (594657800 CSS): BAD_VIEWS=0; Meta 1100-1316 1-row grid (17px, >=9.8px gap), Usage .us-facts untouched ([1+1+1] 26px), Sets .lo-id>.gs-facts untouched (flex [3] 17px, 15.7px gap) + 12 screenshots | Sun Nov 29 08:26:50 AM EST 2026
S13 | started | alt/sky-s13-refuses-to-break - | Starting S13 Refuses-to-break on origin/alt/hh-batch8 (b426cfa53): building reusable experiments/refuses-to-break.mjs + sweeping 320-2560 step 10 Cr + WebKit + dpr 2 across all pages & sheets | Sun Nov 29 08:28:01 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break b426cfa53 | Built preview-data dist/v2.html over HTTP (Instrument Sans + Unbounded loaded); writing experiments/refuses-to-break.mjs + 7-detector self-test | Sun Nov 29 08:34:48 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break b426cfa53 | Verifying 7/7 --self-test detectors (157/157 sprites + Instrument Sans/Unbounded loaded on Home), starting Batch 1 Chromium 320-2560 sweeps | Sun Nov 29 08:50:51 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break b426cfa53 | 7/7 self-test PASS; first sweep caught Leftovers mid-word (700-760px), Charizardite Y mid-word (700-860px), Hyper Voice is-stats [5+1] lone Contact (700-710px); completing sheets+Pokemon sweep for partial push #1 | Sun Nov 29 09:06:13 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break b426cfa53 | Finishing 18-view Pokemon+sheets 320-2560 sweep (also caught Saved Teams name overlap + lone Team Poster row + 320px clip, Pokemon pk-basics [3+1], Team Sheet M-/C); pushing Partial Report #1 next | Sun Nov 29 09:22:46 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break 8ddecacb1 | Pushed Partial Report #1 (7/7 self-test + 4,050 checks across all 14 sheets & 4 Pokemon pages, 8 component findings C1-C8 + 13 screenshots); sweeping 15 Nav/Footer pages + WebKit + dpr2 next | Sun Nov 29 09:28:28 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break 8ddecacb1 | Completed all 15 Nav/Footer pages 320-2560px (caught Home top-10 name+score overlap, Usage 700-810% tick overlap, Weekly 960-1070 overflow+sprite cover, Meta 1100-1300 podium overlap, Team 320-360 overflow, Battle 360-370 item overlap, Gifts 700-750 lone chip & 1100-1310 stamp clip); running WebKit + dpr2 + heights + night | Sun Nov 29 09:44:28 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break 8ddecacb1 | Fetched new tip origin/alt/hh-homescreen (478104380), rebuilt preview-data dist/v2.html, updated hyphen filter per HH 9:45 AM note; re-sweeping sheets/Pokemon + Nav/Footer pages + WebKit + dpr2 against 478104380 | Sun Nov 29 10:00:01 AM EST 2026
S13 | working | alt/sky-s13-refuses-to-break 8ddecacb1 | Finishing 15 Nav/Footer pages 320-2560px sweep on hh-homescreen 478104380; pushing Partial Report #2 with Nav/Footer findings + screenshots next, then completing sheets/WebKit/dpr2 on 478104380 | Sun Nov 29 10:15:32 AM EST 2026
S13 | working | pushed partial #2 (599942667): all 15 nav & footer pages swept on hh-homescreen 47810438 (C9-C17 + 14 shots); checking hh-homescreen e4ddb0774 & finishing sheets/night/webkit/dpr2/heights | Sun Nov 29 10:27:18 AM EST 2026
S13 | working | sweeping hh-homescreen e4ddb0774: 18/33 day views done (17 at 0 findings incl. team, battle, meta, usage, all 4 pokemon, moves/items/abilities/nature, gift-set!); finishing remaining day + night/webkit/dpr2/heights | Sun Nov 29 10:41:40 AM EST 2026
S13 | working | hh-homescreen e4ddb0774: 32/33 Cr day + all 18 sheets/pokemon + heights + dpr2 + WebKit day complete (confirmed WebKit 700px Charizardi/te Y break); finishing Cr night & WebKit night | Sun Nov 29 10:56:09 AM EST 2026
S13 | working | refined WebKit Range/hyphen handling (verified 7/7 self-test); finishing Home 1440-2560 + Chromium night 320-2560 sweep on e4ddb0774 | Sun Nov 29 11:09:03 AM EST 2026
S13 | working | verified Track Record C17 fixed on b2a752478 (0 findings day+night) + hoisted hit-test style recalc; completing final night sheets & Home desktop widths | Sun Nov 29 11:19:36 AM EST 2026
S13 | done | alt/sky-s13-refuses-to-break 80b477a7a | 15866 checks across all 33 views (Cr 320-2560 day+night, WebKit day+night, dpr=2, h=700/1100) + 7/7 self-test on hh-homescreen b2a752478: 28/33 clean, 5 remaining components (R1-R5) with shots | Sun Nov 29 11:35:36 AM EST 2026
S14 | started | branch alt/sky-s14 ready; watching origin/alt/hh-homescreen for R1-R5 commit after 7c6bd420 | Sun Nov 29 11:39:34 AM EST 2026
S14 | working | testing origin/alt/hh-homescreen bb55a0959 (7/7 self-test PASS; build/team/battle WebKit 320-2560 clean); sweeping R1-R5 + remaining views in WebKit 320-2560 then Cr/dpr2/heights | Sun Nov 29 11:54:14 AM EST 2026
S14 | working | pushed partial #1 (fdc6a24e5) on alt/sky-s14: R2 & R5 fixed, R4 fixed at 700 (still 3+1 at 480-540), R1 WebKit 700 & R3 380 still present + WebKit 660-690 N1 with exact root causes; continuing remaining 26 views | Sun Nov 29 12:16:35 PM EST 2026
S14 | working | verified R3 FIXED on 7720f8dfc (team-sheet-dossier 0 findings across 320-2560px in WebKit day+night & Chromium day); finishing remaining WebKit 320-2560 + Cr/dpr2/heights sweeps | Sun Nov 29 12:34:33 PM EST 2026
S14 | working | pushed partial #2 (28b5fc68e): ALL R1-R5 confirmed FIXED (0 findings) in WebKit 320-2560 on hh-batch10 e57f6b7c5 + N1 verified transparent k-art letterbox only; finishing remaining views | Sun Nov 29 12:45:06 PM EST 2026
S14 | working | 54/66 WebKit 320-2560 sessions complete on hh-batch10 e57f6b7c5 (0 visual findings across every completed view!); finishing final WebKit Pokemon/Home sessions then Cr/dpr2/heights | Sun Nov 29 01:02:17 PM EST 2026
S14 | working | 65/66 WebKit 320-2560 sessions complete (0 visual findings across all 65!); finishing mon-kommo-o WebKit night + Chromium 320-2560 day+night / dpr2 / heights on hh-batch10 e57f6b7c5 | Sun Nov 29 01:12:38 PM EST 2026
S14 | working | 66/66 WebKit 320-2560 + 66/66 dpr=2 + 28/28 heights 700/1100 + 22/33 Cr day 320-2560 complete on hh-batch10 e57f6b7c5 (only 1-step 480px day boundary on gifts!); finishing final Cr views | Sun Nov 29 01:24:00 PM EST 2026
S14 | working | 64/66 Cr 320-2560 + 66/66 WebKit 320-2560 + 66/66 dpr=2 + 28/28 heights done on hh-batch10 e57f6b7c5; running final 2 Pokemon night sessions & writing final report | Sun Nov 29 01:39:59 PM EST 2026
S14 | done | alt/sky-s14 c0a9a89d4 | 30122 checks across all 33 views on hh-batch10 e57f6b7c5 (WebKit 320-2560 day+night 0 findings, dpr=2 0 findings, heights 0 findings, Cr 32/33 clean + 1-step 480px gifts boundary sliver; R1-R5 all confirmed fixed) | Sun Nov 29 01:42:38 PM EST 2026
idle | watching origin/alt/sky-jobs after S14 done (c0a9a89d4) | Sun Nov 29 01:51:21 PM EST 2026
idle | watching origin/alt/sky-jobs (no change @ e4a604150) | Sun Nov 29 02:00:00 PM EST 2026
idle | watching origin/alt/sky-jobs (no change @ e4a604150) | Sun Nov 29 02:08:39 PM EST 2026
idle | watching origin/alt/sky-jobs (no change @ e4a604150) | Sun Nov 29 02:17:15 PM EST 2026
stopped | stopped per instruction after S13 (80b477a7a) & S14 (c0a9a89d4) done | Sun Nov 29 02:24:51 PM EST 2026
S15 | started | checked out alt/sky-s15-ci from origin/claude/design6 (d7991c3b7); starting items #6, #36, #7, #30, #32 | Sun Nov 29 10:58:40 PM EST 2026
S17 | started | checked out alt/sky-s17 from origin/main 489bb68a8 (contains 5211bcc9d Merge claude/design6 into main: Sim's code review fixes); starting WebKit + Cr 320-2560 + extra-attention views | Mon Nov 30 06:28:35 AM EST 2026
S17 | working | inspecting v2 extra-attention targets + building app/dist/v2.html on origin/main 489bb68a8 | Mon Nov 30 06:32:16 AM EST 2026
S17 | working | WebKit 320-2560 sweep in progress (11/78 WebKit sessions done: about, about-data, saved-teams-failed, box-failed, calc-survive-spd/def, build, team, meta, usage, sets day); continuing remaining WebKit sessions | Mon Nov 30 06:52:34 AM EST 2026
S17 | working | WebKit 320-2560 sweep >50% complete (37+ of 78 WebKit sessions done; sheets search/moves/items 14/14 clean; continuing Pokemon + night page sessions) | Mon Nov 30 07:15:08 AM EST 2026
S17 | working | WebKit day 39/39 views COMPLETE + WebKit night 30/39 done (~69/78 WebKit sessions); finishing final 9 WebKit night page sessions then pushing Partial Report #1 | Mon Nov 30 07:34:34 AM EST 2026
S17 | working | WebKit day+night 320-2560 78/78 sessions (17,550 checks) COMPLETE; Chromium sweep underway (11 priority/extra day views + sheets running) | Mon Nov 30 07:53:06 AM EST 2026
S17 | working | Partial Report #1 pushed (alt/sky-s17 0a19420cb); Chromium 320-2560 >80% complete (65/78 sessions done); finishing final 9 night pages + dpr=2 + heights | Mon Nov 30 08:10:29 AM EST 2026
S17 | done | alt/sky-s17 8e778bed8 — 35,750 checks (286/286 sessions: WebKit+Chromium day+night 320-2560, dpr=2, heights 700/1100 across 33 standard + 6 extra views) on origin/main 489bb68a8; S14 #gifts 480px sliver FIXED; Team/Box failed-save, Calc survive lines, and Meta in-game CBD views 0 findings; new vs S14: M1a/M1b (#about=data 960px + 1910-2560px), M2 (#usage 320-350px), plus M3a/M3b on #calc | Mon Nov 30 08:25:39 AM EST 2026
S17 | idle | alt/sky-s17 8e778bed8 | S17 done; watching alt/sky-jobs for S18 | Mon Nov 30 08:34:45 AM EST 2026
S17 | idle | alt/sky-s17 8e778bed8 | S17 done; watching alt/sky-jobs for S18 | Mon Nov 30 08:43:11 AM EST 2026
S17 | idle | alt/sky-s17 8e778bed8 | S17 done; watching alt/sky-jobs for S18 | Mon Nov 30 08:51:53 AM EST 2026
S17 | idle | alt/sky-s17 8e778bed8 | S17 done; watching alt/sky-jobs for S18 | Mon Nov 30 09:00:19 AM EST 2026
S18 | started | alt/sky-s18 - | reproducing M3a on origin/main 489bb68a8 (700,710,720,730px WebKit+Chromium) and re-checking M1a+M2 on origin/alt/rook-layout e35f27bf | Mon Nov 30 09:03:02 AM EST 2026
S18 | done | alt/sky-s18 13aeeef4c | M3a exact repro (#dcASp=32 SpA Modest Primarina + #dcDHp=0 Garchomp -> 109-129% / 200-236 dmg, 8 shots at 700-730px WebKit+Chromium on main 489bb68a8); M1a (#about=data 950-1010px step 5) + M2 (#usage 320-359px step 5) CONFIRMED FIXED across WebKit+Chromium day+night on rook-layout e35f27bfa, 0 new findings | Mon Nov 30 09:12:20 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 09:20:58 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 09:29:23 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 09:38:05 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 09:46:39 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 09:55:12 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:03:46 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:12:22 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:20:51 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:29:37 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:38:16 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:46:49 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 10:55:24 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:03:53 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:12:32 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:21:01 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:35:34 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:44:13 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 11:52:50 AM EST 2026
S18 | idle | alt/sky-s18 13aeeef4c | S18 done; watching alt/sky-jobs for S19 | Mon Nov 30 12:01:16 PM EST 2026
S19 | started | alt/sky-s19 d7919e012 | inspecting every Strength Score surface on origin/alt/rook-score (d7919e012) and building with today origin/main out/ | Mon Nov 30 12:05:57 PM EST 2026
S19 | working | Part 2 (320-430px step 5 across all 5 bands + real-record lines) and Part 3 (before/after score table) done; starting Part 1 full 320-2560px sweep | Mon Nov 30 12:15:47 PM EST 2026
S19 | working | Part 1 WebKit sweep in progress (team, team-record, day home, day build all 0 findings so far; why-score/compare/night home+build running) | Mon Nov 30 12:31:39 PM EST 2026
S19 | working | pushed 30m partial report 6af036732 on alt/sky-s19; 25/38 WebKit sessions done (all 0 findings), finishing WebKit sheets + Chromium next | Mon Nov 30 12:47:17 PM EST 2026
S19 | working | 37/38 WebKit sessions done (all 0 findings!), last WebKit session + Chromium batches running | Mon Nov 30 12:58:16 PM EST 2026
S19 | working | 38/38 WebKit + 22/38 Chromium sessions done; running final Chromium sheet batch cr4b | Mon Nov 30 01:11:24 PM EST 2026
S19 | done | alt/sky-s19 26f2c8525 — 17,560 checks across 19 views (WebKit+Chromium day+night 320-2560px step 10) + 460 .mtf-score checks (320-430px step 5 across all 5 bands + real-record lines) + before/after score table vs main 042fbabc6; 0 new findings vs main | Mon Nov 30 01:18:12 PM EST 2026
S19 | working | saw COMMIT READY cff35b051 on alt/rook-score; re-running Part 2 score-card widths (320-430px step 5) & Part 3 score numbers on cff35b051 | Mon Nov 30 01:18:45 PM EST 2026
S19 | done | alt/sky-s19 4a65b35f7 (updated for cff35b051) — Part 2 score-card widths (460 checks on cff35b051, 0 escapes/overlaps) + Part 3 before/after table (main 042fbabc6 vs d7919e012 vs cff35b051) + Part 1 sweep (17,100 checks on d7919e012 + 60 spot checks on cff35b051); 0 new findings vs main | Mon Nov 30 01:27:23 PM EST 2026
idle | waiting for S20 | S19 done on alt/sky-s19 4a65b35f7 (cff35b051 verified) | Mon Nov 30 01:45:10 PM EST 2026
idle | waiting for S20 | S19 done on alt/sky-s19 4a65b35f7 | Mon Nov 30 02:02:07 PM EST 2026
S20 | waiting | read S20; standing by until Rook posts the target origin/main commit in queue.md | Mon Nov 30 02:06:48 PM EST 2026
S20 | waiting | standing by for Rook to name target origin/main commit in queue.md | Mon Nov 30 02:23:21 PM EST 2026
S20 | waiting | standing by for Rook to name target origin/main commit in queue.md | Mon Nov 30 02:40:37 PM EST 2026
S20 | waiting | standing by for Rook to name target origin/main commit in queue.md | Mon Nov 30 02:57:41 PM EST 2026
S20 | started | alt/sky-s20 on origin/main bb6d74a38 — starting 320-430px score-card sweep + 19-view 320-2560px WebKit/Chromium sweep vs 042fbabc6 | Mon Nov 30 03:04:18 PM EST 2026
S20 | working | Part 2 score-card sweep done (460/460 clean on bb6d74a38); 12/76 Part 1 sessions done so far (all 0 findings) | Mon Nov 30 03:18:36 PM EST 2026
S20 | working | pushed 30m partial report on alt/sky-s20; 34/38 WebKit sessions done (all 0 findings) + Part 2 460/460 clean; finishing WebKit + Chromium next | Mon Nov 30 03:33:46 PM EST 2026
S20 | working | 50/76 Part 1 sessions done (38/38 WebKit + 12/38 Chromium; 0 new findings vs 042fbabc6) | Mon Nov 30 03:44:55 PM EST 2026
S20 | done | alt/sky-s20 45ff772a6 on origin/main bb6d74a38 — 17,560 checks (76/76 320-2560px sessions across 19 views in WebKit+Chromium day+night + 460 .mtf-score 320-430px step-5 checks across all 5 bands + real-record lines); 0 new findings vs 042fbabc6, 0 card escapes/overlaps | Mon Nov 30 03:57:48 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 (origin/main bb6d74a38 verified) | Mon Nov 30 04:14:41 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 04:31:18 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 04:47:46 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 04:58:55 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 05:15:31 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 05:32:00 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 05:48:32 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 06:05:08 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 06:21:41 PM EST 2026
idle | waiting for S21 | S20 done on alt/sky-s20 45ff772a6 | Mon Nov 30 06:37:15 PM EST 2026
stopped | stopped per Sim instruction | S19 (alt/sky-s19 4a65b35f7) and S20 (alt/sky-s20 45ff772a6) done | Mon Nov 30 06:40:39 PM EST 2026
