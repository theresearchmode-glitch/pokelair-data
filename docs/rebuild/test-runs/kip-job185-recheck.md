# Kip Job 185 — Re-Check of Job 182 Findings + New Diff Review (`30827428..b2a75247`)

- **Date / time:** Sun Nov 29, 10:39 AM EST 2026 (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff 30827428..b2a75247 -- app/` (5 files: `install.css`, `plot.css`, `sd-postroom.css`, `install.js`, `shell.js`; +9 / -5 lines).
- **Method:** Code + CSS cascade inspection (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Correctness bugs only; no design proposals.

---

## Part 1: Re-Check of Job 182's 7 Findings on `b2a75247` (`checked`)

| Job 182 # | File:line on `b2a75247` | Status | Notes |
|---|---|---|---|
| 1 (`sd-postroom.css` `--iw: 72px` cascade) | `app/src/v2/css/sd-postroom.css:127-128` | **Fixed** | `@media (max-width:359.98px)` moved to line 128 *after* `@media (max-width:699.98px)` on line 127, so `--iw: 72px` now wins at `<= 359.98px`. |
| 2 (`install.js` unguarded `matchMedia`) | `app/src/v2/pages/install.js:34` | **Fixed** *(minor residual edge case)* | Now `!!(window.matchMedia && matchMedia('(display-mode: standalone)').matches)` — guards against missing `matchMedia` (`ReferenceError`). Residual edge case: if a stubbed `matchMedia()` returns `null`/`undefined`, `.matches` still throws `TypeError` (optional chaining `?.matches` would cover that too). |
| 3 (`pages.css` `container: svc / inline-size` disabling `subgrid`) | `app/src/v2/css/pages.css:165, 183` | **Not fixed** | `pages.css` was not touched in `30827428..b2a75247`; `.svt2-card` still sets both `grid-template-rows: subgrid` (`:165`, at `>= 900px`) and `container: svc / inline-size` (`:183`). |
| 4 (`shell.js` double-wrap via `keepHy` + `keepNames`) | `app/src/v2/shell.js:38-41, 52, 170, 654` | **Left on purpose** | Harmless nested `<span class="np-nw">` per HH. |
| 5 (`shell.js` `keepNames` short-ending rule) | `app/src/v2/shell.js:35, 39-40` | **Fixed / aligned** | Comment updated to `"1-2 letters or digits (top-8, 2-1)"` and regex tightened to `/-[A-Za-z0-9]{1,2}\.?$/` (no longer matches arbitrary non-hyphen punctuation in the last 1–2 chars). |
| 6 (`shell.js` entity split at `&#39;` / `&amp;`) | `app/src/v2/shell.js:39-40` | **Left on purpose** | Harmless per HH (entities themselves are not corrupted). |
| 7 (`install.css` `.ins-home` overflow at `320px`) | `app/src/v2/css/install.css:28` | **Fixed** | Added `@media (max-width:399.98px){.ins-home{justify-self:center}.ins-grid{grid-template-columns:repeat(4,40px);column-gap:var(--s2)}.ins-grid i,.ins-app img{width:40px;height:40px}}`. At `320px`: grid `4×40 + 3×8 = 184px` + `32px` pad = `216px` + `~64px` total `skewX(-24deg)` overhang = `~280px <= 288px` inner width, centered (`checked` by arithmetic). |

---

## Part 2: New Correctness Bugs in `30827428..b2a75247 -- app/`

### 1. MEDIUM — `plot.css:49` `padding: 0 var(--s1)` under `420px` is overridden on `.plc` by `plot.css:495` (`checked`)
- **File:line:** `app/src/v2/css/plot.css:49` vs `app/src/v2/css/plot.css:495`
- **What goes wrong:**
  - Line 49 (`specificity (0,1,0)`):
    ```css
    @media (max-width:419.98px){.pl-chip{gap:var(--s1);padding:0 var(--s1)}.pl-chip img{width:24px;height:24px}}
    ```
  - Line 495 (`specificity (0,2,0)`, and later in the file):
    ```css
    .plc .pl-chip{border-color:var(--rc-good);color:var(--rc-good);padding:0 var(--s2);transform:skewX(-8deg)}
    ```
  - Because `.plc .pl-chip` has higher specificity `(0,2,0)` than `.pl-chip` `(0,1,0)` and appears later, `padding: 0 var(--s1)` (`4px` L/R) is **overridden** by `padding: 0 var(--s2)` (`8px` L/R) on the `.plc` Build page, costing `8px` of horizontal room per chip. (`gap: var(--s1)` and `img { width: 24px; height: 24px }` are NOT set on line 495, so those two declarations still take effect.)
- **Trigger:** Build page (`.plc`) at viewport `380–419.98px` (2-up chips; at `<= 379.98px` chips stack 1-per-row via `plot.css:547`).
- **Status:** `checked` (CSS cascade & specificity inspection of `plot.css:49, 495, 547`).

---

## Other Items in `30827428..b2a75247` Checked and Clean (`checked`)

- **`plot.css:494` (`.plc .pl-chips` `max-width: 1399.98px`):** Clean. Line 541 (`max-width: 1099.98px` 2-col) is now redundant but harmless; line 547 (`max-width: 379.98px` 1-col) comes after both with identical specificity `(0,2,0)` and still wins at `<= 379.98px`.
- **`sd-postroom.css:127-128`:** Clean (`max-width: 359.98px` now after `max-width: 699.98px`).
- **`install.css:25-28`:** Clean (`max-width: 399.98px` comes after `max-width: 699.98px` with matching specificity, so `justify-self: center`, `40px` icons, and `8px` column gap all win under `400px`).
- **`shell.js:35, 39-40` (`V2.keepNames`):** Clean (comment and `/-[A-Za-z0-9]{1,2}\.?$/` match; no tag/attribute/textarea/option regressions).
