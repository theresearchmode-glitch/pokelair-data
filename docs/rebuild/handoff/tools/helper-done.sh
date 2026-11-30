#!/bin/bash
# helper-done.sh: run with run_in_background (no 30-min Monitor expiry). Exits, waking HH, the moment any helper's status line
# says done / idle / stopped / FAIL (Nov 29: Sky's "done" at 1:42 PM went unseen because a Monitor had expired).
cd /home/user/pokelair-data; last=""
while true; do
  timeout 60 git fetch -q origin alt/gemini-status alt/maggi-status alt/sky-status 2>/dev/null
  cur=$(for b in gemini-status maggi-status sky-status; do f=$(git ls-tree --name-only -r origin/alt/$b 2>/dev/null | grep -i status | head -1); [ -n "$f" ] && echo "$b: $(git show origin/alt/$b:$f 2>/dev/null | tail -1)"; done)
  if [ -n "$last" ] && [ "$cur" != "$last" ]; then
    new=$(diff <(echo "$last") <(echo "$cur") | grep '^>' | sed 's/^> //')
    echo "$new"; echo "$new" | grep -qiE '\| (done|idle|stopped)|FAIL' && exit 0
  fi
  last="$cur"; sleep 60
done
