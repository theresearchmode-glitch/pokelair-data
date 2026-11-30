# Dos prompt: switch on nastyplot.org (silent launch) — Mon Nov 30 (Sim moved the quiet launch to today, 6:47 AM)
Written by Rook. Replaces dos-github-launch-prompt.md (Nov 28, "ON HOLD until Dec 1"). Sim: Dos sets BOTH FAST_DATA and
DEPLOY_ENABLED (Sim, 6:52 AM). Paste box 1 only after Rook says the practice deploy passed. Box 2 comes after the site answers.

## Box 1: the switch (GitHub)
```
Dos, this is the NastyPlot launch switch (silent launch, today). Sim is with you. Work in the browser on GitHub, repository
theresearchmode-glitch/pokelair-data. Never paste, print or screenshot a secret's value. Change only what this job says.

1. Open Settings -> Secrets and variables -> Actions.
2. Secrets tab: confirm these exist (names only): CLOUDFLARE_API_TOKEN, NP_PID_KEY. Report yes/no for each.
3. Variables tab: report CLOUDFLARE_ACCOUNT_ID ("present" or "missing", don't type it out), CF_ANALYTICS_TOKEN ("present" or
   "missing"), DEPLOY_ENABLED (its value or "missing"), FAST_DATA (its value or "missing").
4. Set DEPLOY_ENABLED to exactly: true   (lower case, no spaces, no quotes). Missing -> "New repository variable",
   Name DEPLOY_ENABLED, Value true. Exists -> its pencil icon, value true. Save.
5. Set FAST_DATA to exactly: 1   (the digit one). Same way as step 4.
6. Change nothing else.
7. Report back: steps 2-5, and the exact time you saved each variable (from your clock, with the time zone).
```

## Box 2: sitemap in Google Search Console (after Rook confirms https://nastyplot.org answers)
The domain property is ALREADY verified (Dos, Sun Nov 29 about 7:40 AM, nastyplotgaming account, DNS TXT; decisions.md 7:41 AM).
Do not add the property or a TXT record again.
```
Dos, NastyPlot is live at https://nastyplot.org. Sim is with you. In Chrome, switch to the nastyplotgaming Google account first.
1. search.google.com/search-console -> pick the nastyplot.org property (already verified Nov 29; do not add it again).
2. Sitemaps -> enter sitemap.xml -> Submit.
3. URL inspection -> https://nastyplot.org/ -> Request indexing.
4. Change nothing else (no DNS records, no settings).
5. Report back: sitemap status (Success / Couldn't fetch / pending), the number of discovered pages if shown, and the time with
   the time zone.
```

## What Rook does around it
- Before box 1: practice deploy of the live branch (workers.dev copy, smoke checks, deleted after).
- After box 1: start "Deploy nastyplot.org" by hand (gh api dispatch), watch its smoke test (rolls back by itself on a wrong
  answer), then check pages on nastyplot.org (home, a Pokémon page, 404, sitemap.xml, robots.txt).
- With FAST_DATA=1 the data job also runs every 4 hours; each tested data run promotes and deploys by itself.
- Silent: no announcement; Herald and Lumen hold posts until Sim says.

## FINAL (Rook, Mon Nov 30 6:49 PM; Sim: FAST_DATA waits for the Reg M-D patch): one prompt, Part A (DEPLOY_ENABLED only) + Part B (sitemap + indexing after "site live"), as sent to Sim in chat. Rook dispatches the first deploy by hand after Part A.
