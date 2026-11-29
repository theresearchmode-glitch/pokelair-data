# Kip Job 182 — Batch 9 Correctness Review (`origin/alt/hh-batch8...origin/alt/hh-homescreen`)

- **Date / time:** Sun Nov 29, 10:16 AM EST 2026 (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff origin/alt/hh-batch8...origin/alt/hh-homescreen -- app/` (`3a45675eb...308274281`, 18 files, +147 / -22 lines).
- **Method:** Full diff code reading + Node execution of `V2.keepNames` / `V2.keepHy` edge cases (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Correctness bugs only; no style proposals.

## Summary Table

| # | Severity | File:line | Finding |
|---|---|---|---|
| 1 | **MEDIUM** | `app/src/v2/css/sd-postroom.css:127-128` | Cascade order bug: `@media (max-width:699.98px)` on line 128 overrides `--iw: 72px` from `@media (max-width:359.98px)` on line 127 (`--iw: 72px` is dead code). |
| 2 | **MEDIUM** | `app/src/v2/pages/install.js:34` | Unprotected `matchMedia('(display-mode: standalone)').matches` throws `ReferenceError` / `TypeError` on a browser/WebView/runtime without `matchMedia` or where `matchMedia()` returns `null`/`undefined`. |
| 3 | **MEDIUM** | `app/src/v2/css/pages.css:165, 183` | `container: svc / inline-size` on `.svt2-card` establishes layout + inline-size containment, which per CSS Grid Level 2 disables `grid-template-rows: subgrid` on `.svt2-card` at `>= 900px`. |
| 4 | **LOW** | `app/src/v2/shell.js:38-41, 52, 170, 654` + `pokemon.js:210` + `team.js:67` | `V2.keepNames` double-wraps text already wrapped by `V2.keepHy` into nested `<span class="np-nw"><span class="np-nw">...</span></span>`. |
| 5 | **LOW** | `app/src/v2/shell.js:39-40` | `V2.keepNames` predicate `/-[^-]{1,2}$/` wraps numbers/scores/ISO dates/lowercase prose (`2-1`, `16-0`, `0-32`, `2026-11-29`, `built-in`, `top-8`, `best-of-3`) — wider than the comment (`"1-2 letters"`). |
| 6 | **LOW** | `app/src/v2/shell.js:39-40` | `V2.keepNames` splits around HTML character entities (`&#39;`, `&amp;`) when an entity sits inside a hyphenated token (`O&#39;Brien-Smith` → `O&#39;<span class="np-nw">Brien-Smith</span>`; `Kommo-o&#39;s` → `<span class="np-nw">Kommo-o</span>&#39;s`, allowing a break before `'s`). |
| 7 | **LOW** | `app/src/v2/css/install.css:5-6, 25` | `.ins-home` (`276px` box + `skewX(-24deg)` ≈ `37px` horizontal overhang each side) exceeds the `288px` inner width at `320px` viewport (clipped by `html,body{overflow-x:clip}`). |

---

## Detailed Findings

### 1. Dead `--iw: 72px` due to `@media` cascade order (`sd-postroom.css:127-128`)
- **File:line:** `app/src/v2/css/sd-postroom.css:127-128`
- **What goes wrong:**
  ```css
  127: @media (max-width:359.98px){.pr-sethd{grid-template-columns:1fr}.pr-sethd .np-mon{--iw:72px}}
  128: @media (max-width:699.98px){.pr-setsh{gap:var(--s4);padding:var(--s4) var(--s4) var(--s6)}.pr-sethd .np-mon{--iw:88px}.pr-sethd h2{font-size:var(--t28)}.pr-setdl>div{grid-template-columns:7em minmax(0,1fr)}}
  ```
  Both rules have identical selector specificity `(0,2,0)` for `.pr-sethd .np-mon`, and line 128 (`max-width: 699.98px`) comes **after** line 127 (`max-width: 359.98px`). At every width `<= 359.98px`, both media queries match and line 128 wins, so `--iw` stays `88px` instead of `72px`. (`.pr-sethd { grid-template-columns: 1fr }` on line 127 is not overridden because line 128 does not set `grid-template-columns` on `.pr-sethd`.)
- **Trigger:** Any viewport width `<= 359.98px` (e.g. `320px`) opening a Mystery Gift Pokémon set sheet.
- **Status:** `checked` (CSS cascade inspection of `sd-postroom.css:127-128`).

### 2. Unprotected `matchMedia(...)` in `install.js` (`install.js:34`)
- **File:line:** `app/src/v2/pages/install.js:34`
- **What goes wrong:**
  ```js
  const d = V2.INS_DEV.find(x => x.id === U.dev) || V2.INS_DEV[0],
        on = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  ```
  `navigator.standalone === true` safely evaluates to `false` when `navigator.standalone` is `undefined`, **but** `matchMedia('(display-mode: standalone)').matches` has no guard (`typeof matchMedia === 'function'`) and no optional chaining / null check on the return value. It throws `ReferenceError` if `matchMedia` is absent, or `TypeError` if `matchMedia(...)` returns `null`/`undefined` (e.g. stripped embedded WebViews or Node/jsdom harnesses).
- **Trigger:** Navigating to `/install` (`V2.pages.install.draw()`) in a browser/environment without `window.matchMedia` or where `matchMedia(...)` returns falsy.
- **Status:** `checked` (code inspection of `install.js:25-26, 33-34`).

### 3. `container: svc / inline-size` disables `grid-template-rows: subgrid` on `.svt2-card` (`pages.css:165, 183`)
- **File:line:** `app/src/v2/css/pages.css:165` and `app/src/v2/css/pages.css:183`
- **What goes wrong:**
  - Line 165: `@media (min-width:900px){.svt2-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.svt2-card{grid-row:span 5;grid-template-rows:subgrid;row-gap:var(--s3)}}`
  - Line 183: `.svt2-card{container:svc / inline-size}`
  - Per CSS Containment Level 3 (`container-type: inline-size` implies `layout` + `style` + `inline-size` containment) and CSS Grid Layout Level 2 §2.1, a grid container with layout or size containment **cannot be a subgrid** (`grid-template-rows: subgrid` is ignored and computes to `none`).
  - Result: at `>= 900px` in the 2-column Saved Teams grid, side-by-side cards no longer align their internal rows (header, 6 sprites, `.svt2-gone`, score row, actions) when one card has a 2-line team name or a `.svt2-gone` message and its neighbour does not.
- **Trigger:** Saved Teams sheet at viewport `>= 900px` with 2+ saved teams of different header/note heights.
- **Status:** `checked` (CSS spec + code inspection of `pages.css:165, 183`; `not checked in a browser`).

### 4. `V2.keepNames` double-wraps output of `V2.keepHy` (`shell.js:38-41, 52, 170, 654`, `pokemon.js:210`, `team.js:67`)
- **File:line:** `app/src/v2/shell.js:38-41, 52, 170, 654`; `app/src/v2/pages/pokemon.js:210`; `app/src/v2/pages/team.js:67`
- **What goes wrong:** `V2.mon`, `pokemon.js:210`, and `team.js:67` wrap hyphenated names using `V2.keepHy(...)`, producing `<span class="np-nw">Kommo-o</span>` / `<span class="np-nw">M-C</span>`. Then `V2.shell()` (`shell.js:654`) and `V2.sheet()` (`shell.js:170`) pass the entire HTML through `V2.keepNames(...)`, which splits on `<[^>]*>` and wraps the inner text node a second time.
- **Trigger (`checked` in Node):**
  - `V2.keepNames('<p>' + V2.keepHy('Kommo-o') + '</p>')` → `'<p><span class="np-nw"><span class="np-nw">Kommo-o</span></span></p>'`
  - `V2.keepNames('<p>' + V2.keepHy('Reg M-C') + '</p>')` → `'<p>Reg <span class="np-nw"><span class="np-nw">M-C</span></span></p>'`
- **Status:** `checked` (executed in Node on `shell.js:38-41`).

### 5. `V2.keepNames` wraps numbers, scores, ISO dates, and lowercase short-suffix prose (`shell.js:39-40`)
- **File:line:** `app/src/v2/shell.js:35, 39-40`
- **What goes wrong:** The comment at `:35` says `"starts with a capital, or whose last part is 1-2 letters"`, but the predicate at `:40` is `/^[A-Z\u00c0-\u00de]/.test(w) || /-[^-]{1,2}$/.test(w)` where `[^-]{1,2}` matches digits and punctuation as well as letters.
- **Trigger (`checked` in Node):**
  - `Record 2-1 and 16-0` → `Record <span class="np-nw">2-1</span> and <span class="np-nw">16-0</span>`
  - `Updated 2026-11-29` → `Updated <span class="np-nw">2026-11-29</span>`
  - `0-32 points, -10%` → `<span class="np-nw">0-32</span> points, -10%`
  - `built-in, opt-in, set-up, follow-up, top-8, best-of-3, in-game, sound-based` → wraps `built-in`, `opt-in`, `set-up`, `follow-up`, `top-8`, `best-of-3` (leaves `in-game`, `sound-based` alone).
- **Status:** `checked` (executed in Node on `shell.js:38-40`).

### 6. `V2.keepNames` splits around HTML character entities (`&#39;`, `&amp;`) next to a hyphen (`shell.js:39-40`)
- **File:line:** `app/src/v2/shell.js:39-40`
- **What goes wrong:** `&`, `#`, and `;` are excluded from `[A-Za-z\u00c0-\u024f0-9.'\u2019]`. Entities themselves are **not** corrupted (good), **but** a hyphenated word containing an escaped apostrophe (`&#39;` from `V2.esc`) or `&amp;` is split at the entity boundary:
- **Trigger (`checked` in Node):**
  - `Kommo-o&#39;s set` → `<span class="np-nw">Kommo-o</span>&#39;s set` (`'s` sits outside `np-nw`, so a line break can occur between `Kommo-o` and `'s`).
  - `O&#39;Brien-Smith` → `O&#39;<span class="np-nw">Brien-Smith</span>`.
  - `A&amp;B-C` → `A&amp;<span class="np-nw">B-C</span>`.
  - `fan&#8209;made` / `M&#8209;C` → untouched (good — no ASCII `-`).
- **Status:** `checked` (executed in Node on `shell.js:38-40`).

### 7. `.ins-home` skewed tile grid exceeds `320px` inner width (`install.css:5-6, 25`)
- **File:line:** `app/src/v2/css/install.css:5-6, 25`
- **What goes wrong:** At `<= 699.98px`, `.ins-grid` is `4 × 52px + 3 × 12px = 244px`, `.ins-home` adds `32px` horizontal padding (`276px`), and `transform: skewX(-24deg)` (`tokens.css:106`) on an ~`168px`-tall box adds `tan(24°) × 84px ≈ 37px` horizontal overhang on both left and right (`~350px` visual width vs `288px` inner width at `320px`, clipped by `html,body{overflow-x:clip}`).
- **Trigger:** `/install` at `320–360px` viewport.
- **Status:** `checked` by CSS geometry arithmetic (`not checked in a browser`).

---

## Items Checked and Found Clean (`checked`)

- **`V2.keepNames` tag / attribute / RCDATA safety (`shell.js:38-40`):** Checked in Node — attributes (`data-x="Kommo-o" title="Reg M-C"`), `<textarea>` (Showdown export), `<select>`/`<option>` (`Freeze-Dry`), `<script>`, `<style>`, `<svg>` are all skipped verbatim; Home's `<span class="nw">Reg M-D.</span>` becomes `<span class="nw">Reg <span class="np-nw">M-D.</span></span>` (keeps `"M-D."` in one text node, so `v2-minors.mjs:1596` `PS-1` still matches `/M-[A-Z]\./`).
- **`home.js:206` (`V2.pages.home.seo`):** Checked — joins `childNodes` without inserting an extra space before or after `span.np-nw`.
- **Container queries on `.us-ax` (`pages.css:2158`) and `.wk2-bn` (`pages.css:4381`):** Checked — `<span class="us-ax">` (`usage.js:38`) is a direct grid item of `.us-axis { display: grid }` (`pages.css:2150`), so CSS Grid blockifies it (`display: block`) and `container: usax / inline-size` is valid; `<div class="wk2-bn">` (`thisweek.js:13`) is `display: grid` (`pages.css:4375`), valid; cascade order with `pages.css:4428, 4435` (`20px` at `<= 359.98px`) is clean.
- **`@media` boundaries (`ratings.css:21, 24, 54-59`, `sd-postroom.css:80-82, 177`, `shell.css:115-116`, `team-frame.css:361-365`, `pages.css:3279-3281, 3644-3645`, `battle-target.css:42`):** Checked — no `699.98 / 700` gaps or unintended overlaps outside Finding 1 (`sd-postroom.css:127-128`).
- **`battle-target.js:81`, `postroom.js:127-130`, `build.mjs:129`, `parts-v2.json`, `pub-paths.json`:** Checked — no correctness bugs found.
