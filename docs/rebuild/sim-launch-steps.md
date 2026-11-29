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
