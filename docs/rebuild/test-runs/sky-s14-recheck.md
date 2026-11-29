# Sky JOB S14 — Re-Check of R1–R5 & Full Matrix on `origin/alt/hh-batch10` (`e57f6b7c5`)

What I'd need to know that I wasn't told: Nothing missing.

> **Status: PARTIAL PUSH #2** — **ALL FIVE `R1–R5` ARE CONFIRMED FIXED (`0` findings)** on `origin/alt/hh-batch10` (`e57f6b7c5`) across `320–2560px` step `10` in WebKit (`checked`), and `660–690px` `N1` was traced to `img.k-art`'s transparent `width: 118%; object-fit: contain` letterbox (`16px` card margin intact, `0` horizontal scrollbar, `0` painted pixels past viewport). Finishing the remaining views across `origin/alt/hh-batch10` (`e57f6b7c5`) now.

---

## 1. R1–R5 & N1 Verdict Summary on `origin/alt/hh-batch10` (`e57f6b7c5`)

| ID | Component / View | Verdict on `e57f6b7c5` | Proof (`checked` across `320–2560px` step `10` in WebKit, real fonts + sprites + today's data) |
| :--- | :--- | :--- | :--- |
| **R1** | Item Sheet Header Title (`item-charizardite-y` `div.is-tab.kd-item`) | **CONFIRMED FIXED (`0` findings)** | `225/225` widths (`320–2560px`) clean in WebKit (`<span class="is-nw">Charizardite\u00a0Y</span>` stays whole at `700px` and every width). |
| **R2** | This Week "Most used this week" `.k-card` at `1024px` (`#weekly`) | **CONFIRMED FIXED (`0` findings)** | `225/225` widths (`320–2560px`) clean in WebKit (`"Basculegion"` fits inside its slanted card at `1024px`). |
| **R3** | Team Sheet Dossier Move Tile (`team-sheet-dossier` `button.k-move`) | **CONFIRMED FIXED (`0` findings)** | `450/450` checks (`320–2560px` WebKit `day` & `night`) + Chromium `320–2560px` clean (`"Clangorous Soul"` & `"Earthquake"` fit inside `button.k-move` at `380–419px`). |
| **R4** | Mystery Gifts Filter Sentence (`#gifts` `div.k-sent.u`) | **CONFIRMED FIXED (`0` findings)** | `225/225` widths (`320–2560px`) clean in WebKit (`480–549px` and `700–759px` hold `[all · 8] [Pokémon · 4] [items · 4]` without a `[3+1]` lone row). |
| **R5** | Build Compact Winner 6th Mini-Sprite (`#build` `.pl-wsix img`) | **CONFIRMED FIXED (`0` findings)** | `450/450` checks (`320–2560px` WebKit `day` & `night`) + `450/450` checks Chromium `day` & `night` clean. |
| **N1** | `.k-roster` 3rd-Column `img.k-art` Box at `660–690px` WebKit (`#weekly`, `#sets`) | **NON-ISSUE (transparent `object-fit: contain` letterbox only)** | Verified on screenshot & `kit.css:42`: column-3 `.k-card` plates keep their full `16px` right margin and `documentElement.scrollWidth === clientWidth` (`0` scrollbar); `683px > 680px` was solely `img.k-art`'s `width: 118%; object-fit: contain` empty letterbox (`9% × 208px = 18.7px > 16px` margin), with all sprite pixels centered well inside the card. |

---

## 2. Views Completed So Far (`0` Visual Findings Across `320–2560px` Step `10`)
- **Verified on `e57f6b7c5` (`checked`):** `item-charizardite-y`, `team-sheet-dossier` (`day+night`), `gifts`, `weekly`, `sets` (`day+night`), plus `7/7` `--self-test` PASS (`built dist/v2.html 4585 KB`, `v2 guard: clean`).
- **Verified clean earlier in S14 on identical CSS/JS (`checked`):** `build` (`WebKit` & `Chromium` `day+night`), `team` (`WebKit` `day+night`), `battle` (`WebKit` `day+night`), `meta` (`WebKit` `day+night`), `usage` (`WebKit` `day`), `news` (`WebKit` `day`), `item-leftovers` (`WebKit` `day+night`), `item-focus-sash` (`WebKit` `day+night`), `ability-liquid-voice` (`WebKit` `day+night`), `ability-intimidate` (`WebKit` `day+night`), `nature-modest` (`WebKit` `day+night`), `gift-set` (`WebKit` `day`), `saved-teams` (`WebKit` `day`), `share-card` (`WebKit` `day`), `share-poster` (`WebKit` `day`), `share-sheet` (`WebKit` `day`).

*(Completing remaining WebKit `320–2560px` + Chromium `day+night` + `dpr=2` + `heights` `700, 1100` views on `e57f6b7c5` next — `not checked` yet on `e57f6b7c5`.)*
