# Kip Job 170 — Code Reading of 3 Local `v2-minors` Failures on Batch 8

- **Date / time:** Sun Nov 29, 7:58 AM EST (`TZ=America/New_York date`)
- **Branches inspected:** `origin/claude/design6` (`20094f760`) vs `origin/alt/hh-batch8` (`556c7ec32`)
- **Method:** Code reading only (`git diff`, `grep -rn`, direct file reads). Browser checks **not checked** on this machine (standing rule: needs a browser check: HH/Maggi/Sky).

---

## Summary Table

| # | Failing check | `v2-minors.mjs` location | Measured page part | Reachable by batch 8 CSS diff? | Depends on today's date (`CAL.today()`)? | Depends on fonts? |
|---|---|---|---|---|---|---|
| 1 | `Stampede tools (HH, Nov 28)` (`1380: dates "Nov 30 – Dec 1" out of the slip or under 15px`) | `app/test/v2-minors.mjs:408-420` (measure `:417`, assert `:420`) | `#home` → `#main .sdt .sdt-events .sdt-nx b` inside `.sdt-pic` (`stampede-tools.js:119,140-143`; `sd-tools.css:114-119,129`) | **No** (`checked` by full diff + `grep`) | **No** for the failing part (`:410` injects hardcoded `2026-11-30`..`2026-12-01`) | **Yes** (`Unbounded` 900 italic `white-space: nowrap` at 15px floor `.xs`; measured via `Range.getBoundingClientRect()` after `document.fonts.ready`) |
| 2 | `Stampede tags (qcheck triage Nov 18, defect 2)` (`320: Mega Charizard Y -8px / 117px from the edge, 13px`) | `app/test/v2-minors.mjs:1442-1444,1483-1492` (measure `:1484-1485`, assert `:1492`) | `#home` → `#main .sds-tg` inside `.sds-board` (`stampede-six.js:97,99,121-137`; `sd-six.css:123,139-141`) | **No** (`checked` by full diff + `grep`) | **No** (`homeChamp()` + `DEFAULT_TEAM`/`S.slots`) | **Yes** (`Unbounded` → `.nar` `Instrument Sans` `font-stretch: 75%–100%`; `V2.sdsFit` re-runs on `resize` rAF and `document.fonts` `ready`/`loadingdone`) |
| 3 | `DP-6: 'All 28 Next Events' opens Events with the same 0 upcoming events listed ({"hash":"#news","n":0})` | `app/test/v2-minors.mjs:1498-1500,1519-1522` (click `:1520`, assert `:1522`) | `#news` → `.nw2-fix [data-dpcal]` (`dispatch.js:208-210,224-226`) → `#events` `.ev-plate .ev-cal li` (`events.js:30-40,45`) | **No** (`checked` by full diff + `grep`) | **Yes for the count (`28`)**, via `CAL.today()` on both sides (`dispatch.js:53`, `events.js:32`); **not** the cause of `n: 0` (page never left `#news`) | **Indirectly at most** (not measured on font metrics; layout shift during `q.click` could affect Playwright actionability) |

---

## Batch 8 Diff Check (`git diff origin/claude/design6...origin/alt/hh-batch8`)

Checked (`git diff --stat` and `git diff ... -- app/`): `20094f760...556c7ec32` changes only 5 files: 2 docs (`docs/rebuild/dos-github-launch-prompt.md`, `docs/rebuild/launch-day-runbook-dec1.md`) and 3 CSS files with 4 selector groups:

1. `app/src/v2/css/kit.css:191`: `@container (max-width:189.98px)` → `.k-mt`, `.k-mn`, `.k-mn b`, `.k-mn small`, `.k-mp`.
2. `app/src/v2/css/pages.css:77-78` & `app/src/v2/css/sugs.css:33-34,419`: `@media (min-width:900px) { @container (min-width:600px) { ... } }` → `.tm-sug li` (and children), `.sg2-spo li` (and children).
3. `app/src/v2/css/pages.css:2055`: `@media (min-width:1100px) and (max-width:1319.98px)` → `.gs-sinfo .gs-facts:not(.us-facts)` and its `b`.
4. `app/src/v2/css/sugs.css:392`: `@media (min-width:700px) and (max-width:1099.98px)` → `.us-groups` and `.us-groups>.us-bars:not(.us-half):not(.us-mvs)`.

Checked (`grep -rn -E 'k-mt|k-mn|k-mp|k-move|tm-sug|sg2-spo|gs-sinfo|gs-facts|us-groups|us-bars' app/src/v2/pages/stampede-tools.js app/src/v2/pages/stampede-six.js app/src/v2/pages/dispatch.js app/src/v2/pages/events.js app/src/v2/pages/home.js` → exit 1, 0 matches): **none** of the 4 batch-8 CSS rules can match any element measured by these 3 checks.

---

## Detailed Findings

### 1. `Stampede tools (HH, Nov 28)` — `1380: dates "Nov 30 – Dec 1" out of the slip or under 15px`

- **Check in `v2-minors.mjs`:** `app/test/v2-minors.mjs:393-421` (`SDE`, called at `:1440`). The failing sub-check is `:408-420`:
  - `:409-410`: Overrides `V2.dpNext` so `a[0]` has `{n: 'Pokémon VGC North America International Championships Finals', s: '2026-11-30', e: '2026-12-01'}`, resets `V2._sdt = {}`, calls `V2.redraw()`.
  - `:411`: Loops `w` in `[1380, 1440, 2560]`, calls `setViewportSize`, waits `400ms`, awaits `document.fonts.ready`, waits `200ms`.
  - `:412-417`: Queries `#main .sdt .sdt-events`, `.sdt-pic` (`P`), `.sdt-nx span` (`s`), and `.sdt-nx b` (`d`). Line `:417` measures `d`'s text range (`Range.selectNodeContents(d)` → `D`) and fails if `D.right > P.right + 1 || D.left < P.left - 1 || parseFloat(getComputedStyle(d).fontSize) < 15`.
- **Page part measured:**
  - Markup: `app/src/v2/pages/stampede-tools.js:119,122,125` (`<div class="sdt-pic"><p class="sdt-nx"><small>Next event</small><b class="u">${t.next.when}</b><span>${t.next.short}</span></p>...</div>`).
  - CSS: `app/src/v2/css/sd-tools.css:78` (`.sdt-D .sdt-pic{height:100px;margin:var(--s3) var(--s3) 0;gap:var(--s1)}`), `:114-119` (`.sdt-D .sdt-nx` `padding-left:var(--s3); border-left:4px solid var(--f)`; `.sdt-nx b` `font-size:var(--t22); white-space:nowrap`; `b.sm` `var(--t17)`; `b.xs` `var(--t15)`), `:129` (`@media (min-width:1380px)` 6 slips across 7 tracks). Base `.u`: `app/src/v2/css/base.css:13` (`font-family:var(--u); font-style:italic; font-weight:900; letter-spacing:-.02em`).
  - JS fitter: `V2.sdtNxFit()` at `app/src/v2/pages/stampede-tools.js:140-146` removes `sm`/`xs`, tests `rg.getBoundingClientRect().width > d.getBoundingClientRect().width + 0.5`, and steps `b` at most to `.sm` (`17px`) then `.xs` (`15px`).
- **Batch 8 reachability:** **None** (`checked`: zero overlap with batch-8 selectors).
- **Date dependence:** **No** for `:408-420`. The test hardcodes `s: '2026-11-30', e: '2026-12-01'` at `:410`. (`SDE`'s earlier check at `:405-407` uses live `V2.dpNext()` on `'today'`, which did not fail.)
- **Font dependence:** **Yes, direct.**
  - `.sdt-nx b` has `class="u"` → `var(--u)` (`"Unbounded","Unbounded Fallback","Instrument Sans",system-ui,sans-serif`, `app/src/v2/css/tokens.css:65`; `@font-face` `fonts/unbounded-latin.woff2` in `app/src/head.html:50-57`).
  - `sd-tools.css:116,119` never sets `.sdt-nx b` below `15px` (`--t15`), so the failure at `1380` (the narrowest width of the 6-column `@media (min-width:1380px)` grid) is `D.right > P.right + 1` (or `D.left < P.left - 1`). Notice the error also prints `("Pokémon VGC North America International")`, showing `V2.sdtNxFit()` *did* run on `.sdt-nx span`. Whether `"Nov 30 – Dec 1"` fits inside `P` at `1380px` at `15px` (`.xs`) depends directly on the loaded font's glyph widths (Unbounded vs fallback if `fonts/` is absent beside `PAGE`, or OS/font rasterization differences).

---

### 2. `Stampede tags (qcheck triage Nov 18, defect 2)` — `320: Mega Charizard Y -8px / 117px from the edge, 13px`

- **Check in `v2-minors.mjs`:** `app/test/v2-minors.mjs:1442-1444,1482-1487,1492`:
  - `:1442`: Opens `#home` at `1440×900`, waits `2500ms`.
  - `:1444`: Loops `w` starting at `320`, calls `setViewportSize({width: w, height: 900})`, waits `350ms`, awaits `document.fonts.ready`.
  - `:1483-1485`: For every visible `#main .sds-tg`, compares `r = R(t)` against `Bd = R(t.closest('.sds-board'))` and `fold = Math.max(0, 24 - (r.top - Bd.top))`, failing if `f < 13 || r.left < Bd.left + 3.5 || r.right > Bd.right - 3.5 - fold`.
- **Page part measured:**
  - Markup: `app/src/v2/pages/stampede-six.js:97,99` (`<div class="sds-board">...<span class="sds-tg u">${V2.esc(V2.disp(n))}</span>...</div>`).
  - CSS: `app/src/v2/css/sd-six.css:123` (`.sds-board` 2-column grid `minmax(0,1fr) minmax(0,1fr)`), `:132` (`.sds-tk` flex column `align-items:center; min-width:0`), `:139` (`.sds-tg` `white-space:nowrap; font-size:var(--t13); clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)`), `:141` (`.sds-tg.nar` `font-family:var(--b); font-weight:700; font-style:normal; letter-spacing:0`).
  - JS fitter: `V2.sdsFit()` at `app/src/v2/pages/stampede-six.js:121-137`. Uses the exact same edge check (`tagOver` at `:124`: `r.left < B.left + 4 - 0.5 || r.right > B.right - 4 - fold + 0.5`) and steps: (1) `.nar` (`Instrument Sans`), (2) `font-stretch: 88%` then `75%`, (3) `white-space: normal`, (4) `font-stretch: 75%`, (5) `hyphens: auto`. Re-triggered on `resize` via `requestAnimationFrame(V2.sdSixAfter)` (`:133`), `document.fonts.ready` (`:134`), and `document.fonts` `loadingdone` (`:137`).
- **Batch 8 reachability:** **None** (`checked`: zero overlap with batch-8 selectors).
- **Date dependence:** **No** (`V2.sdsPlan` uses `homeChamp()` from `META.events` and `DEFAULT_TEAM` / `S.slots`, not `CAL.today()`).
- **Font dependence:** **Yes, direct.**
  - `stampede-six.js:127-128` relies on `Unbounded` (`.u`), `Instrument Sans` (`.nar`, variable width axis `font-stretch: 75% 100%` declared in `app/src/head.html:85-100`), and `document.fonts` events (`stampede-six.js:135-136` explicitly documents this exact failure mode: *"the board's 'Mega Charizard Y' ran past the edge, qcheck triage Nov 18"* when fitted in a fallback font before web fonts arrive).
  - In addition, if `V2.sdsFit()` runs when `"Mega Charizard Y"` overflows at `320px`, `:128` sets `white-space: normal` (wrapping at spaces). Seeing `-8px / 117px` on a left-column tag at `320px` (first iteration immediately after `1440×900` at `:1442-1444`) is consistent with single-line width after font swap or before `V2.sdsFit()` re-ran.

---

### 3. `DP-6: 'All 28 Next Events' opens Events with the same 0 upcoming events listed ({"hash":"#news","n":0})`

- **Check in `v2-minors.mjs`:** `app/test/v2-minors.mjs:1498-1500,1519-1522`:
  - `:1498-1500`: Opens `#news` at `1440×1000`, defines `qc = s => q.click(s, {timeout: 3000}).catch(() => {})` (silently swallows click errors/timeouts).
  - `:1519`: Reads `nx` from `.nw2-fix [data-dpcal]` (`All 28 Next Events` → `nx = "28"`).
  - `:1520`: Calls `await qc('.nw2-fix [data-dpcal]'); await q.waitForTimeout(1500);`.
  - `:1521-1522`: Reads `{hash: location.hash, n: [...document.querySelectorAll('.ev-plate .ev-cal li')].length}` and asserts `ev.hash === '#events' && String(ev.n) === nx`.
- **Page part measured:**
  - Source button on `#news`: `app/src/v2/pages/dispatch.js:208-210` (`<section class="nw2-fix">...<button type="button" class="k-link nw2-all" data-dpcal>All ${homeNum(next.length)} Next Events&nbsp;›</button></section>`).
  - Click handler: `app/src/v2/pages/dispatch.js:224-226` (`if (d.dpcal != null) V2.needRoute('events', () => { V2.evUi.open = null; V2.evUi.cal = true; location.hash = '#events'; V2.evScrollTo('.ev-plate'); });`), where `V2.needRoute` is in `app/src/v2/shell.js:692-693`.
  - Target list on `#events`: `app/src/v2/pages/events.js:30-40,45` (`.ev-plate` → `<ul class="ev-cal"><li>...</li></ul>`).
- **Batch 8 reachability:** **None** (`checked`: zero overlap with batch-8 selectors).
- **Date dependence:** **Yes for the count `28`, NOT for the failure `{"hash":"#news","n":0}`.**
  - Both `#news` (`V2.dpNext()`, `dispatch.js:53`) and `#events` (`V2.evCal()`, `events.js:32`) filter `META.calendar.ev` with the exact same predicate `e.e >= CAL.today() && e.t !== 'national'`, using `CAL.today()` (`app/src/app/63-calendar-data.js:7`, real `new Date()`). On Nov 29 with the frozen data, that returned `28` (`'All 28 Next Events'`).
  - `n: 0` happened because **`location.hash` stayed `"#news"`** (never navigated to `#events`, so `.ev-plate .ev-cal li` was absent on `#news`). In code, two paths can leave `hash` at `#news` after `:1520`:
    1. `qc` (`v2-minors.mjs:1500`) uses `{timeout: 3000}` with `.catch(() => {})` — if the click timed out or was blocked, it fails silently and `location.hash` remains `#news`.
    2. On a `--split-routes` build, `V2.needRoute('events', ...)` (`shell.js:692-693`) loads the `events` chunk asynchronously before setting `location.hash = '#events'`; `:1520` waits only a fixed `1500ms`. (On a single-file build without `window.__NP_ROUTES`, `V2.needRoute` invokes the callback synchronously.)
- **Font dependence:** **Not directly** (no glyph/box measurements in DP-6; only indirectly if a late font swap shifted `.nw2-fix [data-dpcal]` during Playwright's 3 s click actionability wait).
