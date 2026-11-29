# Kip Job 164 — Tue Dec 1 Master Table & Cross-Doc Check

- **Date:** Sun Nov 29, 2026, 7:08 AM EST (`TZ=America/New_York date`)
- **Sources checked (read-only; no docs changed):**
  - `origin/claude/design6` (`7ab9d8442`): `docs/rebuild/launch-day-runbook-dec1.md`, `docs/rebuild/dos-github-launch-prompt.md`, `docs/rebuild/md-start-night-plan.md`, `docs/rebuild/runbook-dec2.md`, `docs/rebuild/switch-runbook-nov28.md`, `docs/rebuild/public-site-plan.md`, `CLAUDE.md`
  - `origin/alt/t3-pending` (`901fc04ba`): `CLAUDE.md`, `docs/rebuild/dos-github-launch-prompt.md`, `docs/rebuild/md-start-night-plan.md`, `docs/rebuild/public-site-plan.md`, `docs/rebuild/decisions.md`
  - `origin/main` (`e0d3f5a56`): `CLAUDE.md`, `docs/rebuild/launch-day-runbook-dec1.md`, `docs/rebuild/md-start-night-plan.md`, `docs/rebuild/runbook-dec2.md`, `docs/rebuild/public-site-plan.md`
  - `origin/alt/hh-batch7` (`f5aafcd58`): `docs/rebuild/md-start-night-plan.md` (adds Step 0 `md-night-rehearsal.mjs`)

---

## 1. Everything That Must Happen on Tue Dec 1, 2026 (Eastern Time)

| Time (ET) | Step | Who | Exact Doc + Command | What Proves It Worked |
|---|---|---|---|---|
| ~4:07 AM (`09:07 UTC`) | Daily GitHub data refresh (`Update Limitless data`) | Auto (HH checks) | `runbook-dec2.md:14`; `.github/workflows/update.yml` (scheduled) | Workflow `completed / success`; `Test NastyPlot page` green; `Promote to live` fast-forwards `live` |
| 7:41 AM | Daily Preview refresh (`NastyPlot data refresh`) | HH (Claude scheduled task) | `runbook-dec2.md:14` *(Claude scheduled task, not GitHub)* | Preview shows today's `Data as of` date |
| 8:30 AM | Send Sim the authority summary covering Sat Nov 28 8:11 PM – launch | HH (Claude scheduled task) | `alt/gemini-job155:docs/rebuild/authority-summary-dec1.md` *(not yet on `design6`/`main`)* | Summary refreshed past Sun 5:28 AM and sent to Sim |
| ~9:30 AM (before 10 AM) | Pre-launch readiness check (`main` / `live` green, no data job running, `DEPLOY_ENABLED` & `FAST_DATA` off) | HH | `launch-day-runbook-dec1.md` (Who Does What); command: `node experiments/launch-preflight.mjs` *(on `design6`/`batch7`, not listed in runbook)* | `launch-preflight` reports **GO** (`exit=0`) |
| **10:00 AM** | **Launch switch:** confirm secrets/vars, set `DEPLOY_ENABLED = true`, leave `FAST_DATA` off | **Sim (gives go; Sim's switch)** + **Dos** (in GitHub UI) | `launch-day-runbook-dec1.md` Step 1; `dos-github-launch-prompt.md` steps 1–6 (GitHub → Settings → Secrets & variables → Actions → New repository variable `DEPLOY_ENABLED=true`) | Dos reports Secrets/Vars check + exact save time & timezone to HH |
| ~10:00–10:15 AM | `Promote to live` → `Deploy nastyplot.org` (or manual `workflow_dispatch` with `rollback=false` if `live` already matches `main`) | Auto / HH (watches; manual trigger if needed) | `launch-day-runbook-dec1.md` Step 2; `.github/workflows/deploy.yml:10-19,27,65-67` (`node public-site.mjs site`, D1 schema, `wrangler deploy`) | `Deploy nastyplot.org` job green on `live` SHA |
| ~10:15 AM | Built-in 5-URL live smoke test (20 s wait; auto-rolls back on any fail) | Auto (HH watches) | `launch-day-runbook-dec1.md` Step 3; `deploy.yml:73-81` (`/`, `/pokemon/garchomp`, `/data/model.json`, `/this-page-does-not-exist`, `/v2.js.map`) | All 5 checks pass (`200/200/200/404/404`) with no auto-rollback |
| ~10:15–10:25 AM | Full read-only live browser smoke test on `https://nastyplot.org` | HH | `launch-day-runbook-dec1.md` Step 4: `node experiments/deploy-smoke.mjs https://nastyplot.org` | `deploy-smoke: ALL PASSED` (`exit=0`) |
| ~10:25–10:45 AM | Google Search Console domain verification (`nastyplot.org` TXT in Cloudflare DNS) + submit `sitemap.xml` | **Sim** + **Dos** + HH | `launch-day-runbook-dec1.md` Step 5; `dos-github-launch-prompt.md:28-29` *(no CLI command; Cloudflare & GSC web UI)* | GSC shows `nastyplot.org` verified & `https://nastyplot.org/sitemap.xml` submitted |
| Afternoon (after 10 AM launch) | Reg M-D night rehearsal + check `md-watch` issues (`"Reg M-D spotted"`) | HH | `md-start-night-plan.md` (`batch7`) `THE NIGHT ORDER` Step 0: `node experiments/md-night-rehearsal.mjs`; `runbook-dec2.md:12` | Rehearsal `15/16 PASSED` (only frozen-data `health` fails); `md-watch` checked |
| 8:45 PM | Pre-switch check: `main` last test run green, no data job running, `FAST_DATA` still OFF | HH | `md-start-night-plan.md` `THE NIGHT ORDER` Step 1 (`gh api`) | `main` green, 0 `update.yml` runs active, `FAST_DATA` off |
| 8:59 PM (`01:59Z`) | Reg M-C ends (`formats.mjs` `REG_END`); site shows M-C data; open page auto-flips to `"Reg M-D has started"` at 9:00 PM | Auto (HH observes) | `md-start-night-plan.md` (`On the night` Step 2) | Home headline flips to `"for Reg M-D"` at `02:00Z` |
| 9:00 PM (`02:00Z`) | Confirm Reg M-D **and** balance patch are live from official in-game news (if not: wait, recheck every 15 min) | HH | `md-start-night-plan.md` `THE NIGHT ORDER` Step 2 + MEDIUM 5 | Official in-game notice / Pokémon HOME news 877/878 confirms live |
| 9:05 PM | **PATCH FIRST:** test branch from `origin/main`, apply Dec 2 patch, test, merge gate, push `main` | HH | `md-start-night-plan.md` `THE NIGHT ORDER` Step 3: `node experiments/apply-dec2-patch.mjs --write` → commit → GitHub green → `REPORT_OK=1 bash docs/rebuild/merge-check.sh ... main` → push `main` | `apply-dec2-patch-test`, `fields-audit-dec2-test`, `rules-fixes-test --src` green; `main` pushed |
| After Step 3 on `main` | Run `"Update Limitless data"` by hand; watch `data job → tests → Promote → live` | HH | `md-start-night-plan.md` `THE NIGHT ORDER` Step 4 (`gh workflow run update.yml --ref main`) | `live:out/reg.json` says `id: M-D`, `since: 2026-12-02`; site shows `"Day 1 of Reg M-D"` |
| After Step 3 on `main` | Flip `FAST_DATA = 1` (data every 4 h for 2 weeks) — **never before patch is on `main`** | **Sim** (or Dos with Sim's OK) | `md-start-night-plan.md` `THE NIGHT ORDER` Step 5; `runbook-dec2.md:13` (GitHub Actions Variables → `FAST_DATA=1`) | Variable `FAST_DATA=1` saved after patch commit is on `main` |
| Once in-game Roster Info is read | **ROSTER SECOND:** build `--add <file>`, **Sim OKs change list**, run steps `6a–6e`, branch → GitHub → merge gate → `main` | HH + **Sim (OKs change list)** | `md-start-night-plan.md` `THE NIGHT ORDER` Step 6: `npm ci && (cd node_modules/pokemon-showdown && node build)`, `6a` `md-roster-step.mjs --ps node_modules/pokemon-showdown --reg M-D --add <file> --write`, `6b` `gen-move-meta.mjs "$PWD" "$PWD"`, `6c` `fetch-ps-raw.mjs --out /tmp/psraw` + `PSDIR=/tmp/psraw gen-info-text.mjs`, `6d` `apply-dec2-patch.mjs --write`, `6e` 4 tests | All 4 tests in `6e` pass (`apply-dec2-patch-test`, `fields-audit-dec2-test`, `rules-fixes-test --src`, `md-day-one-test`); GitHub + merge gate green; pushed to `main` |
| After `live` flips to M-D | Tell NP - Marketing (Herald) M-D is live; log every step with time; morning summary to Sim | HH + **Sim (approves anything public)** | `md-start-night-plan.md` (`On the night` Step 7; `THE NIGHT ORDER` Step 7) | Logged in `decisions.md`; summary delivered to Sim |

---

## 2. Flagged Disagreements, Gaps, and Missing Sim Marks

### A. Docs That Disagree on Time, Order, or Status
1. **`dos-github-launch-prompt.md` (`What happens after`, lines 23–26) contradicts its own 10:00 AM ET header & `launch-day-runbook-dec1.md`:** Still says `"today's data update (started by HH at 7:30 AM)... If you want it exactly at 7 PM, flip it at 7 PM... the herd and the tools then arrive with the evening merge"` (leftover from Sat Nov 28's cancelled 7 PM launch). Also, `dos-github-launch-prompt.md` exists on `design6` and `t3-pending` but is **missing on `origin/main`**.
2. **`CLAUDE.md` disagrees across branches and has a broken duplicate line:**
   - `origin/main:CLAUDE.md` still shows Nov 25 dates (`Authority until 10:00 PM Sun Nov 29`, `switch Sat Nov 28`, `goes live quietly Dec 2-3`).
   - `origin/alt/t3-pending:CLAUDE.md:6-7` says `summary at launch.` on line 6 and immediately repeats `is told to Sim in chat with before/after pictures; every decision logged with its time; summary at 10 PM Sun.` on line 7.
3. **Authority summary time disagrees across docs:** `decisions.md:3106` says `Tue Dec 1 3 PM Eastern`, `CLAUDE.md:7` has leftover `10 PM Sun`, while the actual scheduled task is `Tue Dec 1 8:30 AM ET` (Job 155b), and `authority-summary-dec1.md` currently lives only on `alt/gemini-job155`.
4. **`md-start-night-plan.md` Step 0 (`md-night-rehearsal.mjs`) is only on `origin/alt/hh-batch7`**, not yet on `design6`, `main`, or `t3-pending`. Also, `md-start-night-plan.md` keeps an older `"On the night"` section below `THE NIGHT ORDER` (Step 7 `"Tell NP - Marketing M-D is live"` appears only in `"On the night"`, not in `THE NIGHT ORDER`).
5. **`public-site-plan.md` and `switch-runbook-nov28.md` are out of date for Tue Dec 1:** `public-site-plan.md` still says `"building it after Dec 2"`, `"launch in January"`, and `"Limitless's terms ... not checked; read before launch"`. `switch-runbook-nov28.md` covers the Nov 26–28 redesign switch (`Saturday Nov 28` / `Friday`), not Dec 1.

### B. Steps With No Doc or No Exact Command
1. **`sim-launch-steps.md` cited by `dos-github-launch-prompt.md:29` does NOT exist** on `t3-pending`, `design6`, or `main` (GSC steps are summarized in `launch-day-runbook-dec1.md` Step 5, without exact Cloudflare DNS UI / TXT steps).
2. **Pre-10 AM readiness check:** `launch-day-runbook-dec1.md` says HH confirms `main`/`live` green before 10 AM, but does not name the command `node experiments/launch-preflight.mjs` (and `launch-preflight.mjs` is not yet on `origin/main`).
3. **Step 6 `--add <file>` format:** `THE NIGHT ORDER` Step 6 says `"file for --add"` without citing the template/format doc path in-line.
4. **Handoff to NP - Marketing (Herald):** mentioned in `md-start-night-plan.md` `"On the night"` Step 7 with no template or doc reference.

### C. Steps That Need Sim But Are Not Clearly Marked So
1. **`DEPLOY_ENABLED = true` (`launch-day-runbook-dec1.md` Step 1 heading):** Says `"Dos flips DEPLOY_ENABLED = true (Sim watching)"` — should explicitly state **Sim's switch / Sim gives the go**, not merely "watching".
2. **`FAST_DATA = 1` (`runbook-dec2.md:13`):** Lists `FAST_DATA=1` without marking that **Sim** (or Dos with Sim's OK) flips it (`THE NIGHT ORDER` Step 5 marks this properly).
3. **Manual `Deploy nastyplot.org` trigger & manual rollback (`launch-day-runbook-dec1.md` Step 2.2 & fallback table):** Role table at top notes Sim approves manual rollback, but the Step 2.2 manual trigger and the fallback table's rollback row do not explicitly mark Sim's sign-off.
4. **Telling NP - Marketing (Herald) M-D is live (`md-start-night-plan.md` `"On the night"` Step 7):** Does not remind that `CLAUDE.md` requires **Sim's approval for anything public**.
