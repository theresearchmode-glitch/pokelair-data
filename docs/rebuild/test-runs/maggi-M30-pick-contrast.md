# M30 — Small White Text on `--pick` / Pink Backgrounds Audit (Report Only)

- **Date (EST):** Sat Nov 28 09:25:35 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m30-pick-contrast` (report only; **no CSS changes**)
- **Scope:** Grepped all `app/src/v2/css/*.css` for `var(--pick)` and pink-derived backgrounds (`--k-nasty`, `--k-go`, `--sd-rd-nasty`, `--plot-seal`, `--f3-nasty`, `--arn-kb-ko`, `--pc-mark`, `--dp-pick`), then verified in Playwright across **26 routes**, **both builds** (Claude `app/dist/v2.html` + Public `public-site.mjs` with `origin/main` `out/`), **2 widths** (`390`, `1440`), and **2 themes** (`day`, `night`).

## Key Finding

1. **1 live WCAG AA failure on `--pick` / `--k-nasty` (`#E8364F`):**
   - **Page:** `#meta` (Ratings), **both Claude and Public builds**
   - **Selector:** `.rs-b.one .rs-rk` (`b.rs-rk.u`, text `"#1"`, `app/src/v2/css/ratings.css:12`: `background: var(--k-nasty); color: var(--k-on-go)`)
   - **At `390px` (day & night):** `#FFFFFF` on `#E8364F` = **`4.14:1`** at `15px` / `900` (day) & `15px` / `800` (night) → **not large text** (`< 18.66px`) → **FAIL** (needs `4.5:1`).
   - **At `1440px` (day & night):** same `#FFFFFF` on `#E8364F` (`4.14:1`), but `20px` / `900` (day) & `20px` / `800` (night) → **large text** (`≥ 18.66px` bold) → **PASS** (needs `3.0:1`).
2. **All `--k-go` / `--sd-rd-nasty` (`#DA2C48`) elements PASS everywhere:**
   - `#FFFFFF` on `#DA2C48` = **`4.74:1`** (`≥ 4.5:1`), passing WCAG AA for both normal text (`13px`–`17px`) and large text (`20px`–`36px`) in day and night on both builds.
3. **Conditional CSS rules using `background: var(--pick)` (`#E8364F` day / `#F0708A` night):**
   - `app/src/v2/css/plot.css:37` (`.pl-go`): overridden in live DOM on `#build` by `--plot-seal` (`#C41E35`, `#FFFFFF` = **`5.86:1`**, PASS).
   - `app/src/v2/css/plot.css:95` (`.pl-seal`) & `plot.css:102` (`.pl-tagr`): set `background: var(--pick); color: var(--on-mark)`. In day mode (`#FFFFFF` on `#E8364F` = `4.14:1`), any normal-size text (`< 18.66px` bold) inside `.pl-seal` or `.pl-tagr` that is not overridden to `--plot-seal` will fail WCAG AA; in night mode (`#12121B` on `#F0708A` = `6.98:1`), it passes. (Not rendered on default `#build` before hatching a team.)
   - `plot.css:94` (`.pl-catch::after`) & `plot.css:252` (`.pl-node`): decorative dots with no text.

## Audit Table — All `--pick` & Pink-Derived Backgrounds (Both Builds, 390 & 1440, Day & Night)

All rows verified identically on **both** Claude (`app/dist/v2.html`) and Public (`public-site.mjs`) builds.

| Page | Selector | Sample Text | Colours (`fg` on `bg`) | Size / Weight | Large? | Contrast | Result | Views |
|------|----------|-------------|------------------------|---------------|--------|----------|--------|-------|
| `#meta` | `b.rs-rk.u` (`.rs-b.one .rs-rk`) | `"#1"` | `#FFFFFF` on `#E8364F` (`--k-nasty`) | `15px` / `900` (day), `800` (night) | No | **`4.14:1`** | **FAIL** | 390 day & night |
| `#meta` | `b.rs-rk.u` (`.rs-b.one .rs-rk`) | `"#1"` | `#FFFFFF` on `#E8364F` (`--k-nasty`) | `20px` / `900` (day), `800` (night) | Yes | `4.14:1` | PASS | 1440 day & night |
| `#home` | `a.k-go.u` | `"Score My Team"` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `20–36px` / `800–900` | Yes | `4.74:1` | PASS | 390 & 1440, day & night |
| `#home` | `h4.u.sdt-t > a.sdt-go` | `"Damage Calculator"` | `#FFFFFF` on `#DA2C48` (`--sd-rd-nasty`) | `17px` / `800–900` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#home` | `span.sdt-open > b` | `"Open"` | `#FFFFFF` on `#DA2C48` (`--sd-rd-nasty`) | `15px` / `800` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#home` | `.sd-top ol > span.n` | `"Sneasler"` | `#FFFFFF` on `#D62C45` / `#B91E39` | `15px` / `700` | No | `4.88:1` / `6.35:1` | PASS | 1440 day / night |
| `#home` | `.sd-top ol > b.r.u`, `b.s.u` | `"1"`, `"97"` | `#17161A` on `#D62C45` / `#F2C1C9` on `#B91E39` | `20px` / `800–900` | Yes | `3.69:1` / `4.00:1` | PASS | 1440 day / night |
| `#build` | `button.pl-go.u > span` | `"Hatch it."` | `#FFFFFF` on `#C41E35` (`--plot-seal`) | `34px` / `900` | Yes | `5.86:1` | PASS | 390 & 1440, day & night |
| `#usage` | `button.k-go.u` | `"OPEN ITS FILE."` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `15px` / `800–900` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#news` | `span.k-tag.u.k-live` | `"One ends in 32 days"` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `15px` / `800–900` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#gauntlet` | `span.k-tag.u.k-bad` | `"They're better prepared"` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `15px` / `800–900` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#pokemon=garchomp` | `span.k-tag.u.k-bad` | `"▼ Falling"`, `"KO"` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `13–15px` / `800–900` | No | `4.74:1` | PASS | 390 & 1440, day & night |
| `#types` | `i.tc-bar > b.u` | `"4×"` | `#FFFFFF` on `#DA2C48` (`--k-go`) | `20px` / `800–900` | Yes | `4.74:1` | PASS | 390 & 1440, day & night |
| `#team`, `#sets`, `#tournaments`, `#events`, `#archetypes`, `#weekly`, `#speed`, `#calc`, `#types`, `#practice`, `#gauntlet`, `#track`, `#method`, `#gifts`, `#news`, `#feedback`, `#pokemon=garchomp` | `.k-go.u` primary CTA buttons | `"PLAN IT IN BATTLE."`, `"USE THIS TEAM."`, `"SEND IT."`, etc. | `#FFFFFF` on `#DA2C48` (`--k-go`) | `20–36px` / `800–900` | Yes | `4.74:1` | PASS | 390 & 1440, day & night |

*(Bonus incidental note outside `--pick`: on `#home`, Fighting type chip `span.f3-chip` `#17161A` on `#D0582A` measured `4.38:1` at `13px/700`; full type-colour sweep follows in M31.)*

## Checks Run

- CSS grep: `rg -n "background[^;]*(--pick|--k-go|--pty-hot|--logo-pink|--k-nasty|--f3-nasty|--sd-rd-nasty|--arn-kb-ko|--pc-mark|--dp-pick)" app/src/v2/css/` → exit code `0`
- Playwright sweep across 26 routes × 2 widths (`390`, `1440`) × 2 themes (`light`, `dark`) on both Claude (`app/dist/v2.html`) and Public (`public-site.mjs` with `origin/main` `out/`) builds → exit code `0` (`580` total pink/warm-bg text entries checked, `1` `--pick`/`--k-nasty` WCAG AA failure: `.rs-b.one .rs-rk` at `390px`).
