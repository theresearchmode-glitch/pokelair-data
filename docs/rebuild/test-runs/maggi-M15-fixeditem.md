# Maggi M15 — `fixedItem(D)` Mega Stone holder lookup (outside audit M-6)

- **Time:** Sat Nov 28 08:26:16 PM EST 2026
- **Branch:** `alt/maggi-m15-fixeditem` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `app/src/app/39-damage-calc-speed.js` (`fixedItem` at lines 164–166)
  - `experiments/fixed-item-test.mjs` (new fail-first test)
- **What I'd need to know that you haven't told me:** Nothing missing.

## Verification before fix

Checked in Node (`node experiments/fixed-item-test.mjs` against `ca97d056`):
- `fixedItem({p:{n:"Floette-Eternal"}, item:"Floettite"})` → `false` (Knock Off vs Floette-Eternal @ Floettite dealt `51` max, same as Leftovers `51`, instead of itemless `34`).
- `fixedItem({p:{n:"Meowstic"}, item:"Meowsticite"})` → `false` (Knock Off vs Meowstic @ Meowsticite dealt `186` max, same as Leftovers `186`, instead of itemless `126`).
- Result line before fix: `fixed-item-test: 12 passed, 6 failed`.

## Audit of all 82 `MEGA_STONE` entries where holder name differs from `key.split('-Mega')[0]`

Checked in Node against `ROSTER` (`app/src/data/data.js`) and `MEGA_STONE` (`app/src/app/19-showdown-paste.js:4`):

| `MEGA_STONE` key | Stone | `key.split('-Mega')[0]` | Roster `p.b` | Non-Mega roster holders sharing `p.b` | Notes |
|---|---|---|---|---|---|
| `Floette-Mega` | `Floettite` | `Floette` | `Floette` | `Floette-Eternal` | **Fixed by M15** (only Floette on roster; `n !== keyBase`) |
| `Meowstic-M-Mega` | `Meowsticite` | `Meowstic-M` | `Meowstic` | `Meowstic`, `Meowstic-F` | **Fixed by M15** (`Meowstic` had `n !== keyBase`) |
| `Meowstic-F-Mega` | `Meowsticite` | `Meowstic-F` | `Meowstic` | `Meowstic`, `Meowstic-F` | `Meowstic-F` already matched `keyBase`; `Meowstic` fixed via `Meowstic-M-Mega` / `megaFormFor` |
| `Raichu-Mega-X` | `Raichunite X` | `Raichu` | `Raichu` | `Raichu`, `Raichu-Alola` | Regional form `Raichu-Alola` shares `p.b === "Raichu"` (note: `megaFormFor` currently keys on `p.b`, left unchanged per M15 scope) |
| `Raichu-Mega-Y` | `Raichunite Y` | `Raichu` | `Raichu` | `Raichu`, `Raichu-Alola` | Same as above |
| `Slowbro-Mega` | `Slowbronite` | `Slowbro` | `Slowbro` | `Slowbro`, `Slowbro-Galar` | Regional form `Slowbro-Galar` shares `p.b === "Slowbro"` (same `megaFormFor` note) |

All other 76 `MEGA_STONE` entries have a single non-Mega holder on `ROSTER` whose `p.n === key.split('-Mega')[0]`.

## Fix (`app/src/app/39-damage-calc-speed.js:164-166`)

Replaced string splitting on `'-Mega'` with `stoneFor(p)` (for Mega forms `p.m`) and `megaFormFor(p, {it: [[it, 100]]}) !== p` (for base forms `!p.m`), resolving `D.p.n` through `byName` when available so both full roster entries and minimal `{p: {n}}` objects work.

## Checks run after fix

- `node experiments/fixed-item-test.mjs` → `fixed-item-test: 18 passed, 0 failed` (exit 0)
- `node experiments/rules-fixes-test.mjs --src` → `14/14 passed (source vm)` (exit 0)
- `node app/build.mjs --v2 --preview-data` → `v2 guard: clean` / `built dist/v2.html (4457 KB; ...)` (exit 0)

## Not checked
- Browser UI damage-calc Playwright suite (pushed without `[skip ci]` so GitHub Actions runs full CI).
