# Launch-Day One-Page Runbook — Tue Dec 1, 2026 (10:00 AM ET)

- **Target:** `https://nastyplot.org` (Cloudflare Workers static assets + feedback/count Worker; `.github/workflows/deploy.yml:2-3`).
- **Pre-launch hold:** Do **not** set `DEPLOY_ENABLED=true` before Tue Dec 1, 10:00 AM ET (`docs/rebuild/dos-github-launch-prompt.md`).
- *(Google Search Console steps: `dos-github-launch-prompt.md` (this folder) and step 5 below.)*

## Who Does What

| Role | Responsibilities on Launch Day |
|---|---|
| **Sim** | Gives the 10:00 AM ET go; stays with Dos during GitHub variable flip (`dos-github-launch-prompt.md`); approves any manual rollback or DNS step; submits `sitemap.xml` in Google Search Console as nastyplotgaming (ownership already verified Sun Nov 29; keep the DNS TXT record). |
| **Dos** | Sets `DEPLOY_ENABLED = true` in GitHub Actions Variables (`dos-github-launch-prompt.md`); no DNS step on Tuesday (the Search Console TXT record was added Sun Nov 29; leave it in place). |
| **HH** | Confirms `main` / `live` green before 10 AM; watches `Promote to live` → `Deploy nastyplot.org`; runs `experiments/deploy-smoke.mjs https://nastyplot.org`; checks pages on phone & desktop; walks Sim/Dos through GSC + `sitemap.xml` (`dos-github-launch-prompt.md`); leads rollback if anything fails. |

---

## 10:00 AM ET Steps — In Exact Order

### Step 1 — Sim gives the go (Sim's switch); Dos flips `DEPLOY_ENABLED = true` in Claude in Chrome (never Claude's built-in browser)
1. Open GitHub `theresearchmode-glitch/pokelair-data` → **Settings → Secrets and variables → Actions** (`dos-github-launch-prompt.md`).
2. **Secrets tab:** Confirm `CLOUDFLARE_API_TOKEN` and `NP_PID_KEY` (or `THE_NP_PID_KEY`) exist — **names only, never print/screenshot values** (`dos-github-launch-prompt.md`; deploy.yml uses only `CLOUDFLARE_API_TOKEN`, the PID key is for other workflows).
3. **Variables tab:** Confirm `CLOUDFLARE_ACCOUNT_ID` and `CF_ANALYTICS_TOKEN` are present (`dos-github-launch-prompt.md`; `deploy.yml:7`).
4. Create/edit repository variable **`DEPLOY_ENABLED`** to exact value **`true`** (lowercase, no spaces/quotes; was missing as of Sun Nov 29 (Dos's rehearsal), so use **New repository variable**; `dos-github-launch-prompt.md`; `deploy.yml:4,27`).
5. **Do NOT change `FAST_DATA`** at 10 AM. It goes on only on the Reg M-D night, after the Dec 2 patch is on main (`md-start-night-plan.md`, THE NIGHT ORDER step 5).
6. Dos reports exact save time + timezone to HH (`dos-github-launch-prompt.md`).

### Step 2 — Watch `Promote to live` → `Deploy nastyplot.org` (HH)
1. **Trigger:** `Promote to live` runs after `Test NastyPlot page` completes `success` on `main` (`promote.yml:8-16`) and fast-forwards `live` only forward (`promote.yml:24-32`).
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

### Step 5 — Google Search Console: submit the sitemap (Sim)
**Verification is ALREADY DONE (Sun Nov 29, about 7:40 AM ET, Dos in Claude in Chrome, Sim's go):** domain property `nastyplot.org`
in the **nastyplotgaming** Google account, verified by a TXT record `google-site-verification=...` in Cloudflare DNS (checked by HH:
Google's public DNS returns it). **Keep that TXT record: removing it loses verification.** On Tuesday only step 3's sitemap part is left:
switch Chrome to nastyplotgaming, open Search Console -> nastyplot.org -> Sitemaps, submit `https://nastyplot.org/sitemap.xml`
(after the first deploy, when the address answers). Steps 1-2 below are kept for the record.

1. Sim switches Chrome to the **nastyplotgaming** Google account (Sim, Sun Nov 29: it owns the property; Chrome opens in another
   account), opens Google Search Console and adds domain property `nastyplot.org`.
2. Dos adds the GSC DNS TXT record in Cloudflare DNS for `nastyplot.org` (`dos-github-launch-prompt.md`, "What happens after").
3. Sim clicks **Verify**, then goes to **Sitemaps** and submits `https://nastyplot.org/sitemap.xml` (matches `robots.txt` declared in `app/build.mjs:295`).

---

## If Any Step Fails (Fallback & Rollback)

| Failure | Immediate Action |
|---|---|
| `CLOUDFLARE_API_TOKEN` missing (`deploy.yml:63` stops at once) or `CLOUDFLARE_ACCOUNT_ID` missing (fails later, inside wrangler) | Do **not** retry until Dos adds the missing secret/variable in GitHub Actions settings (`dos-github-launch-prompt.md`). |
| `Promote to live` skipped (`live is already at a newer tested commit`, `promote.yml:32`) | Expected if `live` is already ahead; verify `live` SHA, then run `Deploy nastyplot.org` via `workflow_dispatch` (`deploy.yml:14-19`). |
| `Deploy` step fails before smoke test (`deploy.yml:58-67`) | Site stays on previous live Worker version; inspect workflow log (e.g., D1 or wrangler error), fix on a branch, and re-run only after tests pass. |
| Built-in smoke test fails (`deploy.yml:68-81`) | Workflow **auto-rolls back** via `wrangler rollback` (`deploy.yml:81`). Confirm rollback succeeded in the log; if needed, run manual rollback below. |
| `deploy-smoke.mjs https://nastyplot.org` fails OR visual bug spotted live | **Manual rollback:** GitHub → **Actions → Deploy nastyplot.org → Run workflow → check `rollback = true`** (`deploy.yml:7-8,16-19,38-42`), or locally `npx wrangler@4.45.0 rollback --name nastyplot -y` (`deploy.yml:8,42`). Optionally set `DEPLOY_ENABLED = false` to pause further deploys until fixed (`deploy.yml:3-4,27`). |
| GSC DNS verification fails | Wait 5–10 min for TXT propagation and click Verify again; confirm TXT record is on apex `nastyplot.org` with no extra quotes. |
