# Kip Job 179 — Code Reading of Sky's S13 Five Items

- **Date / time:** Sun Nov 29, 9:28 AM EST 2026 (`TZ=America/New_York date`)
- **Branch / base inspected:** `origin/alt/hh-homescreen` at `3b0284d37` vs Sky's S13 tip `b426cfa53`
- **Method:** Code reading + `git diff` only (`not checked in a browser — needs a browser check: HH/Maggi/Sky`).

## Summary Table

| # | S13 item | Primary code (`file:line` on `3b0284d37`) | Changed since `b426cfa53`? |
|---|---|---|---|
| 1 | Saved Teams names overlapping | `app/src/v2/css/pages.css:164-172, 185`; `app/src/v2/css/components.css:39-47, 107, 110`; `app/src/v2/pages/team.js:133` | **No** (`git diff` checked) |
| 2 | Lone row in Saved Teams (`Team Poster ›`) / Team Poster share view (`.sh2-ctl`) | **Saved Teams card actions:** `app/src/v2/pages/team.js:139`; `app/src/v2/css/pages.css:180`. **Share modal controls:** `app/src/v2/pages/team.js:308, 312`; `app/src/v2/css/pages.css:316`; `app/src/v2/css/components.css:79-84` | **No** (`git diff` checked) |
| 3 | Clip at 320 wide | **Saved Teams score row:** `app/src/v2/pages/team.js:136, 141`; `app/src/v2/css/pages.css:80, 168, 174-175, 185`; `app/src/v2/css/components.css:68-73`. **Also checked at 320px:** Share modal `.sh2` (`pages.css:315-324`, `components.css:79-84`, `kit.css:221`) | **No** (`git diff` checked) |
| 4 | Pokémon page `pk-basics` going `3 + 1` | `app/src/v2/pages/pokemon.js:55, 63`; `app/src/v2/css/pages.css:3623-3625`; `app/src/v2/css/kit.css:94, 115-117, 151, 159` | **No** (`git diff` checked) |
| 5 | Team Sheet breaking a word as `"M-"` / `"C"` | `app/src/app/24-sheet-data.js:117, 123-124`; `app/src/v2/pages/team.js:67, 69, 87, 89`; `app/src/v2/css/kit.css:12` | **No** (`git diff` checked) |

---

## Changes Between `b426cfa53` and `3b0284d37` (`checked` via `git diff --stat`)

Only 11 files under `app/` changed in `b426cfa53..3b0284d37`:
- `app/build.mjs`, `app/parts-v2.json`, `app/shared/pub-paths.json`, `app/src/v2/css/install.css`, `app/src/v2/pages/install.js`, `app/src/v2/shell.js` (Add to Home Screen / `/install` + `V2.PUB_PATHS` + footer link)
- `app/src/v2/css/infosheet.css`, `app/src/v2/pages/infosheet.js` (info sheet title `V2.isFit` desktop steps + 4-fact nature `2 + 2`)
- `app/src/v2/css/shell.css` (footer 7-link wrap rules)
- `app/src/v2/pages/postroom.js` (Kip 175 gift set sheet)
- `app/src/v2/css/pages.css` — **only 2 rules changed** (`:1436` `.pp2-side.them .pp2-top{text-align:right}` and `:1439` `.pp2-seam{z-index:2}`).

Zero diff in `app/src/app/24-sheet-data.js`, `app/src/v2/pages/team.js`, `app/src/v2/pages/pokemon.js`, `app/src/v2/pages/share-slab.js`, `app/src/v2/css/components.css`, `app/src/v2/css/kit.css`. Therefore **none of the five S13 findings have been changed since `b426cfa53`**.

*(Token values used in the width arithmetic below are all `checked` from `app/src/v2/css/tokens.css:68, 103-107`: `--s1: 4px`, `--s2: 8px`, `--s3: 12px`, `--s4: 16px`, `--s5: 20px`, `--s6: 24px`, `--s8: 32px`, `--t13: 13px`, `--t15: 15px`, `--t17: 17px`, `--t20: 20px`, `--t34: 34px`, `--d64: 64px`, `--tap: 44px`.)*

---

## 1. Saved Teams Names Overlapping

- **Markup (`checked`):**
  - `app/src/v2/pages/team.js:133`: `const six = r.ms.map(m => `<li>${V2.mon(m.p.n, {iw: 56, mgName: true})}</li>`).join('') ...`
  - `app/src/v2/shell.js:39, 43`: `V2.mon` outputs `<div class="np-mon" style="...;--iw:56px"><div class="st">...</div><b>${V2.nameHtml(V2.disp(n))}</b></div>`.
- **CSS rules & widths (`checked`):**
  - `app/src/v2/css/components.css:107`: `.np-sheet { width: min(1120px, calc(100% - 64px)); }` (`>= 700px`); `:110`: `@media (max-width: 699.98px) { .np-sheet { width: 100%; } }`.
  - `app/src/v2/css/pages.css:162`: `.svt2 { padding: var(--s8); }` (`32px` each side); `:185`: `@media (max-width: 479.98px) { .svt2 { padding: var(--s6) var(--s4); } .svt2-card { padding: var(--s4); } .svt2-six { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: var(--s3); } }`.
  - `app/src/v2/css/pages.css:164-165`: `.svt2-grid` is 1 column `< 900px`, switches to `grid-template-columns: repeat(2, minmax(0, 1fr))` with `gap: var(--s4)` (`16px`) at `@media (min-width: 900px)`.
  - `app/src/v2/css/pages.css:168`: `.svt2-card { padding: var(--s5); }` (`20px` each side above `479.98px`).
  - `app/src/v2/css/pages.css:171`: `.svt2-six { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--s1); }` (`4px` gap × 5 = `20px` total gap).
  - `app/src/v2/css/pages.css:172` + `app/src/v2/css/components.css:39, 47`: `.np-mon { text-align: center; }`, `.np-mon b { display: block; font: 700 var(--t15)/1.25 var(--b); }`, `.svt2-six .np-mon b { font-size: var(--t13); line-height: 1.2; }`. Neither `.svt2-six li`, `.np-mon`, nor `.np-mon b` sets `overflow-wrap`, `hyphens`, or `overflow: hidden`.
- **Computed column width per Pokémon tile (`checked` by arithmetic from CSS):**
  - At `480px` viewport (1-col card, 6-across): `(480 - 64 - 40 - 20) / 6 = 59.3px` per tile.
  - At `900px` viewport (2-col grid kicks in, 6-across): sheet `836px` → `.svt2` inner `772px` → each card `(772 - 16)/2 = 378px` → card inner `338px` → `(338 - 20) / 6 = 53.0px` per tile.
  - At `>= 1184px` (`.np-sheet` capped at `1120px`, 2-col, 6-across): `.svt2` inner `1056px` → each card `520px` → card inner `480px` → `(480 - 20) / 6 = 76.7px` per tile (never gets wider at 1440–2560px).
  - Unbreakable single-word Pokémon names at `700 13px Instrument Sans` (e.g. `Incineroar`, `Amoonguss`, `Basculegion`, `Corviknight`, `Gholdengo`, `Whimsicott`, `Kangaskhan`) exceed `53px`–`76.7px`, so centered `<b>` text overflows outside its `minmax(0, 1fr)` track across the `4px` gap into neighbouring names.
- **Changed since `b426cfa53`?** No.

---

## 2. Lone Row in Saved Teams (`Team Poster ›`) / Team Poster Share View

Sky's status line (`origin/alt/sky-status:docs/sky/status.md`) groups `"Saved Teams name overlap + lone Team Poster row + 320px clip"`. Both places where a lone row can occur are listed below so HH has the exact rules for each:

### A. Saved Teams card action row (`.svt2-acts`) — `Team Poster ›` wrapping alone (`3 + 1`)
- **Markup (`checked`):** `app/src/v2/pages/team.js:139` renders 4 items inside `.svt2-acts`:
  1. `<button class="np-btn2 k-btn" data-svact="open"><span>Open</span></button>`
  2. `<button class="np-link" data-svact="cmp">Compare</button>`
  3. `<button class="np-link" data-svact="copy">Copy for Showdown</button>`
  4. `<button class="np-link" data-svact="poster">Team Poster ›</button>`
- **CSS rules & widths (`checked`):**
  - `app/src/v2/css/pages.css:180`: `.svt2-acts, .svt2-del { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s2) var(--s4); }` (`row-gap: 8px`, `column-gap: 16px`), `.svt2-acts .np-link { min-height: var(--tap); padding: 0 var(--s1); }`.
  - `app/src/v2/css/kit.css:221`: `.k-btn` (`Open`) has `padding: 0 var(--s5)` (`20px` each side), `border: 3px`, `font: italic 800 15px var(--u)`, `white-space: nowrap`.
  - At `900px`–`~1140px` (2-col `.svt2-grid`, card inner width `338px` at `900px` up to `458px` at `1140px`; max `480px` at `>= 1184px`), and on 1-col phones around `420px`–`550px` (card inner width `356px`–`446px`), the first 3 actions (`Open` + `Compare` + `Copy for Showdown`) fit on row 1 while `Team Poster ›` wraps alone onto row 2 (`3 + 1`).

### B. Share / Team Poster modal control bar (`.sh2-ctl`) — `Light | Dark` wrapping alone
- **Markup (`checked`):** `app/src/v2/pages/team.js:308, 311-312`: when opened from My Team (`SV == null`), `.sh2-ctl` holds two `.np-slide` controls (`shkind`: `Team Card | Team Poster | Team Sheet`, and `shmode`: `Light | Dark`). When opened from Saved Teams (`SV != null`, title `<name>: Team Poster`), only `shmode` is rendered.
- **CSS rules & widths (`checked`):**
  - `app/src/v2/css/pages.css:315-316`: `.sh2 { padding: var(--s8); }`, `.sh2-ctl { display: flex; flex-wrap: wrap; gap: var(--s3) var(--s4); }`.
  - `app/src/v2/css/pages.css:324`: `@media (max-width: 479.98px) { .sh2 { padding: var(--s6) var(--s4); } .sh2-ctl .np-slide { width: 100%; } }`.
  - `app/src/v2/css/components.css:79-80, 84`: above `519.98px`, `.np-slide` is `display: inline-grid` with `padding: 0 var(--s5)` (`20px` each side) and `white-space: nowrap` per button; at `<= 519.98px`, `.np-slide { display: grid; width: 100%; }`.
  - Above `519.98px` up to ~`780px` (`.sh2` inner width `456px` at `520px`, `635px` at `699px`, `572px` at `700px` due to `.np-sheet`'s `calc(100% - 64px)`), `shkind` + `16px` gap + `shmode` exceeds the inner width, so `shmode` (`Light | Dark`) wraps onto a lone second row.
- **Changed since `b426cfa53`?** No (neither A nor B changed).

---

## 3. Clip at 320 Wide

### A. Saved Teams card score row (`.svt2-foot .np-score.sm`) at `320px` — unwrapping flex row overflows `256px` card
- **Markup (`checked`):** `app/src/v2/pages/team.js:136, 141`: `.svt2-foot` contains `<div class="np-score sm"><b>${s}</b><div class="w"><span>${V2.esc(CH.wordOf(G.s))}</span><small>Strength Score</small></div></div>`.
- **CSS rules & widths (`checked`):**
  - At `320px` viewport (`<= 479.98px`):
    - `.np-sheet` = `320px` (`components.css:110`, `overflow: auto` at `:107`).
    - `.svt2` has `padding: var(--s6) var(--s4)` (`16px` L/R, `pages.css:185`) → `288px` inner.
    - `.svt2-card` has `padding: var(--s4)` (`16px` L/R, `pages.css:185`) → **`256px` inner width** (`pages.css:168`, no `min-width: 0` on `.svt2-card` itself, though its grid track is `minmax(0, 1fr)` at `:164`).
  - `app/src/v2/css/components.css:68, 73`: `.np-score { display: flex; align-items: flex-end; gap: var(--s4); }` (no `flex-wrap: wrap`); `.np-score.sm b { font-size: var(--d64); }` (`64px` Unbounded 900 italic); `.np-score.sm .w span { font-size: var(--t20); }` (`20px` Unbounded 900 italic; repeated at `pages.css:175`).
  - `app/src/v2/css/pages.css:80`: `@media (max-width: 459.98px) { .tm-hero .np-score, .bd-score { flex-wrap: wrap; row-gap: 0; } .tm-hero .np-score .w, .bd-score .w { padding-bottom: 0; } }` (`/* Build's score too (Nov 13 second look: 'Tournament ready' ran past the edge at 320-430) */`). **`.svt2-foot .np-score` is NOT in this rule.**
  - Inside `256px`, a 2-digit `64px` Unbounded `<b>` + `16px` gap + `20px` Unbounded `"Tournament"` (`Tournament ready` / `Missing a basic`) exceeds `256px` and overflows/clips at the right edge of the card/sheet.

### B. Other `320px` clip risks checked in Saved Teams / Share modal
- `app/src/v2/css/pages.css:315, 324`: Share modal `.sh2 h2` has `font-size: var(--t34)` (`34px` Unbounded) with **no** `overflow-wrap: anywhere` (unlike Team Sheet's `.sh-t` at `pages.css:91` or Saved Teams' `.svt2-card h3` at `pages.css:170`).
- `app/src/v2/css/components.css:79, 84`: `.np-slide` uses `clip-path: polygon(10px 0, 100% 0, calc(100% - 10px) 100%, 0 100%)` with `padding: var(--s2) var(--s1)` (`4px` horizontal padding) at `<= 519.98px` — the `10px` slanted corner sits inside the outer buttons' `4px` padding (`96px` per column at `320px` for 3-button slides like `svsort` / `shkind`).
- `app/src/v2/css/pages.css:324` + `app/src/v2/css/kit.css:221`: `.sh2-acts .np-btn2` (`Copy Team Link`) has `width: 100%` at `<= 479.98px` combined with `transform: skewX(-8deg)` (`~3px` horizontal protrusion at top-right / bottom-left of a `44px`-tall button).
- **Changed since `b426cfa53`?** No.

---

## 4. Pokémon Page `pk-basics` Strip Going `3 + 1`

- **Markup (`checked`):**
  - `app/src/v2/pages/pokemon.js:55`:
    ```html
    <p class="pk-basics">
      <span>Legal in ${E(regName())}</span>
      <span>Level 50</span>
      <span>Points 0–32</span>
      <span>${p.m ? 'Holds ' + ... : megaF ? 'Has a Mega' : 'No Mega'}</span>
    </p>
    ```
  - `app/src/v2/pages/pokemon.js:63`: rendered inside `V2.kHero(...)`'s first argument (`.k-hero-card`).
- **CSS rules & widths (`checked`):**
  - `app/src/v2/css/pages.css:3623-3625`:
    - `.pk-basics { display: flex; flex-wrap: wrap; gap: var(--s1) var(--s4); margin: var(--s3) 0 0; font: 600 var(--t13)/1.5 var(--b); color: var(--k-ink2); }` (`row-gap: 4px`, `column-gap: 16px`, `13px` weight 600).
    - `@media (max-width: 479.98px) { .pk-basics { display: grid; grid-template-columns: repeat(2, max-content); } }` (`/* hP4 Nov 24: 2 + 2, not "Has a Mega" alone under 3 */`).
  - `app/src/v2/css/kit.css:94`: `.k-hero { display: grid; grid-template-columns: minmax(0, 420px) minmax(0, 1fr); gap: var(--s10); }` — so at **all desktop widths `>= 960px`**, `.k-hero-card` (and therefore `.pk-basics`) is capped at **`420px` wide**.
  - `app/src/v2/css/kit.css:115-117`: `@media (max-width: 959.98px) { .k-hero { grid-template-columns: minmax(0, 1fr); } .k-hero-card { max-width: 520px; } }`.
  - `app/src/v2/css/kit.css:151, 159`: `@media (max-width: 699.98px) { .k-hero-card { max-width: none; } }`.
- **Why it goes `3 + 1`:**
  - The 2×2 grid rule at `pages.css:3624` only applies at `viewport <= 479.98px`.
  - Above `479.98px` — specifically at **every desktop width `>= 960px`** (where `.k-hero-card` is `420px`) and on wider phones (`480px`–`~540px`) — `.pk-basics` uses `display: flex; flex-wrap: wrap`.
  - The 4 spans (`✓ Legal in Reg M-C` + `✓ Level 50` + `✓ Points 0–32` + `✓ Has a Mega` / `✓ Holds <Mega Stone>`) plus three `16px` gaps (`48px`) exceed `420px` (and for Mega Pokémon holding a named Mega Stone, can also exceed `520px` at `700`–`959px`), while the first 3 spans fit on line 1, leaving the 4th span alone on line 2 (`3 + 1`).
- **Changed since `b426cfa53`?** No.

---

## 5. Team Sheet Breaking a Word as `"M-"` / `"C"`

- **Data source (`checked`):**
  - `app/src/app/24-sheet-data.js:117, 123-124`:
    ```js
    const PAGE_REG = 'M-C';
    function regId() { const r = regInfo(); return r ? r.id : PAGE_REG; }
    function regName() { return 'Reg ' + regId(); }
    ```
  - `regName()` returns `'Reg M-C'` (and after Reg M-D starts, `'Reg M-D'`) using a **breaking ASCII hyphen `-` (`U+002D`)**, not a non-breaking hyphen `&#8209;` (`U+2011`).
- **Team Sheet markup & CSS (`checked`):**
  - `app/src/v2/pages/team.js:67`: `const reg = `${V2.esc(regName())} doubles · level 50`;`
  - `app/src/v2/pages/team.js:87`: `const lead = `${E(title)} · ${reg}.${srcOnce ? ` Spreads: ${E(srcOnce.replace(/^Most common spread$/, 'each one\'s most common'))}.` : ''}`;`
  - `app/src/v2/pages/team.js:89`: `<p class="k-lead">${lead}</p>` (and empty Team Sheet at `:69`: `<p class="k-lead">${reg}</p>`).
  - `app/src/v2/css/kit.css:12`: `.k-lead { max-width: 640px; margin: var(--s4) 0 0; font-size: var(--t17); line-height: 1.5; color: var(--k-ink2); }` (`17px Instrument Sans`, no `white-space: nowrap` around `regName()`, and no non-breaking hyphen).
- **Why it breaks as `"M-"` / `"C"`:**
  - When `E(title) + ' · Reg M-'` reaches the right edge of `.k-lead` (at `max-width: 640px` or narrower viewports), the browser's normal line-breaking rules treat the ASCII hyphen `-` in `M-C` as a valid break opportunity, splitting `M-C` across lines as `"M-"` at the end of one line and `"C"` at the start of the next.
  - Note: `team.js:88` right below it already wraps `(0–32)` in `<span class="nw">(0–32)</span>` to prevent a similar break, while `regName()` in `:67` is not wrapped and uses ASCII `-`.
- **Changed since `b426cfa53`?** No.
