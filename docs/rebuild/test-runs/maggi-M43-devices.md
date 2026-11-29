# Maggi M43: Real Device Emulation Sweep (WebKit + Chromium)

- **Time (Eastern):** Sat Nov 28 11:33:36 PM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-followup` `9ea32c93` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Scope:** 6 Playwright device profiles (4 WebKit + 2 Chromium) × 26 routes = **156 device-route states**.
- **Code changes:** None (all findings are visual/CSS layout or tap-target sizing items for HH; 0 JS/logic errors).

---

## 1. Per-Device Summary Table

Checked via `scratch/m43-devices.mjs` (Playwright `webkit` + `chromium`, `reducedMotion: 'reduce'`).

| Device | Engine | Viewport | Routes | `pageerror` | Horizontal Scroll | Real Clipped Text | Bottom Bar Covers Content | Overlap Routes (Real / Total) |
|---|---|---|---:|---:|---:|---:|---|---:|
| `iPhone 13` | WebKit | `390×664` | 26 | **0** | **0** | **0** | **No** (`31px` clearance above `.np-bar`) | 2 real / 4 raw |
| `iPhone SE` | WebKit | `320×568` | 26 | **0** | **0** | **0** | **No** (`footer` `padding-bottom: 88px` vs `57px` bar) | 4 real / 5 raw |
| `iPad (gen 7)` | WebKit | `810×1080` | 26 | **0** | **0** | **0** | **No** (no bottom bar) | 2 real / 3 raw |
| `iPad Pro 11 landscape` | WebKit | `1194×834` | 26 | **0** | **0** | **0** | **No** (no bottom bar) | 2 real / 4 raw |
| `Pixel 7` | Chromium | `412×839` | 26 | **0** | **0** | **0** | **No** (`footer` `padding-bottom: 88px` vs `57px` bar) | 2 real / 4 raw |
| `Galaxy S9+` | Chromium | `320×658` | 26 | **0** | **0** | **0** | **No** (`footer` `padding-bottom: 88px` vs `57px` bar) | 4 real / 5 raw |

- **Bottom tab bar verification (`iPhone 13`, WebKit):** `.np-bar` sits at `top: 607px` (`height: 57px`); `footer.np-foot` has `padding-bottom: 88px` so the lowest footer links (`Send Feedback`, `Sources and Credits`) end at `bottom: 576px` — **`31px` clear above `.np-bar`**. No page content is ever covered by the bottom bar.

---

## 2. Visual Overlap Findings for HH (with Screenshots)

Screenshots saved in `docs/rebuild/test-runs/m43-shots/`:

1. **`/gifts` — ALL 6 devices (Medium):** `button.k-go.u` (`COPY CODE.`) overlaps `a` (`levelup.com`) by `71×19 px`.
   - Screenshots: `docs/rebuild/test-runs/m43-shots/iphone-13_gifts.png`, `docs/rebuild/test-runs/m43-shots/ipad-gen-7-_gifts.png`
2. **`/build` — 320px phones (`iPhone SE`, `Galaxy S9+`) (Medium):** `button.np-link` (`Copy for Showdown`) overlaps `button.np-link` (`Set as Opponent ›`) by `109×24 px`.
   - Screenshot: `docs/rebuild/test-runs/m43-shots/iphone-se_build.png`
3. **`/pokemon/garchomp` — 320px phones (`iPhone SE`, `Galaxy S9+`) (Medium):** `button.is-w` (`Choice Scarf`) overlaps `button.is-w` (`Sitrus Berry`) by `33×24 px`.
   - Screenshot: `docs/rebuild/test-runs/m43-shots/iphone-se_pokemon-garchomp.png`
4. **`/battle` — ALL 6 devices (Low):** `button.bt-sx` (`Kingambit` / `Garchomp` / `Mega Charizard Y`) and `a.np-link` (`Change on My Team ›`) bounding boxes overlap vertically by `7 px`.
   - Screenshot: `docs/rebuild/test-runs/m43-shots/iphone-13_battle.png`

*(Intentional slanted/tilted CSS geometry excluded as non-bugs: `/speed` `.k-chip` `6px` skew overlap, `/build` `.pl-pl` `4px` skew overlap, `/` `iPad Pro 11 landscape` top-10 flag `6px` tilt overlap.)*

---

## 3. Tap Targets Under `44px` (Grouped List for HH)

Checked across all 6 devices (excluding inline prose `<a>` links inside paragraphs/footnotes):

| Selector | Min Size (`W×H`) | Devices | Sample Route / Text | Note |
|---|---:|---|---|---|
| `.np-head > a.logo` | `28×44` | Phones (`iPhone 13/SE`, `Pixel 7`, `Galaxy S9+`) | `/` (`NastyPlot, Home`) | Height is `44px`, width is `28px` |
| `.np-nav > a` | `35×44` | iPads (`iPad gen 7`, `iPad Pro 11`) | `/` (`Home`) | Height is `44px`, width is `35px` |
| `.f3-pl > a.f3-bar` | `72×28` (phones) / `360×34` (iPads) | All 6 | `/` (`91`) | Rating bar link height `28–34px` |
| `.u > a.sdt-go` | `60×16` | All 6 | `/` (`Damage Calculator`) | Inner `<a>` text height inside `>= 44px` `.sdt-tile` card |
| `.np-field > input` | `123×22` | All 6 | `/build` | Input inside taller `.np-field` label wrapper |
| `.pl-chint > button.np-link` | `148×18` | Phones | `/build` (`How Cores Are Ranked ›`) | Text-button height `18px` |
| `.bt-lsay > button.bt-lfour` | `104×26` | Phones | `/battle` (`0 of 4 picked`) | Button height `26px` |
| `.tc-team > button.tc-tm` | `41×50` | 320px (`iPhone SE`, `Galaxy S9+`) | `/types` (`Whimsicott`) | Width `41px` at 320px |
| `.pk-ai > button.is-w` | `48×43` | WebKit (`iPhone 13/SE`, `iPad`) | `/pokemon/garchomp` (`Choice Scarf`) | `43px` height (`1px` under `44px`) |
| `.mtf-do > button.np-link.sx-a` | `43×44` | All 6 | `/team` (`Lock`) | `43px` width (`1px` under `44px`) |

---

## 4. Commands Run

- `(cd /tmp/m43-pub && node public-site.mjs site)` — **exit 0** — `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
- `node .../scratch/m43-devices.mjs` — **exit 0** — `156` device-route states (`0` errors, `0` h-scroll, `0` real clipped text)
- Bottom bar footer clearance check (`iPhone 13`, WebKit) — **exit 0** — `{"barTop": 607, "maxContentBottom": 576, "coveredByBar": false}`
