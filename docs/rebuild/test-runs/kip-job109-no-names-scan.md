# Job 109 — Privacy & No-Names Scan on `origin/main` `out/**/*.json` (Report Only)

- **Date:** Sun Nov 29, 12:34 AM EST
- **Data scanned:** `origin/main` (`c4195282`) `out/**/*.json` (all **40** JSON files including `out/split/**`, **3,182,672** total string values)
- **Test scripts run from:** `origin/alt/hh-launch6` (`50697d47`) in a detached scratch worktree with `origin/main` `out/` checked out (repo `out/` untouched).

---

## 1. GitHub Gate Tests

| Command | Exit | Exact Last Line | Interpretation |
|---|---|---|---|
| `timeout 300 node app/test/no-names.mjs --out` | `1` | `no-names: 2814 player fields checked, 608 not an ID or stand-in in {"out/official.json:pk":608}` | **608 legacy `pk` arrays** on `origin/main` `out/official.json` (see Finding #1 below — zero plaintext names; all elements are `P\d{10}` HMAC tokens, already stripped by `hh-launch6`'s `scrub-names.mjs:59` and `official.mjs:195`). |
| `timeout 300 node experiments/model-leak-test.mjs` | `0` | `model-leak-test: all passed` | **PASS** — zero leakage in `out/model.json`. |

---

## 2. Wider Scan Across All 40 `out/**/*.json` Files (`3,182,672` Strings)

| Category | Hits | Details (`file :: JSON path`) |
|---|---|---|
| **Email addresses** (`/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/`, keys & values) | **0** | Clean. |
| **URLs with user/profile paths** (`/user/`, `/player/`, `/u/`, `/profile/`, `/@`, `twitter.com/`, `x.com/`, `bsky.app/profile/`, `twitch.tv/`, `youtube.com/@`, `discord.gg/`) | **0** | Clean. All **101** URLs across `out/` are official news (`champions-news.pokemon-home.com`), event pages (`victoryroad.pro`), or approved outlet/source pages. |
| **Social handles** (`@handle`, excluding `Species@Item` set features) | **0** | Clean. |
| **Non-PID `player` / `nm` / `winner` / `author` / `user` / `handle` / `who` / `email` fields** | **0** | Clean — every `player` value in `out/teams.json` (`90/90`), `out/events.json`, `out/official.json`, `out/split/events.json`, `out/split/events_2.json` matches `/^P\d{10}$/`. |
| **`out/official_compare.json` `examples[]`** | **0** | Clean. |
| **`out/official.json` `checks[].flags` & `checks[].notes`** | **3** *(benign)* | Numeric player-count comparisons only (no names):<br>- `out/official.json :: $.checks[3].notes[0]` = `"players: Victory Road 333, Liquipedia 332"`<br>- `out/official.json :: $.checks[5].notes[0]` = `"players: Victory Road 1013, Liquipedia 1011"`<br>- `out/official.json :: $.checks[9].notes[0]` = `"players: Victory Road 1081, Liquipedia 1082"` |
| **`out/official.json` `pk` arrays** *(caught by `no-names.mjs --out`)* | **608** | `out/official.json :: $.events[0..9].teams[*].pk` (608 teams across 10 events). Every element matches `/^P\d{10}$/` (arrays of 3–5 keyed HMAC hashes, **no plaintext names**). |

---

## Finding #1 — `out/official.json` `pk` Arrays on `origin/main` (`c4195282`)
- **What's there:** `origin/main:out/official.json` still has `$.events[0..9].teams[*].pk` (608 teams, each an array of 3–5 `P\d{10}` HMAC tokens).
- **Why `no-names.mjs --out` exited `1`:** `hh-launch6` added `app/test/no-names.mjs:19-20` forbidding `pk` in `out/official.json` (`if (t && 'pk' in t) { bad++; ... }`).
- **Already fixed on `hh-launch6`:** `official.mjs:195` no longer writes `pk` to `out/official.json`, and `scrub-names.mjs:59` deletes `pk` from `out/official.json`. Once `hh-launch6` merges to `main`, running `update.yml` (which runs `node scrub-names.mjs` at step 1 and `node official.mjs`) will clear all 608 `pk` arrays so `node app/test/no-names.mjs --out` passes `0` bad.
- **Plaintext name leakage on `origin/main`:** **0** across all 40 files and 3,182,672 strings.
