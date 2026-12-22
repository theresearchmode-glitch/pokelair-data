from wlib import *
cuts = CUTS[1:]; V = {}
for h in (28, 0): V[f'half {h}'] = dict(half=h)
for h in (28, 0): V[f'half {h} ls 2.5'] = dict(half=h, ls=2.5)
for lc in (150, 500): V[f'half 28 ls 2.5 sets {lc}'] = dict(half=28, ls=2.5, lc=lc)
for lb in (40, 300): V[f'half 28 ls 2.5 species {lb}'] = dict(half=28, ls=2.5, lb=lb)
for k, s in V.items(): pr(k, wtest(*pool(run('S_' + k.replace(' ', '_'), sides(dict(SET, **s))), cuts)))
