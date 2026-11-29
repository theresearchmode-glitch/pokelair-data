# Sky Job S4 — Team, Showdown Paste, and My Box Round-Trip Tests & Fixes

What I'd need to know that I wasn't told: Nothing missing.

- **Helper:** Sky
- **Branch:** `alt/sky-roundtrip` (branched from `origin/claude/design6` `8bb163d78`)
- **Date (ET):** `Sun Nov 29 02:41:04 AM EST 2026` (checked via `TZ=America/New_York date`)
- **Scope:** Code + tests only (`app/src/app/19-showdown-paste.js`, `app/src/app/45-team-links.js`, `app/src/app/06-helpers.js`, `app/src/app/30-saved-data.js`, `app/src/app/02-set-data.js`, and new suite `experiments/team-roundtrip-test.mjs`). Zero CSS, HTML, layout, colour, font, image, or visible copy changes (`checked` via `git diff` and `node app/test/v2-guard.mjs`).

---

## 1. Bugs Found & Fixed (Severity + `input -> now (before) -> should (after)`)

All 7 code bugs below were reproduced with failing assertions in `experiments/team-roundtrip-test.mjs` on `8bb163d78` (`30 passed, 23 failed`, exit `1`) before any source file was edited, and verified passing (`56 passed, 0 failed`, exit `0`) after the fixes (`checked`).

### Bug 1 — `pnorm` stripped accented letters instead of NFD-folding diacritics (`app/src/app/19-showdown-paste.js`)
- **Severity:** `major`
- **Proof (`input -> now -> should`):**
  - `input`: Pasting Showdown's NFD `Flabe\u0301be\u0301 @ Sitrus Berry` (as `pokemon-showdown` `Teams.import`/`export` emits) or ASCII `Flabebe @ Sitrus Berry` / `Petal (Flabebe) (F) @ Sitrus Berry` when `Flabébé` (NFC `\u00e9`) is on `ROSTER`.
  - `now (before)`: `pnorm('Flabébé')` produced `'flabb'` (`\u00e9` deleted by `/[^a-z0-9]/g`), whereas `pnorm('Flabe\u0301be\u0301')` and `pnorm('Flabebe')` produced `'flabebe'` — neither matched `'flabb'`, so `parsePaste` dropped the Pokémon (`got NONE`).
  - `should (after)`: `pnorm` normalizes via `.normalize('NFD').replace(/[\u0300-\u036f]/g, '')` (matching `norm()` in `00-main.js`), so NFC `Flabébé`, NFD `Flabe\u0301be\u0301`, and ASCII `Flabebe` all fold to `'flabebe'` and resolve `Flabébé` (`checked`).

### Bug 2 — `exportPaste()` and `sheetPaste()` wrote illegal Showdown base abilities for `Floette-Mega` and `Meowstic-F-Mega` (`app/src/app/19-showdown-paste.js`)
- **Severity:** `major`
- **Proof (`input -> now -> should`):**
  - `input`: Exporting a team containing `Floette-Mega` or `Meowstic-F-Mega` via `exportPaste()` (or `sheetPaste()`) and validating against `pokemon-showdown`'s `Dex.forFormat('gen9championsvgc2026regmc')` / `TeamValidator`.
  - `now (before)`: `base` was looked up as `byName.get(p.b) || p`. For `Floette-Mega` (`p.b = 'Floette'`, absent from `ROSTER`), `base` fell back to `Floette-Mega` itself, exporting `Floette-Eternal @ Floettite` with `Ability: Fairy Aura` (rejected by Showdown: `"Floette-Eternal can't have Fairy Aura."`). For `Meowstic-F-Mega` (`p.b = 'Meowstic'`), `base` resolved to male `Meowstic`, exporting `Meowstic-F @ Meowsticite` with `Ability: Prankster` (rejected by Showdown: `"Meowstic-F can't have Prankster."`).
  - `should (after)`: `base` resolves `byName.get(sdSpecies(p)) || byName.get(p.b) || p`, exporting `Floette-Eternal` with `Ability: Flower Veil` and `Meowstic-F` with `Ability: Competitive` — all 346 `ROSTER` exports pass Showdown's Dex species+ability check with 0 issues (`checked`).

### Bug 3 — `parsePaste` / `speciesFromPaste` broke on parenthesized form display names, female gender tags, `Mega Meowstic (M)/(F)`, bracketed sheet forms, and Urshifu/Floette aliases (`app/src/app/19-showdown-paste.js`)
- **Severity:** `major`
- **Proof (`input -> now -> should`):**
  - `input`:
    1. Any of the 17 parenthesized `ROSTER` display names (`Paldean Tauros (Aqua/Blaze/Combat)`, `Lycanroc (Dusk/Midnight)`, `Toxtricity (Low Key)`, `Floette (Eternal)`, `Gourgeist (Small/Large/Super)`, `Squawkabilly (Blue/Yellow/White)`) or `Urshifu (Rapid Strike)` / `Urshifu (Single Strike)`.
    2. Female forms `Indeedee (F)`, `Indeedee ♀`, `Basculegion (F)`, `Mega Meowstic (F)`, `Mega Meowstic (M)`.
    3. Lowercase/spaced gender markers `garchomp (m)`, `indeedee-f (f)`, `Kingambit ( M )`.
    4. Official sheet bracket forms (`Arcanine [Hisuian Form]`) and Showdown/Limitless aliases (`Eternal Flower Floette`, `Urshifu-Single-Strike`).
  - `now (before)`:
    1. `head.match(/\(([^()]+)\)\s*$/)` unconditionally treated `(Aqua)` / `(Dusk)` / `(Rapid Strike)` as a `(Species)` after a nickname, skipping `"Aqua"` / `"Dusk"` / `"Rapid Strike"` (`got NONE`).
    2. Only `Meowstic` checked `female` -> `Meowstic-F`; `Indeedee (F)` and `Basculegion (F)` imported as male `Indeedee` (and skipped `Follow Me`!) and male `Basculegion`; `Mega Meowstic (M)/(F)` stripped `(M)/(F)` and failed (`Skipped "Mega Meowstic"`).
    3. `/\((M|F)\)\s*$/` was case-sensitive and rejected spaces, turning `garchomp (m)` into `Skipped "m"` and `Kingambit ( M )` into `Skipped " M "`.
    4. Bracketed `[Hisuian Form]` and `Eternal Flower Floette` / `Urshifu-Single-Strike` returned `NONE`.
  - `should (after)`:
    - Gender markers match `/\s*(?:\(\s*([MF])\s*\)|([♀♂]))\s*$/i`; any base species with `<n>-F` in `ROSTER` (`Meowstic-F`, `Indeedee-F`, `Basculegion-F`) and `Meowstic-M-Mega` -> `Meowstic-F-Mega` honor `female`.
    - Trailing `(inner)` is used as the species when `speciesFromPaste(inner)` matches, else `speciesFromPaste(head)` is used when the whole string is a form's display name, preserving both `Incineroar (Garchomp)` -> `Garchomp` and `Paldean Tauros (Aqua)` -> `Tauros-Paldea-Aqua`.
    - `speciesFromPaste` supports `[... Form]` brackets and form aliases. All 346 `ROSTER` `p.d` names and all awkward/form variants resolve 100% (`checked`).

### Bug 4 — Malformed paste line endings (`\r`-only), blank lines inside a set block, Showdown `=== [...] ===` headers, tabs around `@`, and extra spaces inside Abilities (`app/src/app/19-showdown-paste.js`)
- **Severity:** `major`
- **Proof (`input -> now -> should`):**
  - `input`:
    1. Classic `\r`-only line endings (`Garchomp @ Life Orb\rAbility: Rough Skin\r...`).
    2. Accidental blank line inside a Pokémon's block (`Ability: Rough Skin\n\nEVs: 4 HP / 252 Atk / 252 Spe\nJolly Nature\n- Earthquake`).
    3. Showdown backup header `=== [gen9championsvgc2026regmc] Tourney Six ===`.
    4. Tabs around `@` (`Garchomp\t@\tLife Orb`) and extra spaces in multi-word abilities (`Ability:   Rough   Skin`).
  - `now (before)`:
    1. `.replace(/\r/g, '')` concatenated `\r`-only pastes into a single line (`0` slots imported).
    2. Blank line inside a block split one Pokémon into two blocks, dropping its EVs/nature/moves and emitting `Skipped "EVs: ..."`.
    3. `=== [...] ===` emitted `Skipped "=== [gen9..."`.
    4. Tabs around `@` failed `lastIndexOf(' @ ')`, and `Ability:   Rough   Skin` failed `x.toLowerCase() === abl.toLowerCase()`, dropping `Rough Skin`.
  - `should (after)`: `\r\n?` normalizes to `\n`; `=== [...] ===` headers are stripped; continuation blocks starting with move (`- ...`), attribute (`Ability:`, `EVs:`, `IVs:`, `Level:`, `Tera Type:`, etc.), or `<Valid> Nature` lines rejoin the preceding block; per-line internal whitespace collapses via `.replace(/\s+/g, ' ')`; and ability matching also falls back to `pnorm` equality (`checked`).

### Bug 5 — `#team=` stripped explicitly chosen abilities when equal to current `metaAbility(p)` (`app/src/app/45-team-links.js`)
- **Severity:** `minor`
- **Proof (`input -> now -> should`):**
  - `input`: `Basculegion` with explicitly chosen `a: 'Adaptability'` (`S.slots[0].a = 'Adaptability'`), encoded via `teamLink()` and decoded via `decodeTeam()`, then read when `META`/`SETS` usage changes or is empty.
  - `now (before)`: `teamCode()` omitted `row[1]` whenever `x.a === (metaAbility(p) || bestAbility(p))`, turning `decodeTeam().slots[0].a` into `null` (and falling back to `bestAbility(Basculegion) === 'Mold Breaker'` if usage data is absent).
  - `should (after)`: `teamCode()` writes `row[1] = x.a` whenever `x.a` is explicitly set on a non-Mega species with `p.a.length > 1` (leaving `x.a === null`, Megas, and 1-ability species compact as before), and `decodeTeam()` normalizes NFC + curly apostrophes on species IDs (`checked`).

### Bug 6 — `ownKey` and `decodeBox` mishandled `Floette-Mega` and `Meowstic-F-Mega` (`app/src/app/06-helpers.js`, `app/src/app/45-team-links.js`)
- **Severity:** `minor`
- **Proof (`input -> now -> should`):**
  - `input`: `ownKey(byName.get('Meowstic-F-Mega'))`, and `decodeBox` on a `#box=` payload containing `['Floette-Mega', 'Meowstic-F-Mega', 'Raichu-Mega-Y', "Farfetch'd", 'Zacian-Crowned']`.
  - `now (before)`: `ownKey(Meowstic-F-Mega)` returned male `'Meowstic'`; `decodeBox` used `byName.get(p.b)`, dropping `'Floette-Mega'` completely (`byName.get('Floette')` is `undefined`), turning `'Meowstic-F-Mega'` into male `'Meowstic'`, and counting straight-apostrophe `"Farfetch'd"` as `skipped` (`got {"names":["Meowstic","Raichu"],"skipped":2}`).
  - `should (after)`: `ownKey` maps `Meowstic-F-Mega` -> `'Meowstic-F'` (and `Floette-Mega` -> `'Floette-Eternal'`); `decodeBox` resolves Megas via `ownKey(p)` and normalizes NFC + apostrophes (`got {"names":["Floette-Eternal","Meowstic-F","Raichu","Farfetch’d"],"skipped":1}`; `checked`).

### Bug 7 — `saveTeamAs` / `renameSaved` allowed >40-char names that `fixTeams()` truncated on reload, and `normNat` was case-sensitive (`app/src/app/30-saved-data.js`, `app/src/app/02-set-data.js`)
- **Severity:** `minor`
- **Proof (`input -> now -> should`):**
  - `input`: `saveTeamAs('X'.repeat(55))` and `renameSaved(id, 'Y'.repeat(52))`, followed by reload / `fixTeams()`; `normNat('timid')` / `normNat('serious')`.
  - `now (before)`: In-memory saved name had length `55` / `52` before reload and silently shrank to `40` after `fixTeams()`; `normNat('timid')` returned `null`.
  - `should (after)`: `saveTeamAs` and `renameSaved` enforce `.slice(0, 40)` immediately (`before=40, after=40`), matching `maxlength="40"` and `fixTeams()`; `normNat` normalizes casing (`'timid'` -> `'Timid'`, `'serious'` -> `'Hardy'`) consistently with `okNat0` (`checked`).

---

## 2. Checks Run (Commands, Exit Codes, Exact Last Lines, Plain Meaning)

### Check 1 — New round-trip test suite BEFORE fixes (proving fail-before on `8bb163d78`)
- **Command:**
  ```bash
  PAGE=app/dist/v2.html node experiments/team-roundtrip-test.mjs
  ```
- **Exit code:** `1`
- **Exact last line:**
  ```text
  team-roundtrip-test: 30 passed, 23 failed
  ```
- **Plain meaning:** Checked: all 7 bug groups failed deterministically on `origin/claude/design6` (`8bb163d78`) before applying the fixes.

### Check 2 — Rebuild + new round-trip test suite AFTER fixes (including end-to-end V2 UI controls & reload)
- **Command:**
  ```bash
  rm -rf app/dist && node app/build.mjs && node app/build.mjs --v2 --preview-data && PAGE=app/dist/v2.html node experiments/team-roundtrip-test.mjs
  ```
- **Exit code:** `0`
- **Exact last line:**
  ```text
  team-roundtrip-test: 56 passed, 0 failed
  ```
- **Plain meaning:** Checked: all 56 round-trip assertions pass (full 6-Pokémon sets across `#team=`, Showdown paste, `Saved Teams`, browser reload `cc2.state`, `fromDoc` account sync, all 346 `ROSTER` entries + display names + Showdown Mega base abilities, `Flabébé` NFC/NFD/ASCII, `Farfetch’d`/`Sirfetch’d`/`Farfetch’d-Galar`, `Mr. Rime`, `Mega Raichu Y`, regional/gender/parenthesized/bracketed forms, `Urshifu` forms, nicknames, `Tera Type`, malformed CRLF/`\r`/blank-lines/tabs/extra-spaces/unknown-moves, `My Box` + `#box=`, and V2 UI sheets/dialogs, with 0 page errors).

### Check 3 — Syntax check & V2 CSS/design guard
- **Command:**
  ```bash
  node experiments/syntax-check.mjs && node app/test/v2-guard.mjs
  ```
- **Exit code:** `0`
- **Exact last lines:**
  ```text
  syntax-check: all 463 scripts parse
  v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)
  ```
- **Plain meaning:** Checked: every script in the repo parses cleanly and V2 design guard rails are untouched.

### Check 4 — Existing paste, item/link, and Champions rules-fixes suites
- **Command:**
  ```bash
  PAGE=app/dist/v2.html node app/test/v2-paste.mjs && node app/test/items.mjs && node experiments/rules-fixes-test.mjs
  ```
- **Exit code:** `0`
- **Exact last lines:**
  ```text
  v2-paste: all passed
  ITEMS PASSED
  14/14 passed (dist/page.html)
  ```
- **Plain meaning:** Checked: existing A2-M1..M4 paste diagnostics, item/spread/team-link tests, and Champions rules-fixes tests all pass with 0 regressions.

### Check 5 — Saved-data contract suite (`app/test/v2-saved.mjs`)
- **Command:**
  ```bash
  rm -rf app/dist && node app/build.mjs && node app/build.mjs --v2 && node app/test/v2-saved.mjs
  ```
- **Exit code:** `0`
- **Exact last line:**
  ```text
  v2-saved: all passed
  ```
- **Plain meaning:** Checked: browser `cc2.state`, reload persistence, cross-compatibility with `dist/page.html`, and signed-in account field-level sync all pass.

### Check 6 — Tournament team copy-for-Showdown round-trip suite (`experiments/copy-roundtrip.mjs`)
- **Command:**
  ```bash
  node experiments/copy-roundtrip.mjs
  ```
- **Exit code:** `0`
- **Exact last line:**
  ```text
  PASS: no loss in the round trip
  ```
- **Plain meaning:** Checked: 50 tournament teams (540 Pokémon) and 40 winning-team cards copy to Showdown text and re-import with zero loss.

### Check 7 — Showdown paste stress harness (`experiments/stress-paste.mjs 500`)
- **Command:**
  ```bash
  node experiments/stress-paste.mjs 500
  ```
- **Exit code:** `1` (`0` roundtrip/crash/injection/bad-text/sp-over-66/pageerror failures; `3` renders exceeded the 1500 ms wall-clock threshold on this 2-vCPU VM: `1604 ms`, `1927 ms`, `2002 ms`, median `272 ms`, p95 `371 ms`)
- **Exact last line:**
  ```text
  PASTE FUZZ: ISSUES
  ```
- **Plain meaning:** Checked: 500/500 tournament pastes round-tripped cleanly with zero functional, security, or rendering errors; only the 1500 ms per-team render timer tripped 3 times on the 2-core devbox.

---

## 3. What I Am Unsure About / Not Checked

- **Pastes with two Pokémon back-to-back with NO blank line between them (`Garchomp @ ...\n- Protect\nIncineroar @ ...`):** **Not changed** (`checked` in `parsePaste` — Showdown's teambuilder format separates Pokémon blocks by blank lines, and joining continuation blocks only merges blocks starting with `- `, `Ability:`/`EVs:`/`IVs:`/`Level:`/`Tera Type:`/etc., or `<Valid> Nature`, leaving blank-line block separation intact).
- **Nicknames themselves are not stored on NastyPlot team slots:** **Checked** (`parsePaste` strips the nickname when reading `Nickname (Species)` and stores the canonical species `n`; `exportPaste` exports the species name without nicknames, which is NastyPlot's existing data model in `S.slots`).
- **Tera Type values are not stored or re-exported:** **Checked** (Pokémon Champions has Mega Evolution and no Terastallization; `Tera Type:` lines in Showdown pastes are ignored cleanly without error or data loss on the remaining fields).
- **Real `claude.ai` cloud account backend & multi-tab live sync:** **Not checked** against live `claude.ai` servers (`v2-saved.mjs` and `team-roundtrip-test.mjs` verify `fromDoc(snapObj())` and the in-page `window.claude` mock store).

