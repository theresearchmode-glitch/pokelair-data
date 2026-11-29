# Audit Findings Status — Sun Nov 29, 2026 (`alt/gemini-job137`)

- **Date:** Sun Nov 29, 2026, 5:41 AM EST (refreshed for Job 151)
- **Sources checked (`checked`):** `docs/rebuild/decisions.md` on `origin/alt/t3-pending` (through Sun Nov 29 `5:28 AM`), verified against `origin/main` (`e0d3f5a5`), `origin/claude/design6` (`7ab9d844`, includes `launch6`), and `origin/alt/hh-batch7` (`2572db5d`) via `git log`.

## 1. Security, CI / Promote Gate & Ops Audit

| ID | Summary | Status | Proof (commit / file) |
|---|---|---|---|
| **H-1** | Promote gate must not promote untested code on a data-run pass (`tokens-doc` claim was false: exit 0) | **Fixed on `main` (`e0d3f5a5`)** | `7900601e`, `98851179`, `cd58fb6b` (`.github/workflows/promote.yml`) |
| **H-2** | CSP `_headers` missed inline-script hashes for the 7 personal tool pages | **Fixed on `main` (`e0d3f5a5`)** | `7e507ae4`, `33d85e0d`, `e9417e9c` (`app/build.mjs`, `experiments/security-csp-test.mjs`) |
| **H-4** | `replays.mjs` first-page outage overwrote file instead of keeping old file & exiting 1 | **Fixed on `main` (`e0d3f5a5`)** | `142f85d7` (`replays.mjs`, `experiments/replays-outage-test.mjs`) |
| **H-6** | Case-colliding lowercase `calc-320-a/b` screenshots broke Windows/macOS checkouts | **Fixed on `main` (`e0d3f5a5`)** | `8d78e9a1` |
| **M-1** | Feedback page tag normalization & fallback to `'other'` on Worker | **Fixed on `main` (`e0d3f5a5`)** | `e738a369` / `a0830209` (`worker/feedback-lib.mjs`, `app/src/v2/pages/feedback.js`) |
| **M-2** | Health check alarmed on empty official events after day 14 post-switch | **Fixed on `main` (`e0d3f5a5`)** | `f622d200` (`health.mjs`, `experiments/health-official-empty-test.mjs`) |
| **M-4 / M-5** | Weekly/monthly jobs fail cleanly on push failure + abort half rebase; `official.mjs` 60s timeout | **Fixed on `main` (`e0d3f5a5`)** | `4cacee5a` (`.github/workflows/weekly.yml`, `monthly.yml`, `official.mjs`) |
| **M-8** | Watchdog checks `deploy.yml`, requires `success`, keeps amber issues open, fetch timeouts | **Fixed on `main` (`e0d3f5a5`)** | `d3536291` / `32b9adaf` (`watchdog.mjs`, `experiments/watchdog-test.mjs`; wired in `launch6` `e0d40cfe`) |
| **M-11** | `split-docs.mjs` atomic temp swap + binary search keeps yesterday's split on failure | **Fixed on `main` (`e0d3f5a5`)** | `b04c61f1` / `6db6c508` (`split-docs.mjs`) |
| **L-1** | `stop-check.sh` blocked Sim's PC outside HH's cloud session | **Fixed on `main` (`e0d3f5a5`)** | `76a14140` / `0b283883` |
| **L-3 / L-7** | Sleep 120 push-only (later removed); paginate Live-data audit issue | **Fixed on `main` (`e0d3f5a5`)** | `da780069` (`.github/workflows/test.yml`) |
| **Privacy (M19)** | Drop `pk` from `out/official.json`, scrub all 16 `out/` files, run `no-names` before commit | **Fixed on `main` (`e0d3f5a5`)** | `67091535` / `f98f9160` (`official.mjs`, `scrub-names.mjs`, `update.yml`; test wired in `launch6` `e0d40cfe`) |
| **Practice deploy (M21)** | `PRACTICE=1` Worker short-circuit & strip prod D1 from `practice-deploy.yml` | **Fixed on `main` (`e0d3f5a5`)** | `710dddc4` / `c17162e3` (`practice-deploy.yml`, `worker/feedback.mjs`) |
| **Email in git history** | Email address in older git history | **Accepted / closed by Sim (8:11 PM)** | Sim: *"email in git history is fine, move past it."* |

## 2. Model, Score & Game-Mechanics Audit

| ID | Summary | Status | Proof (commit / file) |
|---|---|---|---|
| **H-3** | Model bug fix (Kip 80c go-live split) | **Fixed on `main` (`e0d3f5a5`)** | `ca8c2467` / `009b84e1` (`model.mjs`, `experiments/model-fixes-test.mjs`) |
| **H-5** | Feature selection & centering computed on train split only (leakage) | **Fixed on `main` (`e0d3f5a5`)** | `e0cca3aa` (`model.mjs`, `experiments/model-leak-test.mjs`) |
| **M-6** | Knock Off vs Mega Stone holders (`Floettite`, `Meowsticite` in `fixedItem`) | **Fixed on `main` (`e0d3f5a5`)** | `d7e38d36` / `299894e1` (`app/src/app/39-damage-calc-speed.js`) |
| **M-10** | Model bug fix (Kip 80c go-live split) | **Fixed on `main` (`e0d3f5a5`)** | `ca8c2467` / `009b84e1` (`model.mjs`, `experiments/model-fixes-test.mjs`) |
| **L-5** | Drop `-1` no-result pairings in model fit | **Deferred to after launch by decision** | Rule 21 (9:13 PM, 10:51 PM): exact no-op on 5 walk-forward weeks (Kip 88), held for post-launch check |
| **M20 (replays)** | Replay parsing: self speed drops & Mega Stone holders | **Deferred to after launch by decision** | 8:41 PM: changes 97% of Bo3 games + bring rates; needs rule-21 check after launch |

## 3. Accessibility, Design, Colour & UX Audit

| ID | Summary | Status | Proof (commit / file) |
|---|---|---|---|
| **Decoration behind text** | Home `'New here?'` solid plate, My Team dark stripes, white `(sample)` & Jump-to text | **Fixed on `main` (`e0d3f5a5`)** | `43f6d663` / `825c6830` (`experiments/text-on-decor-test.mjs`) |
| **Helper a11y batch** | 7 real a11y fixes (3 audit claims not real: theme label, PopularSets, link targets; Home H1 kept) | **Fixed on `main` (`e0d3f5a5`)** | `5ffd3d03` (`alt/helper-a11y` merged into batch 4 → `main`) |
| **M22 (search)** | Rank search name matches above descriptions & add missing aliases | **Fixed on `main` (`e0d3f5a5`)** | `e6cfdc04` / `991abced` |
| **M30 / M31 / M36 (colour & box `dl`)** | Ratings `#1` badge contrast, My Team night card link, Fighting chip, Reg M-D stamp, My Box band word & `dl` markup | **Fixed on `main` (`e0d3f5a5`)** | `bcd1ad71`, `aacd1af9`, `07ac00ad`, `6d100f78` (`experiments/box-dl-a11y-test.mjs`) |
| **M57 (narrow widths)** | Tablet footer overflow (700–775 px) & narrow-phone receipt (<360 px) | **Merged on `claude/design6` (`7ab9d844`)** | `9e296ba9` (merged 5:28 AM; waiting for `design6` → `main`) |
| **M61 (Pokémon night contrast)** | Pokémon page verdict moves line night contrast 5.3:1+ across all 18 types | **Merged on `claude/design6` (`7ab9d844`)** | `e4d0d5c7` (merged 5:28 AM; waiting for `design6` → `main`) |
| **M77/M78 (WCAG 2.1 A Label in Name)** | Pre-existing `label-content-name-mismatch` on 26/33 routes (`1,730` hits across 37 templates) | **Deferred to after launch by decision (4:57 AM); fixed on branch** | `alt/gemini-job149` (`56a2f980`, 36/37 templates = 98.2%; M80 confirmed top 10 cut hits `1,736 → 592`, `-65.9%`) |
| **My Team header / design-system cleanup** | Structural redesign items from design audit | **Deferred to after launch by decision** | 8:53 PM: Sim approved deferring to Dec after launch |
| **M43 (wrapped tap-box overlap)** | Invisible 44 px tap-box touching on wrapped lines (no text overlap) | **Deferred to after launch by decision** | 11:44 PM / 11:55 PM: left for after launch |
| **Wording (`Nothing to fix` / `Twelve tools`)** | Audit wording suggestion (Sim's own approved words Nov 11/19/20) | **Not changed (waiting on Sim if desired)** | 8:36 PM: kept on HH authority; details only in Sim's chat (`not checked`) |

## 4. Reg M-D Readiness, SEO & Overnight Rehearsal Finds (Added After 8:10 PM)

| Item | Summary | Status | Proof (commit / file) |
|---|---|---|---|
| **Dec 2 balance-patch CI blocker** | `fields-audit` & `fields-audit-dec2-test` would go red once Dec 2 patch lands | **Fixed on `main` (`e0d3f5a5`)** | `2b4eae6f` + `alt/hh-followup` post-patch mode |
| **Reg M-D countdown & open-page flip** | Fixed zone-labelled time + auto-flip at 02:00 UTC | **Fixed on `main` (`e0d3f5a5`)** | `e0d3f5a5` (`experiments/md-countdown-test.mjs`) |
| **Reg M-D day-1 crashes & empty states** | Kip 116–117, Sky S5 / Kip 130 + Usage restore `5e979489`, Sky S7 / Kip 131 (`track.js` `NaN days`) | **Merged on `claude/design6` (`7ab9d844`)** | `e24da78b`, `e820f476`, `0f625bc8`, `5e979489` (merged 5:28 AM) |
| **Google SEO (descriptions + JSON-LD)** | 346 unique data-driven descriptions (0/346 mismatches) + `WebPage`/`Organization` JSON-LD + `126c` build crash fix | **Merged on `claude/design6` (`7ab9d844`)** | `da6cef52`, `fb844d80`, `37263893` (merged 5:28 AM) |
| **Sky S4 team round-trip (7 bugs)** | Paste, `#team=`, accents, forms, Mega abilities, box keys, 40-char names | **Merged on `claude/design6` (`7ab9d844`)** | `ff13f11e` (merged 5:28 AM) |
| **Batch 7 (`Sky S6/S6b`, `Kip 133`, `134`, `140`, `145`, `146`)** | Mega Meowstic cleanup, `/speed` & `/calc` day-1 copy, sitemap `<lastmod>` = JSON-LD, 4 helper tests, one-command night rehearsal, and **real Tuesday-night `apply-dec2-patch.mjs` last-key fix** | **On `alt/hh-batch7` (`2572db5d`)** | GitHub run `46252416432` `in_progress` (5:40 AM); Sky S10 489/489 behaviour 0 FAIL; Kip 147 + Maggi M79 15/16 rehearsal PASS |
| **Post-launch branches (Kip 150 dry run)** | `job144` (words guard in gate), `ci-split`, `job149` (Label in Name), `job136` (phone route split), `job121` (`design6` ← `main` 46 files) | **Deferred to after launch; 0 conflicts, 55/55 PASS** | Dry-ran in 3 GitHub batches (A: `144`+`ci-split`, B: `149`+`136`, C: `121`) |

---

## Anything NOT Done That the Plan Said Was Before Launch

1. **Merge `claude/design6` (`7ab9d844`) + `alt/hh-batch7` (`2572db5d`, once run `46252416432` finishes green) into `main`** before Tue Dec 1 so `launch6` + `batch7` (including the real Tuesday-night `apply-dec2-patch.mjs` fix) ship on launch day.
2. **Republish NastyPlot with Sim in the morning** (held overnight per the never-republish-without-Sim rule).
3. **Finish in-progress overnight verification sweeps:** Maggi M76 (public-site check on `design6` `7ab9d844`) and Sky S10 (`v2-overlap` + `v2-minors` on `batch7`).
4. **Any audit IDs not named in `decisions.md`** (e.g., if `M-3`, `M-7`, `M-9`, `L-2`, `L-4`, `L-6` existed in Sim's chat gameplan): **details only in Sim's chat; not checked**.
