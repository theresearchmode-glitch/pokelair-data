"""Within-player test as a reusable judge (Mundlak: player average + this entry's gap from it, player effects fitted in the test weeks)."""
from exp import *
import scipy.sparse.linalg as sl
def wtest(ea, eb, te, wk, y=None, pl=2.5, mask=None, covs=(), minus_event=False, slopes=True):
    """ea, eb: each side's score (in log-odds units). Returns dict(between=(b, se), within=(b, se), cov...)"""
    ea, eb = ea.copy(), eb.copy(); y = d.y[te] if y is None else y
    for i in np.unique(wk): m = wk == i; mu = np.r_[ea[m], eb[m]].mean(); ea[m] -= mu; eb[m] -= mu
    P = np.r_[d.pA[te], d.pB[te]]; E2 = np.r_[d.ev[te], d.ev[te]]; V = np.r_[ea, eb]; ent = {}
    for p, e, v in zip(P.tolist(), E2.tolist(), V.tolist()): ent.setdefault((p, e), v)
    pm = defaultdict(list); [pm[p].append(v) for (p, e), v in ent.items()]; M = np.zeros(d.nP); 
    for p, v in pm.items(): M[p] = np.mean(v)
    bt, wi = M[d.pA[te]] - M[d.pB[te]], (ea - M[d.pA[te]]) - (eb - M[d.pB[te]]); X0 = np.column_stack([bt, wi, *covs]); k = X0.shape[1]; m = np.ones(len(te), bool) if mask is None else mask
    X = sp.hstack([sp.csr_matrix(X0[m]), pmat(d, te[m])]).tocsr(); lam = np.r_[np.full(k, 1e-6), np.full(d.nP, pl)]; yy = y[m]; th = newton(X, yy, np.ones(len(yy)), lam); p = sig(X @ th); h = p * (1 - p)
    H = (X.T @ X.multiply(h[:, None])).tocsc() + sp.diags(2 * lam); I = np.zeros((X.shape[1], k)); I[:k, :k] = np.eye(k); Hi = sl.splu(H.tocsc()).solve(I)
    ue, inv = np.unique(d.ev[te][m], return_inverse=True); s = (X @ Hi) * (p - yy)[:, None]; g = np.zeros((len(ue), k)); np.add.at(g, inv, s); se = np.sqrt((g ** 2).sum(0))
    return dict(b=th[:k], se=se, sdb=bt[m].std(), sdw=wi[m].std(), n=int(m.sum()))
def pool(o, cuts):  # o[c] = (ea, eb)
    return np.concatenate([o[c][0] for c in cuts]), np.concatenate([o[c][1] for c in cuts]), np.concatenate([SPL[c][1] for c in cuts]), np.concatenate([np.full(len(SPL[c][1]), i) for i, c in enumerate(cuts)])
def pr(nm, r): print(f"{nm:58s} n={r['n']:6d} between {r['b'][0]:+.2f}+-{1.96*r['se'][0]:.2f}  WITHIN {r['b'][1]:+.2f}+-{1.96*r['se'][1]:.2f} (z {r['b'][1]/r['se'][1]:.1f}, sd {r['sdw']:.3f})" + (''.join(f'  cov {b:+.3f}+-{1.96*s:.3f}' for b, s in zip(r['b'][2:], r['se'][2:]))), flush=True)
def sides(S=SET, blocks=(), use=(), F_kw={}, lb=None, wfun=None, drop='~', parts=False, dd=None):
    """per-side scores (each side its own number), calibrated by production's inner split; optional extra training blocks"""
    def run(d_, tr, te):
        dd_ = d
        def ft(tr):
            F = Feat(dd_, tr, drop=drop, **F_kw); X = [F.mat(dd_.A[tr], dd_.dA[tr]) - F.mat(dd_.B[tr], dd_.dB[tr]), pmat(dd_, tr)]; lam = [np.full(F.nm, S['lb']) if lb is None else lb(dd_, tr, F), np.full(F.np, S['lp']), np.full(F.ns, S['lc']), np.full(2, S['lT']), np.full(dd_.nP, S['ls'])]; C = []
            for nm, mk, l in blocks: fn = mk(dd_, tr); C.append((nm, fn)); Z = sp.csr_matrix(fn(tr, 'A')) - sp.csr_matrix(fn(tr, 'B')); X.append(Z); lam.append(np.full(Z.shape[1], float(l)))
            w = weights(dd_.day[tr], S['half']) if wfun is None else wfun(dd_, tr); return F, newton(sp.hstack(X).tocsr(), dd_.y[tr], w, np.concatenate(lam).astype(float)), C
        def sc(F, th, C, i):
            r = []
            for s in 'AB':
                t, k, _ = side(i, s); v = F.mat(t, k) @ th[:F.k]; q = F.k + dd_.nP
                for nm, fn in C: Z = sp.csr_matrix(fn(i, s)); v = v + (Z @ th[q:q + Z.shape[1]] if nm in use else 0); q += Z.shape[1]
                r.append(np.asarray(v).ravel())
            return r
        a, b = inner(d, tr); q = sc(*ft(a), b); cal = slope(q[0] - q[1], d.y[b]); r = sc(*ft(tr), te); return cal * r[0], cal * r[1], cal
    return run
