# Job 112 — Stable Output Key Order in `experiments/gen-move-meta.mjs`

- **Date:** Sun Nov 29, 12:43 AM EST
- **Base:** `origin/alt/hh-launch6` (`be8384f6`)
- **Branch:** `alt/gemini-job112`

---

## Changes Made (`experiments/gen-move-meta.mjs`)

1. **Stable key ordering (`experiments/gen-move-meta.mjs:46-65`):**
   - Added `existingKeys(file, name)` and `stableOrder(obj, prevKeys)` applied to all three emitted objects: `MOVE_META`, `SPECIES_WT`, and `MOVE_ACC`.
   - Preserves the exact key order already committed in `app/src/data/move-meta.js` and `app/src/data/move-acc.js` (so regenerating on the pinned Showdown produces 0 diff lines, eliminating the `"Meowstic-F": 8.5` key-order churn from Job 110), and appends any newly added keys in deterministic sorted order.
2. **Relative path support (`experiments/gen-move-meta.mjs:8-10`):**
   - Wrapped `process.argv[2]` / `process.argv[3]` in `path.resolve(...)` so both `"$PWD" "$PWD"` and `./ ./` work in `createRequire`.

---

## Verification (Node-Only)

| Command | Exit | Exact Last Line |
|---|---|---|
| `timeout 300 node experiments/gen-move-meta.mjs "$PWD" "$PWD"` | `0` | `moves 510, under 100% accuracy 113, weights 346/346` |
| `timeout 300 node experiments/gen-move-meta.mjs ./ ./` | `0` | `moves 510, under 100% accuracy 113, weights 346/346` |
| `git diff --exit-code app/src/data` | `0` | *(empty — 0 diff lines, byte-identical)* |
| `timeout 300 node experiments/syntax-check.mjs` | `0` | `syntax-check: all 468 scripts parse` |
| `timeout 300 node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 6 PASSED` |
| `timeout 300 node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 30 PASSED` |
