# Launch-Day One-Page Runbook — Tue Dec 1, 2026 (10:00 AM ET)

- **Target:** `https://nastyplot.org` (Cloudflare Workers static assets + feedback/count Worker; `.github/workflows/deploy.yml:2-3`).
- **Pre-launch hold:** Do **not** set `DEPLOY_ENABLED=true` before Tue Dec 1, 10:00 AM ET (`docs/rebuild/dos-github-launch-prompt.md:1-2`).
- *(Source note: `docs/rebuild/sim-launch-steps.md` was not present on `origin/claude/design6` `0b283883` or `origin/main`; Google Search Console step 5 is cited from `dos-github-launch-prompt.md:28-29`.)*

## Who Does What

| Role | Responsibilities on Launch Day |
|---|---|
| **Sim** | Gives the 10:00 AM ET go; stays with Dos during GitHub variable flip (`dos-github-launch-prompt.md:7`); approves any manual rollback or DNS step; verifies Google Search Console ownership (`dos-github-launch-prompt.md:28-29`). |
| **Dos** | Sets `DEPLOY_ENABLED = true` in GitHub Actions Variables (`dos-github-launch-prompt.md:10-18`); adds the Cloudflare DNS TXT verification record for Google Search Console (`dos-github-launch-prompt.md:29`). |
| **HH** | Confirms `main` / `live` green before 10 AM; watches `Promote to live` → `Deploy nastyplot.org`; runs `experiments/deploy-smoke.mjs https://nastyplot.org`; checks pages on phone & desktop; walks Sim/Dos through GSC + `sitemap.xml` (`dos-github-launch-prompt.md:28-29`); leads rollback if anything fails. |

---

## 10:00 AM ET Steps — In Exact Order

### Step 1 — Dos flips `DEPLOY_ENABLED = true` (Sim watching)
1. Open GitHub `theresearchmode-glitch/pokelair-data` → **Settings → Secrets and variables → Actions** (`dos-github-launch-prompt.md:7-10`).
2. **Secrets tab:** Confirm `CLOUDFLARE_API_TOKEN` and `NP_PID_KEY` (or `THE_NP_PID_KEY`) exist — **names only, never print/screenshot values** (`dos-github-launch-prompt.md:8,11`; `deploy.yml:6`).
3. **Variables tab:** Confirm `CLOUDFLARE_ACCOUNT_ID` and `CF_ANALYTICS_TOKEN` are present (`dos-github-launch-prompt.md:12-13`; `deploy.yml:7`).
4. Create/edit repository variable **`DEPLOY_ENABLED`** to exact value **`true`** (lowercase, no spaces/quotes; was missing as of Nov 28, so use **New repository variable**; `dos-github-launch-prompt.md:3,15-16`; `deploy.yml:4,27`).
5. **Do NOT change `FAST_DATA`** at 10 AM (that's for Dec 1 night before Reg M-D; `dos-github-launch-prompt.md:17`; `docs/rebuild/runbook-dec2.md:13`).
6. Dos reports exact save time + timezone to HH (`dos-github-launch-prompt.md:18,28`).

### Step 2 — Watch `Promote to live` → `Deploy nastyplot.org` (HH)
1. **Trigger:** `Promote to live` runs after `Test NastyPlot page` completes `success` on `main` (`promote.yml:8-16`) and fast-forwards `live` only forward (`promote.yml:27-31`).
2. `Deploy nastyplot.org` triggers automatically on `Promote to live` `completed` + `success` on `main` when `vars.DEPLOY_ENABLED == 'true'` (`deploy.yml:10-13,27`). If `live` is already at the latest tested commit and no new push is queued, trigger **Actions → Deploy nastyplot.org → Run workflow** (`rollback = false`; `deploy.yml:14-19,27`).
3. **What the deploy job runs (`deploy.yml:36-67`):**
   - Installs `wrangler@4.45.0` without the Cloudflare token (`deploy.yml:36-37`).
   - Checks out `ref: live` (`deploy.yml:43-46`) and builds clean `site/` via `node public-site.mjs site` (`deploy.yml:51-57`).
   - Applies idempotent D1 schema `worker/schema.sql` to `nastyplot-feedback` (`deploy.yml:65-66`) and deploys with `wrangler deploy -c wrangler.deploy.toml` (`deploy.yml:67`).

### Step 3 — Built-in Deploy Smoke Test & Auto-Rollback (Automatic; HH watches)
After a 20-second wait (`deploy.yml:73`), `deploy.yml:74-81` checks 5 endpoints on `https://nastyplot.org`:
1. `/` → HTTP `200` containing `NastyPlot` (`deploy.yml:76`).
2. `/pokemon/garchomp` → HTTP `200` containing `Garchomp in Pokémon Champions` (`deploy.yml:77`).
3. `/data/model.json` → HTTP `200` containing `{` (`deploy.yml:78`).
4. `/this-page-does-not-exist` → HTTP `404` containing `noindex` (`deploy.yml:79`).
5. `/v2.js.map` → HTTP `404` (confirms no source map leaked; `deploy.yml:80`).
- **Auto-rollback:** If **any** of the 5 checks fails, the workflow immediately runs `$WR rollback --name nastyplot --message "smoke test failed" -y` and exits `1` (`deploy.yml:81`).

### Step 4 — Full Read-Only Live Smoke Test (HH)
Once `Deploy nastyplot.org` is green, HH runs the full browser smoke test against the live domain (read-only; never submits forms; `experiments/deploy-smoke.mjs:2,7`):
```bash
node experiments/deploy-smoke.mjs https://nastyplot.org
```
- **Checks (`experiments/deploy-smoke.mjs:10-21`):** `/robots.txt` (`200`, allows `/`, names `sitemap.xml`), `/404` (`404` + `noindex`), `/sitemap.xml` (`200`), every URL in `sitemap.xml` (`200`, unique `<title>`, matching canonical, 0 `pageerror`, 0 failed same-site requests, real first screen within 5s), `/pokemon/garchomp` H1 + ability info sheet, and `/team` cold-open Import/Why/More sheets. Expect `deploy-smoke: ALL PASSED` (exit `0`; `experiments/deploy-smoke.mjs:23`).

### Step 5 — Google Search Console Verification & Sitemap Submit (Sim + Dos + HH)
1. Sim opens Google Search Console and adds domain property `nastyplot.org` (`dos-github-launch-prompt.md:28-29`).
2. Dos adds the GSC DNS TXT record in Cloudflare DNS for `nastyplot.org` (`dos-github-launch-prompt.md:29`).
3. Sim clicks **Verify**, then goes to **Sitemaps** and submits `https://nastyplot.org/sitemap.xml` (matches `robots.txt` declared in `app/build.mjs:295`).

---

## If Any Step Fails (Fallback & Rollback)

| Failure | Immediate Action |
|---|---|
| `CLOUDFLARE_API_TOKEN` or `CLOUDFLARE_ACCOUNT_ID` missing (`deploy.yml:63`) | Do **not** retry until Dos adds the missing secret/variable in GitHub Actions settings (`dos-github-launch-prompt.md:10-14`). |
| `Promote to live` skipped (`live is already at a newer tested commit`, `promote.yml:28-29`) | Expected if `live` is already ahead; verify `live` SHA, then run `Deploy nastyplot.org` via `workflow_dispatch` (`deploy.yml:14-19`). |
| `Deploy` step fails before smoke test (`deploy.yml:58-67`) | Site stays on previous live Worker version; inspect workflow log (e.g., D1 or wrangler error), fix on a branch, and re-run only after tests pass. |
| Built-in smoke test fails (`deploy.yml:68-81`) | Workflow **auto-rolls back** via `wrangler rollback` (`deploy.yml:81`). Confirm rollback succeeded in the log; if needed, run manual rollback below. |
| `deploy-smoke.mjs https://nastyplot.org` fails OR visual bug spotted live | **Manual rollback:** GitHub → **Actions → Deploy nastyplot.org → Run workflow → check `rollback = true`** (`deploy.yml:7-8,16-19,38-42`), or locally `npx wrangler@4.45.0 rollback --name nastyplot -y` (`deploy.yml:8,42`). Optionally set `DEPLOY_ENABLED = false` to pause further deploys until fixed (`deploy.yml:3-4,27`). |
| GSC DNS verification fails | Wait 5–10 min for TXT propagation and click Verify again; confirm TXT record is on apex `nastyplot.org` with no extra quotes. |
