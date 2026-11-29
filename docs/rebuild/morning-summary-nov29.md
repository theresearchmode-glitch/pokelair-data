# Morning Summary for Sim — Sun Nov 29, 2026

*(Drafted by Kip at ~1:50 AM ET for HH to edit before sending to Sim. Live browser visuals and GitHub run completion after 1:47 AM ET are not checked here.)*

## DONE
- **Preview (`claude/design6`) is updated** with tonight's full launch batch: dual-type Home receipt with true bar lengths, accessibility & colour contrast fixes, security header fix for all 7 tool pages, faster fonts, dead placeholder pages removed, outage/stale-date guards, and the Nov 29 gift list (Willow outfit queued for Dec 8, expired `LA1C` code retired).
- **Main launch merge (`alt/main-launch3`) is built, checked, and running its final GitHub test** (ETA ~2:30 AM ET). Independent review confirmed all 15 hand-resolved conflicts kept `main`'s Nov 25–26 score/shadow work cleanly, and the launch-morning preflight says **GO** (0 stale data files).
- **Waiting in `alt/hh-launch6` for tomorrow's small follow-up merge (only 1 workflow file conflicts):** launch-morning preflight script, Reg M-D day-1 crash fixes, 12 hard-coded "Reg M-C" text fixes, Dec 2 Showdown data scripts, reconciled Dec 1 / Dec 2 runbooks, and narrow-width polish.

## FOUND AND FIXED
- **Reg M-D Day-1 crashes (Kip 116, fixed Kip 117):** Track Record would have crashed on Dec 2 morning and How It Works would have shown "Invalid Date", plus 4 empty-data page guards — all fixed with tests.
- **Dec 2 balance-patch CI blocker (Kip 87, fixed HH):** a patch test would have gone red once the Dec 2 patch landed, freezing live deploys — fixed with a post-patch mode.
- **Switch-night & Day-15 false alarms (Kip 93, fixed Kip 93/HH):** health checks no longer alarm on switch night or on paused op.gg data; sources "not available yet" on switch day no longer fails the job.
- **Stale data re-dating on outages (Kip 100/94, fixed Kip 94/102):** downloaders now time out, retry, keep yesterday's file on failure, and never stamp today's date onto old data.
- **Shadow model crash in the `main` merge (HH):** fixed missing feature input to the shadow fit; verified end-to-end (Kip 118).
- **Narrow-width & accessibility catches (Maggi M36/M57, fixed HH/Maggi):** My Box list markup, Reg M-D stamp & My Box contrast, tablet footer overflow (700–775 px), narrow-phone receipt fit (<360 px), and long phone news headlines.
- **Dec 2 night runbook disagreements & Showdown script bugs (Kip 104/105/108/110/112, fixed HH/Kip):** all three night docs now agree on one tested order; Showdown data regeneration is repeatable with zero noise diffs.
- **Old RK9 folder still on Preview branch (Kip 121, removed HH):** cleaned out so post-launch convergence passes every check.

## DESIGN DECISIONS HH MADE (pictures sent to Sim)
- **10:12 PM (Sat):** Slight contrast tweaks for Reg M-D stamp pink (day & night) and My Box band blue (under your site-wide colour OK).
- **12:17 AM (Sun):** Home receipt legend chips now wrap in balanced rows instead of leaving one chip alone on a line.
- **1:01 AM (Sun):** Footer link gap tightened to 16 px on tablets (700–799 px) and receipt score/padding trimmed under 360 px to stop Maggi M57's two narrow-width overflows.
- **1:34 AM (Sun):** Long phone Home news headlines set to 20 px (was 24 px) and phone Home length cap nudged 7.95 → 8.05 screens so real 86-character headlines fit cleanly (measured 8.00).

## WAITING FOR SIM
- **Launch-day go/no-go (Tue Dec 1, 10:00 AM ET):** final visual audit on your phone (plain-language changelog ready in `docs/rebuild/audit-changelog-nov29.md`) and your OK to go live.
- **After launch (no action needed before Tue):** when to merge the post-launch items held back on purpose (phone-weight split, `main`/`design6` code convergence, and the ~Dec 14 Reg M-D Strength Score check — plan ready in Kip 114).

## NEXT
- Once `alt/main-launch3`'s GitHub run finishes green (~2:30 AM ET), `main` updates automatically to the launch candidate (not yet checked here).
- Tomorrow: merge `alt/hh-launch6` into `main` (putting the Reg M-D day-1 fixes and preflight on `main` well before Tue Dec 1), then run the full browser launch preflight before 10:00 AM ET Tuesday.
