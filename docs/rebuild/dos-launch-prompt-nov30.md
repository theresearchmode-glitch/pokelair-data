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

## Box 2: Google Search Console (after Rook confirms https://nastyplot.org answers)
```
Dos, NastyPlot is live at https://nastyplot.org. Sim is with you; he signs in with his own Google account. Do these steps:
1. search.google.com/search-console -> Add property -> "Domain" -> nastyplot.org -> Continue. Google shows a TXT record.
2. Cloudflare dashboard -> nastyplot.org -> DNS -> Records -> Add record: Type TXT, Name @, Content = the record Google showed
   -> Save. Add only this one record; change no other record.
3. Back in Google -> Verify (if it says not found, wait 5 minutes and try again).
4. Search Console -> Sitemaps -> enter sitemap.xml -> Submit.
5. Report back: verified yes/no, sitemap status, and the times (with the time zone).
```

## What Rook does around it
- Before box 1: practice deploy of the live branch (workers.dev copy, smoke checks, deleted after).
- After box 1: start "Deploy nastyplot.org" by hand (gh api dispatch), watch its smoke test (rolls back by itself on a wrong
  answer), then check pages on nastyplot.org (home, a Pokémon page, 404, sitemap.xml, robots.txt).
- With FAST_DATA=1 the data job also runs every 4 hours; each tested data run promotes and deploys by itself.
- Silent: no announcement; Herald and Lumen hold posts until Sim says.
