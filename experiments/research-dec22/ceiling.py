"""How much of a result is skill / team / matchup / luck, measured without any model: two games that share only X (the exact six, the
player, ...) can only agree more often than chance because of X. cov = mean over sides of (result-1/2) x (mean result-1/2 of its partners)."""
from lab import *
d = load(); rng = np.random.default_rng(1); sid = {}; S = np.array([sid.setdefault(k, len(sid)) for k in d.six])
side = dict(six=np.r_[S[d.A], S[d.B]], pl=np.r_[d.pA, d.pB], ev=np.r_[d.ev, d.ev], osix=np.r_[S[d.B], S[d.A]], opl=np.r_[d.pB, d.pA], e=np.r_[d.y - .5, .5 - d.y], day=np.r_[d.day, d.day])
n2 = 2 * d.n; Sx, P, E, O, OP, e, day = (side[k] for k in ('six', 'pl', 'ev', 'osix', 'opl', 'e', 'day'))
def cov(key, ok, minp=1, maxd=21, cap=400):
    """per side: mean partner residual; partners share key and satisfy ok(i, js)"""
    g = defaultdict(list)
    for i, k in enumerate(key): g[k].append(i)
    I, M, N = [], [], []
    for k, js in g.items():
        js = np.array(js)
        if len(js) < 2: continue
        for i in js:
            q = js if len(js) <= cap else rng.choice(js, cap, False); q = q[(abs(day[q] - day[i]) <= maxd)]; q = q[ok(i, q)]
            if len(q) >= minp: I.append(i); M.append(e[q].mean()); N.append(len(q))
    I = np.array(I); v = e[I] * np.array(M); u, inv = np.unique(E[I], return_inverse=True); a = np.bincount(inv, v); c = np.bincount(inv); r = rng.integers(0, len(u), (1000, len(u))); b = a[r].sum(1) / c[r].sum(1)
    return v.mean(), np.quantile(b, [.025, .975]), len(I) / n2, np.median(N)
diffp = lambda i, q: (P[q] != P[i]) & (E[q] != E[i]) & (OP[q] != OP[i]) & (OP[q] != P[i])
rows = [('exact six, other player, other event', Sx, diffp, 1), ('  same, 5+ partner games', Sx, diffp, 5),
        ('player, another six, other event', P, lambda i, q: (Sx[q] != Sx[i]) & (E[q] != E[i]) & (OP[q] != OP[i]), 1),
        ('player + same six, other event', P * 100000 + Sx, lambda i, q: (E[q] != E[i]) & (OP[q] != OP[i]), 1),
        ('player, any six, other event', P, lambda i, q: (E[q] != E[i]) & (OP[q] != OP[i]), 1),
        ('six v six matchup, other players', Sx * 100000 + O, diffp, 1)]
from math import log
for nm, k, ok, m in rows:
    v, ci, sh, md = cov(k, ok, m); print(f'{nm:40s} cov {v:.5f} [{ci[0]:.5f},{ci[1]:.5f}]  sd {np.sign(v)*abs(v)**.5*100:.1f} pts  sides covered {sh:.0%} median partners {md:.0f}', flush=True)
