#!/bin/bash
# post.sh <branch> <file> <textfile>: append text to file on origin/<branch> via plumbing and push (no checkout)
set -e; cd /home/user/pokelair-data; B=$1 F=$2 T=$3
# no guessed times in helper posts (Sim, Nov 29: two wrong times went to Kip and Maggi)
bad=$(grep -oiE '([0-9]{1,2}:[0-9]x)|(~ ?[0-9]{1,2}:[0-9]{2})|((about|around|roughly|approx\.?) [0-9]{1,2}(:[0-9]{2})? ?(AM|PM))' "$T" | head -3 || true)
if [ -n "$bad" ]; then echo "post REFUSED: guessed time: $bad (use docs/rebuild/now.sh)"; exit 1; fi
timeout 60 git fetch -q origin $B; P=$(git rev-parse origin/$B)
export GIT_INDEX_FILE=$(mktemp -u); git read-tree $P
{ git show $P:$F; cat $T; } > $T.full; H=$(git hash-object -w $T.full); git update-index --cacheinfo 100644,$H,$F
TR=$(git write-tree); C=$(printf 'HH: new jobs [skip ci]\n\nClaude-Session: https://claude.ai/code/session_01YGeTVTPLowhKWrgD2jqHEG\n' | git commit-tree $TR -p $P)
timeout 300 git push -q origin $C:refs/heads/$B && echo "posted $B $(echo $C|cut -c1-8)"; rm -f $GIT_INDEX_FILE
