# Kip Job 141 — Visible Page Words Checked by CI Tests (`alt/gemini-job141`)

- **Date:** Sun, Nov 29, 2026, 4:40 AM EST
- **Commit audited:** `origin/alt/hh-batch7` (`d0bb8a9f`)
- **Method (`checked`):** Scanned all **177** test files wired in `.github/workflows/test.yml` (excluding `syntax-check`, `v2-guard`, `no-names`) for literal string/regex text matches (`.includes()`, `/.../.test()`, `.match()`, `getByText`, `hasText`, `name:`) and cross-referenced every match against `app/src/**`, `app/build.mjs`, and `app/pokemon-desc.mjs` (non-comment lines).
- **How to use before changing visible copy:** Search this table (or run `git grep -n "<old words>" app/test/ experiments/`) before shortening or rewording any UI sentence.
- **Verified phrases found:** **188** distinct visible UI phrases matched in CI tests and traced to `app/src`.

| Phrase | Test `file:line` | Source `file:line` |
|---|---|---|
| `Sun Tailwind` | app/test/behaviour/D-meta-shell.mjs:210 | app/src/app/00-main.js:37, app/src/v2/pages/guide.js:65 |
| `Sun Tailwind (sample)` | app/test/v2-minors.mjs:302 | app/src/app/00-main.js:37 |
| `Rough Skin` | app/test/v2-saved.mjs:130 | app/src/app/00-main.js:42, app/src/app/39-damage-calc-speed.js:421 |
| `the page` | app/test/behaviour/D-meta-shell.mjs:148, app/test/behaviour/D-meta-shell.mjs:150 | app/src/app/01-state.js:4, app/src/app/05-icons.js:45 |
| `Pokémon Champions` | app/test/behaviour/A-team.mjs:37 | app/src/app/02-set-data.js:143, app/src/app/08-render-all.js:111 |
| `Solar Beam` | experiments/rules-fixes-test.mjs:62, experiments/rules-fixes-test.mjs:100 | app/src/app/02-set-data.js:29, app/src/app/08-render-all.js:249 |
| `Solar Blade` | experiments/rules-fixes-test.mjs:63, experiments/rules-fixes-test.mjs:101 | app/src/app/02-set-data.js:29, app/src/app/08-render-all.js:249 |
| `Weather Ball` | experiments/rules-fixes-test.mjs:87 | app/src/app/02-set-data.js:29, app/src/app/10-team-strategy.js:7 |
| `track record` | app/test/behaviour/C-battle.mjs:46 | app/src/app/03-persistence.js:101, app/src/app/06-helpers.js:174 |
| `Saved team` | app/test/behaviour/A-team.mjs:1080 | app/src/app/03-persistence.js:33, app/src/app/08-render-all.js:114 |
| `other device` | experiments/sync-quiet.mjs:24 | app/src/app/03-persistence.js:40, app/src/app/03-persistence.js:46 |
| `Claude account` | experiments/sync-logic.mjs:25 | app/src/app/03-persistence.js:48, app/src/app/56-about.js:6 |
| `kept in step` | app/test/behaviour/A-team.mjs:972 | app/src/app/03-persistence.js:48, app/src/v2/pages/box.js:75 |
| `this browser only` | app/test/behaviour/A-team.mjs:969 | app/src/app/03-persistence.js:48, app/src/app/58-strength.js:132 |
| `Your Claude account` | experiments/privacy-public-test.mjs:55 | app/src/app/03-persistence.js:48, app/src/app/56-about.js:6 |
| `in your box` | app/test/behaviour/B-build.mjs:112, app/test/behaviour/B-build.mjs:433 | app/src/app/05-combobox.js:18, app/src/app/07-render-slots.js:41 |
| `of tournament teams` | app/test/v2-partial.mjs:34 | app/src/app/05-combobox.js:18, app/src/app/14-outside-tier-lists.js:7 |
| `Ready for` | app/test/v2-s1.mjs:19 | app/src/app/05-home-data.js:35, app/src/app/06-helpers.js:122 |
| `Trick Room` | app/test/v2-minors.mjs:830 | app/src/app/05-home-data.js:38, app/src/app/06-helpers.js:26 |
| `damage calc` | app/test/behaviour/C-battle.mjs:72 | app/src/app/05-icons.js:46, app/src/app/08-render-all.js:137 |
| `speed tie` | app/test/v2-t1rules.mjs:66, app/test/v2-t1rules.mjs:189 | app/src/app/05-icons.js:46, app/src/app/08-render-all.js:163 |
| `speed tiers` | app/test/behaviour/C-battle.mjs:70 | app/src/app/05-icons.js:46, app/src/app/08-render-all.js:163 |
| `Whole Roster` | app/test/v2-minors.mjs:216 | app/src/app/05-icons.js:48, app/src/app/22-auto-build.js:278 |
| `in team order` | app/test/behaviour/A-team.mjs:332 | app/src/app/05-six-data.js:22 |
| `your pick` | app/test/behaviour/A-team.mjs:317, app/test/behaviour/A-team.mjs:321, app/test/behaviour/C-battle.mjs:727 | app/src/app/05-six-data.js:22, app/src/app/08-render-all.js:282 |
| `already here` | app/test/behaviour/A-team.mjs:735 | app/src/app/05-six-data.js:36 |
| `Not rated yet` | experiments/unrated-test.mjs:37 | app/src/app/05-six-data.js:56, app/src/app/13-rating.js:160 |
| `Fake Out` | experiments/lead-logic.mjs:29, experiments/threat-check.mjs:168 | app/src/app/06-helpers.js:102, app/src/app/06-helpers.js:113 |
| `Speed control` | app/test/behaviour/A-team.mjs:1095 | app/src/app/06-helpers.js:103, app/src/app/06-helpers.js:110 |
| `Fake Out,` | app/test/behaviour/D-meta-shell.mjs:354 | app/src/app/06-helpers.js:113, app/src/app/11-game-plan.js:189 |
| `Ready for the top threats` | app/test/behaviour/A-team.mjs:619 | app/src/app/06-helpers.js:123, app/src/app/22-auto-build.js:265 |
| `most common spread` | app/test/run.mjs:397 | app/src/app/06-helpers.js:14, app/src/app/08-render-all.js:297 |
| `win rate` | app/test/v2-minors.mjs:1584 | app/src/app/06-helpers.js:218, app/src/app/15-visual-helpers.js:45 |
| `Choice Scarf` | app/test/run.mjs:320, app/test/v2-minors.mjs:818 | app/src/app/06-helpers.js:30, app/src/app/06-helpers.js:32 |
| `Save team` | app/test/behaviour/A-team.mjs:346, app/test/behaviour/A-team.mjs:949 | app/src/app/08-render-all.js:114, app/src/app/30-saved-teams.js:8 |
| `Update saved team` | app/test/behaviour/A-team.mjs:346, app/test/behaviour/A-team.mjs:356, app/test/behaviour/A-team.mjs:951, app/test/behaviour/A-team.mjs:954 | app/src/app/08-render-all.js:114 |
| `usual set` | app/test/behaviour/A-team.mjs:529 | app/src/app/08-render-all.js:137, app/src/app/08-render-all.js:215 |
| `Your games` | app/test/behaviour/A-team.mjs:887 | app/src/app/08-render-all.js:192, app/src/app/28-home.js:66 |
| `Mega Evolves` | experiments/apply-dec2-patch-test.mjs:145, experiments/apply-dec2-patch-test.mjs:154, experiments/rules-fixes-test.mjs:174 | app/src/app/08-render-all.js:208, app/src/v2/pages/sugs.js:361 |
| `Only one Mega Evolves` | app/test/behaviour/A-team.mjs:574 | app/src/app/08-render-all.js:208, app/src/v2/pages/sugs.js:361 |
| `Threat preparation` | app/test/run.mjs:48 | app/src/app/08-render-all.js:220, app/src/app/38-gauntlet.js:20 |
| `Save stat points` | app/test/behaviour/A-team.mjs:727 | app/src/app/08-render-all.js:286, app/src/v2/pages/team.js:204 |
| `Champions allows` | app/test/v2-formerr.mjs:59 | app/src/app/08-render-all.js:299, app/src/app/19-showdown-paste.js:144 |
| `Nothing in your box` | app/test/behaviour/B-build.mjs:426 | app/src/app/09-quick-add.js:42 |
| `On your team` | app/test/behaviour/D-meta-shell.mjs:608 | app/src/app/09-quick-add.js:68, app/src/app/11-game-plan.js:199 |
| `right now` | app/test/v2-minors.mjs:844, app/test/v2-minors.mjs:848 | app/src/app/09-quick-add.js:76, app/src/app/28-home.js:58 |
| `Expanding Force` | experiments/suggest-gaps.mjs:161, experiments/suggest-gaps.mjs:162, experiments/suggest-gaps.mjs:163 | app/src/app/10-team-strategy.js:12, app/src/app/29-fix-planner.js:112 |
| `Psychic Terrain` | experiments/suggest-gaps.mjs:148, experiments/suggest-gaps.mjs:161 | app/src/app/10-team-strategy.js:12, app/src/app/11-game-plan.js:179 |
| `Top tier` | experiments/strength-invariants.mjs:110 | app/src/app/10-team-strategy.js:124, app/src/app/22-auto-build.js:127 |
| `Electro Shot` | experiments/rules-fixes-test.mjs:130 | app/src/app/10-team-strategy.js:7, app/src/app/11-game-plan.js:167 |
| `Psychic Terrain also blocks your own Fake Out and priority` | experiments/suggest-gaps.mjs:150 | app/src/app/11-game-plan.js:179 |
| `Volt Switch` | experiments/events-smoke-test.mjs:68 | app/src/app/11-game-plan.js:19, app/src/data/move-meta.js:5 |
| `Wide Guard` | app/test/v2-t1rules.mjs:132, app/test/v2-t1rules.mjs:138 | app/src/app/11-game-plan.js:39, app/src/app/13-rating.js:6 |
| `Quick Guard` | app/test/v2-t1rules.mjs:135, app/test/v2-t1rules.mjs:136 | app/src/app/13-rating.js:6, app/src/app/29-fix-planner.js:105 |
| `for this visit` | app/test/v2-minors.mjs:768 | app/src/app/15-visual-helpers.js:101, app/src/v2/pages/build.js:86 |
| `from Online tournaments` | app/test/v2-minors.mjs:1583, app/test/v2-usagepicks.mjs:38 | app/src/app/18-archetypes.js:171, app/src/app/56-about-data.js:6 |
| `Top teams appear here after the next data refresh` | experiments/md-dayone-pages-test.mjs:124 | app/src/app/18-archetypes.js:175, app/src/v2/pages/winning.js:94 |
| `Load team` | app/test/behaviour/B-build.mjs:240 | app/src/app/18-archetypes.js:189, app/src/app/48-cores.js:27 |
| `Opponent set` | app/test/behaviour/C-battle.mjs:95 | app/src/app/18-archetypes.js:227, app/src/app/49-events.js:54 |
| `Mega Charizard Y` | app/test/behaviour/C-battle.mjs:537 | app/src/app/18-archetypes.js:55, app/src/app/40-turn-one-data.js:306 |
| `Pick a tournament team` | app/test/behaviour/C-battle.mjs:164, app/test/behaviour/C-battle.mjs:170 | app/src/app/18-archetypes.js:92 |
| `kept as named` | app/test/v2-paste.mjs:34 | app/src/app/19-showdown-paste.js:122, app/src/app/19-showdown-paste.js:168 |
| `doesn't look like a team` | app/test/v2-formerr.mjs:32, app/test/v2-formerr.mjs:34, app/test/v2-minors.mjs:887 | app/src/app/19-showdown-paste.js:154 |
| `Replace My Team` | app/test/behaviour/A-team.mjs:94 | app/src/app/19-showdown-paste.js:186, app/src/v2/pages/team.js:356 |
| `one stat over 32` | app/test/v2-paste.mjs:35 | app/src/app/19-showdown-paste.js:41, app/src/app/19-showdown-paste.js:143 |
| `isn't in your box:` | app/test/v2-minors.mjs:2021 | app/src/app/22-auto-build.js:257, app/src/v2/pages/build-sheet.js:56 |
| `10 saved teams already` | app/test/behaviour/B-build.mjs:199 | app/src/app/22-auto-build.js:285, app/src/v2/pages/build-sheet.js:58 |
| `exactly level` | experiments/rank-tiebreak-test.mjs:79 | app/src/app/24-sheet-data.js:53 |
| `team preview` | app/test/behaviour/C-battle.mjs:107 | app/src/app/24-sheet-data.js:7, app/src/app/32-views.js:18 |
| `Speed points` | app/test/behaviour/C-battle.mjs:592 | app/src/app/24-sheet-data.js:89, app/src/app/24-sheet-data.js:90 |
| `already on your team` | app/test/behaviour/D-meta-shell.mjs:477 | app/src/app/25-ratings-page.js:110, app/src/app/34-events.js:63 |
| `Team full` | app/test/behaviour/D-meta-shell.mjs:609 | app/src/app/25-ratings-page.js:110 |
| `Doubles sources` | app/test/behaviour/D-meta-shell.mjs:547 | app/src/app/25-ratings-page.js:34, app/src/v2/pages/meta.js:124 |
| `Filled in from the plan` | app/test/behaviour/C-battle.mjs:364 | app/src/app/26-battle-log.js:16, app/src/v2/pages/battle.js:199 |
| `from the plan` | app/test/run.mjs:303 | app/src/app/26-battle-log.js:16, app/src/v2/pages/battle.js:199 |
| `Lead pairs` | app/test/behaviour/C-battle.mjs:392 | app/src/app/26-battle-log.js:32, app/src/v2/pages/battle.js:213 |
| `Loss logged` | app/test/behaviour/C-battle.mjs:425 | app/src/app/26-battle-log.js:40, app/src/app/41-replay-import.js:12 |
| `Win logged` | app/test/behaviour/C-battle.mjs:377 | app/src/app/26-battle-log.js:40, app/src/app/41-replay-import.js:12 |
| `Your two leads` | app/test/behaviour/C-battle.mjs:423 | app/src/app/26-log-data.js:31, app/src/app/64-my-record.js:15 |
| `Jump to` | app/test/behaviour/A-team.mjs:1123 | app/src/app/27-team-page.js:15, app/src/app/32-views.js:121 |
| `with Tailwind` | experiments/lead-logic.mjs:48 | app/src/app/28-home.js:12, app/src/app/55-threats.js:172 |
| `Build me a team` | app/test/behaviour/A-team.mjs:178, app/test/v2-minors.mjs:728, app/test/v2-minors.mjs:1740, app/test/v2-minors.mjs:1995 | app/src/app/28-home.js:42, app/src/app/46-onboarding.js:31 |
| `weather nobody uses` | experiments/suggest-gaps.mjs:104 | app/src/app/29-fix-planner.js:120 |
| `Trick Room with no slow attacker` | experiments/suggest-gaps.mjs:79 | app/src/app/29-fix-planner.js:122 |
| `its weather weakens its own attacker` | experiments/suggest-gaps.mjs:91 | app/src/app/29-fix-planner.js:123 |
| `Strength Score` | app/test/behaviour/B-build.mjs:114, app/test/behaviour/B-build.mjs:157, experiments/score-src-test.mjs:10, experiments/score-src-test.mjs:15 | app/src/app/29-fix-planner.js:394, app/src/app/35-win-model.js:119 |
| `whole number, 0-32` | app/test/v2-formerr.mjs:47, app/test/v2-formerr.mjs:50 | app/src/app/31-set-edits.js:29 |
| `Working out the best swaps for your team` | app/test/behaviour/B-build.mjs:425 | app/src/app/32-views.js:104 |
| `The read` | app/test/behaviour/C-battle.mjs:201 | app/src/app/32-views.js:120, app/src/app/58-strength.js:170 |
| `Your Six` | app/test/behaviour/A-team.mjs:1263 | app/src/app/36-lanes.js:59, app/src/app/36-sug-data.js:28 |
| `out of 100` | app/test/v2-minors.mjs:1660 | app/src/app/36-sug-data.js:34, app/src/app/44-share-images.js:103 |
| `You against their six` | app/test/behaviour/C-battle.mjs:672 | app/src/app/38-gauntlet.js:17, app/src/v2/pages/gauntlet.js:47 |
| `Their six against yours` | app/test/behaviour/C-battle.mjs:672 | app/src/app/38-gauntlet.js:18, app/src/v2/pages/gauntlet.js:47 |
| `top tournament team` | app/test/v2-minors.mjs:455 | app/src/app/38-gauntlet.js:3, app/src/app/38-gauntlet.js:10 |
| `Dragon Claw` | app/test/v2-saved.mjs:130 | app/src/app/39-damage-calc-speed.js:106, app/src/data/move-meta.js:5 |
| `Earth Power` | experiments/rules-fixes-test.mjs:69 | app/src/app/39-damage-calc-speed.js:112, app/src/data/move-meta.js:5 |
| `Focus Sash` | app/test/v2-t1rules.mjs:120 | app/src/app/39-damage-calc-speed.js:250, app/src/app/39-damage-calc-speed.js:335 |
| `Hydro Steam` | experiments/rules-fixes-test.mjs:116 | app/src/app/39-damage-calc-speed.js:312 |
| `Focus Band: 10%` | app/test/run.mjs:498 | app/src/app/39-damage-calc-speed.js:347 |
| `Sitrus Berry` | app/test/behaviour/D-meta-shell.mjs:672, app/test/v2-saved.mjs:130 | app/src/app/39-damage-calc-speed.js:381, app/src/app/54-items.js:15 |
| `Long Reach: no contact` | app/test/run.mjs:508 | app/src/app/39-damage-calc-speed.js:418 |
| `Quick Draw: 30% chance` | app/test/run.mjs:520 | app/src/app/39-damage-calc-speed.js:44 |
| `Stall: always moves last` | app/test/run.mjs:520 | app/src/app/39-damage-calc-speed.js:44 |
| `Fewest points to always survive` | app/test/behaviour/C-battle.mjs:524, app/test/behaviour/C-battle.mjs:526, app/test/v2-arena.mjs:144 | app/src/app/39-damage-calc-speed.js:516, app/src/v2/pages/calc.js:366 |
| `best hit on your team` | app/test/run.mjs:330 | app/src/app/39-damage-calc-speed.js:562, app/src/v2/pages/calc.js:104 |
| `KO'd earlier this turn` | app/test/v2-t1rules.mjs:200 | app/src/app/40-turn-one-data.js:242 |
| `has already moved: no flinch` | app/test/v2-t1rules.mjs:76 | app/src/app/40-turn-one-data.js:275 |
| `Turn one, in move order` | app/test/behaviour/C-battle.mjs:287 | app/src/app/40-turn-one.js:9, app/src/v2/pages/battle-target.js:75 |
| `Neither side matches your current team` | app/test/behaviour/C-battle.mjs:418 | app/src/app/41-replay-data.js:19 |
| `no result yet` | app/test/behaviour/C-battle.mjs:407 | app/src/app/41-replay-data.js:22, app/src/v2/pages/build-sheet.js:82 |
| `No battle log found` | app/test/behaviour/C-battle.mjs:406 | app/src/app/41-replay-data.js:6 |
| `Win logged from replay` | app/test/behaviour/C-battle.mjs:410 | app/src/app/41-replay-import.js:12, app/src/v2/pages/battle.js:229 |
| `older than usual` | app/test/behaviour/D-meta-shell.mjs:292 | app/src/app/43-data-health.js:14, app/src/v2/shell.js:396 |
| `Win model` | app/test/run.mjs:204 | app/src/app/43-data-health.js:7, app/src/app/63-method-data.js:82 |
| `Instrument Sans` | app/test/v2-q14.mjs:28, app/test/v2-q23.mjs:51 | app/src/app/44-share-images.js:99, app/src/app/44-share-images.js:101 |
| `watch out` | app/test/behaviour/C-battle.mjs:229 | app/src/app/47-battle-mode.js:26, app/src/app/61-concept-h-pages.js:66 |
| `team loaded with its moves and items` | app/test/behaviour/D-meta-shell.mjs:723 | app/src/app/49-events.js:44, app/src/v2/pages/build.js:128 |
| `No visits counted yet` | app/test/behaviour/D-meta-shell.mjs:425 | app/src/app/51-usage.js:33, app/src/v2/pages/owner.js:54 |
| `[email removed]` | experiments/feedback-guard-test.mjs:20 | app/src/app/53-feedback-data.js:6 |
| `Items shown:` | app/test/v2-minors.mjs:1985 | app/src/app/53-feedback.js:27, app/src/v2/pages/feedback.js:77 |
| `Write a few words first` | app/test/v2-formerr.mjs:73, app/test/v2-formerr.mjs:75 | app/src/app/53-feedback.js:44, app/src/v2/pages/feedback.js:45 |
| `the same anonymous ID that Claude gives this page` | experiments/privacy-public-test.mjs:55 | app/src/app/56-about.js:11, app/src/v2/pages/about.js:11 |
| `never reads them from your Claude account` | experiments/privacy-public-test.mjs:55 | app/src/app/56-about.js:6, app/src/v2/pages/about.js:58 |
| `The top ten` | experiments/md-dayone-pages-test.mjs:118 | app/src/app/58-strength.js:71, app/src/app/63-method-data.js:41 |
| `Verdicts from real tournament games` | app/test/behaviour/C-battle.mjs:779 | app/src/app/60-concept-h.js:106, app/src/v2/pages/matchups.js:20 |
| `Edit team` | app/test/behaviour/A-team.mjs:726 | app/src/app/60-concept-h.js:293, app/src/app/60-concept-h.js:306 |
| `tap one to see it` | app/test/v2-q84.mjs:100 | app/src/app/60-concept-h.js:344, app/src/app/71-manga.js:104 |
| `More pages` | app/test/behaviour/D-meta-shell.mjs:52 | app/src/app/60-concept-h.js:412 |
| `How sure` | app/test/behaviour/A-team.mjs:240 | app/src/app/60-concept-h.js:67 |
| `Only for` | app/test/v2-q24.mjs:22 | app/src/app/61-concept-h-pages.js:178, app/src/app/66-extras-a.js:9 |
| `Every one-change suggestion is a swap above` | app/test/behaviour/B-build.mjs:490 | app/src/app/61-concept-h-pages.js:213 |
| `Tap one for the full matchup` | app/test/behaviour/C-battle.mjs:800 | app/src/app/61-concept-h-pages.js:232, app/src/v2/pages/matchups.js:72 |
| `Day mode is on` | app/test/behaviour/D-meta-shell.mjs:242 | app/src/app/61-concept-h-pages.js:340 |
| `bring these four` | app/test/behaviour/C-battle.mjs:217, app/test/behaviour/C-battle.mjs:225, app/test/behaviour/C-battle.mjs:227, app/test/behaviour/C-battle.mjs:229 (+1) | app/src/app/61-concept-h-pages.js:58, app/src/v2/pages/battle-target.js:25 |
| `Working out both teams` | app/test/v2-minors.mjs:785 | app/src/app/63-compare.js:58, app/src/v2/pages/compare.js:58 |
| `From about` | app/test/behaviour/D-meta-shell.mjs:785 | app/src/app/63-method-data.js:13, app/src/app/64-track.js:45 |
| `tracking since` | app/test/behaviour/D-meta-shell.mjs:775, experiments/day-one-pages-test.mjs:111 | app/src/app/63-method.js:5, app/src/app/64-track.js:27 |
| `Strong players' four` | app/test/behaviour/C-battle.mjs:727 | app/src/app/63-practice.js:37, app/src/app/63-practice.js:46 |
| `Each of your six against this team` | app/test/behaviour/C-battle.mjs:728 | app/src/app/63-practice.js:52, app/src/v2/pages/practice.js:76 |
| `Four are picked` | app/test/behaviour/C-battle.mjs:716 | app/src/app/63-practice.js:64, app/src/v2/pages/battle.js:200 |
| `standard errors` | app/test/behaviour/D-meta-shell.mjs:766 | app/src/app/63-weekly.js:3, app/src/app/63-weekly.js:44 |
| `Next Events` | app/test/v2-minors.mjs:170 | app/src/app/63-weekly.js:56, app/src/app/63-weekly.js:64 |
| `None logged yet` | app/test/behaviour/A-team.mjs:876, app/test/behaviour/C-battle.mjs:422, app/test/behaviour/C-battle.mjs:428, experiments/helper-modules-test.mjs:117 (+1) | app/src/app/64-my-record.js:9, app/src/v2/pages/record.js:11 |
| `Week by week` | app/test/behaviour/C-battle.mjs:757 | app/src/app/64-track.js:16, app/src/app/64-track.js:45 |
| `ratings from` | app/test/behaviour/C-battle.mjs:763 | app/src/app/64-track.js:51, app/src/v2/pages/track.js:72 |
| `Score my team` | app/test/behaviour/A-team.mjs:88, app/test/v2-minors.mjs:1740 | app/src/app/71-manga.js:56, app/src/app/74-arena.js:127 |
| `Recent opponent loaded` | app/test/behaviour/C-battle.mjs:155 | app/src/app/74-arena.js:421, app/src/v2/pages/battle.js:77 |
| `Copy as text` | app/test/behaviour/A-team.mjs:907 | app/src/app/76-team-sheet.js:31 |
| `Training Ticket` | app/test/v2-minors.mjs:1333, app/test/v2-minors.mjs:2070, app/test/v2-minors.mjs:2198 | app/src/data/post.js:56, app/src/data/post.js:58 |
| `Quick Coupon` | app/test/v2-minors.mjs:2071 | app/src/data/post.js:60, app/src/data/post.js:92 |
| `Quick Coupons` | app/test/v2-minors.mjs:1334 | app/src/data/post.js:60, app/src/data/post.js:92 |
| `use a team code or Export.` | experiments/privacy-public-test.mjs:64 | app/src/v2/pages/about.js:23 |
| `team checks as plain totals` | experiments/privacy-public-test.mjs:56 | app/src/v2/pages/about.js:27, app/src/v2/pages/about.js:36 |
| `Cloudflare Turnstile` | experiments/privacy-public-test.mjs:64 | app/src/v2/pages/about.js:29 |
| `Team codes` | experiments/privacy-public-test.mjs:56 | app/src/v2/pages/about.js:32 |
| `After 5 logged games, Build Me a Team weighs your own results` | app/test/v2-minors.mjs:820 | app/src/v2/pages/battle.js:203, app/src/v2/pages/record.js:6 |
| `Show This One` | app/test/behaviour/B-build.mjs:208 | app/src/v2/pages/build-plot.js:169, app/src/v2/pages/build-sheet.js:47 |
| `built around` | app/test/v2-q83.mjs:112 | app/src/v2/pages/build-plot.js:22, app/src/v2/pages/build-plot.js:39 |
| `All six are in your box` | app/test/v2-s17.mjs:16 | app/src/v2/pages/build-sheet.js:59, app/src/v2/pages/build.js:78 |
| `OPEN THE KO BOARD` | experiments/md-dayone-pages-test.mjs:148 | app/src/v2/pages/calc-plot.js:68 |
| `Each top threat's best hit on your team` | app/test/behaviour/C-battle.mjs:545, app/test/v2-arena.mjs:139 | app/src/v2/pages/calc.js:104 |
| `How the Calc Works` | app/test/v2-arena.mjs:143 | app/src/v2/pages/calc.js:12 |
| `None in this group` | app/test/v2-kob.mjs:57, app/test/v2-kob.mjs:80 | app/src/v2/pages/calc.js:65 |
| `couldn't be worked out` | app/test/v2-minors.mjs:784, app/test/v2-minors.mjs:785 | app/src/v2/pages/compare.js:59, app/src/v2/pages/team.js:402 |
| `this year` | app/test/v2-minors.mjs:2144 | app/src/v2/pages/dispatch.js:108, app/src/v2/pages/dispatch.js:180 |
| `Top Ratings` | app/test/v2-minors.mjs:170 | app/src/v2/pages/dispatch.js:136, app/src/v2/pages/dispatch.js:206 |
| `checking you're a person` | experiments/turnstile-page-test.mjs:48 | app/src/v2/pages/feedback.js:48 |
| `numbers arrive` | app/test/v2-minors.mjs:601 | app/src/v2/pages/home.js:47, app/src/v2/pages/stampede-tools.js:31 |
| `% of Showdown ladder teams` | app/test/v2-usagepicks.mjs:48 | app/src/v2/pages/home.js:57, app/src/v2/pages/team.js:294 |
| `of Showdown ladder teams` | app/test/v2-usagepicks.mjs:49 | app/src/v2/pages/home.js:57, app/src/v2/pages/team.js:294 |
| `30% chance to flinch` | experiments/apply-dec2-patch-test.mjs:156 | app/src/v2/pages/infosheet.js:16 |
| `Calc disagrees` | app/test/behaviour/C-battle.mjs:777 | app/src/v2/pages/matchups.js:20, app/src/v2/pages/matchups.js:39 |
| `Rows are the top 12 threats` | app/test/behaviour/C-battle.mjs:800 | app/src/v2/pages/matchups.js:72 |
| `Nature numbers appear after the next data refresh` | app/test/v2-minors.mjs:2294 | app/src/v2/pages/natures.js:62 |
| `Submenu and choose Mystery Gift` | app/test/v2-minors.mjs:163 | app/src/v2/pages/postroom.js:131, app/src/v2/pages/postroom.js:159 |
| `gifts so far` | app/test/v2-minors.mjs:2126 | app/src/v2/pages/postroom.js:145, app/src/v2/pages/postroom.js:146 |
| `live right now` | app/test/v2-minors.mjs:176 | app/src/v2/pages/postroom.js:145, app/src/v2/pages/postroom.js:146 |
| `nothing live right now` | app/test/v2-minors.mjs:1372 | app/src/v2/pages/postroom.js:146 |
| `No usage numbers in this source` | app/test/v2-minors.mjs:1229 | app/src/v2/pages/sets.js:71 |
| `Spicy picks` | app/test/v2-minors.mjs:336 | app/src/v2/pages/sugs.js:11, app/src/v2/pages/sugs.js:72 |
| `Optional swaps:` | app/test/v2-minors.mjs:268, app/test/v2-minors.mjs:307, app/test/v2-minors.mjs:1915 | app/src/v2/pages/sugs.js:154 |
| `Every change the planner found for your team, best first` | app/test/v2-minors.mjs:209 | app/src/v2/pages/sugs.js:220 |
| `No plan with two or more changes raises the Strength Score` | app/test/behaviour/B-build.mjs:487 | app/src/v2/pages/sugs.js:234 |
| `fewer than 5% of teams` | app/test/v2-minors.mjs:350 | app/src/v2/pages/sugs.js:76 |
| `Restore Last Team` | app/test/v2-q26.mjs:23 | app/src/v2/pages/team.js:368, app/src/v2/pages/team.js:379 |
| `team style or page` | app/test/v2-minors.mjs:1612 | app/src/v2/shell.js:195 |
| `Page not found` | app/test/v2-q24.mjs:23 | app/src/v2/shell.js:445, app/src/v2/shell.js:456 |
| `Getting today` | app/test/v2-minors.mjs:497, experiments/public-dataready-test.mjs:38 | app/src/v2/shell.js:638 |
