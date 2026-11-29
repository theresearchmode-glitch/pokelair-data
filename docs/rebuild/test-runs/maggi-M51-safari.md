# Maggi M51: Safari (WebKit) End-to-End Flows (`iPhone 13` & `iPad (gen 7)`)

- **Time (Eastern):** Sun Nov 29 12:21:25 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-batch5` `e9417e9c` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Engine & devices:** Playwright WebKit — `iPhone 13` (`390×664`) and `iPad (gen 7)` (`810×1080`).
- **Verdict:** **12 / 12 STEPS PASS (`0` `pageerror`s across both devices and fresh contexts).**
- **Code changes:** None.

---

## Results Table

| Device (WebKit) | Step | Result | Evidence | Screenshot |
|---|---|---|---|---|
| `iPhone 13` | 1. Paste real team (`Friday Fight Night 83!`) | **PASS** | `firstMon=Gholdengo`, `Strength Score=91`, `0` errors | `docs/rebuild/test-runs/m51-shots/iphone-13_1-paste.png` |
| `iPhone 13` | 2. Change one move & one item on My Team | **PASS** | `itemChanged=true`, `moveChanged=true` in Edit Set sheet | `docs/rebuild/test-runs/m51-shots/iphone-13_2-edit.png` |
| `iPhone 13` | 3. Save team & reload (still there) | **PASS** | `savedCount=1`, `firstMon=Gholdengo` before & after reload | `docs/rebuild/test-runs/m51-shots/iphone-13_3-reload.png` |
| `iPhone 13` | 4. Make team code & open in fresh WebKit context | **PASS** | `urlLen=792`, shared-team confirm sheet opened & loaded `slot0=Gholdengo`, `0` errors | `docs/rebuild/test-runs/m51-shots/iphone-13_4-teamlink.png` |
| `iPhone 13` | 5. Pick 4 on Battle (`/battle`) | **PASS** | `4` of `6` clicked → `4 picked` | `docs/rebuild/test-runs/m51-shots/iphone-13_5-battle.png` |
| `iPhone 13` | 6. Open & close Search + Info sheet (`/pokemon/garchomp`) | **PASS** | `search=true/true`, `info=true/true` | `docs/rebuild/test-runs/m51-shots/iphone-13_6-infosheet.png` |
| `iPad (gen 7)` | 1. Paste real team (`Friday Fight Night 83!`) | **PASS** | `firstMon=Gholdengo`, `Strength Score=91`, `0` errors | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_1-paste.png` |
| `iPad (gen 7)` | 2. Change one move & one item on My Team | **PASS** | `itemChanged=true`, `moveChanged=true` in Edit Set sheet | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_2-edit.png` |
| `iPad (gen 7)` | 3. Save team & reload (still there) | **PASS** | `savedCount=1`, `firstMon=Gholdengo` before & after reload | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_3-reload.png` |
| `iPad (gen 7)` | 4. Make team code & open in fresh WebKit context | **PASS** | `urlLen=792`, shared-team confirm sheet opened & loaded `slot0=Gholdengo`, `0` errors | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_4-teamlink.png` |
| `iPad (gen 7)` | 5. Pick 4 on Battle (`/battle`) | **PASS** | `4` of `6` clicked → `4 picked` | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_5-battle.png` |
| `iPad (gen 7)` | 6. Open & close Search + Info sheet (`/pokemon/garchomp`) | **PASS** | `search=true/true`, `info=true/true` | `docs/rebuild/test-runs/m51-shots/ipad-gen-7-_6-infosheet.png` |

---

## Commands Run

- `(cd /tmp/m51-pub && node public-site.mjs site)` — **exit 0** — `public-site: 1650 files in site (data: 15 documents, 2 empty: singles, status; left out: v2.js.map)`
- `node .../scratch/m51-safari.mjs` — **exit 0** — `12/12` WebKit steps pass, `0` `pageerror`s.
