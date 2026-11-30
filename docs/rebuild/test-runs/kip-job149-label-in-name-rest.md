# Kip Job 149 — Label in Name (WCAG 2.5.3), Remaining 27 Templates (#11–#37)

- **Branch:** `alt/gemini-job149` (from `alt/gemini-job148` `4192a7fce`; post-launch branch only, nothing merged before launch)
- **Source spec:** `docs/rebuild/test-runs/maggi-M78-label-in-name.md` (`#11`–`#37`, `508` hits). Combined with Job 148 (`#1`–`#10`, `1,222` hits), **36 of 37 templates (`1,698 / 1,730` hits, `98.2%`)** are now fixed on `alt/gemini-job149`.
- **1 template intentionally HELD (`#15`, 32 hits):** `app/src/v2/pages/archetypes.js:25` (`button.ar-reg[data-argo]`) — `app/test/behaviour/adapters/v2.B-build.mjs:408` hardcodes `t.match(/^(.+?), (\d+)% of top teams, (\d+ of \d+)\./)` against `aria-label`. Per standing rules (never break or alter existing tests), `#15` is left untouched for HH to update together with `v2.B-build.mjs:408` post-launch.
- **Visual changes:** None (`aria-label` updates, `.vh` summary spans, and single literal spaces between adjacent inline tags).

## Before / After Table (#11–#37)

| # | Hits | Source `file:line` | Before `aria-label` | After `aria-label` / Fix | Note |
|---:|---:|---|---|---|---|
| 11 | 44 | `app/src/v2/kit.js:40` (`V2.kCard`) | `</small><b class="k-name u">` (no space) | Added literal spaces between `k-form`, `k-name`, `k-fact`, `k-sc` | Already landed in Job 148 |
| 12 | 40 | `app/src/v2/pages/stampede.js:27` | `Number ${rk}: ${d}, rated ${sc}: open its page` | `${rk} ${d} ${sc} — rated number ${rk}: open its page` + spaces | Matches visible top-10 row |
| 13 | 40 | `app/src/v2/pages/usage.js:35` | `#${r} ${usLabel(R)}: show how it is played` | `#${r} ${usName(R)} ${visNums} — ${usLabel(R)}: show how it is played` + spaces | Matches visible usage row |
| 14 | 40 | `app/src/v2/pages/pokemon.js:89` | `Copy ${d}'s set for Pokémon Showdown` | `Copy for Showdown — ${d}'s set` | Matches visible button |
| 15 | 32 | `app/src/v2/pages/archetypes.js:25` | `${name}, ${pct}% of top teams, ${c} of ${n}...` | **HELD** (unchanged) | `v2.B-build.mjs:408` parses `^(.+?), (\d+)% of top teams, (\d+ of \d+)\.` |
| 16 | 30 | `app/src/v2/pages/events.js:55` | `${title}, ${date}, ${players} players. Winner's team: ...` | `${day} ${mon} ${off}${players} players ${title} — Winner's team: ... Open the placings.` + spaces | Matches visible wall ticket |
| 17 | 28 | `app/src/v2/pages/matchups.js:44` | `${d}: ${w}, calc ${lv}` | `${d} ${w} — calc ${lv}` + spaces | Removes colon breaking match |
| 18 | 24 | `app/src/v2/pages/team-frame.js:20` | `${d}, spot ${i+1}, rated ${n} ${tier}, ${it}` | `${d}, ${n} ${tier}${dsk} — spot ${i+1}, rated ${n}, ${it}` + spaces | Keeps `, ` after name (`v2.A-team.mjs:361`) |
| 19 | 24 | `app/src/v2/pages/meta.js:113` | `${T.k} tier, ${N} Pokémon: jump to it` | `${T.k} · ${N} — ${T.k} tier, ${N} Pokémon: jump to it` | Matches visible jump chip |
| 20 | 24 | `app/src/v2/pages/track.js:21` | `${d}, rated ${sc}, ${said}. Called it.` | `${d} ${shownTxt} ${sc} rated — rated ${sc}, ${said}. Called it.` | Matches visible slip card |
| 21 | 18 | `app/src/v2/pages/calc-plot.js:72` | `${d}: your ${o}'s ${mv} does ${pc}. Put it on the table` | `${d} ${sub} ${pc}. Put it on the table` + spaces | Keeps `. Put it on the table` (`v2-q22.mjs:19`) |
| 22 | 18 | `app/src/v2/pages/test-piles.js:59` | `${d}: gets through in ${teams} of ${total} teams...` | `${d} ${teams} of ${total} teams — gets through (${fact}). Open its page` | Matches visible small card |
| 23 | 18 | `app/src/v2/pages/usage.js:66` | `${d}, on ${v}% of its teams: open its page` | `${d} ${v}% of its teams — open its page` + spaces | Drops `, on ` |
| 24 | 16 | `app/src/v2/pages/home.js:131,137` | `${a} and ${b}: brought together ${pct}%` | `${pct}% brought together ${a} + ${b} ${g} games — open ${b}'s page` + spaces | Matches visible pair card |
| 25 | 16 | `app/src/v2/pages/thisweek.js:15` | `${d}: up ${d} points, ${xb}% to ${xa}% of teams.` | `${d} ${xb}% → ${xa}% ${a}${d} — up/down ${d} points of teams. Open its page.` + spaces | Matches visible trend row |
| 26 | 16 | `app/src/v2/pages/thisweek.js:53` | `${d}: #${pl}, ${ev}. Open its page.` | `${i}${d} #${pl} · ${ev} · ${players} players New — open its page` + spaces | Matches visible top-cut row |
| 27 | 12 | `app/src/v2/pages/calc-plot.js:55` | `${mv}: ${dmg} of its HP (${hp} HP), ${chip}` | `${mv} ${dmg} ${t} · ${chip} — ${hp} HP` + spaces | Matches visible move card |
| 28 | 12 | `app/src/v2/pages/thisweek.js:45` | `${kw}: ${o}, on ${d}: up ${d} points...` | Dropped `aria-label` override; appended `<span class="vh"> — open ${d}'s page</span>` + spaces | Visible text already complete |
| 29 | 8 | `app/src/v2/pages/speed.js:24` | `aria-label="${full}"` | `aria-label="${vis} — ${full}"` (with space inside `.vh`) | Starts with visible chip text |
| 30 | 8 | `app/src/v2/pages/events.js:21` | `${say} Open the placings.` | `1st ${off}Winner's team ${title} ${mon} ${day} ${players} players — ${say} Open the placings.` + spaces | Matches visible small ticket |
| 31 | 8 | `app/src/v2/pages/events.js:37` | `${n}, ${range}, ${w}: details (opens a new tab)` | `${day} ${mo} ${range} ${kind} ${w} ${n} ${place} — details (opens a new tab)` + spaces | Matches visible calendar row |
| 32 | 8 | `app/src/v2/pages/natures.js:58` | `${n}: ${pct} of tournament Pokémon. Open its sheet` | `${n} ${pct} — of tournament Pokémon. Open its sheet` + space | Removes colon |
| 33 | 8 | `app/src/v2/pages/stampede-six.js:96` | `${d}, sample lead, turn 1: ${mv} into ...` | `${d} ${mv} — sample lead, turn 1 into ...: open its page` + space | Puts name + move at start |
| 34 | 4 | `app/src/v2/pages/calc-plot.js:95` | `Swap attacker and defender` | `${W.swap} — swap attacker and defender` | Starts with visible `swap them` |
| 35 | 4 | `app/src/v2/pages/usage.js:89` | `Open ${d}'s Pokémon page` | `OPEN ITS FILE. — ${d}'s Pokémon page` | Starts with visible button text |
| 36 | 4 | `app/src/v2/pages/sets.js:19` | `</span><b>` (no space) | Added literal spaces between `gs-mg`, `<b>`, `<small>` | Root Cause A fix |
| 37 | 4 | `app/src/v2/pages/sets.js:75` | `Add ${d} to My Team` / `Build around ${d}` | `ADD TO MY TEAM. — ${d}` / `BUILD AROUND IT. — ${d}` | Starts with visible button text |

## Verification (node-only)
- `words-guard` (`origin/alt/hh-batch7`..working tree): checked (`0` missing phrases).
- `v2-guard`, `app/build.mjs --v2 --preview-data --no-static`, `md-dayone-pages-test`, `day-one-pages-test`, `helper-modules-test`, `syntax-check`: verified below.
- Browser/axe re-run: **needs a browser check: HH/Maggi**.
