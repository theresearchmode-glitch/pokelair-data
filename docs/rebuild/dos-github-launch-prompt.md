# Dos prompt: switch the nastyplot.org deploy on — LAUNCH Tue Dec 1, 10:00 AM Eastern (Sim, Sat Nov 28 8:40 PM)
**ON HOLD until Tue Dec 1, 10:00 AM Eastern (Sim moved the launch, Sat Nov 28 8:11 PM; time set 8:40 PM). Do not flip DEPLOY_ENABLED before then.**
Checked by Dos, Sat Nov 28 9:24 PM and again Sun Nov 29 (read-only rehearsal): DEPLOY_ENABLED and FAST_DATA are both MISSING (no environments
either), so step 4 is "New repository variable". Secrets: CLOUDFLARE_API_TOKEN and THE_NP_PID_KEY present; variable CLOUDFLARE_ACCOUNT_ID present.
Paste the box into Dos. Written by HH.

```
Dos, this is the NastyPlot launch switch. Sim is with you. Use CLAUDE IN CHROME (the Chrome extension), NOT the browser built
into Claude. Work on GitHub, repository
theresearchmode-glitch/pokelair-data. Never paste, print or screenshot a secret's value. Change only what this job says.

1. Open Settings -> Secrets and variables -> Actions.
2. Secrets tab: confirm these exist (names only): CLOUDFLARE_API_TOKEN, NP_PID_KEY (or THE_NP_PID_KEY). Report yes/no for each.
3. Variables tab: confirm these exist and report their VALUES (variables are not secret): CLOUDFLARE_ACCOUNT_ID (just say
   "present", don't type it out), CF_ANALYTICS_TOKEN (say "present"), DEPLOY_ENABLED (say its current value), FAST_DATA (value or
   "missing").
4. Set DEPLOY_ENABLED to exactly: true   (all lower case, no spaces, no quotes). If it's missing, "New repository variable" ->
   Name DEPLOY_ENABLED, Value true. If it exists, click its pencil icon and change the value to true. Save.
5. Do NOT change FAST_DATA or anything else. (FAST_DATA goes on only on the Reg M-D night, after the Dec 2 patch is on main;
   Sim's switch.)
6. Report back: steps 2-4 results, and the exact time you saved DEPLOY_ENABLED = true (look at your clock, say the time zone).
```

## What happens after (for Sim)
- Saving DEPLOY_ENABLED = true publishes NOTHING by itself (Dos, Sun Nov 29). The site goes out on the next "Promote to live" on
  GitHub, or straight away if Dos opens Actions -> Deploy nastyplot.org -> Run workflow with "rollback" left unticked (false).
  HH says which: if live already has the launch commit, Run workflow is the way (Promote would say "live is already at a newer
  tested commit" and stop).
- The deploy publishes the live branch to nastyplot.org as a Cloudflare WORKER named "nastyplot" (not a Pages project). The first
  deploy creates the Worker and attaches nastyplot.org (wrangler.toml routes, custom_domain = true), then a smoke test runs on the
  real address; if it fails, it rolls back by itself.
- Tell HH the moment it's saved; HH watches the deploy, checks pages on nastyplot.org and then walks you through Google Search
  Console (launch-day-runbook-dec1.md step 5). Ownership was verified Sun Nov 29 with a DNS TXT record: keep that record, never
  delete it. Search Console is owned by the nastyplotgaming Google account (Sim, Sun Nov 29): switch Chrome to nastyplotgaming first,
  then only submit the sitemap (https://nastyplot.org/sitemap.xml). No new TXT record on Tuesday.
