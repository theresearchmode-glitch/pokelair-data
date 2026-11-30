# Kip Job 148 — Label in Name (WCAG 2.5.3), Top 10 Templates from Maggi M78

- **Branch:** `alt/gemini-job148` (from `origin/alt/hh-batch7` `2572db5da`; branch-only for post-launch, nothing merged before launch)
- **Source spec:** `docs/rebuild/test-runs/maggi-M78-label-in-name.md` on `origin/alt/maggi-m78-label-in-name` (Top 10 templates = `1,222 / 1,730` hits, `70.6%`; plus `app/src/v2/kit.js:40` inline space used by `#3 pokemon.js:156` and `#11`, adding `44` more Root Cause A hits = `1,266 / 1,730`, `73.2%`).
- **Visual changes:** None (only `aria-label`, `aria-hidden` + `.vh`, and single literal whitespace between adjacent inline HTML tags).

## Before / After Table (Top 10 Templates + `kit.js:40`)

| # | M78 Hits | Source `file:line` | Before `aria-label` (or markup) | After `aria-label` (or markup) | Test-safety note |
|---:|---:|---|---|---|---|
| 1 | 400 | `app/src/v2/pages/pokemon.js:182-183` (`a.pk-hr`) | `${hunt ? `${d}'s ${b.mv} into ${p.d}` : `${p.d}'s ${b.mv} into ${d}`}: ${lo}–${hi}%${ko ? ', a KO' : ...}` (no spaces between `<b>`/`<small>`/`<span>`) | `${d} ${lo}–${hi}% ${b.mv}${ko ? ' KO' : likely ? ' Likely' : maybe ? ' Maybe' : ''} — ${hunt ? ... : ...} (open its page)` + spaces between inline tags | Starts verbatim with visible row text |
| 2 | 178 | `app/src/v2/pages/meta.js:46-48` (`a.gs-mon`) | `${p.d} ${sc}: rated...` (no spaces between `${top}`, `<b>`, `<span class="gs-sc">`) | `${mrank ? '#' + mrank + ' ' + d : p.d} ${sc}${mv ? ' ▲/▼N' : ''} — rated..., ${T.k} tier...: open its page` + spaces between inline tags | Keeps `${T.k} tier` (`v2-today.mjs:105`) |
| 3 | 144 | `app/src/v2/pages/pokemon.js:156` (`a.pk-pc`) + `kit.js:40` | `${disp}: brought together ${pct}, ${games} games` (`kit.js:40` had no spaces between `k-form`/`k-name`/`k-fact`/`k-sc`) | `${disp} ${pct} — brought together in ${games} games (open its page)` + spaces between inline tags in `kit.js:40` | Also fixes `#11` (`kit.js:33`, 44 hits) |
| 4 | 104 | `app/src/v2/pages/speed.js:48-50` (`button.sp2-m`) | `${r.v} ${disp}: Speed${r.me ? ', yours' : ''}${tie ? ', a tie' : ''}...` (no space between `<b class="v u">` and `${nm}`) | Rival: `${r.v} ${disp}${tie ? ', Tie' : ''}: Speed; open its info`; `.me`: `${r.v} ${disp}, Yours${tie ? ', Tie' : ''}${cs ? ' ' + cs.head + ' ' + cs.tip : ''}: Speed; open its info` + spaces between tags | Keeps `,` / `:` right after name so `v2.C-battle.mjs:147` (`split(/[,:]/)[0]`) still returns exact Pokémon name |
| 5 | 100 | `app/static-pages.mjs:67` (`a.pd-form`) | `${V2.disp(x.n)}` | `${x.form} — ${V2.disp(x.n)}` | Starts verbatim with visible chip text |
| 6 | 90 | `app/src/v2/pages/natures.js:24,29-31` (`button.ntp-sq`) | Neutral: `${n}: raises and lowers ${S[up]}, so it changes nothing...`; Non-neutral: `${n}: raises ${S[up]}, lowers ${S[dn]}...` (no spaces between `<b>`/`<em>`/`<small>`) | Neutral: `${n} changes nothing ${neuSmall} — raises and lowers ${S[up]}...`; Non-neutral: `${n} ${pct} ${sub} — raises ${S[up]}, lowers ${S[dn]}...` + spaces between tags | Starts verbatim with visible square text |
| 7 | 58 | `app/src/v2/pages/test-piles.js:30-33` (`button.tp-card`) | `aria-label="${place}, ${ev}, ${word}..."` overriding `aria-hidden="true"` visible spans | Dropped `aria-label` override; removed `aria-hidden="true"` from `.dr-id`/`.dr-thru`/`.dr-sc` (with spaces) and appended `<span class="vh"> — ${word}...</span>` | `v2-minors.mjs:483` queries `.tp-card[aria-label]` (0 bad labels) |
| 8 | 52 | `app/src/v2/pages/meta.js:81` (`button.rs-b`) | `${p.d} ${sc}: rated number ${rank}, S tier...` (no spaces between `.rs-rk`/`.rs-mv`/`.rs-sc`/`.rs-nm`) | `#${rank}${mv ? ' ▲/▼N' : ''} ${sc} ${p.d} — S tier...: open its page` + spaces between spans | Matches visible stair order |
| 9 | 48 | `app/src/v2/pages/thisweek.js:20` (`button.wk2-rc`) | `${disp} ${up ? 'up' : 'down'} ${n} point(s) this week, rating ${w.r}` (no spaces between `<b>`/`<small>`/`<b>`) | `${disp} Rating ${w.r} ${up ? '▲' : '▼'}${n} — ${up ? 'up' : 'down'} ${n} point(s) this week, rating ${w.r}` + spaces between tags | Keeps trailing ` (up|down) \d+ points? this week, rating \d+$` (`v2-minors.mjs:607`) |
| 10 | 48 | `app/src/v2/pages/natures.js:40-44` (`button.ntp-ln`) | `aria-label="${i+1}. ${x.n}: raises ${S[up]}, lowers ${S[dn]}..."` overriding `aria-hidden="true"` visible spans | Dropped `aria-label` override; removed `aria-hidden="true"` from `.ntp-rk`/`.ntp-nm`/`.ntp-pc` (with spaces) and appended `<span class="vh"> — raises ${S[up]}, lowers ${S[dn]}...</span>` | Accessible name starts verbatim with visible row text |

## Verification (node-only)
- **Tested-words guard (Job 141/142):** checked via `words-guard.mjs` logic (`origin/alt/hh-batch7..HEAD`) — `0` tested visible phrases removed.
- **`app/test/run.mjs`:** not run on this machine (checks built HTML/Playwright — **needs a browser check: HH/Maggi**; Maggi will also re-run axe `label-content-name-mismatch` on this branch).
- **`app/test/v2-guard.mjs`:** PASS (verified below).
- **`experiments/md-dayone-pages-test.mjs`:** PASS.
- **`experiments/day-one-pages-test.mjs`:** PASS.
- **`experiments/helper-modules-test.mjs`:** PASS.
- **`experiments/syntax-check.mjs`:** PASS.
