"""What is LEFT after today's score (walk-forward predictions, 6 weeks)? Same partner test on the residuals result - predicted chance."""
from lab import *; import pickle
d = load(); W = pickle.load(open(D + '/base.pkl', 'rb')); te = np.concatenate([o['te'] for o in W.values()]); p = np.concatenate([o['p'] for o in W.values()])
sid = {}; S = np.array([sid.setdefault(k, len(sid)) for k in d.six]); y = d.y[te]; rng = np.random.default_rng(1)
Sx = np.r_[S[d.A[te]], S[d.B[te]]]; O = np.r_[S[d.B[te]], S[d.A[te]]]; P = np.r_[d.pA[te], d.pB[te]]; OP = np.r_[d.pB[te], d.pA[te]]; E = np.r_[d.ev[te]] ; E = np.r_[E, E]; day = np.r_[d.day[te], d.day[te]]
raw = np.r_[y - .5, .5 - y]; res = np.r_[y - p, p - y]; mod = np.r_[p - .5, .5 - p]; N = len(raw)
def cov(key, ok, x, z, maxd=99, cap=500):
    g = defaultdict(list); [g[k].append(i) for i, k in enumerate(key) if k >= 0]; I, M = [], []
    for js in g.values():
        js = np.array(js)
        if len(js) < 2: continue
        for i in js:
            q = js if len(js) <= cap else rng.choice(js, cap, False); q = q[(abs(day[q] - day[i]) <= maxd)]; q = q[ok(i, q)]
            if len(q): I.append(i); M.append(z[q].mean())
    I = np.array(I); v = x[I] * np.array(M); u, inv = np.unique(E[I], return_inverse=True); a = np.bincount(inv, v); c = np.bincount(inv); r = rng.integers(0, len(u), (1000, len(u))); b = a[r].sum(1) / c[r].sum(1); return v.mean(), np.quantile(b, [.025, .975]), len(I) / N
diffp = lambda i, q: (P[q] != P[i]) & (E[q] != E[i]) & (OP[q] != OP[i]) & (OP[q] != P[i]); dp2 = lambda i, q: diffp(i, q) & (Sx[q] != Sx[i])
for nm, k, ok in (('exact six, other player+event', Sx, diffp), ('player, other event', P, lambda i, q: (E[q] != E[i]) & (OP[q] != OP[i])), ('six v six, other players', Sx * 100000 + O, diffp)):
    for lab, x in (('raw', raw), ('left over', res)):
        v, ci, sh = cov(k, ok, x, x); print(f'{nm:34s} {lab:10s} {v:+.5f} [{ci[0]:+.5f},{ci[1]:+.5f}] covered {sh:.0%}', flush=True)
# sixes sharing exactly 5 of 6 (reach the one-off teams)
idk = {}; five = []; 
for t in d.teams:
    m = sorted(t); five.append([idk.setdefault('|'.join(m[:i] + m[i + 1:]), len(idk)) for i in range(6)])
five = np.array(five); T5 = np.r_[five[d.A[te]], five[d.B[te]]]
for lab, x in (('raw', raw), ('left over', res)):
    vs = [cov(T5[:, j], dp2, x, x) for j in range(1)]
    g = defaultdict(list); [g[k].append(i) for j in range(6) for i, k in enumerate(T5[:, j])]; I, M = [], []
    for i in range(N):
        q = np.unique(np.concatenate([np.array(g[k]) if len(g[k]) < 300 else rng.choice(g[k], 300, False) for k in T5[i]])); q = q[dp2(i, q)]
        if len(q): I.append(i); M.append(x[q].mean())
    I = np.array(I); v = x[I] * np.array(M); u, inv = np.unique(E[I], return_inverse=True); a = np.bincount(inv, v); c = np.bincount(inv); r = rng.integers(0, len(u), (1000, len(u))); b = a[r].sum(1) / c[r].sum(1); print(f'5 of 6 shared, other player+event  {lab:10s} {v.mean():+.5f} [{np.quantile(b,.025):+.5f},{np.quantile(b,.975):+.5f}] covered {len(I)/N:.0%}', flush=True)
cnt = np.bincount(Sx, minlength=len(sid)); one = cnt[Sx] <= 4
print('model var', (mod ** 2).mean(), 'cov(raw,model)', (raw * mod).mean(), ' rare sixes: ', (mod[one] ** 2).mean(), (raw[one] * mod[one]).mean(), one.mean())
