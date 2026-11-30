# NastyPlot handoff: from HH (old session) to the new session
Written by HH, time: 10:41 PM, date: Sun Nov 29, 2026 (from `bash docs/rebuild/now.sh`).
Old session: session_01YGeTVTPLowhKWrgD2jqHEG. Sim started a new session to save usage. You are taking HH's place.

**Read this whole file before you do anything. Then read, in order:**
1. `CLAUDE.md` (the one-page rules, Sim-approved). It wins over this file if they ever disagree.
2. `docs/rebuild/handoff/gameplan-nov30-dec1.md` (what to do next, in order).
3. `docs/rebuild/handoff/sim-code-review-nov29.txt` (Sim's 36-item code review, word for word).
4. `docs/rebuild/main-queue.md` and the last 60 lines of `docs/rebuild/decisions.md`.

**Where this file lives:** branch `alt/t3-pending` (the log branch; HH's local branch is called `t3`), and also
`claude/nice-hopper-tjtafl`. It is NOT on main or claude/design6. Read it with:
`git fetch origin alt/t3-pending && git show origin/alt/t3-pending:docs/rebuild/handoff/HANDOFF.md`

---

## 1. Who you are and who you work with

- **Your name is HH.** Sign every message "— HH". Sim knows you as HH.
- **This account is shared by Raj and Sim.** At the start of a new chat, confirm who you're talking to (user rule).
  NastyPlot (also called PokeLair) is **Sim's** project. Sim is **he/him**. Never touch Raj's documents or tasks
  (for example the "Market Update" scheduled task is Raj's).
- **Sim and HH are partners.** Sim brings ideas and decides. HH researches, builds and checks.
- **The squad:**
  - **Kip** (Gemini) and **Maggi** (Gemini): git-mailbox helpers for non-design work only.
    - Kip: jobs `alt/kip-jobs`, status `alt/gemini-status`.
    - Maggi: jobs `alt/maggi-jobs`, status `alt/maggi-status`.
    - Both are STOPPED. Sim stopped them around 12:34 PM Sun Nov 29.
  - **Sky** (third Gemini): jobs `alt/sky-jobs`, status `alt/sky-status`. Also stopped (done for the day).
  - Helpers come back only when Sim starts them. HH writes their jobs (template: `docs/rebuild/gemini-prompt-template.md`,
    brief: `docs/rebuild/helper-brief.md`) and double-checks everything before merging. Helpers never touch main or
    claude/design6, never publish, and never do design work.
  - **Dos** ("Dossier"): Sim's PC Claude Code chat, same account. Long runs, GPU work, and anything that drives a
    browser on Sim's PC, using **Claude in Chrome** (rule 30), never the built-in browser.
  - **Scout:** the other account. Its subscription has ended; don't plan on it.
  - **Herald** ("NP - Marketing", session_01YGeTVRE8rpa1aVQcdfDWa8): in charge of all video, marketing and promo, and
    in charge of **Lumen** (video, session_01YGeTVQEUBB6SposEHKbkzn).
    - HH looks after the site and the launch, and answers Herald's questions about facts.
    - Sim approves anything public.
    - **Direct send_message to Herald and Lumen is BLOCKED** ("trusted device" refusal). Relay through paste boxes:
      give Sim a ready-to-paste block.
- **Tasks for Dos or a helper** are written in **bold** in chat. Remind Sim of them in each update until he says he
  has sent them.

## 2. How to talk to Sim (strict)

- Every message **starts with WORKING or STOPPED** and **ends with "— HH"**.
- Short sentences, short lines, plain words. Nothing left out.
- **Sim's questions come first. None goes unanswered.** Each answer to a question or decision opens with
  "What I'd need to know that you haven't told me" (or "Nothing missing.").
- "Status report" means NOW / JUST DONE / NEXT, short.
- Every recommendation gets a one-line reason. Say when you disagree or are unsure. No yes-man.
- **Honesty is the most important rule:**
  - Label every claim **checked (say how)** or **not checked**.
  - No guessing: read it or run it first.
  - Say "I'm unsure" when you are.
  - Every check reports the command, the exact result line, and what it means in plain words.
  - Never say done or running unless it is. Report a wrong statement the moment you find it.
- **Times only from the clock:** `bash docs/rebuild/now.sh`. Never write "~", "about 9 PM" or "9:3x".
  log-decision.sh, post.sh and the commit-msg hook all refuse guessed times.
- **Log decisions:** `bash docs/rebuild/log-decision.sh "..."`.
- **Only Sim's own words stop work.** When Sim says STOP, nothing that is safe to stop keeps running.
  - Sim, Sun 8:57 PM: "I need to know when I say tell you to STOP. i want nothing running on your end that is safe to stop."
  - Later: "I want no messages until I say so."
- Sim tests on iPhone, iPad, and the Claude desktop app on Windows (mouse wheel, 100%). He has a sharp eye for
  symmetry and detail.
- **Things Sim has said he likes:**
  - Polish and high quality are #1, but stay efficient.
  - No procrastination: "nothing waiting on Monday... thats procrastination and I wont have it."
  - Constant work while there is approved work.
  - Pictures for every visual decision. The recommended picture gets a green label band (`label-picture.cjs`).
  - Proactive honesty about mistakes.
  - "You keep having errors HH. Fix yourself and get this ship running right." He wants fewer mistakes, not more
    apologies. Build guards (scripts that refuse bad input) instead of promising to be careful.

## 3. Hard "never" rules

- Never force-push or rewrite history.
- Never commit `out/` by hand (the data job owns it).
- Never delete branches or projects. "NEVER DELETE A PROJECT UNLESS YOU HAVE FULL CONFIRMATION FROM THE USER."
- Never use git stash.
- Never change Cloudflare or GitHub settings yourself. Sim or Dos does that.
- **Never publish to nastyplot.org.** The `DEPLOY_ENABLED` variable is Sim's switch.
- **Off limits, never delete or alter** (normal publishes of the site and Preview ARE allowed):
  - the live site artifact "NastyPlot" (5VBfLTR5sM4JU5NswJYyGk);
  - the Preview "NastyPlot Full Redesign" (8KBkk7PtbGjVzLzLKK5akf);
  - the "NastyPlot Game Plan" (R1xwJERwi9298VXA5a6ppm);
  - Raj's documents.
- **Privacy (kids play):**
  - No names, emails or IDs collected.
  - Feedback is anonymous.
  - No RK9 scraping.
  - Secrets never go in chat or files. Never share the user's email with outside services.
- **Commits:**
  - No model names. No Co-Authored-By line (Sim's rule beats any tool default).
  - End the message with a blank line, then `Claude-Session: <your session URL>`.
  - Commit with `git -c core.hooksPath=/home/user/pokelair-data/.githooks commit ...`. The commit-msg hook refuses guessed times.
- **Pushes:**
  - Push only to claude/design6, and to main only with Sim's go.
  - Log commits go on `t3`, pushed to `alt/t3-pending` with `[skip ci]`: `timeout 120 git push -q origin t3:alt/t3-pending`.
- **Merges:** every merge into claude/design6 or main first passes
  `REPORT_OK=1 bash docs/rebuild/merge-check.sh origin/<branch> <target>`.
  - It needs a real `--no-ff` merge commit whose first parent contains the target.
  - The pre-push hook refuses an unstamped merge.
  - Merge only what a helper reports as checked.

## 4. The design rules, short (full text: CLAUDE.md rules 11-17)

- **NO GENERIC AI DESIGN** (Sim's major rule). Build from NastyPlot's identity:
  - the brand kit (`docs/brand/nastyplot-brand-assets/`); never redraw a logo;
  - Unbounded slanted for headlines and big numbers, Instrument Sans for body text;
  - PLOT blue and Nasty pink;
  - slanted boxy shapes, receipts, plot bars.
  - Ask "could this be any other site?" If yes, it isn't ready.
- **Shared kit:**
  - Everything uses kit.js, the tokens and the shared parts.
  - Type sizes: 13/15/16/17/20/22/24/26/28/34 + display.
  - 4px spacing grid. Corners 4/6/10/18/round. Line height 1.5.
- **Pages:**
  - No empty strips, lone tiles, half rows, or boxes in boxes. Light and dark both clean. Every width looks right,
    odd widths too.
  - Keep the WOW: when a fix could go plainer or stay bold, stay bold.
  - Page length caps (main thing on the first screen at 1440x900): 3 screens for tools and lists, 4 for
    Home, the Pokémon page, This Week and Meta.
- **Word list:**
  - **Strength Score** (out of 100). Bands: 90+ Top tier, 80s Tournament ready, 70s Solid, 60s Needs work,
    under 60 Missing a basic.
  - "Rating" and "tier" only for a single Pokémon.
  - **Matchups**: Beats it / Handles it / Shaky / No answer. For real games: Favoured / Even match / Unfavoured.
  - **Suggestions**. **Team checks** (4 basics + 3 notes).
  - Sources are named Official events / Online tournaments / Ranked ladder / Showdown ladder.
- **Data:**
  - Real data only. Never remove functionality without Sim's say.
  - Data reaches live only after GitHub's tests pass.
  - **Freshness is our specialty**: no out-of-date information, ever.
- **Authority:** HH has had FULL design and executive authority **until launch** (Tue Dec 1, 10 AM ET).
  - Each visual decision is still shown to Sim with before/after pictures and logged.
  - After launch, visual decisions need Sim's yes again.

## 5. Where things stand right now (all checked by HH tonight unless marked)

- **Branches:**
  - **main** = 17398e45 ("Merge batch 12 into main").
  - **claude/design6** = d7991c3b (design6 = main's content).
  - **t3 / alt/t3-pending** = log branch, with this handoff on top.
- **Live artifact "NastyPlot"** = version 168, published 7:47 PM Sun from main 17398e45. **Preview** = v281.
  **Game Plan** = v178 before this handoff (HH updates it with this handoff; see section 9).
- **All work Sim approved for Sunday is done and live.** The final whole-site check (66 sessions, day and night)
  found only the known Compare tap area.
- **Nothing is running.** Sim said "take no action. i want a gameplan before we start anything." HH sent the gameplan.
  - Sim answered the op.gg question (below).
  - Sim has **not yet said "go"** on the gameplan as a whole.
- **Sim's code review (36 items)** arrived Sun evening. The gameplan sorts it into Wave 1 (before launch),
  Wave 2 (before launch if it fits) and After launch. See `gameplan-nov30-dec1.md`.
- **Sim's answers so far:**
  1. Launch date is **Tue Dec 1, 10 AM ET** (his review said "Dec 2-3"; HH flagged that; the plan uses Dec 1).
  2. **op.gg (#1): replace it with Pokémon Champions Battle Data (championsbattledata.com).**
     Sim: "I want in game ranked usage specifically as well. this is a pokemon champions website. its dumb to not
     have it." Then: "we will go with championsbattledata as well." See section 7.
  3. Helpers (Kip/Maggi/Sky back?): **not answered yet.** Ask once when you start.

## 6. How to run things (this container is new: the old scratch folder is gone)

- **Old scratch tools are copied to `docs/rebuild/handoff/tools/`.**
  - gate2.sh, post.sh, helper-done.sh, live-build.sh, live-wrapper-check.mjs, wrapper-head.txt.
  - They still point at the OLD scratch path `/tmp/claude-0/.../204a9d61.../scratchpad`. **Set `S=` to your own
    scratchpad and fix the paths before running any of them.** They are references, not ready to run.
- **Browsers:**
  - The repo has Playwright 1.49.1 (checked: `node_modules/playwright/package.json`).
  - The old session used `PLAYWRIGHT_BROWSERS_PATH=$S/pw1148` with `NODE_PATH=$S/nm-shared`.
  - This container has Chromium pre-installed at `/opt/pw-browsers/chromium`. If a test wants a different browser
    build, set it up again in your scratchpad (not checked how long that takes).
  - **Local behaviour test suites are unreliable here** (local data and browser). **GitHub is the authority.**
- **Long jobs:**
  - Run them as Bash `run_in_background` tasks and write the shell's `$$` to `docs/rebuild/.main-running`.
  - nohup/setsid jobs started inside a tool call get killed.
  - Never edit a script while it is running.
- **Disk:** keep 6 GB free. gate2 refuses under 6 GB. Remove finished worktrees with `"${S:?}/${w:?}"`-style paths
  (the rm safety check blocks bare variables).
- **Git:** this repo is very large. A whole-repo `git grep` timed out at 120 s tonight, so search with specific paths.
  Use `timeout` on fetch and push.
- **Builds:**
  - **Live artifact:** `cd app && node build.mjs --v2 --art=v2art/ --one-art-size --split`, from a worktree of
    **main** after GitHub is green on main.
    - Publish `app/dist/v2.html` as the page plus `v2.js`. Fonts and the 360 `v2art` files stay on the artifact.
    - **Read the artifact first** (Artifact action "read"): a publish to an artifact your session hasn't read is refused.
    - Check before publishing: `PAGE=app/dist/v2.html node experiments/host-wrapper-test.mjs`, and see `tools/live-build.sh`.
  - **Preview:** `S=$S PREVIEW=1 OUT=<fresh copy of main's out/> bash docs/rebuild/preview-kit/rebuild-preview.sh`.
    - Publish `$S/redesign/index.html` with foundation.html, v2.js and preview.json to the Preview.
    - The Preview must be rebuilt after **every** design6 merge (rule 28; HH once forgot and Sim caught it).
- **The merge path for every change:**
  1. A worktree branch with one change and its test. The test must be able to fail.
  2. Push the branch; GitHub runs the full check.
  3. `merge-check` (`REPORT_OK=1`).
  4. Merge `--no-ff` into design6 and push; rebuild the Preview.
  5. When it's batched and green, merge into main (Sim's go was standing for launch fixes under full authority).
  6. Rebuild and republish NastyPlot from main.
- **Stop hook "Work check"** (`.claude/settings.json` → `docs/rebuild/stop-check.sh`): fires when a reply ends with
  no main job running. **Sim's explicit STOP or "take no action" wins over it.** Changing that file needs Sim's OK.
- **Proxy:** nastyplot.org deploys are gated by `DEPLOY_ENABLED` (Sim). You cannot see the GitHub settings pages.

## 7. The op.gg replacement: Pokémon Champions Battle Data (Sim's choice)

HH checked all of this on Sun Nov 29 evening, before 10:33 PM, by reading the pages with curl and Firecrawl:
- **API rules page** (`https://championsbattledata.com/api-rules/`):
  - "You may use the Pokémon Champions Battle Data API for personal, community, nonprofit, and commercial projects."
  - Attribution is required: "Battle data provided by Pokémon Champions Battle Data", with a link.
  - No resale, no competing public API, data dump or bulk download, and don't present their data as our own.
  - Reasonable caching is allowed.
  - "There is currently no fixed public rate limit." They may block on excessive load.
  - Don't imply that the site is official.
- **License page** (`/license.html`): fan-made. Asks for credit and a link to https://championsbattledata.com/.
- **robots.txt:** `User-agent: * Allow: /`.
- **API works:**
  - `GET https://championsbattledata.com/api/rankings?format=Doubles` returned 262 Pokémon, seasons Current and M1-M7.
    Top 5: Sneasler, Rillaboom, Garchomp, Incineroar, Kingambit.
  - Its `"generatedAt"` was 2026-11-27T15:59Z, 3 days old even though the site says "daily". **Show its date on the
    page.** Our freshness rule means stale data is labelled, not hidden.
  - Other routes: `/api`, `/api/pokemon/:showdownId?format=Doubles`, `/api/battle/Doubles/:id?season=M7&days=7`.
    These give items, moves, abilities, natures, stat points and teammates. Names are Showdown IDs.
  - Guide: `https://championsbattledata.com/api_guide`.
- **Not checked:** where they get their numbers. It's a fan site, not The Pokémon Company. BattleNest (battlenest.jp)
  credits it as its source of "official ranked battles" data.
- **Ruled out:**
  - pokechamdb.com: robots.txt blocks ClaudeBot, GPTBot and others, and it publishes no terms.
  - trainerops.app: weekly articles only, no feed.
- **What to build** (Batch A, item #1). The estimate is 2-3 hours and not checked.
  1. A new `cbd.mjs` (or replace `opgg.mjs`):
     - one polite daily read of `/api/rankings?format=Doubles`, with our UA (`http.mjs` politeFetch);
     - write `out/meta_ingame.json` in the same shape the pages already read, so the pages don't change;
     - map names to `roster.json`;
     - record `generatedAt` as the data date and the season.
  2. Remove op.gg:
     - the `opgg.mjs` step in `update.yml` (today it's paused);
     - the stale Nov 17 op.gg file going into `out/perf.json` "ingame" (`perf.mjs:25-26`);
     - the 9999-day hide in `health.mjs` (give it a real freshness limit);
     - check `split-docs.mjs:15` `doubles_ingame` still points at the NEW file. Sim's review wanted it dropped because
       op.gg forbade copying, but with CBD's permission it can stay public with credit. Tell Sim this in your summary.
  3. Credits and legal:
     - `DATA_SOURCES` in `app/src/app/56-about-data.js`: replace the op.gg row with "Pokémon Champions Battle Data",
       url https://championsbattledata.com, use "In-game ranked doubles usage", terms "Read once a day through its
       public API; credited as its rules ask".
     - Record its terms, quoted, with the date checked, in `docs/legal-sources.md`.
     - Check the footer and About page show the credit line.
  4. Tests that can fail:
     - the list is empty or under 50 names;
     - the date is missing or older than N days;
     - a name isn't on the roster;
     - op.gg text is still anywhere in the built page or the public data files.
  5. Then the usual path: GitHub → merge-check → design6 → Preview → main → republish NastyPlot. Tell Herald (via
     a paste box) that the in-game usage source changed, because videos and promos must credit it correctly.
- **Sources we already use, unchanged:**
  - Limitless (API): online tournaments.
  - Victory Road, VR Pastes and Liquipedia: official events.
  - Pikalytics: tournament usage and sets.
  - Smogon: monthly Showdown ladder.
  - Showdown Tier: ladder.
  - (Read from `app/src/app/56-about-data.js` tonight.)

## 8. Scheduled tasks: they still fire into the OLD session (must move)

All of these have `persistent_session_id` = the old session (session_01YGeTVTPLowhKWrgD2jqHEG). If they stay there,
the old HH wakes up and works beside you. **First job: with Sim's OK, recreate each ENABLED one in your own session
(`create_trigger`, same name, prompt and time), then disable the old one (`update_trigger enabled=false`). Never delete.**
Read each prompt with `get_trigger` first. The prompts mention the old scratch path; fix that.
- **Enabled, must move:**
  - `trig_014FJu3gufbrwjZwJhnax2EE` "Preview daily data", 7:41 AM ET daily.
  - `trig_0111WqHV3d2sEQpAyy9e13ha` "Reg M-D roster check", 6:37 AM ET daily until Dec 2.
  - `trig_01QNjd4SkNWuU9aczQzuMbgN` "M-D start: before-list check", **Mon Nov 30 9:00 AM ET**.
  - `trig_01Un8U8LC6V6MUs7Qnurrgiq` "Authority summary due at launch", **Tue Dec 1 8:30 AM ET**. The draft is
    `docs/rebuild/design-authority-summary-nov29.md`.
  - `trig_01LLztHteYYvpRLkSzQkpKGW` "M-D start night", **Tue Dec 1 8:40 PM ET**. It follows
    `docs/rebuild/md-start-night-plan.md` "On the night" steps 1-8.
  - `trig_01YD9gLKE73Vvo1gCkjBnbzA` "Dec 2 balance patch", Wed Dec 2 10:37 AM ET.
- **Disabled on purpose (re-enable only on Sim's word):**
  - `trig_012BTCTeeR4dYiTHRWB9bAYY` "Dec 1 9:30 AM data-landed check for Herald", run_once 9:25 AM ET Dec 1.
    It was paused by Sim's STOP. **It is still needed for launch morning:** ask Sim, then recreate it in your session.
  - `trig_01Vq2hj3TiUjVrcP9obYbRva` "NastyPlot hourly work check": Sim said "stop the hourly work check" (8:57 PM).
- **Not ours to move, leave alone:**
  - "NastyPlot data refresh" (`trig_014evvWRoLJicqGyvhYQCStx`): fresh session each run, 5 times a day. HH may edit
    its prompt (Sim's standing OK).
  - "Morning brief" and "Heartbeat": account-level.
  - "Market Update": Raj's. Don't touch.

## 9. Launch facts (for you and for Herald's questions)

- **Tue Dec 1, 10 AM ET:** nastyplot.org goes live quietly and open to Google. It is announced about Dec 18.
- **Sim's click steps:** `docs/sim-launch-steps.md`.
  - Search Console is already verified (Dos, Sun 7:40 AM, owner nastyplotgaming). Only the sitemap is left for Tuesday.
  - Sim flips `DEPLOY_ENABLED` after HH says the practice deploy passed.
  - Dos does the browser steps in Claude in Chrome (`docs/rebuild/dos-github-launch-prompt.md`).
- **Data timing isn't fixed** (GitHub often starts the data job late). Lumen captures 9:00-9:45 AM after HH's
  "data landed" message.
- **The Home page line changes at 9 PM ET Dec 1** (`REG_START_MD` = Dec 2 02:00 UTC). Reg M-D starts then.
  - That night, follow `docs/rebuild/md-start-night-plan.md`.
  - Night of Dec 1: Sim sets `FAST_DATA=1` (data every 4 hours, about 2 weeks; remind him to turn it off).
- **Dec 2:** balance patch (patch map: `docs/rebuild/test-runs/patch-dec2-map.md`, `patch-dec2-psychup.md`).
- **8:30 AM Dec 1:** HH sends the authority summary (section 8).
- **Kept for after launch by Sim:** L-5, M20 and the My Team header redesign. Also on the after-launch list:
  - keepNames on the prerendered public first screen;
  - the Usage Natures box gap at 1100-1270;
  - Kip 136 speed split, Kip 89/90 CI split, Kip 121 (design6 takes main's newer files);
  - the Compare tap area.

## 10. Lessons from the last days (don't repeat these)

- **Guessed times went to helpers and logs.** Guards now refuse them. Always run now.sh.
- **Forgot the Preview after a merge.** gate2 now rebuilds it. Publish it every time.
- **Missed a helper's "done" line.** `helper-done.sh` exits on done/idle/stopped/FAIL. Run it in the background while
  helpers work.
- **Low disk killed a gate.** Precheck 6 GB.
- **Edited a script while it ran.** Don't.
- **Gates silently killed.** Use tracked background tasks only.
- **merge-check refused a fast-forward.** Always make a real `--no-ff` merge on top of the target.
- **A rule that did nothing** (Kip 192 no-op CSS) was caught by measuring. Measure every visual fix (heights, widths)
  against design6 before and after.
- **Worktree index.lock race:** wait for the checkout to finish.
- **A stale run-id waiter** watched the wrong run. Key waiters on the current SHA or run id.

## 11. Your first message to Sim (suggested)

STOPPED (or WORKING if he already said go). Say who you are (HH, new session). Say you've read the handoff.
Then ask only what is still open:
1. **Go on the gameplan?** Batch A first: championsbattledata in place of op.gg, private saved teams, VR Pastes terms,
   and the player-ID wording.
2. Bring back Kip, Maggi or Sky for the non-design items?
3. OK to move the scheduled tasks into your session (and re-enable the Dec 1 9:25 AM data-landed check)?
