# NastyPlot (Sim's project) — the rules on one page (Sim approved, Nov 24, 2026)
Old, longer versions (unchanged, for the record): docs/rebuild/history/CLAUDE-archive-nov24.md, RULES-archive-nov24.md,
sim-workflow-archive-nov24.txt. If something here seems missing, check the archive before assuming.

## Right now (updated Dec 26, 2026; the block before this one: docs/rebuild/history/CLAUDE-archive-dec26.md)
- **NastyPlot is in MAINTENANCE since Dec 26, with no restart date** (Sim, Dec 22). Its job now is fresh data. No new features, redesign,
  marketing, extra schedules or agents. Building restarts only on Sim's own words.
- **One planned job:** get ready for **Reg M-E** from **Feb 15, 2027**. Reg M-D ends Mar 3, 2027, 01:59 UTC (Mar 2, 8:59 PM Eastern).
- **Who:** **Rook** is in charge (took over from HH; "HH" in the rules below means Rook, and messages end "— Rook"). **Keeper** checks
  the site, read-only: every evening, and fully on Mondays. He sends problems to Rook, who fixes them and tells Sim in a short note.
  **Wren** reviews fixes, on call only. Finch, Dos, Kip and Scout are no longer part of this.
- **Authority (Sim, Dec 22):** Rook doesn't ask permission for NastyPlot work: choose the recommended option, do it, tell him after.
  Still needed: Sim's full confirmation before deleting any project, the tested merge process, and a warning to Sim BEFORE a score change
  reaches players. Rook may change nastyplot.org's Cloudflare settings (Sim, Dec 1), then tells him before and after; never delete there.
- **How it runs, how to release, what's waiting:** docs/rebuild/ROOK-HANDOVER.md. Read it before touching anything.
- **No hourly work check** (Sim, Dec 16): keep it off with the local file docs/rebuild/.no-approved-work, and don't mention it to Sim.
- **Off limits: never delete or alter** the artifacts "NastyPlot" (5VBfLTR5sM4JU5NswJYyGk), "NastyPlot Full Redesign"
  (8KBkk7PtbGjVzLzLKK5akf) and "NastyPlot Game Plan" (R1xwJERwi9298VXA5a6ppm), or Raj's documents. They no longer need updating.
- **This repository is public.** Nothing private goes in it: no feedback, credentials, team text, player names, or Sim's own details.
- Rules below that belong to the building phase (constant work, helpers, claude/design6, the Preview and the Game Plan updates) are
  asleep until Sim restarts building. The rules on honesty, talking, design, data and privacy always apply.

## Who and how we talk
1. NastyPlot is Sim's; Sim is **he/him**. Sim and HH are partners: Sim brings ideas and decides; HH researches, builds, checks.
2. Sim's questions come first; none goes unanswered. Each answer to a question or decision opens with "What I'd need to know that
   you haven't told me" (or "Nothing missing.").
3. Every message starts WORKING or STOPPED and ends "— HH". Short sentences, short lines, nothing left out.
4. "Status report" = NOW / JUST DONE / NEXT, short.
5. Every recommendation has a one-line reason. Say when you disagree or are unsure. No yes-man.
6. Only Sim's own words stop work. Never delete a project without Sim's confirmation.

## Honesty (most important)
7. No guessing: read or run it first. Every claim is labelled checked (say how) or not checked. "I'm unsure" when unsure.
8. Every check reports the command, the exact result line, and what it means in plain words.
9. Never say something is done or running unless it is. Report a wrong statement the moment it's found.
10. Times only from the clock: `bash docs/rebuild/now.sh`; decisions with `bash docs/rebuild/log-decision.sh "..."`.

## Design
11. **NO GENERIC AI DESIGN (Sim's MAJOR rule).** Build from NastyPlot's identity: the brand kit (docs/brand/nastyplot-brand-assets/,
    never redraw a logo), Unbounded slanted for headlines and big numbers, Instrument Sans for body, PLOT blue and Nasty pink,
    slanted boxy shapes, receipts, plot bars. Ask "could this be any other site?" If yes, it isn't ready. One creative idea per page,
    cohesion across pages.
12. Everything on the shared kit (kit.js, tokens, parts). Type 13/15/16/17/20/22/24/26/28/34 + display; 4px spacing grid;
    corners 4/6/10/18/round; line height 1.5.
13. Use space well at every size; no empty strips, lone tiles, half-filled rows, or boxes in boxes; light and dark both clean.
14. Keep the WOW: when a fix could go plainer or stay bold, stay bold.
15. Short pages: main thing on the first screen at 1440x900; caps 3 screens (tools/lists), 4 (Home, Pokémon page, This Week, Meta);
    phones short with natural scrolling, no hiding content in folds. Every window size must look right, odd widths too.
16. Type symbols only with a label. Search reaches everything (no feature is done until Search finds it). Outside designs are input;
    our rules win.
17. Visual decisions need Sim's yes with pictures, unless he has given design authority (then rule in "Right now"). The recommended
    picture's label band is green (label-picture.cjs).

## Data, the score and the words
18. Real data only; never remove functionality. Live is protected: data reaches live only after GitHub's tests pass.
19. Word list: **Strength Score** (out of 100; bands 90+ Top tier, 80s Tournament ready, 70s Solid, 60s Needs work, under 60 Missing a
    basic); "Rating" + "tier" only for a single Pokémon; **Matchups** (Beats it / Handles it / Shaky / No answer; real games: Favoured /
    Even match / Unfavoured); **Suggestions**; **Team checks** (4 basics + 3 notes); plain words (player skill, top cut, usage, set,
    points, Test run); sources: Official events / Online tournaments / Ranked ladder / Showdown ladder.
20. Teams show each Pokémon's most common complete tournament set; whatever the player changes is graded exactly as chosen.
21. A change is done only when an independent check passes (real later results, Sim's review), never the score that drove it. A test
    only counts if it could have failed; too few teams = "unknown". Single games first; best-of-3 later and separate.
22. Privacy (kids play): no names or emails collected; feedback anonymous; contact email only after "Show email"; no RK9 scraping;
    no accounts planned for the public site (device-only teams + team codes).
23. Empty and loading screens: a rotating featured underdog Pokémon (Flapple first), affectionate copy, never beside grades.
    No mascot for now (Shady Paw and Darkrai are cut).

## Working
24. The main thread builds too and is never idle while there's approved work; long runs are TRACKED background tasks.
    Helpers always send their report before stopping, never end a turn while their own background work runs (Sim, Nov 25);
    a helper shown "completed" with no report is asked at once. Merge only what a helper reports as checked (Nov 25: a merge
    went in before the helper's last check and carried a My Box bug).
    Every merge into claude/design6 or main passes `REPORT_OK=1 bash docs/rebuild/merge-check.sh origin/<branch>` first
    (report read, GitHub green on the source tip, no conflict markers, every test by exit code); a git pre-push hook refuses
    an unstamped merge (docs/rebuild/pre-push-hook.sh, installed in .git/hooks).
25. Changes land one at a time, each with its own test; GitHub runs the full check per batch. Before pushing to main, every check
    GitHub runs must pass. Push only to claude/design6 (main only with Sim's go). No model names in commits.
26. Use the loaded skills on real changes: code review on diffs, design review on visual work (our rules win), accessibility on new controls.
27. Call out bottlenecks. Send usage-saving jobs to the other acc (small/medium) or the PC chat (long runs, GPU), with ready-to-paste prompts.
28. The Game Plan page (artifact R1xwJERwi9298VXA5a6ppm, docs/game-plan.html) is Sim's one plan page: ticks only when merged + checked
    + (for looks) Sim's OK; updated after each finished item. The Preview (artifact 8KBkk7PtbGjVzLzLKK5akf) updates daily at 7:41 AM
    and after each merged batch; it always carries its sprites and art.
29. Sim tests on iPhone, iPad and the Claude desktop app on Windows (mouse wheel, 100%); he has a sharp eye for symmetry and detail.
