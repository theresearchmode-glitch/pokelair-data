# Maggi M86: Dress Rehearsal of Sim's Audit Guide (`origin/claude/design6` `7ab9d844`)

- **Time (Eastern):** Sun Nov 29 06:32:16 AM EST 2026 (`TZ=America/New_York date`)
- **Guide rehearsed:** `origin/alt/gemini-job138:docs/rebuild/sim-audit-guide-nov29.md`
- **Site tested:** Public build of `origin/claude/design6` (`7ab9d8442`) with `origin/main` (`e0d3f5a5`) `out/` (`node public-site.mjs site`, `1,650` files), served locally with `_headers` CSP.
- **Devices tested:** **iPhone 15 (WebKit)**, **iPad gen 7 (WebKit)**, and **Desktop `1440×900` (Chromium)**.
- **Code/doc changes:** None (report-only).

---

## Summary Verdict

- **Site itself (`claude/design6` `7ab9d844`):** **CLEAN** across all 18 real public routes on all 3 devices (`0` page errors, `0` CSP violations, `0` horizontal scroll, countdown flip works on all 3 devices, SEO/JSON-LD/sitemap parity clean, iPad footer inside edge with `82 px` clearance).
- **Guide issues caught (5 items for Kip/HH to clarify before handing to Sim):**
  1. **WRONG — `/feedback` returns HTTP `404` (Section 1 #7):** `site/feedback.html` does not exist on the public build of `7ab9d844` (`V2.FB.ok` is off). Opening `/feedback` serves `404.html` on all 3 devices. Screenshot: [m86-feedback-404-desktop.png](m86-shots/m86-feedback-404-desktop.png).
  2. **WRONG for `7ab9d844` — Mega Meowstic F sprite filename (Section 1 #4):** Guide says `10314.webp`, but on `claude/design6` (`7ab9d844`) `/pokemon/meowstic-f-mega` loads **`/art/10326.webp`** (loads cleanly, `naturalWidth > 0`). Switching to `10314.webp` is in `alt/hh-batch7`, not yet in `7ab9d844`.
  3. **UNCLEAR for local testing — `/api/count` 404 & `upgrade-insecure-requests` (Section 2 #3):**
     - On a local static server, `/team` fetches `/api/count` which returns `404` (Cloudflare Pages Function; `200` only on live `nastyplot.org`). Guide says "verify 0 4xx/5xx responses" without noting this local-only exception.
     - If a coder serves `_headers` verbatim over local `http://127.0.0.1`, `upgrade-insecure-requests` makes WebKit (iPhone/iPad) try to fetch `https://127.0.0.1/v2.js` and show `"This page didn't load"` (works cleanly on live HTTPS `nastyplot.org`; once omitted on local HTTP, WebKit passes with `0` CSP errors).
  4. **UNCLEAR — `/gifts` "Willow outfit" & "checked Nov 29" (Section 1 #7):** On Nov 29, `/gifts` shows `2 to claim · live right now` and `LA1C` is cleanly absent/retired, while `Professor Willow Outfit Set` is scheduled `start: '2026-12-08T01:00:00Z'` in `app/src/data/post.js:55-59` and `checked: '2026-11-29T04:53:22Z'` is in source metadata rather than visible on the page header.
  5. **STALE refs (Header & Section 3):**
     - Header cites `alt/hh-batch7 2572db5d` (tip is now `f5aafcd58`).
     - Section 3 points to `origin/alt/maggi-m55-launch-diff` (`053e0ffa`) for `main` vs `launch6` pictures; the current live `origin/main` (`e0d3f5a5`) vs `claude/design6` (`7ab9d844`) 15-shot set is now `origin/alt/maggi-m82-main-vs-d6` (`0f60df18`).

---

## Step-by-Step Dress Rehearsal Results

### Section 1: Pages to Check (iPhone 15 WebKit, iPad Gen 7 WebKit, Desktop 1440 Chromium)

| Step | Routes | Result | What Sim Sees / Notes |
|---|---|---|---|
| **1. Home** | `/` | **PASS** | Reg M-D countdown & stamp present, `0` h-scroll, `0` errors on all 3 devices. |
| **2. My Team** | `/team` | **PASS** *(note `/api/count`)* | Loads cleanly on all 3 devices (`0` page/CSP errors). Local static server logs `404 /api/count` (expected off Cloudflare). |
| **3. My Box** | `/box` | **PASS** | Loads cleanly, `0` errors, `0` h-scroll on all 3 devices. |
| **4. Ratings & Pokémon** | `/meta`, `/pokemon/garchomp`, `/pokemon/kingambit`, `/pokemon/meowstic-f-mega` | **PASS** *(guide filename note)* | All load cleanly; Mega Meowstic F hero image loads `naturalWidth > 0` from `/art/10326.webp` on `7ab9d844` (guide says `10314.webp`, which lands in `batch7`). |
| **5. Meta subpages** | `/usage`, `/sets`, `/winning-teams`, `/track-record` | **PASS** | All load HTTP `200`, `0` errors, `0` h-scroll on all 3 devices. |
| **6. Tool pages** | `/speed`, `/calc`, `/battle`, `/build`, `/compare` | **PASS** | All load HTTP `200`, `0` CSP errors, `0` page errors, `0` h-scroll on all 3 devices. |
| **7. Gifts, About, Feedback, iPad Footer** | `/gifts`, `/about`, `/feedback` | **PARTIAL (`/feedback` 404)** | `/gifts` and `/about` load cleanly (`LA1C` absent; Willow queued for Dec 8 in `post.js:55`). **`/feedback` returns HTTP `404`** on all 3 devices. iPad footer stays well inside edge (**`82 px`** gap on iPad gen 7, `53 px` on iPhone 15, `111 px` on Desktop 1440). |

### Section 2: The 5 Riskiest Changes

| # | Check | Result | Verified Details |
|---|---|---|---|
| **1** | **Countdown Console Snippet** (`Date.now = () => Date.parse('2026-12-02T02:01:00Z'); V2.mdCheck();`) | **PASS (all 3 devices)** | Flips headline to `"for Reg M-D"` and line to `"Reg M-D has started: our numbers switch to it at the next data update."` on iPhone 15 WebKit, iPad WebKit, and Desktop 1440 Chromium. |
| **2** | **Reg M-D Day-1 Empty Data & Night Rehearsal** | **PASS (doc note)** | Note: `md-night-rehearsal.mjs` is on `alt/hh-batch7` (now `f5aafcd58`), not yet on `claude/design6` (`7ab9d844`). |
| **3** | **CSP on All 7 Personal Tool Pages** | **PASS (local note)** | `0` CSP console errors on all 7 pages (`/team`, `/build`, `/battle`, `/calc`, `/speed`, `/box`, `/compare`) across all 3 devices (note: local HTTP testing needs `upgrade-insecure-requests` omitted for WebKit and ignores `/api/count` 404). |
| **4** | **Google SEO Descriptions, JSON-LD & Sitemap Parity** | **PASS** | `robots.txt` has `Sitemap: https://nastyplot.org/sitemap.xml`. Verified `garchomp` (`Rating 92 (S tier, 20% usage)`), `farfetchd` (`Rating 15 (F tier)`), `wigglytuff` (`Rating 21 (F tier)`), `kingambit` (`Rating 97 (S tier)`), `meowstic-f-mega` (`Rating 36 (F tier)`): all have `WebPage` JSON-LD with `dateModified: "2026-11-28"` matching `sitemap.xml` `<lastmod>2026-11-28</lastmod>` and valid `primaryImageOfPage`. |
| **5** | **Team Paste (`Farfetch’d`, `Meowstic-F`, `Floette-Mega`)** | **PASS** | All 6 pasted Pokémon imported cleanly on `/team` (`Farfetch’d`, `Meowstic-F`, `Floette-Mega`, `Garchomp`, `Incineroar`, `Rillaboom`). *(Note: non-Champions items/moves like Assault Vest / Knock Off on Incineroar are stripped by Champions legality validation as expected; guide should use Champions-legal sample moves/items if someone tests manually.)* |

---

## Screenshot

- [m86-feedback-404-desktop.png](m86-shots/m86-feedback-404-desktop.png) — `/feedback` returning `404.html` on `origin/claude/design6` (`7ab9d844`) public build.
