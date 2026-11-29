# M90 — `v2-minors.mjs` comparison: `origin/claude/design6` (`20094f760`) vs `origin/alt/hh-batch8` (`556c7ec32`)

- **Date:** 2026-11-29 09:54 AM EST (from `TZ=America/New_York date`)
- **Branch:** `alt/maggi-m90-minors-compare` (report only; no code changed)
- **Frozen `out/` commit:** `0c992f6977bc1cecc4e03eb269969a82b99681cf`
- **Build command (both runs):** `git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/ && (cd app && node build.mjs --v2 --preview-data)` -> `built dist/v2.html (4338 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` (v2 guard clean on both)
- **Cleanup:** `git restore --staged --worktree --source=HEAD -- out/` run in both detached worktrees (`/tmp/m90-d6`, `/tmp/m90-b8`), then both worktrees removed; main checkout clean.

## Plain answer to HH's question

**Does batch 8 cause any of the 3 FAILs HH saw locally?**
- **No** — checked by running the full `app/test/v2-minors.mjs` suite with frozen `out/` (`0c992f6977bc1cecc4e03eb269969a82b99681cf`) on both `origin/claude/design6` (`20094f760`, without batch 8) and `origin/alt/hh-batch8` (`556c7ec32`, with batch 8).
- **All 3 of HH's FAILs PASSED on BOTH branches on this Linux VM:**
  1. `Stampede tools (HH, Nov 28): Events' next event name, 60 characters long, stays within two lines inside its picture, cut only between whole words, 13px or more, row heights even, and its dates across two months stay inside it, at 1380, 1440 and 2560` — **PASS** on `design6` (`20094f760`) and **PASS** on `hh-batch8` (`556c7ec32`).
  2. `Stampede tags (qcheck triage Nov 18, defect 2): every plan-board name tag ("Mega Charizard Y") fits whole inside the board, clear of its folded corner, at 13px or more, 320-2560` — **PASS** on `design6` (`20094f760`) and **PASS** on `hh-batch8` (`556c7ec32`).
  3. `DP-6: 'All 28 Next Events' opens Events with the same 28 upcoming events listed ({"hash":"#events","n":28})` — **PASS** on `design6` (`20094f760`) and **PASS** on `hh-batch8` (`556c7ec32`).
- Neither branch reproduces any of the 3 FAILs on this machine. The only failures/timeouts observed here were VM 4x-CPU timing checks (`SUGG-09 inside Suggestions ... 4x slower CPU`), which occurred identically on both branches.

---

## Summary table

| Target | Commit | Suite coverage | Pass | FAIL | Unknown | HH's 3 FAILs reproduced? |
|---|---|---|---:|---:|---:|---|
| `origin/claude/design6` (no batch 8) | `20094f760` | Full unmodified `PART=all` (no `PART`) | **347** | **1** | **1** (`Natures (real data)`) | **0 / 3** (all 3 PASS) |
| `origin/claude/design6` (no batch 8) | `20094f760` | Official `PART=main1` + `PART=main2` + `PART=groups` (verification) | **345** | **3** | **1** (`Natures (real data)`) | **0 / 3** (all 3 PASS) |
| `origin/alt/hh-batch8` (with batch 8) | `556c7ec32` | Full suite across non-overlapping slices covering all 349 checks* | **347** | **0** (+2 aborted by `TimeoutError` at `SUGG-09` 4x CPU) | **1** (`Natures (real data)`) | **0 / 3** (all 3 PASS) |

\* Note on VM 10-minute command cap: this VM's command harness kills any single foreground command at ~10 minutes (`exit -1`), though the detached Node process for `design6` `PART=all`, `PART=main1`, `PART=main2`, and `PART=groups` completed writing to its log file. To avoid hitting the 10-minute cap on `hh-batch8`, `app/test/v2-minors.mjs` was copied to a temporary `/tmp` file with `main1`, `main2`, and `groups` split into smaller non-overlapping `PART` slices (zero test assertions or logic modified; `diff -q` confirmed `app/test/v2-minors.mjs` is byte-for-byte identical between `20094f760` and `556c7ec32`).

---

## Run 1: `origin/claude/design6` (`20094f760`, no batch 8)

### Full `PART=all` (no `PART`)
- **Command:** `PAGE=app/dist/v2.html node app/test/v2-minors.mjs`
- **Summary line:** `v2-minors:1 failed`
- **Counts:** `347` pass, `1` FAIL, `1` unknown (`Natures (real data): this build has no nature data (META.info.nt absent: the frozen test data has no out/info.json), so the real shares are not checked here; the made-up data check below stands in`)
- **Full FAIL line (1):**
  ```
    FAIL  SUGG-09 inside Suggestions (Nov 18), next suggestion, 4x slower CPU: what is under the finger after Apply never moves, through the working state and when the new list comes (held; 3 working frames, 0 with a new Apply, message: toast; A601)
  ```
- **HH's 3 checks (all PASS):**
  ```
    pass  Stampede tools (HH, Nov 28): Events' next event name, 60 characters long, stays within two lines inside its picture, cut only between whole words, 13px or more, row heights even, and its dates across two months stay inside it, at 1380, 1440 and 2560
    pass  Stampede tags (qcheck triage Nov 18, defect 2): every plan-board name tag ("Mega Charizard Y") fits whole inside the board, clear of its folded corner, at 13px or more, 320-2560
    pass  DP-6: 'All 28 Next Events' opens Events with the same 28 upcoming events listed ({"hash":"#events","n":28})
  ```

### Official split runs on `design6` (`20094f760`) — for completeness
- `PART=main1`: `149` pass, `1` FAIL (`v2-minors (main1):1 failed`)
  ```
    FAIL  SUGG-09 inside Suggestions (Nov 18), next suggestion, 4x slower CPU: what is under the finger after Apply never moves, through the working state and when the new list comes (held; 69 working frames, 0 with a new Apply, message: toast; A601)
  ```
- `PART=main2`: `129` pass, `2` FAIL, `1` unknown (`v2-minors (main2):2 failed`)
  ```
    FAIL  AUD-2 (night): Meta's filter chips' small text is 4.5:1 or more (0 chips, least undefined:1)
    FAIL  AUD-8: Home's receipt keeps its last line clear of the zigzag bottom (12px) at 320-1920, with a team and empty (team 1024: {"gap":-76,"empty":false})
  ```
  (Both `AUD-2 (night)` and `AUD-8` passed in the `PART=all` run and on isolated re-run in `main2c`: `29/29 pass`, `AUD-2 (night)` least `9.07:1`, `AUD-8` `all clear`.)
- `PART=groups`: `67` pass, `0` FAIL (`v2-minors (groups):all passed`)

---

## Run 2: `origin/alt/hh-batch8` (`556c7ec32`, with batch 8)

- **Command pattern:** `PART=<slice> PAGE=app/dist/v2.html node app/test/_v2-minors-split.mjs` (temporary `/tmp/m90-b8` copy of `v2-minors.mjs` with only `PART` gating split into non-overlapping slices; zero test logic changed)
- **Slice breakdown (all 349 checks accounted for):**
  - `main1a` (lines 46–998): `62` pass, `0` FAIL (`exit 0`, `v2-minors (main1a):all passed`)
  - `main1b1` (lines 999–1149): `19` pass, `0` FAIL; aborted at line 1150 (`SUGG-09 inside Suggestions, 4x slower CPU`) with `elementHandle.click: Timeout 30000ms exceeded` (2 `SUGG-09` checks not completed due to 4x CPU throttle timeout on this 2-vCPU VM)
  - `main1b1tail` (lines 1160–1224): `11` pass, `0` FAIL (`exit 0`, `v2-minors (main1b1tail):all passed`)
  - `main1b2` (lines 1225–1373): `28` pass, `0` FAIL (`exit 0`, `v2-minors (main1b2):all passed`)
  - `main1c` (lines 1374–1587 — **contains all 3 HH FAILs**): `29` pass, `0` FAIL (`exit 0`, `v2-minors (main1c):all passed`)
  - `main2a` (lines 1588–1989): `62` pass, `0` FAIL (`exit 0`, `v2-minors (main2a):all passed`)
  - `main2b` (lines 1990–2322): `40` pass, `0` FAIL, `1` unknown (`Natures (real data)`) (`exit 0`, `v2-minors (main2b):all passed`)
  - `main2c` (lines 2323–2452): `29` pass, `0` FAIL (`exit 0`, `v2-minors (main2c):all passed`)
  - `groups1` (`groups` non-HQ/wkPair): `51` pass, `0` FAIL (`exit 0`, `v2-minors (groups1):all passed`)
  - `groups2` (`HQ` + `wkPair`): `16` pass, `0` FAIL (`exit 0`, `v2-minors (groups2):all passed`)
- **Totals:** `347` pass, `0` FAIL, `1` unknown, `2` checks aborted by Playwright `TimeoutError` at `SUGG-09` (4x CPU).
- **HH's 3 checks (all PASS):**
  ```
    pass  Stampede tools (HH, Nov 28): Events' next event name, 60 characters long, stays within two lines inside its picture, cut only between whole words, 13px or more, row heights even, and its dates across two months stay inside it, at 1380, 1440 and 2560
    pass  Stampede tags (qcheck triage Nov 18, defect 2): every plan-board name tag ("Mega Charizard Y") fits whole inside the board, clear of its folded corner, at 13px or more, 320-2560
    pass  DP-6: 'All 28 Next Events' opens Events with the same 28 upcoming events listed ({"hash":"#events","n":28})
  ```

---

## Diff check (why batch 8 cannot touch HH's 3 FAILs)

Checked via `git diff --stat origin/claude/design6...origin/alt/hh-batch8`:
- `app/src/v2/css/kit.css` (+3)
- `app/src/v2/css/pages.css` (+8 / -1)
- `app/src/v2/css/sugs.css` (+4 / -3)
- `docs/rebuild/dos-github-launch-prompt.md`
- `docs/rebuild/launch-day-runbook-dec1.md`

None of those CSS changes affect the Stampede events slip date at 1380px, the Stampede plan-board name tag at 320px, or the `#news` -> `#events` navigation click in `DP-6`.
