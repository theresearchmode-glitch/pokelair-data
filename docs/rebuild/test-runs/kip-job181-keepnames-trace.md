# Kip Job 181 — Code Trace for `V2.keepNames(html)`

- **Date / time:** Sun Nov 29, 10:01 AM EST 2026 (`TZ=America/New_York date`)
- **Base inspected:** `origin/alt/hh-homescreen` at `478104380`
- **Method:** Code reading / `rg` across `app/src/v2/`, `app/build.mjs`, `app/static-pages.mjs`, `app/shared/`, `app/test/`, and `experiments/` (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Facts only; no design proposals.

## Headline Hazards Found (`checked`)

1. **Inside `V2.sheet(html)` and `V2.shell()` (RCDATA / text-only elements):**
   - `app/src/v2/pages/team.js:100` (`V2.openExport` → `V2.sheet(...)`): `<textarea ... data-expout>${V2.esc(x)}</textarea>` holds raw Showdown paste text (`Kommo-o`, `Ho-Oh`, `Porygon-Z`, `Heavy-Duty Boots`, `Will-O-Wisp`, `X-Scissor`, `Freeze-Dry`, etc.). Because `<textarea>` is RCDATA, wrapping words inside `<textarea>...</textarea>` with `<span class="np-nw">` puts literal `<span>` tags into the exported Showdown text and `Copy` output.
   - `app/src/v2/pages/feedback.js:21` (inside `V2.shell()`): `<textarea id="fbText2">${E(F.draft || '')}</textarea>` — same RCDATA hazard if a user's draft contains a capitalised hyphenated name and the page redraws.
   - `app/src/v2/pages/team.js:188, 190, 193, 195, 197, 201` (Edit Set `<option>`) and `app/src/v2/pages/calc.js:287` (`<option>${E(m.name)}</option>`): `<option>` is text-only in HTML5 (cannot legally contain `<span>`).
2. **`app/test/v2-minors.mjs:1595-1596` (`PS-1`) WILL BREAK if `V2.keepNames` splits `"Reg M-D."` into separate text nodes:**
   - `PS-1` walks `#main .f3-h1s` text nodes and checks `t.find(x => /Reg\s?M-[A-Z]\./.test(x.textContent)) || t.find(x => /M-[A-Z]\./.test(x.textContent))`. If `V2.keepNames` wraps `M-D` in `<span class="np-nw">M-D</span>`, the text nodes become `"M-D"` and `"."` separately, neither matches `/M-[A-Z]\./`, and `PS-1` fails with `'no reg words'`.

---

## 1. Every Other Place HTML Reaches the Page Without `V2.shell()` or `V2.sheet()`

All `innerHTML`, `outerHTML`, `insertAdjacentHTML`, and `<template>` writes under `app/src/v2/` (`checked` via `rg`), plus prerendered/static HTML, share images, and textareas.

### A. Sinks that CAN contain Pokémon, item, move, or event names (`checked`)

| File:line | Sink | What it draws | Can contain names? |
|---|---|---|---|
| `app/src/v2/shell.js:91` | `t.innerHTML = html` (`V2.toast`) | Toasts (called via `bridge.js:19` `toast()` and `shell.js:70` `V2.undoToast()`, e.g. `"Kommo-o added to your team"`, `"Removed Ho-Oh"`, `"Opened \"...\""`, `"Loaded \"...\""`) | **Yes** (Pokémon, saved team, item/move names) |
| `app/src/v2/shell.js:233` | `out.innerHTML = ...` | Global Search results (`monHit`, saved teams, places) | **Yes** (Pokémon & saved team names) |
| `app/src/v2/shell.js:481, 490, 506, 508` + `app/build.mjs:369-375, 437` | `V2.preScreen` / `V2.preBlock` → baked into public `dist/**/*.html` | Public prerendered first screen (`data-np-pre`), incl. `/pokemon/<slug>.html` (`h1`, `pkTop`), Home, Meta, Winning Teams, etc. | **Yes** (all page names, `Reg M-C`, `Kommo-o`, etc.) — `V2.preScreen` calls `V2.pages[r].draw()` directly (`shell.js:486`), bypassing `V2.shell()`! |
| `app/static-pages.mjs:56-71, 92, 99, 102` | Static HTML written to `dist/pokemon.html` and `dist/404.html` | `/pokemon` A-to-Z index (all Pokémon names + form chips) and static `404.html` (underdog card) | **Yes** (all Pokémon names; bypasses `V2.shell()`/`V2.sheet()`) |
| `app/src/v2/pages/meta.js:162` | `w.innerHTML = V2.raSpot(n)` | Meta spotlight card redraw on tap | **Yes** (Pokémon, item, ability, move names) |
| `app/src/v2/pages/build.js:33` | `h.innerHTML = V2.buildHits(i.value)` | Build "Build around" Pokémon search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/build.js:180` | `h.innerHTML = V2.bdCoreHits(i.value)` | Build core Pokémon search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/record.js:31, 47-48` | `box.outerHTML = V2.ygHtml()` / `oh.innerHTML = nh.innerHTML` | My Record / Your Games redraw & opponent search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/types.js:88` | `h.innerHTML = V2.tcHits(i.value)` | Type Chart Pokémon search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/battle.js:68` | `s.outerHTML = V2.btOppSheet()` | Battle opponent-picker sheet in-place refresh | **Yes** (Pokémon & tournament/event team names) |
| `app/src/v2/pages/battle.js:90` | `h.innerHTML = V2.buildHits(...)` | Battle opponent slot Pokémon search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/battle.js:232` | `sh.outerHTML = V2.btLogSheet()` | Battle game-log sheet in-place refresh | **Yes** (Pokémon names) |
| `app/src/v2/pages/battle.js:241` | `s.outerHTML = V2.btRecord()` | Battle record sheet in-place refresh after delete | **Yes** (Pokémon names) |
| `app/src/v2/pages/calc.js:264` | `out.innerHTML = ... L.map(V2.arnHit)` | Damage Calc Pokémon picker search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/calc.js:308` | `out.innerHTML = ... G.map(...)` | Damage Calc move picker search hits | **Yes** (move names: `Freeze-Dry`, `X-Scissor`, `Will-O-Wisp`, etc.) |
| `app/src/v2/pages/six.js:150` | `out.innerHTML = C.list.map(...)` | Add-a-Pokémon sheet search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/winning.js:132` | `w.insertAdjacentHTML('beforeend', V2.wtSug())` | Winning Teams search suggestions dropdown | **Yes** (Pokémon, item, move, ability, event names) |
| `app/src/v2/pages/matchups.js:120` | `old.outerHTML = V2.muSheetHtml()` | Matchup detail sheet in-place refresh | **Yes** (Pokémon, item, move names) |
| `app/src/v2/pages/compare.js:103` | `sh.outerHTML = V2.cxPickHtml(ui.cx.pick)` | Compare team-picker sheet "show more" refresh | **Yes** (Pokémon, saved team, tournament/event names) |
| `app/src/v2/pages/monsheet.js:86` | `cur.outerHTML = V2.monHtml(n)` | Pokémon quick-sheet in-place swap | **Yes** (Pokémon, item, move, ability, event names) |
| `app/src/v2/pages/sugs.js:242` | `el.outerHTML = V2.allSugsHtml()` | All Suggestions sheet in-place refresh | **Yes** (Pokémon, item, move names) |
| `app/src/v2/pages/sugs.js:372, 374` | `el.outerHTML = V2.typesHtml()` | Team Types sheet in-place refresh (slide / mega pick) | **Yes** (Pokémon names) |
| `app/src/v2/pages/sugs.js:392` | `out.innerHTML = r.map(...)` | Exclude-a-Pokémon picker search hits | **Yes** (Pokémon names) |
| `app/src/v2/pages/box.js:116` | `out.innerHTML = ...` | My Box add-Pokémon search hits & `"<name> is already in your box"` | **Yes** (Pokémon names) |
| `app/src/v2/pages/team.js:152, 171` | `el.outerHTML = V2.savedHtml()` / `g.innerHTML = ng.innerHTML` | Saved Teams sheet in-place refresh & sort | **Yes** (Pokémon & saved team names) |
| `app/src/v2/pages/team.js:221` | `el.outerHTML = V2.editHtml()` | Edit Set sheet in-place refresh (also contains `<option>` elements) | **Yes** (Pokémon, item, ability, move names) |
| `app/src/v2/pages/owner.js:60` | `fb.innerHTML = ...` | Owner feedback list (user-submitted text + context) | **Yes** (free-text notes & page context) |
| `app/src/v2/kit.js:156` | `p.innerHTML = ...` | Rating/metric tooltip popover (`V2.TIPS`) | **Low/possible** (static explanation prose; could mention `Reg M-C`/`M-D` if ever added) |

### B. Sinks that do NOT contain Pokémon/item/move/event names (`checked`)

- `app/src/v2/shell.js:101` (`<span>Undo</span>` button in sheet undo bar)
- `app/src/v2/shell.js:593, 724, 727` (these **are** `V2.shell()`'s own output being mounted into `#app`)
- `app/src/v2/shell.js:163` (this **is** `V2.sheet(html)` itself)
- `app/src/v2/shell.js:716` (`m.innerHTML = V2.loadingHtml()` — loading placeholder only)
- `app/src/v2/kit.js:61` (SVG type-icon `<symbol>` sprite)
- `app/src/v2/pages/meta.js:159`, `usage.js:129`, `thisweek.js:29`, `test-piles.js:12` (`V2.kMoreIn` / `V2.usMoreIn` show-more button counts only)
- `app/src/v2/pages/build.js:36, 183`, `types.js:91`, `battle.js:95`, `six.js:148, 164` (`innerHTML = ''` clearing search hits)
- `app/src/v2/pages/stampede-hero.js:106, 203` & `stampede-six.js:120` (SVG `<path>` / pause icon)
- `app/src/v2/pages/about.js:65` (contact `mailto:` link + Copy button)
- `app/src/v2/pages/owner.js:53-54, 57` (visit counts & error messages)
- `app/src/v2/pages/team.js:270` (`el.outerHTML = V2.addBtn(n)` — `"Add to My Team"` / `"On your team ✓"` / `"Your team is full..."`; `n` is only in `data-v2add="..."`)
- `app/src/v2/pages/team.js:327` (`box.innerHTML = <img src="blob:..." alt="...">` — `SV.name` is only in `alt="..."` attribute, never text)
- `app/src/v2/pages/team.js:330` (`ctl.innerHTML = V2.shCtl(...)` — `"Team Card"`, `"Team Poster"`, `"Team Sheet"`, `"Light"`, `"Dark"`)
- `app/src/v2/pages/thisweek.js:71` (`box.innerHTML = <img src="blob:..." alt="This week in Reg M-C ...">` — `regName()` is only in `alt="..."` attribute)

### C. Special cases explicitly requested (`checked`)

- **Share images (Canvas 2D):** `app/src/v2/pages/share-slab.js:19-22, 51, 53, 80`, `app/src/v2/pages/share-tape.js` (and legacy `app/src/app/44-share-card.js`, `44-share-images.js`, `61-concept-h-pages.js`, `63-weekly-data.js`, `66-extras-b.js`) draw text via Canvas `ctx.fillText(...)`. **`V2.keepNames` MUST NOT be used here**: canvas draws literal strings, so `<span class="np-nw">` would be painted verbatim as text on the PNG.
- **Showdown textareas:**
  - `app/src/v2/pages/team.js:100` (`V2.openExport` → `V2.sheet(...)`): `<textarea ... data-expout>${V2.esc(x)}</textarea>` — **DOES go through `V2.sheet(html)`**, so `V2.keepNames` MUST skip `<textarea>...</textarea>` contents or it will corrupt exported Showdown paste text.
  - `app/src/v2/pages/team.js:355` (`V2.openImport`), `compare.js:93` (`data-cxpaste-in`), `battle.js:220` (`data-btrepin`): empty `<textarea>` on render (user pastes into `.value`).
  - `app/src/v2/pages/feedback.js:21`: `<textarea id="fbText2">${E(F.draft || '')}</textarea>` — **DOES go through `V2.shell()`**, so skipping `<textarea>...</textarea>` protects user drafts too.

---

## 2. Code Reading Rendered Elements via `childNodes` / `firstChild` / `nodeValue` / `innerHTML`

Every match across `app/src/v2/` and `app/shared/` (`checked` via `rg`):

| File:line | Code | Impact of `<span class="np-nw">` around a name |
|---|---|---|
| `app/src/v2/pages/home.js:206` | `h ? [...h.childNodes].map(n => n.textContent).join(' ') : ''` | **Would insert extra spaces** around a `<span>` inside Home's `<h1>` (e.g. `Reg M-D.` → `"Reg  M-D ."` if `M-D` is wrapped inside `<h1>`). Note: currently Home's `<h1>` is built by `V2.f3Page` (`f3-h1s` has `<span class="nw">Reg M-D.</span>`), and `home.js:206` is `V2.hmSeo()` (used for static SEO summary). |
| `app/src/v2/pages/stampede-hero.js:117` | `h.querySelector('.l1').firstChild` (`t.nodeType !== 3`) | Safe today: `.l1` holds `"Sharply raise"` (no hyphenated name). |
| `app/src/v2/kit.js:62` | `document.body.appendChild(d.firstChild)` | Safe: mounts `<svg id="k-tysprite">`. |
| `app/src/v2/shell.js:568, 586, 592` | `V2.morphNode` / `V2.morphKids` / `V2.redraw` | Safe: morphs DOM trees cleanly even when a text node becomes a `<span>`. |
| `app/src/v2/shell.js:500-501, 506, 508, 645` | `box.innerHTML.length` / `d.innerHTML = h1.innerHTML` / `preM.innerHTML` | Safe: length check & verbatim HTML copy, no name string matching. |
| `app/src/v2/pages/record.js:48`, `team.js:171`, `six.js:164` | `oh.innerHTML = nh.innerHTML` / `g.innerHTML = ng.innerHTML` / truthy check on `[data-adhits].innerHTML` | Safe: copies HTML or checks non-empty; no name string matching. |
| `app/src/v2/pages/calc.js:334, 341` | `/<option[^>]* selected[^>]*>([^<]*)</.exec(h)` | Safe for `V2.shell()` (runs before `V2.shell()` returns), **would break** if `keepNames` ever ran on `<option>` strings before `V2.arnVal`. |

No other `childNodes`, `firstChild`, `lastChild`, `nodeValue`, `nextSibling`, `previousSibling`, or `.innerHTML` string-match readers exist in `app/src/v2/` or `app/shared/` (`checked`).

---

## 3. Tests Under `app/test/` Matching Rendered `innerHTML` or Text Nodes with Hyphenated Names

- **Exact `innerHTML` / `outerHTML` matches in `app/test/` (`checked` via `rg`):**
  - **0 tests** in `app/test/` match rendered `innerHTML` containing a hyphenated Pokémon, item, move, or regulation name.
  - All `innerHTML`/`outerHTML` uses in `app/test/` are either:
    - DOM parsing helpers (`d.innerHTML = ...; return d.textContent`) — `v2-partial.mjs:18`, `v2-cxev.mjs:11`, `v2-minors.mjs:160, 742, 813, 1017, 1555, 2077, 2111, 2121, 2160, 2174`, `v2.A-team.mjs:207`.
    - `app/test/v2-minors.mjs:155`: checks `document.documentElement.outerHTML.includes(c)` for expired Mystery Gift serial codes (all-caps alphanumeric, no hyphens).
    - `app/test/v2-minors.mjs:1344, 1349`: checks `.pr-parcel .pr-cv` `innerHTML === 'AB<b class="pr-d">1</b>CD<b class="pr-d">0</b>E'` (a Mystery Gift serial code, no hyphen).
    - `app/test/v2-q60.mjs:40-43`: saves/restores `.gs-blk` `innerHTML` during a temporary DOM rewrite.
- **HOWEVER — 1 test in `app/test/` breaks on `childNodes` text-node splitting of `"Reg M-D."` (`checked`):**
  - **`app/test/v2-minors.mjs:1595-1596` (`PS-1`):**
    ```js
    const t = [...(function walk(n, a) { for (const c of n.childNodes) c.nodeType === 3 ? a.push(c) : walk(c, a); return a; })(h, [])];
    const node = t.find(x => /Reg\s?M-[A-Z]\./.test(x.textContent)) || t.find(x => /M-[A-Z]\./.test(x.textContent));
    if (!node) return 'no reg words';
    ```
    If `V2.keepNames` wraps `M-D` in `<span class="np-nw">M-D</span>` inside `#main .f3-h1s` (which already wraps `Reg M-D.` in `<span class="nw">`), the text node `"Reg M-D."` splits into `"Reg "`, `"M-D"`, and `"."`. Neither text node matches `/Reg\s?M-[A-Z]\./` or `/M-[A-Z]\./`, so **`PS-1` fails with `'no reg words'`**.
- **Bonus check (`experiments/`):**
  - `experiments/same-*.mjs` / `same-*.cjs` compare `innerHTML` of the *legacy* app (`#slots`, `#sugs`, `#dcOut`, `#bmOut`, `#npSheetOut`, etc.) — none of those run on `V2.shell()` / `V2.sheet()`.
  - `experiments/privacy-public-test.mjs:20`: checks `outerHTML.includes('hello@nastyplot.org')` (no hyphenated name).
