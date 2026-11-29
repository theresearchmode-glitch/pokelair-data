# Kip Job 139 — Side-Effect Audit of HH's Overnight CSS Changes (`alt/gemini-job139`)

- **Date:** Sun Nov 29, 2026, 4:24 AM EST
- **Audited commit:** `origin/alt/hh-batch7` (`checked` via `grep -rn` across `app/src/v2/` + `node app/test/v2-guard.mjs`)
- **Overall verdict:** **CLEAN — 0 unintended side effects, 0 `v2-guard` violations.**

## Selector-by-Selector Audit

| # | Selector & `file:line` | Every place reached in `app/src/v2/` (JS & CSS) | Could another page look different? | `v2-guard` compliance |
|---|---|---|---|---|
| 1 | `.f3-leg` (`app/src/v2/css/pubhome-f3.css:23-24, 80, 104`) | JS: `app/src/v2/pages/pubhome-f3.js:46` only. CSS: `pubhome-f3.css` only. | **No** — exclusive to public Home receipt legend. | **Clean** (`--s4`, `--s2`, `--gut`; no raw px/colours). |
| 2 | `@media (min-width:700px) and (max-width:799.98px) { .np-foot>nav { column-gap: var(--s4) } }` (`app/src/v2/css/shell.css:111`) | JS: `app/src/v2/shell.js:648` (shared site footer on **every** page, public & Preview). CSS: `shell.css:98-117`, `components.css:176-177`. | **Yes (intended)** — applies to every page's footer at `700–799.98px` so the 6 shared footer links (7 in Preview with `Owner`) fit inside the edge instead of clipping `Sources and Credits`. Tap targets (`--tap` in `components.css:177`) unchanged. | **Clean** (spacing token `--s4`). |
| 3 | `@media (max-width:359.98px) { .f3-big { font-size: var(--t28) } .f3-ft { padding-left: var(--s3); padding-right: var(--s3) } }` (`app/src/v2/css/pubhome-f3.css:128`) | JS: `app/src/v2/pages/pubhome-f3.js:59` only. CSS: `pubhome-f3.css:54-58, 85, 95, 121, 125, 128` only. | **No** — exclusive to public Home receipt footer under `360px`. | **Clean** (type token `--t28`, spacing token `--s3`). |
| 4 | `@container dp (max-width:437.98px) { .sdp .dp-small .dp-long .dp-lh { font-size: var(--t20) } }` (`app/src/v2/css/sd-dispatch.css:182`) | JS: `.sdp` only in `app/src/v2/pages/stampede-post.js:49` (Home "The post is in." band) → `dispatch.js:153` (`.dp-small`) → `dispatch.js:111` (`.dp-long` when `L.t.length > 48`). CSS: `sd-dispatch.css:182`, `sd-post.css:103-105`. | **No** — `#news` (full Dispatch page) has neither `.sdp` nor `.dp-small`, and short headlines (`<= 48` chars) lack `.dp-long`. Only affects long lead headlines inside Home's compact Dispatch card when the `dp` container is `< 438px`. | **Clean** (type token `--t20`). |
| 5 | `:root[data-theme="night"] .pk-verdict em { color: color-mix(in srgb, var(--pk-t1, var(--k-plot-text)) 60%, var(--ink)) }` (`app/src/v2/css/pages.css:3620`) | JS: `app/src/v2/pages/pokemon.js:39` only. CSS: `pages.css:3618-3620, 3642, 3647, 3718` only. | **No** — exclusive to Pokémon pages' verdict line in night mode. | **Clean** (tokens only: `--pk-t1`, `--k-plot-text`, `--ink`; no raw colours). |

## Commands Run

1. `grep -rn` across `app/src/v2/` for `f3-leg`, `np-foot`, `f3-big`, `f3-ft`, `dp-small`, `dp-long`, `dp-lh`, `pk-verdict`, and `\bsdp\b` → verified exact reach above.
2. `timeout 300 node app/test/v2-guard.mjs` → `exit=0`, last line: `v2 guard: clean (no !important outside reduced motion, no id selectors, type and spacing on the scale, colours only in tokens.css)`
