# Job 80c — Go-Live Split: H-3 + M-10 Only (L-5 Held on `alt/gemini-model-fixes`)

- **Date (America/New_York):** Checked via `TZ=America/New_York date` (Sat Nov 28, 2026)
- **Branch:** `alt/gemini-model-fixes-golive` (from `origin/claude/design6` `ca97d056`, pushed with `[skip ci]`)

## Scope
- **Included:**
  - **H-3:** `team-x.mjs` (`makeTeamX`, `monsToFeats`, `cacheKey`), `six.mjs`, `ctr.mjs`, `scoreboard.mjs` (shared `x` including `#Ability` and `MD.team`).
  - **M-10:** `model.mjs` dynamic `DECK_STRIDE` cache key (no `* 100000` collision).
  - **Tests:** `experiments/model-fixes-test.mjs` (H-3a, H-3b, H-3c, M-10), `experiments/md-day-one-test.mjs` (`team-x.mjs` added to `TMP` copy list), wired into `.github/workflows/test.yml`.
- **Excluded (held for after launch on `alt/gemini-model-fixes`):** `update.mjs` and L-5 `"-1"` pairing handling.

## Local Checks (Exact Commands, Exit Codes, Last Lines)
1. `node experiments/model-fixes-test.mjs` — exit `0` — `model-fixes-test: all passed` (4/4: H-3a, H-3b, H-3c, M-10)
2. `node experiments/md-day-one-test.mjs` — exit `0` — `ALL 22 TESTS PASSED`
3. `node experiments/syntax-check.mjs` — exit `0` — `syntax-check: all 443 scripts parse`
4. `node experiments/accuracy-gate.mjs` — exit `0` — `GATE PASSED` (`7,674` later games over 2 weeks, `log-loss 0.68048`, `higher grade wins 56.37%`, `calibration gap 0.99 pts`, `top-4 favoured 158/188 (84.0%)`)
