# Strength Score fix: A + C (Sim, Mon Nov 30, 11:16 AM: "do A + C ... have this done PERFECTLY")
Written by Rook, time: 11:17 AM (11:17:05)  date: Mon Nov 30, 2026.

## Why the score is broken (checked on out/model.json, main 489bb68a, 7,284 real tournament teams, last 45 days)
- Today: score = 73.33 + 166.67 x (win chance vs the field - 50%), win chance with player skill taken out (58-strength.js CH.ssOfE).
- 90 needs a 60% win chance vs the whole field. The model only tells winners from losers ~56% of the time, so few teams show 60%.
- Real tournament teams today: middle 75, top 25% 82, top 10% 87, top 5% 90, top 1% 94. Build's best six (whole roster, 2 Megas) = 88.
- A six's own record adds at most +0.15 strength (about 5 points); a typical good record ~1 point (six.mjs TAU .1).

## A: score by rank among real tournament teams
- score = band(percentile of the team's strength among real tournament teams), continuous, same order as today (only the numbers move).
- Band knots (percentile -> score): 0 -> 30, 15 -> 60, 35 -> 70, 65 -> 80, 90 -> 90, 99 -> 98, 100 -> 100.
  Top 10% = 90+ (Top tier), next 25% = 80s, next 30% = 70s, next 20% = 60s, bottom 15% = under 60.
- Every place that turns strength into a score uses it: strengthOf, partialOf, rangeOf, the record score (recScore), eOfS (score -> win %).
- Keeps the ranking that was tested; the "teams scoring like this win N%" lines and CH.WHY_TEST are recomputed on later games.

## C: trust a six's own record more
- six.mjs TAU (how far a six's own record can move it) .1 today; test .1 / .2 / .3 / .5 on later games (held-out halves, as grade-v2.mjs).
- Pick the largest TAU that does NOT predict later games worse (log-loss and winner picks within noise); say plainly if none helps.

## Checks before it counts (CLAUDE.md rule 21)
1. New bands separate on later single games (whytest-recheck with the new function): each higher band wins more; too few = unknown.
2. The C choice from held-out games, not from the score itself.
3. Every existing test updated only where it pinned the old numbers (strength-invariants, golden, whytest), each with a reason.
4. Pictures to Sim: My Team, Build, a real 10-2 team, before/after.
