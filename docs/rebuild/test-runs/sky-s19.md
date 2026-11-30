# Sky S19 — `origin/alt/rook-score` (`d7919e012`) Layout & Strength Score Verification Report

- **Target branch:** `origin/alt/rook-score` at commit `d7919e012` (`"My Team score card: 'Tournament ready' fits the card at 380-399px (Sim, iPhone 390: it ran up to 24px past the card)"`, atop `ae7742264` and `913e3be95`) — `checked` (`git rev-parse HEAD`).
- **Comparison baseline:** `origin/main` at commit `042fbabc6` (`"Merge claude/design6 into main: Sky's S17 layout fixes M1a (About sources at 960px) and M2 (Usage trend badge under 360px) (Rook)"`) — `checked` (isolated worktree built identically).
- **Build & data:** Both `v2.html` bundles built via `node build.mjs --v2 --preview-data --art=../src/v2/art/` with today's `origin/main` `out/`, restoring `out/` immediately (`git status --short -- out/` empty) — `checked`.
- **Total viewport checks:** **`17,560`** (`17,100` in Part 1 across `76/76` `320–2560px` step-`10` sessions + `460` in Part 2 across `20/20` `320–430px` step-`5` `.mtf-score` sessions) — `checked`.
- **New layout/runtime findings versus `origin/main` (`042fbabc6`):** **`0`** (`checked`).

---

## 1. Part 1 — Full `refuses-to-break` Sweep (`320–2560px` step `10`, WebKit + Chromium, `day` + `night`)

### Setup & Detector Verification (`checked`)
- **7/7 detectors active:** `(1) MID_WORD_BREAK`, `(2) TEXT_OVERLAP`, `(3) RIGHT_OVERFLOW`, `(4) LONE_ROW_ITEM`, `(5) SPRITE_COVERED`, `(6) TEXT_CLIP`, `(7) PAGE_OR_NET_ERROR` (`checked` via `--self-test` in S13/S17 harness).
- **Real WOFF2 fonts & sprites verified before every session:** `Instrument Sans` and `Unbounded` loaded over local HTTP, and `100%` of view sprites (`spritesLoaded === spritesTotal`) verified prior to width iteration across all `76/76` sessions (`checked`).

### New Findings vs `origin/main` (`042fbabc6`)
- **`0` new findings versus `origin/main`** across all `19` views × `2` engines (`WebKit`, `Chromium`) × `2` themes (`day`, `night`) × `225` widths (`320–2560px` step `10`) = **`17,100` viewport checks** (`checked`).
- *(Baseline verification note — excluded per "Report ONLY what is new versus `origin/main`"):* `74/76` sessions returned `0` raw findings; the remaining `2/76` sessions (`team-record` in Chromium `day` `890–940px` and `night` `890–930px`, `p.mtf-acts` `[5+1]` unsaved `"Save Team"` button wrap) were re-run identically against `origin/main` `042fbabc6` and produced the exact same `11` width hits (`890–940px` `day`, `890–930px` `night`) (`checked`).

### Views Swept (`76/76` Sessions = `17,100` Checks)

| View ID | Route / Surface & Strength Score Coverage | Sprites Verified | WebKit (`day` + `night`, `450` checks) | Chromium (`day` + `night`, `450` checks) | New vs `origin/main` |
|---|---|---|---|---|---|
| `home` | `#home` — Stampede `.sds-w` + `.sds-rk`, `.fn-belt` | `157/157` | `0` findings | `0` findings | **`0`** (`checked`) |
| `build` | `#build` — Plot plan `.pl-ps`, alternate `.bd-alt-sc`, `.bd-brk` | `49/49` | `0` findings | `0` findings | **`0`** (`checked`) |
| `team` | `#team` (`Sun & Song`, `81 Tournament ready`) — `.mtf-score`, `.mt-band`, `.mt-belt`, suggestion deltas | `40/40` | `0` findings | `0` findings | **`0`** (`checked`) |
| `team-record` | `#team` (`84 Tournament ready` + `"… · 54% wins in 2,333 real games."`) | `15/15` | `0` findings | `0` new (same `p.mtf-acts` as `main`) | **`0`** (`checked`) |
| `why-score` | `#team` → `[data-v2why]` `"Why This Score?"` sheet (`V2.whyHtml(G)`) | `15/15` (doc) | `0` findings | `0` findings | **`0`** (`checked`) |
| `compare` | `#compare` (`Team A` `81` vs `Team B` `65`, `Same on Both` + `Why These Scores` `<details open>`) | `20/20` | `0` findings | `0` findings | **`0`** (`checked`) |
| `box` | `#box` — `Your Six · 81 Tournament ready` (`.mb-sixh` + `.mb-score`) | `40/40` | `0` findings | `0` findings | **`0`** (`checked`) |
| `battle` | `#battle` — Their Six filled (`64 Needs work`) | `18/18` | `0` findings | `0` findings | **`0`** (`checked`) |
| `meta` | `#meta` — Meta overview | `51/51` | `0` findings | `0` findings | **`0`** (`checked`) |
| `method` | `#method` — How We Calculate (`"How the Strength Score works"`, `63-method-data.js`) | `10/10` (doc) | `0` findings | `0` findings | **`0`** (`checked`) |
| `mon-garchomp` | `#pokemon=garchomp` | `39/39` | `0` findings | `0` findings | **`0`** (`checked`) |
| `mon-charizard-mega-y` | `#pokemon=charizard-mega-y` | `39/39` | `0` findings | `0` findings | **`0`** (`checked`) |
| `mon-kommo-o` | `#pokemon=kommo-o` | `33/33` | `0` findings | `0` findings | **`0`** (`checked`) |
| `mon-basculegion-f` | `#pokemon=basculegion-f` | `31/31` | `0` findings | `0` findings | **`0`** (`checked`) |
| `saved-teams` | `#team` → `V2.openSavedTeams()` (`3` saved teams with `.np-score.sm` `81`, `65`, `65`) | `18/18` | `0` findings | `0` findings | **`0`** (`checked`) |
| `share-card` | `#team` → `Share as Image` (`card`, rendered PNG slab) | `1/1` (`16/16` doc) | `0` findings | `0` findings | **`0`** (`checked`) |
| `share-poster` | `#team` → `Share as Image` (`poster`, rendered PNG slab) | `1/1` (`16/16` doc) | `0` findings | `0` findings | **`0`** (`checked`) |
| `share-sheet` | `#team` → `Share as Image` (`sheet`, rendered PNG tape) | `1/1` (`16/16` doc) | `0` findings | `0` findings | **`0`** (`checked`) |
| `team-sheet-dossier` | `#team` → `V2.openTeamSheet()` (HTML Team Sheet Dossier) | `6/6` (`21/21` doc) | `0` findings | `0` findings | **`0`** (`checked`) |

---

## 2. Part 2 — Extra Attention: My Team Score Card (`.mtf-score`) `320–430px` Every `5px`

- **Method:** Swept `23` widths (`320, 325, 330, …, 430px`, `h=900`, `dpr=1`) × `2` engines (`WebKit`, `Chromium`) × `2` themes (`day`, `night`) × `5` real-record tournament 6-Pokémon teams from `RES.records` covering all `5` band words (`Top tier`, `Tournament ready`, `Solid`, `Needs work`, `Missing a basic`) AND the long real-record `rankRec` sentence (`"Top/Bottom X% of tournament teams · Y% wins in N,NNN real games."`) = **`460` viewport checks** (`checked` via DOM `Range` edge containment, `window.__RTB.measure()` ink-overlap check, and direct screenshot inspection at `320px`, `380px`, and `390px`).
- **Result:** **`0` card escapes and `0` ink overlaps across all `460/460` checks** (`checked`).
  - **Sim's `380–399px` iPhone band (`d7919e012` fix verified):** `"Tournament ready"` fits completely inside `.mtf-score` at every width `380–430px`, with **`+22.9px` minimum right-edge spare in WebKit** (`380px` day; `+25.9px` night) and **`+7.6px` minimum right-edge spare in Chromium** (`380px` day; `+9.6px` night) (`checked`).
  - **Narrow phones (`320–375px`):** `.band` drops cleanly below `.n` (`grid-row: 2`) with `>= +30.3px` right-edge spare even on the longest 3-word band `"Missing a basic"`, and zero visual ink overlap between `.n`, `.lab`, `.band`, and `.win` (`checked`).
  - **Long real-record `.win` line (`ae7742264` verified):** Across all `5` real-record teams (`147` to `2,379` real games) and all `23` widths (`320–430px`), `.win` wraps cleanly inside `.mtf-score` with **`>= +30.4px` minimum right-edge spare** and positive left/bottom card clearance (`checked`).

| Band | Team Loaded (6 Pokémon, default sets) | Score & Band Word | Real-Record `.win` Line Rendered | WebKit Min `.band` Right Spare (`day` / `night`) | Chromium Min `.band` Right Spare (`day` / `night`) | Min `.win` Right Spare (`WebKit` / `Chromium`) | Card Escapes / Ink Overlaps (`320–430px` step `5`) |
|---|---|---|---|---|---|---|---|
| **A** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | `96` · `Top tier` | `… Top 3% of tournament teams · 57% wins in 1,004 real games.` | `+85.5px` @ `380px` / `+87.4px` @ `380px` | `+69.0px` @ `380px` / `+72.0px` @ `380px` | `+31.7px` / `+33.2px` @ `410px` | **`0`** (`92/92` clean, `checked`) |
| **B** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | `84` · `Tournament ready` | `… Top 24% of tournament teams · 54% wins in 2,333 real games.` | **`+22.9px` @ `380px`** / **`+25.9px` @ `380px`** | **`+7.6px` @ `380px`** / **`+9.6px` @ `380px`** | `+34.0px` @ `410px` / `+36.5px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **C** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | `74` · `Solid` | `… Bottom 46% of tournament teams · 45% wins in 2,379 real games.` | `+118.3px` @ `380px` / `+119.6px` @ `380px` | `+103.8px` @ `380px` / `+103.8px` @ `380px` | `+30.4px` @ `425px` / `+31.2px` @ `385px` | **`0`** (`92/92` clean, `checked`) |
| **D** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | `68` · `Needs work` | `… Bottom 32% of tournament teams · 49% wins in 620 real games.` | `+31.4px` @ `380px` / `+33.6px` @ `380px` | `+20.8px` @ `385px` / `+18.8px` @ `380px` | `+30.4px` @ `425px` / `+32.2px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **F** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | `46` · `Missing a basic` | `… Bottom 8% of tournament teams · 46% wins in 147 real games.` | `+30.8px` @ `335px` / `+30.3px` @ `330px` | `+31.1px` @ `350px` / `+31.1px` @ `345px` | `+32.9px` @ `410px` / `+34.5px` @ `410px` | **`0`** (`92/92` clean, `checked`) |

---

## 3. Part 3 — Before/After Strength Score Table (`origin/main` `042fbabc6` vs `origin/alt/rook-score` `d7919e012`)

All S17 seeded team set-ups plus the 5 real-record tournament sixes from Part 2, evaluated identically against today's `origin/main` `out/` (`--preview-data`) (`checked` in headless Chromium):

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
