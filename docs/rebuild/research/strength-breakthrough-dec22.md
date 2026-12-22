# Looking for a breakthrough in the Strength Score (Dec 22, 2026): research only, nothing live changed

In the research itself (Rook's later Reg M-D run is at the end): no game on or after Nov 9, 2026 (sealed start) was scored or read; every Reg M-D game is later than that, so none was used.
Code: `experiments/research-dec22/`. Data stays outside the repo. Log-loss change: minus = better. "Skill held fixed" = the same test
with each player's known skill added to both sides, so an idea can't win by guessing who is playing.

## What we found
1. **Full season: no breakthrough, and here is why.** Two games that share only the player agree far more than two that share only the
   exact six (win-chance spread: player about 11 points, exact six 4 to 5). What today's score leaves on the table for the exact six is
   0.0004 (range -0.0005 to 0.0011) out of 0.0021. (`ceiling.py`, `leftover.py`; the perfect-score pick rate from this is an estimate.)
2. **New regulation: a real gain.** The score starts from zero at a regulation change. Keeping the last regulation's games in the fit at
   weight 0.3 was better in every one of 8 test weeks from Reg M-B into M-C (`carry2.py`). See the table and the second test below.
3. **The biggest-looking gain was a trap.** "Teams with usual sets win more" passed the keep rule on M-C explore weeks and on untouched M-B.
   Split into the player's own habit and this sheet's difference from it, all of it is the player (`leak2.py`): a player who switches to
   a more usual set does not win more. A planted true effect is found by the same test. Do not ship.

## Carry-over, M-B into M-C (8,680 games in weeks 1 to 2; 20,615 in weeks 1 to 4; 18,651 in weeks 5 to 8)
| Change against starting from zero | Log-loss (95%) | Games called right (95%) |
|---|---|---|
| Weight 0.3, weeks 1-2 | -0.0047 (-0.0073 to -0.0025) | +2.95 points (+1.88 to +4.20) |
| Weight 0.3, weeks 1-4 | -0.0033 (-0.0044 to -0.0022) | +1.72 (+1.16 to +2.30) |
| Weight 0.3, weeks 5-8 | -0.0018 (-0.0025 to -0.0011) | +0.18 (-0.18 to +0.54) |
| Weight 0.3 against the Early Score, weeks 1-2 | -0.0067 (-0.0102 to -0.0038) | +3.43 (+2.04 to +4.99) |
| Control: old results replaced by coin flips, weeks 1-2 | +0.0032 worse | -0.77 |

Weights 0.1, 0.6, and the normal 14- or 28-day fade all pass too, so the gain does not hang on the exact number.
Steadier: typical one-day move 0.64 points against 0.81 on day 28. Scores of the 400 most-played sheets: typical move 1.6 points on
day 14, 0.9 on day 28, 0.6 on day 61.

## Corrections to today's assumptions
- The stretch factor is unreliable in a young regulation. The real model.mjs, replayed day by day on M-C: 1.28 (Sep 21), 0.85, 0.99,
  0.46 (Oct 1), 0.97 (Oct 5). Leaving it at 1 is better in weeks 1-2 (-0.0022) and slightly worse in weeks 3-5 (+0.0001).
- Player skill is under-removed (ridge 15 implies a spread of 0.18; measured about 0.44), and the plain scoreboard rewards leaving it in.
  Proper removal helped on M-C's last two weeks with skill held fixed, but not on M-B: no change recommended.
- An earlier note here said the score's changes come true at only 0.33 for the same player. The same method, refitted in a made-up world
  where the score is exactly right, reads 0.34 to 0.51 (`simw.py`), so 0.33 is NOT evidence of a fault.

## Second test: Reg M-A into M-B (rule fixed first; 9,255 old games, 12,340 test games in weeks 1-2, 30,120 in weeks 1-4)
| Weight 0.3 against | Weeks 1-2 | Weeks 1-4 |
|---|---|---|
| Starting from zero | -0.0122 (-0.0170 to -0.0067), +2.20 points (+1.45 to +2.81) | -0.0058 (-0.0119 to -0.0026), +1.00 (+0.36 to +2.15) |
| Starting from zero, given its best possible stretch | -0.0048 (-0.0068 to -0.0027) | -0.0026 (-0.0050 to -0.0014) |

**Watch out:** here the coin-flip control also beat a cold start on log-loss (-0.0074) with no gain in games called right (-0.04). So most of
the raw -0.0122 is only calmer numbers in an overconfident first week. The fair size is the "best possible stretch" row (`fair.py`); on
M-B into M-C the same fair row is -0.0044 in weeks 1-2, -0.0017 in weeks 1-4, -0.0016 in weeks 5-8.

## Not checked
Run in a Python copy of the fit (it matches walk-forward.mjs closely), without the exact-six record, not in model.mjs itself. Nothing was
tried on Reg M-D. The M-A and M-B samples are the larger online events, not every event. The Early Score comparison used the committed
late-season threat lists, which favours the Early Score. Tree models, ensembles, event-win targets and brought-four data were not tried.

## To reproduce
RSFILE=mbmc NEWDAY=2026-09-09 RSCUTS=2026-09-15,2026-09-21,... python3 carry2.py, then fair.py; RSFILE=mamb NEWDAY=2026-06-17
RSCUTS=2026-06-22,2026-06-29,2026-07-06,2026-07-13 for the second test. Data: fetch-old-regs.mjs, build-matches.mjs, merge.py.

## Repeated in the real model (Rook, Dec 22)
Independent check with `model.mjs` itself (patch: `experiments/research-dec22/real-model-carry.patch`, driver: `real-model-check.mjs`), same dates,
old games at weight 0.3, stretch 1, events resampled 2,000 times. Change against starting from zero:

| Test | Weeks | Games | Log-loss (95%) | Games called right (95%) | Coin-flip old results |
|---|---|---|---|---|---|
| M-B to M-C | 1-2 | 8,680 | -0.0047 (-0.0071, -0.0024) | +3.04 (+2.06, +4.15) | +0.0019, -0.75 |
| M-B to M-C | 2-4 | 16,615 | -0.0028 (-0.0037, -0.0019) | +0.88 (+0.37, +1.36) | +0.0001, -0.07 |
| M-B to M-C | 5-8 | 18,651 | -0.0018 (-0.0025, -0.0011) | +0.27 (-0.09, +0.67) | +0.0006, -0.33 |
| M-A to M-B | 1-2 | 12,340 | -0.0122 (-0.0161, -0.0064) | +2.38 (+1.44, +3.01) | -0.0076, 0.00 |
| M-A to M-B | 2-4 | 23,543 | -0.0016 (-0.0031, -0.0010) | +0.31 (-0.04, +1.26) | -0.0001, +0.02 |

Much of the pick-rate gain in weeks 1-2 comes from week 1, when starting from zero has almost no games to learn from. From week 2 it is about
half a point to a point. Not yet done: a run on Reg M-D, and the daily job keeping the old regulation's games.

## Reg M-D, and an overlap with the sealed trial (Rook, Dec 22)
The research itself used no Reg M-D game. Afterwards the carry-over was tried on Reg M-D with the same patch, at 0.3, chosen before:

| Reg M-D events | Games | Games called right | Change (95%) | Log-loss change (95%) | Coin-flip old results |
|---|---|---|---|---|---|
| Dec 6 to 18 | 2,622 | 51.1% to 54.3% | +3.24 (+1.86, +4.81) | -0.0059 (-0.0099, -0.0021) | +0.38 (-1.40, +2.68) |

**Mistake, found in review:** the first run also scored 1,148 games of events from Dec 19 on, which belong to the sealed M-D trial
(`experiments/md-trial.mjs`). The trial's frozen forecast is untouched, but Reg M-D events of Dec 19 to 21 are no longer unseen for the
carry-over and must not be used as its independent proof. The row above leaves them out, and nothing was chosen from them.

### The finished code, at rolling dates (Rook, Dec 22)
`experiments/research-dec22/finished-model-check.mjs` ran model.mjs as merged in 4ecfe7f34 (one later change, only to how the regulation's start date is
found, is not in it). Each stretch was scored by a model trained only on earlier events. Dec 18 is not covered, so there are 178 fewer Reg M-D
games than in the table above. These are the numbers on How We Calculate.

| Stretches | Games | Without | With | Log-loss without | Log-loss with |
|---|---|---|---|---|---|
| Reg M-D, Dec 6 to 17 (3) | 2,444 | 51.31% | 54.09% | 0.6927 | 0.6868 |
| Reg M-C, Sep 21 to Oct 11 (3) | 16,615 | 53.96% | 55.06% | 0.6878 | 0.6844 |
