# M35 — Bug Review of HH's Batch 6 (`hh-batch5...hh-batch6`)

- **Date (EST):** Sat Nov 28 10:04:50 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m35-review` (report only, no code changes)
- **Reviewed diff:** `git diff origin/alt/hh-batch5...origin/alt/hh-batch6`

## Verdict

**0 release-blocking (Critical / High / Medium) bugs found.** Found **2 Low edge-case / test-strictness items**; all edge cases requested in M35 checked and both `receipt-scale-test.mjs` and `text-on-decor-test.mjs` passed 100%.

---

## Edge-Case Checklist

1. **Pokémon with no second type (`m.p.t.length === 1`):** `t2` evaluates to `''`; no `f3-dual` class, single `.f3-t` chip, single `--c` colour, `tys` omits `t2`. **Clean.**
2. **Unknown type name (`V2.f3Ty` fallback):** `V2.F3_TYPES.includes(t) ? t : 'Normal'` safely falls back to `'Normal'`.
   - **LOW — Duplicate chip if `t2` falls back to `t`:** In `app/src/v2/pages/pubhome-f3.js:30`, `t: V2.f3Ty(m.p.t[0]), t2: m.p.t[1] ? V2.f3Ty(m.p.t[1]) : ''` would set `t === 'Normal'` and `t2 === 'Normal'` if a Normal-type Pokémon ever had an unknown second type (rendering two `"Normal"` chips and `f3-dual`). Guarding `t2` with `t2 !== t` avoids duplicate chips.
3. **Rating of `null`:** `r = x.r != null ? x.r : 60`, `len = 0` → bar sits cleanly at the 48px/64px number floor, displays `'–'`, `aria-label="${E(x.d)}, not rated"`. **Clean.**
4. **Ratings `< 60` or `> 100`:** `Math.max(0, Math.min(100, (r - 60) / 40 * 100))` clamps `len` strictly to `[0, 100]`. Verified on real data: rating `57` sits at the `48px` (1280) / `64px` (1440–1920) floor with `0px` ruler error on all `≥ 60` bars. **Clean.**
5. **`prefers-reduced-motion`:** All receipt bar/stamp animations in `pubhome-f3.css` stay inside `@media (prefers-reduced-motion: no-preference)`, so reduced-motion users see settled bars immediately. **Clean.**
6. **200% zoom / narrow widths (`< 1280px`):** At 1280px zoomed 200% (`640px` CSS viewport), the `< 1280px` mobile/tablet layout activates cleanly (`f3-ts` sits on its own `"sp ty ty"` grid row under the item, `f3-bar` uses `width: max(56px, calc(var(--len) * 1%))`). *(RTL: site is English-only LTR; `.f3-scale` uses `left:`/`right:` physical properties, matching the rest of the codebase.)*
7. **Tests that can't fail:**
   - **`experiments/receipt-scale-test.mjs`:** Every assertion can fail (monotonicity, ≥ 4px gap for ratings 5+ apart, ≥ 3px per rating point from 60+, `80` midpoint within 2px, every non-floor bar within 6px of its ruler tick). **Clean.**
   - **LOW — `experiments/text-on-decor-test.mjs:43`:** `ok(wb == null || wb >= 4.5, ...)` would silently pass with `"none shown"` if `.pty2 .mtf-sum .is-w` were ever renamed or missing. Changing to `ok(wb != null && wb >= 4.5, ...)` guarantees the test fails if the selector breaks (on the default sample team it is always present and measured `5.86:1`).

---

## Independent Test Re-Runs (`origin/alt/hh-batch6`)

- **Build:** `node app/build.mjs --v2 --preview-data --art=../src/v2/art/`
  - Exit code: `0`
  - Last line: `built dist/v2.html (4460 KB; 28 CSS layers, 8 data files, 58 scripts, 62 shared logic files)` (`v2 guard: clean`)
- **Receipt scale test:** `node experiments/receipt-scale-test.mjs`
  - Exit code: `0`
  - Last line: `receipt-scale-test: all passed` (`off by 0, 0, 0, 0, 0 px` at `1280`, `1440`, `1600`, `1920`)
- **Text-on-decor & M30/M31 colour fixes test:** `node experiments/text-on-decor-test.mjs`
  - Exit code: `0`
  - Last line: `text-on-decor-test: all passed` (`#1` rank badge `4.74:1`, Fighting chip `4.75:1`, My Team set card word buttons `5.86:1`, light & dark)
