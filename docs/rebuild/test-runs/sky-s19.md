# Sky S19 — `origin/alt/rook-score` (`cff35b051` & `d7919e012`) Layout & Strength Score Verification Report

- **Target branch commits tested (`checked` via `git rev-parse`):**
  - **Final score & score-card commit:** `origin/alt/rook-score` at **`cff35b051`** (`"Rank scale, refined: band edges at the ranks of real teams, a straight line in team strength inside each band"`). All final **Part 2** score-card width measurements (`460` checks) and final **Part 3** Strength Score numbers come from **`cff35b051`** (plus `60` spot-check viewports across Strength Score views).
  - **Prior layout-sweep commit:** `origin/alt/rook-score` at **`d7919e012`** (`"My Team score card: 'Tournament ready' fits the card at 380-399px"`). All `17,100` **Part 1** `320–2560px` layout sweep checks ran on **`d7919e012`** (`git diff d7919e012..cff35b051` touches only `app/src/app/58-strength.js` and `app/test/behaviour/A-team.mjs`, zero CSS/DOM/template changes — `checked`).
- **Comparison baseline:** `origin/main` at **`042fbabc6`** (`"Merge claude/design6 into main: Sky's S17 layout fixes M1a (About sources at 960px) and M2 (Usage trend badge under 360px) (Rook)"`) — `checked`.
- **Build & data:** Every `v2.html` bundle (`042fbabc6`, `d7919e012`, and `cff35b051`) was built via `node build.mjs --v2 --preview-data --art=../src/v2/art/` with today's `origin/main` `out/`, restoring `out/` immediately (`git status --short -- out/` empty) — `checked`.
- **Total viewport checks executed:** **`18,080`** (`17,100` Part 1 full sweep on `d7919e012` + `60` Part 1 spot checks on `cff35b051` + `460` Part 2 `.mtf-score` checks on `d7919e012` + `460` Part 2 `.mtf-score` checks on `cff35b051`) — `checked`.
- **New layout/runtime findings versus `origin/main` (`042fbabc6`):** **`0`** (`checked`).

---

## 1. Part 1 — Full `refuses-to-break` Sweep (`320–2560px` step `10`, WebKit + Chromium, `day` + `night`)

- **Commit:** Full `76/76`-session (`17,100`-check) sweep from `origin/alt/rook-score` **`d7919e012`**, plus `12/12`-session (`60`-check) WebKit `day + night` spot verification (`320, 380, 390, 760, 1280px` on `team`, `team-record`, `why-score`, `compare`, `box`, `method`) on **`cff35b051`** (`checked`).
- **7/7 detectors active:** `(1) MID_WORD_BREAK`, `(2) TEXT_OVERLAP`, `(3) RIGHT_OVERFLOW`, `(4) LONE_ROW_ITEM`, `(5) SPRITE_COVERED`, `(6) TEXT_CLIP`, `(7) PAGE_OR_NET_ERROR` (`checked`).
- **Setup verified on every session:** Real `Instrument Sans` and `Unbounded` WOFF2 fonts loaded over local HTTP and `100%` of view sprites (`spritesLoaded === spritesTotal`) verified before width iteration across all `76/76` + `12/12` sessions (`checked`).

### New Findings vs `origin/main` (`042fbabc6`)
- **`0` new findings versus `origin/main` (`042fbabc6`)** across all `19` views (`checked`).
- *(Baseline verification note — excluded per "Report ONLY what is new versus `origin/main`"):* `74/76` sessions on `d7919e012` (and `12/12` spot-check sessions on `cff35b051`) returned `0` raw findings; the remaining `2/76` sessions (`team-record` in Chromium `day` `890–940px` and `night` `890–930px`, `p.mtf-acts` `[5+1]` unsaved `"Save Team"` button wrap) were re-run identically against `origin/main` `042fbabc6` and produced the exact same `11` width hits (`890–940px` `day`, `890–930px` `night`) (`checked`).

### Views Swept (`76/76` Full Sessions on `d7919e012` + `12` Spot Sessions on `cff35b051`)

| View ID | Route / Surface & Strength Score Coverage | Sprites Verified | WebKit (`day` + `night`, `450` checks) | Chromium (`day` + `night`, `450` checks) | New vs `origin/main` (`042fbabc6`) |
|---|---|---|---|---|---|
| `home` | `#home` — Stampede `.sds-w` + `.sds-rk`, `.fn-belt` | `157/157` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `build` | `#build` — Plot plan `.pl-ps`, alternate `.bd-alt-sc`, `.bd-brk` | `49/49` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `team` | `#team` (`Sun & Song`, `81 Tournament ready`) — `.mtf-score`, `.mt-band`, `.mt-belt`, suggestion deltas | `40/40` | `0` findings (`d7919e012` + `cff35b051` spot) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `team-record` | `#team` (`84 Tournament ready` + `"… · 54% wins in 2,333 real games."`) | `15/15` | `0` findings (`d7919e012` + `cff35b051` spot) | `0` new (same `p.mtf-acts` as `042fbabc6`) | **`0`** (`checked`) |
| `why-score` | `#team` → `[data-v2why]` `"Why This Score?"` sheet (`V2.whyHtml(G)`) | `15/15` (doc) | `0` findings (`d7919e012` + `cff35b051` spot) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `compare` | `#compare` (`Team A` `81` vs `Team B` `65`, `Same on Both` + `Why These Scores` `<details open>`) | `20/20` | `0` findings (`d7919e012` + `cff35b051` spot) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `box` | `#box` — `Your Six · 81 Tournament ready` (`.mb-sixh` + `.mb-score`) | `40/40` | `0` findings (`d7919e012` + `cff35b051` spot) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `battle` | `#battle` — Their Six filled (`64 Needs work`) | `18/18` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `meta` | `#meta` — Meta overview | `51/51` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `method` | `#method` — How We Calculate (`"How the Strength Score works"`, `63-method-data.js`) | `10/10` (doc) | `0` findings (`d7919e012` + `cff35b051` spot) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `mon-garchomp` | `#pokemon=garchomp` | `39/39` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `mon-charizard-mega-y` | `#pokemon=charizard-mega-y` | `39/39` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `mon-kommo-o` | `#pokemon=kommo-o` | `33/33` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `mon-basculegion-f` | `#pokemon=basculegion-f` | `31/31` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `saved-teams` | `#team` → `V2.openSavedTeams()` (`3` saved teams with `.np-score.sm`) | `18/18` | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `share-card` | `#team` → `Share as Image` (`card`, rendered PNG slab) | `1/1` (`16/16` doc) | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `share-poster` | `#team` → `Share as Image` (`poster`, rendered PNG slab) | `1/1` (`16/16` doc) | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `share-sheet` | `#team` → `Share as Image` (`sheet`, rendered PNG tape) | `1/1` (`16/16` doc) | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |
| `team-sheet-dossier` | `#team` → `V2.openTeamSheet()` (HTML Team Sheet Dossier) | `6/6` (`21/21` doc) | `0` findings (`d7919e012`) | `0` findings (`d7919e012`) | **`0`** (`checked`) |

---

## 2. Part 2 — Extra Attention: My Team Score Card (`.mtf-score`) `320–430px` Every `5px` (`cff35b051`)

- **Commit:** All numbers in the table below were re-run and taken directly from **`origin/alt/rook-score` `cff35b051`** (`checked`; also previously verified on `d7919e012` with `0` escapes/overlaps across `460` checks).
- **Method:** Swept `23` widths (`320, 325, 330, …, 430px`, `h=900`, `dpr=1`) × `2` engines (`WebKit`, `Chromium`) × `2` themes (`day`, `night`) × `5` real-record tournament 6-Pokémon teams from `RES.records` covering all `5` band words (`Top tier`, `Tournament ready`, `Solid`, `Needs work`, `Missing a basic`) AND the long real-record `rankRec` sentence (`"Top/Bottom X% of tournament teams · Y% wins in N,NNN real games."`) = **`460` viewport checks on `cff35b051`** (`checked`).
- **Result on `cff35b051`:** **`0` card escapes and `0` ink overlaps across all `460/460` checks** (`checked`).
  - **Sim's `380–399px` iPhone band (`d7919e012` + `cff35b051`):** `"Tournament ready"` fits completely inside `.mtf-score` at every width `380–430px`, with **`+22.9px` minimum right-edge spare in WebKit** (`380px` day; `+25.9px` night) and **`+7.6px` minimum right-edge spare in Chromium** (`380px` day; `+9.6px` night) (`checked`).
  - **Narrow phones (`320–375px`):** `.band` drops cleanly below `.n` (`grid-row: 2`) with `>= +30.3px` right-edge spare even on the longest 3-word band `"Missing a basic"`, and zero visual ink overlap (`checked`).
  - **Long real-record `.win` line:** Across all `5` real-record teams (`147` to `2,379` real games) and all `23` widths (`320–430px`), `.win` wraps cleanly inside `.mtf-score` with **`>= +30.4px` minimum right-edge spare** (`checked`).

| Band | Team Loaded (6 Pokémon, default sets) | Score & Band Word (`cff35b051`) | Real-Record `.win` Line Rendered (`cff35b051`) | WebKit Min `.band` Right Spare (`day` / `night`, `cff35b051`) | Chromium Min `.band` Right Spare (`day` / `night`, `cff35b051`) | Min `.win` Right Spare (`WebKit` / `Chromium`, `cff35b051`) | Card Escapes / Ink Overlaps (`320–430px` step `5`, `cff35b051`) |
|---|---|---|---|---|---|---|---|
| **A** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | **`92`** · `Top tier` | `… Top 3% of tournament teams · 57% wins in 1,004 real games.` | `+85.5px` @ `380px` / `+87.4px` @ `380px` | `+69.0px` @ `380px` / `+72.0px` @ `380px` | `+31.7px` / `+33.2px` @ `410px` | **`0`** (`92/92` clean, `checked`) |
| **B** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | **`84`** · `Tournament ready` | `… Top 24% of tournament teams · 54% wins in 2,333 real games.` | **`+22.9px` @ `380px`** / **`+25.9px` @ `380px`** | **`+7.6px` @ `380px`** / **`+9.6px` @ `380px`** | `+34.0px` @ `410px` / `+36.5px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **C** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | **`74`** · `Solid` | `… Bottom 46% of tournament teams · 45% wins in 2,379 real games.` | `+118.3px` @ `380px` / `+119.6px` @ `380px` | `+103.8px` @ `380px` / `+103.8px` @ `380px` | `+30.4px` @ `425px` / `+31.2px` @ `385px` | **`0`** (`92/92` clean, `checked`) |
| **D** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | **`69`** · `Needs work` | `… Bottom 32% of tournament teams · 49% wins in 620 real games.` | `+31.4px` @ `380px` / `+33.6px` @ `380px` | `+20.8px` @ `385px` / `+18.8px` @ `380px` | `+30.4px` @ `425px` / `+32.2px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **F** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | **`57`** · `Missing a basic` | `… Bottom 8% of tournament teams · 46% wins in 147 real games.` | `+30.8px` @ `335px` / `+30.3px` @ `330px` | `+31.1px` @ `350px` / `+31.1px` @ `345px` | `+32.9px` @ `410px` / `+34.5px` @ `410px` | **`0`** (`92/92` clean, `checked`) |

---

## 3. Part 3 — Before/After Strength Score Table (`origin/main` `042fbabc6` vs `alt/rook-score` `d7919e012` vs Final `alt/rook-score` `cff35b051`)

All S17 seeded team set-ups plus the 5 real-record tournament sixes from Part 2, evaluated identically against today's `origin/main` `out/` (`--preview-data`) (`checked` in headless Chromium; exact commit SHA noted in each score column):

| Team Set-Up | Pokémon (`6` unless noted) | `origin/main` (`042fbabc6`) | Prior `alt/rook-score` (`d7919e012`, pure rank) | **Final `alt/rook-score` (`cff35b051`, linear in-band)** | **Final Delta (`cff35b051` vs `042fbabc6`)** | `.win` / Real-Record Line on `cff35b051` |
|---|---|---|---|---|---|---|
| **S17 Active / Saved #1:** `Sun & Song (Mega Charizard Y)` (`t_sun_tail`, custom pasted sets) | `Charizard-Mega-Y / Garchomp / Primarina / Incineroar / Kommo-o / Basculegion-F` | **`80`** (`80.0`, `B` · `Tournament ready`) | `81` (`81.2`, `B` · `Tournament ready`) | **`81`** (`81.0`, `B` · `Tournament ready`) | **`+1`** (`+1.0`) | `~54%` win, `Top 32% of tournament teams.` (`<30` real games on custom six) |
| **S17 Saved #2:** `Rain Perish Trap` (`t_perish_rain`, custom pasted sets) | `Gengar-Mega / Rillaboom / Kingambit / Pelipper / Archaludon / Incineroar` | **`66`** (`66.0`, `D` · `Needs work`) | `65` (`64.9`, `D` · `Needs work`) | **`65`** (`65.4`, `D` · `Needs work`) | **`-1`** (`-0.6`) | `~46%` win, `Bottom 25% of tournament teams.` |
| **S17 Saved #3:** `Sand Force & Rush` (`t_sand_rush`, custom pasted sets) | `Garchomp-Mega / Tyranitar / Excadrill / Primarina / Rillaboom / Talonflame` | **`66`** (`66.3`, `D` · `Needs work`) | `65` (`65.2`, `D` · `Needs work`) | **`66`** (`65.7`, `D` · `Needs work`) | **`0`** (`-0.6`) | `~46%` win, `Bottom 25% of tournament teams.` |
| **S17 Battle Their Six** (`opp`, default sets) | `Gengar-Mega / Incineroar / Rillaboom / Pelipper / Archaludon / Kingambit` | **`65`** (`65.0`, `D` · `Needs work`) | `64` (`63.6`, `D` · `Needs work`) | **`64`** (`64.1`, `D` · `Needs work`) | **`-1`** (`-0.9`) | `~45%` win, `Bottom 22% of tournament teams.` |
| **S17 Battle Recent Opponent** (`recentOpp[0]`, `5 of 6` valid Champions picks; `Amoonguss` stripped) | `Garchomp / Tyranitar / Excadrill / Talonflame / Primarina` (`5` picked) | **`67`** (`67.3`, `D` · `Needs work so far`) | `67` (`66.5`, `D` · `Needs work so far`) | **`67`** (`67.0`, `D` · `Needs work so far`) | **`0`** (`-0.3`) | `5 of 6 picked` (`Strength Score so far`) |
| **Proven Tournament Six (Band A)** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | **`91`** (`91.0`, `A` · `Top tier`) | `96` (`A` · `Top tier`) | **`92`** (`92.4`, `A` · `Top tier`) | **`+1`** (`+1.4`) | Appends `· 57% wins in 1,004 real games.` |
| **Proven Tournament Six (Band B)** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | **`82`** (`82.1`, `B` · `Tournament ready`) | `84` (`B` · `Tournament ready`) | **`84`** (`83.7`, `B` · `Tournament ready`) | **`+2`** (`+1.6`) | Appends `· 54% wins in 2,333 real games.` |
| **Proven Tournament Six (Band C)** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | **`74`** (`73.6`, `C` · `Solid`) | `74` (`C` · `Solid`) | **`74`** (`74.0`, `C` · `Solid`) | **`0`** (`+0.4`) | Appends `· 45% wins in 2,379 real games.` |
| **Proven Tournament Six (Band D)** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | **`69`** (`68.7`, `D` · `Needs work`) | `68` (`D` · `Needs work`) | **`69`** (`68.7`, `D` · `Needs work`) | **`0`** (`0.0`) | Appends `· 49% wins in 620 real games.` |
| **Proven Tournament Six (Band F)** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | **`56`** (`56.1`, `F` · `Missing a basic`) | `46` (`F` · `Missing a basic`) | **`57`** (`56.5`, `F` · `Missing a basic`) | **`+1`** (`+0.4`) | Appends `· 46% wins in 147 real games.` |
