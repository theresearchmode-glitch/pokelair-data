# Launch Changelog for Sim's Audit — Nov 29, 2026

- **Compares:** `origin/main` (`c4195282`, what is live right now) → `origin/alt/hh-launch6` (`9e296ba9`, launch candidate)
- **Written for:** Sim (plain words, grouped by page and by kind so it's easy to scan on a phone)
- **Note on checking:** Every line below was read from `git log --first-parent` and the inner merge commits on `origin/alt/hh-launch6`. Anything not verified in a browser on this machine is noted as checked by commit/diff only.

---

## Part 1 — Grouped by Page

### Home
- **Both types on the Top-10 receipt:** dual-type Pokémon now show both type chips, a two-colour striped bar with a soft hand-off, and the legend lists every type (`51eec676`, `76275c03`, `d261b9f2` — HH).
- **Receipt bars tell the truth:** bars and the 60–100 ruler now share one track so a higher rating always draws a longer bar (`c6a1cb6b` — HH).
- **Receipt legend splits evenly:** type chips wrap into balanced rows instead of leaving one chip alone on a line (`eec4cee5` — HH).
- **Receipt fits narrow phones (320–359 px):** tightened the score size and side padding under 360 px so "Tournament" fits cleanly, and removed extra phone chip margin so Home stays within 7.95 screens (`9e296ba9`, `d261b9f2` — HH, from Maggi M57).
- **Receipt bottom edge on 320 px:** added 20 px below the last empty-receipt line so the zigzag edge never cuts it (`f234cfe7` — Helper).
- **"New here?" off the herd background:** sits on its own solid slanted plate so text never overlaps background art (`43f6d663` — HH).
- **Reg M-D countdown flips cleanly at 02:00 UTC:** shows the time zone, avoids stale "tomorrow/today" words, and flips live with no 1-minute gap at 01:59 (`be299eb4` — Helper).
- **Reg M-D stamp contrast:** dedicated pink text colour on dark panels in both day and night themes (`07ac00ad`, `0403b794` — HH, from Maggi M36).
- **Headings cleaned up for screen readers:** added a space between each tool-family label and caption ("Play Plan your games") and changed the small news paper headline from `h2` to `h4` (`f0c26307`, `5e835c55` — Helper).

### Pokémon Pages
- **Section numbers match what's shown:** if a section like Known Associates is absent, the remaining sections number `1, 2` instead of skipping to `1, 3` (`0a9b5951` — Helper).
- **My Box band labels & list markup:** band words use a higher-contrast blue (`5.16:1`), and My Box definition-list HTML nesting is fixed for screen readers (`07ac00ad` — HH; `838734a6` — Maggi M36).

### My Team
- **Dark stripes & readable links on the top band:** band stripes switched to dark so white text, "(sample)", and "Jump to" all read clearly (`43f6d663` — HH).
- **White set card links readable in night mode:** kept day link blue on the white set card at night (`5.86:1` contrast) (`aacd1af9` — HH, from Maggi M31).
- **Knock Off vs Mega Stone holders:** fixed damage calc so Knock Off doesn't get the boost against a Mega Stone (`0b283883` — Maggi M15).

### Score My Team
- **No accidental score formula change for launch** — Strength Score stays on the approved live formula; only behind-the-scenes bug fixes landed (see *Data & Score* below: shared scoring helper `team-x.mjs`, no train/test feature leakage, no NaN/null crashes).

### Meta / Ratings
- **#1 rank badge contrast:** moved the #1 badge onto the kit's pink so the white "1" reads at `4.74:1` (`bcd1ad71` — HH, from Maggi M30).
- **Fighting type chip contrast:** slightly brighter orange so chip text passes contrast (`aacd1af9` — HH, from Maggi M31).
- **Same counts across pages:** audited team, event, and Pokémon counts across pages and added a test so they stay in sync (`a3e115cf` / `176fda04` — Maggi M23).

### Gifts / News
- **Gift list refreshed Nov 29:** removed expired `LA1CTRA1N1NG27` (ended Nov 22, code dropped per rule 9d), kept `10M1NTRNR` (active to Dec 31), and added the upcoming Professor Willow Outfit Set + 10 Training Tickets (shows from Dec 8 to Dec 18 UTC) (`d4e92fa6` — HH + Kip job 101).

### Battle / Matchups / Calc
- **Headline spacing for screen readers:** added a space between the two lines of Battle's headline so it doesn't read as one joined word (`21fbffe1` — Helper).
- **"Their Six" list accessibility:** each top tournament team row names all six Pokémon for screen readers, and "pick one of 0" no longer flashes before the list loads (`ba620448`, `646691ef` — Helper).

### Search & Feedback
- **Search finds every feature** and links its input to its results list (`aria-controls`) for screen readers (`76267ed5` — Maggi M22; `7e1a78dd` — Helper).
- **Feedback page tag & size cap:** feedback records which page it came from (`0b283883` — Maggi M18), and the Claude-build feedback doc is capped at the newest 50 entries (`169763a3` / `4d0410a6` — Maggi M26).

### Footer
- **Fits tablets (700–799 px):** tightened footer link gaps to 16 px so "Sources and Credits" never overflows at 720 px (`9e296ba9` — HH, from Maggi M57).

### Every Page
- **Faster, cleaner font loading:** merged fonts into one `@font-face` per weight range with `font-display: fallback` (`0999ecf9` — Kip job 84; browser-checked by Maggi M40).
- **Unreachable placeholder pages removed** (`9ea32c93` — Kip job 85; browser-checked by Maggi M40).
- **Small chip counts easier to read:** raised opacity to full text colour (`5.6:1`) (`eabf20cf` — Helper).
- **Regulation name switches automatically everywhere:** replaced 12 hard-coded "Reg M-C" strings in older shared code with live regulation reads (`50697d47` — Kip job 106).
- **Inline scripts work on all 7 personal tool pages:** fixed the security header (`_headers` CSP) to hash inline scripts on every built page, not just `v2.html` (`7e507ae4` — HH, from Kip job 78 H-2; `33d85e0d` — HH).
- **Receipt never shows a duplicate type** if a second type is missing (`9869b626` — HH, from Maggi M35).

---

## Part 2 — Grouped by Kind

### Visible
- Dual-type Home receipt bars, striped colour hand-off, true 60–100 ruler, balanced legend, and narrow-phone fit (`51eec676`, `76275c03`, `c6a1cb6b`, `d261b9f2`, `eec4cee5`, `9e296ba9` — HH).
- "New here?" plate, My Team dark band stripes, My Team night link colour, #1 badge colour, Fighting chip colour, Reg M-D stamp pink, My Box band label blue (`43f6d663`, `bcd1ad71`, `aacd1af9`, `07ac00ad`, `0403b794` — HH, from Maggi M30/M31/M36).
- Footer tablet fit at 700–799 px (`9e296ba9` — HH, from Maggi M57).
- Gift list updated Nov 29: expired code removed, Professor Willow event queued for Dec 8 (`d4e92fa6` — HH + Kip job 101).
- Reg M-D countdown shows zone and flips cleanly at 02:00 UTC (`be299eb4` — Helper).
- Faster font rules (`0999ecf9` — Kip job 84) and dead placeholder pages removed (`9ea32c93` — Kip job 85).
- Pokémon page section numbers skip no gaps (`0a9b5951` — Helper); Search finds every feature (`76267ed5` — Maggi M22).

### Accessibility
- Screen-reader fixes from the outside audit: Battle & Home heading spacing, Home news heading level (`h4`), chip count contrast (`5.6:1`), "Their Six" Pokémon names and no "pick one of 0", Search `aria-controls` (`5ffd3d03` — Helper).
- My Box HTML5 definition-list nesting fixed (`838734a6` — Maggi M36; test wired in `6d100f78` — HH).
- Contrast fixes verified by automated tests: text never sits on decorative art, night set-card links `5.86:1`, #1 badge `4.74:1`, Reg M-D stamp `4.74:1` day / `5.48:1` night, My Box band label `5.16:1` (`43f6d663`, `bcd1ad71`, `aacd1af9`, `07ac00ad`, `0403b794` — HH).

### Security & Privacy
- **CSP hashes every built page** so the 7 personal tool pages run cleanly without loosening security (`7e507ae4`, `33d85e0d`, `e9417e9c` — HH, from Kip job 78 H-2).
- **No player keys in shipped events file** and automated no-names check runs before the daily data commit (`76267ed5` — Maggi M19).
- **Worker hardening:** Turnstile passes `remoteip` and `/api/count` rate-limits IPv6 by `/64` (`2cdd3af2` / `e3d093e0` — Maggi M24).
- **Practice deploy isolated:** practice deploys can never touch the live database (`76267ed5` — Maggi M21).
- **Promote guard hardened:** a daily data run can only promote to live if the code matches a `main` commit whose full test run passed (`7900601e`, `98851179`, `cd58fb6b` — HH, from Kip job 79 & Maggi M28).

### Data & Score (Behind the Scenes)
- **Outage & stale-date safety:** `update.mjs`, `official.mjs`, `replays.mjs`, `sources.mjs`, and `split-docs.mjs` now time out, retry, keep yesterday's file on failure, never stamp today's date onto stale data, and log skips so `health.mjs` alerts on day 2 (`0b283883` — Maggi M17; `142f85d7`, `4cacee5a` — HH; `d45c4c3c` — Kip job 94; `037ff66a` — Kip job 102).
- **Model & scoring cleanliness:** feature selection/centering computed strictly on the training split (`1c54fbfd` / `e0cca3aa` — Kip job 81); shared `team-x.mjs` helper fixes scoring drift between `model.mjs`, `six.mjs`, `ctr.mjs`, and `scoreboard.mjs` (`009b84e1` / `ca8c2467` — Kip job 80c).
- **Shared build constants:** build scripts read shared constants from `app/shared/` instead of fragile regexes (`349ca9a0` — Maggi M25).
- **Workflow & watchdog tidy-ups:** watchdog fix (`0b283883` — Maggi M16), Windows/macOS screenshot rename (`8d78e9a1` — HH), CI wait trimmed and issue pagination fixed (`cd0f35a2` — Kip job 82; `0f8374f3` — HH).

### Reg M-D Night & Launch Readiness
- **Launch-morning preflight script (`experiments/launch-preflight.mjs`):** one command checks the public build, robots, sitemap, CSP on every page, stray files, and age of every daily data file (`00eb6218` — Kip job 103; `post.json` `ran`/`checked` split in `ffdbf775` — Kip job 107).
- **Health check ready for switch night & Day 15:** fixed 3 false alarms on Reg M-D switch night and Day 15, plus empty official events after a switch (`f622d200` — HH; `174b2a4e` — Kip job 93).
- **Dec 2 balance-patch checks won't block live:** `fields-audit.mjs` and `fields-audit-dec2-test.mjs` accept the Dec 2 patch accuracies from 02:00 UTC and work in shallow CI checkouts (`661239ad` / `2b4eae6f` — Helper; `2f2e2540`, `ed3f7d73` — HH, from Kip job 87).
- **Showdown regeneration tools ready for Dec 2 night:** `experiments/fetch-ps-raw.mjs` fetches raw Showdown files for `gen-info-text.mjs` (`ffdbf775` — Kip job 107), and `gen-move-meta.mjs` outputs stable key order and accepts relative paths (`a3cb5bb3` — Kip job 112).
- **Hard-coded "Reg M-C" labels fixed** across older shared code (`50697d47` — Kip job 106).
- **One agreed night & launch runbook:** reconciled `launch-day-runbook-dec1.md`, `md-start-night-plan.md`, and `runbook-dec2.md` into one verified `THE NIGHT ORDER` (`0855f64f` — Kip job 96; `8115db3c`, `d9f69b4e`, `ae2fc3ed`, `be8384f6` — HH, from Kip jobs 104/105/108).

---

## Items Marked "Not Checked"
- Visual rendering in a live browser for every change above: **not checked on this machine** (per standing rule, no browser runs here; HH and Maggi M30/M31/M35/M36/M40/M49/M57 verified the browser views).
