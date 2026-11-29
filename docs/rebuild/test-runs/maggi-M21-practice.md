# Maggi M21 — Practice deploy never writes to production D1 (audit M-7)

- **Time:** Sat Nov 28 08:41:47 PM EST 2026
- **Branch:** `alt/maggi-m21-practice` (from `origin/claude/design6` `ca97d056`)
- **Files changed:**
  - `worker/feedback.mjs`
  - `.github/workflows/practice-deploy.yml`
  - `experiments/feedback-worker-test.mjs`
- **What I'd need to know that you haven't told me:** Nothing missing.

## Changes

1. **`worker/feedback.mjs`:**
   - In `api()`: when `env.PRACTICE === '1'` on `/api/feedback` or `/api/count`, `POST` immediately returns `200 {"practice":true}` (before origin check, Turnstile, or D1) and non-`POST` still returns `405 Method Not Allowed`.
   - In `scheduled()`: immediately returns when `env.PRACTICE === '1'` without touching `env.DB`.
2. **`.github/workflows/practice-deploy.yml`:**
   - Adds `PRACTICE = "1"` under `[vars]` in `wrangler.practice.toml` (and passes `--var PRACTICE:1` on `wrangler deploy`).
   - Strips the `[[d1_databases]]` block (`binding = "DB"` / `nastyplot-feedback`) from `wrangler.practice.toml` so the practice Worker does not even bind the production D1 database.
   - Verifies with `grep` that `routes` and `d1_databases` are absent and `PRACTICE = "1"` is present before deploying.

## Generated `wrangler.practice.toml` diff (`diff -u wrangler.toml wrangler.practice.toml`)

```diff
--- wrangler.toml
+++ wrangler.practice.toml
@@ -1,22 +1,22 @@
-name = "nastyplot"
+name = "nastyplot-practice"
 main = "worker/feedback.mjs"
 compatibility_date = "2026-11-24"
-workers_dev = false
+workers_dev = true
 preview_urls = false
-routes = [{ pattern = "nastyplot.org", custom_domain = true }]

 [vars]
+PRACTICE = "1"
 REQUIRE_ORIGIN = "1"

 [assets]
-directory = "./app/dist"
+directory = "./site"
...
-[triggers]
-crons = ["17 7 * * *"]

-[[d1_databases]]
-binding = "DB"
-database_name = "nastyplot-feedback"
-database_id = "6a292fdc-4a06-4871-966a-0db608333206" # created by Sim + Dos, Nov 25 (an id, not a secret)
```

## Fail-first proof & local checks

- **Before fix (`ca97d056` with M21 checks added):**
  - `node experiments/feedback-worker-test.mjs` → exit 1, `4 FAILED` (`M21-practice-feedback-200-no-d1`, `M21-practice-count-200-no-d1`, `M21-practice-scheduled-no-d1`, `M21-practice-yml-sets-var-and-strips-d1`)
- **After fix:**
  - `node --check worker/feedback.mjs` → exit 0
  - `node experiments/feedback-worker-test.mjs` → exit 0, `ALL PASSED`
  - `node experiments/feedback-guard-test.mjs` → exit 0, `ALL PASSED (44)`

## Not checked
- Live Cloudflare practice deploy (`workflow_dispatch` on `practice-deploy.yml`; no Cloudflare resources created or modified; pushed with `[skip ci]` per HH's 8:32 PM rule).
