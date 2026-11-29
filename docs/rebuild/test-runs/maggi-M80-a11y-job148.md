# Maggi M80: Axe Re-Run on Kip Job 148 Label-in-Name Branch (`origin/alt/gemini-job148`, `4192a7fc`)

- **Time (Eastern):** Sun Nov 29 05:27:48 AM EST 2026 (`TZ=America/New_York date`)
- **Target build:** Public build of `origin/alt/gemini-job148` (`4192a7fc`) with `origin/main` `out/` (`node public-site.mjs site`, `1,482` files in `site/`)
- **Baseline:** `origin/alt/hh-batch7` (`d0bb8a9f`, M77 report: `1,736` `label-content-name-mismatch` hits, `0` other violations)
- **Matrix:** Identical to M77 — `23` core routes + `10` Pokémon pages × `390×844` & `1440×900` × `day` & `night` = **`132` sweeps**, `axe-core 4.14.1` (**all default rules** incl. `wcag21a` + `best-practice`).
- **Code changes:** None (report-only).

---

## Summary Verdict

| Check | Result | Details |
|---|---|---|
| **`label-content-name-mismatch` (`wcag21a`)** | **`1736` → `592` (`-1144`, `-65.9%`)** | **`1,144` hits eliminated** across `132` sweeps (`104` → `94` sweeps with hits; `/pokemon` `100 → 0` and `/winning-teams` `8 → 0` are now `0` across all rules). |
| **Any NEW violation of any axe rule** | **PASS (`0` new violations)** | `0` violations on all M41 tags (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) and `0` on `best-practice`. `label-content-name-mismatch` remains the only rule firing anywhere. |
| **Page errors** | **PASS (`0` errors)** | `0` `pageerror` across all `132` sweeps. |
| **Visual check (3 changed pages)** | **PASS (nothing visible changed)** | Inspected screenshots of `/pokemon/garchomp`, `/meta`, and `/speed` at `1440×900` day mode — layout, spacing, typography, and sprites are visually clean and unchanged. |

---

## Why `592` Remain (vs Kip's `464` Estimate — `128` Gap Explained)

Two templates Kip touched still fire in the live browser:
1. **`a.pk-pc` on `/pokemon/<slug>` (`pokemon.js:156`, `74` remaining hits across 9 Pokémon pages):** `aria-label` now starts with `"Charizard 69% — ..."`, but the inner HTML still lacks a whitespace text node between the name and percentage spans, so axe concatenates visible text as `"Charizard69%"`. *(Note: `a.pk-hr` on `pokemon.js:182` dropped `400 → 0` cleanly!)*
2. **`button.sp2-m.me` on `/speed` (`speed.js:50`, `24` remaining hits):** `aria-label` is `"231 Garchomp, Yours outspeeds 95% of the top 30..."`, but the comma after `Garchomp` and the repeated name in the visible text (`"231 Garchomp YOURS Garchomp outspeeds 95%..."`) prevent an exact substring match. *(The `80` rival `button.sp2-m` rows dropped `80 → 0` cleanly!)*
3. **All other untouched templates (`494` hits):** `/` (`48`), `/team` (`52`), `/calc` (`34`), `/speed` `data-spdwx` (`8`), `/practice` (`16`), `/test-run` `k-small` (`18`), `/meta` `data-rajump` (`24`), `/usage` (`62`), `/sets` (`8`), `/this-week` `wk2-r/wk-fr/wk-tr/tk/k-card` (`76`), `/events` `ev2-tk/ev-crow` (`44`), `/archetypes` (`32`), `/natures` `ntp-bs` (`8`), `/track-record` (`24`), `/pokemon/<slug>` `data-sdcopy` (`40`).

---

## Per-Route Before (`alt/hh-batch7`) vs After (`alt/gemini-job148`)

*(The `7` routes that were already `0` in M77 — `/build`, `/battle`, `/types`, `/how-it-works`, `/gifts`, `/about`, `/privacy` — remain `0` in M80.)*

| Route | Before (M77) | After (M80) | Delta | Status |
|---|---:|---:|---:|---|
| `/` | 48 | 48 | 0 | UNCHANGED |
| `/team` | 52 | 52 | 0 | UNCHANGED |
| `/calc` | 34 | 34 | 0 | UNCHANGED |
| `/speed` | 112 | 32 | -80 | REDUCED (-80) |
| `/practice` | 16 | 16 | 0 | UNCHANGED |
| `/test-run` | 76 | 18 | -58 | REDUCED (-58) |
| `/meta` | 254 | 24 | -230 | REDUCED (-230) |
| `/usage` | 62 | 62 | 0 | UNCHANGED |
| `/sets` | 8 | 8 | 0 | UNCHANGED |
| `/winning-teams` | 8 | 0 | -8 | CLEAN (0) |
| `/this-week` | 124 | 76 | -48 | REDUCED (-48) |
| `/events` | 56 | 44 | -12 | REDUCED (-12) |
| `/archetypes` | 32 | 32 | 0 | UNCHANGED |
| `/natures` | 146 | 8 | -138 | REDUCED (-138) |
| `/track-record` | 24 | 24 | 0 | UNCHANGED |
| `/pokemon` | 100 | 0 | -100 | CLEAN (0) |
| `/pokemon/garchomp` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/kingambit` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/incineroar` | 60 | 14 | -46 | REDUCED (-46) |
| `/pokemon/dragonite` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/charizard-mega-y` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/flapple` | 44 | 4 | -40 | REDUCED (-40) |
| `/pokemon/basculegion-f` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/indeedee-f` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/sneasler` | 60 | 12 | -48 | REDUCED (-48) |
| `/pokemon/whimsicott` | 60 | 12 | -48 | REDUCED (-48) |
| **TOTAL (33 routes, 132 sweeps)** | **1736** | **592** | **-1144** | **-65.9%** |

---

## Screenshots of 3 Changed Pages (`1440×900`, Day Mode)

- [m80-pokemon-garchomp-1440.png](m80-shots/m80-pokemon-garchomp-1440.png) — `/pokemon/garchomp` (`60 → 12` hits; `a.pk-hr` `40 → 0`)
- [m80-meta-1440.png](m80-shots/m80-meta-1440.png) — `/meta` (`254 → 24` hits; `a.gs-mon` + `button.rs-b` `230 → 0`)
- [m80-speed-1440.png](m80-shots/m80-speed-1440.png) — `/speed` (`112 → 32` hits; `80` rival `sp2-m` rows `80 → 0`)

---

## Commands Run

- `git worktree add --detach /tmp/m80-job148 origin/alt/gemini-job148` (`4192a7fc`) + `git archive origin/main out | tar -x` + `(cd /tmp/m80-job148 && node public-site.mjs site)` — **exit 0** — `public-site: 1482 files in site`
- `npm --prefix /tmp/m80-axe install --no-save axe-core --silent` — **exit 0** — `axe-core 4.14.1`
- `node .../scratch/m80-a11y.mjs` — **exit 0** — `132` sweeps, `0` page errors, `592` `label-content-name-mismatch` hits, `0` other violations, `3` screenshots saved
