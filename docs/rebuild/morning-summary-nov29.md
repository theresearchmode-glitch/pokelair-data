# Morning Summary for Sim — Sun Nov 29, 2026

*(Updated by Kip at 4:12 AM ET for HH to edit before sending to Sim. Live browser visuals and the in-progress `launch6` GitHub run are marked where not yet finished.)*

## DONE
- **`main` updated at 2:26 AM ET (`e0d3f5a5`):** GitHub tests passed green (`41m`), Promote moved `live` to `e0d3f5a5`, and public deploy stayed paused as planned (`DEPLOY_ENABLED` off). Launch-morning preflight says **GO** (0 stale data files).
- **`launch6` (`0f625bc8`) is running on GitHub right now** (started 3:59 AM ET, in progress at 4:12 AM ET — completion not checked yet). It adds: unique Google descriptions on all 346 Pokémon pages matching the page's exact Rating & tier (0/346 mismatches), schema.org structured data on Home & all 346 Pokémon pages, every Reg M-D day-1 fix, 6 newly wired/added automated tests, launch-morning preflight, reconciled Dec 1/2 runbooks, and narrow-width + night-mode colour polishes.
- **Ready right behind `launch6`:** duplicate Mega Meowstic sprite cleanup (Sky S6, reviewed clean), two small day-1 wording polishes on Speed & Calc (Sky S8 / Kip 133), and sitemap date parity with JSON-LD (Kip 134).

## FOUND AND FIXED
- **Reg M-D day-1 crashes & leaks (Kip 116–117, Sky S5/S7/S8, fixed Kip 130/131/133):** fixed Track Record crash and `"NaN days"`, How It Works `"Invalid Date"`, Reg M-C top-20/30 threats leaking onto Speed/Calc/Pokémon pages on day 1, blank Usage & bare Winning Teams empty states (now show Today's underdog), and stale Nov 17 op.gg copy on empty Sets.
- **Google SEO descriptions & build crash (HH, fixed Kip 126b/126c):** fixed 2/42 low-end rating mismatches (now 0/346 using the site's own rating engine), fixed a public-build crash on frozen CI data, and fixed 2 false JSON-LD test errors.
- **Outages, stale dates & Dec 2 switch guards (Kip 87/93/94/100/102, fixed Kip/HH):** downloaders time out, retry, keep yesterday's file on failure, and never stamp today's date on old data; Dec 2 balance-patch and switch-night false alarms fixed.
- **Narrow-width, contrast & asset catches (Maggi M36/M57, Sky S6, fixed HH/Maggi/Sky):** fixed tablet footer and narrow-phone receipt overflows, lifted Pokémon verdict moves night contrast to 5.3:1+ across all 18 types, and removed duplicate Mega Meowstic sprite files.
- **Old RK9 folder & shadow model crash (Kip 121, HH):** removed leftover RK9 folder on Preview and fixed a shadow-model crash during the `main` merge (verified clean by Kip 118).

## DESIGN DECISIONS HH MADE (pictures sent to Sim)
- **10:12 PM (Sat):** Slight contrast tweaks for Reg M-D stamp pink and My Box band blue.
- **12:17 AM (Sun):** Home receipt legend chips wrap in balanced rows (no lone chip).
- **1:01 AM (Sun):** Tablet footer link gap tightened to 16 px; narrow-phone (<360 px) receipt score & padding trimmed.
- **1:34 AM (Sun):** Phone Home long news headlines set to 20 px; phone Home length cap nudged 7.95 → 8.05 screens (measured 8.00).
- **1:55 AM (Sun):** Pokémon page verdict moves line in night mode adjusted to 60% type + 40% ink (all 18 types 5.3:1+).

## WAITING FOR SIM
- **NastyPlot republish in the morning:** held overnight per your rule not to republish without you.
- **Phone Home cap OK:** your sign-off on raising the phone Home length cap from 7.95 to 8.05 screens.
- **Your phone audit & launch go/no-go (Tue Dec 1, 10:00 AM ET):** plain-language changelog is ready in `docs/rebuild/audit-changelog-nov29.md`.

## NEXT
- Finish `launch6`'s GitHub run, merge `launch6` + the small post-`launch6` polish batch (Sky S6, Kip 133–134) onto `main`, republish NastyPlot with your OK, and run the final browser preflight ahead of Tue 10:00 AM ET.
