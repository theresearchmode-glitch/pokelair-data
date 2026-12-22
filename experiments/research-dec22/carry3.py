"""Simplest carry-over: don't empty the data at a regulation change. Same env as carry2.py. Compared with a cold start and with weight .3."""
from wlib import *; import exp
NEW = dayno(os.environ['NEWDAY']); isnew = d.day >= NEW
for c in CUTS: tr, te = SPL[c]; n = tr[isnew[tr]]; F, th, sk = fit_site(d, n, dict(SET, ls=2.5, half=45)); exp._ref[c] = sk[d.pA[te]] - sk[d.pB[te]]
def f(kind):
    def g(_, tr, te):
        new = isnew[tr]; a = d.day[tr].max() - d.day[tr]
        if kind == 'cold': tr = tr[new]; w = weights(d.day[tr], 14)
        elif kind == 'fixed .3': w = np.empty(len(tr)); w[~new] = .3; w[new] = weights(d.day[tr[new]], 14)
        else: h = float(kind.split()[1]); w = .5 ** (a / h); w = w * new.sum() / max(w[new].sum(), 1e-9)   # new games average weight 1, as today; old ones follow the same fade
        F, th, _s = fit_site(d, tr, SET, w=w); return (F.mat(d.A[te], d.dA[te]) - F.mat(d.B[te], d.dB[te])) @ th
    return g
O = {k: run('c3_' + k.replace(' ', '_'), f(k)) for k in ('cold', 'fixed .3', 'fade 14', 'fade 28')}
for c in CUTS: te = SPL[c][1]; y = d.y[te]; print(c, len(te), '  '.join(f'{k} {ll(sig(o[c]), y).mean():.4f}/{((o[c] > 0) == (y == 1)).mean() * 100:.1f}' for k, o in O.items()), flush=True)
for b_ in ('cold', 'fixed .3'):
    for k in O:
        if k in ('cold', b_): continue
        for g, cs in (('first 2 weeks', CUTS[:2]), ('first 4 weeks', CUTS[:4]), ('later weeks', CUTS[4:])):
            if cs:
                for j in (False, True): show(f"{k} vs {b_} | {g} {'skill-adj' if j else 'plain'}", judge(O[b_], O[k], cs, j))
