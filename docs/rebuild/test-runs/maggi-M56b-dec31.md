# Maggi M56b — Dec 31 23:00 UTC top stat re-check (false alarm in M56 script regex)

**Result:** **Not a site bug.** The `/gifts` top stat on `2026-12-31T23:00:00Z` **does** show `Today one ends` (`2 to claim · live right now | Today one ends | 10 gifts so far`) — checked in Chromium.

The `"31"` reported in M56 came from my M56 extraction regex (`txt.match(/(\d+)\s*days?\s*(?:left|until)/i)` in `m56-gifts.mjs:66`): because `Today one ends` contains no digits, the regex skipped the top stat and matched Vivillon's `31 DAYS LEFT` badge further down the page.

## Details requested by HH

- **Exact build command:**
  ```bash
  git worktree add --detach /tmp/m57-launch6 origin/alt/hh-launch6
  git archive origin/main out | tar -x -C /tmp/m57-launch6
  ln -sfn /home/antigravity/theresearchmode-glitch/pokelair-data/node_modules /tmp/m57-launch6/node_modules
  node public-site.mjs   # cwd: /tmp/m57-launch6 (origin/alt/hh-launch6 a3cb5bb3)
  ```
  (M56 originally used the same steps against `origin/alt/hh-launch6` `be8384f6` + `origin/main` `c4195282` `out/`.)
- **`out/post.json` used (`origin/main:out/post.json`):**
  - `checked`: `"2026-11-18T02:21:50Z"`
  - `g-coupons-10m1ntrnr` entry:
    ```json
    {
      "id": "g-coupons-10m1ntrnr",
      "kind": "item",
      "item": "Quick Coupon",
      "name": "Quick Coupons",
      "amount": 100,
      "how": "Serial Code",
      "start": "2026-09-09T00:00:00Z",
      "end": "2026-12-31T23:59:59Z",
      "approx": ["start", "end"],
      "code": "10M1NTRNR",
      "src": [
        "https://www.levelup.com/noticias/pokemon-champions-tiene-regalos-misteriosos-y-aun-estas-a-tiempo-de-canjearlos/",
        "https://criticalhits.com.br/games/pokemon-champions-recebe-codigo-com-100-quick-coupons-gratis/",
        "https://nintendoeverything.com/pokemon-champions-mystery-gift-codes-list/"
      ],
      "note": "Not on an official channel we could find; code printed by LevelUp, Critical Hits and Nintendo Everything. Start: Critical Hits says Sep 9, LevelUp and Nintendo Everything Sep 10 (earliest used). End: Dec 31 (day only, no time given). Which partner gave it out is not confirmed by these sources."
    }
    ```
- **Browser time zone:** `UTC` (`Intl.DateTimeFormat().resolvedOptions().timeZone === "UTC"`).
- **Exact clock call:** `await pg.clock.install({ time: new Date('2026-12-31T23:00:00Z') });` (browser `new Date().toISOString()` returned `"2026-12-31T23:00:01.320Z"`).
- **Exact top stat text (checked in DOM):**
  `2 to claim · live right now Today one ends 10 gifts so far`
- **Cropped screenshot of the stat:** `docs/rebuild/test-runs/m56b-shots/dec31_2300_utc_stat_crop.png` (`clip: { x: 84, y: 543, width: 1257, height: 82 }` at `1440x900`).
