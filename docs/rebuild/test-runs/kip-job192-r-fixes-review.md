# Kip Job 192 — Correctness Review of R1–R5 Fixes (`7c6bd420..bb55a0959`)

- **Date / time:** Sun Nov 29, 11:42 AM EST 2026 (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff 7c6bd420..bb55a0959` (2 commits: `dc58fe2ea` preview-kit docs, `bb55a0959` Sky S13 R1–R5 fixes; 7 files).
- **Method:** Code + CSS cascade/container geometry inspection (`not checked in a browser — needs a browser check: HH/Maggi/Sky`). Correctness bugs only; no design proposals.

## Summary Table

| # | Severity | Area / File:line | Finding |
|---|---|---|---|
| 1 | **HIGH** | **R3** `app/src/v2/css/kit.css:175, 178-183` | **No-op at 380px in Team Sheet (does NOT fix Sky R3):** `@container (max-width:299.98px)` at `kit.css:183` ALREADY sets `.k-mn b { font-size: var(--t15) }` on every `.k-move` whose `.k-moves > li` container is `<= 299.98px`. In Team Sheet at `380px`, each `.k-moves > li` is `88px` wide (`< 299.98px`), so `.k-mn b` was ALREADY `15px` before this change. |
| 2 | **LOW** | **R5** `app/src/v2/css/plot.css:548` | Adds `margin-bottom: 4px` to `.pl-wsix` under `700px` (`+8px` total across the 2 compact winner rows on Build at `390px`, where `plot.css:429` notes a `3,200px` height cap in `v2-q83`; `not checked in a browser`). |
| — | **Clean** | **R1** `infosheet.js:68`, **R2** `pages.css:4363-4364`, **R4** `sd-postroom.css:177-178`, `preview-kit` docs | No correctness bugs found (details below). |

---

## Detailed Review of Each Item (`checked`)

### 1. R3 (`app/src/v2/css/kit.css:175`) — **HIGH: Complete No-Op for Team Sheet at `380px`**
- **File:line:** `app/src/v2/css/kit.css:167-168, 173, 175, 178, 183` + `app/src/v2/css/pages.css:86, 130, 143`
- **What goes wrong:**
  ```css
  168: .k-moves>li,.k-movebox{container-type:inline-size;min-width:0}
  173: .k-mn b{font-size:var(--t16);font-weight:700}
  175: @media (max-width:399.98px){.k-mn b{font-size:var(--t15)}} /* Sky R3: at 380 'Clangorous Soul' ran 3px past its move tile */
  178: @container (max-width:299.98px){
  ...
  183:   .k-mn b{font-size:var(--t15)}
  ```
  - At `380px` viewport in Team Sheet:
    - `.np-sheet` = `380px` (`components.css:110`); `.ts2` padding = `16px` L/R (`pages.css:86`) → `348px`.
    - `.sh-file` (`pages.css:130`, applies `380–699.98px`; `:143` stops at `379.98px`): `grid-template-columns: 152px minmax(0, 1fr); gap: 8px 12px` → `.sh-r` = `348 - 152 - 12 = 184px`.
    - `.k-moves` (`kit.css:167`): `repeat(2, minmax(0, 1fr)); gap: 8px` → each `.k-moves > li` container is **`88px` wide** (`< 299.98px`).
  - Because `88px < 299.98px`, `kit.css:183` ALREADY matched at `380px` and ALREADY set `.k-mn b` to `var(--t15)` (`15px`).
  - Therefore `kit.css:175` changes **nothing** on Team Sheet at `380px` — `"Clangorous Soul"` and `"Earthquake"` will still be `15px` inside an `88px` tile and will still clip by `3px` in Sky's R3 check.
- **Every page that uses `.k-move` (`checked` via `rg`):**
  1. **Team Sheet** (`team.js:76`, `pages.css:102, 134, 151`) — 2-col `88px` at `380px` (already `15px` via `:183`, so `:175` is a no-op).
  2. **My Team** (`team-frame.js:37`) — 2-col `< 299.98px` under `400px` (already `15px` via `:183`).
  3. **Usage** (`usage.js:57`, `pages.css:2189, 2229`) — 2-col at `360–399px` (already `15px` via `:183`); 1-col at `<= 359.98px` (`~320px`, where `:175` drops `16px` → `15px`).
  4. **Pokémon page** (`pokemon.js:77`, `pages.css:3778`) — 2-col at `360–399px` (already `15px` via `:183`); 1-col at `<= 359.98px` (`:175` drops `16px` → `15px`).
  5. **Popular Sets** (`sets.js`, `pages.css:4233`) — 2-col at `360–399px` (already `15px` via `:183`); 1-col at `<= 359.98px` (`:175` drops `16px` → `15px`).
  6. **Mystery Gift set sheet** (`postroom.js:131`) — 2-col `< 299.98px` under `400px` (already `15px` via `:183`).
  7. **This Week** (`thisweek.js:39`, `pages.css:4415`) — single-column `.k-movebox` (`:175` drops `16px` → `15px` when container `>= 300px` at `320–399px`).
- **Status:** `checked` (CSS cascade + container-width arithmetic on `kit.css:167-183`, `pages.css:86, 130, 143`).

### 2. R1 (`app/src/v2/pages/infosheet.js:68`) — **Clean** (browser size verification needed)
- **File:line:** `app/src/v2/pages/infosheet.js:68`
- **What changed:** `lim` margin tightened from `- 1` to `- 4` (`3px` extra spare room for WebKit's ~2px wider `"Charizardite"`).
- **Effect on LN test titles (`v2-minors.mjs:2362-2383`):**
  - The 18 LN titles (`Houndoominite`, `Kangaskhanite`, `Chesnaughtite`, `Charizardite X`, `Garchompite Z`, `Raichunite Y`, `Absolite Z`, `Comeuppance`, `Flamethrower`, `Extrasensory`, `U-turn`, `X-Scissor`, `Will-O-Wisp`, `Baby-Doll Eyes`, `Electromorphosis`, `Adaptability`, `Anticipation`, `Adamant`):
  - Only a title whose rendered right edge fell within `1–3px` of `lim` at its current step (`28/26/24/22/20/17/16` on phones or `34/28/...` at `700–860px`) will step down one size (`2–3px` smaller). At `1440px` (`.np-sheet.sm` = `640px`, `LN 1440` checks `Comeuppance`, `Houndoominite`, `Adamant` at `34px`), `3px` is unlikely to step down any of the 3 desktop names.
  - Exact Chromium rendered pixel widths at `390 / 760 / 1440` cannot be measured in pure Node without a browser (`not checked in a browser — needs a browser check: HH/Maggi/Sky`).

### 3. R2 (`app/src/v2/css/pages.css:4363-4364`) — **Clean**
- **File:line:** `app/src/v2/css/pages.css:4363-4364` + `app/src/v2/css/kit.css:38-42, 59-63, 147-148`
- **Check:**
  - `.wk2-used .k-card` is `<button class="k-card">` (`display: block; width: 100%` at `kit.css:38-39`), **not** inline and **not** `display: contents`; the slant is a `clip-path` on `.k-plate::before`, not a `transform` on `.k-card`. `container: wkc / inline-size` is valid and does not clip `.k-art` (`contain: layout style inline-size`, no paint containment; `.k-card` already creates a stacking context via `filter: drop-shadow` at `kit.css:38`).
  - **Specificity with `V2.kFit`:** `pages.css:4364` (`.wk2-used .k-name`, specificity `(0,2,0)`) sets `17px` when card width `<= 159.98px` (at `1024px`, 6-across card width is `(1024 - 96 - 72 - 80)/6 = 129.3px < 159.98px`), while `kit.css:59-63` (`.k-card .k-name[data-kf="2..5"]`, specificity `(0,3,0)`) and `kit.css:148` (`.k-roster .k-name[data-kf="1"]`, `(0,3,0)` on phones) still have higher specificity and win if `V2.kFit` needs to step down further.
- **Status:** `checked` (CSS spec, specificity, and width arithmetic).

### 4. R4 (`app/src/v2/css/sd-postroom.css:177-178`) — **Clean**
- **File:line:** `app/src/v2/css/sd-postroom.css:174, 177-178`
- **Check:** Comma-separated media query list `(min-width:480px) and (max-width:559.98px),(min-width:730px) and (max-width:759.98px)` is valid CSS Media Queries syntax; ranges `360–479.98` (`:174`), `480–559.98` (`:177`), `700–729.98` (`:178`), `730–759.98` (`:177`) have zero overlap and zero gap (`479.98/480`, `729.98/730`).
- **Status:** `checked`.

### 5. R5 (`app/src/v2/css/plot.css:548`) — **LOW height-cap note**
- **File:line:** `app/src/v2/css/plot.css:279, 429, 548`
- **Check:** No cascade conflict (line 279 sets `margin-top: var(--s1)`, line 548 adds `margin-bottom: var(--s1)` = `4px` under `700px`). Adds `+8px` total height across the 2 compact winner rows on Build at `390px` (check `v2-q83`'s `3,200px` cap in CI; `not checked in a browser`).

### 6. `docs/rebuild/preview-kit/README.md` & `rebuild-preview.sh` (`dc58fe2ea`) — **Clean**
- Accurately reflects v278 (`claude/design6` `fa37317d` + `origin/main` `out/` incl. `post.json` and `info.json`, 7:41 AM `daily-data.sh`, rule 28 after every `design6` merge).
