"""How much of the carry-over gain is real knowledge, not just calmer numbers? Cold gets the best stretch for each test week, found on that very week
(an unfair help to cold); carry .3 is left as it is. Also carry .3 against the coin-flip control directly. Same env as carry2.py."""
from exp import *
g = lambda k: {c: v[0] - v[1] for c, v in run('c2_' + k, None).items()}
cold, car, ctl = g('cold'), g('carry_.3'), g('control_old_results__coin_flips'); best = {c: max(0, slope(cold[c], d.y[SPL[c][1]])) * cold[c] for c in CUTS}; bctl = {c: max(0, slope(ctl[c], d.y[SPL[c][1]])) * ctl[c] for c in CUTS}
for nm, cs in (('weeks 1-2', CUTS[:2]), ('weeks 1-4', CUTS[:4]), ('week 2 on', CUTS[1:]), ('weeks 5-8', CUTS[4:])):
    if cs: show(f'carry .3 vs cold with its best stretch | {nm}', judge(best, car, cs)); show(f'carry .3 vs coin-flip control, best stretch | {nm}', judge(bctl, car, cs))
