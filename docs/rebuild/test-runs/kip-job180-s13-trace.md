# Kip Job 180 — Code Trace (Pokémon `pk-nm` / `pk-basics`, Team Sheet `"M-"`/`"C"` & 2px Overflow at 970–990)

- **Date / time:** Sun Nov 29, 9:40 AM EST 2026 (`TZ=America/New_York date`)
- **Revision inspected:** `origin/alt/hh-homescreen` at `2d7c9dd6e` (`Batch 9: take batch 8's Saved Teams fix`).
  - **Note on `c3680b6d` / `V2.keepHy`:** As of Sun Nov 29, 9:40 AM EST, commit `c3680b6d` is **not on `origin`** (`git fetch origin && git rev-parse --verify c3680b6d` failed; `rg keepHy app/src/v2/` returned 0 matches). Therefore `V2.keepHy`'s own implementation is **not checked**; the markup, `V2.nameHtml`, JSON-LD, SEO, CSS, and width facts below are all **checked** on `2d7c9dd6e`.
- **Method:** Code reading only (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Facts only; no visual proposals.

---

## 1. Pokémon Page Heading `"The file on Kommo-o."` (`h1 em.pk-nm`)

### Where it is built (`checked`)
Built in **two** places with identical markup:
1. **Live page draw (`app/src/v2/pages/pokemon.js:210`):**
   ```js
   V2.kHead({
     kicker: `CASE FILE${dex ? ' #' + dex : ''} · POKÉMON`,
     h1Html: `The file on <em class="pk-nm">${V2.nameHtml(V2.disp(p.n))}.</em>`,
     lead
   }).replace('<h1 class="k-h1 u">', '<h1 class="k-h1 u" id="pk-name">')
   ```
2. **Public prerendered first screen (`V2.preScreen('pokemon', mon)`, `app/src/v2/shell.js:481`):**
   ```js
   V2.kHead({
     kicker: `CASE FILE${dex ? ' #' + dex : ''} · POKÉMON`,
     h1Html: `The file on <em class="pk-nm">${V2.nameHtml(V2.disp(p.n))}.</em>`,
     lead
   }).replace('<h1 class="k-h1 u">', '<h1 class="k-h1 u" id="pk-name">')
   ```
   (`V2.kHead` at `app/src/v2/kit.js:8` inserts `h1Html` verbatim inside `<h1 class="k-h1 u">${h1Html || ''}</h1>`.)

### What `V2.nameHtml` returns (`checked`, `app/src/v2/shell.js:33`)
```js
V2.nameHtml = d => d.startsWith('Mega ')
  ? `<span class="mg">Mega</span> ${V2.esc(d.slice(5)).replace(/ ([XYZ])$/, '\u00a0$1')}`
  : `<span class="mg none" aria-hidden="true">&nbsp;</span>${V2.esc(d)}`;
```
- **Critical markup constraint for `V2.keepHy` (`checked`):**
  - For any non-Mega Pokémon (including `Kommo-o`, `Ho-Oh`, `Porygon-Z`, `Jangmo-o`, `Hakamo-o`, `Chien-Pao`, `Ting-Lu`, `Chi-Yu`, `Wo-Chien`), `V2.nameHtml(V2.disp(p.n))` returns **HTML containing `aria-hidden="true"`** — which has an ASCII hyphen `-` inside the attribute name `aria-hidden`!
  - Therefore:
    - Wrapping the **HTML return value** of `V2.nameHtml(...)` in a string-replacing `V2.keepHy` that replaces `-` everywhere would corrupt `aria-hidden="true"` into `aria&#8209;hidden="true"` (breaking the HTML attribute).
    - Wrapping the **plain-text argument** `V2.disp(p.n)` before `V2.nameHtml(...)` is safe **only if** `V2.keepHy` returns plain text (e.g., substituting `\u2011` non-breaking hyphen, which `V2.esc` passes through unchanged) — if `V2.keepHy` returns HTML (e.g., `<span class="nw">...</span>`), `V2.nameHtml` calls `V2.esc(...)` on it and would escape the `<span>` tags into literal text!
    - Applying `V2.keepHy` inside `V2.nameHtml` on the text portion only (or outside HTML tags only) avoids both hazards.
  - (`V2.keepHy`'s actual body is **not checked** because `c3680b6d` is not on `origin` yet.)

### JSON-LD and SEO text (`checked`)
- **Build-time JSON-LD (`app/build.mjs:434, 437`):** Built from `const name = disp(p.n)` passed to `pokemonLd(s, name, {title, desc, ...})`. Does **not** read `h1` or `V2.nameHtml`.
- **Runtime JSON-LD (`app/build.mjs:257`):** Reads `byName.get(slug).d` or `disp(ROSTER[i].n)`. Does **not** read `h1` or `V2.nameHtml`.
- **SEO `<title>` & `<meta description>` (`app/build.mjs:434`, `app/src/v2/pages/pokemon.js:204`):** Built from `disp(p.n)` / `V2.pubTitle(V2.disp(p.n))` and `pokemonDesc(p, descCtx)`. Does **not** read `h1` or `V2.nameHtml`.
- **Prerendered `<div data-np-pre="pokemon">` in `dist/pokemon/<slug>.html` (`app/build.mjs:375, 437` → `app/src/v2/shell.js:481`):** **Does** render `h1 em.pk-nm` via `V2.nameHtml(V2.disp(p.n))`. Note: if `V2.keepHy` replaces ASCII `-` (`U+002D`) with Unicode non-breaking hyphen `‑` (`U+2011`) in the `<h1>` text node, then the `<h1>` text in static HTML and DOM `textContent` becomes `Kommo\u2011o` instead of `Kommo-o`; whereas wrapping with `<span class="nw">` keeps ASCII `U+002D` in the `<h1>` text node. (For comparison, `lead` at `pokemon.js:206` and `shell.js:476` already uses `regName().replace(/ /g, '\u00a0').replace(/-/g, '\u2011')`.)

---

## 2. `p.pk-basics` Legality Line (`✓ Legal / ✓ Has a Mega / ✓ Holds Charizardite Y`)

### Markup (`checked`)
- `app/src/v2/pages/pokemon.js:55`:
  ```js
  const basics = `<p class="pk-basics"><span>Legal in ${E(regName())}</span><span>Level 50</span><span>Points 0–32</span><span>${p.m ? 'Holds ' + (V2.pkTry(() => stoneFor(p), '') ? V2.kItem(V2.pkTry(() => stoneFor(p), '')) : 'its Mega Stone') : megaF ? 'Has a Mega' : 'No Mega'}</span></p>`;
  ```
- `app/src/v2/pages/pokemon.js:63`: Placed inside `V2.kHero(...)`'s first argument → `.k-hero-card` (the left card column).

### CSS rules on `.pk-basics` (`checked`, `app/src/v2/css/pages.css:3623-3625`)
```css
.pk-basics{display:flex;flex-wrap:wrap;gap:var(--s1) var(--s4);margin:var(--s3) 0 0;font:600 var(--t13)/1.5 var(--b);color:var(--k-ink2)}
@media (max-width:479.98px){.pk-basics{display:grid;grid-template-columns:repeat(2,max-content)}} /* hP4 Nov 24: 2 + 2, not "Has a Mega" alone under 3 */
.pk-basics span::before{content:"✓ ";color:var(--k-plot-text);font-weight:800}
```
(`--s1: 4px`, `--s4: 16px`, `--t13: 13px` — `tokens.css:103, 105`.)

### Widths at `480–490` and `700–2560`, and why Mega Charizard Y's card column is narrow (`checked`)
Page wrapper `.ra` has `padding: 0 var(--gut) var(--s16)` (`pages.css:1677`), where `--gut` (`tokens.css:107, 243-245`) is `16px` (`<= 699.98px`), `48px` (`700–1179.98px`), `96px` (`1180–2111px`), and `max(96px, (100vw - 1920px)/2)` (`>= 2112px`).

| Viewport band | Active hero / card-column CSS (`file:line`) | `.k-hero-card` (`.pk-basics`) width | Active `.pk-basics` layout |
|---|---|---|---|
| `<= 479.98px` | `kit.css:151, 159` (1 col, `max-width: none`); `pages.css:3624` | `vw - 32px` (`288`–`447px`) | `display: grid; grid-template-columns: repeat(2, max-content)` (**2 + 2**) |
| **`480–490px`** (up to `699.98px`) | `kit.css:151, 159` (1 col, `max-width: none`); `pages.css:3624` **no longer matches** | **`448–458px`** (`vw - 32px`) | `display: flex; flex-wrap: wrap` → 4 items + 3 × `16px` gaps exceed `448–458px`, so **`3 + 1`** |
| **`700–959.98px`** | `pages.css:3656-3657`: `.pkf .k-hero { grid-template-columns: minmax(0, 1fr) minmax(0, 216px); gap: var(--s5) var(--s6); }` (`24px` col gap; `.k-hero-card { max-width: none; }`) | **`vw - 96 - 216 - 24 = vw - 336px`**: **`364px`** at `700px`, **`432px`** at `768px`, **`498px`** at `834px`, **`614px`** at `950px` | `display: flex; flex-wrap: wrap` → **`3 + 1`** whenever total exceeds `vw - 336px` (for Mega Charizard Y, `✓ Holds Charizardite Y` is much wider than `✓ Has a Mega` / `✓ No Mega`, keeping it `3 + 1` past `~830px`) |
| **`960–2560px`** | `pages.css:3650` + `kit.css:94`: `.pkf .k-hero { grid-template-columns: minmax(0, 420px) minmax(0, 1fr); gap: var(--s5) var(--s10); }` | **Capped at `420px` at every width from `960px` to `2560px`** | `display: flex; flex-wrap: wrap` → 4 items + `48px` gaps exceed `420px`, so **`3 + 1`** at all desktop widths `960–2560px` |

- **Why Mega Charizard Y's card column is narrow:**
  1. At `700–959.98px`, `pages.css:3656` reserves a `216px` right column for `.k-facts.pk-hfx` + `24px` gap + `96px` gutters (`336px` total), leaving only `364px` at `700px` (`432px` at `768px`).
  2. At `>= 960px`, `pages.css:3650` and `kit.css:94` explicitly cap column 1 (`.k-hero-card`) at `minmax(0, 420px)` regardless of viewport width (`960–2560px`).
  3. Mega Charizard Y's 4th item (`✓ Holds Charizardite Y`) is significantly longer than `✓ Has a Mega` / `✓ No Mega`, and the `2 × 2` grid rule at `pages.css:3624` only fires at `max-width: 479.98px`.

---

## 3. Team Sheet: `"Reg M-"`/`"C"` Break at 350 & 2px `.np-sheet` Overflow at 970–990

### A. `"Reg M-C doubles"` (`.ts2 .k-lead`) breaking `"Reg M-"` / `"C"` at `350px` (`checked`)
- `app/src/app/24-sheet-data.js:117, 123-124`: `PAGE_REG = 'M-C'`; `regName()` returns `'Reg ' + regId()` → `'Reg M-C'` with a **breaking ASCII hyphen `-` (`U+002D`)**.
- `app/src/v2/pages/team.js:67`: `const reg = `${V2.esc(regName())} doubles · level 50`;` (no `replace(/-/g, '\u2011')`, no `<span class="nw">`, unlike `pokemon.js:206` which replaces space with `\u00a0` and `-` with `\u2011`, and unlike `team.js:88` which wraps `(0–32)` in `<span class="nw">`).
- `app/src/v2/pages/team.js:87, 89` (and empty Team Sheet at `:69`):
  - `const lead = `${E(title)} · ${reg}.${srcOnce ? ... : ''}`;`
  - `<p class="k-lead">${lead}</p>`
- `app/src/v2/css/kit.css:12`: `.k-lead { max-width: 640px; margin: var(--s4) 0 0; font-size: var(--t17); line-height: 1.5; color: var(--k-ink2); }`.
- At `350px` viewport: `.np-sheet` = `350px` (`components.css:110`), `.ts2` has `padding: var(--s6) var(--s4)` (`16px` L/R at `<= 699.98px`, `pages.css:86`), so `.ts2 .k-lead` is `318px` wide. When `<title> · Reg M-` hits the `318px` right edge, normal CSS line breaking splits `M-C` at the ASCII hyphen into `"Reg M-"` / `"C"`.

### B. Which element causes the `2px` `.np-sheet` horizontal overflow at `970–990px` (`checked`)
- **The overflowing element is `.sh-file .k-art` (`app/src/v2/css/kit.css:42`) on the right-hand column of `.sh-dossier` (cards 2, 4, 6).**
- **Exact CSS rules (`checked`):**
  1. `app/src/v2/css/components.css:107`: `.np-sheet { width: min(1120px, calc(100% - 64px)); overflow: auto; }`.
  2. `app/src/v2/css/pages.css:85`: `.ts2 { padding: var(--s8); }` → **`32px` right padding** (`32px` left + `32px` right = `64px`).
  3. `app/src/v2/css/kit.css:26`: `.k-plan { padding: 0 0 var(--s16) 72px; }` → `72px` left, `0px` right.
  4. `app/src/v2/css/pages.css:99, 124`:
     - Default (`>= 1000px`): `.sh-dossier { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 72px 24px; }`.
     - `@media (max-width: 999.98px)`: `.sh-dossier { grid-template-columns: repeat(2, minmax(0, 1fr)); }` (still `24px` column gap).
  5. `app/src/v2/css/kit.css:40, 42`: `.k-plate` has default `overflow: visible`, and inside it:
     ```css
     .k-art { position: absolute; z-index: 0; left: 50%; top: -56px; width: 118%; max-width: none; height: 152px; transform: translateX(-50%); ... }
     ```
- **Exact geometry arithmetic (`checked` from CSS):**
  - Because `.k-art` is `width: 118%` centered (`left: 50%; transform: translateX(-50%)`), it extends **`9%` (`0.09 × W`) past the right edge of its `.k-plate`** (and `.sh-file`).
  - For the right column of the 2-column `.sh-dossier` (`700–999.98px`), `W = (vw - 64 - 64 - 72 - 24) / 2 = (vw - 224) / 2` (with overlay / 0px scrollbar):
    - `vw = 930px`: `W = 353px` → `0.09 × W = 31.77px` (`<= 32px` `.ts2` right padding → **0px overflow**).
    - `vw = 960px`: `W = 368px` → `0.09 × W = 33.12px` → **`+1.12px`** past `.np-sheet` right edge.
    - **`vw = 970px`**: `W = 373px` → `0.09 × W = 33.57px` → **`+1.57px` (~2px overflow)**.
    - **`vw = 980px`**: `W = 378px` → `0.09 × W = 34.02px` → **`+2.02px` (2px overflow)**.
    - **`vw = 990px`**: `W = 383px` → `0.09 × W = 34.47px` → **`+2.47px` (2–3px overflow)**.
    - **`vw = 1000px`**: `.sh-dossier` switches to **3 columns** (`pages.css:99`), dropping `W` to `(1000 - 64 - 64 - 72 - 48) / 3 = 250.7px` → `0.09 × W = 22.56px < 32px` → **0px overflow** (and at max sheet width `1120px`, `W = 312px` → `0.09 × W = 28.08px < 32px` → **0px overflow** through `2560px`).
  - (With a `15px` classic vertical scrollbar inside `.np-sheet`, `W` is `7.5px` narrower, reducing protrusion by `0.68px` — still `+0.89px` to `+1.80px` at `970–990px`, peaking at `990px` and vanishing at `1000px`.)
  - No other descendant of `.ts2.sh2` (`.k-go`, `.k-moves`, `.sh-kv`, `.sh-stats`) has `width > 100%` or exceeds `W` at `970–990px` (`checked`).
