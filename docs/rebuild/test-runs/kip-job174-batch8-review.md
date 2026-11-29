# Kip Job 174 — Bug Review of `556c7ec3..origin/alt/hh-batch8` (`eadbed010`)

- **Date / time:** Sun Nov 29, 8:45 AM EST (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff 556c7ec3..origin/alt/hh-batch8` (`eadbed010`, 9 files, +52 / −18 lines)
- **Method:** Code reading only (`git diff`, `grep -rn`, direct file reads). Browser checks **not checked** on this machine (needs a browser check: HH/Maggi/Sky).

---

## Summary Table

| # | Area | Verdict | Real bug? | File:line |
|---|---|---|---|---|
| 1 | Usual suspects grid (`infosheet.css`) | Clean (shadowed earlier lines) | No (harmless dead CSS) | `app/src/v2/css/infosheet.css:41,43,46,49-51` |
| 2 | `V2.isFit` desktop steps (`infosheet.js`) | Clean | No | `app/src/v2/pages/infosheet.js:59-78,95,108,127,172` |
| 3 | Stat strips (`:has` rules, `infosheet.css`) | Minor cosmetic asymmetry at `700–719.98px` | Low (cosmetic) | `app/src/v2/css/infosheet.css:26-28,73-75` |
| 4 | Mystery Gift sheet (`postroom.js`) | Escaping clean; **2 minor real edge cases** (unknown move → dead `<button>`, moves-only gift → empty `<dl>` with `2px` top rule) | **Yes (Low)** | `app/src/v2/pages/postroom.js:126-130`, `app/src/v2/kit.js:68-73`, `app/src/v2/css/sd-postroom.css:120` |
| 5 | Saved Teams (`shell.js` `mgName`, `team.js` header buttons) | Clean (header `Delete` stays visible while confirm row shows) | No | `app/src/v2/shell.js:33,43`, `app/src/v2/pages/team.js:133-139,153-169` |
| 6 | Footer (`shell.css` `:has(> :nth-child(7))`) | Clean (`:111` shadowed by `:114`) | No (harmless dead CSS) | `app/src/v2/css/shell.css:111,114-115` |
| 7 | Battle (`.pp2-seam` `z-index: 2`) | Clean — nothing that must sit above it sits under it | No | `app/src/v2/css/pages.css:1439`, `shell.css:2,44`, `components.css:104-124,172` |
| 8 | `share-slab.js` | Dead `item` var (`topItems(m.p)` still called) + unused `ic` param | Low (dead code) | `app/src/v2/pages/share-slab.js:6,24` |

---

## Detailed Review (Facts Only)

### 1. Usual suspects grid (`app/src/v2/css/infosheet.css:49-51`)
- **Checked (`infosheet.js:43`, `infosheet.css:40-51`):** `.is-u` always has 4 children: `.np-mon`, `<b>`, `<em class="u">`, `<small>`. Lines `:49-51` override `:41,43,46` with equal specificity later in the same file (`grid-template-columns: 48px minmax(0,1fr)`, `.np-mon` `grid-row: 1/4`, `b`/`em`/`small` in `grid-column: 2` on rows 1/2/3).
- **Finding (dead CSS, harmless):** Earlier declarations at `:41` (`grid-template-columns`), `:43` (`.is-u .np-mon{grid-row:1/3}`), and `:46` (`.is-u small{grid-column:2/4}`) are now shadowed by `:49-51`. No bug.

### 2. `V2.isFit` desktop steps (`app/src/v2/pages/infosheet.js:59-78`)
- **Runs on open:** Called synchronously after `V2.sheet(...)` in all 4 openers — `openMoveSheet` (`:95`), `openAbilitySheet` (`:108`), `openItemSheet` (`:127`), `openNatureSheet` (`:172`).
- **Runs on resize & font load:** `:77-78` attaches one `resize` handler (`cancelAnimationFrame` + `requestAnimationFrame(V2.isFit)`) and `document.fonts.ready` + `document.fonts.addEventListener('loadingdone', ...)` guarded by `V2._isFitOn`.
- **Can it loop?** No — finite loops (`[34, ...V2.IS_FS]` = 8 steps on desktop; `[28, 26, 24]` + `V2.IS_FS` ≤ 10 steps on phone) and never triggers `resize` or font events.
- **Can it leave a stale `data-fs`?** No — `:61` runs `h.removeAttribute('data-fs'); if (pn) pn.classList.remove('is-stk');` unconditionally at the top of every call, and `:73` resets `h.style.overflowWrap = ''` before returning on desktop.
- **Desktop column measurement (`:66-68`):** `cell = [...tab.children].find(c => c.contains(h)) || h` resolves to `.is-pn` (column 1 of `.is-tab`'s `minmax(0,1fr) auto` grid at `infosheet.css:8`) when a picture is present, or `.is-tn` when absent; `cell.getBoundingClientRect().right - 1` is measured before `overflowWrap = 'normal'`.
- **Result:** Clean; no bug found.

### 3. Stat strips (`app/src/v2/css/infosheet.css:28,74`)
- **Checked (`infosheet.js:91,106,124,169`):** Only non-neutral Nature sheets have 4 `.is-stats` children (`Move` = 6, `Ability` = 3, `Item` = 3, neutral `Nature` = 2), so `:has(> :nth-child(4):last-child)` matches only non-neutral Natures.
- **Low cosmetic finding (`infosheet.css:26-28`):** At `700–719.98px`, `:28` sets `border: 0` on `div:nth-child(2n)` (children 2 and 4), but does not clear `margin-right: var(--s3)` (`12px`) from `:27`. Child 4 (`:last-child` at `:26`, specificity `(0,2,1)`) beats `.is-stats div` (`(0,1,1)` at `:27`) and gets `margin: 0`, whereas Child 2 keeps `margin-right: var(--s3)`.
  - **How to trigger:** Open a non-neutral Nature sheet (e.g., Adamant) at viewport width `700–719px`; row 1's right cell (`Lowers`) has `12px` right margin while row 2's right cell (`Teams`) has `0`. (No overflow or overlap; phone `<= 699.98px` at `:75` sets `margin: 0; border: 0` on all `div`s.)

### 4. Mystery Gift sheet (`app/src/v2/pages/postroom.js:122-130`)
- **Escaping check (all fields safe):**
  - `g.mon`: validated against `V2.byName.get(mon)` (`:53`), escaped in `V2.mon` (`shell.js:43`) and `data-v2mon="${E(g.mon)}"` (`:129`).
  - `V2.PR_HOW[g.how]`: `g.how` is `'event'` or `'serial'` (`:41`), mapped to literal `'Event gift'` / `'Serial code'` (`:56`).
  - `g.name`, `g.nature`, `g.ability`, `g.held`, `g.extras.join(', ')`, `V2.disp(g.mon)`: all passed through `E(...)` (`V2.esc`, `:123,126,127,129`).
  - `g.src`: URLs filtered through `V2.safeUrl` (`https:` only, `:50`) and escaped with `E(x.url)`; link text escaped with `E(x.name || 'Source')` (`:130`).
  - `g.moves`: passed to `V2.kMove(m)` (`kit.js:68-73`), which escapes `name` via `V2.esc(name)` and `V2.kAttrs`.
- **Finding 4a (Low, real bug — dead button on unknown move name):**
  - **Location:** `app/src/v2/pages/postroom.js:128` → `app/src/v2/kit.js:64-73` → `app/src/v2/pages/infosheet.js:85-86`.
  - **What goes wrong:** If a Mystery Gift in `post.js` lists a move name not in `mvByName` or `INFO_TEXT.mv` (e.g. an event-exclusive move like `"Celebrate"` or a typo), `V2.kMove(m)` does not crash (it renders type label `"Move"` and escapes the name), **but** `kit.js:69` still emits `<button type="button" class="k-move" data-v2info="mv" data-v2infon="..." aria-haspopup="dialog">` because it only checks `typeof V2.openInfo === 'function'`. Clicking that button calls `V2.openMoveSheet(m)` (`infosheet.js:86`: `if (!m && !T[0]) return;`), which silently does nothing (dead button). (Contrast with `V2.kAbil`/`kItem`/`kNat`, which fall back to plain text when no sheet exists.)
  - **How to trigger:** Add a gift in `POST.gifts` with `mon: "Pikachu", moves: ["Celebrate"]`, open its stamp on `#gifts`, and click the `"Celebrate"` move ticket.
- **Finding 4b (Low, cosmetic — stray top border when `<dl>` is empty):**
  - **Location:** `app/src/v2/pages/postroom.js:115,127` + `app/src/v2/css/sd-postroom.css:120`.
  - **What goes wrong:** `prStamp` (`:115`) opens `prSet` whenever `g.mon && (g.nature || g.moves.length)`. If a Pokémon gift has `moves` but no `nature`/`ability`/`held`/`extras`, `:127` renders an empty `<dl class="pr-setdl"></dl>`, which still draws `border-top: 2px solid var(--k-ink)` (`sd-postroom.css:120`) as a stray black line above `Moves`.
  - **How to trigger:** Open `V2.prSet` for a gift with `moves: ["Protect"]` and no `nature`, `ability`, `held`, or `extras`.

### 5. Saved Teams (`app/src/v2/shell.js:43`, `app/src/v2/pages/team.js:133-139,153-169`)
- **`V2.mon` `mgName` (`shell.js:43`, `shell.js:33`, `components.css:49-51`):** Suppresses `.np-megatag` over the 56px sprite (`&& !o.mgName`) and renders `<b>${V2.nameHtml(V2.disp(n))}</b>`. `V2.nameHtml` escapes all names and outputs `<span class="mg">Mega</span>` for Megas and `<span class="mg none" aria-hidden="true">&nbsp;</span>` for non-Megas; `components.css:50-51` sets `.np-mon b .mg{display:block}` and `.mg.none{visibility:hidden}`, keeping all 6 names level. **Clean.**
- **Header `Rename` / `Delete` buttons (`team.js:135,154-169`):**
  - Both carry `data-svact="ren"` / `data-svact="del"` and `data-id="${id}"`, still handled by the delegated click listener at `:154,157,164`.
  - Focus restoration on Cancel (`renx`, `:163`), Save (`submit`, `:169`), and Keep (`delx`, `:165`) targets `[data-svact="ren"][data-id=...]` and `[data-svact="del"][data-id=...]`, both present in `<header>`.
  - **Note (non-breaking):** While `U.del === t.id`, the header `Delete` button remains visible above the card while `.svt2-del` (`"Delete <name>? [Delete] [Keep]"`) replaces `.svt2-acts` at the bottom (`:135,138`). Clicking the header `Delete` again simply re-runs `U.del = id` and focuses `Keep`. **No bug.**

### 6. Footer (`app/src/v2/css/shell.css:111-115`)
- **Checked (`shell.css:111-115`):** At `700–749.98px`, `.np-foot>nav:has(> :nth-child(7))` triggers only when 7+ footer links exist (Owner + Send Feedback + 5 standard links), sets `row-gap: 0`, inserts a zero-height `::before` break (`order: 1; height: 0; min-height: 0; margin: 0; padding: 0`), and moves links 5–7 to `order: 2` (4 + 3 rows, no empty gap). 5- and 6-link footers are untouched.
- **Finding (dead CSS, harmless):** `shell.css:111` (`@media (min-width:700px) and (max-width:799.98px){.np-foot>nav{column-gap:var(--s4)}}`) is completely shadowed by `:114` (`@media (min-width:700px) and (max-width:859.98px){.np-foot>nav{column-gap:var(--s3);flex-wrap:wrap}}`). No bug.

### 7. Battle (`.pp2-seam` `z-index: 2`, `app/src/v2/css/pages.css:1439`)
- **Checked against every overlay / chrome z-index:**
  - `.np-dock`: `z-index: 15` (`app/src/v2/css/components.css:124`)
  - `.np-head`: `z-index: 20` (`app/src/v2/css/shell.css:2`)
  - `.np-bar` (phone bottom bar): `z-index: 20` (`app/src/v2/css/shell.css:44`)
  - `.np-toast` (with sheet open): `z-index: 39` (`components.css:172`), normal: `z-index: 50` (`components.css:112`)
  - `.np-scrim`: `z-index: 40` (`components.css:104`)
  - `.np-sheet`: `z-index: 41` (`components.css:107`)
- **Result:** Every overlay, sticky bar, sheet, and toast sits strictly above `z-index: 2`. Inside `.pp2-board`, `.pp2-side` has `z-index: auto`, so `z-index: 2` only lifts `.pp2-seam` (`VS`) above the adjacent team cards. **Clean; no bug.**

### 8. `share-slab.js` (`app/src/v2/pages/share-slab.js:6,24`)
- **Finding (Low, dead code):** Removing the item-drawing line at `:24` left two unused items in `V2.slabCard` (`:6`):
  1. Local variable `item` — still invokes `topItems(m.p)` on every card draw even though `item` is never read.
  2. 10th parameter `ic` (item colour) — never read.
  *(Also comment at `:4` still says `"the six with their items"`.)*
- **Impact:** Harmless (no crash or visual defect), just unnecessary `topItems(m.p)` calls per rendered card.
