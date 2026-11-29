# Kip Job 92 — Review of Two HH Fixes on `origin/alt/hh-followup` (`5d016876`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Branch:** `alt/gemini-review92` (report-only)
- **Reviewed commit:** `origin/alt/hh-followup` (`5d016876`)

## Verdict Summary

| Item | Result | Findings |
|---|---|---|
| (1) `app/build.mjs` page-by-page CSP inline-script hash loop | **PASS** | `0 HIGH`, `0 MEDIUM`, `2 LOW` (minor hygiene / defensive notes) |
| (2) `experiments/fields-audit-dec2-test.mjs` & `apply-dec2-patch-test.mjs` post-patch mode + shallow clone (`--depth=1`) | **PASS** | `0 HIGH`, `0 MEDIUM`, `0 LOW` — both pass in unpatched, patched full clone, and patched `--depth=1` shallow clone (`commit count = 1`) |

---

## 1. Review of `app/build.mjs` CSP Hash Collection (`checked (line-by-line code read)`)

Compared `securityHeaders` (`app/build.mjs:274-292`) against the page-by-page hash loop (`app/build.mjs:476-484`):

- **Same script regex?** **YES** — both use `/<script\b([^>]*)>([\s\S]*?)<\/script>/gi` (lines `276` and `480`).
- **Same `type` and `src` filter?** **YES** — character-for-character identical:
  ```js
  const attrs = m[1], type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
  if (/\bsrc\s*=/i.test(attrs) || (type && !/^(text|application)\/(javascript|ecmascript)$|^module$/i.test(type))) continue;
  ```
  (lines `277-278` and `481-482`).
- **Same hash formula?** **YES** — `'sha256-${crypto.createHash('sha256').update(m[2], 'utf8').digest('base64')}'` (lines `279` and `483`).
- **Can it miss a hash?** **NO** — `walk(dir + 'dist/')` recursively visits every `.html` file under `dist/` (including `dist/v2.html`, `dist/index.html`, `dist/team.html`, `dist/pokemon/*.html`, `dist/404.html`, `dist/pokemon/404.html`), and `v2.html` is also passed as the first argument to `writeHeaders(...)`.
- **Can it double a hash?** **NO** — `extra` is a `Set` (`extra.add(...)`), so `[...extra]` is deduplicated; inside `securityHeaders`, `const hashes = [...extra]` starts unique and the `v2.html` loop guards `if (!hashes.includes(h)) hashes.push(h)`.

### Minor LOW Notes (no action required before launch)
1. **LOW (`app/build.mjs:275`):** `const hashes = [...extra]` assumes the caller already deduplicated `extra` (true for line 484's `Set`). Changing to `const hashes = [...new Set(extra)]` would make `securityHeaders` self-defending against any future caller passing a plain array.
2. **LOW (`app/build.mjs:476`):** `walk(dir + 'dist/')` hashes every `.html` file in `dist/`. If a prior local non-public build left stale `dist/page.html` or `dist/test.html` in `dist/`, their inline-script hashes would be added to `_headers` (harmless for correctness, slightly larger header; `public-site.mjs` and CI start clean).

---

## 2. Post-Patch & Shallow-Clone Verification (`checked (executed in Node on full + --depth=1 clones)`)

Verified both `experiments/fields-audit-dec2-test.mjs` and `experiments/apply-dec2-patch-test.mjs` in all required states against `origin/alt/hh-followup` (`5d016876`):

| Environment & State | Command | Exit | Exact Last Line |
|---|---|---:|---|
| Full repo (unpatched) | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 6 PASSED` |
| Full repo (unpatched) | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 30 PASSED` |
| Full repo (patched via `--write --force`) | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 7 PASSED` |
| Full repo (patched via `--write --force`) | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` |
| **Shallow clone (`git clone --depth=1`, `commit count = 1`) + `--write --force`** | `node experiments/fields-audit-dec2-test.mjs` | `0` | `fields-audit-dec2-test: ALL 7 PASSED` (`PASS 0. post-patch mode: the repo is already patched; the unpatched copy uses the pre-patch files from 978d82138db6d8f0d3863bdb86d51a9fe2c5e906`) |
| **Shallow clone (`git clone --depth=1`, `commit count = 1`) + `--write --force`** | `node experiments/apply-dec2-patch-test.mjs` | `0` | `apply-dec2-patch-test: ALL 31 PASSED` |

Both scripts cleanly fetch commit `978d82138db6d8f0d3863bdb86d51a9fe2c5e906` from `origin` on a `--depth=1` shallow checkout (matching GitHub Actions `actions/checkout` default) and pass every assertion.
