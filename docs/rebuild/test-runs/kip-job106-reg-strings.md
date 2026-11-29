# Job 106 — Hard-Coded Regulation Words Audit & Fix (`Reg M-C` → Dynamic `regName()` / `regId()`)

- **Date:** Sun Nov 29, 12:26 AM EST
- **Base:** `origin/alt/hh-launch6` (`00eb6218`)
- **Branch:** `alt/gemini-job106`
- **Method:** `checked (git grep across app/src/**, app/build.mjs, app/static-pages.mjs, app/data-docs.mjs, app/shared/**, public-site.mjs + built public app/dist/v2.js grep + fail-first node test experiments/reg-strings-test.mjs)`.

---

## Summary

- **Public v2 site (`app/src/v2/**`, `app/build.mjs`, `app/static-pages.mjs`, `public-site.mjs`):** **0** hard-coded non-switching visible `"Reg M-C"` strings. Every live v2 page already reads `regName()` / `regInfo()` (`app/src/app/24-sheet-data.js:118-125`, backed by `out/reg.json`). Grepping the built `app/dist/v2.js` confirmed the only `"Regulation Set M-C"` string is the historical official news headline `n816` (`"Regulation Set M-C (Updated on September 9)"` in `app/src/data/post.js:188`).
- **v1 / shared UI files (`app/src/app/**` + `app/src/body.html`):** Found **12** hard-coded visible `"Reg M-C"` / `"REG M-C"` / `"Reg M‑C"` / `"Regulation M-C"` strings that did **not** switch from `out/reg.json` — **all 12 fixed** to use `regName()` / `regId()`, with fail-first test `experiments/reg-strings-test.mjs`.

---

## Complete Inventory of Visible `M-C` / `Reg M-C` / `Regulation M-C` Occurrences

### A. Fixed (Did NOT Switch From `out/reg.json` Before This Branch)
| # | `file:line` | What the visitor saw before | Switched by itself? | Fix applied |
|---|---|---|---|---|
| 1 | `app/src/app/28-home.js:37` | `Pokémon Champions · Reg M-C · VGC doubles` | No | `${esc(regName())}` |
| 2 | `app/src/app/44-share-card.js:46` | `POKÉMON CHAMPIONS · VGC DOUBLES · REG M-C` (share card canvas) | No | `'POKÉMON CHAMPIONS · VGC DOUBLES · ' + regName().toUpperCase()` |
| 3 | `app/src/app/60-concept-h.js:214` | `Team preview · Reg M-C doubles` | No | `${esc(regName())}` |
| 4 | `app/src/app/60-concept-h.js:224` | `Pokémon Champions · Reg M-C doubles` | No | `${esc(regName())}` |
| 5 | `app/src/app/60-concept-h.js:371` | `Reg M-C, bring 6, pick 4` | No | `${esc(regName())}` |
| 6 | `app/src/app/61-concept-h-pages.js:256` | `POKÉMON CHAMPIONS · VGC DOUBLES · REG M-C · BRING 6 PICK 4` (share card) | No | `'POKÉMON CHAMPIONS · VGC DOUBLES · ' + regName().toUpperCase() + ' · BRING 6 PICK 4'` |
| 7 | `app/src/app/63-method.js:11` | `Reg M‑C doubles · plain words` (Unicode non-breaking hyphen `‑`) | No | `` `${regName().replace('-', '‑')} doubles · plain words` `` |
| 8 | `app/src/app/63-weekly.js:44` | `standard Reg M-C tournaments on Limitless` | No | `${esc(regName())}` |
| 9 | `app/src/app/63-weekly.js:50` | `This week in Reg M-C - NastyPlot.png` / alt text | No | `` `This week in ${regName()} - NastyPlot.png` `` / alt |
| 10 | `app/src/app/66-extras-b.js:54` | `MY TEAM · POKÉMON CHAMPIONS · REG M-C DOUBLES` (share card) | No | `'MY TEAM · POKÉMON CHAMPIONS · ' + regName().toUpperCase() + ' DOUBLES'` |
| 11 | `app/src/app/74-arena.js:295` | `Reg M-C, bring 6, pick 4` | No | `${regName()}` |
| 12 | `app/src/body.html:277` + `app/src/app/08-render-all.js:111` | `Every Pokémon legal in Regulation M-C, scored 0–100...` | No | Wrapped in `<span id="ratingRegHint">Regulation M-C</span>` and updated by `08-render-all.js:111` via `'Regulation ' + regId()` |

### B. Already Switching Automatically / Intentional Non-Bugs (Not Changed)
| `file:line` | What it does | Switches from `out/reg.json`? |
|---|---|---|
| `app/src/body.html:59` (`#sideFoot`) | Initial HTML `Pokémon Champions, Reg M-C` | **Yes** — overwritten at runtime by `app/src/app/02-set-data.js:143` (`regName()`). |
| `app/src/body.html:71` (`#eyebrow`) | Initial HTML `Pokémon Champions · Regulation M-C` | **Yes** — overwritten at runtime by `app/src/app/08-render-all.js:111` (`regId()`). |
| `app/src/v2/shell.js:326,328,332,337` | Countdown banner `M-C ends ...` / `Reg M-D has started` | **Yes** — gated on `r.id === 'M-C'` (vanishes once `out/reg.json` says `M-D`). |
| `app/src/v2/pages/pubhome-f3.js:19,38` | Hero subline `before Reg M-D.` / `for Reg <reg>.` | **Yes** — switches from `regInfo()` and Dec 2 clock. |
| `app/src/app/24-sheet-data.js:117` (`PAGE_REG = 'M-C'`), `16-outside-performance-data.js:97` (`BUILTIN_REG = 'M-C'`), `v2/shell.js:368` (`V2.SNAP_REG = 'M-C'`) | Internal constants recording the regulation of the built-in roster/snapshot (updated by `md-roster-step.mjs --reg M-D` on Dec 2 night; used to show the data-mismatch notice when `out/reg.json` switches before the roster updates). | **Yes** — `regInfo()` overrides `PAGE_REG` for all live labels. |
| `app/src/data/post.js:140,143,146,184,188` | Historical Monthly Challenge Series rows & official news titles | Historical archive data (not live regulation label). |

---

## Verification (Node-Only)

### Fail-First Proof (before edits)
- `timeout 300 node experiments/reg-strings-test.mjs` -> `exit=1` | `reg-strings-test: 2 FAILED` (caught all 12 hard-coded lines + missing `#ratingRegHint`).

### After Fix
| Command | Exit | Exact Last Line |
|---|---|---|
| `timeout 300 node experiments/reg-strings-test.mjs` | `0` | `reg-strings-test: ALL PASSED` |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 465 scripts parse` |
| `timeout 300 node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` |
| `timeout 300 node app/build.mjs` | `0` | `slim: 3507 KB -> 3047 KB (dead CSS 195 KB: 284 rules, 343 selectors; short prefix 173 KB; never-used old rules 0 = 0 KB)` |
| `rm -rf app/dist && timeout 300 node app/build.mjs --v2 --split --split-routes --item-files --art=art/ --public --no-static` | `0` | `built dist/v2.html (873 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |

- **Browser check (full static prerender / visual check with M-D `out/reg.json`):** `needs a browser check: HH/Maggi`.
