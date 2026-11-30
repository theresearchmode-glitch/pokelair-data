#!/bin/bash
# gate2.sh (Nov 28: the design6 merge commit carries [skip ci]: the source branch already passed GitHub and this gate ran every test on the merge; main gets its own full run) <branch> "<merge message>": wait for GitHub green on the branch tip, merge into a fresh design6 worktree, run the merge gate,
# push to claude/design6 only if ALL PASSED and design6 is still the merge's first parent. Prints DONE at the end.
S=/tmp/claude-0/-home-user-pokelair-data/204a9d61-5900-570f-b954-256bbb6b60d7/scratchpad; cd /home/user/pokelair-data; BR="$1"; MSG="$2"; W=$S/g-${BR//\//-}
# Nov 29: a gate died mid-tests when the disk fell to 5 GB; refuse to start under 6 GB
FREE=$(df -BG --output=avail / | tail -1 | tr -dc 0-9); if [ "$FREE" -lt 6 ]; then echo "gate REFUSED: only ${FREE} GB free (need 6): remove finished worktrees first"; echo DONE; exit 1; fi
SHA=$(git ls-remote origin "$BR" | cut -c1-40)
while :; do R=$(gh api "repos/theresearchmode-glitch/pokelair-data/actions/workflows/test.yml/runs?branch=$BR&head_sha=$SHA&per_page=1" --jq '.workflow_runs[0]|[.status,.conclusion]|@tsv' 2>/dev/null); case "$R" in completed*) break;; esac; sleep 60; done
echo "github $BR ${SHA:0:8}: $R"; case "$R" in *success*) ;; *) echo "not green: stop"; echo DONE; exit 0;; esac
git fetch -q origin claude/design6; git fetch -q origin "$BR"; rm -rf "$W"; git branch -D "g-${BR//\//-}" >/dev/null 2>&1
git worktree add -q -b "g-${BR//\//-}" "$W" origin/claude/design6 && cd "$W" && ln -s /home/user/pokelair-data/node_modules node_modules
git merge --no-ff --no-edit "origin/$BR" -m "$MSG [skip ci]

Claude-Session: https://claude.ai/code/session_01YGeTVTPLowhKWrgD2jqHEG" 2>&1 | tail -1
if REPORT_OK=1 PLAYWRIGHT_BROWSERS_PATH=$S/pw1148 bash docs/rebuild/merge-check.sh "origin/$BR" claude/design6; then
  git fetch -q origin claude/design6; if [ "$(git rev-parse origin/claude/design6)" = "$(git rev-parse HEAD^1)" ]; then timeout 600 git push origin HEAD:claude/design6 2>&1 | grep -v '^remote:' | tail -1; echo "pushed $(git rev-parse --short HEAD)"; 
    # rule 28 (Nov 29: HH forgot the Preview after a design6 merge): rebuild it here, every time, with today's data from main
    rm -rf "${S:?}/freshout" && mkdir -p "${S:?}/freshout" && git archive origin/main out | tar x -C "${S:?}/freshout" && \
    S=$S PREVIEW=1 OUT=$S/freshout/out PLAYWRIGHT_BROWSERS_PATH=$S/pw1148 timeout 900 bash docs/rebuild/preview-kit/rebuild-preview.sh 2>&1 | tail -3 && \
    echo "PREVIEW BUILT from $(git rev-parse --short HEAD): publish $S/redesign/index.html (+ foundation.html, v2.js, preview.json) to the Preview NOW"; else echo "design6 moved: not pushed (redo the merge)"; fi
else echo "gate failed: not pushed (worktree kept for a look: $W)"; echo DONE; exit 0; fi
cd /home/user/pokelair-data && git worktree remove --force "$W" && git branch -D "g-${BR//\//-}" >/dev/null 2>&1; echo "worktree removed"
echo DONE
