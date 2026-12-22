# Looking for a breakthrough in the Strength Score (Dec 22, 2026) — WORKING NOTES, research only

Nothing live changed. No game on or after Nov 9, 2026 (sealed start) was scored or read; every Reg M-D game is after that date too, so none was used.
Code: experiments/research-dec22/. Data stays outside the repo.

## Checked so far (measured)
- Baseline reproduced: walk-forward.mjs with the Nov 9 settings on the last Reg M-C data: 18,651 games, 0.68094 / 55.76% (record: 18,618, 0.68083 / 55.81%). Today's settings: 0.68044 / 56.11%.
- Repeat test, no model (ceiling.py, leftover.py): two games sharing only the player agree far more than two sharing only the exact six.
  Spread of the win chance: player about 11 points, exact six 4 to 5 points. After today's score, what's left at the six level is 0.0004 (range -0.0005 to 0.0011) of 0.0021.
- The plain scoreboard rewards guessing WHO is playing: less player-skill removal scores better on it and worse once skill is held fixed (r1.py).
- "Usual sets win more" (typical_sets) is the biggest plain gain ever here (about -0.0023 log-loss) but it's about the player, not the sheet (leak.py). Not a team gain.
- Within-player test (within.py, w1.py): when the same player changes team, today's score's change comes true at 0.33 (0.20 to 0.46) of its size; between different players 1.43. Simulation with a true score reads 0.92; shuffled control -0.10 +-0.14.
