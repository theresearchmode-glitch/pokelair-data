# Kip Job 187 — `/install` (Get the App) SEO & Manifest Check (Node-Only)

- **Date / time:** Sun Nov 29, 11:00 AM EST 2026 (`TZ=America/New_York date`)
- **Revision inspected:** `origin/alt/hh-homescreen` at `b2a752478`
- **Important standing-rule note:** `node public-site.mjs <dir>` invokes `app/build.mjs --public`, which launches Playwright/Chromium (`app/build.mjs:325-378, 467` → `app/static-pages.mjs`). Per HH's standing rule for Kip's machine (never run `node public-site.mjs`, `app/build.mjs --public`, or anything that imports Playwright), the live `public-site.mjs` build was **not run** (`needs a browser check: HH/Maggi/Sky`). Every item below was verified in **pure Node + source inspection** on `b2a752478`, and the generated-artifact verification on a built `site/` directory is marked `not checked (needs a browser check: HH/Maggi/Sky)`.

---

## Check-by-Check Results

| # | Check | Source / pure-Node check (`b2a752478`) | Built `site/` artifact check |
|---|---|---|---|
| 1 | `/install` in `docs/rebuild/seo-titles-draft.md` | **Checked** (`node` read): `\| install \| /install \| Get the NastyPlot App: Add It to Your Home Screen \| Add NastyPlot to your iPhone, iPad, Android or computer home screen in a few taps. It opens full screen like an app. Free, no app store. \|` (title 49 chars, description 135 chars). | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 2 | `/install` in `sitemap.xml` | **Checked** (`app/build.mjs:251, 304-305`): `seoRows` parses `seo-titles-draft.md`; `urls = seoRows.filter(r => !['/box', '/compare'].includes(r.path)).map(r => \`  <url><loc>https://nastyplot.org${r.path}</loc><lastmod>${lastmod}</lastmod></url>\`)`. `/install` is not excluded, so `https://nastyplot.org/install` is emitted into `dist/sitemap.xml`. | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 3 | `/install` own `<title>`, `<meta name="description">`, canonical `https://nastyplot.org/install`, `og:title`, `og:description`, `og:url` | **Checked** (`app/shared/pub-paths.json` has `"install": "/install"`; `app/build.mjs:312, 403-405, 446`): `ownFileRows` includes `/install` (`pubPaths.includes('/install')`), and line 446 calls `ownHead(ph, r.title, r.desc, 'https://nastyplot.org/install')`, which writes `<title>`, `<link rel="canonical" href="https://nastyplot.org/install">`, `<meta property="og:url" content="https://nastyplot.org/install">`, `<meta name="description">`, `<meta property="og:title">`, and `<meta property="og:description">` from `seo-titles-draft.md`. | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 4 | Linked from footer of every public page | **Checked** (`app/src/v2/shell.js:657`, `app/src/v2/shell.js:468`, `app/static-pages.mjs:50-51`): `V2.shell()` renders `${window.__NP_PUBLIC ? '<a href="#install">Get the App</a>' : ''}` on every public page (gated on `window.__NP_PUBLIC`, not `V2.pages.install`, so `--split-routes` works on every page); `V2.PUB_PATHS.install = '/install'`; `static-pages.mjs:51` rewrites `#install` → `/install` on static `/pokemon` and `/404.html`. | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 5 | Found by Search (`V2.findPlaces` `'Get the App'`) | **Checked** (`app/src/v2/shell.js:297, 304`): `V2.findPlaces` contains `['install', 'Get the App']`; `V2.findOk()` keeps it whenever `!!window.__NP_PUBLIC`. | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 6 | Route chunk & CSS wired | **Checked** (`app/parts-v2.json`, `app/build.mjs:129`): `PARTS_css: [["install","src/v2/css/install.css"]]`, `PARTS_scripts: ["src/v2/pages/install.js"]`, `ROUTE_CHUNKS.install = ['src/v2/pages/install.js']`. | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 7 | `robots.txt` allows `/install` | **Checked** (`app/build.mjs:297`): writes `User-agent: *\nAllow: /\nSitemap: https://nastyplot.org/sitemap.xml\n` (allows `/install`). | `not checked (needs a browser check: HH/Maggi/Sky)` |
| 8 | `site.webmanifest` `start_url`, `scope`, `icons` resolve to files in build | **Checked** (`app/build.mjs:476-495`, PNG IHDR read in Node, + `experiments/home-screen-test.mjs --self-test`): `start_url: "/"`, `scope: "/"`, `icons`: `/icon-192.png` (`192x192`, `9422B`), `/icon-512.png` (`512x512`, `26966B`), `/icon-512-maskable.png` (`512x512`, `19957B`) — all 3 exist in `docs/brand/nastyplot-brand-assets/3-website-icons/` and are copied to `dist/` at `build.mjs:477`. `public-site.mjs` `ALLOW` includes `webmanifest`. | `not checked (needs a browser check: HH/Maggi/Sky)` |

---

## Commands Run & Exact Output Lines (`checked`)

1. `timeout 300 node experiments/home-screen-test.mjs --self-test` → `exit=0`
   - Exact last line: `home-screen-test (--self-test): all passed`
2. Pure-Node inspection of `docs/rebuild/seo-titles-draft.md`, `app/shared/pub-paths.json`, `app/parts-v2.json`, `app/build.mjs`, `app/src/v2/shell.js`, and brand icon PNG IHDRs → `exit=0`
   - `SEO_ROW: | install | /install | Get the NastyPlot App: Add It to Your Home Screen | Add NastyPlot to your iPhone, iPad, Android or computer home screen in a few taps. It opens full screen like an app. Free, no app store. |`
   - `PUB_PATHS.install: /install`
   - `PARTS_css: [["install","src/v2/css/install.css"]]`
   - `PARTS_scripts: ["src/v2/pages/install.js"]`
   - `ICON_IHDR: icon-192.png 192x192 9422B`
   - `ICON_IHDR: icon-512.png 512x512 26966B`
   - `ICON_IHDR: icon-512-maskable.png 512x512 19957B`
3. `node public-site.mjs <dir>` → **NOT RUN** (launches Playwright/Chromium via `app/build.mjs --public`; `needs a browser check: HH/Maggi/Sky`).
