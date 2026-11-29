# Sim's Audit Walk-Through — Sun/Mon Nov 29–30, 2026

*(Refreshed by Kip at 6:37 AM ET for Sim + a human coder testing on iPhone, iPad, and Windows Claude desktop before Tue Dec 1, 10:00 AM ET. `launch6` is now merged on `claude/design6` `7ab9d844`; `alt/hh-batch7` `f5aafcd5` is running GitHub `46255100956`.)*

---

## 1. Pages to Check (In Order)

1. **Home (`/`):** Dual-type receipt with thinning-stripe bars and true 60–100 ruler; `'New here?'` on a solid plate (no herd bleeding through text); Reg M-D stamp pink readability (day & night); long phone news headline at 20 px; balanced legend rows; narrow-phone (<360 px) receipt fit.
2. **My Team (`/team`):** Dark band stripes so white text pops (5.44:1), white `(sample)` and `"Jump to:"` text; night-mode white set card buttons readable (5.86:1); paste + `#team=` share links survive accents, `(F)/(M)`, Mega Floette/Meowstic-F, and 40-char names.
3. **My Box (`/box`):** Band word in text-safe blue (5.16:1); clean list layout; no player names.
4. **Ratings (`/meta`) & Pokémon Pages (`/pokemon/garchomp`, `/pokemon/kingambit`, `/pokemon/meowstic-f-mega`):** `#1` rank badge contrast (4.74:1); night-mode verdict moves line crisp across all 18 types (5.3:1+); Mega Meowstic F art loads cleanly (`10314.webp` once batch 7 is in `design6`; `10326.webp` before that); view-source `<meta name="description">` matches the page's exact Rating & tier.
5. **Usage (`/usage`), Popular Sets (`/sets`), Winning Teams (`/winning-teams`), Track Record (`/track-record`):** Search ranks exact Pokémon names first; clean empty states on day 1 (Today's underdog, `"No meta data loaded yet."` preserved on Usage, no `"NaN days"`, no stale Nov 17 op.gg copy).
6. **Tool Pages (`/speed`, `/calc`, `/battle`, `/build`, `/compare`):** Zero CSP errors in console; Knock Off treats Mega Floette/Meowstic-F stones as fixed; no Reg M-C threats leak on Reg M-D day 1.
7. **Gifts (`/gifts`), About (`/about`), Feedback, Tablet Footer (700–799 px iPad):** On Sun Nov 29 / Mon Nov 30 (`app/src/data/post.js`), `/gifts` shows 2 live gifts (`Quick Coupons ×100` code `10M1NTRNR`, live through Dec 31; `Vivillon Trainer Icon`, live through Jan 31), `LA1C` Training Tickets retired in past with no code, and `Professor Willow Outfit Set` not live yet (starts Dec 8 `01:00 UTC`). For Feedback, use the footer's `"Send Feedback"` link (`#feedback`, opens `"Tell us what's off."`; `/feedback` is not a page address and returns `404`). iPad footer links stay inside the edge (16 px gap).

---

## 2. The 5 Riskiest Changes & How to See Each One Work

1. **Reg M-D Countdown & Automatic Flip (Tue Dec 1, 9:00 PM ET / Dec 2 02:00 UTC):**
   - *Checked (`app/src/v2/shell.js:318-350`):* No URL query parameter exists for faking the clock.
   - *Coder check in DevTools Console on `/`:* Run:
     `Date.now = () => Date.parse('2026-12-02T02:01:00Z'); V2.mdCheck();`
     Confirm the headline flips to `"for Reg M-D"` and the line reads `"Reg M-D has started: our numbers switch to it at the next data update."` (Reload to restore real time.)
2. **Reg M-D Day-1 Empty Data, Zero Reg M-C Leaks & Tuesday-Night Rehearsal:**
   - *Checked:* No live URL switch for empty day-1 data. Run `node experiments/md-dayone-pages-test.mjs` and `node experiments/day-one-pages-test.mjs`, or run the full one-command Tuesday-night rehearsal `node experiments/md-night-rehearsal.mjs` (on `batch7` `f5aafcd5`, 15/16 PASS; only frozen-data `health.mjs` age limit fails), or inspect Sky S8/S9's browser shots below.
3. **CSP Security Headers on All 7 Personal Tool Pages (`_headers`):**
   - Open `/team`, `/build`, `/battle`, `/calc`, `/speed`, `/box`, `/compare` with DevTools Console + Network open: verify **0 `Content-Security-Policy` errors** and **0 4xx/5xx responses**. (`/api/count` `404` and the `https` upgrade from `upgrade-insecure-requests` only happen on a local server, never on `nastyplot.org`.)
4. **Google SEO Descriptions, JSON-LD & Sitemap Parity:**
   - View source on `/pokemon/garchomp`, `/pokemon/farfetchd`, and `/pokemon/wigglytuff`: confirm `<meta name="description">` matches the exact Rating & tier shown on the page (`farfetchd` 15 F, `wigglytuff` 21 F), JSON-LD includes `WebPage` + `dateModified` + `primaryImageOfPage`, `/sitemap.xml` `<lastmod>` matches `dateModified`, and `/robots.txt` names `https://nastyplot.org/sitemap.xml`.
5. **Team Paste, `#team=` Links & Knock Off (Sky S4 + Maggi M15):**
   - Paste a Showdown team with `Farfetch’d`, `Meowstic-F`, `Floette-Mega`, and a 40-char team name on `/team`, copy the Share Link (`#team=`), open it in a fresh tab, and confirm all 6 Pokémon, abilities, items, and moves match. On `/calc`, check Knock Off vs Mega Floette / Mega Meowstic (no item-removal power boost).
- *Known post-launch item (Maggi M77/M78):* Pre-existing WCAG 2.1 A `label-content-name-mismatch` on some buttons/links (screen-reader `aria-label` wording only; zero visual/keyboard issues) is deferred to right after launch and already fixed (36/37 templates, 98.2%) on `origin/alt/gemini-job149`.

---

## 3. Where the Before/After Pictures Live

- **Before (`main` `e0d3f5a5`) vs After (`claude/design6` `7ab9d844`) — 15 side-by-side views (`390` & `1440`):**
  - Branch: `origin/alt/maggi-m82-main-vs-d6` (`0f60df18`)
  - Paths: `docs/rebuild/test-runs/maggi-M82-main-vs-d6.md` and `docs/rebuild/test-runs/m82-shots/*.png`
- **Reg M-D Day-1 Before & After (Chromium + Safari iPhone/iPad):**
  - Before (Sky S5): `origin/alt/sky-md-dayone` (`013b0990`) — `docs/rebuild/test-runs/sky-s5-shots/*.png`
  - After Chromium (Sky S8): `origin/alt/sky-s8-launch6-rehearsal` (`ebd8326b`) — `docs/rebuild/test-runs/sky-s8-shots/s8-*.png`
  - After WebKit Safari iPhone/iPad (Sky S9): `origin/alt/sky-s9-safari-rehearsal` (`3cce8df2`) — 8 Safari screenshots (0 errors, 13/13 underdogs)
- **iPad Night & Windows PC Sweeps on Batch 7 (Maggi M74 & M75):**
  - iPad night WebKit (46 shots): `origin/alt/maggi-m74-ipad-night` (`44d85b1b`)
  - Windows PC 17 px scrollbar + wheel (19 shots): `origin/alt/maggi-m75-windows-pc` (`c8538258`)
- **HH's overnight design/colour before & after shots (10:12 PM – 1:55 AM):** sent directly to Sim in chat (not committed as PNGs; `not checked` in git).
- **Companion docs:** `docs/rebuild/morning-summary-nov29.md` (`origin/alt/gemini-job123`), `docs/rebuild/audit-changelog-nov29.md` (`origin/alt/gemini-job115`), and `docs/rebuild/audit-status-nov29.md` (`origin/alt/gemini-job137`).
