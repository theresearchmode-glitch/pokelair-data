# M28 — Go-Live Bug Review (`csp-all-pages`, `hh-batch2`, `hh-batch3`, `hh-batch4`)

- **Date (EST):** Sat Nov 28 09:13:41 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m28-review` (report only, no code changes)
- **Reviewed commits (all diffed against `origin/main`):**
  - `origin/alt/csp-all-pages` (`98851179`) — HH batch 1: `promote.yml` guard, `health.mjs`, `official.mjs`, `replays.mjs`, `app/build.mjs` CSP hashes, `monthly.yml`, `weekly.yml`, `update.yml`, `test.yml`, tests
  - `origin/alt/hh-batch2` (`a0830209`) — M15–M18 + `docs/rebuild/stop-check.sh`
  - `origin/alt/hh-batch3` (`991abced`) — M19, M21, M22
  - `origin/alt/hh-batch4` (`38e20463`) — Helper a11y (`battle.js`, `pokemon.js`, `stampede-tools.js`, `dispatch.js`, `shell.js`, `kit.css`, `pubhome-f3.css`, `sd-dispatch.css`, `v2-minors.mjs`), HH text-on-decor (`sd-six.css`, `team-frame.css`, `tokens.css`, `text-on-decor-test.mjs`), M23

## Verdict

**No release-blocking (Critical / High) bugs found across the four batches.** Found **1 Medium operational time-bomb**, **2 Low test/robustness gaps**, and **1 expected merge conflict** when combining the four batches.

---

## Findings (Severity + Proof)

### 1. MEDIUM — `promote.yml` stops promoting daily data updates after ~50 days without a code push (`origin/alt/csp-all-pages`)
- **File:** `.github/workflows/promote.yml` line 45
- **Code:**
  ```bash
  for C in $(gh run list -R "$GITHUB_REPOSITORY" --workflow "Test NastyPlot page" --branch main --status success --limit 60 --json headSha,event -q '.[] | select(.event == "push" or .event == "workflow_dispatch") | .headSha'); do
  ```
- **Proof (checked by reading `promote.yml`):** `gh run list --limit 60` fetches the 60 most recent successful runs of `"Test NastyPlot page"` across **all** trigger events (`workflow_run`, `push`, `workflow_dispatch`), and filters for `push` / `workflow_dispatch` only client-side via `-q`. Once the site runs on autopilot (daily `update.yml` + `weekly.yml` + `monthly.yml` ≈ 35 `workflow_run` successes per month), within ~50 days all 60 slots are `workflow_run` runs. The loop then runs 0 iterations, `OK` stays empty, and `promote.yml` exits 1 (`::error::not promoting $SHA: its code has no passing full (push or manual) test run on main`) — silently halting daily promotions to `live` until someone manually runs `workflow_dispatch` or pushes code.
- **Suggested fix:** Query GitHub's API with server-side event filtering (two calls: `gh run list ... --event push --limit 20` and `--event workflow_dispatch --limit 20`), so the latest passing full push/manual run is always found regardless of how many `workflow_run` data updates have occurred.

### 2. LOW — `text-on-decor-test.mjs` does not alpha-composite translucent `fg` colors (`origin/alt/hh-batch4`)
- **File:** `experiments/text-on-decor-test.mjs` line 21
- **Code:**
  ```js
  const cs = getComputedStyle(el), fg = rgb(cs.color), v = Math.min(cr(fg, B), cr(fg, stripe)), ...
  ```
- **Proof (checked by reading `text-on-decor-test.mjs` and `team-frame.css`):** `lum(a)` uses only `a[0..2]` and ignores `fg[3]` (alpha) and ancestor `opacity` (unlike `AUD-2` in `app/test/v2-minors.mjs`, which composites `fg` over `bg` using `a * op`). Today every text element on `.tm-hero.pty2` uses opaque `#FFFFFF` (`--pty-on`) or `#FFD84D` (`--pty-gold`), so the test is accurate on current CSS, but if a future edit puts a translucent `rgba(...)` or `color-mix(..., transparent)` color on `.tm-hero.pty2`, this test would overstate contrast and fail to catch an AA regression.
- **Also checked (no bug):** `.tm-hero.pty2` `repeating-linear-gradient(-60deg, var(--pty-stripe) 0 14px, transparent 14px 40px)` lists `var(--pty-stripe)` (`rgba(0,0,0,.08)`) first, so `hcs.backgroundImage.match(/rgba?\([^)]*\)/)[0]` does extract the stripe color rather than `transparent`.

### 3. LOW — `promote.yml` `PATHS` parser assumes single-line `paths: [...]` in `test.yml` (`origin/alt/csp-all-pages`)
- **File:** `.github/workflows/promote.yml` line 41
- **Proof (checked by reading `promote.yml`):** `grep -m1 "^    paths:" | sed "s/^[^[]*\[//; s/\].*$//"` relies on `test.yml` keeping its `paths: [...]` array on one line. Works today, but any multi-line YAML reformat of `test.yml` `paths:` would break `promote.yml` with broken path globs.

---

## Cross-Batch Merge Note (checked via `git diff --name-only`)

Five files are modified by more than one batch:
1. **`.github/workflows/test.yml`** (`csp-all-pages` + `hh-batch4`): both edit the single-line `paths: [...]` on line 5 (expected 3-way conflict; keep all 3 added tests: `replays-outage-test.mjs`, `health-official-empty-test.mjs`, `text-on-decor-test.mjs`).
2. **`app/src/v2/shell.js`** (`hh-batch2` + `hh-batch3` + `hh-batch4`): `hh-batch3` (`V2.find` lines 187–190) and `hh-batch4` (`aria-controls="np-hits"` line 192) sit 2 lines apart; orthogonal changes, verify clean resolution.
3. **`.github/workflows/update.yml`** (`csp-all-pages` + `hh-batch3`), **`official.mjs`** (`csp-all-pages` + `hh-batch3`), **`experiments/feedback-worker-test.mjs`** (`hh-batch2` + `hh-batch3`): separate hunks, clean merges.

---

## Areas Audited & Verified Clean (Code Maggi Did Not Write)

- **`app/build.mjs` CSP hashes (`csp-all-pages`):** `walk(dir + 'dist/')` collects inline `<script>` hashes across every built `.html` file (`v2.html`, tool pages, Pokémon pages, 404s); `security-csp-test.mjs` statically checks every `.html` file and browses all top-level pages + 2 Pokémon pages. Clean.
- **`health.mjs` (`csp-all-pages`):** lowering `official.json` min bytes `1000 -> 80` while keeping `Array.isArray(d.events)` allows an empty post-switch `official.json` (~105 bytes) past day 14 while still failing a malformed file (`health-official-empty-test.mjs` can fail and has a negative control). Clean.
- **`replays.mjs` & `official.mjs` (`csp-all-pages`):** `replays.mjs` exits 1 without overwriting `out/replays.json` when page 0 fails (`replays-outage-test.mjs` proves it); `official.mjs` adds `AbortSignal.timeout(60000)`. Clean.
- **`monthly.yml`, `weekly.yml`, `update.yml` (`csp-all-pages`):** `git rebase --abort 2>/dev/null || true` + `exit 1` after 3 failed push attempts. Clean.
- **`battle.js` (`hh-batch4`):** `V2.btSixSay` adds screen-reader Pokémon names for top-team buttons; `all.length ? ... : teams.length ? 'pick a top tournament team, ' : ''` fixes `"pick one of 0"` cleanly for all 3 states (teams loaded, fallback-only, empty). Clean.
- **`pokemon.js` (`hh-batch4`):** `V2.pkSteps` filters empty sections and renumbers `.k-n` sequentially (`1, 2` when Known associates is omitted). Clean.
- **`dispatch.js`, `stampede-tools.js`, `shell.js` (`hh-batch4`):** `h4` under Home's `h3`, space between `<span>` and `<small>` in `.sdt-fh`, `aria-controls="np-hits"` + `id="np-hits"`. Clean.
- **`sd-six.css`, `team-frame.css`, `tokens.css`, `kit.css`, `pubhome-f3.css`, `sd-dispatch.css` (`hh-batch4`):** `.sds` has `overflow: hidden` (so `.sds-wl`'s `-32px` right margin at `700px+` causes no horizontal overflow); `.k-chip small` full opacity; `.f3-empty .f3-hd` clears the 12px receipt zigzag; `AUD-1..AUD-10` in `v2-minors.mjs` all have real assertions that can fail. Clean.
- **`docs/rebuild/stop-check.sh` (`hh-batch2`):** `[ -d /home/user/pokelair-data/docs/rebuild ] || exit 0` cleanly scopes the stop hook to HH's cloud path. Clean.

## Checks Run

- Read diffs via `git diff origin/main...<branch>` for all four batches (`csp-all-pages`, `hh-batch2`, `hh-batch3`, `hh-batch4`) and inspected referenced lines in full.
- No code modified (report-only job); no test suite executed (full public-site & Playwright suite runs in M29 once merged).
