# Kip Job 160 — Code-Reading Diagnosis: `v2-minors.mjs:447` `[data-btopp]` 30 s Timeout

- **Date:** Sun Nov 29, 2026, 6:50 AM EST (`TZ=America/New_York date`)
- **Commit read:** `origin/alt/hh-batch7` (`f5aafcd58`)
- **Method:** Code reading only (no browser run, no code changed). Note: `gh run view 46255100956 --log-failed` returned empty here, so every claim below is checked directly from source code.

---

## 1. Where `[data-btopp]` Is Drawn

- **Primary location (always rendered on `#battle`):** `app/src/v2/pages/battle.js:31` inside `V2.battleTheirs(theirs, P)`:
  ```html
  <button type="button" class="np-btn..." data-btopp><span>Enter Their Six / Change Their Six</span></button>
  ```
  `V2.pages.battle.draw()` (`app/src/v2/pages/battle.js:43-44`) **unconditionally** calls `V2.battleTheirs(theirs, P)`.
- **Wrapper overrides (also always emit `[data-btopp]`):**
  - `app/src/v2/pages/battle-pbp.js:33-34` wraps `V2.pages.battle.draw`: if `!P || !theirs.length || !P.r || !P.r.lead` it delegates to `before()` (`battle.js:44`), otherwise it renders its own `<button ... data-btopp>`.
  - `app/src/v2/pages/battle-target.js:90-91` wraps `V2.pages.battle.draw`: if `!P || !theirs.length || !P.r || !P.r.lead || S.format !== 'doubles'` it delegates to `before()`, otherwise it renders its own `<button ... data-btopp>`.
- **Conclusion:** Every successful execution of `V2.pages.battle.draw()` emits `[data-btopp]`. If `[data-btopp]` is absent from `#main`, `V2.pages.battle.draw()` either did not run for `#battle`, threw an exception, or was never painted into `#main`.

---

## 2. Every Condition Under Which `#battle` Has No `[data-btopp]`

| # | Condition | Code Reference | Can It Happen in `v2-minors main2`? |
|---:|---|---|---|
| **1** | **Data not loaded yet (`!V2.dataReady()`)** — `V2.shell()` draws `V2.loadingHtml()` (`"Getting today’s numbers…"`, no `[data-btopp]`) until all 15 required `META_KEYS` (17 minus `V2.META_NOWAIT = {'singles','status'}`) enter `META_SEEN` or `performance.now() > 8000`. | `shell.js:631-638, 648`; `build.mjs:176-178`; `03-persistence.js:7, 99-101` | **Yes (transient, up to ~8 s+):** `--preview-data` injects `window.__NP_CLAUDE` (`setTimeout(..., 5)` per doc). Also, `03-persistence.js:101` returns **without calling `scheduleRender()`** for `k === 'practice'` and `k === 'track'` (when `view !== 'practice'/'home'`). If timer jitter delivers either last, `V2.warmDraw()` is skipped until the 8 s timer at `shell.js:635`. |
| **2** | **`V2.warmDraw()` fails or is interrupted after `V2._dataOk = true`** — `scheduleRender()` (`bridge.js:14`) calls `V2.dataReady()` (which sets `V2._dataOk = true`), then runs `V2.warmDraw()` (`ratings()`, `prepOf(ms)`, `V2.shell()`, `V2.redraw(pre)` across 4 `setTimeout(next, 0)` steps). If `V2.redraw(pre)` throws, the 8 s fallback (`if (!V2._dataOk)` at `shell.js:635`) will never retry, leaving `V2.loadingHtml()` stuck permanently. | `bridge.js:13-15`; `shell.js:621-627, 632-635` | **Yes (permanent -> 30 s timeout).** |
| **3** | **`V2.safeDraw(V2.pages.battle)` caught an exception** — renders `<div ... data-v2err>This page didn’t load.</div>` with no `[data-btopp]`. (`V2.btPlan` catches `battlePlan` errors; `V2.battleEmpty` catches `V2.teamData` errors; other helpers in `battle.js:44` are unguarded.) | `shell.js:604-605, 648`; `battle.js:11-12, 42-44` | **Possible (permanent -> 30 s timeout)** if an unguarded helper throws. |
| **4** | **Wrong route drawn after `go('#battle')`** — `V2.route()` reads `location.hash`. If `q.reload()` reloads while `location.hash` is still `#home` / `#meta` (or not `#battle`), `#main` renders another page with no `[data-btopp]`. | `v2-minors.mjs:427`; `shell.js:526-528, 737-739` | **Yes (permanent -> 30 s timeout).** See Section 4. |
| **5** | **Route chunk still loading / failed (`window.__NP_ROUTES`)** — `V2.draw()` shows `V2.loadingHtml()` while `V2.loadRoute('battle')` fetches `routes/battle.js`. | `shell.js:684-689, 714`; `build.mjs:257` | **No (ruled out):** `test.yml:556` runs `node app/build.mjs --v2 --preview-data` (no `--public --split-routes`), so `window.__NP_ROUTES` is undefined and `battle.js` is inlined before `V2.draw()` (`build.mjs:144`). |
| **6** | **Empty list / empty team / empty `META.teams` / Reg M-D date or clock** | `battle.js:25-32, 43-44, 210, 227, 235` | **No (ruled out):** `V2.battleTheirs` always renders `[data-btopp]` regardless of `mine.length`, `theirs.length`, `META.teams`, or date/regulation. Only `Date` calls in `battle*.js` are log timestamps. |

---

## 3. Does `go()` Wait for the Battle Page to Finish Drawing?

**No.** `go()` in `app/test/v2-minors.mjs:427` is:
```js
const go = async (h, w = 1440, hh = 900) => {
  await q.setViewportSize({width: w, height: hh});
  await q.goto('file://' + PAGE + '#home');
  await q.goto('file://' + PAGE + h);
  await q.reload();
  await q.waitForTimeout(2500);
};
```
It checks **nothing** after `q.reload()` — not `location.hash === h`, not `V2.dataReady()`, not the disappearance of `#main .np-loading`, not the absence of `#main [data-v2err]`, and not `#main .bt2` / `[data-btopp]`. It only waits a blind `2500 ms`.

---

## 4. Most Likely Cause of the 30 s Flake & What the Test Should Wait For

### Why it timed out for a full 30 s (not just 2.5 s)
Playwright's `q.locator('[data-btopp]').first().click()` auto-waits up to **30 s** for `[data-btopp]` to appear and become visible. A slow-but-working `V2.warmDraw()` (even taking 3–10 s, including the 8 s `shell.js:635` fallback) would still succeed inside that 30 s window. Timing out at 30 s means `[data-btopp]` **never appeared at all** after `go('#battle')`.

The two most likely causes in code:
1. **`go()`'s back-to-back hash-change + immediate `q.reload()` race (`v2-minors.mjs:427`) right after `AUD-2`'s `emulateMedia` (`v2-minors.mjs:445`):**
   - Immediately before `sheet()` calls `go('#battle')`, `AUD-2` ran `q.emulateMedia({colorScheme: 'light'})` on `#meta` (queuing `shell.js:411, 414`'s `50 ms` theme redraw).
   - `go('#battle')` then does two same-document `file://` hash navigations (`#meta -> #home` triggering synchronous `V2.draw()` for Home, then `#home -> #battle` triggering synchronous `V2.draw()` for Battle), immediately followed by `q.reload()`.
   - If `q.reload()` races the fragment commit or an in-flight redraw and reloads at `#home` (or leaves `V2.warmDraw()` / `V2.redraw(pre)` broken after `V2._dataOk = true`), `#main` never renders `[data-btopp]`.
2. **A `V2.warmDraw()` / `V2.safeDraw()` error on reload** (leaving either `V2.loadingHtml()` stuck because `V2._dataOk` is already `true` so `shell.js:635` won't retry, or `[data-v2err]`).

### What `v2-minors.mjs` (`go()` and `sheet()`) should wait for
1. **Replace the double-hash `goto` + `reload()` in `go()` (`v2-minors.mjs:427`)** with a clean fresh navigation (`about:blank` -> `file://${PAGE}${h}`) so `location.hash` is unambiguously `h` on load, and **wait for data + draw completion instead of a blind 2500 ms sleep**:
   ```js
   await q.goto('about:blank');
   await q.goto('file://' + PAGE + h, {waitUntil: 'load'});
   await q.waitForFunction(want =>
     location.hash === want &&
     !document.querySelector('#main .np-loading') &&
     !document.querySelector('#main [data-v2err]'),
     h, {timeout: 20000});
   ```
2. **In `sheet()` (`v2-minors.mjs:447`)**, wait explicitly for Battle's button before clicking:
   ```js
   await q.locator('#main .bt2 [data-btopp]').first().waitFor({state: 'visible', timeout: 15000});
   await q.locator('#main .bt2 [data-btopp]').first().click();
   ```
3. *(Optional app hardening for later, not for now):* In `03-persistence.js:101`, call `scheduleRender()` when `V2.dataReady && !V2._dataOk && V2.dataReady()` even inside the `practice` and `track` branches so neither can ever delay first draw to the 8 s timer.
