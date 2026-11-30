# Sky S19 — `origin/alt/rook-score` (`d7919e012`) Layout & Strength Score Verification (Partial Report — Part 1 in progress)

- **Target branch:** `origin/alt/rook-score` at commit `d7919e012` (`"My Team score card: 'Tournament ready' fits the card at 380-399px (Sim, iPhone 390: it ran up to 24px past the card)"`, atop `ae7742264` and `913e3be95`) — `checked` (`git rev-parse HEAD`).
- **Comparison baseline:** `origin/main` at commit `042fbabc6` (`"Merge claude/design6 into main: Sky's S17 layout fixes M1a (About sources at 960px) and M2 (Usage trend badge under 360px) (Rook)"`) — `checked` (separate worktree built identically).
- **Build & data:** Both `v2.html` bundles built with `--v2 --preview-data --art=../src/v2/art/` and today's `origin/main` `out/`, with `out/` restored immediately (`git status --short -- out/` empty) — `checked`.

---

## 1. Part 1 — Full `refuses-to-break` Sweep (`320–2560px` step `10`, WebKit + Chromium, `day` + `night`) — *In Progress*

- **New findings versus `origin/main` (`042fbabc6`) so far:** **`0`** (`checked` across `16/76` sessions = `3,600` viewport checks completed so far: WebKit `day + night` on `home`, `build`, `team`, `team-record`, `why-score`, `compare`, `box`, `battle` — all `0` raw findings).
- Remaining WebKit (`meta`, `method`, `saved-teams`, Pokémon pages, `share-card/poster/sheet`, `team-sheet-dossier`) and Chromium (`19` views `day + night`) batches are actively running now; full `76/76`-session (`17,100`-check) final report follows shortly.

---

## 2. Part 2 — Extra Attention: My Team Score Card (`.mtf-score`) `320–430px` Every `5px` (`Complete`)

- **Method:** Swept `23` widths (`320, 325, 330, …, 430px` at `h=900`, `dpr=1`) × `2` engines (`WebKit`, `Chromium`) × `2` themes (`day`, `night`) × `5` real-record tournament 6-Pokémon teams from `RES.records` covering all `5` band words AND the long real-record `rankRec` sentence (`"Top/Bottom X% of tournament teams · Y% wins in N,NNN real games."`) = **`460` viewport checks** (`checked` via Playwright DOM rect & `window.__RTB.measure()` audit + visual screenshot inspection at `320px`, `380px`, `390px`).
- **Result:** **`0` card escapes and `0` ink overlaps across all `460/460` checks** (`checked`).
  - At Sim's reported `380–399px` band (including iPhone `390px`), `"Tournament ready"` now stays completely inside `.mtf-score` with **`+22.9px` minimum right-edge spare in WebKit** (`380px` day; `+25.9px` night) and **`+7.6px` minimum right-edge spare in Chromium** (`380px` day; `+9.6px` night) (`checked`).
  - At `<380px` (`320–375px`), `.band` drops cleanly below `.n` (`grid-row: 2`) with `>= +30.3px` right-edge spare even on the longest 3-word band `"Missing a basic"` (`checked`).
  - Across all `5` real-record teams and all `23` widths (`320–430px`), the long `.win` line (`"Teams scoring like this win about X% against today’s tournament teams. Top/Bottom Y% of tournament teams · Z% wins in N,NNN real games."`) stays inside `.mtf-score` with **`>= +30.4px` minimum right-edge spare** (`checked`).

| Band | Team Loaded (6 Pokémon, default sets) | Score & Band Word | Real-Record `.win` Line Rendered | WebKit Min `.band` Right Spare (`day` / `night`) | Chromium Min `.band` Right Spare (`day` / `night`) | Min `.win` Right Spare (`WebKit` / `Chromium`) | Card Escapes / Ink Overlaps (`320–430px` step `5`) |
|---|---|---|---|---|---|---|---|
| **A** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | `96` · `Top tier` | `… Top 3% of tournament teams · 57% wins in 1,004 real games.` | `+85.5px` @ `380px` / `+87.4px` @ `380px` | `+69.0px` @ `380px` / `+72.0px` @ `380px` | `+31.7px` / `+33.2px` @ `410px` | **`0`** (`92/92` clean) |
| **B** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | `84` · `Tournament ready` | `… Top 24% of tournament teams · 54% wins in 2,333 real games.` | **`+22.9px` @ `380px`** / **`+25.9px` @ `380px`** | **`+7.6px` @ `380px`** / **`+9.6px` @ `380px`** | `+34.0px` @ `410px` / `+36.5px` @ `425px` | **`0`** (`92/92` clean) |
| **C** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | `74` · `Solid` | `… Bottom 46% of tournament teams · 45% wins in 2,379 real games.` | `+118.3px` @ `380px` / `+119.6px` @ `380px` | `+103.8px` @ `380px` / `+103.8px` @ `380px` | `+30.4px` @ `425px` / `+31.2px` @ `385px` | **`0`** (`92/92` clean) |
| **D** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | `68` · `Needs work` | `… Bottom 32% of tournament teams · 49% wins in 620 real games.` | `+31.4px` @ `380px` / `+33.6px` @ `380px` | `+20.8px` @ `385px` / `+18.8px` @ `380px` | `+30.4px` @ `425px` / `+32.2px` @ `425px` | **`0`** (`92/92` clean) |
| **F** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | `46` · `Missing a basic` | `… Bottom 8% of tournament teams · 46% wins in 147 real games.` | `+30.8px` @ `335px` / `+30.3px` @ `330px` | `+31.1px` @ `350px` / `+31.1px` @ `345px` | `+32.9px` @ `410px` / `+34.5px` @ `410px` | **`0`** (`92/92` clean) |

---

## 3. Part 3 — Before/After Strength Score Table (`origin/main` `042fbabc6` vs `origin/alt/rook-score` `d7919e012`) (`Complete`)

All S17 seeded team set-ups plus the 5 real-record tournament sixes above, evaluated identically against today's `origin/main` `out/` (`--preview-data`) (`checked` in headless Chromium):

| Team Set-Up | Pokémon (`6` unless noted) | `origin/main` (`042fbabc6`) | `origin/alt/rook-score` (`d7919e012`) | Delta | `.win` / Real-Record Change on `rook-score` |
|---|---|---|---|---|---|
| **S17 Active / Saved #1:** `Sun & Song (Mega Charizard Y)` (`t_sun_tail`, custom pasted sets) | `Charizard-Mega-Y / Garchomp / Primarina / Incineroar / Kommo-o / Basculegion-F` | **`80`** (`80.0`, `B` · `Tournament ready`) | **`81`** (`81.2`, `B` · `Tournament ready`) | **`+1`** (`+1.2`) | Unchanged (`~54%` win, `Top 32% of tournament teams.`; custom six has `<30` real games) |
| **S17 Saved #2:** `Rain Perish Trap` (`t_perish_rain`, custom pasted sets) | `Gengar-Mega / Rillaboom / Kingambit / Pelipper / Archaludon / Incineroar` | **`66`** (`66.0`, `D` · `Needs work`) | **`65`** (`64.9`, `D` · `Needs work`) | **`-1`** (`-1.1`) | Unchanged (`~46%` win, `Bottom 25% of tournament teams.`) |
| **S17 Saved #3:** `Sand Force & Rush` (`t_sand_rush`, custom pasted sets) | `Garchomp-Mega / Tyranitar / Excadrill / Primarina / Rillaboom / Talonflame` | **`66`** (`66.3`, `D` · `Needs work`) | **`65`** (`65.2`, `D` · `Needs work`) | **`-1`** (`-1.1`) | Unchanged (`~46%` win, `Bottom 25% of tournament teams.`) |
| **S17 Battle Their Six** (`opp`, default sets) | `Gengar-Mega / Incineroar / Rillaboom / Pelipper / Archaludon / Kingambit` | **`65`** (`65.0`, `D` · `Needs work`) | **`64`** (`63.6`, `D` · `Needs work`) | **`-1`** (`-1.4`) | Unchanged (`Needs work`) |
| **S17 Battle Recent Opponent** (`recentOpp[0]`, `5 of 6` valid Champions picks; `Amoonguss` stripped) | `Garchomp / Tyranitar / Excadrill / Talonflame / Primarina` (`5` picked) | **`67`** (`67.3`, `D` · `Needs work so far`) | **`67`** (`66.5`, `D` · `Needs work so far`) | **`0`** (`-0.8`) | Unchanged (`5 of 6 picked`) |
| **Proven Tournament Six (Band A)** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | **`91`** (`A` · `Top tier`) | **`96`** (`A` · `Top tier`) | **`+5`** | Appends `· 57% wins in 1,004 real games.` |
| **Proven Tournament Six (Band B)** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | **`82`** (`B` · `Tournament ready`) | **`84`** (`B` · `Tournament ready`) | **`+2`** | Appends `· 54% wins in 2,333 real games.` |
| **Proven Tournament Six (Band C)** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | **`74`** (`C` · `Solid`) | **`74`** (`C` · `Solid`) | **`0`** | Appends `· 45% wins in 2,379 real games.` |
| **Proven Tournament Six (Band D)** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | **`69`** (`D` · `Needs work`) | **`68`** (`D` · `Needs work`) | **`-1`** | Appends `· 49% wins in 620 real games.` |
| **Proven Tournament Six (Band F)** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | **`56`** (`F` · `Missing a basic`) | **`46`** (`F` · `Missing a basic`) | **`-10`** | Appends `· 46% wins in 147 real games.` |
