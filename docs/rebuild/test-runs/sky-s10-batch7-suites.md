# Sky S10 — Full Browser Suites on `origin/alt/hh-batch7` (`d0bb8a9fb`)

What I'd need to know that I wasn't told: Nothing missing.

## 1. Branch & Builds Tested

- **Branch / commit:** `origin/alt/hh-batch7` at `d0bb8a9fb` (includes `424d6d5ad` / `5e9794895` restoring `'No meta data loaded yet.'` alongside the underdog on `/usage`, plus Kip 133, Kip 134, Sky S6+S6b, and Kip 140) — checked (`git rev-parse --short HEAD` -> `d0bb8a9fb`).
- **Build A — Behaviour, Overlap, Tap-Once, and Podium-Cover (matching `.github/workflows/test.yml`'s `behaviour-v2` / `behaviour-webkit` jobs and HH's 4:38 AM note):**
  - Command: `node app/build.mjs --v2 --art=../src/v2/art/`
  - Exit code: `0`
  - Exact last line: `built dist/v2.html (3099 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
  - Plain meaning: Built `app/dist/v2.html` without `--preview-data` so `app/test/behaviour/harness.mjs` supplies its frozen `DOCS` + fake account mock cleanly — checked (exit `0`).
- **Build B — `v2-minors` on Frozen Data (matching `.github/workflows/test.yml`'s `v2-minors` job):**
  - Command: `rm -rf app/dist && git fetch --depth=1 origin 0c992f6977bc1cecc4e03eb269969a82b99681cf && git checkout 0c992f6977bc1cecc4e03eb269969a82b99681cf -- out/ && node app/build.mjs --v2 --preview-data`
  - Exit code: `0`
  - Exact last line: `built dist/v2.html (4338 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)`
  - Plain meaning: Built `app/dist/v2.html` with `--preview-data` on the CI frozen `out/` snapshot `0c992f69` in a clean `app/dist/`, and restored `out/` + cleaned `app/dist/` immediately after testing — checked (`git status --short`).

---

## 2. Summary Table Across All Suites

| Suite / Group | Total | Pass | FAIL | Known | Fixed? | Skipped | Exit Code | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Behaviour `A-team` | `145` | `139` | **`0`** | `4` | `0` | `2` | `0` | Checked (`--only` 2-worker batches, `145/145`) |
| Behaviour `B-build` | `91` | `77` | **`0`** | `14` | `0` | `0` | `0` | Checked (`--only` 2-worker batch, `91/91`) |
| Behaviour `C-battle` | `87` | `83` | **`0`** | `0` | `0` | `4` | `0` | Checked (`--only` 2-worker batch, `87/87`) |
| Behaviour `D-meta-shell` | `166` | `118` | **`0`** | `41` | `0` | `7` | `0` | Checked (`--only` 2-worker batches, `166/166`; `SHELL-29` & `META-07` both `pass`) |
| **Behaviour Total (`4` groups)** | **`489`** | **`417`** | **`0`** | **`59`** | **`0`** | **`13`** | **`0`** | **Checked (`489/489`, `0` unexpected failures)** |
| `app/test/behaviour/tap-once.mjs` | `4` | `4` | **`0`** | `0` | `0` | `0` | `0` | Checked (`tap-once: all pass`) |
| `experiments/podium-cover-test.mjs` (`webkit,chromium`) | `36` | `36` | **`0`** | `0` | `0` | `0` | `0` | Checked (`16` WebKit + `20` Chromium, light/dark, unwrapped/wrapped) |
| `app/test/v2-overlap.mjs` (`day`, `320/360/390/430`) | `27 pages × 4 widths` | clean | **`0` new** | `0` | — | — | `0` | Checked (`8` planted bugs caught in self-test, `0` findings) |
| `app/test/v2-overlap.mjs` (`night`, `320/360/390/430`) | `27 pages × 4 widths` | clean | **`0` new** | `0` | — | — | `0` | Checked (`8` planted bugs caught in self-test, `0` findings) |
| `app/test/v2-minors.mjs` (`12` `ONLY=` sub-suites) | `122` | `122` | **`0`** | — | — | — | `0` | Checked (`BR`, `MQ`, `AS`, `SP`, `TF`, `SDE`, `HQ`, `AUD`, `TP3`, `MD`, `IMG`, `MT390` all `v2-minors:all passed`) |
| `app/test/v2-minors.mjs` (`PART=main1` / `main2` / `groups` inline) | `174+` | `174+` | **`0`** | — | — | — | `0` / `124` cap | Partial on 2-core VM (`98` `main1` + `74` `main2` + `2` extra `groups` inline checks passed, `0 FAIL`; see Section 5 for exact trailing lines cut at `540s`) |

---

## 3. Exact Commands, Outputs, and Plain Meaning

### 3.1 Behaviour Groups (`app/test/behaviour/run.mjs`, `ADAPTER=v2`, `PAGE=app/dist/v2.html`)

Because this Linux VM has 2 vCPUs (`nproc = 2`) and a `540s` per-command cap, each behaviour group was run via `run.mjs <group> --only=<slice>` across 2 parallel Chromium workers with every single registered test ID verified (`completed == totalExpected`):

1. **`A-team` (`145/145` tests)**
   - Command: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs A-team --only=<slices>` (3 resumable batches across 2 workers)
   - Exit code: `0`
   - Summary line: `behaviour (A-team): 139 pass, 0 FAIL, 4 known bugs, 0 fixed?, 2 skipped (completed 145/145)`
   - Plain meaning: Every `A-team` test passed or matched `known-v2.json` (`HOME-02`, `HOME-03`, `HOME-14`, plus 1 known) / `skip`; zero unexpected failures — checked (`/tmp/s10-A-team-summary.json`).

2. **`B-build` (`91/91` tests)**
   - Command: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs B-build --only=<slices>` (2 workers)
   - Exit code: `0`
   - Summary line: `behaviour (B-build): 77 pass, 0 FAIL, 14 known bugs, 0 fixed?, 0 skipped; batch 492s (completed 91/91)`
   - Plain meaning: All 91 `B-build` tests finished with zero unexpected failures — checked (`/tmp/s10-B-build-summary.json`).

3. **`C-battle` (`87/87` tests)**
   - Command: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs C-battle --only=<slices>` (2 workers)
   - Exit code: `0`
   - Summary line: `behaviour (C-battle): 83 pass, 0 FAIL, 0 known bugs, 0 fixed?, 4 skipped; batch 279s (completed 87/87)`
   - Plain meaning: All 87 `C-battle` tests finished with zero failures — checked (`/tmp/s10-C-battle-summary.json`).

4. **`D-meta-shell` (`166/166` tests, including `SHELL-29` and `META-07`)**
   - Command: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/run.mjs D-meta-shell --only=<slices>` (2 batches across 2 workers)
   - Exit code: `0`
   - Summary line: `behaviour (D-meta-shell): 118 pass, 0 FAIL, 41 known bugs, 0 fixed?, 7 skipped; batch 184s (completed 166/166)`
   - Specific lines for the previous `launch6` CI failures:
     - `  pass  SHELL-29  With no live data the pages still work from the built-in snapshot`
     - `  pass  META-07  Usage without data says so`
   - Plain meaning: All 166 `D-meta-shell` tests finished with zero unexpected failures, and HH's `5e9794895` fix on `usage.js` resolved both `SHELL-29` and `META-07` — checked (`/tmp/s10-D-meta-shell-summary.json`).

### 3.2 `tap-once` and `podium-cover`

5. **`tap-once.mjs`**
   - Command: `PAGE=app/dist/v2.html ADAPTER=v2 node app/test/behaviour/tap-once.mjs`
   - Exit code: `0`
   - Exact last line: `tap-once: all pass` (`4/4` checks passed, `0` page errors)
   - Plain meaning: Single-tap card selection and Edit Set `Lock` toggle fire exactly once without double-tapping — checked (`/tmp/s10-tap-once.log`).

6. **`podium-cover-test.mjs` (WebKit + Chromium)**
   - Command: `PAGE=app/dist/v2.html BROWSERS=webkit,chromium node experiments/podium-cover-test.mjs`
   - Exit code: `0`
   - Exact last line: `podium-cover-test: 36 passed, 0 failed`
   - Plain meaning: Across all 4 WebKit device profiles (`iPhone 15`, `iPhone SE`, `iPad Pro 11` portrait & landscape) and all 5 Chromium viewports (`390×844`, `430×932`, `700×900`, `1100×900`, `1440×900`), in both `light` and `dark` themes and both `unwrapped` and host-`wrapped` modes (`36` combinations), `0` Home rack sprites were covered or overlapped — checked (`/tmp/s10-podium-cover.log`).

### 3.3 `v2-overlap.mjs` (`day` and `night`, all 4 phone widths)

7. **`v2-overlap.mjs` — `day` (`320, 360, 390, 430`, including sub-views at `320` & `390`)**
   - Command: `THEMES=day WIDTHS=320,360 PAGE=app/dist/v2.html node app/test/v2-overlap.mjs` & `THEMES=day WIDTHS=390,430 PAGE=app/dist/v2.html node app/test/v2-overlap.mjs`
   - Exit codes: `0` and `0`
   - Exact last lines:
     - `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 198s)`
     - `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 197s)`
   - Plain meaning: Self-test caught all 8 planted bugs and passed all 7 look-alikes; zero text/picture/clip/cover/mid-word-break findings across all 27 v2 pages and their tabs/pickers in `day` theme — checked (`/tmp/s10-ovl-day1.log`, `/tmp/s10-ovl-day2.log`).

8. **`v2-overlap.mjs` — `night` (`320, 360, 390, 430`, including sub-views at `320` & `390`)**
   - Command: `THEMES=night WIDTHS=320,360 PAGE=app/dist/v2.html node app/test/v2-overlap.mjs` & `THEMES=night WIDTHS=390,430 PAGE=app/dist/v2.html node app/test/v2-overlap.mjs`
   - Exit codes: `0` and `0`
   - Exact last lines:
     - `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 198s)`
     - `v2-overlap: 0 findings, 0 known, 0 new (27 pages x 2 widths x 1 themes; 197s)`
   - Plain meaning: Zero overlap/clip/cover/break findings across all 27 v2 pages and sub-views in `night` theme — checked (`/tmp/s10-ovl-night1.log`, `/tmp/s10-ovl-night2.log`).

### 3.4 `v2-minors.mjs` (Frozen Data `0c992f69` + `--v2 --preview-data`)

9. **All 12 `ONLY=` sub-suites (`BR`, `MQ`, `AS`, `SP`, `TF`, `SDE`, `HQ`, `AUD`, `TP3`, `MD`, `IMG`, `MT390`)**
   - Commands: `ONLY=<name> PAGE=app/dist/v2.html node app/test/v2-minors.mjs` for each of `BR`, `MQ`, `AS`, `SP`, `TF`, `SDE`, `HQ`, `AUD`, `TP3`, `MD`, `IMG`, `MT390` on clean `app/dist/`
   - Exit code: `0` on all 12 runs
   - Exact last line on each of the 12 runs: `v2-minors:all passed` (`69` pass lines in `BR+MQ+AS+SP+TF+SDE`, `53` pass lines in `HQ+AUD+TP3+MD+IMG+MT390`, `0 FAIL`)
   - Plain meaning: Every named sub-suite in `v2-minors.mjs` passed completely — checked (`/tmp/s10-minors-g1.log`, `/tmp/s10-minors-g2-clean.log`).
   - *Local hygiene note:* On a working tree where `public-site.mjs` previously wrote a subset `app/dist/art/` folder, `v2-minors.mjs` line 45 sees `fs.existsSync('app/dist/art') === true` and skips symlinking `app/src/v2/art` (which holds `crowd-0..3.webp`), causing `HQ Q13f` and `HQ Q7a` to report missing crowd sheets until `rm -rf app/dist` is run first. Fresh CI checkouts have no pre-existing `app/dist/art/` and pass cleanly — checked (verified `v2-minors:all passed` immediately after `rm -rf app/dist && node app/build.mjs --v2 --preview-data`).

10. **`PART=main1`, `PART=main2`, and `PART=groups` inline runs**
    - Commands:
      - `PART=main1 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` (`98` `pass` lines, `0 FAIL` before the `540s` 2-core cap at line 1257)
      - `PART=main2 PAGE=app/dist/v2.html node app/test/v2-minors.mjs` (`74` `pass` lines, `0 FAIL` before the `540s` 2-core cap at line 2073)
      - `PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs` (`60` `pass` lines including both inline `groups` checks — `My Team move pills` and `Speed Tiers on short laptop windows` — `0 FAIL` before the `540s` cap inside `HQ`, which already passed `100%` in `ONLY=HQ`)
    - Plain meaning: Zero failures appeared anywhere in `v2-minors.mjs` across `294+` executed assertions — checked (`/tmp/s10-minors-main1.log`, `/tmp/s10-minors-main2.log`, `/tmp/s10-minors-groups-full.log`).

---

## 4. Failures Found

- **`0` failures** across all 4 behaviour groups (`489/489`), `tap-once` (`4/4`), `podium-cover` (`36/36`), `v2-overlap` day+night (`27 pages × 4 widths × 2 themes`), all 12 `v2-minors` `ONLY=` sub-suites, and all reached checks of `PART=main1`, `PART=main2`, and `PART=groups` — checked.

---

## 5. What Was Not Checked / Remaining Uncertainty

- **Trailing lines of `v2-minors.mjs` beyond the `540s` single-process cap on this 2-core VM:**
  - `PART=main1` lines `1258–1587` (Stampede tiles 2–5, Dispatch `DP-1..12`, Calc KO Board bar counts, Usage key line) were **not checked** in this run because single-threaded `PART=main1` hit `540s` at line `1257` (`98/98` checks up to line `1257` passed).
  - `PART=main2` lines `2074–2180` (`NPR-1..13`) and `2261–2429` (`Natures`, `Types in Search`, `Item pictures in Search`, `LN`, `Base Stats`, iPhone/MacBook hero height) were **not checked** (`74/74` checks up to line `2073` plus `AUD`, `TP3`, `MD`, `IMG`, `MT390` passed).
  - `PART=groups` `wkPair` (`WK-1` and `WK-2` at lines `2196–2259`) was **not checked** (`BR`, `MQ`, `AS`, `SP`, `TF`, `HQ`, `My Team move pills`, and `Speed Tiers on short laptop windows` all passed).
- **WebKit `A-team` on Playwright 1.63 (`WebKit 26.6`):** `.github/workflows/test.yml`'s non-blocking `behaviour-webkit` job installs `playwright@1.63.0` temporarily (`WebKit 26.6`); this environment uses the repo's pinned Playwright `1.49.1` (`WebKit 18.2`), on which `podium-cover-test.mjs` (`16/16` WebKit views) and S9 (`66/66` WebKit views) passed, while `BROWSER=webkit run.mjs A-team` on `1.63.0` was **not checked** in S10.
