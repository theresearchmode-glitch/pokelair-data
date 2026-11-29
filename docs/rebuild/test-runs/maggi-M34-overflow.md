# M34 — Every Page, Every Width Overflow & Clipped-Text Sweep

- **Date (EST):** Sat Nov 28 10:02:54 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m34-overflow` (based on `origin/alt/hh-batch4b` `a3e115cf`, with `origin/main` `out/`)
- **Matrix swept (Playwright, `reducedMotion: 'reduce'`):**
  - **26 routes:** `#home`, `#team`, `#build`, `#battle`, `#meta`, `#usage`, `#sets`, `#natures`, `#tournaments`, `#events`, `#archetypes`, `#weekly`, `#speed`, `#calc`, `#types`, `#practice`, `#gauntlet`, `#compare`, `#box`, `#track`, `#method`, `#gifts`, `#news`, `#about`, `#feedback`, `#pokemon=garchomp`
  - **10 widths:** `320`, `360`, `390`, `414`, `768`, `1024`, `1280`, `1366`, `1440`, `1920`
  - **2 themes:** `light` (day), `dark` (night)
  - **Total states checked:** **520** (`26 × 10 × 2`)

## Summary

- **Horizontal scroll (`documentElement.scrollWidth > innerWidth + 1`):** **`0 / 520` states** (every page at every width from 320px to 1920px in day and night has zero sideways scroll).
- **Text clipped by `overflow: hidden` without ellipsis (`scrollWidth > clientWidth + 3`):** **`0 / 520` states**.
- **Elements extending past the right viewport edge (without clipping ancestor):** **14 selectors across 4 routes** (`#build`, `#meta`, `#weekly`, `#gauntlet`). All 22 other routes were 100% clean across all 10 widths × 2 themes. No CSS edits made (visual/layout items listed below for HH with screenshots).

## Items for HH (Past Right Viewport Edge)

| Page | Selector | Sample Text | Max Overhang | Widths / Themes | Screenshot |
|------|----------|-------------|--------------|-----------------|------------|
| `#gauntlet` | `p.tp-from`, `h3.u`, `p.tp-evf` | `"From:"`, `"Challenger · 2nd place"`, `"2027 Buenos Aires Pokémon Spec..."` | `+91px` | `320, 360, 390` (day & night) | `docs/rebuild/test-runs/m34-shots/gauntlet-320.png` |
| `#gauntlet` | `small.dr-w` | `"Beats it"` | `+46px` | `320, 360, 390` (day & night) | `docs/rebuild/test-runs/m34-shots/gauntlet-320.png` |
| `#gauntlet` | `span.k-tag.u.k-bad` | `"They're better prepared"` | `+18px` | `320` (day & night) | `docs/rebuild/test-runs/m34-shots/gauntlet-320.png` |
| `#build` | `b`, `span.bd-at`, `span.mg`, `small`, `small.bd-mv` (inside collapsed/off-axis winner/set rows) | `"Gholdengo"`, `"@ Focus Sash"`, `"Good as Gold · Modest"` | `+9px` to `+81px` | `320–1920` (day & night) | `docs/rebuild/test-runs/m34-shots/build-320.png` |
| `#meta` | `span.k-more-l.u` | `"Show 266 more"` | `+8px` | `320` (day & night) | `docs/rebuild/test-runs/m34-shots/meta-320.png` |
| `#weekly` | `b.u`, `em`, `span` (inside `.wk2-bn`) | `"20% → 15%"`, `"of teams · ▼5 points"` | `+3px` | `1024` (day) | `docs/rebuild/test-runs/m34-shots/weekly-1024.png` |

## Clean Routes (0 Issues Across All 10 Widths × 2 Themes)

`#home`, `#team`, `#battle`, `#usage`, `#sets`, `#natures`, `#tournaments`, `#events`, `#archetypes`, `#speed`, `#calc`, `#types`, `#practice`, `#compare`, `#box`, `#track`, `#method`, `#gifts`, `#news`, `#about`, `#feedback`, `#pokemon=garchomp` (22 / 26 routes).

## Checks Run

- Build: `node app/build.mjs --v2 --preview-data` (on `alt/hh-batch4b` with `origin/main` `out/`) → exit code `0`
- Sweep: Playwright 520-state sweep (`26 routes × 10 widths × 2 themes`) → exit code `0`, last line: `Checked 520 states | hScroll=0 | rightEdge=14 | clipped=0 | shots=0`
- Screenshots: 4 PNGs captured in `docs/rebuild/test-runs/m34-shots/` → exit code `0`.
