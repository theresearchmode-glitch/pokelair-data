# Kip Job 165 — Exact Before/After Doc Drafts (Job 164's 5 Disagreements) + `sim-launch-steps.md` Draft

- **Date:** Sun Nov 29, 2026, 7:10 AM EST (`TZ=America/New_York date`)
- **Rule followed:** Drafts only on `alt/gemini-job165`; no existing doc or `CLAUDE.md` was modified. HH applies each change.

---

## Part 1 — Exact Before/After Pairs for the 5 Job 164 Disagreements

### Disagreement 1 — `docs/rebuild/dos-github-launch-prompt.md`, lines 24–27 (stale 7:30 AM / 7 PM Sat text)
- **Deciding source:** `decisions.md` (Sat Nov 28, `7:34 PM` / `7:34 AM` & `8:11 PM` & `8:39 PM`):
  - `7:34 AM`: `"Sim (7:33 AM): never mind tonight; live is still tomorrow (Sun Nov 29 evening)."`
  - `8:11 PM`: `"Launch moved to Dec 1 (was Sun Nov 29 evening)."`
  - `8:39 PM`: `"Sim: launch Tue Dec 1 at 10 AM Eastern (HH's recommendation: ~11 h before Reg M-D starts at 9 PM)."`
- **Old text (`docs/rebuild/dos-github-launch-prompt.md:24-27`):**
```markdown
- **Timing:** today's data update (started by HH at 7:30 AM) will finish, pass its tests and Promote in about 1-2 hours. If
  DEPLOY_ENABLED is already true by then, the site goes live THEN (with today's code, before the herd and the new tools). If you
  want it exactly at 7 PM, flip it at 7 PM, or flip it now and accept an earlier quiet start: either is safe; the herd and the
  tools then arrive with the evening merge (each tested update deploys by itself).
```
- **New text:**
```markdown
- **Timing:** flip `DEPLOY_ENABLED` to `true` at **Tue Dec 1, 10:00 AM Eastern** (with Sim's go). If `live` is already at the latest tested commit and no new push is queued, HH triggers **Actions → Deploy nastyplot.org → Run workflow** (`rollback = false`) so the site publishes immediately.
```
- *(Also note: `docs/rebuild/dos-github-launch-prompt.md` is currently on `origin/claude/design6` and `origin/alt/t3-pending`, not yet on `origin/main`; it will land on `main` with the `design6` merge.)*

---

### Disagreement 2 — `CLAUDE.md`, lines 6–7 on `origin/alt/t3-pending` (duplicate leftover `summary at 10 PM Sun.` line; also sync `origin/main:CLAUDE.md` on merge)
- **Deciding source:** `decisions.md` (Sat Nov 28, `8:11 PM` & `8:39 PM`):
  - `8:11 PM`: `"Launch moved to Dec 1 (was Sun Nov 29 evening). 1 helper beside HH. HH has full authority until launch ('go according to what you see is best')."`
  - `8:39 PM`: `"Sim: launch Tue Dec 1 at 10 AM Eastern (HH's recommendation: ~11 h before Reg M-D starts at 9 PM)."`
- **Old text (`origin/alt/t3-pending:CLAUDE.md:6-7`):**
```markdown
- **Authority:** HH has FULL authority (design AND executive) **until NastyPlot is launched (Dec 1)** (Sim, Sat Nov 28 8:11 PM: "you have full authority until we are launched ... go according to what you see is best"; was until 10 PM Sun Nov 29). Each visual decision is told to Sim in chat with before/after pictures; every decision logged with its time; summary at launch.
  is told to Sim in chat with before/after pictures; every decision logged with its time; summary at 10 PM Sun.
```
- **New text:**
```markdown
- **Authority:** HH has FULL authority (design AND executive) **until NastyPlot is launched (Tue Dec 1, 10:00 AM Eastern)** (Sim, Sat Nov 28 8:11 PM: "you have full authority until we are launched ... go according to what you see is best"; was until 10 PM Sun Nov 29). Each visual decision is told to Sim in chat with before/after pictures; every decision logged with its time; authority summary at Tue Dec 1, 8:30 AM Eastern (`docs/rebuild/authority-summary-dec1.md`).
```

---

### Disagreement 3 — Authority summary time (`decisions.md:3106` says `3 PM Eastern` vs actual scheduled task `8:30 AM Eastern`)
- **Deciding source:** `decisions.md` (Sat Nov 28, `8:37 PM`, line 3106) vs `decisions.md` (Sat Nov 28, `8:39 PM`, line 3107) + HH Job 155b note (`6:37 AM` Sun Nov 29):
  - `8:37 PM`: `"moved the authority-summary task to Tue Dec 1 3 PM Eastern (authority ends at launch)."`
  - `8:39 PM`: `"Sim: launch Tue Dec 1 at 10 AM Eastern"` (2 minutes later, launch time was set to 10 AM, so the scheduled task was moved to 8:30 AM ET before launch).
- **Old text:** `decisions.md` is an append-only log, so do **not** rewrite line 3106. Append one clarifying log line (or keep the schedule note already added in `docs/rebuild/authority-summary-dec1.md:6`):
- **New text (append to `docs/rebuild/decisions.md` on `alt/t3-pending` if HH wants it logged):**
```markdown
- <HH time>: Authority-summary scheduled task confirmed for Tue Dec 1, 8:30 AM Eastern (moved from the 8:37 PM log's 3 PM after launch was set to 10:00 AM Eastern at 8:39 PM).
```

---

### Disagreement 4 — `docs/rebuild/md-start-night-plan.md`, lines 38 & 58 (Step 7 marketing notice only in older `"On the night"` section, missing from `THE NIGHT ORDER`; also note Step 0 is now on `design6` `20094f760`)
- **Deciding source:** `decisions.md` (Sun Nov 29, `12:17 AM`, line 3147) & `md-start-night-plan.md:20`:
  - `12:17 AM`: `"Kip 104 reviewed: reconciled the 3 night/launch docs on alt/hh-launch6 (patch first, FAST_DATA after patch on main, roster second)"`
  - `CLAUDE.md:17`: `"NP - Marketing (a cloud session on this account, Nov 25) talks to HH directly about the launch campaign; Sim approves anything public."`
- **Old text (`origin/claude/design6:docs/rebuild/md-start-night-plan.md:38`):**
```markdown
7. Log every step with its time; morning summary to Sim. (Kip job 99 rehearsed steps 3-4 and the switch checks: 15/15 pass.)
```
- **New text:**
```markdown
7. Tell NP - Marketing (Herald) Reg M-D is live (remember: Sim approves anything public); log every step with its time; morning summary to Sim. (Kip job 99 rehearsed steps 3-4 and the switch checks: 15/15 pass.)
```
- *(Also note: `md-start-night-plan.md` lines 47–59 `"On the night"` can carry a one-line header note `*(Superseded by THE NIGHT ORDER above.)*` so no one follows the older numbering.)*

---

### Disagreement 5 — `docs/rebuild/public-site-plan.md`, lines 1 & 7 (outdated `"January 2027"` / `"building it after Dec 2"` draft)
- **Deciding source:** `decisions.md` (Sat Nov 28, `8:11 PM` & `8:39 PM`):
  - `8:11 PM`: `"Launch moved to Dec 1 (was Sun Nov 29 evening)."`
  - `8:39 PM`: `"Sim: launch Tue Dec 1 at 10 AM Eastern (HH's recommendation: ~11 h before Reg M-D starts at 9 PM)."`
- **Old text (`docs/rebuild/public-site-plan.md:1`):**
```markdown
# Public site plan (January 2027) — draft for Sim, Tue Nov 24 (updated: all on Cloudflare)
```
- **New text:**
```markdown
# Public site plan — historical draft from Tue Nov 24 (superseded: public site built Nov 25–28; launch is Tue Dec 1, 10:00 AM ET — see `docs/rebuild/launch-day-runbook-dec1.md`)
```
- *(Same one-line historical header note applies to `docs/rebuild/switch-runbook-nov28.md:1`, which covered the Nov 26–28 redesign switch.)*

---

## Part 2 — Full Draft of Missing Doc: `docs/rebuild/sim-launch-steps.md`

*(Updated in Job 172 from `origin/alt/hh-batch8` `556c7ec3` — `launch-day-runbook-dec1.md` and `dos-github-launch-prompt.md`. Also saved directly as `docs/rebuild/sim-launch-steps.md` on this branch.)*

```markdown
# Sim's Launch-Day Steps — Tue Dec 1, 2026 (Eastern Time)

*One-screen checklist of Sim's steps only. Updated Sun Nov 29 from `launch-day-runbook-dec1.md` and `dos-github-launch-prompt.md` (`556c7ec3`).*

1. **8:30 AM ET — Read the authority summary:**
   - HH sends the full list of design and executive decisions made since Sat Nov 28 8:11 PM. Flag anything to hold or change before 10:00 AM.

2. **10:00 AM ET — Give the go for `DEPLOY_ENABLED = true` (Sim's switch, with Dos):**
   - Tell HH you are ready to launch `nastyplot.org`.
   - Sit with Dos as Dos uses **Claude in Chrome** (the Chrome extension — **not** the browser built into Claude; rule 30) to set **`DEPLOY_ENABLED`** to **`true`** in GitHub Actions Variables (`dos-github-launch-prompt.md`). Never paste, print, or screenshot secret values.
   - **Leave `FAST_DATA` off at 10:00 AM** — `FAST_DATA` goes on only on the Reg M-D night.
   - **What happens next:** Saving `DEPLOY_ENABLED = true` **publishes nothing by itself**. The site goes out on the next `Promote to live`, or straight away via **Actions → Deploy nastyplot.org → Run workflow** with **`rollback` left unticked (`false`)** — HH says which.
   - The deploy publishes `live` as a **Cloudflare Worker** named `nastyplot` (not a Pages project), attaches `nastyplot.org` automatically on the first deploy, and runs a built-in smoke test (auto-rolling back if anything fails). Tell HH the moment Dos saves it.

3. **~10:15–10:25 AM ET — Check the live site:**
   - Once HH confirms the deploy and `deploy-smoke` passed, open `https://nastyplot.org` on your phone and computer.
   - If anything looks wrong, tell HH right away to roll back (`Deploy nastyplot.org` → `rollback = true`).

4. **~10:25–10:35 AM ET — Submit the sitemap in Google Search Console (verification is already done):**
   - **Already done (Sun Nov 29 ~7:40 AM ET):** `nastyplot.org` is already verified in Google Search Console under the **`nastyplotgaming`** Google account via a Cloudflare DNS TXT record (**keep that TXT record** — removing it loses verification).
   - After the first deploy answers, switch Chrome to the **`nastyplotgaming`** account (Chrome opens in another account), open **Search Console → `nastyplot.org` → Sitemaps**, and submit **`https://nastyplot.org/sitemap.xml`**.

5. **~9:15 PM ET (Reg M-D night, only after the Dec 2 patch is on `main`) — Flip `FAST_DATA = 1`:**
   - Once HH confirms the Dec 2 balance patch is on `main`, have Dos (in **Claude in Chrome**) set **`FAST_DATA`** to **`1`** for the first 2 weeks of Reg M-D.

6. **Later Tue night — Approve the Reg M-D roster list & any public post:**
   - OK HH's new Reg M-D Pokémon/Megas list once in-game Roster Info is out.
   - Approve any public launch or Reg M-D post from NP - Marketing (Herald) before it goes out.
```
