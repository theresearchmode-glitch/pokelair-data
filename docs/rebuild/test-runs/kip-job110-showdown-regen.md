# Job 110 — Showdown Data Regeneration Check (`gen-move-meta.mjs`)

- **Date:** Sun Nov 29, 12:37 AM EST
- **Commit tested:** `origin/alt/hh-launch6` (`be8384f6`) in a detached scratch worktree (cleaned up after; repo untouched).

---

## Summary — Mystery Solved

- **No weight values differ, and no pin mismatch exists:**
  - `app/src/data/move-acc.js`: **byte-identical** (`0` diffs).
  - `app/src/data/move-meta.js` `MOVE_META`: **0 value diffs** across all 510 moves.
  - `app/src/data/move-meta.js` `SPECIES_WT`: **0 value diffs** across all 346 species.
- **Why HH saw a 1-line `SPECIES_WT` diff (`app/src/data/move-meta.js:7`, `5910` chars vs `5910` chars):**
  - **Key order only for `"Meowstic-F": 8.5`.**
  - In the committed `move-meta.js:7`, `"Meowstic-F":8.5` was hand-placed right after `"Meowstic":8.5` (before `"Meowstic-M-Mega":10.1`).
  - `experiments/gen-move-meta.mjs` builds `SPECIES_WT` in `ROSTER` order (`app/src/data/data.js`), where `Meowstic-F` sits at the end of `ROSTER` (added during `rules-fixes`), so `"Meowstic-F":8.5` moves to the end of the `SPECIES_WT` object with the **exact same weight (`8.5`)**.
  - **Conclusion:** Harmless key-order difference — neither a Showdown pin mismatch nor a real weight change.

---

## Installed Versions & Pin Details

- **`package-lock.json` (`packages["node_modules/pokemon-showdown"]`):**
  - `version`: `"0.11.11"`
  - `resolved`: `"git+ssh://git@github.com/smogon/pokemon-showdown.git#1242c1e2d9763ba5b85d33f13aecb89bae19ae3d"`
- **`node_modules/pokemon-showdown/package.json`:** `version: "0.11.11"`
- **`node_modules/@pkmn/dex/package.json`:** `version: "0.10.11"`
- **`node_modules/@smogon/calc/package.json`:** `version: "0.12.0"`
- *(VM note: `npm ci` in a fresh scratch folder exits `1` with `EALLOWGIT: Fetching packages of type "git" have been disabled` on this VM's npm `v12.2.2`, so `gen-move-meta.mjs` was run in the detached scratch worktree pointing at the repo's already-installed `node_modules` at the exact locked versions above.)*

---

## Commands & Output

| Step | Exit | Exact Output / Summary |
|---|---|---|
| `node experiments/gen-move-meta.mjs "$REPO" "$REPO"` (in detached worktree of `be8384f6`) | `0` | `moves 510, under 100% accuracy 113, weights 346/346` |
| `git diff --stat app/src/data` | `0` | `app/src/data/move-meta.js \| 2 +-` (`1 insertion(+), 1 deletion(-)`) |
| `SPECIES_WT` value comparison (`oldWt[k] !== newWt[k]`) | `0` | `SPECIES_WT diffs: 0` |
| `MOVE_META` value comparison | `0` | `MOVE_META diffs: 0` |
| `move-acc.js` byte comparison | `0` | `move-acc.js identical? true` |
| First char diff on `move-meta.js:7` (char `4111`, both lines `5910` chars) | `0` | `OLD: ..."Meowstic":8.5,"Meowstic-F":8.5,"Meowstic-M-Mega":10.1...` vs `NEW: ..."Meowstic":8.5,"Meowstic-M-Mega":10.1...` (`"Meowstic-F":8.5` moved to end) |
