# Main-thread queue (Sim, Nov 22: the main thread never stops while helpers work)
Updated: time: 2:14 PM (2:14:31)  date: Sun Nov 29, 2026
DONE 2:26 AM: main = e0d3f5a5 (launch merge), post-push run green, live promoted.
NOW: main candidate alt/main-launch5 979e9522 (main a203ae8f + design6 + batches 9, 10 + 3 smoke-test fixes) GitHub run; pre-building the live NastyPlot artifact from it (pid in .main-running) so the republish is fast after the merge. Sim's target 4 PM: at risk, best case about 3:45.
NEXT: candidate green -> merge-check into main -> push main -> republish NastyPlot (v2.html, v2.js, fonts) -> Game Plan -> send Sim the ready message with Kip 195 click-list; batch 10 run -> gate into design6 -> Preview; 4 PM: Sky stops.
NEXT: (morning, never-overnight rule) republish NastyPlot from main; Preview; edit Kip's morning summary (123/135), audit guide (138), audit status (137); tell Sim 'ready for your audit'.
NEXT: after launch: keepNames on the prerendered public first screen (Kip 181: static pages skip it; first paint only, left for after launch to keep SEO tests untouched); Usage Natures box gap 1100-1270 (designed layout, detector flags it); Kip 136 speed split (M72 clean); Kip 89/90 CI split (S3 clean); words guard in merge-check (Kip 144); Label-in-Name fixes (M78 list, Kip 148 branch); design6 takes main's 46 newer files (Kip 121).
NEXT: Mon Nov 30 Sim's audit; Tue Dec 1 8:30 AM summary, 10 AM launch, afternoon md-night-rehearsal (expect 15/16), 9 PM THE NIGHT ORDER.
HELPERS: Kip 181 (keepNames trace); Sky S13 (nav pages, WebKit, dpr2); Maggi M90 done (batch 8 clean). Watch: brxp50t53 (helpers), beac2rcfo (b8 run).
(Older NEXT/DONE lines from before Sat 11 PM were removed here: all done or replaced by the launch-date move; history stays in decisions.md and git.)
## Nov 24 morning (Sim: live data fix + Preview daily data)
- NOW: GitHub run 1516 on main c565e865 (threat-check fix) -> Promote to live.
- NEXT: test daily-data.sh on the live branch; daily scheduled Preview refresh; ask Sim to fire the data refresh once live moves.

## Reg M-D (Sim, Nov 24: all on this account from 4:01 PM Wed Nov 25, split between this chat and the PC chat)
Order: switch decision; regulation profile (+ outside sources); model/ratings never mix regs; roster generator; sprite script;
practice switch on made-up M-D data (M-C + Mega Heatran) incl. day-one empty states + thin-data labels; every-4-hours data for
2 weeks; watcher; Dec 2 patch (map + Psych Up list in docs/rebuild/test-runs/); undo plan re-check; M-D fixture teams for tests;
Preview daily script + data refresh read the new reg; "Reg M-D is here" note. PC chat: heavy runs (full checks, screenshot batches).
