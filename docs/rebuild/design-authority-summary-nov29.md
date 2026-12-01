# Design-authority summary for Sim (due 10 PM Eastern, Sun Nov 29) — DRAFT, time: 1:19 AM (1:19:23)  date: Sat Nov 28, 2026

Every visual decision HH made under design authority, as logged in docs/rebuild/decisions.md (lines from 2281 on). HH finalises this Sunday: one line each, what changed, where, the picture that was sent, and whether Sim confirmed it on a device.

  - 4:30 PM: Bug (Sim's window, about 905 px wide): My Team's name broke as 'Tailwin / d' (at 900-1099 it shared the row with the big score in a 125-208px column). Fixed under design authority: name full width, score under it (as under 900); card and six share the width 1:1 (item ran into Ability at
  - 5:02 PM: Ran design-skills:design-critique on the Home tools band (Sim: use the skills). Fixed two findings under design authority: 81-96% now says 'of Rillaboom's HP' (H2/H6: a number needs its context), the Ratings podium shows names again (recognition over recall). Left as minor: Battle card 
  - 8:09 PM: Helper slot: hC2 polishes the Damage Calc's pre-existing qcheck overlaps (move cards, photo label), under HH design authority; keeps the bold look; before/after to Sim.
  - 10:41 PM: Helper slot (design authority to 9 AM): hL makes info-sheet titles never break inside a word on phones (Charizardi-te X at 320-390) by stepping long names down the type scale only as far as needed; desktop unchanged; pictures to Sim.
  - 11:35 PM: Correction to 11:34 PM: there is approved standing work (CLAUDE.md 'Studio-level polish': fix flagged lone/uneven rows). Helper slot: hP2 fixes the polish-check's lone/uneven rows on Meta, Types and Calc (design authority to 9 AM), keeping the bold look; before/after to Sim.
  - 12:03 AM: Helper slot: hP3 fixes My Team / Team Sheet polish rows (action buttons 5+1/4+2, do-rows 4+1, 3px spill at 320) under design authority; intentional layouts left with reasons.
  - 1:28 AM: Helper slot: hPS fixes the phone sweep's items 1-5 (Pokemon partner % spill, tap targets under 44px, Meta tab labels, Track total spill, small spills) under design authority.
  - 2:14 AM: Helper slot: hP4 fixes the most visible remaining lone rows (Home bands, How We Calculate bands, Pokemon type chips, News series, Test Run key) under design authority.
  - 5:39 PM: Sim: smaller Home hero added to the plan (Thu Nov 26, a helper; HH design authority, pictures to Sim). Game Plan v69.
  - 9:07 PM: Sim approved tonight's design calls: M-D countdown short form at every width ('Reg M-D in 7 days.'), it gives way on short phone windows; pushed to claude/design6 at bcdf69f1
  - 7:57 AM: Built Sim's 'Not rated yet' (helper, merged 2103b388 + test fix): unrated Pokémon (no results, new regulation's first 28 days or no results at all) show no number/tier/rank and leave ranked lists; ratings() backstop caps them at 30. Today identical (7/7 pages); unrated-test passes (14 
  - 4:29 PM: Design call (HH authority): 'Reg M-D has started.' line in the Home hero during the gap after M-D starts (Dec 2 02:00 UTC) until the data run switches; same slot and size as the countdown, 0px moved; pictures to Sim (mdpair-390-light, mdpair-1440-dark). Branch alt/md-started, not merged
  - 5:09 PM: Design call (HH authority): Turnstile on public Send Feedback, interaction-only (0px moved; a 71px Cloudflare box only when it asks for a click). Pictures tspair-*. Branch alt/turnstile. Sim: hello@ test email arrived (Email Routing works).
  - 6:45 PM: Design call (HH authority): Events ticket wall sprites shrink to fit instead of being cut (iPad #7); 0 px change where nothing was cut. Flag for Sim: at 1100-1279 they get small (26-31 px); alternative is 2 columns there.
  - 6:49 PM: Design call (HH authority): Meta 'Jump to' tier chips 3 + 3 at 700-999 (iPad #5); unchanged from 1000 up.
  - 7:02 PM: Design call (HH authority): Pokemon page 960+ hero card sticky beside How to build it (iPad #4), only on windows 680+ tall.
  - 8:33 PM: Sim (MacBook, Claude app, ~1000x650): Home hero had 4 tiny Pokemon, no crowd, #1/#2 hidden by plates. Fix (design authority, pictures sent): from 900 up the tagline steps down (min 64px) until the front four have 150px; middle plates drop so they cover at most 40% of their Pokemon. 1440
  - 12:54 AM: Small touches pass 1 (8 pages x 3 sizes, measured): My Team move pills cut long names (44 of 510 moves at 1440, 65 at 1280). Fix under design authority on local branch touch-moves: pills narrow first via the kit's own V2.kFit steps (87.5%, then 75% + -.02em, same as card names); all 51
  - 6:20 PM: CORRECTION: on the iPhone SE (320x568), Score My Team is 87px under the fold on the Preview build, not 12px. The 12px figure came from a file:// page without fonts (helper, measured again over http with real fonts). The Preview's 3-line data note causes most of it; public at 320 is on s
  - 8:14 PM: Sim (iPhone): the Home's Damage Calculator tile is too big on phones. HH design call: on phones the two Pokémon sit beside the move and 'of X's HP', and the big number keeps the full width below (under 380, 'of X's HP' moves under the number). Tile 414 to 322px at 390, 389 to 322 at 32
  - 8:13 AM: HH design authority: Home rack podium/Battle sprites draw over the Damage Calculator tile at every width (was phones only) and the Pokemon buttons in the picture stages become tappable (stage z 2 + pointer-events pass-through; empty ground still opens the card). From Maggi M12. Before/a
  - 4:17 PM: HH design authority: headline font (Unbounded) font-display block instead of swap. Public speed check 6/6 pass (was A-Z CLS 0.23 in 7/9); CLS 0-0.03 all pages; headline-LCP pages 0.98-1.56 s on Fast 3G (under 2.5 s). Visible effect only on slow connections: the headline appears when its
  - 8:09 PM: HH design authority: Build slip phone plates 15px (My Box own width + Whole Roster rest at 390+; stacked under 380). Picture sent to Sim (iPhone 15 + SE).
- **Sat Nov 28** (each shown to Sim with pictures; Sim's own picks marked):
  - 3:26 AM: Home six band: two rows of three at every width (was one overlapping row of six on desktop). Sim: "Love it".
  - 3:51 AM: the herd behind the six band (most-used Pokémon in grey, your six in colour). Sim's pick: "NOW THIS IS AMAZING".
  - 6:35 AM: Home tools section option D (receipts that Play and Read). Sim's pick: "love it. lets do it." Sim also OK'd Home up to 4.5 screens at 1440, More tools 3+3 on tablets, and dropping the "Pick 4" tag.
  - 12:02 PM: tools D rows 20px apart at 1380+ (was 32), so Home stays within 4.5 screens (main measured 4.508).
  - 4:10 PM: a tool slip with no data shows a family-colour receipt stub (never an empty spot, never a random Pokémon); long next-event names fit 2 lines at 13px, cut at a whole word; cross-month dates fit.

## Final part: Sat Nov 28, 8:11 PM to the launch (Mon Nov 30, 6:55 PM). Written by Rook, Tue Dec 1, from decisions.md lines 3103-3283
Authority: full (Sim, Sat 8:11 PM) until launch; colours anywhere (Sim, Sat 9:30 PM). It ended at the silent launch, Mon Nov 30 6:55 PM.

### Visual decisions (each sent to Sim with before/after pictures at the time)
- Sat 9:01 PM: decoration behind text: Home "New here?" on a solid plate; readability spots only (Sim's rule for before launch).
- Sat 9:28 PM-10:12 PM, colours: Ratings #1 badge, night set-card buttons, Reg M-D stamp ink, Fighting chip, Top tier, My Team band stripes (AA contrast; axe 0).
- Sat 9:51-10:00 PM: Home receipt shows both types (stripe hand-off; Sim loved it) and bars end at their true rating (Sim: "why does 92 look longer than 94").
- Sun 1:01 AM: footer link gap 700-799 px; receipt score under 360 px.
- Sun 1:34 AM: phone Home news lead for long headlines; phone Home cap 8.05 screens.
- Sun 1:55 AM: Pokémon page verdict line in night mode (all 18 types 5.3:1+).
- Sun 7:13 AM: narrow move cards keep the type word alone in the coloured tab.
- Sun 8:42 AM: batch 8 from Sim's split-screen list (Usual suspects and more).
- Sun 8:56 AM: Get the App page (nastyplot.org/install).
- Sun 9:44-10:04 AM: names never break at hyphens site-wide (keepNames); Home top 10 one column under 420.
- Mon 8:35 AM: Sky S17 M1a (About sources at 960 px) and M2 (Usage badge under 360 px).
- Mon 12:06 PM: "Tournament ready" fits the score card at 380-399 px (Sim's screenshot).

### Big non-visual decisions
- Launch plan: Sim's full audit only after everything was done; launch moved to Tue Dec 1, then to Mon Nov 30 silent launch (Sim).
- 9 merge batches through the gate into design6 and main (Kip, Maggi, Sky jobs reviewed before each merge; 2 Reg M-D night blockers and 6 day-1 crashes found and fixed).
- Sim's 36-item code review: 29 fixed with a test each (op.gg replaced by Pokémon Champions Battle Data with credit; saved teams private; VR Pastes terms; and more); #33/#34 after launch (live Dec 1).
- Strength Score fix (Sim, Mon 11:16 AM, A + C1): bands by rank among real tournament teams (top 10% = 90+), real record shown on My Team; set guard for impossible set combos. Checked: 7,903 real sixes keep their order; Maggi M96 and Sky S19/S20 found nothing new.
- Launch: DEPLOY_ENABLED by Dos 6:50 PM; nastyplot.org live 6:55 PM; Bot Fight Mode off (it blocked our deploy checks); sitemap of 370 pages to Google.

### Mistakes I owned at the time
- Guessed times twice in the log (fixed: log-decision.sh now refuses them).
- Frozen test data staged into a commit twice (fixed forward, same files as before).
- Preview not refreshed after a design6 merge once (fixed; gate2 now rebuilds it).
