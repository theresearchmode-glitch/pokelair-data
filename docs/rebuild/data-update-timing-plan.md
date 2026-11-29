# Daily Data Update Timing Plan (After Launch)

- **Written:** Sun Nov 29, 8:01 AM EST (`TZ=America/New_York date`) — Kip Job 171
- **Scope:** Plan only. **After launch only; nothing changes before Tue Dec 1.** No workflow or Worker files edited.
- **Files inspected (`origin/main`):** `.github/workflows/update.yml`, `wrangler.toml`, `health.mjs`

---

## 1. Evidence: GitHub `schedule` Delays on `update.yml`

**Checked via GitHub API** (`gh api 'repos/theresearchmode-glitch/pokelair-data/actions/workflows/update.yml/runs?event=schedule&per_page=15'`):

### Last 10 scheduled runs (`event=schedule`)

| # | Run ID | `created_at` (UTC) | `created_at` (ET, EST) | Conclusion | Which cron slot (inferred from `update.yml:4,8,20`) |
|---|---|---|---|---|---|
| 1 | `46213666090` | `2026-11-29T01:59:25Z` | Sat Nov 28, 8:59 PM | `skipped` | `7 1,5,13,17,21` (`01:07Z` slot, ~52 min late; `05:07Z` and `09:07Z` had still not started by `12:43Z`) |
| 2 | `46188669335` | `2026-11-28T20:52:41Z` | Sat Nov 28, 3:52 PM | `skipped` | `7 1,5,13,17,21` (`17:07Z` slot, ~3 h 45 m late; before `21:07Z`) |
| 3 | `46170642997` | `2026-11-28T17:28:20Z` | Sat Nov 28, 12:28 PM | `success` | **`7 9 * * *` (`09:07Z` daily slot, +8 h 21 m late)** |
| 4 | `46127850702` | `2026-11-28T08:52:50Z` | Sat Nov 28, 3:52 AM | `skipped` | `7 1,5,13,17,21` (`05:07Z` slot, ~3 h 45 m late; before `09:07Z`) |
| 5 | `46073377747` | `2026-11-27T21:55:21Z` | Fri Nov 27, 4:55 PM | `skipped` | `7 1,5,13,17,21` (`21:07Z` or delayed `17:07Z` slot) |
| 6 | `46052324584` | `2026-11-27T18:49:46Z` | Fri Nov 27, 1:49 PM | `success` | **`7 9 * * *` (`09:07Z` daily slot, +9 h 42 m late)** |
| 7 | `45975389990` | `2026-11-27T09:38:28Z` | Fri Nov 27, 4:38 AM | `skipped` | `7 1,5,13,17,21` (`05:07Z` slot, ~4 h 31 m late) |
| 8 | `45903725011` | `2026-11-26T22:16:33Z` | Thu Nov 26, 5:16 PM | `skipped` | `7 1,5,13,17,21` (`21:07Z` or delayed `17:07Z` slot) |
| 9 | `45879849803` | `2026-11-26T18:56:35Z` | Thu Nov 26, 1:56 PM | `success` | **`7 9 * * *` (`09:07Z` daily slot, +9 h 49 m late)** |
| 10 | `45792216094` | `2026-11-26T09:27:58Z` | Thu Nov 26, 4:27 AM | `skipped` | `7 1,5,13,17,21` (`05:07Z` slot, ~4 h 21 m late) |

*(Earlier context from the same API query: Wed Nov 25 `45592456635` ran at `10:10:44Z` (+1 h 03 m) and Tue Nov 24 `45371777707` ran at `10:07:46Z` (+1 h 00 m). Manual `workflow_dispatch` runs checked via `?event=workflow_dispatch&per_page=5` started immediately, including Sun Nov 29 `46263752129` at `2026-11-29T12:43:24Z` and Sat Nov 28 `46144725934` at `2026-11-28T12:27:12Z`.)*

### What the evidence shows

1. **The `09:07 UTC` daily slot slipped from ~1 h late (Nov 24–25) to 8–10 h late (Nov 26–28)**, and had still not fired by `12:43Z` on Sun Nov 29.
2. **Why extra slots didn't help:** `.github/workflows/update.yml:20` skips every non-`7 9 * * *` schedule run unless `vars.FAST_DATA == '1'`. On Nov 26, 27, and 28, a `7 1,5,13,17,21` run actually fired around `08:52–09:38Z` (nearly on time for the morning window!) and exited `skipped`, while the `7 9 * * *` slot didn't arrive until `17:28–18:56Z`.
3. **GitHub's scheduler can also delay/drop *all* slots together:** On Sun Nov 29, after `01:59Z`, neither `05:07Z` nor `09:07Z` had fired by `12:43Z`. So relying solely on GitHub `schedule` cannot guarantee a fixed arrival time.

---

## 2. Options (After Launch)

### Option A — Catch-up inside `update.yml` (let later GitHub cron slots run if today's `out/` data is still missing)

- **How it works:** Relax `.github/workflows/update.yml:20` so the `7 1,5,13,17,21 * * *` slots also enter the job (or a tiny 10-second check step after checkout). When `github.event_name == 'schedule'` and `vars.FAST_DATA != '1'`:
  - Check whether today's UTC date (`date -u +%F`) is already present in `out/` (e.g., `out/events.json` `updated` or `out/model.json` stamp) AND whether the current UTC hour is past the daily target (e.g., `>= 09`).
  - If today's data is already committed, exit `0` immediately; if missing, run the full update.
- **Pros:** Zero new infrastructure, zero new secrets, zero external accounts. Immediately rescues days like Nov 26–28 when another cron slot fired around `09:00–13:00Z`. Also prevents double runs if two slots fire on the same day.
- **Risks:**
  - **Still depends on GitHub's `schedule` queue.** On a day like Sun Nov 29 (no scheduled run between `01:59Z` and `12:43Z`), even catch-up slots can be hours late or dropped.
  - Adds ~4–5 short (~15 s) checkout-and-exit runs per day when `FAST_DATA` is off (negligible minutes on a public repo, slightly noisier Actions history).
  - Must be careful which `out/` file's date is checked: if a partial run skipped `update.mjs`, checking only one file could either falsely think today is done or re-run unnecessarily (checking a dedicated stamp written at the end of `update.yml`, or `out/events.json` + `out/model.json`, avoids this).

### Option B — External cron trigger from NastyPlot's existing Cloudflare Worker (`wrangler.toml` → GitHub `workflow_dispatch`)

- **How it works:** NastyPlot already runs a Cloudflare Worker with a Cron Trigger (`wrangler.toml:55-56`: `crons = ["17 7 * * *"]` for 180-day feedback cleanup in `worker/feedback.mjs`). Add a second cron expression (e.g. `"7 9 * * *"`) handled in `scheduled()`:
  - Call `POST https://api.github.com/repos/theresearchmode-glitch/pokelair-data/actions/workflows/update.yml/dispatches` with `{"ref":"main"}` using a fine-grained GitHub PAT stored as a Cloudflare Worker secret (`GH_DISPATCH_TOKEN`, scoped **only** to `Actions: Read and write` on `pokelair-data`, no code/contents write).
  - Existing `concurrency: group: update-data, cancel-in-progress: false` (`update.yml:14-16`) already prevents overlapping runs.
- **Pros:**
  - **Completely independent of GitHub's `schedule` queue.** Cloudflare Cron Triggers fire within seconds of the scheduled minute, and `workflow_dispatch` runs start immediately on GitHub (confirmed by HH's manual runs `46263752129` and `46144725934`).
  - Reuses infrastructure NastyPlot already owns and deploys (no new vendor or third-party cron service).
- **Risks:**
  - **One new secret to manage (`GH_DISPATCH_TOKEN`):** Fine-grained GitHub PATs expire (max 1 year), so an expired token silently stops triggers unless rotated on a reminder (or paired with a fallback/alarm).
  - **Coupled to `nastyplot` Worker deploys:** A bad Worker deploy or rollback touches the trigger too (mitigated by keeping GitHub's `7 9 * * *` cron as backup, or putting the trigger in a separate tiny Worker).
  - **Double-run risk** if both Cloudflare (`workflow_dispatch`) and GitHub (`7 9 * * *` 9 hours later) run on the same day — easily prevented by pairing with Option A's "skip if today's data already landed" check on `schedule` runs.

### Option C — Watchdog / deadline alarm (check by a cutoff time, e.g. `11:00 UTC` / 6:00 AM ET)

- **How it works:** A lightweight scheduled check at `11:00 UTC` inspects whether a `Limitless data YYYY-MM-DD` commit (or today's `out/` stamp) has landed on `main`. If missing, it either:
  - **(C1, alert-only):** opens/updates the `"Daily data problem"` GitHub issue (which emails the repo owner) so a human clicks **Run workflow**; or
  - **(C2, auto-heal):** dispatches `update.yml` via `workflow_dispatch` (which converges on Option B if hosted on Cloudflare).
- **Pros:** Minimal blast radius for C1 (never triggers extra runs); guarantees a missed day is noticed the same morning instead of waiting for `health.mjs`'s 2-day limit (`health.mjs:5-6`).
- **Risks:**
  - If the watchdog itself runs on GitHub Actions `schedule`, it suffers from the **same** GitHub cron delay it is trying to catch.
  - C1 (alert-only) still requires a human to wake up and click **Run workflow** manually.

---

## 3. Recommendation

**Pair Option B (Cloudflare Worker Cron Trigger → `workflow_dispatch`) with Option A's freshness guard inside `update.yml` — implemented after launch (once Dec 1 launch and the Reg M-D switch settle).**

1. **Primary trigger (Option B):** Add `"7 9 * * *"` to Cloudflare Workers Cron Triggers (either on `nastyplot` or a tiny standalone trigger Worker) calling GitHub's `workflow_dispatch` API with a least-privilege fine-grained PAT (`Actions: Read and write` on `pokelair-data` only). Data then starts reliably at `09:07 UTC` (4:07 AM ET) and finishes well before morning visitors arrive.
2. **Backup + no-double-work guard (Option A):** Keep `.github/workflows/update.yml`'s `7 9 * * *` cron as a free fallback if the Cloudflare token ever expires, and add a 5-line step at the top of `update.yml` so `event_name == 'schedule'` (when `FAST_DATA != '1'`) exits `0` immediately if today's UTC data commit has already landed. Manual `workflow_dispatch` runs always run unconditionally.
3. **Optional safety net (Option C2):** Add a second Cloudflare cron 3 hours later (e.g. `"7 12 * * *"`) that checks `GET .../actions/workflows/update.yml/runs?created=>=YYYY-MM-DD` and dispatches once if no `success`/`in_progress` run exists yet for today.
4. **Before Dec 1:** Change nothing. Keep HH's manual `workflow_dispatch` fallback if the morning run hasn't started by ~7:30 AM ET.
