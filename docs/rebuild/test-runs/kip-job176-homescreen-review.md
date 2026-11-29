# Kip Job 176 — Bug Review of `origin/alt/hh-batch8...origin/alt/hh-homescreen` (`62238b95c`)

- **Date / time:** Sun Nov 29, 9:05 AM EST (`TZ=America/New_York date`)
- **Diff reviewed:** `git diff origin/alt/hh-batch8...origin/alt/hh-homescreen` (`d527ddc72`..`62238b95c`, 11 files, +176 / −10 lines)
- **Method:** Code reading only (`git diff`, `grep -rn`, direct file reads). Browser checks **not checked** on this machine (needs a browser check: HH/Maggi/Sky).

---

## Findings Summary

| Severity | File:line | Finding |
|---|---|---|
| **HIGH (real launch bug)** | `app/src/v2/shell.js:294,648` + `app/build.mjs:129` | **`--split-routes` hides `"Get the App"` in both the footer and Search on `nastyplot.org`.** `install.js` is lazy-loaded in `ROUTE_CHUNKS`, so `V2.pages.install` is `undefined` on initial draw of every page except `/install` (and on static `/pokemon` + `/404.html`). |
| **LOW (cosmetic)** | `app/src/v2/css/shell.css:115` | On phones (`<= 699.98px`) with **8 links** (public owner: Send Feedback + Get the App + Owner), `repeat(2, max-content)` + `:last-child{grid-column:1/-1}` puts `Owner` alone on row 4 above `Sources and Credits`. Also at `<= 359.98px`, `:115` (`(0,2,2)`) beats `:122` (`(0,1,2)`) so `column-gap` stays `24px` (`var(--s6)`) instead of `8px` (still fits ~249 px in 288 px at 320). |
| **LOW (UX / dead code)** | `app/src/v2/pages/install.js:33,41` | Unused `const E = V2.esc` at `:33`; `v2slide` handler at `:41` calls full `V2.redraw()`, dropping keyboard focus from the device slider. |
| **LOW (wording / punctuation)** | `app/src/v2/pages/install.js:10,13,16` | Trailing periods missing on steps that end with `''` (`iPhone` 3–5, `iPad` 3–5, `Android` 4) while steps 1–2 end with `.`; `iPhone` omits Apple's Compact-Tabs `More` note and iOS Chrome; `Computer` step 2 says `Click Install in the address bar` (Chrome's label; Edge's menu path is covered in `alt`). |

---

## Detailed Review (Facts Only)

### 1. Real Bug: `--split-routes` hides `"Get the App"` in footer, Search, and static pages (`app/src/v2/shell.js:294,648`, `app/build.mjs:129`)
- **What's wrong:**
  - `app/build.mjs:129` puts `install: ['src/v2/pages/install.js']` in `ROUTE_CHUNKS`. On the public site (`public-site.mjs:23` passes `--split-routes`), `install.js` is split out of `v2.js` into `/routes/install.js?v=...` and is not executed until either `/install` is opened (`V2.loadRoute('install')`, `shell.js:714`) or `V2.warmRoutes()` finishes 4+ seconds after `load` (`shell.js:694-697`).
  - Meanwhile, `app/src/v2/shell.js:648` gates the footer link on `${V2.pages.install ? '<a href="#install">Get the App</a>' : ''}`, and `app/src/v2/shell.js:294` gates Search (`V2.findOk`) on `(k !== 'install' || !!V2.pages.install)`.
  - Compare with `"Send Feedback"` right beside it (`shell.js:698-700,711`): `V2.FB` is explicitly initialized in the main bundle as `{ok: !!window.__NP_PUBLIC, from: ''}` precisely because `--split-routes` defers `feedback.js`.
- **How to reproduce:**
  1. Open `https://nastyplot.org/` (or `/team`, `/meta`, `/pokemon/garchomp`) on a `--public --split-routes` build.
  2. On initial draw, `V2.pages.install` is `undefined` → **footer has no `"Get the App"` link** (only 6 links instead of 7). Even after `V2.warmRoutes()` loads `/routes/install.js` 4 s later, `warmRoutes()` does not call `V2.redraw()`, so the footer link stays absent until the user navigates.
  3. Press `/` (Search) within the first 4 seconds and type `"app"` or `"install"` → **`"Get the App"` is filtered out by `V2.findOk`**.
  4. `app/static-pages.mjs:38-52` opens `/no-such-page-static-build` (never visits `/install` and completes before `warmRoutes()`'s 4 s timer), so `/pokemon` and `/404.html` bake a footer **without `"Get the App"`**.
- **Smallest fix:** Gate both `shell.js:294` and `shell.js:648` on `!!(V2.pages.install || (window.__NP_PUBLIC && window.__NP_ROUTES && window.__NP_ROUTES.install))` (or simply `!!window.__NP_PUBLIC`, matching `install.js:33` and `V2.FB.ok` at `shell.js:711`).

---

### 2. `app/src/v2/pages/install.js`
- **Escaping (`:8-40`):** Clean. `V2.insTags` (`:27`) escapes every button label (`V2.esc(n)`). `V2.insSteps` (`:28-32`) escapes every step part (`E(p)`), `d.alt` labels (`E(k)`), `d.other` (`E(d.other)`), and `d.src` URLs and names (`E(u)`, `E(n)`). All `V2.INS_DEV` strings are hardcoded literals (`:8-23`).
- **`V2.insGuess` on iPadOS desktop UA (`:25-26`):** Clean. `touchMac = /Macintosh/.test(u) && navigator.maxTouchPoints > 1` catches iPadOS 13+ Safari (which sends a `Macintosh` UA with `maxTouchPoints === 5`), returning `'ipad'`. Safe if `maxTouchPoints` is `undefined` (`undefined > 1` is `false`).
- **The `v2slide` event (`:41`):** Wired to `e.detail.key === 'insdev'`, updates `V2.insUi.dev = e.detail.value` and calls `V2.redraw()`. Works functionally; minor UX note: full `V2.redraw()` drops keyboard focus from the `.np-slide` button (unlike `team.js:171` which swaps only the inner list).
- **Non-public build (`:33`):** `if (window.__NP_PUBLIC) V2.pages.install = { ... }` ensures `V2.pages.install` does **not** exist inside Claude or `--preview-data` builds (`#install` falls through to `notfound`). Clean.
- **Dead var (`:33`):** `const E = V2.esc` inside `draw()` is unused.

---

### 3. Routing, Build, Sitemap, SEO & `--split-routes`
- **`app/shared/pub-paths.json:27` & `app/src/v2/shell.js:459` (`V2.PUB_PATHS`):** Both include `install: '/install'`.
- **`docs/rebuild/seo-titles-draft.md:33`:** `| install | /install | Get the NastyPlot App: Add It to Your Home Screen | Add NastyPlot to your iPhone, iPad, Android or computer home screen in a few taps. It opens full screen like an app. Free, no app store. |` — parsed into `seoRows` (`app/build.mjs:241-251`) with `key: 'install'`, `path: '/install'`.
- **`dist/install.html` & `dist/sitemap.xml`:** `app/build.mjs:307,311` matches `/install` into `ownFileRows`; `:443-455` writes `dist/install.html` with its SEO `<title>`, `<meta name="description">`, canonical `https://nastyplot.org/install`, and `<link rel="preload" as="script" href="/routes/install.js?v=...">`; `:303-304` includes `https://nastyplot.org/install` in `dist/sitemap.xml`. Clean.
- **`app/parts-v2.json:38,72`:** Adds `["install", "src/v2/css/install.css"]` (last CSS layer) and `"src/v2/pages/install.js"`.
- **`--split-routes` loading `/install` directly (`app/build.mjs:129`, `shell.js:714`):** Visiting `/install` directly triggers `V2.loadRoute('install')` → fetches `/routes/install.js?v=...` → sets `V2.pages.install` → calls `V2.draw()`. Works cleanly. (Only the footer/Search visibility on *other* routes is broken by Finding #1.)

---

### 4. Footer `:has(> :nth-child(7))` Rules (`app/src/v2/css/shell.css:54-55,111-122`)

Link counts in `shell.js:648` (base 5: `How We Calculate`, `About`, `Privacy`, `Contact`, `Sources and Credits`):
- **Claude visitor:** 5 links
- **Claude owner (no Feedback):** 6 links (`+ Owner`)
- **Public visitor (once Finding #1 is fixed):** 7 links (`+ Send Feedback + Get the App`) — also **Claude owner with Feedback** = 7 links
- **Public owner (once Finding #1 is fixed):** 8 links (`+ Send Feedback + Get the App + Owner`)

| Width | 6 links | 7 links | 8 links |
|---|---|---|---|
| **Phones (`<= 699.98px`)** | `:115` (`:nth-child(7)`) and `:121` (`:nth-child(5):last-child`) both skip; normal flex wrap (`:54`), 1-col at `<= 359.98px` (`:55`). Clean. | `:115` matches: 2-col grid (`repeat(2, max-content)`, `column-gap: var(--s6)`), 3 even rows of 2 + `Sources and Credits` spanning full width (`:last-child{grid-column:1/-1}`). Note: at `<= 359.98px`, `:115` `(0,2,2)` beats `:122` `(0,1,2)`, keeping `24px` gap (~249 px wide in 288 px at 320: fits). | `:115` matches: 3 rows of 2 + **`Owner` alone on row 4** + `Sources and Credits` spanning row 5 (`grid-column: 1/-1`). Minor visual lone item for public owner only. |
| **`700–799.98px`** | `:116` does not match; `:114` (`column-gap: var(--s3); flex-wrap: wrap`) applies. Clean. | `:116` matches: `4 + 3` (`row-gap: 0`, zero-height `::before` break). Clean. | `:116` matches: `4 + 4` (`row-gap: 0`, zero-height `::before` break). Clean. |

*(Unrelated dead CSS carried over: `shell.css:111` `700–799.98px` `column-gap: var(--s4)` is still shadowed by `:114` `700–859.98px` `column-gap: var(--s3)`.)*

---

### 5. Step Wording Check (`install.js:9-23` vs Job 173 Draft & Vendor Help Pages)

| Device / Browser | Button names vs vendor help page | Notes / discrepancies vs Job 173 draft |
|---|---|---|
| **iPhone (Safari)** (`install.js:9-11`) | `Safari`, `Share`, `Add to Home Screen`, `Open as Web App`, `Add` — **all exact** (Apple Support `open-as-web-app-iphea86e5236/ios`). | Steps 3–5 lack trailing periods (`''` instead of `'.'`). Omits Apple's Compact-Tabs `More` note and `Edit Actions` fallback (shorter; reasonable). Omits Chrome on iOS (draft had a section for Chrome on iPhone & iPad). |
| **iPad (Safari)** (`install.js:12-14`) | `Safari`, `Share`, `View More`, `Add to Home Screen`, `Open as Web App`, `Add` — **all exact** (Apple Support `open-as-web-app-ipad8f1f7a29/ipados`). | Steps 3–5 lack trailing periods; step 3 reads `"Tap View More then Add to Home Screen"` (no comma before `then`). |
| **Android (Chrome)** (`install.js:15-18`) | `Chrome`, `More`, `Install and create shortcut`, `Install` — **all exact** (Google Chrome Help `9658361` Android). | Step 4 lacks trailing period. Correctly avoids unverified Samsung Internet menu wording with `other` line. |
| **Computer (Chrome, Edge, Mac Safari)** (`install.js:19-23`) | Chrome: `More`, `Cast, save, and share`, `Install page as app…` (`9658361` Desktop). Edge: `Settings and more`, `More tools`, `Apps`, `Install this site as an app` (Microsoft Support). Mac Safari: `File`, `Add to Dock`, `Add` (Apple Support `104996`). — **all exact**. | Step 2 says `Click Install in the address bar.` (Chrome's label; Edge shows an app-available icon / prompt rather than a button labeled `Install`, though Edge's exact menu path is right below in `alt`). |
