# M31 — Night-Mode Text Contrast Full Sweep (WCAG 2.1 + APCA 0.0.98G-4g, Report Only)

- **Date (EST):** Sat Nov 28 09:27:58 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m31-night-contrast` (report only; **no CSS changes**)
- **Built page swept:** `app/dist/v2.html` (`origin/claude/design6` `ca97d056` + `origin/main` `out/`) in Playwright with `colorScheme: 'dark'` and `reducedMotion: 'reduce'`, across **26 main routes** (`#home` through `#pokemon=garchomp`) at **390px** and **1440px**.
- **APCA formula cited:** **APCA-W3 `0.0.98G-4g`** (Myndex / W3C WCAG 3.0 Visual Contrast, `https://github.com/Myndex/SAPC-APCA`): `Y = 0.2126729*(R/255)^2.4 + 0.7151522*(G/255)^2.4 + 0.0721750*(B/255)^2.4`, soft clamp `Y <= 0.022 -> Y + (0.022 - Y)^1.414`, BoW `(Yb^0.56 - Yt^0.57)*1.14 - 0.027`, WoB `(Yb^0.65 - Yt^0.62)*1.14 + 0.027` (`* 100`).

---

## 1. Real Night-Mode WCAG AA Failures (Must Fix)

*(Filtered out `::before` / `background-image` painted cards whose DOM `backgroundColor` is transparent — `.f3-paper`, `.sdt-tile`, `.sp2-cs`, `.ntp-row`, `.np-btn`, `.bd-csw`, `.mb-card`.)*

| Page | Width | Selector | Sample Text | Colours (`fg` on `bg`) | Size / Weight | WCAG AA | APCA Lc | Status |
|------|-------|----------|-------------|------------------------|---------------|---------|---------|--------|
| **`#team`** | 390 & 1440 | **`button.is-w`** (inside `.pty2 .mtf-sum` white card) | `"Charizardite Y"` (items, moves, abilities) | `#62BEF7` (`--plot-text` night) on `#FFFFFF` (`--pty-card`) | `17px / 700` | **`2.05:1` FAIL** | **`+39.8`** | **NEW BUG** — white card stays `#FFFFFF` in night mode while `--plot-text` switches to light sky `#62BEF7` |
| **`#meta`** | 390 | **`b.rs-rk.u`** (`.rs-b.one .rs-rk`) | `"#1"` | `#FFFFFF` on `#E8364F` (`--k-nasty`) | `15px / 800` | **`4.14:1` FAIL** | **`-68.6`** | Same bug as M30 (passes as large text at 1440px `20px/800`) |
| **`#home`** | 1440 | **`span.f3-chip`** (Fighting type chip on receipt) | `"Fighting"` | `#17161A` (`--ink` day) on `#D0582A` | `13px / 700` | **`4.38:1` FAIL** | **`+35.3`** | Just below `4.5:1` AA threshold |
| `#team` | 390 & 1440 | `span.mtf-smp` | `"(sample)"` | `#62BEF7` (`--pty-sky`) on `#0078BF` (`--pty-band`) | `20–28px / 800` | `2.30:1` FAIL | `-32.3` | *Already fixed in `alt/hh-batch4b` (`team-frame.css`: `color: inherit`)* |
| `#team` | 390 & 1440 | `span.k-hint`, `span.tmk-bw` | `"Jump to:"`, `"Blue words are buttons."` | `#C9C4D6` (`--pty-sub`) on `#0078BF` (`--pty-band`) | `13px / 600` | `2.78:1` FAIL | `-42.1` | *Already fixed in `alt/hh-batch4b` (`team-frame.css`: `color: var(--pty-on)`)* |

---

## 2. Type Colours (`--ty-*` & `--pt-*`, 36 Tokens Total) — ALL PASS WCAG AA & APCA Lc 60+

Checked all 18 `--ty-*` and all 18 `--pt-*` tokens from `app/src/v2/css/tokens.css` with `#FFFFFF` text (unchanged in night mode):
- **`--ty-*` (18 types):** WCAG **`4.60:1` to `8.24:1`** (all PASS AA ≥ 4.5); APCA **`Lc -76.2` to `-93.1`** (all well above `|Lc| 60`). Lowest: `--ty-Fighting` (`#BE5718`, `4.60:1`, `Lc -76.8`), `--ty-Psychic` (`#D6316F`, `4.64:1`, `Lc -76.2`).
- **`--pt-*` (18 types):** WCAG **`4.88:1` to `8.39:1`** (all PASS AA ≥ 4.5); APCA **`Lc -79.0` to `-93.5`** (all well above `|Lc| 60`). Lowest: `--pt-Grass` (`#3F7F38`, `4.88:1`, `Lc -79.0`), `--pt-Fire` (`#9C6421`, `4.93:1`, `Lc -79.3`).

---

## 3. Body-Size Text (`< 18px`) Under APCA `|Lc| < 60` in Night Mode (Grouped by Token)

All groups below **PASS WCAG 2.1 AA** (`≥ 4.5:1`) on solid dark backgrounds, but score between **Lc 44 and Lc 58** under APCA 0.0.98G-4g:

| Token (Foreground) | Computed Hex (`fg` on `bg`) | WCAG Ratio | APCA Lc | Live Count | Representative Pages / Selectors |
|--------------------|-----------------------------|------------|---------|------------|----------------------------------|
| `--ink-3` / `--mvc-sub` | `#B0AAB8` on `#201F2D` (`--wash`), `#1D1C29` (`--surface`), `#12121B` (`--bg`) | `7.17–8.42:1` | **`-55.3` to `-57.1`** | **763** | `#home p.k-lead.f3-lead` (`17px`), `#team span.k-note` (`13px`), `#build small.k-form` (`13px`), `#usage small` (`13px`), `#tournaments`, `#box` |
| `--pick-text` / `--arn-hit-on` | `#F58DA1` on `#1D1C29` (`--surface`), `#12121B` (`--bg`) | `7.36–8.16:1` | **`-55.7` to `-56.8`** | **42** | `#weekly b.wk2-pt.u` (`17px`), `#gauntlet b.u.t` (`15px`), `#news p.nw2-k` / `h3.nw2-sh` / `small` (`13px`) |
| `--bad-text` | `#FF8A80` on `#1D1C29` (`--surface`), `#12121B` (`--bg`) | `7.36–8.15:1` | **`-55.7` to `-56.9`** | **17** | `#usage i.us-tr.down` / `span.us-trw` (`13px`), `#method b` (`16px`) |
| `--plot-text` at 85% opacity (`kit.css` `.k-chip small` on `ca97d056`) | `#56A4D6` on `#12121B` (`--bg`) | `6.82:1` | **`-48.6`** | **4** | `#meta button.k-chip small` (`13px/600`) *(opacity `.85` removed in `alt/hh-batch4b`)* |
| `--sd-them` | `#F08AD8` on `#14131C` (`--f3-panel`) | `8.19:1` | **`-57.4`** | **2** | `#practice p.np-eyebrow` (`13–15px/600`) |
| `--on-band-top` on `--bad` | `#12121B` on `#FF7A70` (`--bad`) | `7.33:1` | **`+54.0`** | **33** | `#calc b` (`15px/700`) |
| `--tier-ink` on `--tier-f` / `--tier-a` | `#14110F` on `#8A90A6` (`--tier-f`), `#FF6A3D` (`--tier-a`) | `5.93:1` / `6.61:1` | **`+44.5` / `+49.6`** | **4** | `#box span.mb-tier.u` (`13px/800`), `#meta button.np-link.gs-ball` (`15px/700`) |
| `--ink` on `#3E86E0` / `#F06428` / `#3FB84F` (receipt type chips) | `#17161A` on `#3E86E0`, `#F06428`, `#3FB84F` | `4.88–7.02:1` | **`+38.7` to `+52.9`** | **9** | `#home span.f3-t`, `span.f3-chip` (`13px/700`) |

*(Note: `--low-text` `#B8AA9C` on `#12121B` scores `Lc -57.7` / WCAG `8.50:1` and `--plate-link` `#62BEF7` on `--plate` `#343348` scores `Lc -54.7` / WCAG `6.24:1` by exact formula; neither was visible in the default resting states of the 26 routes without triggering a toast or low-confidence badge.)*

## Checks Run

- Playwright night-mode sweep across 26 routes × 2 widths (`390`, `1440`) on `app/dist/v2.html` (`origin/main` `out/`): exit code `0`.
- Token formula check over all 36 `--ty-*` and `--pt-*` tokens in `app/src/v2/css/tokens.css`: exit code `0`.
