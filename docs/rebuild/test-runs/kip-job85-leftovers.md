# Kip Job 85 — Dead Code & Leftovers (`alt/gemini-leftovers`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `origin/claude/design6` (`0b283883`)
- **Branch:** `alt/gemini-leftovers`

## 1. Findings & Decisions

### (1) `window.NP_MASCOT` in `toast()` (`app/src/app/06-helpers.js:138`) — **KEPT (still active in legacy v1)**
- **Checked (`git grep -n "NP_MASCOT" app/ public-site.mjs worker/ experiments/` + grep on built `app/dist/v2.html`):**
  - `app/build.mjs:477-478` injects `window.NP_MASCOT='data:image/webp;base64,...'` **only** in the legacy v1 build (`dist/page.html`).
  - Neither the v2 Claude build (`--v2`) nor the v2 public build (`--v2 --split --public`) sets `window.NP_MASCOT` (`0` assignments in `app/dist/v2.html`).
  - In v2, `V2.toast()` (`app/src/v2/shell.js`) is used instead and never reads `NP_MASCOT`; `AR` is not defined in v2 so the branch in `06-helpers.js:138` is inert on v2.
  - However, `app/test/behaviour/A-team.mjs:405, 1022, 1227` still tests `window.NP_MASCOT` on v1 (`current` adapter). Removing it from shared `06-helpers.js` would break v1 tests. Left intact until v1 is retired.

### (2) `"This page is being rebuilt ... until the switch"` placeholder pages (`app/src/v2/pages/coming.js`) — **REMOVED**
- **Checked (static audit of all 18 route keys across `app/src/v2/pages/*.js`):**
  - On the **public build** (`--public`) and **non-preview Claude build**: `window.__NP_PREVIEW` is never set, so `coming.js` is **100% unreachable (0 routes)**.
  - Even on **`--preview-data`**: all 18 keys in `MOCK`, `TOOLS`, and `INFO` (`home`, `build`, `battle`, `meta`, `practice`, `gauntlet`, `speed`, `calc`, `types`, `method`, `sets`, `usage`, `tournaments`, `events`, `archetypes`, `track`, `about`, `feedback`) already have real `V2.pages[k]` registrations loaded before `coming.js`, so every `if (!V2.pages[k])` placeholder block is **100% unreachable (0 routes)**.
  - **Change (`app/src/v2/pages/coming.js`):** Removed the dead `MOCK`, `TOOLS`, and `INFO` placeholder loops (lines 5–23). Preserved line 25 (`if (!location.hash || location.hash === '#') history.replaceState(..., '#team')` under `if (window.__NP_PREVIEW)`), which `app/test/v2-q24.mjs` and `app/src/v2/shell.js:420` still depend on.
  - Preserved `.cm2` CSS in `app/src/v2/css/pages.css:414-419` because `app/build.mjs:247` (`v2Fail`) uses `<section class="cm2">` for the script-load failure fallback.
  - Verified `"being rebuilt"` count in built `app/dist/v2.html`: **0**.

### (3) `ARCH_COLOR` hex map (`app/src/app/15-visual-helpers.js:51-72`) — **NO CHANGE (v1-only, never rendered on v2)**
- **Checked (`git grep -nE "archChips|ARCH_COLOR|ARCH_DARK_TEXT|archchip" app/src/`):**
  - **0 occurrences** in `app/src/v2/` — v2 never calls `archChips()` or reads `ARCH_COLOR`.
  - All callers are legacy v1 renderers (`08-render-all.js:307`, `18-archetypes.js:109,179,187`, `22-auto-build.js:280`, `49-events.js:14`, `63-compare.js:47`), where `theme/arena-*.css` already defines `[data-look="dark"] .archchip::before` night-mode overrides.
  - **Night mode impact on v2 (`nastyplot.org`):** None (unused in v2).
  - **Why not a pure token swap:** `lumOf()`, `archDark()`, and `archShade()` (`15-visual-helpers.js:57-72`) parse `#rrggbb` hex strings with `parseInt()` to compute WCAG 4.5:1 contrast veils. Swapping hex values to `var(--...)` CSS custom properties would break `lumOf()`/`archShade()` in v1. Left untouched.

## 2. Local Verification Commands

| Command | Exit | Exact Last Line |
|---|---:|---|
| `timeout 300 node experiments/syntax-check.mjs > /tmp/k85-syn.log 2>&1` | `0` | `syntax-check: all 444 scripts parse` |
| `timeout 300 node app/test/v2-guard.mjs > /tmp/k85-grd.log 2>&1` | `0` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` |
| `timeout 300 node app/build.mjs --v2 --preview-data > /tmp/k85-bld.log 2>&1` | `0` | `built dist/v2.html (4455 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` |
| `grep -c "being rebuilt" app/dist/v2.html` | `0` | `0` |

## 3. Browser Checks Handed Off

- **needs a browser check: HH/Maggi**
  - Run `PAGE=app/dist/v2.html node app/test/v2-q24.mjs` (both with and without `--preview-data`) to verify empty-hash `#team` redirect on Preview and `Nothing here.` on unknown hashes.
  - Visit every route on public build (`site/`) and Claude build (`app/dist/v2.html`) to confirm none renders `"This page is being rebuilt"` or `"coming next"`:
    - `/`, `/team`, `/box`, `/compare`, `/build`, `/battle`, `/practice`, `/test-run` (`#gauntlet`), `/speed`, `/calc`, `/types`, `/meta`, `/usage`, `/sets`, `/natures`, `/pokemon`, `/pokemon/garchomp`, `/winning-teams` (`#tournaments`), `/events`, `/archetypes`, `/this-week` (`#weekly`), `/track-record` (`#track`), `/how-it-works` (`#method`), `/gifts`, `/news`, `/about`, `/contact` (`#feedback`).
