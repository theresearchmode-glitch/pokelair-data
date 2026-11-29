# Job 108 — Independent Review of HH's Changes (`alt/hh-launch6` vs `alt/hh-batch5`)

- **Date:** Sun Nov 29, 12:33 AM EST
- **Commits reviewed (HH's own commits only):**
  - `e9417e9c` (`experiments/security-csp-test.mjs` — on `alt/hh-batch5`, verified ancestor of `alt/hh-launch6` `50697d47`)
  - `eec4cee5` (`app/src/v2/css/pubhome-f3.css`)
  - `d9f69b4e` (`docs/rebuild/launch-day-runbook-dec1.md`, `md-start-night-plan.md`, `runbook-dec2.md`, `dos-github-launch-prompt.md`)
  - `ae2fc3ed` (`docs/rebuild/md-start-night-plan.md` — `THE NIGHT ORDER` step 6 exact commands)
- **Method:** `checked (git show, node runtime verification of createRequire, grep of pubhome-f3.css/js, package.json, and node experiments/security-csp-test.mjs --self-test)`. No browser checks run.

---

## Findings Table

| Severity | `file:line` | Commit | Summary | How Checked |
|---|---|---|---|---|
| **HIGH** | `docs/rebuild/md-start-night-plan.md:30` | `ae2fc3ed` | `node experiments/gen-move-meta.mjs ./ ./` throws `ERR_INVALID_ARG_VALUE` immediately: `createRequire('./x.js')` rejects relative paths. | `checked (node -e "import('node:module').then(m => m.createRequire('./x.js'))")` |
| **MEDIUM** | `docs/rebuild/runbook-dec2.md:41-42` | `d9f69b4e` | Part 1 still writes `node experiments/gen-move-meta.mjs <showdown>` (missing 2nd arg; falls back to hardcoded Windows path) and `node experiments/gen-info-text.mjs <showdown>` (ignores positional arg; exits `2: set PSDIR`). | `checked (experiments/gen-move-meta.mjs:4-5, gen-info-text.mjs:11)` |
| **LOW** | `docs/rebuild/runbook-dec2.md:23` | `d9f69b4e` | "The order that works" step 2 still writes bare `node experiments/gen-move-meta.mjs` and `node experiments/gen-info-text.mjs` without their args / `PSDIR` (not synced with `ae2fc3ed`). | `checked (git show d9f69b4e)` |
| **LOW** | `app/src/v2/css/pubhome-f3.css:23-24` | `eec4cee5` | `.f3-leg .f3-chip{margin:0 var(--s2) var(--s2) 0}` adds `var(--s2)` bottom margin below the last row (flex `gap` did not), and Safari < 17.5 ignores `text-wrap:balance` (graceful fallback). No whitespace double-gap (`.join('')` in `pubhome-f3.js:46`) and no conflicting `@media` flex rules (`:80`, `:104`). | `checked (grep pubhome-f3.css + pubhome-f3.js:46; visual rendering not checked: browser-only)` |
| **PASS** | `experiments/security-csp-test.mjs:114` | `e9417e9c` | `NOT_PUBLIC` filter cleanly skips root `v2.html`, `page.html`, `test.html`, and `*-test.html` (matching `seo-check.mjs` & `launch-preflight.mjs`). Verified ancestor of `hh-launch6`; `--self-test` PASS (`exit=0`). | `checked (git merge-base --is-ancestor + node experiments/security-csp-test.mjs --self-test)` |

---

## Finding Details

### 1. HIGH — `docs/rebuild/md-start-night-plan.md:30` (`ae2fc3ed`): `gen-move-meta.mjs ./ ./` fails with `ERR_INVALID_ARG_VALUE`
- **What's written:**
  ```
  b. `node experiments/gen-move-meta.mjs ./ ./` (dir 1 holds node_modules/pokemon-showdown, dir 2 node_modules/@smogon/calc + @pkmn/dex)
  ```
- **Why it breaks on the night:** `experiments/gen-move-meta.mjs:4-5` passes `process.argv[2]` and `process.argv[3]` straight to `createRequire(...)`:
  ```js
  const PS = createRequire((process.argv[2] || ...).replace(/\/?$/, '/') + 'x.js');
  ```
  With `./`, that becomes `createRequire('./x.js')`, which throws:
  `ERR_INVALID_ARG_VALUE: The argument 'filename' must be a file URL object, file URL string, or absolute path string. Received './x.js'`.
  *(Confirmed `pokemon-showdown`, `@smogon/calc`, and `@pkmn/dex` ARE all pinned in `package.json:11-16`, so `npm ci && (cd node_modules/pokemon-showdown && node build)` in line 28 is valid!)*
- **Smallest fix:**
  - In `docs/rebuild/md-start-night-plan.md:30`: change `./ ./` to `"$PWD" "$PWD"`.
  - Even better (belt-and-suspenders): wrap `process.argv[2]` / `process.argv[3]` in `path.resolve(...)` inside `experiments/gen-move-meta.mjs:4-5` so both `./ ./` and absolute paths work.

### 2. MEDIUM — `docs/rebuild/runbook-dec2.md:41-42` (`d9f69b4e`): wrong command invocations left in Part 1
- Line 41: `node experiments/gen-move-meta.mjs <showdown>` omits the 2nd positional dir (so `REF` still falls back to `'C:/Users/<you>/code/pl-verify/'`).
- Line 42: `node experiments/gen-info-text.mjs <showdown>` passes `<showdown>` as `argv[2]`, which `gen-info-text.mjs:11` ignores — it requires `PSDIR=<dir>` and exits `2` (`set PSDIR`).
- **Smallest fix:** Update lines 41–42 (and line 23) to match `md-start-night-plan.md:30-31` (`"$PWD" "$PWD"` and `PSDIR=<dir>` via `experiments/fetch-ps-raw.mjs --out <dir>`).

### 3. Verified Clean
- **`docs/rebuild/dos-github-launch-prompt.md` (`d9f69b4e`):** Now present on `hh-launch6` (29 lines), resolving all 11 references in `launch-day-runbook-dec1.md`.
- **`docs/rebuild/launch-day-runbook-dec1.md:24` (`d9f69b4e`):** `FAST_DATA` wording now agrees with `md-start-night-plan.md` (`THE NIGHT ORDER` step 5).
- **`experiments/security-csp-test.mjs:114` (`e9417e9c`):** `node experiments/security-csp-test.mjs --self-test` → `exit=0`, `security-csp-test --self-test: PASS (positive + 2 negative assertions verified)`.
- **`app/src/v2/css/pubhome-f3.css:23-24` (`eec4cee5`):** Clean CSS; no whitespace double-gap; no `@media` conflicts.
