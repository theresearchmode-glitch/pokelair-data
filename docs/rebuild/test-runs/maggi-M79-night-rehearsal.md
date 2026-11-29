# Maggi M79: Independent Run of Reg M-D Night Rehearsal (`origin/alt/gemini-job146`, `626c0590`)

- **Time (Eastern):** Sun Nov 29 05:12:14 AM EST 2026 (`TZ=America/New_York date`)
- **Target commit:** Fresh clone of `origin/alt/gemini-job146` (`626c0590`) at `/tmp/m79-clone` (with `node_modules` symlinked for `pokemon-showdown`)
- **Command:** `node experiments/md-night-rehearsal.mjs` (default options: `--now 2026-12-02T02:30:00Z`, `--frozen 0c992f6977bc1cecc4e03eb269969a82b99681cf`), executed **twice in a row**.
- **Code changes:** None (report-only).

---

## Summary Verdict

| Check | Result | Details |
|---|---|---|
| **Run 1** | **`15/16 PASS`, `1 FAIL` (exit `1`)** | All `15` rehearsal + switch steps PASS (including `6d patch-again`, `6e patch-test` `34/34`, `6e fields-dec2` `7/7`, `6e rules-fixes` `14/14`, `6e md-day-one` `22/22`, `sw reg-guard`, `sw regstate`, `sw split-docs`, `sw md-day-one` `22/22`). The single `FAIL` is `sw health` (`::error::Limitless: newest tournament is 8 days old (limit 4)`), expected from the frozen `0c992f69` snapshot against `--now=2026-12-02`. |
| **Run 2 (back-to-back)** | **`15/16 PASS`, `1 FAIL` (exit `1`)** | **Repeatable — identical** to Run 1 on every step, exit code, and last line; `diff -u` shows only the random temp dir name (`/tmp/np-md-rehearsal-4WoyGt/psraw` vs `/tmp/np-md-rehearsal-L7z8UC/psraw`). |
| **Checkout untouched** | **PASS** | `git status --short` in both the fresh clone (`?? node_modules` symlink only) and the real repo (empty) was identical before Run 1, after Run 1, and after Run 2. Scratch worktrees cleaned up automatically. |

---

## Run 1 Output (exit code `1`)

# Reg M-D Night Rehearsal (--now=2026-12-02T02:30:00Z, frozen=0c992f69)
step | command | exit | last line | status
---|---|---:|---|---
3a patch | node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z | 0 | apply-dec2-patch: WROTE 6 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js, app | PASS
6a roster | node experiments/md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <add> --write | 0 | md-roster-step: DONE | PASS
6b move-meta | node experiments/gen-move-meta.mjs "$PWD" "$PWD" | 0 | moves 510, under 100% accuracy 113, weights 347/347 | PASS
6c fetch-ps-raw | node experiments/fetch-ps-raw.mjs --out <psraw> | 0 | fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-4WoyGt/psraw | PASS
6c gen-info-text | PSDIR=<psraw> node experiments/gen-info-text.mjs | 0 | PP check (Serebii: Rock Slide 12, Protect 8, Fake Out 12, Heat Wave 12, Tailwind 16, Trick Room 8, Spore 16, Follow Me 20): Rock Slide 12, P | PASS
6d patch-again | node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z | 0 | apply-dec2-patch: WROTE 4 file(s): app/src/data/data.js, app/src/data/info-text.js, app/src/data/move-acc.js, app/src/data/move-meta.js | PASS
6e patch-test | node experiments/apply-dec2-patch-test.mjs | 0 | apply-dec2-patch-test: ALL 34 PASSED | PASS
6e fields-dec2 | node experiments/fields-audit-dec2-test.mjs | 0 | fields-audit-dec2-test: ALL 7 PASSED | PASS
6e rules-fixes | node -r <clock> experiments/rules-fixes-test.mjs --src | 0 | 14/14 passed (source vm) | PASS
6e md-day-one | node experiments/md-day-one-test.mjs | 0 | ALL 22 TESTS PASSED | PASS
sw reg.json->M-D | write out/reg.json (id=M-D, since=2026-12-02) | 0 | out/reg.json set to M-D since 2026-12-02 | PASS
sw reg-guard | node -r <clock> reg-guard.mjs | 0 | emptied weekly.json (was unstamped) | PASS
sw regstate | node -r <clock> regstate.mjs | 0 | regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games | PASS
sw split-docs | node split-docs.mjs | 0 | split-docs: every document fits in one part | PASS
sw md-day-one | node experiments/md-day-one-test.mjs | 0 | ALL 22 TESTS PASSED | PASS
sw health | node health.mjs --now=2026-12-02 | 1 | ::error::Limitless: newest tournament is 8 days old (limit 4) | FAIL

md-night-rehearsal: 15/16 PASSED (1 FAILED)

---

## Run 2 Output (exit code `1`) & Repeatability Diff

Run 2 produced the exact same `15/16 PASSED (1 FAILED)` table and exit code `1`. Exact `diff -u` between Run 1 and Run 2:

```diff
-6c fetch-ps-raw | node experiments/fetch-ps-raw.mjs --out <psraw> | 0 | fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-4WoyGt/psraw | PASS
+6c fetch-ps-raw | node experiments/fetch-ps-raw.mjs --out <psraw> | 0 | fetch-ps-raw: wrote 5 files (1286620 bytes) for 1242c1e -> /tmp/np-md-rehearsal-L7z8UC/psraw | PASS
```

---

## `git status --short` Before & After

| Checkpoint | Fresh clone (`/tmp/m79-clone`) | Real repo (`/home/antigravity/theresearchmode-glitch/pokelair-data`) |
|---|---|---|
| Before Run 1 | `?? node_modules` (symlink only) | *(clean — empty)* |
| After Run 1 | `?? node_modules` (symlink only) | *(clean — empty)* |
| After Run 2 | `?? node_modules` (symlink only) | *(clean — empty)* |

---

## Commands Run

- `git clone /home/antigravity/theresearchmode-glitch/pokelair-data /tmp/m79-clone` + fetch/checkout `origin/alt/gemini-job146` (`626c0590`) + `ln -s .../node_modules /tmp/m79-clone/node_modules` — **exit 0**
- Run 1: `(cd /tmp/m79-clone && node experiments/md-night-rehearsal.mjs)` — **exit 1** — `md-night-rehearsal: 15/16 PASSED (1 FAILED)`
- Run 2: `(cd /tmp/m79-clone && node experiments/md-night-rehearsal.mjs)` — **exit 1** — `md-night-rehearsal: 15/16 PASSED (1 FAILED)`
- `diff -u /tmp/m79-run1.txt /tmp/m79-run2.txt` — **exit 1** (only the random temp directory suffix differed)
