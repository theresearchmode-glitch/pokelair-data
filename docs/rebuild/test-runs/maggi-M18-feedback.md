# Maggi M18 — Feedback page tag & split-routes `V2.FB.from` (outside audit M-1)

- **Time:** Sat Nov 28 08:34:57 PM EST 2026
- **Branch:** `alt/maggi-m18-feedback` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `worker/feedback-lib.mjs`
  - `app/src/v2/shell.js`
  - `app/src/v2/pages/feedback.js`
  - `experiments/feedback-worker-test.mjs`
  - `experiments/feedback-guard-test.mjs`
- **What I'd need to know that you haven't told me:** Nothing missing.

## Verification before fix

Checked in Node against `worker/feedback-lib.mjs` on `ca97d056`:
- `validateFeedback({text: "Great site", page: "john%40gmail.com", kind: "like"})` → `{"ok":{"text":"Great site","page":"john%40gmail.com","kind":"like"}}` (encoded email stored raw without scrubbing).
- `validateFeedback({text: "Great site", page: "212-555-0199", kind: "like"})` → `{"ok":{"text":"Great site","page":"212-555-0199","kind":"like"}}` (phone number stored raw without scrubbing).
- `validateFeedback({text: "Great site", page: "pokemon=Flabébé", kind: "like"})` → `{"error":"invalid page"}` (400, drops feedback).
- `validateFeedback({text: "Great site", page: "pokemon=Farfetch’d", kind: "like"})` → `{"error":"invalid page"}` (400, drops feedback).
- **Split-routes `V2.FB.from` loss (confirmed real):** On `--split-routes` builds, `feedback.js` is lazy-loaded only when the user opens Send Feedback, at which point `V2.route()` is already `'feedback'` and `feedback.js:6` overwrote `V2.FB = {..., from: ''}` — so `V2.FB.from` was always `''` on the first visit.

## Fixes

1. **Worker (`worker/feedback-lib.mjs:97-100`):**
   - Validates `page` against `/^(?:[a-z0-9-]{1,30}|pokemon=[a-z0-9-]{1,40})$/` **and** `scrubContact(page).text === page` (catches digit-dash phone numbers like `212-555-0199` that otherwise match `[a-z0-9-]{1,30}`).
   - Anything that fails becomes `"other"` (returns `{ok: {text, page: 'other', kind}}` → `201`, never `400` that loses the player's feedback).
2. **Page side + split-routes tracking (`app/src/v2/shell.js:674-688`, `app/src/v2/pages/feedback.js:6,13,44`):**
   - Added `V2.fbPageTag()` in `shell.js` returning a normalised lowercase route name or `pokemon=<V2.pubSlug(...)>`.
   - `V2.draw()` records `V2.FB.from = V2.fbPageTag()` on every non-feedback route before `feedback.js` ever loads.
   - `feedback.js` preserves `(V2.FB && V2.FB.from) || ''` on init, uses `V2.fbPageTag()` on `hashchange`, and allows up to 48 chars (`pokemon=` + 40-char slug) in the POST body.
   - Note: existing check `W24-page-is-a-route-only` in `experiments/feedback-worker-test.mjs:17` tested the old 400-on-bad-page contract that M18 intentionally replaced with `'other'` fallback, so `W24` was updated to assert `'other'` fallback alongside the new `M18-*` and `G10` checks.

## Fail-first proof & checks

- **Before fix (`ca97d056` with new M18 tests):**
  - `node experiments/feedback-worker-test.mjs` → `6 FAILED` (`W24`, `M18-encoded-email-page-to-other`, `M18-phone-page-to-other`, `M18-accented-pokemon-never-400`, `M18-shell-tracks-fb-from`, `M18-feedback-preserves-from`)
  - `node experiments/feedback-guard-test.mjs` → `4 of 51 FAILED` (`G10` for `john%40gmail.com`, `212-555-0199`, `pokemon=Flabébé`, `pokemon=Farfetch’d`)
- **After fix:**
  - `node experiments/feedback-worker-test.mjs` → `ALL PASSED` (exit 0)
  - `node experiments/feedback-guard-test.mjs` → `ALL PASSED (51)` (exit 0)
  - Live split-routes Playwright check (`node public-site.mjs site-m18`, `origin/main` `out/`):
    - `/meta` → click footer Send Feedback: `beforeLoaded: {hasPage: false, from: "meta"}` → `afterLoaded: {hasPage: true, from: "meta"}` (`ok: true`)
    - `/pokemon/garchomp` → click footer Send Feedback: `beforeLoaded: {hasPage: false, from: "pokemon=garchomp"}` → `afterLoaded: {hasPage: true, from: "pokemon=garchomp"}` (`ok: true`)

## Not checked
- Live Cloudflare Worker deployment (pushed without `[skip ci]` so GitHub Actions runs CI). `site-m18` was deleted and `out/` restored to `HEAD` after testing.
