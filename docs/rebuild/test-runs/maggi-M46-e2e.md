# Maggi M46: Track Record & Score My Team End-to-End Verification

- **Time (Eastern):** Sat Nov 28 11:56:12 PM EST 2026 (`TZ=America/New_York date`)
- **Build tested:** Public site (`node public-site.mjs site`) from `origin/alt/hh-followup` `9ea32c93` with `origin/main` `out/` (`c4195282`), served over local HTTP (`127.0.0.1`).
- **Code changes:** None (all 30 team-paste checks and all 6 Track Record views passed with 0 errors and exact `out/` data match).

---

## 1. Score My Team (`/team`) — 5 Real Tournament Teams × 3 Widths × Day/Night = **30 / 30 PASS**

Decoded 5 real 6-Pokémon top-cut teams from `out/events.json` (`dict` + `events[].top[]`) into Showdown paste text and imported each via the Paste/Import UI on `/team`:

1. **Team 1** (`Friday Fight Night 83!`, `2026-11-27`): Gholdengo, Arcanine-Hisui, Raichu-Mega-Y, Rillaboom, Milotic, Staraptor-Mega
2. **Team 2** (`Chadweezy95 VGC Champions Tournament Ep 41`, `2026-11-27`): Sneasler, Salamence-Mega, Kingambit, Arcanine-Hisui, Rillaboom, Froslass-Mega
3. **Team 3** (`VGC Indigo League #8`, `2026-11-27`): Basculegion, Floette-Mega, Salamence-Mega, Sneasler, Incineroar, Rillaboom
4. **Team 4** (`Neme Weekly M-C Tour #77`, `2026-11-26`): Sneasler, Salamence-Mega, Kingambit, Arcanine-Hisui, Rillaboom, Froslass-Mega
5. **Team 5** (`Tenki's Cart Weekly #128`, `2026-11-26`): Incineroar, Dragonite-Mega, Rillaboom, Espathra, Charizard-Mega-Y, Grimmsnarl

| Route | Viewport | Theme | Teams Passed | Strength Score / Matchups / Suggestions / Team Checks | Console / Page Errors | Screenshot |
|---|---|---|---:|---|---:|---|
| `/team` | `390×844` | day | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_390_day.png` |
| `/team` | `390×844` | night | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_390_night.png` |
| `/team` | `768×1024` | day | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_768_day.png` |
| `/team` | `768×1024` | night | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_768_night.png` |
| `/team` | `1440×900` | day | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_1440_day.png` |
| `/team` | `1440×900` | night | **5 / 5** | All 4 sections rendered on every team | `0` | `docs/rebuild/test-runs/m46-shots/team1_1440_night.png` |

---

## 2. Track Record (`/track-record`) — **6 / 6 Views PASS, Every Number Matches `out/track.json`**

| Route | Viewport | Theme | Result | Console / Page Errors | Screenshot |
|---|---|---|---|---:|---|
| `/track-record` | `390×844` | day | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_390_day.png` |
| `/track-record` | `390×844` | night | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_390_night.png` |
| `/track-record` | `768×1024` | day | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_768_day.png` |
| `/track-record` | `768×1024` | night | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_768_night.png` |
| `/track-record` | `1440×900` | day | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_1440_day.png` |
| `/track-record` | `1440×900` | night | **PASS** | `0` | `docs/rebuild/test-runs/m46-shots/track_1440_night.png` |

### Exact Number-by-Number Cross-Check vs `out/track.json`

| Visible on `/track-record` | `out/track.json` Field / Formula | Value in `out/track.json` | Match? |
|---|---|---|---:|
| `Oct 29 tracking since` | `out/track.json` `.since` | `"2026-10-29"` | **Exact** |
| `31 days of ratings saved` | `out/track.json` `.since` → `.last` inclusive (`snaps: 30`) | `"2026-10-29"` → `"2026-11-28"` (`31` days) | **Exact** |
| `106 events checked so far` | `out/track.json` `.ev.length` | `106` | **Exact** |
| `879 top-8 teams` | `sum(out/track.json .ev[][6])` | `879` | **Exact** |
| `Rated 90+`: `26%` · `11 of 11` | `trRates` from `.ev[][7][0]`, `.ev[][8][0]`, `.ev[][6]`; `.mb[0]` | `26.18%` (`26%`); `[11, 11]` | **Exact** |
| `Rated 80–89`: `10%` · `19 of 19` | `trRates` from `.ev[][7][1]`, `.ev[][8][1]`, `.ev[][6]`; `.mb[1]` | `10.34%` (`10%`); `[19, 19]` | **Exact** |
| `Rated 70–79`: `4.8%` · `10 of 10` | `trRates` from `.ev[][7][2]`, `.ev[][8][2]`, `.ev[][6]`; `.mb[2]` | `4.85%` (`4.8%`); `[10, 10]` | **Exact** |
| `Rated Under 70`: `0.2%` · `129 of 305` | `trRates` from `.ev[][7][3]`, `.ev[][8][3]`, `.ev[][6]`; `.mb[3]` | `0.21%` (`0.2%`); `[305, 129]` | **Exact** |
| `130×` (`90+` vs `Under 70`) | `26% / 0.2%` (display rates) | `130×` | **Exact** |
| `Sneasler`: `359` top 8s · `won 36` · `97 rated` | `out/track.json` `.mons` entry `["Sneasler", 106, 95, 359, 36, ...]` | `359`, `36`, `RS(95)=97` | **Exact** |
| `Rillaboom`: `329` top 8s · `won 43` · `97 rated` | `out/track.json` `.mons` entry `["Rillaboom", 106, 94, 329, 43, ...]` | `329`, `43`, `RS(94)=97` | **Exact** |
| `Kingambit`: `308` top 8s · `won 43` · `96 rated` | `out/track.json` `.mons` entry `["Kingambit", 106, 92, 308, 43, ...]` | `308`, `43`, `RS(92)=96` | **Exact** |
| `Mega Venusaur`: `won 5` · `57 rated` | `out/track.json` `.mons` entry `["Venusaur-Mega", 106, 45, 14, 5, ...]` | `5`, `RS(45)=57` | **Exact** |
| `Toxapex`: `won 2` · `57 rated` | `out/track.json` `.mons` entry `["Toxapex", 106, 46, 16, 2, ...]` | `2`, `RS(46)=57` | **Exact** |
| `Mega Blaziken`: `won 2` · `53 rated` | `out/track.json` `.mons` entry `["Blaziken-Mega", 106, 41, 9, 2, ...]` | `2`, `RS(41)=53` | **Exact** |

---

## 3. Commands Run

- `node .../scratch/m46-e2e.mjs` — **exit 0** — `teamTotal: 30, teamPassed: 30, teamFailed: []`, `trackErrs: 0` across all 6 views.
