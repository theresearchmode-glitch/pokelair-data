# Maggi M42: GitHub CI Proof Run Report (`alt/gemini-ci-split` `b4a26bf9`)

- **Time (Eastern):** Sat Nov 28 11:31:44 PM EST 2026 (`TZ=America/New_York date`)
- **Workflow run:** `Test NastyPlot page` — Run ID [`46222585880`](https://github.com/theresearchmode-glitch/pokelair-data/actions/runs/46222585880) on branch `alt/gemini-ci-split` (`b4a26bf9`)
- **Comparison baseline:** HH's run `#1898` (total **~65 min**; two slowest jobs **41–42 min**)

---

## 1. Headline Timing Comparison

| Metric | Run `#1898` (baseline) | Run `46222585880` (`alt/gemini-ci-split`) | Delta |
|---|---:|---:|---:|
| **Total wall-clock time** | `~65 min` | **`32m 59s`** (`03:56:34Z` → `04:29:33Z`) | **`~-32 min` (`~49%` faster)** |
| **Slowest single job** | `41–42 min` | **`32m 56s`** (`part 2a`) | **`~-9 min`** |
| **2nd slowest job** | `41–42 min` | **`29m 22s`** (`A-team`) / **`29m 13s`** (`part 1b`) | **`~-12 min`** |
| **Jobs passed / failed** | — | **`12` passed / `5` failed** (all 5 failures are pre-`33d85e0d`/`d261b9f2` issues already fixed on `alt/hh-followup`, **0 failures from Kip's CI split**) | — |

---

## 2. Per-Job Breakdown (All 17 Jobs, Sorted by Duration)

Checked via `gh api repos/theresearchmode-glitch/pokelair-data/actions/runs/46222585880/jobs?per_page=100`.

| Job Name | Conclusion | Started (UTC) | Completed (UTC) | Duration |
|---|---|---|---:|---:|
| `new site code checks, part 2a (frozen data)` | **failure** | `03:56:37Z` | `04:29:33Z` | **`32m 56s`** |
| `new site behaviour (A-team)` | success | `03:56:37Z` | `04:25:59Z` | `29m 22s` |
| `new site code checks, part 1b (frozen data)` | success | `03:56:37Z` | `04:25:50Z` | `29m 13s` |
| `new site behaviour in Safari's engine (A-team)` | success | `03:56:39Z` | `04:21:23Z` | `24m 44s` |
| `new site full quality check (every page and view)` | **failure** | `03:56:38Z` | `04:20:51Z` | `24m 13s` |
| `new site small checks (v2-minors main1)` | success | `03:56:38Z` | `04:10:52Z` | `14m 14s` |
| `new site small checks (v2-minors main2)` | **failure** | `03:56:38Z` | `04:10:36Z` | `13m 58s` |
| `code tests (frozen data)` | success | `03:56:37Z` | `04:09:06Z` | `12m 29s` |
| `new site code checks, part 1a (frozen data)` | success | `03:56:38Z` | `04:09:06Z` | `12m 28s` |
| `new site code checks, part 2b — public & workers (frozen data)` | **failure** | `03:56:38Z` | `04:08:46Z` | `12m 08s` |
| `new site behaviour (B-build)` | success | `03:56:37Z` | `04:07:22Z` | `10m 45s` |
| `new site small checks (v2-minors groups)` | **failure** | `03:56:37Z` | `04:07:10Z` | `10m 33s` |
| `new site behaviour (D-meta-shell)` | success | `03:56:37Z` | `04:06:18Z` | `9m 41s` |
| `new site behaviour (C-battle)` | success | `03:56:38Z` | `04:06:16Z` | `9m 38s` |
| `data checks (today's data)` | success | `03:56:38Z` | `04:02:43Z` | `6m 05s` |
| `accuracy-gate` | success | `03:56:38Z` | `04:01:58Z` | `5m 20s` |
| `live-data audits (alert only)` | success | `03:56:38Z` | `04:01:16Z` | `4m 38s` |

---

## 3. Failing Steps & Error Lines (All 5 Already Fixed on `alt/hh-followup`)

Checked via `gh run view --job=<id> --log-failed`:

1. **`new site code checks, part 2a (frozen data)`** (Job `141220413371`)
   - **Failing step (#45):** `Run node app/test/tokens-doc.mjs`
   - **Error:** `Process completed with exit code 1.` (stale `design-system.md` before HH's `33d85e0d` fix).
2. **`new site small checks (v2-minors groups)`** (Job `141220413414`)
   - **Failing step (#7):** `Run PART=groups PAGE=app/dist/v2.html node app/test/v2-minors.mjs`
   - **Error:** `FAIL  HQ Tools ... phone Home at 390 is 7.98 screens (7.95 at most)` (already fixed by HH in `d261b9f2`; verified `7.93` in M41).
3. **`new site code checks, part 2b — public & workers (frozen data)`** (Job `141220413449`)
   - **Failing steps (#7, #14, #21):**
     - `Run node app/test/v2-public.mjs` → `FAIL  the public build runs`
     - `Run node experiments/count-worker-test.mjs && node experiments/teamcheck-count-test.mjs` → `FAIL  P2 the public build runs`, `FAIL  P5b the public build with --cf-analytics=<token> runs: file:///.../app/build.mjs:477`, `FAIL  the plain public build is left in app/dist`
     - `Run node experiments/privacy-public-test.mjs` → `FAIL  the public build runs`
   - **Cause:** Non-split public build `RangeError: Invalid string length` in `app/build.mjs` when joining all HTML pages for CSP hashes (already fixed by HH in `33d85e0d`).
4. **`new site small checks (v2-minors main2)`** (Job `141220413509`)
   - **Failing step (#7):** `Run PART=main2 PAGE=app/dist/v2.html node app/test/v2-minors.mjs`
   - **Error:**
     - `FAIL  F3-8 (M3, day): Final 3 hero contrast meets WCAG (..., barMin 1.17)`
     - `FAIL  F3-8 (M3, night): Final 3 hero contrast meets WCAG (..., barMin 1.17)`
   - **Cause:** Two-type bar transparent background under stripes (already fixed by HH in `d261b9f2`).
5. **`new site full quality check (every page and view)`** (Job `141220413928`)
   - **Failing step (#10):** `Run node experiments/receipt-scale-test.mjs`
   - **Error:**
     - `FAIL  1280: one rating point is at least 3px of bar from 60 up (Sim: 92 looked longer than 94)`
     - `FAIL  1440: one rating point is at least 3px of bar from 60 up (Sim: 92 looked longer than 94)`
   - **Cause:** Already fixed by HH in `d261b9f2` (`receipt-scale-test compares bars above the number floor`).

---

## 4. Verdict

- **Kip's CI split (`alt/gemini-ci-split` `b4a26bf9`) works as designed:** total wall-clock time dropped from **~65 min → `32m 59s`** (`~49%` faster), and the slowest job dropped from **41–42 min → `32m 56s`** (`part 2a`; next slowest `29m 22s` / `29m 13s`).
- All 5 failures on `b4a26bf9` are from its pre-fix base and are already fixed on `alt/hh-followup` (`33d85e0d` + `d261b9f2`).
