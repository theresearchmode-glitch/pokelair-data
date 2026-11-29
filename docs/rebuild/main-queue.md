# Main-thread queue (Sim, Nov 22: the main thread never stops while helpers work)
Updated: time: 9:46 AM (9:46:21)  date: Sun Nov 29, 2026
DONE 2:26 AM: main = e0d3f5a5 (launch merge), post-push run green, live promoted.
NOW (9:50 AM Sun): Sky's refuses-to-break test on the 7 nav pages (Home, Team, Usage, This Week, Meta, Battle, Gifts) on alt/hh-homescreen 47810438 (pid in .main-running), to reproduce Sky's S13 nav findings with real data. Batch 9 tip 47810438 (Team Sheet art fix: 0 findings) GitHub run pending; batch 8 run 46273294987 running.
NEXT: fix what the nav-page test finds (Sky S13: Home top-10, Usage ticks, This Week, Meta podium, Team 320-360, Battle items, Gifts); batch 8 gate -> design6; batch 9 gate; design6 -> main (Kip's sheet); republish NastyPlot; Preview.
NEXT: (morning, never-overnight rule) republish NastyPlot from main; Preview; edit Kip's morning summary (123/135), audit guide (138), audit status (137); tell Sim 'ready for your audit'.
NEXT: after launch: Kip 136 speed split (M72 clean); Kip 89/90 CI split (S3 clean); words guard in merge-check (Kip 144); Label-in-Name fixes (M78 list, Kip 148 branch); design6 takes main's 46 newer files (Kip 121).
NEXT: Mon Nov 30 Sim's audit; Tue Dec 1 8:30 AM summary, 10 AM launch, afternoon md-night-rehearsal (expect 15/16), 9 PM THE NIGHT ORDER.
HELPERS: Kip 180 done; Sky S13 working (nav pages); Maggi M90 quiet. Watch: monitors brxp50t53 (helpers) + beac2rcfo (b8/b9 runs).
(Older NEXT/DONE lines from before Sat 11 PM were removed here: all done or replaced by the launch-date move; history stays in decisions.md and git.)
## Nov 24 morning (Sim: live data fix + Preview daily data)
- NOW: GitHub run 1516 on main c565e865 (threat-check fix) -> Promote to live.
- NEXT: test daily-data.sh on the live branch; daily scheduled Preview refresh; ask Sim to fire the data refresh once live moves.

## Reg M-D (Sim, Nov 24: all on this account from 4:01 PM Wed Nov 25, split between this chat and the PC chat)
Order: switch decision; regulation profile (+ outside sources); model/ratings never mix regs; roster generator; sprite script;
practice switch on made-up M-D data (M-C + Mega Heatran) incl. day-one empty states + thin-data labels; every-4-hours data for
2 weeks; watcher; Dec 2 patch (map + Psych Up list in docs/rebuild/test-runs/); undo plan re-check; M-D fixture teams for tests;
Preview daily script + data refresh read the new reg; "Reg M-D is here" note. PC chat: heavy runs (full checks, screenshot batches).
