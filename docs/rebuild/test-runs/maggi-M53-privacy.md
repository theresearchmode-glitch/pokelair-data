# Maggi M53: Privacy Sweep (27 Routes, Fresh Contexts + Feedback Form)

- **Time (Eastern):** Sun Nov 29 12:25:51 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-batch5` `e9417e9c` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Verdict:** **ALL 27 / 27 ROUTES PASS — `0` cookies, `0` off-host requests, `0` personal identifiers in storage, `0` personal fields in feedback payload.**
- **Code changes:** None (report-only).

## 1. Per-Route Results (Fresh Context Per Route)

| Route | Cookies | Off-Host Requests | `localStorage` Keys | `sessionStorage` Keys |
|---|---:|---:|---|---|
| `/` | 0 | 0 | `cc2.seenNew="2026-11-redesign"` | *(none)* |
| `/team` | 0 | 0 | *(none)* | *(none)* |
| `/build` | 0 | 0 | *(none)* | *(none)* |
| `/battle` | 0 | 0 | *(none)* | *(none)* |
| `/calc` | 0 | 0 | *(none)* | *(none)* |
| `/speed` | 0 | 0 | *(none)* | *(none)* |
| `/types` | 0 | 0 | *(none)* | *(none)* |
| `/practice` | 0 | 0 | *(none)* | *(none)* |
| `/test-run` | 0 | 0 | *(none)* | *(none)* |
| `/meta` | 0 | 0 | *(none)* | *(none)* |
| `/usage` | 0 | 0 | *(none)* | *(none)* |
| `/sets` | 0 | 0 | *(none)* | *(none)* |
| `/winning-teams` | 0 | 0 | *(none)* | *(none)* |
| `/events` | 0 | 0 | *(none)* | *(none)* |
| `/archetypes` | 0 | 0 | *(none)* | *(none)* |
| `/this-week` | 0 | 0 | *(none)* | *(none)* |
| `/natures` | 0 | 0 | *(none)* | *(none)* |
| `/track-record` | 0 | 0 | *(none)* | *(none)* |
| `/how-it-works` | 0 | 0 | *(none)* | *(none)* |
| `/gifts` | 0 | 0 | *(none)* | *(none)* |
| `/news` | 0 | 0 | *(none)* | *(none)* |
| `/compare` | 0 | 0 | *(none)* | *(none)* |
| `/box` | 0 | 0 | *(none)* | *(none)* |
| `/about` | 0 | 0 | *(none)* | *(none)* |
| `/privacy` | 0 | 0 | *(none)* | *(none)* |
| `/feedback` | 0 | 0 | *(none)* | *(none)* |
| `/pokemon/garchomp` | 0 | 0 | *(none)* | *(none)* |

## 2. Storage Key Inventory (Across All 27 Fresh Visits)

- **`localStorage`:** Only 1 key written on first visit (`/`): `cc2.seenNew = "\"2026-11-redesign\""` (static release-note flag; no names, emails, or user IDs).
- **`sessionStorage`:** Empty (`0` keys across all 27 routes).
- **Cookies (`context.cookies()` & `document.cookie`):** `0` across all 27 routes.
- **External network requests:** `0` across all 27 routes (every request stayed on `127.0.0.1`).

## 3. Feedback Form (`/feedback` & `app/src/v2/pages/feedback.js:49-51`)

- **Checked (`scratch/m53-privacy.mjs` + `app/src/v2/pages/feedback.js:49-51`):**
  - Form has no email, name, handle, phone, or account input fields (`personalHit: []`).
  - Public `POST /api/feedback` body contains only `{ text, page, kind }` (after client-side `fbScrub` removes personal details) plus the one-time `CF-Turnstile-Response` header. No IP, user ID, name, or email is sent.

## 4. Commands Run

- `node .../scratch/m53-privacy.mjs` — **exit 0** — `routesChecked: 27, totalCookies: 0, totalOffHost: 0`.
