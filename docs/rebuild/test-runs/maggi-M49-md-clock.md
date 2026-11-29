# Maggi M49: Reg M-D Night in the Browser (Faked Clock)

- **Time (Eastern):** Sun Nov 29 12:11:46 AM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-batch5` `037ff66a` with `origin/main` `out/` (`c4195282`, Reg M-C data), served over local HTTP (`127.0.0.1`).
- **Method:** Playwright `page.clock.install({ time })` at `Dec 1 20:55 ET` (`2026-12-02T01:55:00Z`), `Dec 1 21:01 ET` (`2026-12-02T02:01:00Z`), and `Dec 2 09:00 ET` (`2026-12-02T14:00:00Z`) × 4 routes (`Home /`, `Meta /meta`, `Pokémon /pokemon/garchomp`, `Score My Team /team`) × `day` and `night` = **24 states**.
- **Verdict:** **ALL 24 / 24 STATES PASS (`0` `pageerror`s, `0` `console.error`s).** The Home banner flips cleanly at `02:00 UTC` (`21:00 ET` Dec 1) from `"Reg M-D is coming..."` to `"Reg M-D has started: our numbers switch to it at the next data update"`, while Meta/Pokémon/Team honestly continue labelling the M-C data as `Reg M-C` until the data job switches `perf.json`.
- **Code changes:** None (report-only).

---

## Results Table (24 States)

| Faked Clock (ET / UTC) | Route | Theme | Countdown / Banner / Regulation Text | Errors | Screenshot |
|---|---|---|---|---:|---|
| `Dec 1 20:55 ET` (`01:55Z`) | `/` | day | `Reg M-D is coming: M-C ends Dec 2, 1:59 AM (today), with the Dec 2 balance patch` | 0 | `docs/rebuild/test-runs/m49-shots/dec1-2055et_home_day.png` |
| `Dec 1 20:55 ET` (`01:55Z`) | `/` | night | `Reg M-D is coming: M-C ends Dec 2, 1:59 AM (today), with the Dec 2 balance patch` | 0 | `docs/rebuild/test-runs/m49-shots/dec1-2055et_home_night.png` |
| `Dec 1 20:55 ET` (`01:55Z`) | `/meta` | day / night | `Reg M-C doubles · 18,009 tournament teams` | 0 | `dec1-2055et_meta_{day,night}.png` |
| `Dec 1 20:55 ET` (`01:55Z`) | `/pokemon/garchomp` | day / night | `Reg M-C` | 0 | `dec1-2055et_pokemon_{day,night}.png` |
| `Dec 1 20:55 ET` (`01:55Z`) | `/team` | day / night | `Legal for Reg M-C ✓` · `Reg M-C Team Sheet` | 0 | `dec1-2055et_team_{day,night}.png` |
| `Dec 1 21:01 ET` (`02:01Z`) | `/` | day | `Reg M-D has started: our numbers switch to it at the next data update` | 0 | `docs/rebuild/test-runs/m49-shots/dec1-2101et_home_day.png` |
| `Dec 1 21:01 ET` (`02:01Z`) | `/` | night | `Reg M-D has started: our numbers switch to it at the next data update` | 0 | `docs/rebuild/test-runs/m49-shots/dec1-2101et_home_night.png` |
| `Dec 1 21:01 ET` (`02:01Z`) | `/meta` | day / night | `Reg M-C doubles · 18,009 tournament teams` | 0 | `dec1-2101et_meta_{day,night}.png` |
| `Dec 1 21:01 ET` (`02:01Z`) | `/pokemon/garchomp` | day / night | `Reg M-C` | 0 | `dec1-2101et_pokemon_{day,night}.png` |
| `Dec 1 21:01 ET` (`02:01Z`) | `/team` | day / night | `Legal for Reg M-C ✓` · `Reg M-C Team Sheet` | 0 | `dec1-2101et_team_{day,night}.png` |
| `Dec 2 09:00 ET` (`14:00Z`) | `/` | day | `Reg M-D has started: our numbers switch to it at the next data update` | 0 | `docs/rebuild/test-runs/m49-shots/dec2-0900et_home_day.png` |
| `Dec 2 09:00 ET` (`14:00Z`) | `/` | night | `Reg M-D has started: our numbers switch to it at the next data update` | 0 | `docs/rebuild/test-runs/m49-shots/dec2-0900et_home_night.png` |
| `Dec 2 09:00 ET` (`14:00Z`) | `/meta` | day / night | `Reg M-C doubles · 18,009 tournament teams` | 0 | `dec2-0900et_meta_{day,night}.png` |
| `Dec 2 09:00 ET` (`14:00Z`) | `/pokemon/garchomp` | day / night | `Reg M-C` | 0 | `dec2-0900et_pokemon_{day,night}.png` |
| `Dec 2 09:00 ET` (`14:00Z`) | `/team` | day / night | `Legal for Reg M-C ✓` · `Reg M-C Team Sheet` | 0 | `dec2-0900et_team_{day,night}.png` |

All 24 PNGs are saved in `docs/rebuild/test-runs/m49-shots/`.

---

## Commands Run

- `node .../scratch/m49-clock.mjs` — **exit 0** — 24 states verified (`0` errors, 24 screenshots).
