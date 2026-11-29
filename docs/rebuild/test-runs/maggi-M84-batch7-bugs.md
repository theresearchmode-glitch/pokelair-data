# Maggi M84: Bug Review of Batch 7 (`origin/claude/design6...origin/alt/hh-batch7`, `f5aafcd5`)

- **Time (Eastern):** Sun Nov 29 06:10:41 AM EST 2026 (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff origin/claude/design6...origin/alt/hh-batch7` (`7ab9d844...f5aafcd5`, `17` files changed, `1,336+` / `38-`)
- **Code changes:** None (report-only).

---

## Verdict

**`0` red / launch-blocking bugs found** in `batch7` (`f5aafcd5`). Every high-risk area requested (sitemap `<lastmod>` vs JSON-LD `dateModified`, `apply-dec2-patch` JSON edits, `public-site.mjs` `SPRITE_ID` filter on current data, `md-night-rehearsal.mjs` PSDIR fallback, Reg M-D day-1 guards, and `.github/workflows/test.yml` step ordering) is **clean** for launch.

**`4` minor / edge-case bugs found** (all non-blocking; listed below with exact `file:line`, failure mode, and repro):

---

## Minor / Edge-Case Bugs Found

### 1. `experiments/md-night-rehearsal.mjs:85-93` — Leaked scratch git worktree on early `process.exit(2)`
- **What goes wrong:** Line `85` creates the detached worktree `WT` (`git worktree add --detach`) and sets `wtCreated = true` (line `86`) **before** line `90` checks `fs.existsSync(path.join(rootNM, 'pokemon-showdown/dist'))`. If `pokemon-showdown/dist` is missing, line `92` calls `process.exit(2)`, which bypasses the `finally` block (lines `198–207`) and leaves both `/tmp/np-md-rehearsal-*` on disk and an orphaned entry in `git worktree list`.
- **How to make it happen:** Run `node experiments/md-night-rehearsal.mjs` in a clone where `node_modules/pokemon-showdown` has not been built (`node build`).
- **Fix:** Move the `pokemon-showdown/dist` check above `git worktree add` (before `try`), or throw an error instead of calling `process.exit(2)` inside `try`.

### 2. `public-site.mjs:43` — `scanV2` only matches unquoted `V2.art(<digits>)` (currently returns `[]`)
- **What goes wrong:** `scanV2` scans `app/src/v2/**/*.js` for `/\bV2\.art\(\s*(\d+)\b/g`. Checked on `f5aafcd5`: this regex returns **`0` matches** (`extraArt = []`). Darkrai (`491.webp`) is kept only because `'491.webp'` is hardcoded on line `45`. If a future page, CSS file, or `post.js` references a non-`SPRITE_ID` numeric sprite via `V2.art('491')` (string), `art/NNN.webp` in HTML/CSS, or a variable, `public-site.mjs` will silently omit that file from `site/art/` and `site/art-s/`.
- **How to make it happen:** Add any sprite reference not in `SPRITE_ID` using a quoted ID (e.g. `V2.art('491')`) or direct `/art/NNN.webp` path without also adding it to the hardcoded list on line `45`.
- **Current impact on `batch7` (`f5aafcd5`):** **None** — checked all `356` numeric files in `app/src/v2/art/`: `355` are kept, and the **only** dropped file is `10326.webp` (the byte-identical duplicate of `10314.webp`; `Meowstic-M-Mega` now points to `10314` in `15-visual-helpers.js`, and `10326` appears only as an unused key in `app/src/app/71-manga.js:17` `MG.RAYS` and `art/crowd.json`/`meta.json`). Zero rendered pages lose a sprite today (also confirmed by M73's `5,001/5,001` loaded `<img>` check).

### 3. `experiments/public-link-asset-test.mjs:331` — `meowImgOk` passes if an `<img>` has not finished loading
- **What goes wrong:** `imgs.every(im => !im.complete || im.naturalWidth > 0)` evaluates to `true` whenever `im.complete === false` (still loading / stalled), so a slow or hung sprite on `/pokemon/meowstic-f-mega` passes without proving `naturalWidth > 0`.
- **How to make it happen:** Load `/pokemon/meowstic-f-mega` under slow I/O or with a lazy image below the fold that has not completed within `waitForTimeout(500)`.
- **Fix:** Wait for `#main img` elements to complete (or assert `im.complete && im.naturalWidth > 0`).

### 4. `experiments/apply-dec2-patch.mjs:103` — `editConstJson` requires exact `const NAME=` (no spaces around `=`)
- **What goes wrong:** `lines.findIndex(l => l.startsWith(`const ${name}=`))` and `lines[idx].slice(name.length + 7)` assume zero whitespace around `=`. If any editor or future generator emits `const MOVE_ACC = {`, `apply-dec2-patch.mjs` aborts with `no line starting "const MOVE_ACC="`.
- **How to make it happen:** Add spaces around `=` on any of the 4 `const` declarations (`ABIL`, `INFO_TEXT`, `MOVE_ACC`, `MOVE_META`) and run `apply-dec2-patch.mjs`.
- **Current impact:** Safe on `batch7` (checked: `data.js`, `info-text.js`, `move-acc.js`, `move-meta.js`, `gen-move-meta.mjs`, and `gen-info-text.mjs` all emit `const NAME={` with no spaces).

---

## Areas Explicitly Audited & Confirmed Clean

| Area | Files Checked | Result |
|---|---|---|
| **Sitemap `<lastmod>` vs JSON-LD `dateModified`** | `app/build.mjs:300-304,427`, `experiments/sitemap-seo-test.mjs` | **CLEAN** — `app/build.mjs:427` sets `dataDate = lastmod \|\| new Date().toISOString().slice(0, 10)`, so `WebPage.dateModified` and `sitemap.xml` `<lastmod>` come from the exact same variable and cannot drift. |
| **`apply-dec2-patch.mjs` JSON edits & test** | `experiments/apply-dec2-patch.mjs:100-238`, `experiments/apply-dec2-patch-test.mjs:213-260` | **CLEAN** — mutates the exact 4 right objects (`ABIL`, `INFO_TEXT`, `MOVE_ACC`, `MOVE_META`), idempotent on re-run, and test 9 explicitly verifies first/last key positions (`"Steel Wing":90}` without trailing comma). |
| **`md-night-rehearsal.mjs` PSDIR fallback & switch checks** | `experiments/md-night-rehearsal.mjs:132-198`, `experiments/gen-info-text.mjs:12`, `experiments/fetch-ps-raw.mjs:69` | **CLEAN** — fallback filename mapping `rel.replace(/\//g, '_')` matches `gen-info-text.mjs:12` and `fetch-ps-raw.mjs:69` exactly. |
| **Reg M-D day-1 guards (no M-C mix-up / empty data)** | `app/src/v2/pages/speed.js:36`, `app/src/v2/pages/calc-plot.js:77`, `experiments/md-dayone-pages-test.mjs:134-150` | **CLEAN** — `V2.spCutParts` returns `null` when `!D.thr.length`; `V2.pcKoStep` renders the `regName()` refresh sentence when `!L.length`. |
| **`.github/workflows/test.yml` step ordering** | `.github/workflows/test.yml:142-155,585-592`, `experiments/helper-modules-test.mjs:14-16`, `experiments/jsonld-test.mjs:14-16`, `experiments/pokemon-desc-test.mjs:19-21` | **CLEAN** — `helper-modules-test.mjs` (`:145`) rebuilds `app/dist/v2.html` with `--preview-data`, and both following steps (`jsonld-test.mjs` `:146`, `pokemon-desc-test.mjs` `:147`) rebuild `app/dist/` fresh with `--public` (`NO_BUILD` unset). In the `today` job, `public-link-asset-test.mjs` (`:589`) cleans up `site-link-test/` on exit and `sitemap-seo-test.mjs` (`:591`) rebuilds `app/dist/` fresh. |
