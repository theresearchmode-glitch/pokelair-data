# Maggi M52: Night Theme Contrast Sweep (26 Routes × 390 & 1440)

- **Time (Eastern):** Sun Nov 29 12:24:11 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-batch5` `e9417e9c` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`), `localStorage['np2.theme'] = 'night'`.
- **Verdict:** **ALL 52 / 52 SWEEPS PASS — `0` `axe-core` `color-contrast` violations and `0` real `<= 1.5:1` same-as-background text bugs.**
- **Code changes:** None (report-only).

---

## 1. `axe-core` `color-contrast` Rule (52 Sweeps: 26 Routes × `390` & `1440`, Night Theme)

- **Routes tested (26):** `/`, `/team`, `/build`, `/battle`, `/calc`, `/speed`, `/types`, `/practice`, `/test-run`, `/meta`, `/usage`, `/sets`, `/winning-teams`, `/events`, `/archetypes`, `/this-week`, `/natures`, `/track-record`, `/how-it-works`, `/gifts`, `/news`, `/compare`, `/box`, `/about`, `/feedback`, `/pokemon/garchomp`.
- **Violations:** **`0`** across all 52 sweeps (`390×844` and `1440×900`, night theme).

---

## 2. `<= 1.5:1` Same-as-Background Text Scan (Verification)

A raw computed `color` vs nearest-ancestor `backgroundColor` scan flagged `142` elements across 8 routes, **all of which are false positives from gradient / `::before` pseudo-element painted surfaces** (dark ink intentionally sitting on bright painted paper/buttons/cards whose `backgroundColor` is `transparent` while `backgroundImage` or `::before` paints the bright fill):

| Route | Element(s) | Computed `color` vs Ancestor `backgroundColor` | Raw Ratio | Actual Painted Surface (Why False Positive) |
|---|---|---|---:|---|
| `/` | `.f3-rec` text (`NastyPlot`, `Receipt`, `Gholdengo`, `/100`), `.sdt-go` (`Damage Calculator`), `Stuttgart Regional` | `rgb(23,22,26)` vs `rgb(35,34,51)` / `rgb(24,24,38)` | `1.03–1.16` | `#FFFDF8` receipt paper / white tool slip (`::before` / `background-image`) |
| `/build`, `/battle`, `/meta`, `/box` | `.np-btn` (`Enter Their Six`, `Pokémon Page`, `Swap into My Team`), `Pairs` | `rgb(8,19,30)` / `rgb(29,28,41)` vs `rgb(18,18,27)` | `1.00–1.01` | Bright sky-blue `--main` button gradient (`#63C0F8` → `#3FA2E2`, `> 8:1` actual contrast) |
| `/speed` | `.sp2-cs` (`231`, `Garchomp`, `Mega`) | `rgb(18,18,27)` vs `rgb(18,18,27)` | `1.00` | Light gradient speed card (`background-image`) |
| `/natures` | `.ntp-c` (`Adamant`, `26.6%`, `Top: Rillaboom`) | `rgb(18,18,27)` vs `rgb(29,28,41)` | `1.11` | Stat-colored bright nature pill (`background-image` gradient) |
| `/gifts` | `.pr-pmw` (`Ended`, `Nov 22`) | `rgb(46,43,50)` vs `rgb(18,18,27)` | `1.34` | Warm paper `#E6DFCF` postmark card (`background-image` / `::before`) |
| `/box` | `.mb-flag b` (`Absol`) | `rgb(23,22,26)` vs `rgb(18,18,27)` | `1.03` | White `#FFFFFF` flag card |

**Real `<= 1.5:1` night-theme text bugs found:** **`0`**.

---

## 3. Commands Run

- `node .../scratch/m52-night.mjs` — **exit 0** — `sweeps: 52, axeFailCount: 0`.
