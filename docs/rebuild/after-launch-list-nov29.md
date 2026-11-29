# After-Launch List — Sun Nov 29, 2026

*(Every item decided "after launch" tonight, one line each with source in brackets. Ready for HH & Sim once Tue Dec 1 10:00 AM ET launch is live.)*

## 1. Ready Branches to Merge (Kip 150 Order — 0 Conflicts, 55/55 Node Tests PASS)
- **Batch A-1 (`alt/gemini-job144` `60458d96d`):** Wire `experiments/words-guard.mjs` into `docs/rebuild/merge-check.sh` so future wording edits cannot silently break tests [Kip 142–144, Kip 150].
- **Batch A-2 (`alt/gemini-ci-split` `7b18dc624`):** Split `.github/workflows/test.yml` into parallel jobs + npm/browser caches (`ci-split` has not merged `batch7` yet; in Kip 150's merged dry run all 6 new `batch7` tests survived, and `batch7`'s own `test.yml:145–155` holds 10 test steps) [Kip 89/90/97, Kip 150, Maggi M83].
- **Batch B-1 (`alt/gemini-job149` `56a2f980a`):** Fix 36/37 WCAG 2.1 A Label-in-Name (`label-content-name-mismatch`) `aria-label` templates (`1,698/1,730` hits, 98.2%; M80 proved top 10 cut hits `-65.9%`) [Maggi M77/M78/M80, Kip 148–150].
- **Batch B-2 (`alt/gemini-job136` `a7efe977e`):** Route-split `v2.js` for faster phone load (`-14.6 KB` gz, `-111 ms` on Fast 3G, 10/10 route parity verified by M72) [Kip 83/136, Sky S1, Maggi M72, Kip 150].
- **Batch C (`alt/gemini-job121` `dd0d399e1`):** Converge `claude/design6` with `main`'s 46 newer data/workflow/experiment files (`update.yml`, `update.mjs`, `weekly.mjs`, `crosscheck.mjs`) [Kip 121, Kip 150].

## 2. Design Work for HH
- **My Team header & design-system cleanup:** Revisit structural header/design-system items from the six-audit design review over December with before/after shots for Sim [decisions.md Sat 8:53 PM].
- **iPad portrait/landscape pixel symmetry (`/gifts`, `/meta`, `/build`, `/usage`, `/calc`):** Even out parcel card height diffs (`44–46 px`), lone `#13` S-tier card in portrait `/meta`, `/build .pl-read` (`118 px`), `/usage .us-groups` (`145 px`), and `/calc .pc-board` (`103 px`) — same items in day & night [Maggi M64 `69feffa9`, M74 `44d85b1b`].
- **Wrapped-line 44 px tap-box touching (Garchomp item link, `/gifts`, `/build`, `/battle`):** Add breathing room between adjacent wrapped tap targets (invisible padding touch only; `+5.5` to `+28 px` ink clearance) [Maggi M43 `928778fc`/`023a913f`, decisions.md Sat 11:44–11:55 PM].
- **Home wording review (`Nothing to fix` / `Twelve tools`):** Revisit audit wording suggestion only if Sim wants to change his Nov 11/19/20 approved copy [decisions.md Sat 8:36 PM].
- **December product features (post-launch roadmap):** KO puzzle, replay viewer, tournament mode, Preview Coach, Spanish/Portuguese localisation, and `three.js` (`docs/rebuild/wow-3d-prompt.md`) [decisions.md Sat 1:05 PM, 5:11 PM, 11:58 PM].
- **SEO: 278 of 346 Pokémon pages have only one plain link (from `/pokemon`):** Add related-Pokémon links (base form and Mega, common teammates) in the page HTML [Maggi M87, `origin/alt/maggi-m87-orphans` `2732716ad`].

## 3. Score & Model Work (Sim's Next Focus)
- **Rule 21 independent check cadence on Strength Score:** Run the repeatable frozen-model vs unseen-games log-loss check once enough Reg M-D games accumulate (baseline dry run on `1,163` unseen games was `UNKNOWN`, combo `dLL +0.00218`; Nov calibration ECE `3.27 pts` across `16,730` games) [Kip 95 `b068c56d`, Kip 114 `5e403ae9`].
- **Model `L-5` (drop `-1` no-result pairings in model fit):** Re-verify independently under Rule 21 before merging (exact no-op on 5 walk-forward weeks / `23,614` games in Kip 88, moved 5/20 top teams by up to 3 in full refit in Kip 80b) [decisions.md Sat 9:13 PM, 10:51 PM; Kip 80b/88].
- **Replay parsing (`M20` — self speed drops & Mega Stone holders):** Re-run full Rule 21 before/after ratings & bring-rate check before landing (touches 97% of Bo3 games; M27 is the queued follow-up job still to do after launch, not a finished report) [decisions.md Sat 8:41 PM; Maggi M20 `f78e69a9`].

## 4. Small Fixes & Hardening
- **Remaining Label-in-Name tail (3 templates):** Fix `#15 archetypes.js:25` (`32` hits) together with `app/test/behaviour/adapters/v2.B-build.mjs:408`'s strict `aria-label` regex, plus polish the `pk-pc` (`74` hits) and `sp2-m.me` (`24` hits) gaps flagged by Maggi M80 [Kip 149, Maggi M80 `2121b4fe`].
- **Further phone speed wins beyond `job136`:** Trim `v2.css` (`147 KB` gz; Sky S6 also flagged `v2.js` & `v2.css` `>500 KB` raw) and defer Search-open hydration (`2.55 s` JS on Fast 3G + 4× CPU) [Maggi M44 `bc9c9c22`, Sky S6 `9b78fa1d`].
- **Security & workflow tidy-ups from Job 78 & Dos hardening:** Remaining `L3/L4` workflow permissions/pinning, `update.yml` `MODEL_SHADOW` lines (admin-only repo vars on `main`), `L5` comments, and `L6` herd phone tiles [decisions.md 5:01 AM, 3:00 PM; Kip 78].
- **Reg M-D day-1 minor notes already covered in `batch7` (confirm on Dec 2):** All Sky S5–S8 functional & copy items are now fixed across `design6` (`7ab9d844`) and `batch7` (`f5aafcd5`, where CI moved `public-link-asset-test` + `sitemap-seo-test` to the today's-data job); confirm live `out/reg.json` and zero stale `M-C` numbers on Dec 2 morning [Sky S5–S8, Kip 130/131/133].
- **Batch 7 minor #1 (`experiments/md-night-rehearsal.mjs:85-93`, being fixed by Maggi on `alt/maggi-m85-minor-fixes`):** Early `process.exit(2)` when `pokemon-showdown/dist` is missing bypasses `finally` and leaks the scratch git worktree [Maggi M84].
- **Batch 7 minor #2 (`public-site.mjs:43`, note only):** `scanV2` only matches unquoted `V2.art(<digits>)` (returns `[]` today; `491.webp` is kept by line 45 hardcode; 0 sprites lost on `batch7`) [Maggi M84].
- **Batch 7 minor #3 (`experiments/public-link-asset-test.mjs:331`, being fixed by Maggi on `alt/maggi-m85-minor-fixes`):** `meowImgOk` passes if an `<img>` has not finished loading (`!im.complete`) without proving `naturalWidth > 0` [Maggi M84].
- **Batch 7 minor #4 (`experiments/apply-dec2-patch.mjs:103`, note only):** `editConstJson` assumes `const NAME=` with no spaces around `=` (safe on `batch7`, where all generators emit no spaces) [Maggi M84].
- **Batch 8 dead CSS tidy-up (`app/src/v2/css/kit.css:188`, harmless):** Remove shadowed `.k-mp{padding:0 var(--s1)}` at `@container (max-width:159.98px)` (overridden by `kit.css:191`'s `@container (max-width:189.98px)` rule) [Kip 166/168, HH 7:40 AM].
