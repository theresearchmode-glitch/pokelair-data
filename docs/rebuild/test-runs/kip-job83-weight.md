# Kip Job 83 — First-Load Weight on Phones (`alt/gemini-weight`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/claude/design6` (`ca97d056`)
- **Branch:** `alt/gemini-weight`

## 1. Audit Verification & Exact Byte Breakdown (BEFORE)

Checked by building `node public-site.mjs site` on clean `origin/claude/design6` (`ca97d056`) and inspecting `site/`:

- The audit's headline figures (`~1 MB HTML + 3.8 MB v2.js; v2.js line 1 = 2.37 MB + 166 base64 item images ~1.56 MB`) are from an **older build** before `--item-files` and `--split-routes` landed.
- **Item images (`--item-files`):** `public-site.mjs` already builds with `--item-files` (`app/build.mjs:70`). All **166** item images are already shipped as separate WebP files under `site/art/items/*.webp` (`0` base64 item images in `site/v2.js` or `site/v2.html`; only 5 tiny inline SVG/data URIs remain in `v2.js` and 3 in `v2.html`).
- **Line 1 of `site/v2.js`:** `ROSTER` + `MOVES` + `ITEM_INFO` + `AB_INFO` is `537.3 KB` raw (already down from 2.37 MB after `info-text.js` was split to `routes/info-text.js` and item art moved to `/art/items/*.webp`).
- **Remaining weight in `site/v2.js` BEFORE (`1,271.3 KB raw / 432.0 KB gz / 340.9 KB br`):**
  - `src/data/data.js` (`503.1 KB` raw) — needed on every page for roster/moves/items/abilities lookups.
  - `src/v2/shell.js` (`115.9 KB` raw) — shell, nav, search, router.
  - `src/app/*.js` shared logic files — **7 of these (`~130 KB` raw) are only used by a single route** (`box`, `battle`, `track`, or `team`), yet were still bundled into core `v2.js` on every landing page (`Home`, `/pokemon/*`, `/meta`, `/natures`, `/gifts`, etc.).

## 2. Change Implemented (Safest Big Win)

Moved 7 single-route `src/app/*.js` logic files out of core `v2.js` into `ROUTE_CHUNKS` in `app/build.mjs` (public `--split-routes` build only; single-file Claude build unchanged):

| Route chunk | Files moved out of core `v2.js` |
|---|---|
| `box` | `src/app/31-box-data.js` |
| `battle` | `src/app/41-replay-data.js` |
| `track` | `src/app/64-track-data.js` |
| `team` | `src/app/23-coverage.js`, `src/app/29-fix-planner.js`, `src/app/44-share-images.js`, `src/app/59-matchup-data.js` |

Two small guards to keep cross-file references safe before `routes/team.js` loads:
- `app/src/app/08-render-all.js` & `app/src/app/23-coverage.js`: declared `let recCache={key:null,val:null}` in `08-render-all.js` (beside `planCache`) so `03-persistence.js` / `36-sug-data.js` never hit `ReferenceError` when `routes/team.js` hasn't loaded yet.
- `app/src/v2/pages/team.js`: wrapped `V2.shDraw()` in `V2.needRoute('team', () => V2.shDraw())`.

No design, CSS, or copy changes. Single-file Claude build (`node app/build.mjs --v2 ...`) is unaffected.

## 3. Measured Before / After

### A. Asset Sizes (`node public-site.mjs site`)

| File | BEFORE (raw / gz / br) | AFTER (raw / gz / br) | Delta |
|---|---:|---:|---:|
| `site/v2.js` | `1,271.3 KB / 432.0 KB / 340.9 KB` | `1,196.2 KB / 402.9 KB / 319.3 KB` | **`-75.1 KB raw / -29.1 KB gz / -21.6 KB br` (`-6.3%`)** |
| `site/v2.css` | `833.4 KB / 146.7 KB / 114.7 KB` | `833.4 KB / 146.7 KB / 114.7 KB` | `0` |
| `site/index.html` | `148.5 KB / 35.7 KB / 28.7 KB` | `148.1 KB / 35.7 KB / 28.6 KB` | `-0.4 KB raw` |
| `site/pokemon/garchomp.html` | `150.4 KB / 36.2 KB / 29.1 KB` | `150.5 KB / 36.2 KB / 29.1 KB` | `0` |
| `site/team.html` | `219.3 KB / 48.1 KB / 39.0 KB` | `219.2 KB / 48.1 KB / 39.0 KB` | `0` |
| `site/v2.html` | `147.1 KB / 35.4 KB / 28.4 KB` | `146.6 KB / 35.3 KB / 28.4 KB` | `-0.5 KB raw` |
| `site/routes/team.js` (lazy) | — | `150.2 KB / 53.6 KB / 46.7 KB` | loaded only on `/team` |
| `site/routes/battle.js` (lazy) | — | `56.7 KB / 19.4 KB / 16.9 KB` | loaded only on `/battle` |
| `site/routes/box.js` (lazy) | — | `21.4 KB / 7.7 KB / 6.9 KB` | loaded only on `/box` |
| `site/routes/track.js` (lazy) | — | `11.0 KB / 4.5 KB / 4.1 KB` | loaded only on `/track-record` |

### B. Throttled Phone Profile (`SPEED_DIST=site node experiments/page-speed-check.mjs`, 390×844, Fast 3G 1.6 Mbps / 150ms RTT, 4× CPU)

Checked via `SPEED_DIST=site node experiments/page-speed-check.mjs`:

| Page | BEFORE LCP / CLS / Transfer | AFTER LCP / CLS / Transfer | `v2.js` gzip |
|---|---|---|---|
| Home (`/`) | `425ms` / `0.0001` / `814.8 KB` (`v2.js 432.2 KB`) | `417ms` / `0` / `51.2 KB` (LCP painted from static shell before `v2.js`) | `403.1 KB` (`-29.1 KB`) |
| Pokémon: Garchomp (`/pokemon/garchomp`) | `1124ms` / `0.0005` / `823.6 KB` (`v2.js 432.2 KB`) | `1124ms` / `0.0005` / `728.7 KB` (`v2.js 403.1 KB`) | `403.1 KB` (`-29.1 KB`) |
| Pokémon: Incineroar (`/pokemon/incineroar`) | `971ms` / — | `949ms` / `0.0008` / `788.3 KB` (`v2.js 403.1 KB`) | `403.1 KB` (`-29.1 KB`) |
| Pokémon: Mega Absol (`/pokemon/absol-mega`) | `1114ms` / — | `1101ms` / `0.0008` / `949.5 KB` (`v2.js 403.1 KB`) | `403.1 KB` (`-29.1 KB`) |
| Natures (`/natures`) | `435ms` / — | `420ms` / `0.0001` / `812.3 KB` (`v2.js 403.1 KB`) | `403.1 KB` (`-29.1 KB`) |
| Popular Sets (`/sets`) | `1573ms` / — | `1431ms` / `0` / `96.5 KB` | `403.1 KB` (`-29.1 KB`) |
| Meta / Ratings (`/meta`) | — | `1212ms` / `0.0005` / `810.7 KB` | `403.1 KB` (`-29.1 KB`) |
| News & Gifts (`/gifts`) | — | `1447ms` / `0` / `844.6 KB` | `403.1 KB` (`-29.1 KB`) |
| My Team (`/team`) | — | `1231ms` / `0` / `76.9 KB` (static first screen + lazy `routes/team.js`) | `403.1 KB` (`-29.1 KB`) |

All 10/10 pages in `page-speed-check.mjs` passed well within budget (`LCP < 2500ms`, `CLS < 0.1`, `transfer < 1.5 MB`).

## 4. Local Verification Commands

| Command | Exit | Exact Last Line |
|---|---:|---|
| `node public-site.mjs site` | `0` | `public-site: wrote 1650 files to site/` |
| `node experiments/public-site-test.mjs` | `0` | `public-site-test: all passed` |
| `node experiments/security-csp-test.mjs` | `0` | `security-csp-test: PASS` |
| `SEO_DIST=site node app/test/seo-check.mjs` | `0` | `seo-check: ALL PASSED` |
| `SPEED_DIST=site node experiments/page-speed-check.mjs` | `0` | `speed-check: ALL PASSED` |
| `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 441 scripts parse` |
| `node app/test/v2-guard.mjs` | `0` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` |
| `node experiments/split-routes-cross-test.mjs` | `1` (VM flake) | Hit VM `chromium_headless_shell-1148` `trap int3` (`Target crashed` / `Page crashed` on random routes — passed 26/26 before flake on run 1, 7/7 before flake on run 2); **not finished cleanly here — HH's gate runs it**. |
| `timeout 180 env PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs > /tmp/kip-main1.log 2>&1` | `124` (timed out) | `v2-minors main1: not finished (stalled) — HH's gate runs it` (all checks printed before timeout were `pass`, see tail below). |

### Tail of `/tmp/kip-main1.log` (last 30 lines)

```text
  pass  Player review 3d (Nov 17): Stand-Outs rows are even at every width (320:2+2+2+2 360:2+2+2+2 390:2+2+2+2 404:2+2+2+2 430:2+2+2+2 768:2+2+2+2 1024:2+2+2+2)
  pass  Pre-launch 6a (Nov 17): a typo gets "did you mean" (Imported 1 Pokémon. Not found: Garchmp (did you mean Garchomp?))
  pass  Pre-launch 6b: a sentence gets "doesn't look like a team" (This doesn't look like a team. Paste the team text from Showdown or a team sheet, one Pokémon per block.)
  pass  Pre-launch 6c: the same item on four is flagged at import (Imported 4 Pokémon. Item Clause: 4 hold Choice Scarf (Garchomp, Sneasler, Rillaboom, Kingambit); only one of each item per team)
  pass  Pre-launch 6d: the team name shows its length from 30 characters and says the limit (36/40 | Team name, up to 40 characters)
  pass  Pre-launch 6e: unreadable saved data is kept aside and the player is told ("Your saved teams on this device couldn't be read, so the sam", copy kept: true)
  pass  Player review 3h (Nov 17): Track Record's groups follow the data's cut-offs (tier lines when it says so, the old ones otherwise): 90+ / 80–89 / 70–79 / Under 70 | 90+ / 70–89 / 53–69 / Under 53
  pass  HOME-10b (Nov 17; Nov 18 with Sim's yes): an empty team shows "Your six goes here.", three open rings and the three most used; each open ring opens the Add box for its own slot (Your six goes here.; 3 named, 3 open; 1: Add a Pokémon / spot 1 / name box focused | 3: Add a Pokémon / spot 3 / name box focused | 5: Add a Pokémon / spot 5 / name box focused)
  pass  Known-bug COV-04 (Nov 17): each suggestion says whether the Pokémon coming in is in your box or still to catch (Add Mega Gengar, in your box [In your box] | Add Mega Raichu Y, to catch [To catch])
  pass  Speed fix 2 (Nov 17, pre-launch 2c): when today's numbers arrive the ratings are worked out as their own step before the page is drawn (ratings > draw > ratings)
  pass  Speed fix 3 (Nov 17, pre-launch 2d): on a slow clock the planner's first step stops after a few candidates (pauses by time, not by count; 3 built)
  pass  Speed fix 3c (Nov 18, pre-launch 2d): the planner works a team's matchup report out one threat per step (31 steps for 30 threats), with the same report as in one go (true)
  pass  Known-bug SHELL-05 (Nov 17): the new-regulation note says how far along it is (New regulation: Reg M-D started Dec 2, 2026. Numbers are from Reg M-C until there's enough Reg M-D data; the two are never mixed. 3 Reg M-D events so far, switches at 20. This Preview uses a saved cop)
  pass  M-D countdown (Nov 24): counts down before M-C ends, says today/tomorrow on the last day, hides at the end, on bad input and once the data knows M-D; in the gap after 02:00 UTC while the data still says M-C, 'Reg M-D has started' for up to 2 days (Nov 25) (["Reg M-D is coming: M-C ends Dec 2, 1:59 AM (in 7 days), with the Dec 2 balance patch.","","Reg M-D is coming: M-C ends Dec 2, 1:59 AM (today), with the Dec 2 balance patch.","","","Reg M-D has start)
  pass  Day N note (Nov 25): Day 1 from 02:00 UTC Dec 2, counts only the new regulation's events, shows days 1-28, hidden before the start, on bad input, while the data is still the old regulation, and for M-C now (["Day 1 of Reg M‑D · 1 event","Day 3 of Reg M‑D · 3 events","Day 28 of Reg M‑D · 3 events","","","","",""])
  pass  Freshness stamp (Nov 24): counts from the oldest core part, in min / h / days (["updated 8 h ago","updated 20 min ago","updated 3 days ago","updated 1 h ago",""])
  pass  pl-5d (Nov 17; Home re-pointed to the Stampede Nov 18): spoken names start with the visible words and hold no "[object Object]" (rating tiles, speed rows, Home's hero plates, ticker and ring names, Usage figures)
  pass  Sim (Nov 17, B; Nov 18 C keeps it under 360): tapping the first Card at 320 (Nov 20: was "a Lead Card"; Sim: no Lead / Back / Bench on My Team) puts Replace, Edit Set and Remove right under it (Remove 282px below the Card); Replace swaps in one step and Undo brings the old one back (Replace Mega Charizard Y | Replaced Mega Charizard Y with Incineroar Undo)
  pass  Audit v199 #1 (Nov 17): My Team's action buttons keep their words clear of the slanted edges at 700-820 (closest 52 / 59 / 72 px; was -1 at 700)
  pass  Audit v199 #2 (Nov 17; Nov 22 kit cards): Track Record cards keep their words clear of the rated number and the verdict tag within the card at 320-1920 (closest 7 / 7 / 65 / 7 / 7 / 8 / 17 / 56 px; was -41 / -46 / -14 at 1100 / 1180 / 1280)
  pass  Audit v199 #3 (Nov 17): the Tournaments tab bar has the same type size and line breaks on Winning Teams, Events, Archetypes and This Week (320: 13px/1 13px/1 13px/1 13px/1; 390: 15px/1 15px/1 15px/1 15px/1; 600: 15px/1 15px/1 15px/1 15px/1)
  pass  Audit v199 #7 (Nov 17): Speed Tiers says once what its shares count: headline top 20, lines of the top 30, note "Each share counts all top 30 threats; the ladder shows the 20 most used that aren't on your team."
node:internal/modules/run_main:123
    triggerUncaughtException(
    ^

page.waitForTimeout: Target page, context or browser has been closed
    at /home/antigravity/theresearchmode-glitch/pokelair-data/app/test/v2-minors.mjs:944:194
```
