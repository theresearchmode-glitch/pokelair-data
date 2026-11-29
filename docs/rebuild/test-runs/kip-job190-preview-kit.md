# Kip Job 190 — Freshness Check of `docs/rebuild/preview-kit/`

- **Date / time:** Sun Nov 29, 11:30 AM EST 2026 (`TZ=America/New_York date`)
- **Branch inspected:** `origin/claude/design6` (`fa37317d2`), cross-checked against `origin/main` (`12280722d`) and `origin/alt/t3-pending:docs/rebuild/decisions.md` (`d29c051bb`).
- **Method:** Code + file-count + `git log` inspection (`checked`).

---

## 1. Stale Lines in `docs/rebuild/preview-kit/README.md` (`checked`)

| Line | Current text | Why it is stale / what is true today |
|---|---|---|
| `:3` | `(last published: version 53, Nov 12 ~8:40 AM Eastern, commit 20d0404; 394 files incl. 7 fonts; 400 since v111 on Nov 13: + 6 real-page thumbs for Home, Build, Battle).` | Massively out of date: latest Preview logged in `decisions.md` (`9:21 AM` Sun Nov 29) is **v277** (`1795962074-65f8`, `DATA-DATE 2026-11-29T13:11Z`, `live 12280722`). File counts also moved (`v2art` grew from 346 → **360**, `thumbs/*.jpg` is **54**, plus `v2.js` and `preview.json`). |
| `:17` | `the 346 sprites in v2art/ (the same files as app/src/v2/art/, minus meta.json).` | `ls app/src/v2/art/*.webp \| wc -l` = **360** sprites (`checked`), not 346. |
| `:21` | `only after Sim says yes to every visual change in it; see docs/rebuild/RULES.md` | Through launch (Tue Dec 1, 10 AM ET), HH holds full design + executive authority (`CLAUDE.md:6`), and daily data refreshes run automatically at 7:41 AM ET (`decisions.md` `7:43 AM` / `daily-data.sh`). |
| `:22` | `1. S=<scratch> PREVIEW=1 bash docs/rebuild/preview-kit/rebuild-preview.sh (prints COPY-OK).` | Running `rebuild-preview.sh` on `claude/design6` **without `OUT=`** uses `design6`'s `out/`, which has **no `out/info.json`** (`git cat-file -e origin/claude/design6:out/info.json` failed) and stale data — item/Ability/nature counts come out blank (`pubprep.sh:5-7`). Today's publish uses `OUT` from `origin/main` or `origin/live` (via `daily-data.sh`, which runs at 7:41 AM ET daily). |
| `:25-27` | `files {"foundation.html": ..., "v2.js": ..., "preview.json": ...} ... plus the 7 font files` | Still accurate for `--split` (`foundation.html`, `v2.js`, `preview.json`, 7 `fonts/*.woff2`), **but** `:22` omits `OUT=` (needed for fresh `origin/main` data incl. `info.json` and `post.json`) and omits the 7:41 AM daily refresh (`daily-data.sh`) and `pubprep.sh` workflow. |
| `:28` | `must show 394 files (Nov 18: plus v2.js and preview.json, and the later additions in the header above): 346 v2art/*.webp and 7 fonts/*.woff2.` | `346 v2art/*.webp` is stale (**360** `.webp` files in `app/src/v2/art/`), and `394` is from Nov 12 (before 14 added sprites, 54 `thumbs/*.jpg`, `v2.js`, and `preview.json`). |

---

## 2. Stale Lines in `docs/rebuild/preview-kit/rebuild-preview.sh` (`checked`)

| Line | Current text | Why it is stale / what is true today |
|---|---|---|
| `:6` | `git archive origin/main out \| tar x -C "$S/freshout" and OUT=$S/freshout/out (copy out/post.json in: main has none).` | **`origin/main` DOES have `out/post.json` (and `out/info.json`)** (`git cat-file -e origin/main:out/post.json` → `YES`, `origin/main:out/info.json` → `YES`, `checked`). Copying `out/post.json` from `design6` over `main`'s copy would overwrite newer news/gifts data with an older file. *(Same stale comment appears in `daily-data.sh:4-5, 13`.)* |
| `:11` | `Takes up to ~15 minutes; run it with a 900 s timeout or in the background.` | Stale build-time note from Nov 11 (before `--one-art-size` / `--split`); still harmless as a timeout hint, though misleading. |
| `:15` | `(cd "$S/bc3" && node app/build.mjs --v2 2>&1 \| tail -2) \|\| exit 1` | Builds a full non-Preview `v2.html` first even when `PREVIEW=1` is set (then immediately saves/restores it around the `--preview-data --split` build on `:16`, which is unused by Preview publishing). |
| `:16` | `node app/test/no-names.mjs "$S/redesign/foundation.html" \| tail -1` | Comment on `:9` says `"The privacy check reads preview.json"`, and `app/test/no-names.mjs` receives `$S/redesign/foundation.html` (it resolves sibling `preview.json` internally — accurate if `no-names.mjs` reads sibling `preview.json`, but `:16` does not check for missing `out/info.json` the way `pubprep.sh:7` does). |

---

## 3. Proposed One-Line Check After Each Merge into `design6` (Text Only, Not Committed)

Uses **local `git log` timestamps only** (zero network), comparing the newest merge commit on `origin/claude/design6` against the newest Preview publish logged in `origin/alt/t3-pending:docs/rebuild/decisions.md`:

```bash
m=$(git log -1 --merges --format=%ct origin/claude/design6); p=$(git log -1 -G 'Preview.*(published|v[0-9]+)' --format=%ct origin/alt/t3-pending -- docs/rebuild/decisions.md); printf 'design6 merge: %s (%s)\nPreview pub:   %s\nLag: %+d min (%s)\n' "$(git log -1 --merges --format=%h origin/claude/design6)" "$(TZ=America/New_York date -d @$m '+%b %e %l:%M %p')" "$(TZ=America/New_York date -d @$p '+%b %e %l:%M %p')" "$(((m - p) / 60))" "$([ $m -gt $p ] && echo 'PREVIEW STALE: republish needed' || echo 'Preview newer than design6 merge')"
```

*(On macOS, replace `date -d @$m` / `date -d @$p` with `date -r $m` / `date -r $p`.)*

### Tested Output on This Repo (`checked`, Sun Nov 29 11:30 AM EST)
```text
design6 merge: fa37317d2 (Nov 29 10:14 AM)
Preview pub:   Nov 29  9:21 AM
Lag: +52 min (PREVIEW STALE: republish needed)
```
