# Job 111 — Code Review of Sky's S1 Weight Fix (`origin/alt/sky-weight-fix` `30700515`)

- **Date:** Sun Nov 29, 12:41 AM EST
- **Commits reviewed:** `e43a23fb` (Kip 83) + `3b25438a` (Sky S1 fix) + `30700515` (report), compared against `origin/alt/hh-batch5`.
- **Verdict:** **CLEAN TO MERGE (after launch, via cherry-pick/rebase onto `main`)** — **0 HIGH, 0 MEDIUM, 2 LOW notes**. Every moved symbol's core and cross-route callers were statically verified.
- **Method:** `checked (full git show of e43a23fb and 3b25438a + Node static scan of all 37 top-level symbols in the 6 moved files against all core v2 files and all 23 route chunks + inspection of V2.needRoute in shell.js:666-667)`. Browser behavior not re-run here (Maggi M54 already verified in browser).

---

## Findings Table

| Severity | `file:line` | Summary | How Checked |
|---|---|---|---|
| **PASS** | `app/build.mjs:98` (`3b25438a`) | Moving `src/app/29-fix-planner.js` back into core `v2.js` restores `RES` and Home hero Strength Score on cold load. | `checked (git show 3b25438a -- app/build.mjs)` |
| **PASS** | `app/src/app/05-data-clean.js:77-78,89` + `app/src/app/64-track-data.js:11` | Race-free in **both** load orders: if `/data/track.json` arrives before `routes/track.js`, `cleanTrack` stores `bands` on `META.track.bands` and `64-track-data.js:11` applies it on load; if `routes/track.js` loads first, `cleanTrack` calls `trSetCut(bands)` when data arrives. | `checked (line-by-line trace of both orders)` |
| **PASS** | `app/src/v2/bridge.js:28` | `TC.Dark` / `TC.Normal` fallback `{Dark: '#5E5068', Normal: '#A6A2AE'}` applies in core `v2.js` before `44-share-images.js` (`AR.TC_FIX`) loads. | `checked (git show 3b25438a -- app/src/v2/bridge.js)` |
| **PASS** | `app/src/v2/pages/team.js:318` + `app/src/v2/pages/thisweek.js:68` | `await new Promise(r => V2.needRoute('team', r))` cannot hang on offline/script-error because `V2.needRoute` (`shell.js:667`) passes `fn` to both `.then(fn, fn)`, and `V2.slab`/`buildSheetImage`/`buildWeeklyCard` are inside `try/catch` returning `null` → `'Nothing to share yet.'`. | `checked (shell.js:666-667, team.js:318-321, thisweek.js:68-71)` |
| **PASS** | `app/build.mjs:214` | Skipping pure `src/data/*` chunks (`info-text`) prevents false `__NP_RDEPS['info-text'] -> ['team']` dependency from prose strings. | `checked (git show 3b25438a -- app/build.mjs)` |
| **LOW** | `app/build.mjs:211-218` | Auto-dependency scanner tracks `function` defs (`fnOwner`) and `V2.*` (`owner`), not top-level `const`/`var` objects (`ARB`, `AR`, `TS`, `TR_BANDS`). Safe today (all cross-route callers of moved files use `function` defs `teamProfile`/`monRole`, `typeof` guards, or explicit `V2.needRoute('team', r)`), worth remembering for future splits. | `checked (Node scan of all 37 top-level symbols across core + 23 route chunks)` |
| **LOW** | Branch base (`30700515` vs `hh-batch5`) | `alt/sky-weight-fix` is based on Kip 83's older commit (before `hh-batch5`/`hh-launch6` added `app/shared/*` etc.). Merge after launch by **rebasing** or **cherry-picking** `e43a23fb` + `3b25438a` onto `main` rather than a raw merge. | `checked (git diff --stat origin/alt/hh-batch5..origin/alt/sky-weight-fix)` |

---

## Static Symbol Audit Summary (All 6 Route-Split Files)

Scanned all **37** top-level symbols across `41-replay-data.js` (1), `23-coverage.js` (6), `44-share-images.js` (13), `59-matchup-data.js` (3), `31-box-data.js` (7), and `64-track-data.js` (7):
- **Core `v2.js` references:**
  - `05-data-clean.js:78` (`trSetCut`): guarded by `typeof trSetCut === 'function'`, plus `META.track.bands` handoff to `64-track-data.js:11` — safe.
  - `06-helpers.js:138` (`AR`): guarded by `typeof AR === 'object' && AR.mascot` (v1-only toast) — safe.
  - `08-render-all.js:163,215,217` (`renderRecs`, `thrGroup`, `thrReasons`) & `18-archetypes.js:124` (`biggestThreats`): v1-only DOM renderers never called in v2 (`bridge.js` replaces `render`) — safe.
  - `63-weekly-data.js:36,43,46,47,56,83` (`ARB`, `scImg`, `npLogoSvg`, `npLogoW`, `scRound`): only called from `buildWeeklyCard()`, whose sole v2 caller (`thisweek.js:69`) awaits `V2.needRoute('team', r)` first — safe.
  - `bridge.js:28` (`AR`): fallback literal `{Dark: '#5E5068', Normal: '#A6A2AE'}` — safe.
  - `team.js:320` (`buildSheetImage`): `V2.shDraw0` awaits `V2.needRoute('team', r)` first — safe.
- **Cross-route references:**
  - `compare` (`62-compare-data.js:29`) → `teamProfile` (`team`): auto-wired in `__NP_RDEPS.compare` by `fnOwner` (`app/build.mjs:214`) — safe.
  - `build` (`22-auto-build.js:245`) → `monRole` (`team`): auto-wired in `__NP_RDEPS.build` by `fnOwner` (`app/build.mjs:214`) — safe.
- **Browser-specific issues:** None found (`Promise.all`, `new Promise`, `Object.assign`, `typeof` guards are universal across Chrome/Safari/Firefox).
