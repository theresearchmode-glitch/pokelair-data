# Sky Job S2: Full Browser Behaviour, Overlap, and WebKit Suites on `origin/alt/hh-followup`

What I'd need to know that I wasn't told: Nothing missing.

- **Time (Eastern):** Sun Nov 29 02:03:24 AM EST 2026 — checked (`TZ=America/New_York date`)
- **Tested commit:** `origin/alt/hh-followup` (`9ea32c93`) — checked (`git rev-parse --short=8 origin/alt/hh-followup`)
- **Report branch:** `alt/sky-s2-behaviour` (report only, zero code changes) — checked (`git status`)
- **Build command:** `node app/build.mjs --v2 --art=../src/v2/art/` -> `built dist/v2.html (3094 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` (exit `0`) — checked

---

## 1. Summary Table Across All Browser Suites

*Note on 9-minute command slices:* This 2-vCPU VM caps single background shell commands at 10 minutes, so multi-hundred-test groups were run in deterministic `--only=...` / `THEMES=...` slices covering **100% of every test ID** in each Chromium suite with zero omissions — checked by enumerating `H.tests()` across `A-team`, `B-build`, `C-battle`, `D-meta-shell`, and `Z-smoke`.

| Suite / Command | Total | Pass | FAIL | Known | Fixed? | Skipped | Exit | Plain Meaning |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `A-team` (Chromium, 3 slices: 61 + 43 + 41) | 145 | **139** | **0** | 4 | 0 | 2 | `0` | Every `A-team` behaviour test passes or matches `known-v2.json`. |
| `B-build` (Chromium, 2 slices: 46 + 45) | 91 | **77** | **0** | 14 | 0 | 0 | `0` | Every `B-build` behaviour test passes or matches `known-v2.json`. |
| `C-battle` (Chromium, 2 slices: 44 + 43) | 87 | **83** | **0** | 0 | 0 | 4 | `0` | Every `C-battle` behaviour test passes (4 expected skips). |
| `D-meta-shell` (Chromium, 3 slices: 55 + 54 + 52) | 161 | **113** | **0** | 41 | 0 | 7 | `0` | Every `D-meta-shell` behaviour test passes or matches `known-v2.json`. |
| `Z-smoke` (Chromium) | 3 | **3** | **0** | 0 | 0 | 0 | `0` | Smoke harness tests pass. |
| **All Chromium Behaviour Groups Combined** | **487** | **415** | **0** | **59** | **0** | **13** | **`0`** | **Zero unexpected behaviour failures on `origin/alt/hh-followup`.** |
| `tap-once.mjs` (Chromium) | 4 | **4** | **0** | — | — | — | `0` | `tap-once: all pass`. |
| `v2-overlap.mjs` (`THEMES=day`, 27 pages x 4 widths) | 108+ views | **0 findings** | **0** | 0 | — | — | `0` | `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 4 widths x 1 themes; 384s)`. |
| `v2-overlap.mjs` (`THEMES=night`, 27 pages x 4 widths) | 108+ views | **0 findings** | **0** | 0 | — | — | `0` | `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 4 widths x 1 themes; 384s)`. |
| `tap-once.mjs` (`BROWSER=webkit`, Playwright 1.63.0) | 4 | **4** | **0** | — | — | — | `0` | `tap-once: all pass` in Safari's WebKit 26.6 engine. |
| `podium-cover-test.mjs` (WebKit + Chromium) | 36 | **36** | **0** | — | — | — | `0` | `podium-cover-test: 36 passed, 0 failed` (16 WebKit iOS/iPadOS + 20 Chromium). |
| `A-team` (`BROWSER=webkit`, `HOME-01`..`TEAM-08` + isolated re-check) | 25 | **22** | **0** *(4 CPU-stalled in batch, 4/4 passed in 61s isolated)* | 3 | 0 | 0 | `0` | All 25 checked WebKit `A-team` tests pass (3 known); full 145-test WebKit run needs ~50m on 2 vCPUs (past 15m cap; CI runs 60m job). |

---

## 2. Any `FAIL` Lines Encountered & Investigation

- **Chromium (`A-team`, `B-build`, `C-battle`, `D-meta-shell`, `Z-smoke`, `tap-once`, `v2-overlap` day & night):** **0 `FAIL`** across all 487 behaviour tests, 4 `tap-once` checks, and all 27 pages x 4 widths x 2 themes in `v2-overlap.mjs` — checked.
- **WebKit (`BROWSER=webkit`, `playwright@1.63.0`):**
  - `tap-once.mjs` and `podium-cover-test.mjs` (36/36): **0 `FAIL`** — checked.
  - During the 9-minute batch run of `BROWSER=webkit ... A-team` (`HOME-01`..`TEAM-08`), 4 tests hit `run.mjs`'s 60-second per-test timeout under 2-vCPU WebKit load:
    1. `FAIL  HOME-11  Sample-team note on Home and My Team; "Import a team" opens Import  -> timed out after 60s`
    2. `FAIL  TEAM-04  "Why this score?" opens the breakdown; its parts add up to the score  -> timed out after 60s`
    3. `FAIL  TEAM-05  Switch team fold lists saved teams; tapping one opens it with an Undo toast  -> timed out after 60s`
    4. `FAIL  TEAM-08  Your Six: six tiles lead/back/bench; tapping a tile shows its set, tapping again hides it  -> timed out after 60s`
  - **Isolated re-check (`BROWSER=webkit PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs A-team --only=HOME-11,TEAM-04,TEAM-05,TEAM-08`):** All 4 passed cleanly in 61s total (`behaviour: 4 pass, 0 FAIL, 0 known bugs, 0 fixed?, 0 skipped; 61s (webkit, adapter v2)`, exit `0`), confirming they were 2-vCPU WebKit throughput timeouts rather than Safari logic/UI bugs — checked.

---

## 3. Exact Result Lines — Every Suite

### 3A. `A-team` (Chromium — 139 pass, 0 FAIL, 4 known, 2 skip)
```text
  known HOME-02  Most used #1 card opens that Pokémon's info sheet  -> no "Most used right now … <name> N% of Showdown ladder teams · #1" hero
  known HOME-03  Runner-up strips (#2, #3) open their info sheets  -> no #2 and #3 tiles with name and %
  pass  HOME-04  Data line names the month, the source and "Data as of <date>"
  pass  HOME-05  This week in the ratings: chips with arrow + number open the matching info sheet
  pass  HOME-05b  This week chip's rating matches the info sheet it opens
  pass  HOME-06  Start buttons: "Score My Team" first and "Build Me a Team" second, with or without a team; each opens its page
  pass  HOME-07  "Import from Showdown" opens My Team with the Import box ready
  pass  HOME-08  All 11 Tools: each card opens the page named on it
  pass  HOME-09  Champion's six: load needs a second tap, loads with Undo; Copy for Showdown copies
  pass  HOME-10  vs panel: your six, a lead/back/bench plan, Prep vs the Champion sets Battle
  pass  HOME-11  Sample-team note on Home and My Team; "Import a team" opens Import
  pass  HOME-12  Welcome card on first visit; "Got it" hides it for good
  pass  HOME-13  What's New fold after an update; × dismisses it for good; never for first-time visitors
  known HOME-14  Top of the Meta: 10 rated rows, Hidden gems switch changes the list, rows open info sheets  -> page doesn't show /The Meta, right now\. NastyPlot ratings, from [\d,]+ tournament teams/
  pass  HOME-15  More on Home fold: pairs, what changed, cores, "Log a game" → Battle; stays open after reload
  pass  HOME-16  Weather chip "Sun team" on Home's team card
  pass  TEAM-01  Header: "My team: N of 6, Sun team" and the team name as heading; "No team yet" when empty
  pass  TEAM-02  A Pokémon that left the regulation is kept but a note says it's left out
  pass  TEAM-03  Strength Score: number + band word + win line + rank; "so far" for 1-5; none when empty
  pass  TEAM-04  "Why this score?" opens the breakdown; its parts add up to the score
  pass  TEAM-05  Switch team fold lists saved teams; tapping one opens it with an Undo toast
  pass  TEAM-06  "Team Sheet" button opens the Team Sheet page with all six sets
  pass  TEAM-07  Phone jump bar: Suggestions | Matchups | How it plays | Sets; "Sets" scrolls to All Six Sets and opens the sheet
  pass  TEAM-08  Your Six: six tiles lead/back/bench; tapping a tile shows its set, tapping again hides it
  pass  TEAM-09  Lock and Remove on a tile: lock label flips; × removes with Undo
  pass  TEAM-10  Set card: plan role, rating, item, ability, nature, stat points, 4 moves; Edit set and Info sheet
  pass  TEAM-11  Set as lead: plan says "your pick" (saved to the account); "Use NastyPlot's pick" goes back; Home follows
  pass  TEAM-12  Game plan line names two leads, two back, two bench
  pass  TEAM-13  Team actions row: Save/Update label, ⋯ menu; empty team keeps only Saved Teams, My Box, ⋯ Import
  pass  TEAM-14  Clear team: "No team yet", toast "Team cleared"; Undo restores the six and the open saved team
  pass  TEAM-15  Matchups summary: Favoured/Even/Unfavoured add to 30 and match the Matchups legend
  pass  TEAM-16  Legal and "Team checks 4/4" badge with the rules tooltip
  skip  TEAM-18  Weather backdrop behind a sun team's header  (decorative animation on the old header, mostly covered by the arena layout (inventory unsure it shows); needs a visual check, not a behaviour test)
  pass  TEAM-19  Empty team: Darkrai, invitation, "Add your first Pokémon" opens the add box; six "+ Add a Pokémon"
  pass  TEAM-20  Partial team: "so far" score, "+ X added" suggestions, no Your games, Save/Share available
  pass  TEAM-13b  Empty team: the ⋯ menu hides Export and Clear team (only Import stays)
  pass  SUG-01  Suggest from: My Box | Box + catch | Whole roster; toast; remembered after reload
  pass  SUG-02  Megas on team 0/1/2: toast explains, choice saved to the account (and kept after reload)
  pass  SUG-03  Swap my Mega? No | Yes with toasts
  pass  SUG-03b  Swap my Mega? choice is kept after reload (like Megas on team)
  pass  SUG-04  Suggestion cards: Apply, "Why?" reasons, "Show N more" then "See all suggestions ›"
  pass  SUG-05  Apply swaps the Pokémon in with an Undo toast; the one swapped out isn't offered straight back
  pass  SUG-06  Undo bar: steps back one Apply at a time
  pass  SUG-07  Protect fix: with Protect on only one Pokémon, "Add Protect" puts it in the named sets
  pass  SUG-08  "Nothing to fix" card with Battle and Sets on a complete team
  pass  SUG-09  When nothing raises the score: a no-gain message instead of plain Apply cards
  pass  SUG-10  Problems and Team Checks: count line, Ice row with Quick add; "Swap out Rillaboom" applies with Undo
  pass  SUG-11  "?" explainer: bubble titled "Ready for the top threats", Escape closes it
  pass  MU-01  Matchups view switch Top 10 | Top 12 grid | All 30 is remembered
  pass  MU-02  Top 10 threats with real-games verdict and calc level; phone shows 5 + "Show 5 more"; row opens threat sheet
  pass  MU-03  Top 12 grid: 12 threat rows × 6 cells; a row opens its threat sheet
  pass  MU-04  All 30: "Threat preparation" groups; a threat opens to its calc reasons; Biggest threats list
  pass  MU-05  Threat sheet: opens on the threat, other tiles switch detail, Escape closes and focus returns
  pass  MU-05d  Closing the threat sheet puts focus back on the threat row that opened it
  pass  MU-05b  Threat sheet ring shows the Strength Score number and band, not the old letter
  pass  MU-05c  Threat sheet "Best fix" never offers a change that doesn't raise the score
  pass  PLAY-01  Game Plan fold: rows with Covered/Missing/Partly; Speed control covered by Whimsicott with Tailwind
  pass  PLAY-02  Types fold: Offense/Defense switch, type grid, Mega pick with two Megas
  pass  SETS-01  Open Team Sheet fold: one card per Pokémon; tapping opens its edit panel; "−" removes with Undo
  pass  SETS-02  How Scoring Works fold explains Ready for the top threats
pass  EDIT-01  Edit panel opens titled "Edit <name>"; Done, Escape and the backdrop close it
  pass  EDIT-01b  Closing the edit panel puts focus back on "Edit set"
  pass  EDIT-02  Six-slot strip in the panel switches the panel to that Pokémon
  pass  EDIT-03  Slot header: Lock → "Locked" (tile shows locked), types, Mega/rating tags, usage
  pass  EDIT-04  Nature picker: choosing saves at once ("Nature saved"), set card says "yours"; "Use <most run>" restores
  pass  EDIT-05  Stat points: live total, over-66 warning, Save stat points; Team Sheet shows the new stats
  pass  EDIT-06  Ability picker: a rarer ability names the common one; "Use Prankster" restores
  pass  EDIT-07  Item picker: "Sitrus Berry" gives a toast, "Your pick" tag and "Use Focus Sash"
  pass  EDIT-07b  Item toast uses today's words (matchups), not the old "ready for N%" readiness
  pass  EDIT-08  Moves: change move 4 → toast mentions Offense; "Reset to popular" brings the popular four back
  pass  EDIT-09  "Full popular sets ›" closes the panel and opens Popular sets on this Pokémon
  pass  EDIT-10  Weak / Resists fold shows resistances and the ability text
  pass  EDIT-11  "Remove <name> from the team" in the panel: Undo toast, panel becomes "Add a Pokémon"
  pass  EDIT-12  "Save team" opens "Edit team" with the save box and all six editors
  pass  ADD-01  Name box: live search, Enter adds, species already on the team are left out
  pass  ADD-02  Typing in the name box survives a redraw
  pass  IO-01  Import a team: legal Pokémon load, skipped ones reported, Undo restores
  pass  IO-02  Export to Showdown: Showdown text with item, Ability, Level 50, EVs, nature, moves; Copy
  pass  IO-03  Copy for Showdown on My Team: toast and six Showdown blocks on the clipboard
  pass  IO-04  Team Sheet "Copy as text" copies the team
  pass  SHARE-01  Share box: Team Card / Poster / Sheet switch, Light / Dark style, Save image, Copy team link; Escape closes
  pass  SHARE-02  Team Card image is 1200×675
  pass  SHARE-03  Team Poster image is 1080×1350
  pass  SHARE-04  Team Sheet page "Share as image" opens the box titled "Team Sheet" (1080×1350)
  pass  SHARE-05  Save image: downloads "<team name> - NastyPlot.png" or says saving isn't available here
  pass  SHARE-06  Team link: "Copy team link" copies #team=…; opening it offers "Load it" / "Not now"
  pass  LOG-01  Your games card on a full six: "None logged yet." and "Log a game"
  pass  LOG-02  Log a game: two leads, their six from Battle mode, Win → "1–0"; saved to the account
  pass  LOG-02b  Opening "Log a game" with the keyboard moves focus to the first lead
  pass  LOG-03  After a result: "Loss logged. Undo" removes it ("Game removed")
  pass  LOG-04  After 5 games with their teams: "You lose most to …"
  pass  LOG-05  Logged games show on the matching saved team and in Compare
  pass  SHEET-01  Team Sheet head: "<team name>: Reg M-C doubles, level 50", "← My Team" back link
  pass  SHEET-02  Team Sheet actions and key line
  pass  SHEET-03  Six set cards (item, ability, moves, nature, stats); tapping one opens My Team with its edit panel
  pass  SHEET-04  Team Sheet with no team: "No team yet…" and "Open My Team"
  pass  SAVED-01  Save team: name box, "Save as new" → toast "Saved "Test"", button becomes "Update saved team"; saved to the account
  pass  SAVED-01b  Save panel: empty name saves as "Untitled team"; 10 saved teams disable "Save as new"
  pass  SAVED-02  Saved Teams head: count (N/10) and where it's stored (account vs this browser)
  known SAVED-02b  Saved Teams shows how many of the 10 places are used ("2/10")  -> Saved Teams doesn't show /2\/10/
  pass  SAVED-03  Sort Recent | Name | Readiness; "Name" is alphabetical
  pass  SAVED-04  Saved team card: name, six tiles, Strength Score badge or "N/6 Pokémon", checks, actions
  pass  SAVED-05  Open a saved team: My Team shows its name, toast "Opened …" with Undo

behaviour: 42 pass, 0 FAIL, 1 known bugs, 0 fixed?, 0 skipped; 423s  (adapter v2)
pass  SAVED-06  ⋯ menu: Rename (Enter saves) and Delete (asks first); deleting the open team un-links My Team
  pass  SAVED-07  ⋯ → Team poster opens the share box with that team's poster
  pass  SAVED-08  Compare on two saved teams opens Compare with both
  pass  SAVED-09  No saved teams: Darkrai, "No saved teams yet…", "Open My team", "Build me a team"
  pass  SAVED-10  Older singles teams are kept, not shown, but count toward the 10
  pass  BOX-01  My Box head: count, explanation, sync line
  pass  BOX-02  Add a Pokémon to the box (base forms only): toast and a new tile; saved to the account
  pass  BOX-03  Remove from the box with Undo ("Box restored")
  pass  BOX-04  Box sort A–Z | Type | Newest | Oldest | Rating, remembered
  pass  BOX-05  Reset box needs a second tap, resets to the default list, Undo restores
  pass  BOX-06  Box links: copy, open a box link, "Add to my box"; a #box= link opens My Box filled in
  pass  BOX-07  Empty box: its picture (today Darkrai; the new build the featured underdog), "Your box is empty…", "Add a Pokémon" focuses the search
  pass  CMP-01  My Team "Compare with…": Compare page with My team as A, "Pick team B"
  pass  CMP-02  Team headers A/B with source and Change; "Swap A and B" swaps the columns
  pass  CMP-03  Team picker: My Team (greyed when already A), saved teams, winners, paste a Showdown team; never changes my team
  pass  CMP-04  Comparison: "What's different" (Tailwind, sun vs rain), Strength Score row, Same-on-both fold
  pass  CMP-04b  Compare lists Speed control as a note, not a counted team check
  pass  PKMN-01  A Pokémon tapped on Home opens its page (#pokemon=); keyboard focus on its name; Back returns to Home; no sideways scroll on a phone
  pass  PKMN-02  Top: name, types, "#N of M with results", rating with its tier, three numbers
  pass  PKMN-03  USE THIS SET. fills the first empty slot ("On your team" after); Popular Sets; Build Around It; a full team says so
  pass  PKMN-04  The plan steps are the map: the rap sheet, then the hit list, in order, (no "Jump to" chips)
  pass  PKMN-05  Build, stats, abilities, type matchups, speed: usual set, base stats, "most used", weak/resists, speed builds, Speed Tiers link
  pass  PKMN-06  How to build it and its associates: typical set, moves and items with %, a partner opens its own page
  pass  PKMN-07  Why it rates N: its bars, What the data says, other tier lists, How Ratings Work and Track Record links
  pass  X-01  Every change saves to this browser and to the account
  pass  X-01c  Account wins on first load: a stale browser copy never overwrites the account, even when the account answers late
  skip  X-01b  A change on another device arrives live ("Updated from your other device"), waiting while you type  (needs two signed-in devices sharing a real account; the kit's fake account has no live updates from another device)
  pass  X-02  First visit: sample six "Sun Tailwind (sample)", saved and open, default box of 36
  pass  X-03  Toasts: Undo puts the team back ("Change undone"); plain confirmations carry Darkrai
  pass  X-04  Double-tap on Apply applies only once
  pass  X-05  Apply keeps your place: the page does not jump to the top
  pass  X-06  Back closes what's open on top first and stays on the page
  pass  X-07  Folds and views stay as left after reload (Game Plan, Types view, info-sheet tab, box sort, pool)
  pass  X-08  Sliding pickers: tapping a choice moves the highlight and reports pressed
  pass  X-09  A saved team name keeps its own casing ("rain test")
  pass  X-10  Dark mode: My Team draws on a dark page
  pass  X-11  Search (Ctrl K): type a saved team's name, Enter → it opens on My Team
  pass  X-12  Long paragraphs show the first sentence and "More"
  pass  X-13  Links out of this scope still work: replay "Paste its log" → Battle; How ratings work → How we calculate
  pass  HOME-11b  Sample note "Build your own" on My Team opens Build
  pass  HOME-10b  Home empty tile "Add a Pokémon to slot N" opens the add box for that slot

behaviour: 40 pass, 0 FAIL, 0 known bugs, 0 fixed?, 1 skipped; 336s  (adapter v2)
```

### 3B. `B-build` (Chromium — 77 pass, 0 FAIL, 14 known, 0 skip)
```text
known X-01  Back steps through pages and lands at the old scroll spot  -> Back did not return to Build: report
  pass  X-02  Changes that replace team members show a toast with Undo; Undo brings the old six back
  pass  X-03  A quick double tap on Apply makes only one change (one Undo step)
  pass  X-04  Two/three-choice switches are sliders: the circle slides to the new choice, buttons stay readable
  pass  X-05  The × in a Pokémon box empties it and keeps the keyboard up
  known X-06  Pokémon name boxes: type part of a name, Enter picks; no match says so; Esc closes the list  -> timed out waiting for "No matches. Try fewer letters." to show
  pass  X-07  Phone: focusing Build around lifts the box into the upper screen so its list has room
  pass  X-08  Headings and slider labels are in Title Case
  pass  X-09  Page opens and button taps are counted anonymously (counts only, no team data)
  pass  X-10  Tapping a built-team tile opens that Pokémon's info sheet
  pass  X-11  Pages draw from the daily data (cores, archetype counts, sets numbers)
  pass  X-12  Settings and team are saved: Megas on team 1 survives a reload (account and this browser)
  pass  AUTO-01  Build page head and the How It Works fold
  pass  AUTO-02  Build from My box / Whole roster: box count, switching rebuilds, choice is remembered
  pass  AUTO-03  Pool rules: a tiny box says how many are usable; Never-suggest Pokémon are never built in
  pass  AUTO-04  Megas on team: 0 rebuilds a no-Mega team with the warning toast; one value shared on all pages
  pass  AUTO-05  Build around a Pokémon: chip, button label, every option has it, × clears, not saved
  pass  AUTO-06  "Build around it" on an info sheet opens Build with the pick, Whole roster, and builds
  known AUTO-07  Build me a team: busy state with the spinner line, then a team card  -> Build button should be the main (yellow) button before results
  pass  AUTO-08  Result card: kicker, title, option count, Strength Score + band + rank, six tiles with items, readiness, checks, why, Sets and roles
  pass  AUTO-09  Proven teams lead; a Fresh take slides in as option 2
  pass  AUTO-10  Use this team: your six become the built six, My team opens, toast with Undo
  pass  AUTO-11  Save the built team: toast, "Already saved", listed in Saved teams; disabled at 10
  pass  AUTO-12  Try another cycles the options and wraps; hidden with a single option
  known AUTO-13  Copy for Showdown copies the built six as Showdown text  -> timed out waiting for toast /Copied/
  pass  AUTO-14  No-result notes (tiny box, no Mega-capable box) with no "Doubles" label
  known AUTO-15  Start from a recent winner: three cards; Sets; Load team needs a second tap; Practice against; Compare  -> fold heading missing /3 winning teams, full sets, ready to load/: «2 Plots that worked Real winners at recent tournaments. Borrow one. 9-1 1st place of 66 players · Nov 9 Load Team Amyverse VGC Champions Arena #18 Full sets › Pelipper Mega Venusaur Archaludon Mega Charizard Y Grimmsnarl Annihilape C
  pass  AUTO-16  Build page order: Build me a team, How it works, Build around a core, Start from a recent winner (kept after a build)
  pass  CORES-01  Cores head, intro line with team count and ranking, and the ? explanation
  pass  CORES-02  Kind switch: Pairs, Trios, Full teams (not saved)
  pass  CORES-03  Sort: Most used changes the ranking line and order
  pass  CORES-04  Filter by a Pokémon: chip, only cores with it, × clears
  pass  CORES-05  Core rows: rank, names, tags, % wins; Details shows points vs avg, teams, % of all teams; top 3 then a fold
  pass  CORES-06  Show more adds 15 rows
  pass  CORES-07  Add to my team puts the core on a full team, opens My team, toast with what left, Undo
  pass  CORES-08  Full teams › Load team replaces the six (no confirm), opens My team, toast with Undo
  pass  CORES-09  Teams with it opens Winning teams filtered by the core
  pass  CORES-10  Practice against (full teams) sets the Battle opponent
  pass  CORES-11  Copy for Showdown (full teams) gives six blocks
  pass  CORES-12  Empty state: a filter with no cores says so
  pass  CORES-13  Menu › Build around a core opens Build scrolled to the cores
  pass  BUILD-01  Edit panel: Edit set opens "Edit <name>" with the six strip; strip switches; Remove with Undo; Esc closes
  pass  BUILD-02  Team actions: Save team names and saves (then "Update saved team"); ⋯ › Clear team empties with Undo
  pass  BUILD-04  A locked Pokémon is never swapped out (All suggestions, cores)
  pass  BUILD-06  Problems and team checks: summary line, a Speed control row with fixes; Quick add puts the pick on the team with Undo
  known BUILD-07  Plan settings: Pick from, Swap my Mega, Count abilities, Refresh, Never suggest (with toasts, saved)  -> summary missing /Box \+ catch, 2 Megas/: «Suggest from My Box Box + Catch Whole Roster Megas on team 0 1 2 Swap my Mega? No Yes Count Abilities? No Yes Spicy picks Add rare Pokémon (under 5% of teams) to the suggestions, each labelled.»

behaviour: 40 pass, 0 FAIL, 6 known bugs, 0 fixed?, 0 skipped; 349s  (adapter v2)
pass  COV-01  All suggestions head; reached from "See all suggestions ›"; ← My Team goes back
  pass  COV-02  Opening after a team change shows at once with a working line, then the cards
  pass  COV-03  Suggest from My box / Whole roster changes the list and is remembered (separate from My team's)
  pass  COV-04  Swap/add cards: "Pokémon to Add" on a short team, "One Pokémon In, One Out" on a full one, with their details
  known COV-05  Swap/Add applies in place with a toast and Undo  -> left the page
  pass  COV-06  Only 3 cards first; "N More Swaps · Showing 3 of N" unfolds the rest; More suggestions loads more
  known COV-07  Nothing improves: the honest note pointing to Whole roster  -> note missing Nothing in your box improves this team without costing something (every swap gives up some defense, offense, readiness for a top threat or a game-plan job). Try "Whole roster" to see what to catch.: «✕ 1 optional swap All Suggestions Nothing to fix. Your team has every basic and no swap
  known COV-08  Too few Pokémon: note and Go to My team  -> note missing Add at least two Pokémon on My team to get suggestions.: «✕ 15 suggestions All Suggestions Every change the planner found for your team, best first, each with how it moves the Strength Score. Suggest from My Box Box + Catch Whole Roster Pokémon to Add Suggestion 1 + Gholdengo To catch S
  pass  COV-09  Game-plan gap note shows on All suggestions when nothing in the pool closes the gap
  pass  COV-11  Bigger plans fold: settings, multi-change suggestions only, hint
  known COV-12  How Scoring Works lives at the bottom of My team  -> not at the bottom
  pass  SUGG-01  One planner everywhere: My team, Bigger plans and the threat sheet show the same top suggestion
  pass  SUGG-02  My team sliders Suggest from / Megas / Swap my Mega are the same settings as Plan settings
  pass  SUGG-03  My team suggestion card: out → in, score chip, lane line, Apply, Why? reasons
  pass  SUGG-04  Bigger plans card: Suggestion N · K changes, score, lane, rows with set line, more reasons, Apply suggestion N
  pass  SUGG-05  Planner rules: locked Pokémon stay; Pokémon just swapped out are not offered back
  pass  SUGG-06  Lanes: Fix / Small edge / Option lines on My team and on every All suggestions card
  pass  SUGG-07  Add Protect card: shown when few run Protect; Add Protect puts it in their sets
  pass  SUGG-07b  Add Protect: the toast offers Undo, and Undo takes Protect back out
  pass  SUGG-08  Nothing to fix: card with Battle and Sets, then side-grades that keep every check
  pass  SUGG-09  Apply: writes the plan, keeps the place under your finger, toast with the score move and Undo
  pass  SUGG-10  Undo bar: shows on My team and Bigger plans, steps back with "Undone: …", disappears after another change
  pass  SUGG-11  Show N more suggestions opens the next ones, then See all suggestions › opens All suggestions
  pass  SUGG-12  Bigger plans › More suggestions adds 3 per tap
  pass  SUGG-13  While suggestions are worked out after an edit, the old ones fade and cannot be tapped, then refresh
  pass  SUGG-14  No-plan messages: nothing for an empty team; Bigger plans says no change raises the score
  known SUGG-14b  No-plan wording is exact: the score as shown elsewhere, and no "no change" verdict while still working  -> score in the no-plan note missing /\(it's at \d+\)\./: «1 optional swap All Suggestions Nothing to fix. Your team has every basic and no swap clearly beats it in real games. Every change the planner found for your team, best first, each with how it moves the Strength Score. Suggest from My Box Box +
  pass  SUGG-15  Mega-over-goal note and game-plan gap note on My team and All suggestions
  known SUGG-16  Fix your items first: Item Clause card, Give X Y with Undo, card gone  -> card missing Fix your items first: «19 suggestions All Suggestions Every change the planner found for your team, best first, each with how it moves the Strength Score. Suggest from My Box Box + Catch Whole Roster One Pokémon In, One Out Suggestion 1, 1 change +4 (75 → 79) Fix two of your Pokémon hol
  known SUGG-17  Set check tips: a rare item gets "X: Y instead of Z" with Use Y  -> tips heading missing /Set Check: What Most Players Run/i: «19 suggestions All Suggestions Every change the planner found for your team, best first, each with how it moves the Strength Score. Suggest from My Box Box + Catch Whole Roster One Pokémon In, One Out Suggestion 1, 1 change +6 (74 → 80), Tou
  pass  SUGG-19  Threat sheet Best fix: shows the fix and Apply this fix applies it
  pass  SUGG-19b  Threat sheet Best fix: the sheet closes after Apply this fix
  pass  SETS-01  Popular sets head and the Rating · Usage · Sets switch
  pass  SETS-02  Look up a Pokémon shows its sets, empties the box, and is remembered
  pass  SETS-03  Your team picker: six tiles, the shown one highlighted on first open, tap switches
  pass  SETS-04  Which Pokémon opens first: last looked up, else first team member, else the top-rated
  pass  SETS-05  Pokémon header: tier, rating, rank, and your own set when it is on your team
  pass  SETS-06  Source switch Best data · Tournaments · Showdown changes the numbers and is remembered
  pass  SETS-07  Set card: moves, item, ability, nature, teammates (tap → their sets), source note
  known SETS-08  Ways in: Nothing-to-fix Sets button, the editor's Full popular sets, the info sheet  -> nothing visible to tap matching /^Sets$/
  pass  ARCH-01  Archetypes head and the Winning teams · Events · Archetypes switch
  pass  ARCH-02  Share line from the latest top teams
  pass  ARCH-03  Eight guides, most common first, each with share and basis
  pass  ARCH-04  Guide body: what it does, Key Pokémon, How to beat it, What your team has
  pass  ARCH-05  Archetype words label teams elsewhere (My team, built teams)

behaviour: 37 pass, 0 FAIL, 8 known bugs, 0 fixed?, 0 skipped; 413s  (adapter v2)
```

### 3C. `C-battle` (Chromium — 83 pass, 0 FAIL, 0 known, 4 skip)
```text
pass  NAV-01  Battle tab opens Battle and stays highlighted on its sub-pages
  pass  NAV-02  menu group "Battle" lists the six Battle pages in order, each opens its page
  pass  NAV-03  "← Battle" back link on the five Battle sub-pages; "← Pokémon ratings" on Track record
  pass  NAV-04  tool switch Speed tiers · Damage calc · Type chart (tap and keyboard)
  pass  NAV-05  "More ways to prep" cards on Battle open the four tools
  pass  NAV-06  "Practice against" on Winning teams loads that six into Battle with its real sheet
  pass  BATTLE-01  page head: "Team preview · <team> vs their six", real sheet kicker and event line
  pass  BATTLE-02  their six: type, Enter picks, focus moves on, no duplicates, × removes and refocuses, survives reload
  pass  BATTLE-03  "Clear their six" empties all six and the plan disappears
  pass  BATTLE-04  recent opponents: a past six is one tap away, and survives reload when signed in
  pass  BATTLE-05  "Practice against a top team" loads a tournament six; select resets when the six changes
  pass  BATTLE-06  "Copy for Showdown" for their open team sheet copies six full sets
  pass  BATTLE-07  empty and partial states: under 4 of yours, none of theirs, then the plan fills in
  pass  BATTLE-08  The read: your lead, their likely lead, biggest threat, Fake Out count
  pass  BATTLE-09  Plan / Speed / Damage switch filters cards on phones; hidden on desktop where all cards show
  pass  BATTLE-10  Bring these four, lead the pair; one-Mega note when two Megas come
  pass  BATTLE-11  From real games: approved verdict words, "so far" under six, gone under four
  pass  BATTLE-12  Watch out fold lists what shuts you down; open/closed remembered
  pass  BATTLE-13  Turn one in move order with the planned moves, KO warning and field
  pass  BATTLE-14  Who moves first: Trick Room reverses the order, their Tailwind doubles their Speed
  pass  BATTLE-15  Damage both ways: Rain changes Water and Fire hits; Intimidate lowers your physical hits
  skip  BATTLE-16  Damage calc card: tap one of yours to open the calc against their first Pokémon  (the calc picker comes with the Damage Calc page (not rebuilt yet))
  skip  BATTLE-17  Team preview practice entry opens Practice  (the Practice entry comes with the Practice page (not rebuilt yet))
  pass  BATTLE-18  Deeper read: archetype matchup, their threats, full 6×6 matchup grid
  skip  BATTLE-20  "?" tips explain, long notes fold behind "More"  (the "What the calc counts" tip sits on the calc picker; the damage legend is shown in full, nothing behind "More")
  pass  LOG-01  Battle log is pre-filled with the plan's four in order; picks update the order line
  pass  LOG-02  Win/Loss disabled until four are picked; Win logs the game, saved and kept after reload
  pass  LOG-03  Your record: overall %, this team, lead pairs after games
  pass  LOG-04  delete a logged game from Recent battles
  pass  LOG-05  log a game from a Showdown replay (paste or file); errors for bad logs
  pass  LOG-06  "Your games · this six" on My team: log a loss with leads, then Undo
  pass  LOG-07  a logged win shows on Home as "1–0"
  pass  CALC-01  Damage calc head and "How the calc works →" link
  pass  CALC-02  attacker/defender defaults and pickers grouped Your team / Top of the meta / Everyone
  pass  CALC-03  move strips and "Other moves" change the result
  pass  CALC-04  Set details: defender points kept legal (66 total); changing nature drops "assumed spread"
  pass  CALC-05  Swap trades attacker and defender; move resets to the new attacker's
  pass  CALC-06  field: weather follows the attacker's setter until you pick; Rain halves Fire
  pass  CALC-07  result: Sneasler Close Combat into Mega Charizard Y; Garchomp Earthquake into Corviknight is No effect
  pass  CALC-08  "Report a mistake" under the result opens feedback pre-filled with the calc
  pass  CALC-09  best hits table: your hits on them / their hits on you
  pass  CALC-10  "No effect" pinned mini bar jumps back to the result
  pass  SPEED-01  Speed tiers head
  pass  SPEED-02  Trick Room puts the slowest first

behaviour: 41 pass, 0 FAIL, 0 known bugs, 0 fixed?, 3 skipped; 281s  (adapter v2)
pass  SPEED-03  weather picker: Chlorophyll doubles Venusaur in sun only
  pass  SPEED-04  Your six vs the field: outspeed % per Pokémon, falls under their Tailwind
  pass  SPEED-05  race track / list view (remembered), markers open the info sheet, track scrolls on narrow screens
  pass  SPEED-06  no team: message and "Go to My team"; footnote with its tip
  pass  TYPES-01  pick up to two types (third replaces the older), Clear
  pass  TYPES-02  look up a Pokémon: ability changes the defence (Heat Rotom, Levitate)
  pass  TYPES-03  your team quick picks
  pass  TYPES-04  Fire/Flying result: Rock 4× weak, Ground immune, STAB lines
  pass  TYPES-05  full type chart: 18×18 grid on wide screens, attacking-type picker on phones
  pass  TEST-01  Test run head and "How it works" fold
  pass  TEST-02  Test run empty state under 4 Pokémon; falls back to built-in team lists without daily data
  pass  TEST-03  summary counts: better prepared / about even / they're better prepared
  pass  TEST-04  one card per top team, least prepared first, no-answer marks
  pass  TEST-05  Matchup prep fold: level words for each Pokémon both ways (also MATCHUPS-07)
  pass  TEST-06  "Practice in Battle mode" loads the team into Battle
  pass  TEST-07  "Copy for Showdown" on a Test run card
  pass  TEST-08  show more teams / show fewer
  pass  TEST-09  Test run footnote and its tip
  pass  PRAC-01  start screen: "Use my team" needs exactly six; real-team mode otherwise
  pass  PRAC-02  pick four, then two leads; Reveal enabled only after 4 + 2
  pass  PRAC-03  reveal: banner, both fours, per-Pokémon bars, score saved, next team
  pass  PRAC-04  score line after one round
  pass  TRACK-01  Track record head, stats and how it works
  pass  TRACK-02  top-8 teams by rating band with a verdict line
  pass  TRACK-03  biggest hits / misses; tap a Pokémon for its sheet
  pass  TRACK-04  week by week chart with a line per band
  pass  TRACK-06  events checked fold and "How ratings work →"
  pass  TRACK-07  no data: "Collecting"
  pass  MATCHUPS-01  top 10 threats with real-games word and calc level; phones show 5 + "Show 5 more"; tap opens the sheet
  pass  MATCHUPS-02  legend counts in the approved words
  pass  MATCHUPS-03  scouting report sheet: one threat at a time; Escape closes it
  pass  MATCHUPS-04  your six vs the top 12 chart; tap a row for the full matchup
  pass  MATCHUPS-05  threat preparation card: ready %, groups by level
  pass  MATCHUPS-06  meta threats list uses the scouting level words
  pass  X-01  their six and your picks show as Pokémon art tiles
  pass  X-02  two- and three-choice switches show exactly one choice and move with a tap
  pass  X-03  folds remember open/closed per device (Speed tiers fold)
  pass  X-04  a calc button stays under your finger when the page redraws
  pass  X-05  browser Back closes an open sheet first, then steps back a page
  pass  X-06  Battle toggles are not swallowed by the double-tap guard
  skip  X-07  their six and the log update live from another device  (the kit's fake account fires onSnapshot once at load; a later remote change can't be pushed (kit change needed))
  pass  X-08  Battle text uses the site's punctuation (no " · " left in sentences)
  pass  X-09  keyboard: arrows + Enter pick in their six, Escape closes the list, Tab stays in the open sheet

behaviour: 42 pass, 0 FAIL, 0 known bugs, 0 fixed?, 1 skipped; 201s  (adapter v2)
```

### 3D. `D-meta-shell` (Chromium — 113 pass, 0 FAIL, 41 known, 7 skip)
```text
known NAV-01  Desktop main tabs: five tabs, Meta lit on Meta pages, live x/6 count  -> count is null
  pass  NAV-02  Phone bottom bar: five tabs, stays put while scrolling, each opens its page
  pass  NAV-02b  Desktop has no bottom bar
  skip  NAV-03  The ⋯ menu lists the 24 pages, marks the current one, traps focus, closes 4 ways  (old-site design; the new site's approved version is NAV-03v (Sim, Nov 16, batch 17))
  known NAV-03b  The ⋯ button looks "on" only on pages outside the five main tabs (About & Legal)  -> ⋯ on-state: Ratings false, This Week false, About false
  known NAV-04  Meta section switch Pokémon | Tournaments  -> This Week shows the section switch
  known NAV-05  Second-level sliders Rating/Usage/Sets and Winning Teams/Events/Archetypes  -> Pokémon slider: {"items":["Ratings","Usage","Popular Sets","Natures"],"selected":"Ratings","announced":["Ratings"]}
  pass  NAV-05b  The slider tells screen readers the page that is shown (one choice marked)
  known NAV-06  Back links on Meta sub-pages  -> This Week: back link "null"
  skip  NAV-07  Each Meta page opens at its top, named, and marked in the menu  (old-site design; the new site's approved version is NAV-07v (Sim, Nov 16, batch 17))
  known NAV-08  Back steps through pages to the same scroll place, closes the sheet first; no page in the address  -> Back landed at 0, was 701
  skip  NAV-09  A new page opens at its top  (old-site design; the new site's approved version is NAV-09v (Sim, Nov 16, batch 17))
  pass  NAV-10  Keyboard on the Pokémon page: sensible Tab order, every stop visible, Shift+Tab back; an info sheet traps focus and returns it
  known NAV-11  Section colours: all Meta pages share one accent; Battle, Home, Build, My Team differ  -> section colours not distinct: {"Ratings":"RGB(0, 120, 191)","Usage":"RGB(0, 120, 191)","Popular Sets":"RGB(0, 120, 191)","Winning Teams":"RGB(0, 120, 191)","Events":"RGB(0, 120, 191)","Archetypes":"RGB(0, 120, 191)","This Week":"RGB(0, 120, 191)","Track Record":"RGB(0, 120, 191)","How We Calculate":
  pass  BROKEN-04  Reload reopens the page you were on
  pass  JUMP-01  Search opens from the header button, Ctrl+K (toggles) and "/" (not while typing)
  pass  JUMP-01b  Phone: the search is an icon button in the header
  known JUMP-02  Empty search lists 14 tools, Home first, each with a description  -> a tool row lacks a description or Tool label
  known JUMP-02b  Phone: the "Tool" label is hidden  -> Tool label shows on a phone
  known JUMP-03  Typing finds Pokémon (with rating and types), saved teams, and says when nothing matches  -> Garchomp row: Rated 92, S tier Dragon Ground
  known JUMP-04  Choosing results: arrows+Enter open a Pokémon sheet, a tool opens its page, a saved team loads, Esc and backdrop close  -> ArrowDown did not move the highlight
  pass  JUMP-05  Search finds the tools it lists (e.g. "speed" → Speed Tiers)
  known BROKEN-10  Search finds every menu page, under its menu name  -> not findable by its menu name: Build for Me, Battle a Team, Pokémon Ratings
  known THEME-01  Day/night button switches to Dark, saves it, and agrees with the menu picker  -> did not turn dark
  pass  THEME-01b  A dark choice survives a reload
  skip  THEME-02  Menu Auto / Light / Dark: Auto follows the device, Light and Dark override it  (old-site design; the new site's approved version is THEME-02v (Sim, Nov 16, batch 17))
  pass  THEME-03  Share image has its own Light/Dark choice (see WEEK-02)
  pass  SHELL-01  Tab title, icon and the slanted Unbounded headline font
  pass  SHELL-01c  Tab title follows in-app navigation (Ratings, Damage Calc, Events), not only the first load
  known SHELL-02  Header controls in order, nothing overflowing (desktop)  -> header controls: NastyPlot, Home | Home | Build | My Team | Battle | Meta | Search Pokémon, tools and teams | My Box | Day mode is on. Switch to auto: follow your device | All 10 Gifts › | All 67 Stories ›
  known SHELL-02b  Header on a phone: logo, search, day/night, ⋯  -> phone header: NastyPlot, Home | Search Pokémon, tools and teams | My Box | Day mode is on. Switch to auto: follow your device | All 10 Gifts › | All 67 Stories ›
  pass  SHELL-03  "Data as of" dates show on the pages
  known SHELL-04  Stale data gets an amber note on Home and Meta pages only  -> Home: note Some data is older than usual: Tournament sets, tournament win rates, top teams, win model, team preview practice and ratings track record, last updated Nov 10; events, last updated Nov 20. Everything else is current.
  pass  SHELL-04b  Fresh data: no stale-data note
  known SHELL-05  A new regulation shows a calm banner with its start date and event count  -> Home: banner New regulation: Reg M-D started Nov 8, 2026. Numbers are from Reg M-C until there's enough Reg M-D data; the two are never mixed. 3 Reg M-D events so far, switches at 20. Some data is older than usual: Tournament sets, tournament win rates, top teams, win model, events, team preview pra
  known SHELL-06  Footer: tagline, disclaimer, sources and links into About  -> footer: NastyPlot is an unofficial, fan‑made tool, not affiliated with Nintendo, The Pokémon Company or Game Freak; Pokémon names are trademarks of their owners. © 2026 NastyPlot. All rights reserved. Data as
  pass  SHELL-07  Toast with Undo after loading a team; Undo brings your team back
  known SHELL-07b  A plain toast goes after about 2 s; an Undo toast stays about 6 s  -> plain toast still showing after 3 s
  pass  SHELL-08  Undo bar steps back through applied suggestions (My Team pages)
  known SHELL-09  "?" tips: one at a time, link to How We Calculate, close on scroll / Escape / second tap  -> no small picture on the tip
  pass  SHELL-10  The × in a search box empties it and brings the full list back
  known SHELL-11  Long paragraphs fold to More / Less  -> footer disclaimer has no More
  skip  SHELL-12  Text style: Title Case page names, commas not dots in lists, "Mega X" naming  (old-site design; the new site's approved version is SHELL-12v (Sim, Nov 16, batch 17))
  pass  SHELL-13  Sliding pickers: one choice at a time, the list follows (Usage source)
  pass  SHELL-14  Folds remember open/closed across a reload
  known SHELL-15  "Details" shows the sample sizes behind the top list  -> label: Grandstand
  known SHELL-16  A rarely used Pokémon shows "Early read"  -> no tile marked as an estimate on the board
  known SHELL-17  First visit: the welcome card shows on Home; "Got it" removes it for good  -> welcome card lacks How NastyPlot works
  pass  SHELL-17b  Welcome card "Copy a top team" opens Winning Teams
  pass  SHELL-17c  Returning visitors never see the welcome card
  pass  SHELL-18  What's new shows once after an update, stays for the visit, × dismisses it
  pass  SHELL-18b  First-time visitors never see What's new
  pass  SHELL-19  First visit starts with the real sample team and a note
  known SHELL-20  Feedback: anonymous, no name/email fields, too-short check, sent with personal details removed  -> dialog does not name the page: ABOUT · TIP US OFF Tell us what's off. Spotted a bug, a wrong number or a better idea? It goes straight to the people who make NastyPlot. 1 The tip. what kind o
  known SHELL-20b  "Report a mistake" on a sheet sends what was on screen  -> nothing visible to tap matching /^Report a mistake( ›)?$/

behaviour: 24 pass, 0 FAIL, 26 known bugs, 0 fixed?, 5 skipped; 204s  (adapter v2)
pass  SHELL-20c  Viewers who cannot save see no feedback buttons
  known SHELL-21  Owner-only panels on Home: feedback and what people use  -> owner panels missing
  pass  SHELL-21b  Owner panels are absent for a viewer without an account
  pass  SHELL-22  Page visits are counted anonymously (saved when the tab is left)
  known SHELL-23  Saved Teams says where teams are saved (account vs this browser)  -> no account note
  pass  SHELL-23b  Without an account: "Saved in this browser only"
  skip  SHELL-23c  A change on another device arrives live with a toast  (needs a second device pushing a live change; the fake account fires its snapshot once (kit change needed: a push helper))
  known SHELL-24  Shared team link: banner, Not now keeps your team and clears the address; Load it loads  -> nothing visible to tap matching /^Load it$/
  pass  SHELL-25  Box link opens My Box with the link pasted and Add / Replace ready
  pass  SHELL-26  Copy for Showdown gives six Showdown blocks at Level 50
  pass  SHELL-27  Share card: tall image, Light/Dark, Save image downloads a PNG
  known SHELL-28  Darkrai on empty screens and tips, never beside ratings  -> not in v2 yet: Darkrai on empty screens: cut from the rebuild by Sim (Nov 11, CLAUDE.md), replaced by the rotating featured underdog
  pass  SHELL-29  With no live data the pages still work from the built-in snapshot
  pass  SHELL-30  A fast double tap on "Add to team" adds once
  pass  SHELL-31  Keep your place: a tapped filter chip stays under the finger
  pass  SHELL-32  Reduced motion: no page fade and no shimmering S cards
  known SHELL-32b  Without reduced motion the page fades in on switch  -> no page fade on switch (so SHELL-32 could not fail)
  pass  SHELL-33  Every Pokémon on Ratings stands on its own colour field; Megas get the Mega contour
  pass  SHELL-34  Broken data for one page never breaks the others
  pass  RATE-01  Ratings head: kicker with team count and date; "How ratings work →" opens the method section
  pass  RATE-02  Ratings search by name or type, with a match count
  pass  RATE-03  Filter: two types at most, flags, badge count, Clear
  pass  RATE-04  No matches: clear message and "0 of N match"; empty box message
  pass  RATE-05  Top of the ratings: #1 first, rows in rating order, 20 on desktop; a row opens its sheet
  pass  RATE-05b  Phone: the top list is shorter (16 rows)
  pass  RATE-06  Details on the top list shows win % and games
  pass  RATE-07  Every Pokémon, by Tier: six tier rows, "+N more" / "Show fewer", remembered
  pass  RATE-08  About the Ratings: track record line and four number cells
  pass  RATE-09  Rating bands: tier letter matches the number everywhere on the board
  pass  RULE-RATING-ONE-NUMBER  A Pokémon's rating is the same number on Ratings, its sheet, search and Popular Sets
  known SHEET-01  Sheet opens from any Pokémon, closes with ✕ / backdrop / Escape / Back, focus returns (PKMN-01)  -> Escape did not close
  known SHEET-02  Sheet header: rating with tier and rank, types, % of teams, win rate and games (PKMN-02)  -> no tier/rank
  pass  SHEET-02b  Phone sheet fits the screen
  known SHEET-03  Sheet tabs Info | Meta | Rating; the last tab is remembered (PKMN-04)  -> tabs: 
  known SHEET-03b  First visit opens the sheet on Info  -> Cannot read properties of undefined (reading 'name')
  skip  SHEET-03c  Sideways swipe moves to the next sheet tab  (touch swipe gestures are not reliably simulated headless; check on iPhone)
  known SHEET-04  Info tab: usual set, stats, abilities with share, weaknesses, speed builds (PKMN-05)  -> usual set / stats missing
  pass  SHEET-05  Meta tab: typical set, move and item bars, "Brought with" partners open their sheet (PKMN-06)
  pass  SHEET-06  Rating tab: why it rates N, what the data says, other tier lists open a new tab (PKMN-07)
  known SHEET-07  Sheet actions: Add to team, Build around it, Popular Sets (PKMN-03)  -> full team not said
  pass  META-01  Usage source line names the source and size
  pass  META-02  Usage source switch changes the list; starts on Online tournaments again after a reload
  pass  META-03  Usage search filters every rank; says when nothing matches
  pass  META-03b  The "rest of the list" button hides while searching
  pass  META-04  Usage rows: rank, name, types, usage and team count; trend badges where ranks moved
  pass  META-05  Expanded usage row: bars "Of N teams", teammates, Add to team
  pass  META-06  Top 10, then "Ranks 11–60" shows the rest and flips
  pass  META-07  Usage without data says so
  pass  BROKEN-13  No-data message works on the public site (does not mention Claude)
  pass  SETS-01  Look up a Pokémon: its sets show and stay after reload (B SETS-02)
  pass  SETS-02  Your Team row: tap a member to see its sets (B SETS-03)
  pass  SETS-03  Default: your first team member, else the #1 rated Pokémon (B SETS-04)
  pass  SETS-03b  Default with no team: the #1 rated Pokémon
  pass  SETS-04  Set head: tier pill and "Your <Pokémon>: Ability @ Item, moves" (B SETS-05)

behaviour: 41 pass, 0 FAIL, 11 known bugs, 0 fixed?, 2 skipped; 189s  (adapter v2)
pass  SETS-05  Sets source switch Best data / Tournaments / Showdown, remembered (B SETS-06/07)
  pass  TOP-01  Winning Teams source line with update date
  pass  TOP-02  Team search: suggestions with kind and count; Enter makes a chip; nonsense says so
  pass  TOP-03  Team search results: count, "Often with" adds a filter, cards with matches
  pass  TOP-04  Your Team strip: checks badge with six; asks for six when not full
  pass  TOP-04b  Your Team strip with five Pokémon asks to add six
  pass  TOP-05  Team list: top 3, "More Winning Teams" shows more, "Show fewer" folds back
  pass  TOP-06  Card actions: Load team (confirm, Undo), Practice against, Compare
  pass  TOP-07  Winning Teams without data says so
  pass  EVT-01  Events head: total, online and official counts, "?" explains
  known EVT-02  Next events calendar: countdowns, Show all, recent results open the event  -> rows: 2
  pass  EVT-03  Event filter Official keeps only official events
  known EVT-04  Event list 12 at a time with "Show more"  -> cards: 13
  pass  EVT-05  Event detail: placings 1st→16th, opens at top, "‹ All events" returns
  pass  EVT-06  Team sheet card: Sets shows items/moves; Load team needs a second tap and loads the exact sheet
  pass  EVT-07  Events without data: empty note
  pass  ARCH-01  Archetype list sorted by share with team counts (B ARCH-03)
  pass  ARCH-02  Inside a guide: how to beat it and what your team has (B ARCH-04)
  pass  WEEK-01  This Week head: two date ranges, team and event counts, Share button
  pass  WEEK-02  Share this week opens a 1200-wide image
  pass  WEEK-02b  Without data, Share says "Nothing to share yet"
  pass  WEEK-03  Rising and Falling: "a% → b% of teams", points; tap opens the sheet
  pass  WEEK-04  Most used this week: five tiles open their sheet
  pass  WEEK-05  New tech: kind word, "a% → b% of its teams", Details shows team counts
  pass  WEEK-06  Winners this week open that event on Events
  pass  WEEK-07  Team styles with % and real changes only
  pass  WEEK-08  New in top cut: first top 8 this regulation, or "nothing new"
  pass  WEEK-09  How we decide what changed: fold with thresholds and date
  pass  WEEK-10  This Week without data: empty note
  pass  WEEK-11  Kind marker: icon and word, never colour alone
  pass  TRACK-01  Track Record head and stats
  pass  TRACK-02  How the check works: three steps and the fair-test line
  pass  TRACK-03  Top-8 teams by the rating we gave: four bands and a verdict
  pass  TRACK-04  Biggest hits and misses open their sheet
  pass  TRACK-05  Week by week chart (or the "from about" note)
  pass  TRACK-06  Coming as the data grows: with only 3 events it lists the verdict and misses still to come
  pass  TRACK-06b  With 34 events the "coming" list is gone (everything is shown)
  pass  TRACK-07  Events Checked fold: one row per event checked, remembered
  pass  TRACK-08  Track Record link and empty state
  pass  TRACK-08b  Track Record without data: Collecting
  pass  METHOD-01  How We Calculate head: freshness, team and game counts
  pass  METHOD-02  How to read our numbers: rating bands and Strength Score bands with the approved words
  pass  METHOD-03  Ten remembered sections; each opens with content
  pass  RULE-WORDS  Meta pages, menu and search use the approved words (Matchups, Strength Score, Test run…)
  pass  METHOD-04  Links and tips open How We Calculate at the right section
  pass  METHOD-05  Track Record card opens Track Record
  pass  DUP-12  Every data source named in How We Calculate is credited in About and the footer
  pass  ABOUT-01  About head with the four chips
  known ABOUT-02  Eight sections; Privacy promises no names, no cookies; folds are not remembered  -> section missing or open: What NastyPlot Is
  pass  ABOUT-03  Contact email hidden until "Show email"; then a mail link and Copy
  known ABOUT-04  Footer About & Legal opens at the top; Contact opens Removal & Contact in view  -> nothing visible to tap matching /^About & Legal$/
  pass  ABOUT-05  Rules caption under legality statements elsewhere

behaviour: 48 pass, 0 FAIL, 4 known bugs, 0 fixed?, 0 skipped; 150s  (adapter v2)
```

### 3E. `Z-smoke` & `tap-once.mjs` (Chromium)
```text
pass  KIT-01  opens with a team, shows My Team with all six, no page errors
  pass  KIT-02  a change is saved to the fake account
  pass  KIT-03  a reload keeps what the player saved (account and this browser)

behaviour: 3 pass, 0 FAIL, 0 known bugs, 0 fixed?, 0 skipped; 12s  (adapter v2)
---
pass  one tapTile() taps the Card once (taps: 1)
  pass  Edit Set opens with "Lock"
  pass  one panelLock() toggles once (toggles: 1, button: Locked, slot locked: true)
  pass  no page errors

tap-once: all pass
```

### 3F. `v2-overlap.mjs` (`THEMES=day` & `THEMES=night`)
```text
# THEMES=day:
self-test: 8 planted bugs caught, 7 deliberate look-alikes passed
v2-overlap: 0 findings, 0 known, 0 new (27 pages x 4 widths x 1 themes; 384s)
# THEMES=night:
self-test: 8 planted bugs caught, 7 deliberate look-alikes passed
v2-overlap: 0 findings, 0 known, 0 new (27 pages x 4 widths x 1 themes; 384s)
```

### 3G. Safari / WebKit Job (`playwright@1.63.0`: `tap-once`, `podium-cover-test`, `A-team` sample + isolated re-check)
```text
# BROWSER=webkit tap-once.mjs:
pass  one tapTile() taps the Card once (taps: 1)
  pass  Edit Set opens with "Lock"
  pass  one panelLock() toggles once (toggles: 1, button: Locked, slot locked: true)
  pass  no page errors

tap-once: all pass
---
# podium-cover-test.mjs (WebKit + Chromium):
PASS  webkit | iPhone 15 | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone 15 | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone 15 | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone 15 | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone SE | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone SE | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone SE | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPhone SE | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 portrait | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 portrait | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 portrait | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 portrait | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 landscape | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 landscape | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 landscape | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  webkit | iPad Pro 11 landscape | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 390x844 | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 390x844 | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 390x844 | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 390x844 | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 430x932 | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 430x932 | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 430x932 | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 430x932 | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 700x900 | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 700x900 | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 700x900 | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 700x900 | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1100x900 | light | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1100x900 | light | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1100x900 | dark | unwrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1100x900 | dark | wrapped (7 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1440x900 | light | unwrapped (17 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1440x900 | light | wrapped (17 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1440x900 | dark | unwrapped (17 sprites, 0 overlap another tile, 0 covered)
  PASS  chromium | 1440x900 | dark | wrapped (17 sprites, 0 overlap another tile, 0 covered)

podium-cover-test: 36 passed, 0 failed
---
# BROWSER=webkit A-team (9m cap: HOME-01..TEAM-08):
  known HOME-02  Most used #1 card opens that Pokémon's info sheet  -> no "Most used right now … <name> N% of Showdown ladder teams · #1" hero
  known HOME-03  Runner-up strips (#2, #3) open their info sheets  -> no #2 and #3 tiles with name and %
  pass  HOME-04  Data line names the month, the source and "Data as of <date>"
  pass  HOME-05  This week in the ratings: chips with arrow + number open the matching info sheet
  pass  HOME-05b  This week chip's rating matches the info sheet it opens
  pass  HOME-06  Start buttons: "Score My Team" first and "Build Me a Team" second, with or without a team; each opens its page
  pass  HOME-07  "Import from Showdown" opens My Team with the Import box ready
  pass  HOME-08  All 11 Tools: each card opens the page named on it
  pass  HOME-09  Champion's six: load needs a second tap, loads with Undo; Copy for Showdown copies
  pass  HOME-10  vs panel: your six, a lead/back/bench plan, Prep vs the Champion sets Battle
  FAIL  HOME-11  Sample-team note on Home and My Team; "Import a team" opens Import  -> timed out after 60s
  pass  HOME-12  Welcome card on first visit; "Got it" hides it for good
  pass  HOME-13  What's New fold after an update; × dismisses it for good; never for first-time visitors
  known HOME-14  Top of the Meta: 10 rated rows, Hidden gems switch changes the list, rows open info sheets  -> page doesn't show /The Meta, right now\. NastyPlot ratings, from [\d,]+ tournament teams/
  pass  HOME-15  More on Home fold: pairs, what changed, cores, "Log a game" → Battle; stays open after reload
  pass  HOME-16  Weather chip "Sun team" on Home's team card
  pass  TEAM-01  Header: "My team: N of 6, Sun team" and the team name as heading; "No team yet" when empty
  pass  TEAM-02  A Pokémon that left the regulation is kept but a note says it's left out
  pass  TEAM-03  Strength Score: number + band word + win line + rank; "so far" for 1-5; none when empty
  FAIL  TEAM-04  "Why this score?" opens the breakdown; its parts add up to the score  -> timed out after 60s
  FAIL  TEAM-05  Switch team fold lists saved teams; tapping one opens it with an Undo toast  -> timed out after 60s
  pass  TEAM-06  "Team Sheet" button opens the Team Sheet page with all six sets
  pass  TEAM-07  Phone jump bar: Suggestions | Matchups | How it plays | Sets; "Sets" scrolls to All Six Sets and opens the sheet
  FAIL  TEAM-08  Your Six: six tiles lead/back/bench; tapping a tile shows its set, tapping again hides it  -> timed out after 60s
---
# Isolated re-check of the 4 WebKit 60s timeouts (HOME-11, TEAM-04, TEAM-05, TEAM-08):
pass  HOME-11  Sample-team note on Home and My Team; "Import a team" opens Import
  pass  TEAM-04  "Why this score?" opens the breakdown; its parts add up to the score
  pass  TEAM-05  Switch team fold lists saved teams; tapping one opens it with an Undo toast
  pass  TEAM-08  Your Six: six tiles lead/back/bench; tapping a tile shows its set, tapping again hides it

behaviour: 4 pass, 0 FAIL, 0 known bugs, 0 fixed?, 0 skipped; 61s  (webkit, adapter v2)
```

---

## 4. Anything Unsure or Unfinished

- **Remaining 120 tests of `BROWSER=webkit` `A-team` (`TEAM-09`..`HOME-10b`):** Not run locally because WebKit 26.6 on this 2-vCPU VM runs ~2.7 tests/min (~50+ minutes for all 145 tests, exceeding the 15-minute command cap; `test.yml` gives `behaviour-webkit` `timeout-minutes: 60` on a dedicated runner). All 145/145 `A-team` tests passed in Chromium (0 FAIL), `BROWSER=webkit tap-once.mjs` passed 4/4, `podium-cover-test.mjs` passed 36/36 (including all 16 WebKit iPhone/iPad cases), and all 25/25 WebKit `A-team` tests reached (`HOME-01`..`TEAM-08`) passed or matched `known-v2.json` after isolated verification of the 4 CPU-stalled cases.
