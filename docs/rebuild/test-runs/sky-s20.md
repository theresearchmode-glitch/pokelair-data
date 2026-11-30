# Sky S20 — `origin/main` (`bb6d74a38`) Post-Merge Strength Score Layout Verification (Partial Report — Part 1 in progress)

- **Target commit:** `origin/main` at **`bb6d74a38`** (`"Merge the new Strength Score into main: rank scale (Sim's A, top 10% of real tournament teams = 90+, straight line in strength inside each band), real record on My Team (C1), honest tested-on line, score card fit at 380-399px (Rook)"`) — `checked` (`git rev-parse HEAD`).
- **Comparison baseline:** `origin/main` at **`042fbabc6`** — `checked`.
- **Build & data:** `app/dist/v2.html` (`4598 KB`, static first screen `99 KB`) built on `bb6d74a38` via `node build.mjs --v2 --preview-data --art=../src/v2/art/` with today's `origin/main` `out/` — `checked`.

---

## 1. Part 1 — Full `refuses-to-break` Sweep (`320–2560px` step `10`, WebKit + Chromium, `day` + `night`, 19 S19 Views) — *In Progress*

- **New findings versus `042fbabc6` so far:** **`0`** (`checked` across `34/76` sessions = `7,650` viewport checks completed so far in WebKit `day + night`: `home`, `build`, `why-score`, `method`, `team`, `team-record`, `compare`, `saved-teams`, `box`, `battle`, `meta`, `share-card`, `share-poster`, `mon-garchomp`, `share-sheet`, `mon-charizard-mega-y`, `team-sheet-dossier` — all `0` raw findings).
- Remaining `4` WebKit sessions (`mon-kommo-o`, `mon-basculegion-f`) and `38` Chromium sessions are actively running; full `76/76`-session (`17,100`-check) final report follows shortly.

---

## 2. Part 2 — Extra Attention: My Team Score Card (`.mtf-score`) `320–430px` Every `5px` (`Complete` on `bb6d74a38`)

- **Method:** Swept `23` widths (`320, 325, 330, …, 430px`, `h=900`, `dpr=1`) × `2` engines (`WebKit`, `Chromium`) × `2` themes (`day`, `night`) × `5` real-record tournament 6-Pokémon teams from `RES.records` covering all `5` band words (`Top tier`, `Tournament ready`, `Solid`, `Needs work`, `Missing a basic`) AND the long real-record `rankRec` sentence (`"Top/Bottom X% of tournament teams · Y% wins in N,NNN real games."`) = **`460` viewport checks on `bb6d74a38`** (`checked`).
- **Result on `bb6d74a38`:** **`0` card escapes and `0` ink overlaps across all `460/460` checks** (`checked`).
  - At `380–399px` (including iPhone `390px`), `"Tournament ready"` stays completely inside `.mtf-score` with **`+22.9px` minimum right-edge spare in WebKit** (`380px` day; `+25.9px` night) and **`+7.6px` minimum right-edge spare in Chromium** (`380px` day; `+9.6px` night) (`checked`).
  - At `<380px` (`320–375px`), `.band` drops cleanly below `.n` (`grid-row: 2`) with `>= +30.3px` right-edge spare even on `"Missing a basic"`, and zero visual ink overlap (`checked`).
  - Across all `5` real-record teams (`147` to `2,379` real games) and all `23` widths (`320–430px`), `.win` stays inside `.mtf-score` with **`>= +30.4px` minimum right-edge spare** (`checked`).

| Band | Team Loaded (6 Pokémon, default sets) | Score & Band Word (`bb6d74a38`) | Real-Record `.win` Line Rendered (`bb6d74a38`) | WebKit Min `.band` Right Spare (`day` / `night`) | Chromium Min `.band` Right Spare (`day` / `night`) | Min `.win` Right Spare (`WebKit` / `Chromium`) | Card Escapes / Ink Overlaps (`320–430px` step `5`) |
|---|---|---|---|---|---|---|---|
| **A** | `Basculegion / Charizard-Mega-Y / Garchomp / Kingambit / Sneasler / Whimsicott` | **`92`** · `Top tier` | `… Top 3% of tournament teams · 57% wins in 1,004 real games.` | `+85.5px` @ `380px` / `+87.4px` @ `380px` | `+69.0px` @ `380px` / `+72.0px` @ `380px` | `+31.7px` / `+33.2px` @ `410px` | **`0`** (`92/92` clean, `checked`) |
| **B** | `Archaludon / Basculegion-F / Golisopod-Mega / Pelipper / Raichu-Mega-X / Sneasler` | **`84`** · `Tournament ready` | `… Top 24% of tournament teams · 54% wins in 2,333 real games.` | **`+22.9px` @ `380px`** / **`+25.9px` @ `380px`** | **`+7.6px` @ `380px`** / **`+9.6px` @ `380px`** | `+34.0px` @ `410px` / `+36.5px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **C** | `Garchomp-Mega-Z / Gholdengo / Incineroar / Raichu-Mega-Y / Rillaboom / Volcarona` | **`74`** · `Solid` | `… Bottom 46% of tournament teams · 45% wins in 2,379 real games.` | `+118.3px` @ `380px` / `+119.6px` @ `380px` | `+103.8px` @ `380px` / `+103.8px` @ `380px` | `+30.4px` @ `425px` / `+31.2px` @ `385px` | **`0`** (`92/92` clean, `checked`) |
| **D** | `Archaludon / Gengar-Mega / Incineroar / Politoed / Rillaboom / Vivillon` | **`69`** · `Needs work` | `… Bottom 32% of tournament teams · 49% wins in 620 real games.` | `+31.4px` @ `380px` / `+33.6px` @ `380px` | `+20.8px` @ `385px` / `+18.8px` @ `380px` | `+30.4px` @ `425px` / `+32.2px` @ `425px` | **`0`** (`92/92` clean, `checked`) |
| **F** | `Excadrill / Indeedee-F / Rotom-Heat / Sceptile-Mega / Sneasler / Tyranitar-Mega` | **`57`** · `Missing a basic` | `… Bottom 8% of tournament teams · 46% wins in 147 real games.` | `+30.8px` @ `335px` / `+30.3px` @ `330px` | `+31.1px` @ `350px` / `+31.1px` @ `345px` | `+32.9px` @ `410px` / `+34.5px` @ `410px` | **`0`** (`92/92` clean, `checked`) |
