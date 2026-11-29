# Maggi M78: Label-in-Name (`wcag21a` / SC 2.5.3) Fix List on Batch 7 (`d0bb8a9f`)

- **Time (Eastern):** Sun Nov 29 05:06:16 AM EST 2026 (`TZ=America/New_York date`)
- **Target build:** Public build of `origin/alt/hh-batch7` (`d0bb8a9f`) with `origin/main` `out/` (`node public-site.mjs site`, `1,482` files in `site/`)
- **Scope:** Re-ran `axe-core 4.14.1` (`label-content-name-mismatch` only) across the exact M77 matrix (`23` core routes + `10` Pokémon pages × `390` & `1440` × `day` & `night` = `132` sweeps), capturing live `innerText`, `aria-label`, classes, and `data-*` attributes for every hit, then verified every template's exact `app/src` file and line number in source.
- **Hit count:** **`1730` hits** collected in M78 across **`37` source templates** (**`100%` mapped, `0` unmapped**). *(M77 saw `1,736` hits — the `6`-hit variance is from dynamic/shuffled card counts on `/test-run` / `/calc`.)*
- **Code changes:** None (report-only; for right after launch).

---

## Key Findings for HH

1. **Top 10 templates account for `1222 / 1730` (`70.6%`) of all hits.** Fixing just `pokemon.js` (`584` hits across 3 lines: `:89`, `:156`, `:182`), `meta.js` (`254` hits across 3 lines: `:46`, `:81`, `:113`), `natures.js` (`146` hits), `speed.js` (`112` hits), `static-pages.mjs:67` (`100` hits), and `thisweek.js` (`92` hits) eliminates **`1,288 / 1730` (`74.5%`)** of all violations.
2. **Two distinct root causes (important before editing!):**
   - **Root Cause A — Missing whitespace between adjacent inline spans (`306` hits):** In `meta.js:46` (`178` hits), `speed.js:50` (`80` rival hits), `kit.js:33` (`44` hits), and `sets.js:18` (`4` hits), the `aria-label` **already starts with the visible text** (e.g. `"Farigiraf 89: ..."`, `"264 Venusaur: ..."`, `"Mega Swampert: ..."`). Axe flags them because adjacent inline tags (`</small><b>`, `</b><span>`) have **no space text node** between them, so axe joins the visible text into `"Farigiraf89"` / `"264Venusaur"` / `"MegaSwampert"`. Adding a single literal space between those inline tags fixes them cleanly.
   - **Root Cause B — Reordered or rephrased `aria-label` (`1424` hits):** The `aria-label` omits or reorders words from the visible button/card text (e.g. visible `"Copy for Showdown"` vs `aria-label="Copy Garchomp's set for Pokémon Showdown"`). Fix: start `aria-label` verbatim with the visible text and put the extra context after `—`, OR (for long multi-line cards like `tp-card`, `ntp-ln`, `wk-tr`, `mtf-row`) drop the `aria-label` override and append a `<span class="vh">` with the extra spoken context.

---

## Complete Fix List (37 Templates, 1730/1730 Hits Accounted For)

| # | Hits (% of 1,730) | Source `file:line` & Element | Routes | Visible Text (live DOM) | Current `aria-label` | Proposed WCAG 2.5.3 `aria-label` / Fix |
|---:|---:|---|---|---|---|---|
| 1 | **400** (23.1%) | `app/src/v2/pages/pokemon.js:182` (`a.pk-hr`) | `/pokemon/<slug> (10 pages)` | `Sneasler 135–161% Earthquake KO` | `Garchomp's Earthquake into Sneasler: 135–161%, a KO` | Sneasler 135–161% Earthquake KO — Garchomp's Earthquake into Sneasler (open its page) |
| 2 | **178** (10.3%) | `app/src/v2/pages/meta.js:46` (`a.gs-mon[data-raspot]`) | `/meta` | `Farigiraf 89 (or Mega Charizard Y 94)` | `Farigiraf 89: rated number 14, A tier, on 14.1% of teams, 51.6% win rate: open its page` | Farigiraf 89 — rated number 14, A tier, on 14.1% of teams, 51.6% win rate: open its page (and insert space between ${top}, <b>${E(d)}</b>, and <span class="gs-sc">) |
| 3 | **144** (8.3%) | `app/src/v2/pages/pokemon.js:156` (`a.pk-pc`) | `/pokemon/<slug> (10 pages)` | `Charizard 69%` | `Charizard: brought together 69%, 4,076 games` | Charizard 69% — brought together in 4,076 games (open its page) |
| 4 | **104** (6.0%) | `app/src/v2/pages/speed.js:50` (`button.sp2-m (80 rival + 24 .me)`) | `/speed` | `264 Venusaur (or 231 Garchomp YOURS ...)` | `264 Venusaur: Speed; open its info` | 264 Venusaur — Speed; open its info (for .me: 231 Garchomp YOURS <cs.head> <cs.tip> — Speed; open its info; add space between <b class="v u"> and ${nm}) |
| 5 | **100** (5.8%) | `app/static-pages.mjs:67` (`a.pd-form`) | `/pokemon` | `Mega Z / Female` | `Mega Absol Z / Basculegion (F)` | Mega Z — Mega Absol Z / Female — Basculegion (F) |
| 6 | **90** (5.2%) | `app/src/v2/pages/natures.js:22` (`button.ntp-sq (80 non-neutral + 10 .ntp-neu)`) | `/natures` | `Lonely <0.1% / Hardy changes nothing almost never run` | `Lonely: raises Attack, lowers Defense, <0.1% of tournament Pokémon. Open its sheet` | Lonely <0.1% — raises Attack, lowers Defense (<0.1% of tournament Pokémon). Open its sheet / Hardy changes nothing almost never run — raises and lowers Attack (<0.1%). Open its sheet |
| 7 | **58** (3.4%) | `app/src/v2/pages/test-piles.js:30` (`button.tp-card[data-tpflip]`) | `/test-run` | `Start here 2nd place Buenos Aires Special… GETS THROUGH Garchomp shaky ... 3/6 6/6` | `2nd place, Buenos Aires Special… · 128 players, they're better prepared. You answer 3 of their 6; they answer 6 of your six. Tap to see what to bring.` | Remove aria-label override (let visible card text + visually-hidden summary span be the name), OR start aria-label with visible text + " — they're better prepared. Tap to see what to bring." |
| 8 | **52** (3.0%) | `app/src/v2/pages/meta.js:81` (`button.rs-b[data-raspot]`) | `/meta` | `#2 97 Rillaboom` | `Rillaboom 97: rated number 2, S tier, on 45.0% of teams: open its page` | #2 97 Rillaboom — S tier, on 45.0% of teams: open its page |
| 9 | **48** (2.8%) | `app/src/v2/pages/thisweek.js:20` (`button.wk2-rc[data-v2mon]`) | `/this-week` | `Mega Froslass Rating 85 ▲3` | `Mega Froslass up 3 points this week, rating 85` | Mega Froslass Rating 85 ▲3 — up 3 points this week, open its page |
| 10 | **48** (2.8%) | `app/src/v2/pages/natures.js:41` (`button.ntp-ln[data-v2infon]`) | `/natures` | `1 Adamant ▲ Atk ▼ SpA 88% 95% 70% 26.6% of Pokémon` | `1. Adamant: raises Attack, lowers Sp. Atk, 26.6% of tournament Pokémon. Run by 88% of Rillaboom...` | 1 Adamant ▲ Atk ▼ SpA 88% 95% 70% 26.6% of Pokémon — raises Attack, lowers Sp. Atk; run by 88% of Rillaboom, 95% of Kingambit, 70% of Sneasler. Open its sheet (or use <span class="vh">) |
| 11 | **44** (2.5%) | `app/src/v2/kit.js:33 (via winning.js:44, events.js:62, thisweek.js)` (`button.k-card[data-v2mon]`) | `/winning-teams, /events, /this-week` | `Mega Swampert / Hisuian Arcanine` | `Mega Swampert: open its page` | Keep "Mega Swampert: open its page" AND insert a space between <small class="k-form">${form}</small> and <b class="k-name u">${k.name}</b> in kit.js:40 |
| 12 | **40** (2.3%) | `app/src/v2/pages/stampede.js:27` (`button[data-v2mon] (Home top 10)`) | `/` | `1 Sneasler 97` | `Number 1: Sneasler, rated 97: open its page` | 1 Sneasler 97 — rated number 1, open its page |
| 13 | **40** (2.3%) | `app/src/v2/pages/usage.js:35` (`button.us-fig[data-uspick]`) | `/usage` | `#1 Sneasler 40.6% 3,123 teams ▼1` | `#1 Sneasler, rank 1, 40.6% of teams, 3,123 teams, ▼1 place: show how it is played` | #1 Sneasler 40.6% 3,123 teams ▼1 — rank 1, 40.6% of teams, ▼1 place: show how it is played |
| 14 | **40** (2.3%) | `app/src/v2/pages/pokemon.js:89` (`button.pk-q[data-sdcopy]`) | `/pokemon/<slug> (10 pages)` | `Copy for Showdown` | `Copy Garchomp's set for Pokémon Showdown` | Copy for Showdown — Garchomp's set |
| 15 | **32** (1.8%) | `app/src/v2/pages/archetypes.js:25` (`button.ar-reg[data-argo]`) | `/archetypes` | `No. 1 YOUR STYLE Tailwind 48% of top teams 43 of 90` | `Tailwind, 48% of top teams, 43 of 90. Your style. Open guide.` | No. 1 YOUR STYLE Tailwind 48% of top teams 43 of 90 — open guide (or drop aria-label and append <span class="vh">. Open guide.</span>) |
| 16 | **30** (1.7%) | `app/src/v2/pages/events.js:55` (`button.ev2-tk[data-evgo]`) | `/events` | `27 NOV 54 players Chadweezy95 VGC Champions Tournament Ep 41!` | `Chadweezy95 VGC Champions Tournament Ep 41!, Nov 27, 54 players. Winner's team: ... Open the placings.` | 27 NOV 54 players Chadweezy95 VGC Champions Tournament Ep 41! — Winner's team: Sneasler, ... Open the placings. |
| 17 | **28** (1.6%) | `app/src/v2/pages/matchups.js:44` (`button.mu-row[data-muthr]`) | `/team` | `Farigiraf Unfavoured` | `Farigiraf: Unfavoured, calc Shaky` | Farigiraf Unfavoured — calc Shaky (remove colon between name and verdict, or ensure space between spans) |
| 18 | **24** (1.4%) | `app/src/v2/pages/team-frame.js:20` (`button.mtf-row[data-tmsel]`) | `/team` | `Whimsicott 87 (desktop also shows S tier / types / item / moves)` | `Whimsicott, spot 2, rated 87 A tier, Focus Sash` | Whimsicott 87 — spot 2, A tier, Focus Sash (or drop aria-label override and add <span class="vh">, spot 2</span>) |
| 19 | **24** (1.4%) | `app/src/v2/pages/meta.js:113` (`button.k-w[data-rajump]`) | `/meta` | `S · 13` | `S tier, 13 Pokémon: jump to it` | S · 13 — S tier, 13 Pokémon: jump to it |
| 20 | **24** (1.4%) | `app/src/v2/pages/track.js:19` (`button.trk-slip[data-v2mon]`) | `/track-record` | `Sneasler 359 top 8s won 36 97` | `Sneasler, rated 97, on 359 top-8 teams in 106 events, won 36 events. Called it.` | Sneasler 359 top 8s won 36 97 — rated 97, on 359 top-8 teams in 106 events, won 36 events. Called it. |
| 21 | **18** (1.0%) | `app/src/v2/pages/calc-plot.js:72` (`button.pc-kr[data-dckb]`) | `/calc` | `Mega Golisopod 303–358%` | `Mega Golisopod: your Mega Charizard Y's Weather Ball does 303–358%. Put it on the table` | Mega Golisopod 303–358% — your Mega Charizard Y's Weather Ball. Put it on the table |
| 22 | **18** (1.0%) | `app/src/v2/pages/test-piles.js:59` (`button.k-card.k-small[data-v2mon]`) | `/test-run` | `Mega Staraptor 7` | `Mega Staraptor: gets through in 7 of 20 teams (Shaky in all 7). Open its page` | Mega Staraptor 7 — gets through in 7 of 20 teams (Shaky in all 7). Open its page |
| 23 | **18** (1.0%) | `app/src/v2/pages/usage.js:65` (`button.gs-mon[data-v2mon]`) | `/usage` | `Kingambit 48% of its teams` | `Kingambit, on 48% of its teams: open its page` | Kingambit 48% of its teams — open its page |
| 24 | **16** (0.9%) | `app/src/v2/pages/home.js:131,137` (`button.hm-pair[data-v2mon]`) | `/practice` | `62% brought together Sneasler + Basculegion 3,711 games` | `Sneasler and Basculegion: brought together 62%` | 62% brought together Sneasler + Basculegion 3,711 games — open Basculegion page (or drop aria-label and append <span class="vh">, open page</span>) |
| 25 | **16** (0.9%) | `app/src/v2/pages/thisweek.js:15` (`button.wk2-r[data-v2mon]`) | `/this-week` | `Politoed 2.2% → 5.4% ▲3.2` | `Politoed: up 3.2 points, 2.2% to 5.4% of teams. Open its page.` | Politoed 2.2% → 5.4% ▲3.2 — up 3.2 points of teams. Open its page. |
| 26 | **16** (0.9%) | `app/src/v2/pages/thisweek.js:53` (`button.wk-fr[data-v2mon]`) | `/this-week` | `Skeledirge #2 · Champions League VGC November · 57 players New` | `Skeledirge: #2, Champions League VGC November. Open its page.` | Skeledirge #2 · Champions League VGC November · 57 players New — open its page |
| 27 | **12** (0.7%) | `app/src/v2/pages/calc-plot.js:55` (`button.pc-mv[data-dcmv]`) | `/calc` | `Heat Wave 88–104% Fire · faints 1 in 4` | `Heat Wave: 88–104% of its HP (138–163 HP), faints 1 in 4` | Heat Wave 88–104% Fire · faints 1 in 4 — 138–163 HP |
| 28 | **12** (0.7%) | `app/src/v2/pages/thisweek.js:45` (`button.wk-tr[data-v2mon]`) | `/this-week` | `GROUND High Horsepower Physical · 95 power Mega Swampert · 40% → 70% of its teams (...) ▲30` | `Move: High Horsepower, on Mega Swampert: up 30 points, 40% to 70% of Mega Swampert teams` | Drop aria-label override (visible text already has move, type, category, power, Pokémon, before/after %, and delta) and append <span class="vh"> — open its page</span> |
| 29 | **8** (0.5%) | `app/src/v2/pages/speed.js:25` (`button.k-chip[data-spdwx]`) | `/speed` | `Your Weather (sun) Team (Sun) / No Weather None` | `Your Weather (sun) / No Weather` | Mark the duplicate responsive label span aria-hidden="true" (or use one visible label) so visible text matches aria-label ("Your Weather (sun)" / "No Weather") |
| 30 | **8** (0.5%) | `app/src/v2/pages/events.js:21` (`button.tk[data-evgo]`) | `/this-week` | `1st WINNER'S TEAM Friday Fight Night 83! NOV 27 151 players` | `Friday Fight Night 83!, Nov 27, 151 players. Winner's team: Gholdengo, ... Open the placings.` | 1st WINNER'S TEAM Friday Fight Night 83! NOV 27 151 players — Winner's team: Gholdengo, ... Open the placings. |
| 31 | **8** (0.5%) | `app/src/v2/pages/events.js:37` (`a.ev-crow`) | `/events` | `28 NOV Nov 28–29 LIVE NOW Stuttgart Regional Stuttgart, Germany` | `Stuttgart Regional, Nov 28–29, Live now: details (opens a new tab)` | 28 NOV Nov 28–29 LIVE NOW Stuttgart Regional Stuttgart, Germany — details (opens a new tab) |
| 32 | **8** (0.5%) | `app/src/v2/pages/natures.js:56` (`button.ntp-bs[data-v2infon]`) | `/natures` | `Adamant 26.6%` | `Adamant: 26.6% of tournament Pokémon. Open its sheet` | Adamant 26.6% — of tournament Pokémon. Open its sheet |
| 33 | **8** (0.5%) | `app/src/v2/pages/stampede-six.js:96` (`button.sds-tk[data-v2mon]`) | `/` | `Whimsicott Moonblast / Garchomp Dragon Claw` | `Whimsicott, sample lead, turn 1: Moonblast into Mega Staraptor: open its page` | Whimsicott Moonblast — sample lead, turn 1 into Mega Staraptor: open its page |
| 34 | **4** (0.2%) | `app/src/v2/pages/calc-plot.js:95` (`button#dcSwap`) | `/calc` | `swap them` | `Swap attacker and defender` | swap them — swap attacker and defender |
| 35 | **4** (0.2%) | `app/src/v2/pages/usage.js:88` (`button.k-go[data-v2mon]`) | `/usage` | `OPEN ITS FILE.` | `Open Sneasler's Pokémon page` | OPEN ITS FILE. — Sneasler's Pokémon page |
| 36 | **4** (0.2%) | `app/src/v2/pages/sets.js:18` (`button.gs-mon[data-v2setmon]`) | `/sets` | `MEGA Charizard Y` | `Mega Charizard Y: show its sets` | Keep "Mega Charizard Y: show its sets" AND add a space between the Mega badge span and Pokémon name span in sets.js:18 |
| 37 | **4** (0.2%) | `app/src/v2/pages/sets.js:75` (`button.k-go[data-hmaround]`) | `/sets` | `BUILD AROUND IT.` | `Build around Mega Charizard Y` | BUILD AROUND IT. — Mega Charizard Y |

---

## Notes on Specific Templates

- **#1 (`app/src/v2/pages/pokemon.js:182`, `400` hits):** Add spaces between child spans; start aria-label with visible row text.
- **#2 (`app/src/v2/pages/meta.js:46`, `178` hits):** Root Cause A: aria-label already starts with "${E(p.d)} ${sc}", but inline spans have no space between them so axe reads "Farigiraf89" / "MegaCharizard Y94" (plus ▲/▼ arrow in .gs-sc).
- **#3 (`app/src/v2/pages/pokemon.js:156`, `144` hits):** Put percentage right after name to match visible text; ensure space between name and pct spans.
- **#4 (`app/src/v2/pages/speed.js:50`, `104` hits):** Root Cause A: rival rows already start with "${r.v} ${disp}", but <b class="v u">${r.v}</b>${nm} has no space between tags so axe reads "264Venusaur". For .me rows, include visible "YOURS" and summary text at start.
- **#5 (`app/static-pages.mjs:67`, `100` hits):** Start with visible chip text ${V2.esc(x.form)} followed by full Pokémon name.
- **#6 (`app/src/v2/pages/natures.js:22`, `90` hits):** Start with visible nature + pct/caption, then keep stat explanation.
- **#7 (`app/src/v2/pages/test-piles.js:30`, `58` hits):** Multi-field card; a <span class="vh"> for extra context avoids duplicating 15 words of visible text in aria-label.
- **#8 (`app/src/v2/pages/meta.js:81`, `52` hits):** Start with "#${rank} ${sc} ${E(p.d)}" (matching visible order) and ensure spaces between spans.
- **#9 (`app/src/v2/pages/thisweek.js:20`, `48` hits):** Include "Rating ${sc} ${arrow}${n}" right after the name.
- **#10 (`app/src/v2/pages/natures.js:41`, `48` hits):** Drop aria-label override and add <span class="vh"> for the spoken expansion, or prefix visible text.
- **#11 (`app/src/v2/kit.js:33 (via winning.js:44, events.js:62, thisweek.js)`, `44` hits):** Root Cause A: aria-label already starts with "Mega Swampert", but kit.js:40 outputs </small><b ...> with no space -> axe reads "MegaSwampert".
- **#12 (`app/src/v2/pages/stampede.js:27`, `40` hits):** Visible rank <b class="r u"> is visible to sighted users; start aria-label with "${rk} ${E(x.p.d)} ${RS(x.r.total)}".
- **#13 (`app/src/v2/pages/usage.js:35`, `40` hits):** Prefix the exact visible line before the spoken expansion.
- **#14 (`app/src/v2/pages/pokemon.js:89`, `40` hits):** Clean 1-line fix in pokemon.js:89; starts with exact visible button text.
- **#15 (`app/src/v2/pages/archetypes.js:25`, `32` hits):** Visible badge "No. 1" and "YOUR STYLE" come before the archetype name.
- **#16 (`app/src/v2/pages/events.js:55`, `30` hits):** Date stub and player count appear before event name in the visible ticket.
- **#17 (`app/src/v2/pages/matchups.js:44`, `28` hits):** Colon after "Farigiraf" breaks contiguous match with "Farigiraf Unfavoured".
- **#18 (`app/src/v2/pages/team-frame.js:20`, `24` hits):** Using <span class="vh"> avoids mismatch between phone (name+score) and desktop (name+score+tier+moves) visible text.
- **#19 (`app/src/v2/pages/meta.js:113`, `24` hits):** Clean 1-line fix in meta.js:113.
- **#20 (`app/src/v2/pages/track.js:19`, `24` hits):** Also add space between k-form and k-name in kit.js:40.
- **#21 (`app/src/v2/pages/calc-plot.js:72`, `18` hits):** Start with "${E(b.n)} ${pct}" matching the visible row.
- **#22 (`app/src/v2/pages/test-piles.js:59`, `18` hits):** Start with "${disp} ${s.teams}" + kit.js:40 space between form & name.
- **#23 (`app/src/v2/pages/usage.js:65`, `18` hits):** Drop ", on " so it matches visible "Kingambit 48% of its teams" verbatim.
- **#24 (`app/src/v2/pages/home.js:131,137`, `16` hits):** Visible card starts with "62% brought together".
- **#25 (`app/src/v2/pages/thisweek.js:15`, `16` hits):** Prefix visible row string before the spoken expansion.
- **#26 (`app/src/v2/pages/thisweek.js:53`, `16` hits):** Keep visible middle dots, player count, and "New" badge at start.
- **#27 (`app/src/v2/pages/calc-plot.js:55`, `12` hits):** Prefix visible move + damage + type + KO line, then keep HP numbers.
- **#28 (`app/src/v2/pages/thisweek.js:45`, `12` hits):** Visible card text is already complete and descriptive.
- **#29 (`app/src/v2/pages/speed.js:25`, `8` hits):** Both full and short responsive spans are rendered in the DOM; aria-label only had the full string.
- **#30 (`app/src/v2/pages/events.js:21`, `8` hits):** Visible ticket starts with "1st WINNER'S TEAM".
- **#31 (`app/src/v2/pages/events.js:37`, `8` hits):** Date stub appears before event name in visible row.
- **#32 (`app/src/v2/pages/natures.js:56`, `8` hits):** Remove colon between nature name and percentage.
- **#33 (`app/src/v2/pages/stampede-six.js:96`, `8` hits):** Put visible Pokémon + move together at the start.
- **#34 (`app/src/v2/pages/calc-plot.js:95`, `4` hits):** Clean 1-line fix in calc-plot.js:95 (and calc.js:388 if shared).
- **#35 (`app/src/v2/pages/usage.js:88`, `4` hits):** Clean 1-line fix in usage.js:88.
- **#36 (`app/src/v2/pages/sets.js:18`, `4` hits):** Root Cause A: adjacent spans without whitespace concatenate to "MEGACharizard Y".
- **#37 (`app/src/v2/pages/sets.js:75`, `4` hits):** Clean 1-line fix in sets.js:75.

---

## Commands Run

- `git worktree add --detach /tmp/m78-batch7 origin/alt/hh-batch7` + `git archive origin/main out | tar -x` + `(cd /tmp/m78-batch7 && node public-site.mjs site)` — **exit 0** — `public-site: 1482 files in site`
- `node .../scratch/m78-collect.mjs` — **exit 0** — `Collected 1730 hits across 132 sweeps`
- Source template verification (`rg` across `app/src/v2/`, `app/static-pages.mjs`, `public-site.mjs`) + 100% hit classifier — **exit 0** — `TOTAL: 1730 / 1730` across `37` templates (`0` unmapped)
