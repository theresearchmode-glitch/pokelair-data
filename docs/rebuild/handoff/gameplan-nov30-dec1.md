# Gameplan: Sim's 36-item code review, Mon Nov 30 to launch (Tue Dec 1, 10 AM ET)
Written by HH, time: 10:41 PM, date: Sun Nov 29, 2026. Sent to Sim in chat Sun evening. Updated with Sim's answer:
**#1 op.gg is replaced by Pokémon Champions Battle Data** (Sim: "we will go with championsbattledata as well").
Review text, word for word: `docs/rebuild/handoff/sim-code-review-nov29.txt` (numbers below match it).

**Status: Sim has NOT said "go" yet.** He said "take no action. i want a gameplan before we start anything."
Start only on his go.

**How every item is done:**
1. Confirm the finding in the code first. If it's wrong, say so with proof.
2. Fix it with a test that could fail.
3. GitHub, merge-check, design6 + Preview, main, republish NastyPlot.

Batch the changes so GitHub runs once per batch.

## Wave 1: before launch (these block it)

**Batch A: legal and privacy (first, Monday morning)**
- **#1 op.gg → championsbattledata.com.** The full build steps are in HANDOFF.md section 7. Credit as their rules ask.
  Record the terms in docs/legal-sources.md. Tell Herald the source changed.
- **#2 Saved teams readable by other viewers** (artifact db rules).
  - Fix: data/users/{self} read=interact, and data/users owner-only, the same as the usage and feedback rules.
  - Kids use the site, so this is the most urgent one.
  - Changing the artifact's capabilities is a publish of NastyPlot, which is allowed. Show Sim before and after.
- **#11 VR Pastes:** record its terms, or switch to its public paste pages only.
- **#27 Player IDs:** correct the overstated "can't be traced" claim now. The deeper fix comes after launch.

**Batch B: things visitors hit**
- **#4 CSP blocks share images** on nastyplot.org (`img-src 'self' data:`; the previews are blob:). Add `blob:`, plus a
  test that opens the share sheet.
- **#3 + #14 Damage Calc `bulkToSurvive`** (app/src/app/39-damage-calc-speed.js:337-344): use 66 minus the
  non-defensive points, and search across both defensive stats.
- **#13 Skill Link** on Triple Axel and the like.
- **#16 A failed save must say so.**
- **#35 og:image** points at a file that doesn't exist.

**Batch C: data pipeline and CI**
- **#9** A failed pairings fetch loses an event's games.
- **#10** Requests without our User-Agent or pacing (use politeFetch everywhere).
- **#7** Build inputs not in the CI trigger paths (seo-titles-draft.md, brand PNGs). Fail the build if the SEO map
  is missing or too small.
- **#36** persist-credentials: false in the workflows.
- **#21** Move the git auto-allows out of the shared .claude/settings.json (ask Sim: it's a settings change).
- **#6** .gitattributes `* text=auto eol=lf`.

## Wave 2: before launch if they fit (all small)
- #12 Fixed blocked-storage test in CI.
- #15 Cache keys after a source switch.
- #17 Dead old code throwing on #box= links.
- #19 IPv6 /64 rate limit.
- #20 Scrub contact details when the owner page renders.
- #22 esc() single quotes.
- #23 Skip-alarm wording.
- #25 Victory Road paging.
- #26 Alarm if the Reg M-D roster step is missed.
- #28 Season start month.
- #29 README times.
- #30 cross-env.
- #31 Build fails when Playwright is missing.
- #32 npm test targets v2.

## After launch (need real results, or are big refactors)
- **#5 + #24 The model's ship test isn't fully held out** (model.mjs:202-203), plus its placeholders. Rule 21: a change
  counts only when real later results check it. Too risky two days before launch.
- **#8** Item pictures as sprite sheets (about 1.1 MB smaller).
- **#18** Dead CSS and duplicate logos.
- **#33** Fixed sleeps in the tests.
- **#34** The known-failure list.
- **Also kept for after launch by Sim:** L-5, M20 and the My Team header redesign.

## Timeline (HH's estimate, not checked)
- **Mon Nov 30:**
  - Wave 1, batches A, B and C, each with its own GitHub run and republish.
  - 9:00 AM: the M-D before-list check (scheduled task).
- **Mon night:** Wave 2.
- **Tue Dec 1:**
  - 8 AM: freeze, nothing new.
  - 8:30 AM: authority summary to Sim.
  - 9:25 AM: data-landed check for Herald and Lumen.
  - 10 AM: launch.
  - 9 PM: Reg M-D night (md-start-night-plan.md).
- **Wed Dec 2:** balance patch.

## Open questions for Sim (ask once, at the start)
1. Go on this plan?
2. Kip, Maggi or Sky back for the non-design items (Batch C and Wave 2 suit them)?
3. OK to move the scheduled tasks to the new session and re-enable the Dec 1 9:25 AM data-landed check?
