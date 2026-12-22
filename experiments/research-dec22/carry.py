"""A real regulation change: Reg M-B (Aug 1 on) into Reg M-C (from Sep 12). Does starting from M-B's numbers beat a cold start?"""
import os; os.environ['RSFILE'] = 'mbmc'; os.environ['RSCUTS'] = '2026-09-15,2026-09-21,2026-09-28,2026-10-05,2026-10-12'
from exp import *
NEW = dayno('2026-09-09'); isnew = d.day >= NEW; print('M-B games', (~isnew).sum(), 'M-C games', isnew.sum(), 'first M-C day', date.fromordinal(d.day[isnew].min()))
seen = Counter(d.mons[i] for i in range(0)); NEWT = {x for t in np.r_[d.A[isnew], d.B[isnew]] for x in d.teams[t]}; OLDT = {x for t in np.r_[d.A[~isnew], d.B[~isnew]] for x in d.teams[t]}; print('species forms in M-C', len(NEWT), 'also in M-B', len(NEWT & OLDT))
def cal_(ed, tr, prior=8.):  # tr = new-regulation rows; stretch pulled toward 1 as shipped-style inner split
    a, b = inner(d, tr); return slope(ed(a, b), d.y[b])
def cold(S=SET, c1=False):
    def f(_, tr, te):
        tr = tr[isnew[tr]]
        def ed(a, b): F, th, _s = fit_site(d, a, S); return (F.mat(d.A[b], d.dA[b]) - F.mat(d.B[b], d.dB[b])) @ th
        return (1. if c1 else cal_(ed, tr)) * ed(tr, te)
    return f
def pooled(w0, c1=False):   # old games stay in at weight w0 (no other decay), new ones as today
    def f(_, tr, te):
        old, new = tr[~isnew[tr]], tr[isnew[tr]]
        def ed(a, b):
            r = np.r_[old, a]; w = np.r_[np.full(len(old), w0), weights(d.day[a], 14)]; F, th, _s = fit_site(d, r, SET, w=w); return (F.mat(d.A[b], d.dA[b]) - F.mat(d.B[b], d.dB[b])) @ th
        return (1. if c1 else cal_(ed, new)) * ed(new, te)
    return f
def priorm(s, c1=False, parts='msp'):  # M-B's finished numbers as the starting point (prior mean), new data moves them
    def f(_, tr, te):
        old, new = tr[~isnew[tr]], tr[isnew[tr]]; F0, t0, _s = fit_site(d, old)
        def ed(a, b):
            F = Feat(d, np.r_[old, a] if 0 else a); mu = np.zeros(F.k + d.nP); mu[:F.nm] = s * t0[:F.nm]
            if 's' in parts:
                for q, i in F.setf.items():
                    if q in F0.setf: mu[F.off[2] + i] = s * t0[F0.off[2] + F0.setf[q]]
                for q, i in F.pair.items():
                    if q in F0.pair: mu[F.off[1] + i] = s * t0[F0.off[1] + F0.pair[q]]
            X = sp.hstack([F.mat(d.A[a], d.dA[a]) - F.mat(d.B[a], d.dB[a]), pmat(d, a)]).tocsr(); lam = np.r_[np.full(F.nm, 100), np.full(F.np, 900), np.full(F.ns, 60), np.full(2, 1), np.full(d.nP, 15)].astype(float)
            th = newton(X, d.y[a], weights(d.day[a], 14), lam, lin0=mu); return (F.mat(d.A[b], d.dA[b]) - F.mat(d.B[b], d.dB[b])) @ th[:F.k]
        return (1. if c1 else cal_(ed, new)) * ed(new, te)
    return f
def oldonly(_, tr, te): F, th, _s = fit_site(d, tr[~isnew[tr]]); return (F.mat(d.A[te], d.dA[te]) - F.mat(d.B[te], d.dB[te])) @ th
def shufprior(_, tr, te):  # control: the same M-B species numbers dealt to the wrong species
    rng = np.random.default_rng(1); keep = d.A.copy(), d.B.copy(); old, new = tr[~isnew[tr]], tr[isnew[tr]]; F0, t0, _s = fit_site(d, old); j = np.where(t0[:F0.nm] != 0)[0]; m = t0[:F0.nm].copy(); m[j] = rng.permutation(m[j])
    F = Feat(d, new); X = sp.hstack([F.mat(d.A[new], d.dA[new]) - F.mat(d.B[new], d.dB[new]), pmat(d, new)]).tocsr(); lam = np.r_[np.full(F.nm, 100), np.full(F.np, 900), np.full(F.ns, 60), np.full(2, 1), np.full(d.nP, 15)].astype(float); mu = np.r_[m, np.zeros(len(lam) - F.nm)]
    return (F.mat(d.A[te], d.dA[te]) - F.mat(d.B[te], d.dB[te])) @ newton(X, d.y[new], weights(d.day[new], 14), lam, lin0=mu)[:F.k]
import exp
for c in CUTS: tr, te = SPL[c]; n = tr[isnew[tr]]; F, th, sk = fit_site(d, n, dict(SET, ls=2.5, half=45)); exp._ref[c] = sk[d.pA[te]] - sk[d.pB[te]]
V = {'cold as today': cold(), 'cold, no stretch': cold(c1=True), 'M-B only, nothing new': oldonly, 'M-B in at weight .1': pooled(.1), 'M-B in at weight .3': pooled(.3), 'M-B weight .3 no stretch': pooled(.3, True), 'M-B weight .1 no stretch': pooled(.1, True),
 'M-B start x.5 no stretch': priorm(.5, True), 'M-B start x1 no stretch': priorm(1, True), 'M-B start x1': priorm(1), 'M-B start x1, Pokemon only, no stretch': priorm(1, True, 'm'), 'control: M-B start shuffled, no stretch': shufprior}
O = {k: run(re_.replace(' ', '_').replace(',', '').replace(':', ''), f) for k, f in V.items() for re_ in [k]}
print('week        train(new) test  ' + ' | '.join(V))
for c in CUTS:
    tr, te = SPL[c]; y = d.y[te]; print(c, isnew[tr].sum(), len(te), '  '.join(f'{ll(sig(o[c]), y).mean():.4f}/{((o[c] > 0) == (y == 1)).mean() * 100:.1f}' for o in O.values()), flush=True)
for base in ('cold as today', 'cold, no stretch'):
    for k in V:
        if k == base: continue
        for nm, cs in (('first 2 test weeks', CUTS[:2]), ('weeks 3-5', CUTS[2:])):
            for j in (False, True): show(f"{k} vs {base} | {nm} {'skill-adj' if j else 'plain'}", judge(O[base], O[k], cs, j))
