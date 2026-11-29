# Maggi M47: Keyboard-Only Accessibility Pass

- **Time (Eastern):** Sat Nov 28 11:57:55 PM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-followup` `9ea32c93` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Verdict:** **ALL PASS (0 keyboard-only bugs).** Every tested route is Tab-reachable, has a visible `3px solid var(--plot)` focus indicator on every stop, has 0 keyboard traps, and closes every pop-up cleanly on `Escape`.
- **Code changes:** None.

---

## 1. Tab Order, Reachability, Focus Visibility, and Trap Check

Checked via `scratch/m47-keyboard.mjs` (`50` consecutive `Tab` presses per route at `1440×900`, `reducedMotion: 'reduce'`) plus CSS verification of parent-ring rules:

| Route | Tab Steps / Unique Stops | Keyboard Trap? | Focus Ring Visible? | Notes |
|---|---:|---|---|---|
| **Home (`/`)** | `50` / `50` | **No** | **Yes (100%)** | `a.sdt-go` suppresses its own outline (`sd-tools.css:18`) and draws `outline: 3px solid var(--plot); outline-offset: 4px` on its parent `.sdt-tile:has(.sdt-go:focus-visible)` |
| **Pokémon (`/pokemon/garchomp`)** | `50` / `47` | **No** | **Yes (100%)** | Direct `3px solid var(--plot)` on every stop (`base.css:12`) |
| **Score My Team / My Team (`/team`)** | `50` / `50` | **No** | **Yes (100%)** | Direct `3px solid var(--plot)` on every stop (`base.css:12`) |
| **Meta (`/meta`)** | `50` / `49` | **No** | **Yes (100%)** | Filter `input` draws `outline: 3px solid var(--plot); outline-offset: 3px` on its parent `.np-field:focus-within` (`components.css:89`) |

---

## 2. Pop-Up Keyboard Open (`Enter`) + `Tab` + Close (`Escape`)

| Pop-Up | Route | Trigger | Opened via `Enter`? | Closed via `Escape`? | Result |
|---|---|---|---:|---:|---|
| **Search modal** | `/` | `button[data-v2srch]` / `.np-srchb` | `true` | `true` | **PASS** |
| **Import / Paste Team modal** | `/team` | `[data-v2import]` | `true` | `true` | **PASS** |
| **Info sheet** | `/pokemon/garchomp` | `button.is-w` | `true` | `true` | **PASS** |
| **More menu** | `/team` | `[data-v2more]` | `true` | `true` | **PASS** |

---

## 3. Commands Run

- `node .../scratch/m47-keyboard.mjs` — **exit 0** — 4 routes × 50 Tabs (0 traps) + 4 pop-ups (`Enter` → `Tab` → `Escape` all pass).
- `rg -n "sdt-go|focus-within|focus-visible" /tmp/m46-pub/app/src/v2/css/{sd-tools,components,base}.css` — **exit 0** — confirmed parent focus rings on `.sdt-tile:has(.sdt-go:focus-visible)` and `.np-field:focus-within`.
