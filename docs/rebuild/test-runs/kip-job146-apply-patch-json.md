# Kip Job 146 — `apply-dec2-patch.mjs` JSON-Object Edits + Full Night Rehearsal

- **Branch:** `alt/gemini-job146` (from `alt/gemini-job145` `2b4e41401`)
- **Check mode:** node-only (`timeout 300`, no browser checks)

## What Changed
1. **`experiments/apply-dec2-patch.mjs`:** Replaced fragile substring replacements on `ABIL` (`app/src/data/data.js`), `INFO_TEXT` (`app/src/data/info-text.js`), `MOVE_ACC` (`app/src/data/move-acc.js`), and `MOVE_META` (`app/src/data/move-meta.js`) with `editConstJson(file, constName, fn)` (`JSON.parse` → mutate in place preserving key order → `JSON.stringify`). Every edit now works regardless of whether a key is first, middle, or last, with or without a trailing comma, while keeping all done-predicates (safe to repeat), surprise stops (`exit 1`, nothing written), and the `2026-12-02T02:00:00Z` date gate (`exit 3`).
2. **`experiments/apply-dec2-patch-test.mjs`:** Added section 9 (fail-first):
   - `9a`: `MOVE_ACC` with `Screech` first and `"Steel Wing":90` last (exact rehearsal failure shape, no trailing comma)
   - `9b`: `MOVE_META` with `Screech` first and `Steel Wing` last (`"a":90` moved to last inner key)
   - `9c`: repeated run after patching is a byte-identical no-op (`"nothing to change"`)
3. **`experiments/md-night-rehearsal.mjs`:** Switched default test `--add` fixture from synthetic `Testmon` (no Pokédex weight) to real Showdown species `Cresselia` (not in Reg M-C `ROSTER`, `sprite: 488`), so `gen-move-meta.mjs` populates `SPECIES_WT` (`weights 347/347`) and `fields-audit-dec2-test.mjs` passes all 7/7 checks.

## Fail-First & Standalone Checks
- **Before fix:** `node experiments/apply-dec2-patch-test.mjs` → **`exit=1`** (`apply-dec2-patch-test: 3 FAILED (30 passed)` — `9a`/`9b`/`9c` failed with `old text: "Steel Wing":90,`).
- **After fix:** `node experiments/apply-dec2-patch-test.mjs` → **`exit=0`** (`apply-dec2-patch-test: ALL 33 PASSED`).
- `node experiments/fields-audit-dec2-test.mjs` → **`exit=0`** (`fields-audit-dec2-test: ALL 6 PASSED`).
- `node experiments/rules-fixes-test.mjs --src` → **`exit=0`** (`14/14 passed (source vm)`).
- `node experiments/syntax-check.mjs` → **`exit=0`** (`syntax-check: all 480 scripts parse`).

## Full Rehearsal Run (`timeout 300 node experiments/md-night-rehearsal.mjs`)

**Exit code:** `1` (`15/16 PASSED`, `1 FAILED` — only expected frozen-data staleness in `sw health`)

| step | command | exit | last line | status |
|---|---|---:|---|---|
| 3a patch | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 6 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js, app` | PASS |
| 6a roster | `node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write` | 0 | `md-roster-step: DONE` | PASS |
| 6b move-meta | `node experiments/gen-move-meta.mjs "$PWD" "$PWD"` | 0 | `moves 510, under 100% accuracy 113, weights 347/347` | PASS |
| 6c fetch-ps-raw | `node experiments/fetch-ps-raw.mjs --out <psraw>` | 0 | `fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-.../psraw` | PASS |
| 6c gen-info-text | `PSDIR=<psraw> node experiments/gen-info-text.mjs` | 0 | `PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, P` | PASS |
| 6d patch-again | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | 0 | `apply-dec2-patch: WROTE 4 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js` | PASS |
| 6e patch-test | `node experiments/apply-dec2-patch-test.mjs` | 0 | `apply-dec2-patch-test: ALL 34 PASSED` | PASS |
| 6e fields-dec2 | `node experiments/fields-audit-dec2-test.mjs` | 0 | `fields-audit-dec2-test: ALL 7 PASSED` | PASS |
| 6e rules-fixes | `node -r <clock> experiments/rules-fixes-test.mjs --src` | 0 | `14/14 passed (source vm)` | PASS |
| 6e md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw reg.json->M-D | `write out/reg.json (id=M-D, since=2026-12-02)` | 0 | `out/reg.json set to M-D since 2026-12-02` | PASS |
| sw reg-guard | `node -r <clock> reg-guard.mjs` | 0 | `emptied weekly.json (was unstamped)` | PASS |
| sw regstate | `node -r <clock> regstate.mjs` | 0 | `regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games` | PASS |
| sw split-docs | `node split-docs.mjs` | 0 | `split-docs: every document fits in one part` | PASS |
| sw md-day-one | `node experiments/md-day-one-test.mjs` | 0 | `ALL 22 TESTS PASSED` | PASS |
| sw health | `node health.mjs --now=2026-12-02` | 1 | `::error::Limitless: newest tournament is 8 days old (limit 4)` | **FAIL** *(expected only because frozen `0c992f69` `out/` is from Nov 9 / Nov 24 checked against Dec 2; 0 M-D false alarms)* |
