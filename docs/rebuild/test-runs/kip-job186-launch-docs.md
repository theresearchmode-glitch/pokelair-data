# Kip Job 186 — Freshness Check of Launch Docs

- **Date / time:** Sun Nov 29, 10:55 AM EST 2026 (`TZ=America/New_York date`)
- **Files checked (`checked`):**
  - `docs/rebuild/dos-github-launch-prompt.md` on `origin/alt/hh-batch8` (`3a45675eb`, file commit `556c7ec32`; same on `origin/claude/design6` `fa37317d2` and `origin/alt/hh-homescreen` `b2a752478`). *(Note: `origin/alt/t3-pending` `2db1faee9` still holds an older `a06019b2b` copy of this file.)*
  - `docs/rebuild/launch-day-runbook-dec1.md` on `origin/alt/hh-batch8` (`3a45675eb`, file commit `556c7ec32`; same on `origin/claude/design6` and `origin/alt/hh-homescreen`; not present on `origin/alt/t3-pending`).
- **Source of truth (`checked`):** `origin/alt/t3-pending:CLAUDE.md` (`2db1faee9`, lines 6, 9, 11, 94–95) and `origin/alt/t3-pending:docs/rebuild/decisions.md` (`2db1faee9`, Sun Nov 29 `7:30 AM`, `7:35 AM`, `7:41 AM`).

---

## Summary of Standing Checks (`checked`)

| Check | `dos-github-launch-prompt.md` | `launch-day-runbook-dec1.md` |
|---|---|---|
| Launch Tue Dec 1, 10:00 AM ET | **OK** (`:1-2`) | **OK** (`:1, 4, 17`) |
| Reg M-D 9:00 PM ET / `FAST_DATA` only on Reg M-D night | **OK** (`:19-20`; time `9 PM ET` not stated) | **OK** (`:24`; time `9 PM ET` not stated) |
| Claude in Chrome (never built-in browser) in first lines | **OK** (`:8-9`) | **Partial** (`:19` says `Claude in Chrome`, omits `never built-in browser`) |
| Search Console already verified by `nastyplotgaming` (keep TXT), sitemap only Tuesday | **STALE / self-contradictory** (`:33-35`) | **STALE** (`:11, 12, 58-61, 74`) |
| `DEPLOY_ENABLED` is Sim's switch; publishes nothing alone | **OK** (`:1-2, 17-18, 25`) | **OK** (`:11, 19, 23, 28-29`) |
| Worker, not Pages | **OK** (`:29-30`) | **OK** (`:3, 33, 42, 71, 73`) |
| Any step asking Sim/Dos to type a secret into chat? | **None — PASS** (`:10, 13-15`) | **None — PASS** (`:21-22`) |

---

## Stale / Contradictory Lines to Fix (`checked`)

### 1. `docs/rebuild/dos-github-launch-prompt.md`

| File:line | Current quote | What it should say | Source |
|---|---|---|---|
| `dos-github-launch-prompt.md:33-35` | `(launch-day-runbook-dec1.md step 5: verification already done Sun Nov 29, only the sitemap is left). Search Console is owned by the nastyplotgaming Google account (Sim, Sun Nov 29): Chrome opens in a different account, so switch Chrome to nastyplotgaming BEFORE "Add a website". Dos adds the TXT record in Cloudflare DNS.` | Self-contradictory: line 33 says verification is already done, then lines 34–35 still say `BEFORE "Add a website"` and `Dos adds the TXT record in Cloudflare DNS`. Should say: verification and the Cloudflare DNS TXT record are already done (Sun Nov 29; keep that TXT record). On Tuesday after the first deploy, switch Chrome to `nastyplotgaming`, open Search Console → `nastyplot.org` → **Sitemaps**, and submit `https://nastyplot.org/sitemap.xml`. | `origin/alt/t3-pending:docs/rebuild/decisions.md` (Sun Nov 29 `7:41 AM`); `launch-day-runbook-dec1.md:52-56` |
| `dos-github-launch-prompt.md:4` *(minor)* | `Secrets: CLOUDFLARE_API_TOKEN and THE_NP_PID_KEY present; variable CLOUDFLARE_ACCOUNT_ID present.` | Does not state the rehearsed status of `CF_ANALYTICS_TOKEN` even though line 15 asks Dos to check `CF_ANALYTICS_TOKEN (say "present")`. Add `CF_ANALYTICS_TOKEN` status from Dos's Sun Nov 29 rehearsal (or note it is optional if absent). | `dos-github-launch-prompt.md:4` vs `:14-15` |
| *(branch drift)* `origin/alt/t3-pending:docs/rebuild/dos-github-launch-prompt.md` | Still at older commit `a06019b2b` (pre-Sun-Nov-29 rehearsal, pre-Rule 30, pre-GSC verification). | Sync/use `556c7ec32` (from `hh-batch8`/`claude/design6`) + the fix to `:33-35` above. | `git log -1 origin/alt/t3-pending -- docs/rebuild/dos-github-launch-prompt.md` |

### 2. `docs/rebuild/launch-day-runbook-dec1.md`

| File:line | Current quote | What it should say | Source |
|---|---|---|---|
| `launch-day-runbook-dec1.md:11` | `... verifies Google Search Console ownership (dos-github-launch-prompt.md).` | `... submits sitemap.xml in Google Search Console (nastyplotgaming account; ownership already verified Sun Nov 29 — keep the DNS TXT record).` | `origin/alt/t3-pending:docs/rebuild/decisions.md` (Sun Nov 29 `7:41 AM`); `launch-day-runbook-dec1.md:52-56` |
| `launch-day-runbook-dec1.md:12` | `... adds the Cloudflare DNS TXT verification record for Google Search Console (dos-github-launch-prompt.md, "What happens after").` | Remove the Tuesday DNS TXT task (already added Sun Nov 29 ~7:40 AM ET; note: do not remove the existing TXT record). | `origin/alt/t3-pending:docs/rebuild/decisions.md` (Sun Nov 29 `7:41 AM`); `launch-day-runbook-dec1.md:52-54` |
| `launch-day-runbook-dec1.md:19` *(minor)* | `### Step 1 — Sim gives the go (Sim's switch); Dos flips DEPLOY_ENABLED = true in Claude in Chrome` | Add `(never Claude's built-in browser)` right next to `Claude in Chrome` to match Rule 30 verbatim. | `origin/alt/t3-pending:CLAUDE.md:94-95` (rule 30) |
| `launch-day-runbook-dec1.md:23` *(minor)* | `was missing as of Nov 28, so use New repository variable` | `was missing as of Sun Nov 29, so use New repository variable` (re-checked by Dos Sun Nov 29). | `dos-github-launch-prompt.md:3` |
| `launch-day-runbook-dec1.md:24` *(minor)* | `It goes on only on the Reg M-D night, after the Dec 2 patch is on main` | Add `Reg M-D starts Tue Dec 1, 9:00 PM ET` so "the Reg M-D night" has its exact clock time. | `origin/alt/t3-pending:CLAUDE.md:9` |
| `launch-day-runbook-dec1.md:58-61` | `1. Sim switches Chrome to the nastyplotgaming Google account ..., opens Google Search Console and adds domain property nastyplot.org.` / `2. Dos adds the GSC DNS TXT record in Cloudflare DNS ...` / `3. Sim clicks Verify, then goes to Sitemaps and submits https://nastyplot.org/sitemap.xml` | Line 56 says steps 1–2 are kept for the record, but line 61 still tells Sim to click **Verify** (already done Sun Nov 29) and lines 58–60 still read like active Tuesday steps. Replace with one active Tuesday step (switch Chrome to `nastyplotgaming` → open `nastyplot.org` → **Sitemaps** → submit `https://nastyplot.org/sitemap.xml` after first deploy), and label steps 1–2 + **Verify** explicitly `DONE Sun Nov 29`. | `origin/alt/t3-pending:docs/rebuild/decisions.md` (Sun Nov 29 `7:41 AM`); `launch-day-runbook-dec1.md:52-56` |
| `launch-day-runbook-dec1.md:74` | `\| GSC DNS verification fails \| Wait 5–10 min for TXT propagation and click Verify again; confirm TXT record is on apex nastyplot.org with no extra quotes. \|` | Verification is already done Sun Nov 29. Replace with a Tuesday sitemap failure row: confirm `https://nastyplot.org/sitemap.xml` returns `200` after first deploy and Chrome is signed into `nastyplotgaming`; never delete the existing `google-site-verification` TXT record. | `origin/alt/t3-pending:docs/rebuild/decisions.md` (Sun Nov 29 `7:41 AM`) |

---

## Secrets-in-Chat Audit (`checked`)

- **`dos-github-launch-prompt.md`:** **0 violations.** Line 10 explicitly forbids pasting, printing, or screenshotting any secret's value; line 13 checks secret names only (`yes/no`); lines 14–15 explicitly instruct Dos to say `"present"` without typing `CLOUDFLARE_ACCOUNT_ID` or `CF_ANALYTICS_TOKEN`.
- **`launch-day-runbook-dec1.md`:** **0 violations.** Line 21 explicitly says `names only, never print/screenshot values`; no step asks Sim or Dos to paste any secret or token into chat.
