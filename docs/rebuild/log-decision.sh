#!/bin/bash
# Append an entry to docs/rebuild/decisions.md with the time read from the clock (Eastern), never typed by hand.
# Sim, Nov 12: "make sure you are ALWAYS writing the correct time ... I am very strict and punctual about it."
# Usage: bash docs/rebuild/log-decision.sh "what was decided or done (continuation lines are kept as written)"
# Sim, Sun Nov 29 ("You keep having errors HH. Fix yourself"): HH typed guessed times ("2:2x", "4:0x") into entries; the same check
# the commit hook runs now refuses an entry with a guessed time, so only the clock's stamp (below) gives a time
bad=$(printf '%s' "$1" | grep -oiE '([0-9]{1,2}:[0-9]x)|(~ ?[0-9]{1,2}:[0-9]{2})|((about|around|roughly|approx\.?) [0-9]{1,2}(:[0-9]{2})? ?(AM|PM))' | head -3)
if [ -n "$bad" ]; then echo "log-decision REFUSED: a time that wasn't read from the clock: $bad (run docs/rebuild/now.sh, or leave the time to this script's stamp)"; exit 1; fi
T="$(TZ=America/New_York date '+%-I:%M %p')"
printf -- '- %s: %s\n' "$T" "$1" >> "$(dirname "$0")/decisions.md"
echo "logged at $T Eastern"
