# Kip Job 189 — Batch 9 Page-Height Rule Trace (390px / 760px) & Test Limits

- **Date / time:** Sun Nov 29, 11:18 AM EST 2026 (`TZ=America/New_York date`)
- **Diff inspected:** `git diff origin/claude/design6...origin/alt/hh-homescreen -- app/src/v2/css` (`fa37317d2...b2a752478`, 9 CSS files, +80 / -6 lines).
- **Method:** Code inspection only (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Facts only; no design proposals.

---

## Part 1: Every Other Batch 9 CSS Rule Matching `390px` or `760px` on Home, My Team, Battle, Meta, or This Week (`checked`)

*(Excluding the two rules HH already narrowed from `<420` / `<400` to `<380`: `ratings.css:58` `.sd-top ol` and `team-frame.css:365` `.pty2 .mtf-score`.)*

| File:line | Rule & range | Matches `390px` / `760px`? | Pages affected | Can change page height? |
|---|---|---|---|---|
| `app/src/v2/css/shell.css:115-116` | `:115`: `@media (max-width:699.98px){.np-foot>nav:has(> :nth-child(7)){display:grid;grid-template-columns:repeat(2,max-content);...}}`<br>`:116`: `@media (min-width:700px) and (max-width:799.98px){.np-foot>nav:has(> :nth-child(7)){...}}` (widened from `749.98px`) | **Yes (`390px` on `:115`; `760px` on `:116`)** — **ONLY when footer `<nav>` has 7+ links** | All pages (Home, My Team, Battle, Meta, This Week) | **In CI (`file://` build, 5 footer links): No (0px).** On public site (`Send Feedback` + `Get the App` = 7 links) or Claude owner+feedback (7 links): at `760px`, forces 4 + 3 (2 rows, up to `+44px` if 1 row previously fit); at `390px`, 2-col × 4-row grid (`176px` vs prior flex-wrap). |
| `app/src/v2/css/components.css:50` | `.np-nw{white-space:nowrap}` (paired with `V2.keepNames` at `shell.js:38-40, 170, 654`) | **Yes (unconditional: `390px` and `760px`)** | All pages (Home, My Team, Battle, Meta, This Week) | **Yes (conditional):** anywhere a capitalised hyphenated name (`Kommo-o`, `Ho-Oh`, `Reg M-C`) or short-ending token (`top-8`, `2-1`, `0-32`) previously broke at the hyphen on line 1, keeping it whole can push the token to line 2 (`+1 line`, ~`18–24px`). |
| `app/src/v2/css/battle-target.css:42` | `@media (max-width:399.98px){.btg-grp{column-gap:var(--s2)}.btg-row{column-gap:0}}` (paired with `battle-target.js:81` removing `\u00a0` before 1–2 char item suffixes) | **Yes (`390px` only; excludes `760px`)** | **Battle** | **Minor (+1 line on Battle only):** CSS tightens horizontal gaps (0 height growth), while `battle-target.js:81` allows Mega Stones like `Charizardite Y` to wrap onto 2 lines (`~+16–18px` on a row that wraps). |
| `app/src/v2/css/pages.css:4381-4383` | `.wk2-bn{container:wkbn / inline-size}`<br>`@container wkbn (max-width:259.98px){.wk2-bn b{font-size:var(--t24)}}`<br>`@container wkbn (max-width:169.98px){.wk2-bn b{white-space:normal}}` | **Yes (`390px` and `760px`, via container width)** | **This Week** | **At `390px`: 0px** (`.wk2-bn` is `210px`, matching `max-width:259.98px`, which sets `24px` — identical to `pages.css:4428` already active at `<= 699.98px`; does not hit `169.98px`).<br>**At `760px`:** if `.wk2-bn` is `170–259px`, shrinks `b` from `34px` to `24px` (`-10px`); if `< 170px`, `white-space: normal` wraps `2.2% → 5.9%` (`+24px`). |
| `app/src/v2/css/pages.css:2881` | `.tk:not(.big) .tk-five>.np-mon{flex:0 1 auto;min-width:0}` | **Yes (unconditional: `390px` and `760px`)** | **This Week** (& Events) | **No (0px):** shrinks sprites horizontally only; does not add rows or height. |

### Batch 9 CSS rules that do NOT affect `390px`/`760px` on those 5 pages (`checked`)
- `ratings.css:24` (`1100–1319.98px`) & `ratings.css:59` (`1100–1279.98px`) — exclude `390px` and `760px`.
- `pages.css:126` (`.sh-dossier .k-art`, Team Sheet modal only), `pages.css:183-187` (`.svt2-card`, Saved Teams modal only), `pages.css:2158-2161` (`.us-ax`, Usage page only, fixed `height: 20px`), `pages.css:3281` (`900–1099.98px`, excludes `390`/`760`), `pages.css:3645` (`.pk-basics`, Pokémon page only).
- `plot.css:49, 494` (Build page only), `sd-postroom.css:80, 128, 177` (Mystery Gifts page/sheet only), `install.css:1-28` (`/install` page only).

---

## Part 2: Exact Limits & Measurement Code for the 4 Failing Tests (`checked`)

| Test | File:line | Viewport & page state | How it measures | Exact limit |
|---|---|---|---|---|
| **1. `v2-minors` `'HQ Tools'`** | `app/test/v2-minors.mjs:664, 666, 669` | `#home` at `390×844` (returning visitor: `localStorage['cc2.welcomed'] = '"1"'`, `reducedMotion: 'reduce'`, removes `#main .sdp-nw` What's New slip before measuring) + iPad `820×1180` | `h = document.documentElement.scrollHeight`<br>`scr = +(h / 844).toFixed(2)` (`:664`)<br>`hi = document.documentElement.scrollHeight` at `820×1180` (`:666`) | **`scr <= 8.05`** screens at `390×844` (`<= 6,798px` before rounding to 2 decimals; `:669`); **`hi <= 7300`** px at `820×1180` (`:666`). |
| **2. `v2-minors` `'Sim, Nov 18 (C)'`** | `app/test/v2-minors.mjs:1906-1908, 1915-1917` | `#team` at `390×844` (`hasTouch: true`), default sample team on CI's frozen data, waits until `.sg2-wait` clears + `1200ms` | `H = document.documentElement.scrollHeight`<br>`scr = +(H / 844).toFixed(2)`<br>`opt = /Optional swaps:/.test(document.body.innerText)` (`:1915`) | **`scr <= lim`** where **`lim = r.opt ? 4.78 : 4.35`** (`:1916-1917`). On frozen data with optional swaps: `<= 4.78` screens (`<= 4,038px` before rounding). |
| **3. `v2-minors` `'MT390-1'`** | `app/test/v2-minors.mjs:300-309` | `#team` at `390×844` (`hasTouch: true`), seeded `localStorage['cc2.state']` (Sun Tailwind sample + 36-mon box) and `localStorage['cc2.pool'] = '"box"'` (no optional swap → `"Nothing to fix"`), waits until `.sg2-wait` clears + `1200ms` | `H = document.documentElement.scrollHeight`<br>`scr = +(H / 844).toFixed(3)` (`:307`) | **`r.scr <= 4.35`** screens (`<= 3,671px`, rounded to 3 decimals; `:309`) + `r.none && !r.opt && r.links.length >= 3 && r.rows === 1 && r.sw <= 390`. |
| **4. `v2-q59` `'light/dark 390'`** | `app/test/v2-q59.mjs:21-25, 32, 45` | `#team` at `390×844` (`isMobile: true, hasTouch: true`, `colorScheme: 'light'` and `'dark'`), default sample team (`!weak`), waits until `.sg2-wait` clears + `800ms` | `x.H = document.documentElement.scrollHeight` (`:32`) | **`x.H <= 4035`** px (`4.78` screens; `:45`). |

**Why the two rules HH narrowed explain all 3 failures (`checked`):**
- `ratings.css:58` (`max-width:419.98px` → `379.98px`): at `390px`, Home's `.sd-top ol` went from 2 columns (5 rows) to 1 column (10 rows), adding `~250px` (`~0.30` screens) → `HQ Tools` hit `8.2 > 8.05`.
- `team-frame.css:365` (`max-width:399.98px` → `379.98px`): at `390px`, My Team's `.pty2 .mtf-score .band` moved onto row 2 under the score number, adding `~28–36px` (`~0.03–0.04` screens) → `v2-q59` hit `4043 > 4035` (`+8px`), `MT390-1` hit `4.38 > 4.35` (`+0.03`), and `Sim, Nov 18 (C)` hit `4.79 > 4.78` (`+0.01`).
