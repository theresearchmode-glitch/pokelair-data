# S18 — M3a Exact Reproduction (`origin/main`) & M1a / M2 Fix Re-Check (`origin/alt/rook-layout`)

- **Branch:** `alt/sky-s18`
- **Commits tested (`checked`):**
  1. **Part 1 (M3a reproduction):** `origin/main` @ `489bb68a8` (`Limitless data 2026-11-30`)
  2. **Part 2 (M1a + M2 re-check):** `origin/alt/rook-layout` @ `e35f27bfa` (`Sky's S17 layout findings M1a + M2 (Rook): About's source list stays inside the page at 960-1000px; Usage's trend badge no longer runs into the team count under 360px`), built with today's `origin/main` `out/` data (`3,065 teams` on `#2 Rillaboom`) and `out/` restored cleanly (`git status --short -- out/` empty, `checked`).

---

## 1. Part 1 — Exact M3a Reproduction on `origin/main` (`489bb68a8`)

### Why Fresh `#calc` Showed `"91–108%"` (`0` Overlap) vs `"109–129%"` (`M3a` Overlap)
- On an empty browser (`localStorage` empty), picking `Primarina` vs `Garchomp` loads `Primarina`'s Showdown ladder spread (**`4` Sp. Atk points** `Modest`, `#dcASp = "4"`) and `Garchomp`'s ladder spread (`1` HP point = `184 HP`), giving **`91–108%`** (`6` chars before `%`) and **`168–200 damage · 184 HP`** — narrow enough to clear `Garchomp`'s polaroid.
- In S17's `calc-survive-def`, `Primarina` had **`32` Sp. Atk points** (`Modest`, `#dcASp = "32"`, initialized from `SEED_STATE_SCRIPT`'s `cc2.state.slots[2].sp.doubles.v = [32, 0, 2, 32, 0, 0]`) and `Garchomp` had **`0` HP / `32` Def / `0` Sp. Def points** (`183 HP`), giving **`109–129%`** (**`7` chars before `%` at `40px` `Unbounded`**) and **`of Garchomp's HP: 200–236 damage · 183 HP.`**.
- Because `#calc` sits inside `V2.kPlan -> V2.kStep(1, ...)` (indented past the left numbered plan rail), at `700px` viewport `.pc-board` itself is only **`532px` wide in WebKit** (`517px` in Chromium with scrollbar), so its 3 columns (`grid-template-columns`) are **`124.6px | 186.9px | 124.6px` (WebKit)** and **`120.3px | 180.4px | 120.3px` (Chromium)**. In a `180–195px` middle column:
  1. `.pc-big` (`109–129%` at `40px` `Unbounded`) extends **`+23.6px` to `+41.5px` past `.pc-ph.d`'s left edge** behind Garchomp's polaroid at all four widths (`700–730px`), cutting off `%`, and
  2. `.pc-l2 b` (`200–236`) extends directly into `"Garchomp"` (`[data-arnname="d"]`).

### Every Exact Control / `<select>` Value in `calc-survive-def` (`checked`)

| Control / Select ID | Value | Note |
| :--- | :--- | :--- |
| `#dcA` (Attacker) | `"Primarina"` | Level 50 doubles (`S.format = "doubles"`) |
| `#dcD` (Defender) | `"Garchomp"` | |
| Move (`[data-dcmv]`) | `"Moonblast"` | `dc.mv = "Moonblast"` |
| `#dcAIt` (Attacker Item) | `"Leftovers"` | |
| `#dcAAb` (Attacker Ability) | `"Liquid Voice"` | |
| `#dcANat` (Attacker Nature) | `"Modest"` | `+SpA, -Atk` |
| `#dcASp` (Attacker Sp. Atk points) | **`"32"`** | **Key difference vs fresh ladder default `"4"`** |
| `#dcABo` (Attacker Sp. Atk stage) | `±0` (`boost: 0`) | |
| `#dcDIt` (Defender Item) | `""` (`(none)`) | (Same `109–129%` / `200–236` with `"Life Orb"` too) |
| `#dcDAb` (Defender Ability) | `"Rough Skin"` | |
| `#dcDNat` (Defender Nature) | `"Jolly"` | `+Spe, -SpA` |
| `#dcDHp` (Defender HP points) | **`"0"`** | `183 HP` (ladder default `"1"` is `184 HP`) |
| `#dcDDf` (Defender Def points) | `"32"` | |
| `#dcDSd` (Defender Sp. Def points) | `"0"` | |
| `#dcDBo` (Defender Sp. Def stage) | `±0` (`boost: 0`) | |
| Weather / Terrain / In-play switches | `weather: "sun"` (or `""` Clear — identical Fairy damage), `terrain: ""`, `spread/screen/hh/fg/crit: false` | `V2.dcOpen.n = true` (`Notes on this hit` open) |

### Exact Reproduction Steps — Both Ways (`checked` on `origin/main` `489bb68a8` served over local HTTP so WOFF2 `Unbounded` + `Instrument Sans` load)

1. **Method A — Pure UI Taps on an Unseeded Fresh Browser (`localStorage` empty, `checked`):**
   1. Serve `app/` over HTTP (`v2.html` built with `node build.mjs --v2 --preview-data --art=../src/v2/art/`) and open `/dist/v2.html#calc` at `710×900`.
   2. Tap `[data-pcpick="dcA"]` -> search `"Primarina"` -> tap **Primarina**.
   3. Tap `[data-pcpick="dcD"]` -> search `"Garchomp"` -> tap **Garchomp**.
   4. Tap move button **Moonblast** (`[data-dcmv="Moonblast"]`).
   5. In `Primarina's set`, tap **Sp. Atk points** (`[data-arnset="dcASp"]`) -> tap **`32`**.
   6. In `Garchomp's set`, open **HP 1 · SpD 0 points** (`section.arn-set.d details.arn-pts > summary`) and set `#dcDHp = "0"`, `#dcDDf = "32"`, `#dcDSd = "0"`.
   - **Verified result at `710px` Chromium (`checked`):** `.pc-big` renders `"109–129%"` (`40px`), `.pc-l2` renders `"of Garchomp's HP: 200–236 damage · 183 HP."`, and `TEXT_OVERLAP` fires with **`13.4 × 10.4 px`** (`"200–236 damage · 183 HP"` overlapping `"Garchomp"`).

2. **Method B — Exact Code Setup Used by S17 `calc-survive-def` (`checked`):**
   - `SEED_STATE_SCRIPT` sets `localStorage['cc2.state']` with `Primarina` (`Modest`, `v: [32, 0, 2, 32, 0, 0]`, `Leftovers`, `Liquid Voice`) in `slots[2]`, `window.__PL_TEST = true`, then on `#calc`:
     ```js
     window.__ev(`
       dc.a = "Primarina"; dc.d = "Garchomp"; dc.mv = "Moonblast"; dc.spread = false;
       calcData();
       Object.assign(dc.inv["def:Garchomp"], { nat: "Jolly", hpSp: 0, defSp: 32, spdSp: 0, atkSp: 0, speSp: 32, item: "" });
       V2.dcOpen = { ...(V2.dcOpen || {}), n: true };
       V2.redraw();
     `);
     ```

### Re-Run Measurements & Screenshots at `700, 710, 720, 730px` on `origin/main` (`489bb68a8`, `checked`)

*(Columns: `boardW` & middle-col width of `.pc-board`; `.pc-big` (`109–129%`, `40px` `Unbounded`) overhang past `.pc-ph.d` left edge; raw `Range` box overlap of `.pc-l2 b` (`200–236`) vs `[data-arnname="d"]` (`Garchomp`); ink-box `TEXT_OVERLAP` detector measurement; screenshot.)*

| Browser | Viewport Width (`docCw`) | `.pc-board` Width / Middle Col | `.pc-big` (`109–129%`) Into `.pc-ph.d` Card | `.pc-l2 b` (`200–236`) vs `"Garchomp"` Raw Box Overlap | `TEXT_OVERLAP` Ink-Rect Hit (`0.43×font-size` band) | Screenshot (`checked`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WebKit** | **`700px`** (`700px`) | `532px` / `186.9px` | **`+36.2px`** (`%` hidden behind card) | **`11.0 × 24.2 px`** | **`11.0 × 9.6 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_webkit_day_w700.png` |
| **WebKit** | **`710px`** (`710px`) | `542px` / `191.1px` | **`+32.0px`** (`%` hidden behind card) | **`6.8 × 24.2 px`** | **`6.8 × 6.8 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_webkit_day_w710.png` |
| **WebKit** | **`720px`** (`720px`) | `552px` / `195.4px` | **`+27.8px`** (`%` hidden behind card) | **`2.6 × 24.2 px`** | **`2.6 × 4.0 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_webkit_day_w720.png` |
| **WebKit** | **`730px`** (`730px`) | `562px` / `199.7px` | **`+23.6px`** (`%` half-hidden behind card) | `-1.6px` (`1.6px` text gap; `6` touches card border) | `0` (clears threshold; `.pc-big` `%` still clipped by `.pc-ph.d`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_webkit_day_w730.png` |
| **Chromium** | **`700px`** (`685px` / `700px`*) | `517px` / `180.4px` | **`+41.5px`** (`%` hidden behind card) | **`17.6 × 22.3 px`** | **`17.6 × 12.9 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_chromium_day_w700.png` |
| **Chromium** | **`710px`** (`710px`) | `527px` / `184.7px` | **`+37.3px`** (`%` hidden behind card) | **`13.4 × 24.3 px`** | **`13.4 × 10.4 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_chromium_day_w710.png` |
| **Chromium** | **`720px`** (`720px`) | `537px` / `189.0px` | **`+33.1px`** (`%` hidden behind card) | **`9.1 × 24.3 px`** | **`9.1 × 7.6 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_chromium_day_w720.png` |
| **Chromium** | **`730px`** (`730px`) | `547px` / `193.3px` | **`+28.8px`** (`%` hidden behind card) | **`4.9 × 24.3 px`** | **`4.9 × 4.8 px`** (`OVERLAP`) | `docs/rebuild/test-runs/sky-s18-shots/m3a_main_chromium_day_w730.png` |

*(Note: Chromium's classic `15px` vertical scrollbar makes `.pc-board` `15px` narrower than WebKit at the same outer viewport width (`517px` vs `532px` at `700px`), which is why Chromium's overlap is ~`6px` wider and continues through `730px`.)*

---

## 2. Part 2 — Re-Check of `M1a` and `M2` on `origin/alt/rook-layout` (`e35f27bfa`)

### Automated Regression Script Check (`checked`)
- **Command:** `PAGE=app/dist/v2.html node experiments/s17-layout-test.mjs`
- **Exit code:** `0`
- **Exact last line:** `s17-layout-test: PASS (11 checks, measured)`
- **Plain meaning:** Rook's static + Playwright checks for `M1a` (`960, 965, 1000px`) and `M2` (`320, 340, 350px`) pass on `e35f27bfa`.

### 2A. `M1a` Re-Check — `#about=data` at `950–1010px` Every `5px` (`WebKit` & `Chromium`, `day` & `night`, `checked`)

- **Anything NEW on `#about=data` across `950–1010px` (`52` checks across all 7 detectors, `checked`):** **NONE (`0` findings at every width in both browsers and both themes).**

| Width | WebKit `day` (`maxRight / docCw`, spare) | WebKit `night` | Chromium `day` (`maxRight / docCw`, spare) | Chromium `night` | **M1a Fixed?** | New Findings |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`950px`** | `902 / 950px` (`+48px` spare), `0` hits | `902 / 950px` (`+48px`), `0` hits | `887 / 950px` (`+63px` spare), `0` hits | `887 / 950px` (`+63px`), `0` hits | **YES** | None |
| **`955px`** | `907 / 955px` (`+48px` spare), `0` hits | `907 / 955px` (`+48px`), `0` hits | `892 / 955px` (`+63px` spare), `0` hits | `892 / 955px` (`+63px`), `0` hits | **YES** | None |
| **`960px`** | `912 / 960px` (`+48px` spare), `0` hits | `912 / 960px` (`+48px`), `0` hits | `897 / 960px` (`+63px` spare), `0` hits | `897 / 960px` (`+63px`), `0` hits | **YES** | None |
| **`965px`** | `917 / 965px` (`+48px` spare), `0` hits | `917 / 965px` (`+48px`), `0` hits | `902 / 965px` (`+63px` spare), `0` hits | `902 / 965px` (`+63px`), `0` hits | **YES** | None |
| **`970px`** | `922 / 970px` (`+48px` spare), `0` hits | `922 / 970px` (`+48px`), `0` hits | `907 / 970px` (`+63px` spare), `0` hits | `907 / 970px` (`+63px`), `0` hits | **YES** | None |
| **`975px`** | `927 / 975px` (`+48px` spare), `0` hits | `927 / 975px` (`+48px`), `0` hits | `912 / 975px` (`+63px` spare), `0` hits | `912 / 975px` (`+63px`), `0` hits | **YES** | None |
| **`980px`** | `932 / 980px` (`+48px` spare), `0` hits | `932 / 980px` (`+48px`), `0` hits | `917 / 980px` (`+63px` spare), `0` hits | `917 / 980px` (`+63px`), `0` hits | **YES** | None |
| **`985px`** | `937 / 985px` (`+48px` spare), `0` hits | `937 / 985px` (`+48px`), `0` hits | `922 / 985px` (`+63px` spare), `0` hits | `922 / 985px` (`+63px`), `0` hits | **YES** | None |
| **`990px`** | `942 / 990px` (`+48px` spare), `0` hits | `942 / 990px` (`+48px`), `0` hits | `927 / 990px` (`+63px` spare), `0` hits | `927 / 990px` (`+63px`), `0` hits | **YES** | None |
| **`995px`** | `947 / 995px` (`+48px` spare), `0` hits | `947 / 995px` (`+48px`), `0` hits | `932 / 995px` (`+63px` spare), `0` hits | `932 / 995px` (`+63px`), `0` hits | **YES** | None |
| **`1000px`** | `952 / 1000px` (`+48px` spare), `0` hits | `952 / 1000px` (`+48px`), `0` hits | `937 / 1000px` (`+63px` spare), `0` hits | `937 / 1000px` (`+63px`), `0` hits | **YES** | None |
| **`1005px`** | `957 / 1005px` (`+48px` spare), `0` hits | `957 / 1005px` (`+48px`), `0` hits | `942 / 1005px` (`+63px` spare), `0` hits | `942 / 1005px` (`+63px`), `0` hits | **YES** | None |
| **`1010px`** | `962 / 1010px` (`+48px` spare), `0` hits | `962 / 1010px` (`+48px`), `0` hits | `947 / 1010px` (`+63px` spare), `0` hits | `947 / 1010px` (`+63px`), `0` hits | **YES** | None |

### 2B. `M2` Re-Check — `#usage` (`Online tournaments`) at `320–359px` Every `5px` (`WebKit` & `Chromium`, `day` & `night`, `checked`)

- **Anything NEW on `#usage` across `320–359px` (`36` checks across all 7 detectors, `sprites=17/17` loaded, `checked`):** **NONE (`0` findings at every width in both browsers and both themes; `.us-tx` Pokémon names incl. `Mega Charizard Y` and `Mega Raichu Y` do not clip, break mid-word, or overlap at `76px` team-count column width).**

| Width | WebKit `day` (min `.us-tr` -> `.us-tm` gap) | WebKit `night` | Chromium `day` (min `.us-tr` -> `.us-tm` gap) | Chromium `night` | **M2 Fixed?** | New Findings |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`320px`** | **`+9.7px`** (`#2 Rillaboom: ▲1 \| 3,065 teams`), `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`** (`#2 Rillaboom: ▲1 \| 3,065 teams`), `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`325px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`330px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`335px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`340px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`345px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`350px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`355px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |
| **`359px`** | **`+9.7px`**, `0` hits | **`+9.7px`**, `0` hits | **`+9.0px`**, `0` hits | **`+9.0px`**, `0` hits | **YES** | None |

---

## 3. What I'm Unsure About / Not Checked
- **Other views outside `#calc`, `#about=data`, and `#usage` on `origin/alt/rook-layout` (`not checked` in S18):** S18 scoped Part 2 specifically to `#about=data` (`950–1010px`) and `#usage` (`Online tournaments`, `320–359px`), and `git show e35f27bfa` modifies only `.inf-fine .abtsrcs` and `@media (max-width:359.98px) .us-axis,.us-ln` in `app/src/v2/css/pages.css` (`checked`).
