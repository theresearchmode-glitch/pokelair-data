# Kip Job 91 — Reg M-D Roster Step Template, Dry Run & Dec 1 Night Checklist

- **Date:** Sat Nov 28, 2026 (ET)
- **Branch:** `alt/gemini-md-roster-91` (`origin/alt/gemini-md-roster` already existed from Job 42, so kept untouched)
- **Base:** `origin/claude/design6` (`0b283883`); scratch dry-run tested on `origin/alt/hh-followup` (`0f8374f3`)
- **Template file:** `docs/rebuild/md-roster-add-template.json`

## 1. Template (`docs/rebuild/md-roster-add-template.json`)

Contains the 5 already-official Reg M-D entries in `experiments/gen-roster.mjs --add` JSON array format (`[{n, b, num, sprite, t, st, a, m}]`), each explicitly marked `"_status": "to confirm in-game"` with its official source:

| Name (`n`) | Dex (`num`) | Sprite ID | Types | Base Stats (`HP/Atk/Def/SpA/SpD/Spe`) | Abilities (to confirm in-game) | Source |
|---|---:|---:|---|---|---|---|
| `Heatran` | 485 | `485` | Fire / Steel | `91/90/106/130/106/77` | `Flash Fire`, `Flame Body` | pokemon.com (Nov 24) + HOME news 878 + Showdown Dex |
| `Heatran-Mega` | 485 | `10311` | Fire / Steel | `91/120/106/175/141/67` | `Water Compaction` | pokemon.com (Nov 24) + `decisions.md:2509` + Showdown Dex |
| `Dondozo` | 977 | `977` | Water | `150/100/115/65/65/35` | `Unaware`, `Oblivious`, `Water Veil` | pokemon.com (Nov 24) + HOME news 878 + Showdown Dex |
| `Tatsugiri` | 978 | `978` | Dragon / Water | `68/50/60/120/95/82` | `Commander`, `Storm Drain` | pokemon.com (Nov 24) + HOME news 878 + Showdown Dex |
| `Tatsugiri-Curly-Mega` | 978 | `10322` | Dragon / Water | `68/65/90/135/125/92` | `not announced yet` (`+1 SpA on entry`, NOT Commander) | pokemon.com (Nov 24) + Nintendo Everything (`decisions.md:2509`) + Showdown Dex |

*(Note: `gen-roster.mjs` safely ignores `_status`, `_source`, and `_note` keys.)*

## 2. Scratch Dry-Run Results (on detached worktree of `origin/alt/hh-followup` `0f8374f3`)

| Step | Command | Exit | Exact Last Line |
|---|---|---:|---|
| 1. Roster dry-run | `node experiments/md-roster-step.mjs --add docs/rebuild/md-roster-add-template.json --reg M-D` | `0` | `md-roster-step: DRY-RUN COMPLETE (pass --write to apply)` |
| 2. Roster write | `node experiments/md-roster-step.mjs --add docs/rebuild/md-roster-add-template.json --reg M-D --write` | `0` | `md-roster-step: DONE` |
| 3. Re-apply Dec 2 patch | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T03:00:00Z` | `0` | `apply-dec2-patch: note: generated files were patched on top; fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2).` |
| 4. Patch idempotency | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T03:00:00Z` | `0` | `apply-dec2-patch: nothing to change (the patch is already in)` |
| 5. Patch self-test | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` |
| 6. Syntax check | `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 460 scripts parse` |

Files modified on scratch copy: `app/src/data/data.js`, `roster.json`, `app/src/app/24-sheet-data.js`, `app/src/data/info-text.js`, `app/src/data/move-acc.js`, `app/src/data/move-meta.js`, `app/src/v2/pages/infosheet.js`, `app/test/run.mjs`.

## 3. One-Page Checklist — Dec 1 Night (9 PM ET / 02:00 UTC Dec 2)

1. **Confirm in-game Roster Info & fill the remaining 21 Pokémon + 2 Megas:**
   - Copy `docs/rebuild/md-roster-add-template.json` to `/tmp/md-add.json`.
   - Confirm the 5 pre-filled entries in-game (especially Mega Heatran's `Water Compaction`, Mega Tatsugiri's exact Ability name, and whether Droopy/Stretchy Mega forms split).
   - Append the remaining 21 Pokémon + 2 Megas (for any entry already in Showdown Dex, copy `num`/`t`/`st`/`a` from `node -e 'console.log(require("./node_modules/pokemon-showdown").Dex.species.get("<id>"))'`).
   - Save the sprite map (`{"Heatran":485,"Heatran-Mega":10311,...}`) to `/tmp/md-sprites.json` and any new Mega Stones / items list to `/tmp/md-items.txt`.
2. **Dry-run the roster step first (writes nothing):**
   ```bash
   node experiments/md-roster-step.mjs --add /tmp/md-add.json --sprites /tmp/md-sprites.json --items /tmp/md-items.txt --reg M-D
   ```
   - Read the change summary; confirm 24 new Pokémon + 4 Megas, 0 unexpected removals, 0 orphan Megas. Get Sim's OK.
3. **Apply the roster step (after 02:00 UTC Dec 2 so step 8 also applies the Dec 2 balance patch):**
   ```bash
   node experiments/md-roster-step.mjs --add /tmp/md-add.json --sprites /tmp/md-sprites.json --items /tmp/md-items.txt --reg M-D --write
   ```
4. **Regenerate weights & info-text (needed for new Pokémon weights & new items/abilities):**
   ```bash
   node experiments/gen-move-meta.mjs
   node experiments/gen-info-text.mjs
   ```
5. **Re-apply the Dec 2 balance patch** (mandatory if Showdown's pinned commit does not yet include smogon/pokemon-showdown#12475, because step 4 regenerates from the old pin; idempotent):
   ```bash
   node experiments/apply-dec2-patch.mjs --write
   ```
6. **Fetch & ink sprites (and upscale on Sim's GPU via the printed command):**
   ```bash
   node experiments/add-sprites.mjs <id1>:<Name1> <id2>:<Name2> ... --write
   ```
7. **Verify locally before pushing:**
   ```bash
   node experiments/syntax-check.mjs
   node experiments/apply-dec2-patch-test.mjs
   node experiments/fields-audit-dec2-test.mjs
   node experiments/fields-audit.mjs
   node experiments/rules-fixes-test.mjs --src
   node app/build.mjs --v2 --preview-data
   ```
   *(Browser/build tests: `app/test/run.mjs`, `calc-check`, `v2-minors` — run on GitHub / HH's gate.)*
8. **Commit, push to `claude/design6`, wait for green GitHub run, then promote to `main` on Sim's go.**
