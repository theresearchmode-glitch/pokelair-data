# Kip Job 90 — Cache `~/.npm` and `~/.cache/ms-playwright` in `test.yml` (`alt/gemini-ci-cache`)

- **Date:** Sat Nov 28, 2026 (ET)
- **Base:** `alt/gemini-ci-split` (`b4a26bf9`, built on top of Job 89 so merging after Job 89 is conflict-free)
- **Branch:** `alt/gemini-ci-cache` (pushed with `[skip ci]`)

## 1. Change Summary

Added pinned `actions/cache@0057852bfaa89a56745cba8c7296529d2fc39830 # v4` (commit SHA verified via `gh api repos/actions/cache/git/ref/tags/v4`) immediately after `actions/setup-node` in all **12** Node/Playwright jobs in `.github/workflows/test.yml`:
- **Cached paths:** `~/.npm` and `~/.cache/ms-playwright`
- **Cache keys:**
  - 11 Chromium jobs: `${{ runner.os }}-npm-pw-${{ hashFiles('package-lock.json') }}`
  - `behaviour-webkit` job (which installs `playwright@1.63.0` + `webkit`): `${{ runner.os }}-npm-pw-webkit-1.63.0-${{ hashFiles('package-lock.json') }}` (separate key so the two Playwright versions never collide)
- **Kept unchanged:** every `npm ci && npx playwright install --with-deps chromium` (and `webkit`) step remains intact so system libraries are still installed on cache hits.

## 2. Local Verification Commands

| Command | Exit | Exact Result |
|---|---:|---|
| `gh api repos/actions/cache/git/ref/tags/v4 --jq '.object'` | `0` | `{"sha":"0057852bfaa89a56745cba8c7296529d2fc39830","type":"commit",...}` |
| `ruby -ryaml -e 'YAML.load_file(".github/workflows/test.yml"); puts "YAML valid (ruby)"'` | `0` | `YAML valid (ruby)` |
| Node check comparing `run:` lines vs `alt/gemini-ci-split` | `0` | `run: lines identical before/after?: true (180 lines)` / `actions/cache count: 12` |
