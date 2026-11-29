# Kip Job 99 — Reg M-D Night Dry Run (`alt/gemini-job99`, Dec 2 `02:30Z`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Tested commit:** detached scratch worktree of `origin/alt/hh-followup` (`9ea32c93`) with frozen `out/` from `0c992f6977bc1cecc4e03eb269969a82b99681cf`
- **Simulated clock:** `2026-12-02T02:30:00Z` (Tue Dec 1, 9:30 PM ET — 30 min into Reg M-D)
- **Plan followed:** `docs/rebuild/md-start-night-plan.md` (including Nov 28 UPDATE section)
- **Branch:** `alt/gemini-job99` (report-only; scratch worktree deleted cleanly, repo `out/` untouched)

## Overall Verdict: **PASS (all patch, test, and offline switch steps green on `origin/alt/hh-followup`)**

Every single Dec 2 patch, post-patch test (`apply-dec2-patch-test`, `fields-audit-dec2-test`, `fields-audit`, `rules-fixes-test --src`), build (`--no-static`), and offline switch step (`reg-guard`, `regstate`, `split-docs`, `md-day-one-test`, `reg-guard-test`) passed cleanly.
*(Only caveat: `health.mjs --now=2026-12-02` still has the 3 switch-night false alarms fixed on `alt/gemini-health-md` `f03ba496` — Job 93 — which is not yet merged into `hh-followup`.)*

## Step-by-Step Results

| Plan Step | Command | Exit | Exact Result Line | Verdict |
|---|---|---:|---|:---:|
| Step 2 (02:30Z banner) | Pure-Node eval of `V2.mdCountdown(Date.parse('2026-12-02T02:30:00Z'))` (`app/src/v2/shell.js`) | `0` | Long: `Reg M-D has started: our numbers switch to it at the next data update.` / Short: `Reg M-D has started.` | **PASS** |
| Step 4a (apply patch) | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | `0` | `apply-dec2-patch: note: generated files were patched on top; fields-audit.mjs disagrees until the Showdown pin has the patch (GG-2).` | **PASS** |
| Step 4b (idempotency) | `node experiments/apply-dec2-patch.mjs --write --now 2026-12-02T02:30:00Z` | `0` | `apply-dec2-patch: nothing to change (the patch is already in)` | **PASS** |
| Step 4c (patch test) | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` | **PASS** |
| Step 4d (fields-audit Dec 2 test) | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 7 PASSED` | **PASS** |
| Step 4e (rules-fixes real clock) | `node experiments/rules-fixes-test.mjs --src` | `0` | `14/14 passed (source vm)` | **PASS** |
| Step 4f (rules-fixes `02:30Z`) | `node --input-type=module -e 'Date.now=()=>Date.parse("2026-12-02T02:30:00Z"); await import("./experiments/rules-fixes-test.mjs")' -- --src` | `0` | `14/14 passed (source vm)` | **PASS** |
| Step 4g (fields-audit `02:30Z`) | `node --input-type=module -e 'Date.now=()=>Date.parse("2026-12-02T02:30:00Z"); await import("./experiments/fields-audit.mjs")'` | `0` | `PASS: every VGC-relevant field is in the data and used by the engine` | **PASS** |
| Step 4h (syntax check) | `node experiments/syntax-check.mjs` | `0` | `syntax-check: all 460 scripts parse` | **PASS** |
| Step 4i (v2 guard) | `node app/test/v2-guard.mjs` | `0` | `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)` | **PASS** |
| Step 4j (node-only build) | `node app/build.mjs --v2 --preview-data --no-static` | `0` | `built dist/v2.html (4333 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` | **PASS** |
| Step 5a (reg-guard after `reg.json -> M-D`) | `node reg-guard.mjs` | `0` | `emptied weekly.json (was unstamped)` | **PASS** |
| Step 5b (regstate) | `node regstate.mjs` | `0` | `regstate: M-D day 1 (since 2026-12-02), 0 events, 0 players, 0 games` | **PASS** |
| Step 5c (split-docs) | `node split-docs.mjs /tmp/j99-docs` | `0` | `split-docs: every document fits in one part` | **PASS** |
| Step 5d (day-one test) | `node experiments/md-day-one-test.mjs` | `0` | `ALL 22 TESTS PASSED` | **PASS** |
| Step 5e (reg-guard test) | `node experiments/reg-guard-test.mjs` | `0` | `ALL PASSED` | **PASS** |
| Step 5f (health on frozen `out/`) | `node health.mjs --now=2026-12-02` | `1` | `::error::Limitless: newest tournament is 8 days old (limit 4)` *(expected staleness on frozen Nov 24 `out/`; merge Job 93 `alt/gemini-health-md` `f03ba496` before Dec 2 to clear the 3 switch-night false alarms)* | **EXPECTED (frozen data)** |
