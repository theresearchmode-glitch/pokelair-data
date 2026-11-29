# M91 — Batch 9 (`origin/alt/hh-homescreen`) test report

- **Date:** 2026-11-29 12:13 PM EST (from `TZ=America/New_York date`)
- **Tested branch:** `origin/alt/hh-homescreen` (`308274281`, tip after `651fd24f8`)
- **Data (`out/`):** `origin/main` (`12280722d`)
- **Comparison baseline:** `origin/claude/design6` (`20094f760`) built identically with `origin/main` `out/` (`12280722d`)
- **Builds (matching `.github/workflows/test.yml`):**
  - Preview-data build (for `v2-minors.mjs` and `qcheck-all.mjs`): `node app/build.mjs --v2 --preview-data` -> `built dist/v2.html (4584 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)` (v2 guard clean)
  - Behaviour build (matching `.github/workflows/test.yml` line 44): `node app/build.mjs --v2 --art=../src/v2/art/` -> `built dist/v2.html (3113 KB; 29 CSS layers, 8 data files, 59 scripts, 62 shared logic files)` (v2 guard clean)
- **Report branch:** `alt/maggi-m91` (report only; no code changed)

---

## Headline findings

1. **`PS-1` (reg words in Home h1 with `V2.keepNames`): PASS** (checked via `PART=main2` of `v2-minors.mjs`):
   ```
     pass  PS-1 (Job FF): Home's "Reg M-D." stays on one line at every phone width 300-430 (all one line)
   ```
2. **Behaviour suites (`A-team`, `B-build`, `C-battle`, `D-meta-shell`): 4 / 4 PASS, 417 pass, 0 FAIL** (checked on `origin/alt/hh-homescreen` `308274281`).
3. **`v2-minors.mjs` (all 3 parts: `main1`, `main2`, `groups`): 342 pass, 7 FAIL** (checked on `origin/alt/hh-homescreen` `308274281` with `origin/main` `out/` `12280722d`):
   - **1 FAIL caused by batch 9 (`hh-homescreen`):**
     - **`HQ Tools` (phone Home at 390px height):** **FAIL** on `hh-homescreen` (`8.14 screens`, over the `8.05` cap) vs **PASS** on `origin/claude/design6` (`7.88 screens`, same `origin/main` `out/` `12280722d`). Batch 9 adds `+0.26 screens` (~`+219 px`) to phone Home at 390px.
   - **6 FAILs pre-existing on `origin/claude/design6` (`20094f760`) with today's `origin/main` `out/` (`12280722d`):**
     - `Player review 3e`, `Sim, Nov 18 (C)`, `MT390-1`, `Sim, Nov 18 (C and Q2 option 1)` (three Suggestions links), `AS-10`, and `W1b` all fail identically on `design6` with the same `origin/main` `out/` build. *(Note: batch 9 also adds `+30 px` to My Team at 390px: `3692px` / `4.37 screens` on `design6` vs `3722px` / `4.41 screens` on `hh-homescreen`.)*
4. **Full quality check (`app/test/qcheck-all.mjs`): DID NOT FINISH** — stopped at HH's 15-minute command cap (`not checked` to completion).

---

## 1. `app/test/v2-minors.mjs` (all 3 parts)

Built with `git checkout origin/main -- out/` (`12280722d`) and `node app/build.mjs --v2 --preview-data`.

| Part | Command | Result | Pass | FAIL |
|---|---|---|---:|---:|
| `main1` | `PART=main1 PAGE=app/dist/v2-preview.html node app/test/v2-minors.mjs` | `v2-minors (main1):1 failed` (exit 1) | 149 | 1 |
| `main2` | `PART=main2 PAGE=app/dist/v2-preview.html node app/test/v2-minors.mjs` | `v2-minors (main2):3 failed` (exit 1) | 129 | 3 |
| `groups` | `PART=groups PAGE=app/dist/v2-preview.html node app/test/v2-minors.mjs` | `v2-minors (groups):3 failed` (exit 1) | 64 | 3 |
| **Total** | | | **342** | **7** |

### Every `v2-minors` FAIL + baseline comparison against `origin/claude/design6` (`20094f760`, same `origin/main` `out/` `12280722d`)

| # | Part | FAIL on `origin/alt/hh-homescreen` (`308274281`) | Result on `origin/claude/design6` (`20094f760`, same `out/`) | Caused by batch 9? |
|---|---|---|---|---|
| 1 | `groups` | `FAIL  HQ Tools (Sim, Nov 28: option D; one rack everywhere since Nov 26): ... phone Home at 390 is 8.14 screens (8.05 at most since Nov 29, HH under design authority: ...)` | **PASS** (`phone Home at 390 is 7.88 screens`; `ONLY=HQ` exit 0) | **YES — caused by batch 9** (`7.88 -> 8.14 screens`, `+0.26 screens`) |
| 2 | `main1` | `FAIL  Player review 3e (Nov 17): a threat that is also on your team says "Mirror" ("Mirror match" in the list, Q20), no other row does (; 0 wrong of 8)` | **FAIL** (`; 0 wrong of 8`) | No (same on `design6` with live `out/`) |
| 3 | `main2` | `FAIL  Sim, Nov 18 (C): My Team at 390 is at most 4.35 screens long (4.41 screens, 3722px)` | **FAIL** (`4.37 screens, 3692px`) | No (fails on `design6` too; batch 9 adds `+30px`) |
| 4 | `main2` | `FAIL  MT390-1: My Team at 390 with no optional swap ("Nothing to fix", Suggest from My Box) is at most 4.35 screens (4.41, 3722px); its 3 links (Battle › \| Popular Sets › \| Never Suggest ›) on 1 row(s)` | **FAIL** (`4.374, 3692px`; `ONLY=MT390` exit 1) | No (fails on `design6` too; batch 9 adds `+30px`) |
| 5 | `main2` | `FAIL  Sim, Nov 18 (C and Q2 option 1): the three Suggestions links sit in one even row at 360-699 and 1100-1280, their words spaced (360:1892, 390:1867, 600:1588, 1100:1775, 1180:1741, 1280:1528)` | **FAIL** (`360:1862, 390:1837, 600:1588, 1100:1775, 1180:1741, 1280:1528`) | No (same on `design6` with live `out/`) |
| 6 | `groups` | `FAIL  AS-10 (audit Nov 19 #2): My Team says "Nothing to fix" (true) and the sheet, listing 0 card(s) under "0 suggestions", says it too (false)` | **FAIL** (`listing 0 card(s) under "0 suggestions"`; `ONLY=AS` exit 1) | No (same on `design6` with live `out/`) |
| 7 | `groups` | `FAIL  W1b (Sim, Nov 19): beside "Nothing to fix" the sheet's count reads "0 optional swaps" (it reads "0 suggestions")` | **FAIL** (`it reads "0 suggestions"`; `ONLY=AS` exit 1) | No (same on `design6` with live `out/`) |

### Full verbatim FAIL lines on `origin/alt/hh-homescreen` (`308274281`)
```
  FAIL  Player review 3e (Nov 17): a threat that is also on your team says "Mirror" ("Mirror match" in the list, Q20), no other row does (; 0 wrong of 8)
  FAIL  Sim, Nov 18 (C): My Team at 390 is at most 4.35 screens long (4.41 screens, 3722px)
  FAIL  MT390-1: My Team at 390 with no optional swap ("Nothing to fix", Suggest from My Box) is at most 4.35 screens (4.41, 3722px); its 3 links (Battle › | Popular Sets › | Never Suggest ›) on 1 row(s)
  FAIL  Sim, Nov 18 (C and Q2 option 1): the three Suggestions links sit in one even row at 360-699 and 1100-1280, their words spaced (360:1892, 390:1867, 600:1588, 1100:1775, 1180:1741, 1280:1528)
  FAIL  AS-10 (audit Nov 19 #2): My Team says "Nothing to fix" (true) and the sheet, listing 0 card(s) under "0 suggestions", says it too (false)
  FAIL  W1b (Sim, Nov 19): beside "Nothing to fix" the sheet's count reads "0 optional swaps" (it reads "0 suggestions")
  FAIL  HQ Tools (Sim, Nov 28: option D; one rack everywhere since Nov 26): at every width 320-1440 the tools are two families of six slips, Play (Damage Calculator, Battle, Team Preview Practice, Speed Tiers, Type Chart, Winning Teams) and Read (Ratings, Archetypes, Winning Cores, Popular Sets, Events, How We Calculate), each 44px+ with its name inside, every tool on screen; phone Home at 390 is 8.14 screens (8.05 at most since Nov 29, HH under design authority: real news headlines vary by about 0.1 screen; before that 7.95: Sim OK Nov 22, 2:50 PM, Top 10 strip +422 px; Nov 26, Sim: +0.05 for the footer's copyright line; Nov 26, Sim: 7.95, the Preview-only data note over Final 3's hero)
```

---

## 2. Behaviour suites (`A-team`, `B-build`, `C-battle`, `D-meta-shell`)

Built with `node app/build.mjs --v2 --art=../src/v2/art/` (matching `.github/workflows/test.yml` line 44; note that running `behaviour/run.mjs` against a `--preview-data` build injects live sample data that contradicts `behaviour`'s expected mock sample team).

| Suite | Command | Exit | Summary line |
|---|---|---:|---|
| `A-team` | `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs A-team` | `0` | `behaviour: 139 pass, 0 FAIL, 4 known bugs, 0 fixed?, 2 skipped; 1258s  (adapter v2)` |
| `B-build` | `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs B-build` | `0` | `behaviour: 77 pass, 0 FAIL, 14 known bugs, 0 fixed?, 0 skipped; 753s  (adapter v2)` |
| `C-battle` | `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs C-battle` | `0` | `behaviour: 83 pass, 0 FAIL, 0 known bugs, 0 fixed?, 4 skipped; 479s  (adapter v2)` |
| `D-meta-shell` | `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs D-meta-shell` | `0` | `behaviour: 118 pass, 0 FAIL, 41 known bugs, 0 fixed?, 7 skipped; 568s  (adapter v2)` |
| **Total** | | | **417 pass, 0 FAIL** |

---

## 3. Full quality check (`app/test/qcheck-all.mjs`)

- **Command:** `PAGE=app/dist/v2-preview.html node app/test/qcheck-all.mjs`
- **Result:** **DID NOT FINISH** — still running after 15 minutes (`STILL_RUNNING_AT_15M`), stopped per HH's 15-minute command cap (`qcheck-all.mjs` buffers stdout until completion, so 0 lines had been written). **Not checked to completion.**
