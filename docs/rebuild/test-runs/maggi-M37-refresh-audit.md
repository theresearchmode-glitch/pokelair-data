# Maggi M37: NastyPlot Artifact Data Refresh Audit

- **Time (Eastern):** Sat Nov 28 10:17:15 PM EST 2026 (`TZ=America/New_York date`)
- **Branch:** `alt/maggi-m37-refresh-audit` (based on `origin/claude/design6` `0b283883`; `origin/live` & `origin/main` at `c4195282`; also checked `origin/alt/hh-golive` and `origin/alt/hh-followup` — neither changes `03-persistence.js`, `split-docs.mjs`, or `public-site.mjs`)
- **Scope:** Report-only audit comparing the NastyPlot data refresh document list, every `meta/*` read across both builds (`app/src/`), `split-docs.mjs` (including M17 `b04c61f1`), `out/split/index.json` on `origin/live`, `public-site.mjs`, and `app/build.mjs --preview-data`.
- **Code changes:** None (no page-side key is wrong).

---

## Summary Verdict

**All 15 active daily documents match end-to-end.** Every document the refresh writes is read by the page, and every active document the page reads is written by the refresh.

| Question | Result | Details |
|---|---|---|
| Documents the page reads that the refresh never writes | **2 legacy keys (`singles`, `status`) — intentional, safe** | Both are in `META_KEYS` (17 keys), excluded from `V2.dataReady()` via `V2.META_NOWAIT = new Set(['singles', 'status'])` (`app/src/v2/shell.js:605`), and emitted as `null` JSON files by `public-site.mjs:59-61`. Zero active docs are missing. |
| Documents the refresh writes that nothing reads | **0 (none)** | All 15 docs are subscribed in `META_KEYS` and consumed in `app/src/`. |
| M17 (`b04c61f1`) split-docs compatibility | **Clean** | `out/split/index.json` schema, file paths (`out/split/<name>.json`, `<name>_2.json`), and `_part: {id, n}` format are unchanged. Failed splits keep yesterday's matching pair + `prevIndex.split[name]`. |
| Split-rule / refresh prompt checks for HH | **2 items to verify (1 Medium doc/prompt check, 1 Low)** | (1) Confirm `info` is in the live scheduled task's **split-name list** in Step 3 (not just the download list; the Nov 19 draft in `docs/rebuild/switch-runbook-nov19.md:88-92` predates `info`). (2) `perf` is not in `split-docs.mjs` `DOCS` (31 KB today, 11.9% of cap, so safe now, but `health.mjs:94` does not monitor its size). |

---

## 1. Full 4-Way Document Matrix

Checked (`rg -n "META_KEYS|META_NOWAIT|metaJoin|meta/" app/src/`, `rg -n "\.doc\(" app/src/`, `split-docs.mjs:14-18`, `public-site.mjs:48-62`, `app/build.mjs:149`, `git show origin/main:out/split/index.json`, `git ls-tree origin/main out/ out/split/`).

| Key (`meta/<k>`) | Source file on `origin/live` (`c4195282`) | Refresh writes? | In `META_KEYS` (`03-persistence.js:7`)? | In `split-docs.mjs` `DOCS`? | Size on `origin/live` (bytes) | Split today? | `public-site.mjs` & `--preview-data`? |
|---|---|---:|---:|---:|---:|---|---:|
| `results` | `out/limitless.json` (`.results`) | Yes | Yes | Yes | 307,960 | **Yes** (`199,999 + 108,085`) | Yes |
| `perf` | `out/limitless.json` (`adj`, `updated`) + `out/perf.json` | Yes | Yes | **No** (separate `perfDoc`) | 31,287 | No (11.9% of cap) | Yes |
| `doubles_tour` | `out/meta_tour.json` | Yes | Yes | Yes | 80,773 | No | Yes |
| `teams` | `out/teams.json` | Yes | Yes | Yes | 21,224 | No | Yes |
| `history` | `out/history.json` | Yes | Yes | Yes | 28,476 | No | Yes |
| `model` | `out/model.json` | Yes | Yes | Yes | 251,106 | **Yes** (`199,993 + 51,232`) | Yes |
| `doubles` | `out/meta_ladder.json` | Yes | Yes | Yes | 92,221 | No | Yes |
| `doubles_ingame` | `out/meta_ingame.json` | Yes | Yes | Yes | 9,475 | No | Yes |
| `events` | `out/events.json` | Yes | Yes | Yes | 245,155 | **Yes** (`191,533 + 53,744`) | Yes |
| `track` | `out/track.json` | Yes | Yes | Yes | 96,424 | No | Yes |
| `practice` | `out/practice.json` | Yes | Yes | Yes | 123,117 | No | Yes |
| `weekly` | `out/weekly.json` | Yes | Yes | Yes | 2,739 | No | Yes |
| `calendar` | `out/calendar.json` | Yes | Yes | Yes | 6,140 | No | Yes |
| `post` | `out/post.json` | Yes | Yes | Yes | 22,728 | No | Yes |
| `info` | `out/info.json` | Yes | Yes | Yes | 84,770 | No | Yes |
| `singles` | *(none — legacy)* | No | Yes (`META_NOWAIT`) | No | — | — | `null` file (`public-site.mjs:61`) |
| `status` | *(none — legacy)* | No | Yes (`META_NOWAIT`) | No | — | — | `null` file (`public-site.mjs:61`) |

Notes (checked by grep of `app/src/`):
- **Both builds share `app/src/app/03-persistence.js`** — there is only one `META_KEYS` array and only one `d.doc('meta/' + k)` subscription loop (`03-persistence.js:62,99`).
- **No other `meta/` reads exist** in `app/src/`. All other `.doc(...)` calls are non-refresh user/admin paths: `data/users/<uid>/state` (`03-persistence.js:105`), `usage/<id>` (`51-usage.js:18`, `v2/pages/owner.js:27`), `feedback/<id>` (`53-feedback.js:12`, `v2/pages/feedback.js:11`).
- **`META.reg`** is not a separate `meta/reg` document; `03-persistence.js:101` extracts it from `meta/perf`'s `.reg` property (`perf.json` from `reg.mjs`).
- **`META.singles` & `META.status`** are referenced only as optional null-safe fallbacks (`02-set-data.js:46`, `19-showdown-paste.js:8`, `29-fix-planner.js:415,441`) and skipped by `V2.dataReady()` (`V2.META_NOWAIT`).
- **Refresh prompt text in repo:** `src_updated` had 0 hits in `docs/` or git history (checked via `rg` and `git log -S src_updated`); the in-repo draft of the refresh prompt steps is in `docs/rebuild/switch-runbook-nov19.md:75-101` (drafted Nov 19, when `post` was added, before `info` was added Nov 24–25). The live scheduled task (`trig_014evvWRoLJicqGyvhYQCStx`) itself is outside the repo — **not checked directly**.

---

## 2. Split-Docs & M17 Verification

Checked (`git show b04c61f1 -- split-docs.mjs`, `node experiments/split-docs-test.mjs`, `app/src/app/03-persistence.js:55-62`, `health.mjs:90-96`):

1. **M17 (`b04c61f1`) kept the contract identical:**
   - `out/split/index.json` shape is unchanged: `{limit, hard, made, split: {<doc>: {bytes, parts: [sa, sb]}}, sizes: {<doc>: bytes}}`.
   - Split file paths are unchanged: `out/split/<name>.json` and `out/split/<name>_2.json`, stamped with `_part: {id: "<name>-<made>", n: 1|2}`.
   - On a split failure, M17 preserves yesterday's `<name>.json` + `<name>_2.json` and copies `prevIndex.split[name]` into the new `index.json`, so the refresh never sees a half-written or deleted pair.
   - `node experiments/split-docs-test.mjs` — **exit 0**, last line: `split-docs-test: 7 passed, 0 failed`.
2. **Un-split transition is safe:** If a previously-split document shrinks ≤ 200,000 bytes, `split-docs.mjs` removes `out/split/<name>.json` and `<name>_2.json` and omits `<name>` from `index.json.split`. Even if an old `meta/<name>_2` remains in the artifact DB, `metaJoin` (`03-persistence.js:60`) only joins part 2 when `a._part && b._part && a._part.id === b._part.id`, so the stale `_2` doc is ignored.
3. **Finding 1 (Check live refresh prompt — Medium if `info` is omitted from split list):**
   - `split-docs.mjs` `DOCS` includes all **14** non-`perf` documents (`results, doubles_tour, teams, history, model, doubles, doubles_ingame, events, track, practice, weekly, calendar, post, info`).
   - `out/info.json` is `84,770` bytes today (safe for now), but if `info` ever exceeds `200,000` bytes, `split-docs.mjs` will split it into `out/split/info.json` + `out/split/info_2.json`.
   - Because `docs/rebuild/switch-runbook-nov19.md:88-92` predates `info`, verify that the live "NastyPlot data refresh" scheduled task prompt has `info` in **both** the download/write list and the split-name list in Step 3.
4. **Finding 2 (`meta/perf` not in `split-docs.mjs` `DOCS` — Low / informational):**
   - `meta/perf` (`31,287` bytes today on `origin/live`) is assembled by `perfDoc(limitless, perf)` rather than `split-docs.mjs`.
   - Consequently, `perf` does not appear in `out/split/index.json` `sizes`, and `health.mjs:94` (which loops over `X.sizes`) does not alert if `meta/perf` approaches 240,000 bytes. At 31 KB (11.9% of 262,144 B) there is ~230 KB of headroom, so this is informational only.

---

## 3. Exact Refresh Prompt Text (Step 3 / Step 4) for HH to Verify

If the live scheduled task (`trig_014evvWRoLJicqGyvhYQCStx`) does not already include `info` in its split-name list, update Step 3 to include both `out/post.json` and `out/info.json` and list all **14** splittable page names:

> 3) Also download `out/meta_tour.json`, `out/teams.json`, `out/history.json`, `out/model.json`, `out/meta_ladder.json`, `out/meta_ingame.json`, `out/events.json`, `out/track.json`, `out/practice.json`, `out/weekly.json`, `out/calendar.json`, `out/post.json` and `out/info.json`. For each one that downloads and parses: set `meta/doubles_tour` to `meta_tour.json`, `meta/teams` to `teams.json`, `meta/history` to `history.json`, `meta/model` to `model.json`, `meta/doubles` to `meta_ladder.json`, `meta/doubles_ingame` to `meta_ingame.json`, `meta/events` to `events.json`, `meta/track` to `track.json`, `meta/practice` to `practice.json`, `meta/weekly` to `weekly.json`, `meta/calendar` to `calendar.json`, `meta/post` to `post.json` and `meta/info` to `info.json`, each exactly as is — except that for any document `out/split/index.json`'s `split` object names (by its page name: `results`, `doubles_tour`, `teams`, `history`, `model`, `doubles`, `doubles_ingame`, `events`, `track`, `practice`, `weekly`, `calendar`, `post`, `info`), set `meta/<name>` to `out/split/<name>.json` and `meta/<name>_2` to `out/split/<name>_2.json` instead.

And in Step 4 (verification):

> `meta/info` exists with a `mv` object and `N > 0` (the info-sheet usage counts; if `out/info.json` was missing on the live branch, say so: the page then shows the sheets without counts).

---

## 4. Commands Run

- `node experiments/split-docs-test.mjs` — **exit 0** — last line: `split-docs-test: 7 passed, 0 failed`
