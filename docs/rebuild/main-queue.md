# Main-thread queue (Sim, Nov 22: the main thread never stops while helpers work)
Updated: time: 1:18 PM (1:18:14)  date: Sun Nov 29, 2026
DONE 2:26 AM: main = e0d3f5a5 (launch merge), post-push run green, live promoted.
NOW: main candidate run 46290017377 failed events-smoke-test (design6's test did not copy main's regulation.json); fixed in ml5, running all 65 code-tests steps locally (pid in .main-running) before re-pushing alt/main-launch5 (+ main's new data a203ae8f). Batch 9 in design6 (4637ff0b), Preview v279. Batch 10 run 46289907365 re-running cancelled jobs. Sky S14 65/66 WebKit sessions clean.
NEXT: push candidate fix -> main run green -> merge-check into main -> republish NastyPlot -> Game Plan; batch 10 green -> gate into design6 -> Preview; tell Sim when Sky is done; 4 PM helpers stop.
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
