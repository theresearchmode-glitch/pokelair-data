# M97 — Set-Guard Code Review & Real-Deck Check (`origin/alt/rook-setguard` `8eb26269e`)

- **Date:** 2026-11-30 (finished 2:44 PM EST)
- **Branches compared (isolated detached worktrees, removed after runs):**
  - Base: `origin/alt/rook-score` (`37bf34c12`)
  - Target: `origin/alt/rook-setguard` (`8eb26269e`, 1 commit on top of `37bf34c12`: `app/src/app/35-win-model.js` + `experiments/setguard-test.mjs`)
- **Builds verified:**
  - `node app/build.mjs --v2 --preview-data` -> `v2.html` (`4587 KB` on `rook-score`, `4589 KB` on `rook-setguard`)
  - `node app/build.mjs` -> `page.html` (`3052 KB` on `rook-setguard`)

---

## Executive Summary

1. **Part 1 (Code review of `app/src/app/35-win-model.js`):**
   - **One concrete false positive in real tournament data:** `CHOICE_DEAD` flags `Protect` (and setup moves) even when the Pokémon knows **`Trick` or `Switcheroo`**. Scanning all `12,652` real decks in `out/matches.json`, **`142` of the `207` real `CHOICE_ITEMS + CHOICE_DEAD` sets (68.6%)** are legitimate `Choice Scarf + Trick + Protect` sets (e.g., `Indeedee @ Choice Scarf` with `Expanding Force / Protect / Dazzling Gleam / Trick`, deck 47 below, which loses `-0.47` pts / `-1` rounded). Exempting `m.moves` containing `Trick` or `Switcheroo` fixes this cleanly.
   - **Minor list / helper notes:**
     - `Howl` in `CHOICE_DEAD` boosts the ally too in Doubles (still fine to keep flagged unless Trick/Switcheroo is present, since Choice-locked Howl is rare, just worth noting it isn't purely self-only).
     - **Missing from `CHOICE_DEAD` (if relevant as items/moves expand):** recovery moves that actually appear in `out/model.json` (`Recover`, `Roost`, `Life Dew`, `Strength Sap`, plus `Synthesis`, `Moonlight`, `Morning Sun`, `Slack Off`, `Soft-Boiled`, `Shore Up`, `Rest`, `Wish`, `Pain Split`).
     - **Future-proofing (`Assault Vest` & `Chilly Reception`):** Neither `Assault Vest` nor `Chilly Reception` is in `out/model.json` (`model.sets`) today, so neither causes bugs in Reg M-C. If `Assault Vest` arrives later, any status move is unselectable (not just `CHOICE_DEAD`); if `Chilly Reception` arrives later, `weatherSet` (`06-helpers.js:61`) only checks `W_MOVE.snow = 'Snowscape'`.
     - **Minor comment/code wording mismatch:** Comment at `35-win-model.js:99` says *"no bonus, no penalty"*, while the implementation at line 29 intentionally says *"no bonus; a penalty stays"* (`Math.min(sets[k]*(1-f), sets[k]*(0-f))`). The implementation is better (a bad piece keeps its penalty); only the comment at line 99 disagrees.
   - **Can a flagged piece ever RAISE a score? No (verified algebraically for `center=true`, the shipped model path).** See proof below.
2. **Part 2 (Real-deck scoring + test suites):**
   - **30 unbiased evenly-spaced real team sheets from `out/matches.json` (`decks[0], decks[421], ..., decks[12209]`):** **0 of 30 differed** (`diff_ss = 0.00`, `flags = []` on all 30).
   - **8 targeted real decks from `out/matches.json` that hit `CHOICE_DEAD` / `AB_NEEDS_W`:**
     - Deck `795` (`Basculegion @ Choice Scarf` + `Protect`, no Trick): **`92.90 -> 87.70` (`-5.20`, `-5` rounded)** — exact intended catch!
     - Deck `25` (`Indeedee @ Choice Scarf` + `Protect` + `Trick Room`, no Trick): **`74.32 -> 73.85` (`-0.47`, `0` rounded)** — intended catch.
     - Deck `47` (`Indeedee @ Choice Scarf` + `Trick` + `Protect`): **`75.91 -> 75.44` (`-0.47`, `-1` rounded)** — false positive (has `Trick`).
     - Deck `33` (`Basculegion#Swift Swim`, no rain): flagged `Basculegion#Swift Swim`, **`72.16 -> 72.16` (`0.00`)** — confirms negative/zero-weight penalty stays unchanged.
     - Decks `3, 71, 86` (`Charizard-Mega-Y`, `Froslass-Mega`, `Blastoise-Mega` with base weather abilities on their sheet): **`flags = []`, `0.00` diff** — `memberOf()` uses the Mega ability (`Drought` / `Snow Warning` / `Mega Launcher`), so Megas do not falsely trigger `AB_NEEDS_W`.
   - **Test suites on `origin/alt/rook-setguard` (`8eb26269e`):**
     - `PAGE=/tmp/m97-setguard/app/dist/v2.html node experiments/setguard-test.mjs`: **`setguard-test: PASS (5 checks)`** (exit `0`)
     - `node experiments/strength-invariants.mjs`: **13/13 PASS** (exit `0`)
     - `node experiments/golden.mjs`: **`10 of 10 known-answer cases pass`** (exit `0`, identical numbers to `37bf34c12`)

---

## Part 1 — Detailed Code Review (`app/src/app/35-win-model.js`)

### 1a. Are any moves or Abilities on the lists wrong?

- **`CHOICE_ITEMS`** (`Choice Scarf`, `Choice Band`, `Choice Specs`): all 3 lock the user into one move. (Only `Choice Scarf` currently appears in `out/model.json` `sets`.)
- **`CHOICE_DEAD`** (33 moves: 9 protection/Endure moves, 23 stat-boosting moves, `Substitute`):
  - **Issue — `Trick` / `Switcheroo` users:** `setDead` checks `CHOICE_ITEMS.has(it)` and `CHOICE_DEAD.has(n)` without checking whether the Pokémon also knows `Trick` or `Switcheroo`. In `out/matches.json` (`12,652` real decks), `207` sets pair a Choice item with a `CHOICE_DEAD` move, and **`142` of those `207` (68.6%)** know `Trick` (e.g., `Indeedee @ Choice Scarf` with `Expanding Force / Protect / Dazzling Gleam / Trick`, where you Trick the Scarf away and then use `Protect`). Exempting a member whose moves include `Trick` or `Switcheroo` prevents false positives on real tournament sets.
  - **Minor note on `Howl`:** Unlike self-only setup moves (`Swords Dance`, `Nasty Plot`, etc.), `Howl` boosts the ally's Attack too in Doubles. Almost nobody runs Choice + Howl, so flagging it is low-risk, just worth noting.
  - **Good omission:** `Wide Guard` / `Quick Guard` are rightly **not** in `CHOICE_DEAD` (unlike `Protect`, `Wide Guard` does not decay on consecutive turns).
- **`AB_NEEDS_W`** (`Sand Veil`, `Sand Rush`, `Sand Force` -> `sand`; `Swift Swim`, `Rain Dish`, `Hydration` -> `rain`; `Chlorophyll`, `Solar Power`, `Leaf Guard`, `Flower Gift` -> `sun`; `Slush Rush`, `Ice Body`, `Snow Cloak` -> `snow`):
  - All 13 genuinely require their weather to do anything.
  - Only caveat is anti-weather tech (e.g., `Chlorophyll` Venusaur or `Swift Swim` Basculegion brought without your own setter solely to punish opposing Sun/Rain). Treating those as "no bonus" is consistent with `structCredit` (`gamePlan` already marks missing weather for these abilities), and as Deck 33 shows, `Basculegion#Swift Swim` didn't even move the score.
- **`AB_NEEDS_T`** (`Surge Surfer` -> `Electric`, `Grass Pelt` -> `Grassy`): both strictly require their terrain.

### 1b. Is anything clearly missing?

- **Recovery moves in `CHOICE_DEAD`:** `Recover`, `Roost`, `Life Dew`, `Strength Sap` (all 4 currently present in `out/model.json` `sets`: `Milotic:Recover`, `Milotic:Life Dew`, `Sinistcha:Life Dew`, `Sinistcha:Strength Sap`, `Staraptor-Mega:Roost`, `Corviknight:Roost`), plus `Slack Off`, `Synthesis`, `Moonlight`, `Morning Sun`, `Shore Up`, `Soft-Boiled`, `Milk Drink`, `Rest`, `Wish`, `Pain Split`. Locking into recovery with a Choice item (without Trick/Switcheroo) is just as dead as locking into `Protect`.
- **Not in Reg M-C today, worth noting for later formats:**
  - `Assault Vest` + any status move (unselectable while holding Assault Vest; `Assault Vest` is not in `out/model.json` today).
  - `Chilly Reception` in `06-helpers.js:60` `W_MOVE` for `snow` (not in `out/model.json` today; `weatherSet` only checks `Snowscape`).
  - `Aurora Veil` without snow (fails outright without snow; move-level weather check if you ever extend beyond abilities).

### 1c. Can a flagged piece ever RAISE a score?

**No — proven for the shipped model (`META.model.center === true`):**
In `setOne` (`35-win-model.js:29`), for any feature $k$ with weight $w = \text{sets}[k]$ and frequency $f = \text{fq}[k] \in [0, 1]$:
- Unflagged (`has = true, dead = false`): contributes $w(1 - f)$.
- Absent (`has = false`): contributes $w(0 - f) = -w f$.
- Flagged (`has = true, dead = true`): contributes $\min\bigl(w(1 - f),\; -w f\bigr)$.
  - If $w > 0$: $\min = -w f \le w(1 - f)$ — strips the bonus, matching "not having it" (delta vs unflagged $= -w < 0$; delta vs absent $= 0$).
  - If $w < 0$: $\min = w(1 - f) \le -w f$ — keeps the full penalty (delta vs unflagged $= 0$; delta vs absent $= w < 0$).
  - If $w = 0$: $0$ in all cases.
- Downstream, `setRange` clamping (`Math.max(r[0], Math.min(r[1], u))`), `strengthX` (`dev > 0 ? dev * cr * sc.c : dev`), and `CH.ssOfY` are all monotonically non-decreasing in `u`, and `setDead` does not alter `structCredit` or `mixCredit`. Therefore flagging a piece as `_deadMv` or `_deadAb` **can never raise a team's score**.
- **Two tiny code notes:**
  1. The legacy non-centered fallback at `35-win-model.js:32` (`if (!center)`) ignores `_deadMv` / `_deadAb`. Not hit in production (`META.model.center` is `true`).
  2. The comment at `35-win-model.js:99` says *"no bonus, no penalty"*, whereas line 29 intentionally implements *"no bonus; a penalty stays"*.

---

## Part 2 — Real-Deck Score Comparison & Test Suites

### 2a. 30 Unbiased Real Team Sheets (`out/matches.json`, evenly spaced `idx = 0, 421, ..., 12209`)

Scored with each deck's own items, Abilities, and moves via Playwright on `v2.html` (`alt/rook-score` `37bf34c12` vs `alt/rook-setguard` `8eb26269e`):

- **Result:** **30 of 30 identical (`diff_ss = 0.00`, `flags = []`)** across scores ranging from `57.18` to `92.24`:
  - `idx 0`: `64.85 -> 64.85`, `idx 421`: `82.75 -> 82.75`, `idx 842`: `65.79 -> 65.79`, `idx 1263`: `81.38 -> 81.38`, `idx 1684`: `58.18 -> 58.18`, `idx 2105`: `62.26 -> 62.26`, `idx 2526`: `71.38 -> 71.38`, `idx 2947`: `65.24 -> 65.24`, `idx 3368`: `57.18 -> 57.18`, `idx 3789`: `79.27 -> 79.27`, `idx 4210`: `79.74 -> 79.74`, `idx 4631`: `78.18 -> 78.18`, `idx 5052`: `68.82 -> 68.82`, `idx 5473`: `65.22 -> 65.22`, `idx 5894`: `68.82 -> 68.82`, `idx 6315`: `72.26 -> 72.26`, `idx 6736`: `64.51 -> 64.51`, `idx 7157`: `79.00 -> 79.00`, `idx 7578`: `87.30 -> 87.30`, `idx 7999`: `73.57 -> 73.57`, `idx 8420`: `58.01 -> 58.01`, `idx 8841`: `58.08 -> 58.08`, `idx 9262`: `58.56 -> 58.56`, `idx 9683`: `61.59 -> 61.59`, `idx 10104`: `75.64 -> 75.64`, `idx 10525`: `77.73 -> 77.73`, `idx 10946`: `91.38 -> 91.38`, `idx 11367`: `63.78 -> 63.78`, `idx 11788`: `92.24 -> 92.24`, `idx 12209`: `88.58 -> 88.58`.

### 2b. Targeted Real Decks from `out/matches.json` Where `setDead` Triggers

| Deck idx | 6 Species (from deck feats) | `rook-score` | `rook-setguard` | Diff | Flags | Why |
|---:|---|---:|---:|---:|---|---|
| `795` | Basculegion, Incineroar, Kingambit, Lucario-Mega-Z, Rillaboom, Salamence-Mega | `92.90` | `87.70` | **`-5.20`** (`-5` rd) | `Basculegion@Choice Scarf:Protect` | Intended catch: Scarf + Protect, no Trick |
| `25` | Excadrill, Golisopod-Mega, Indeedee, Rillaboom, Sneasler, Tyranitar-Mega | `74.32` | `73.85` | **`-0.47`** (`0` rd) | `Indeedee@Choice Scarf:Protect` | Intended catch: Scarf + Protect + Trick Room, no Trick |
| `47` | Excadrill, Indeedee, Salamence-Mega, Sinistcha, Sneasler, Tyranitar-Mega | `75.91` | `75.44` | **`-0.47`** (`-1` rd) | `Indeedee@Choice Scarf:Protect` | **False positive:** Indeedee knows `Trick` (`Expanding Force / Protect / Dazzling Gleam / Trick`) |
| `33` | Basculegion, Dragonite-Mega, Incineroar, Indeedee, Metagross-Mega, Sneasler | `72.16` | `72.16` | `0.00` | `Basculegion#Swift Swim` | Flagged cleanly; weight $\le 0$, so penalty stays unchanged |
| `3, 71, 86` | Decks with `Charizard-Mega-Y#Solar Power`, `Froslass-Mega#Snow Cloak`, `Blastoise-Mega#Rain Dish` on sheet | `71.87`, `69.18`, `73.06` | same | `0.00` | none | `memberOf()` uses Mega ability, so no false weather-ability flag |

### 2c. Test Suites on `origin/alt/rook-setguard` (`8eb26269e`)

| Command | Exit | Result |
|---|---:|---|
| `PAGE=/tmp/m97-setguard/app/dist/v2.html node experiments/setguard-test.mjs` | `0` | `setguard-test: PASS (5 checks)` |
| `node experiments/strength-invariants.mjs` | `0` | 13/13 `PASS` (`J10-1..7`, `J-REC`, `J11-1..5`) |
| `node experiments/golden.mjs` | `0` | `10 of 10 known-answer cases pass` (`103/132` `78%` `80+`, median `89.1`, weakest six `41.7`, Build 1-Mega `92` gap `0.0`, Apply `6/6`) |
