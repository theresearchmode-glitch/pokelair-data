"""Research lab (Dec 22): data layer + ridge logistic solver + the shipped score's fit, in one place. Read-only on the repo.
Every game is before 2026-11-09 (the sealed set starts then); load() refuses anything later."""
import json, os, sys, numpy as np, scipy.sparse as sp
from datetime import date
from collections import Counter, defaultdict
D = os.environ.get('RSDATA', '/tmp/claude-0/-home-user-pokelair-data/5a2ca412-013a-531d-8d29-85256f62e64d/scratchpad/rsdata')
SEAL = '2026-11-09'
PROT = {'Protect', 'Detect', 'Spiky Shield', "King's Shield", 'Baneful Bunker', 'Silk Trap', 'Burning Bulwark', 'Obstruct'}
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -35, 35)))
dayno = lambda s: date.fromisoformat(s[:10]).toordinal()

class Data: pass
def load(path=None):
    m = json.load(open(path or D + '/mc_nat.json')); d = Data()
    assert all(e[1] < SEAL for e in m['events']), 'sealed events present'
    d.teams = [t.split('|') for t in m['teams']]; d.six = ['|'.join(sorted(t)) for t in d.teams]
    G = [g for g in m['m'] if g[2] != .5 and g[0] != g[1] and len(d.teams[g[0]]) == 6 and len(d.teams[g[1]]) == 6]
    d.A = np.array([g[0] for g in G]); d.B = np.array([g[1] for g in G]); d.y = np.array([float(g[2]) for g in G]); d.ev = np.array([g[3] for g in G])
    d.pA = np.array([g[4] for g in G]); d.pB = np.array([g[5] for g in G]); d.rnd = np.array([g[6] or 0 for g in G])
    d.dA = np.array([-1 if g[7] is None else g[7] for g in G]); d.dB = np.array([-1 if g[8] is None else g[8] for g in G])
    d.mode = np.array([g[9] if len(g) > 9 else 'unknown' for g in G]); d.events = m['events']; d.nP = m['players']
    d.evday = np.array([dayno(e[1]) for e in m['events']]); d.day = d.evday[d.ev]; d.size = np.array([e[2] for e in m['events']])
    d.feats = m['feats']; d.decks = m['decks']; d.n = len(G)
    d.mons = sorted({x for t in d.teams for x in t}); d.mi = {x: i for i, x in enumerate(d.mons)}
    # deck -> species -> parts
    d.prot = np.array([(lambda mv: (sum(f.split(':', 1)[1] in PROT for f in mv) <= 2) if len(mv) >= 16 else False)([m['feats'][f] for f in dk if ':' in m['feats'][f] and '~' not in m['feats'][f]]) for dk in m['decks']])
    d.nomega = np.array([not any('-Mega' in x for x in t) for t in d.teams])
    return d

def newton(X, y, w, lam, offset=None, th0=None, iters=30, tol=1e-7, lin0=None):
    """ridge logistic: sum w*ll + sum lam*(th-lin0)^2  (lam as in model.mjs: gradient 2*lam*th). Sparse Newton-CG."""
    from scipy.sparse.linalg import cg, LinearOperator
    n, k = X.shape; th = np.zeros(k) if th0 is None else th0.copy(); off = 0 if offset is None else offset; mu = 0 if lin0 is None else lin0
    XT = X.T.tocsr(); X2 = X.multiply(X).T.tocsr()
    f = lambda t: (lambda e: np.sum(w * (np.logaddexp(0, e) - y * e)) + np.sum(lam * (t - mu) ** 2))(X @ t + off)
    fo = f(th)
    for _ in range(iters):
        p = sig(X @ th + off); g = XT @ (w * (p - y)) + 2 * lam * (th - mu); h = w * p * (1 - p)
        M = 1 / (X2 @ h + 2 * lam); Hv = LinearOperator((k, k), matvec=lambda v: XT @ (h * (X @ v)) + 2 * lam * v)
        s, _i = cg(Hv, -g, rtol=1e-3, maxiter=200, M=LinearOperator((k, k), matvec=lambda v: M * v)); t = 1.
        while True:
            fn = f(th + t * s)
            if fn <= fo or t < 1e-4: break
            t /= 2
        th = th + t * s
        if fo - fn < tol * abs(fo): fo = fn; break
        fo = fn
    return th

class Feat:
    """species / pairs / centred sets / team basics, chosen from the given training rows only (as model.mjs buildFeatures)"""
    def __init__(s, d, tr, pairs=30, sets=40, useSets=True, drop='~'):
        s.d = d; T = set(d.A[tr]) | set(d.B[tr]); pc = Counter()
        for t in T:
            m = d.teams[t]
            for i in range(6):
                for j in range(i + 1, 6): pc[(m[i], m[j])] += 1
        s.pair = {k: i for i, k in enumerate(k for k, n in pc.items() if n >= pairs)}
        dk = {x for x in (set(d.dA[tr]) | set(d.dB[tr])) if x >= 0}; c = Counter(f for x in dk for f in d.decks[x])
        keep = [f for f, n in c.items() if n >= sets and not any(z in d.feats[f] for z in drop)] if useSets else []
        import re; spOf = lambda f: re.split('[@:#~]', d.feats[f])[0]
        s.setf = {f: i for i, f in enumerate(keep)}; s.setsp = [spOf(f) for f in keep]; spd = Counter()
        for x in dk:
            for q in {spOf(f) for f in d.decks[x]}: spd[q] += 1
        s.freq = np.array([c[f] / spd[spOf(f)] for f in keep]) if keep else np.zeros(0); s.bysp = defaultdict(list)
        for i, q in enumerate(s.setsp): s.bysp[q].append(i)
        s.nm, s.np, s.ns = len(d.mons), len(s.pair), len(keep); s.off = np.cumsum([0, s.nm, s.np, s.ns, 2]); s.k = s.off[-1]; s.cache = {}
    def row(s, t, dk):
        key = (t, dk); r = s.cache.get(key)
        if r is None:
            d = s.d; m = d.teams[t]; r = [(d.mi[x], 1.) for x in m]
            for i in range(6):
                for j in range(i + 1, 6):
                    q = s.pair.get((m[i], m[j]))
                    if q is not None: r.append((s.off[1] + q, 1.))
            if dk >= 0 and s.ns:
                has = {s.setf[f] for f in d.decks[dk] if f in s.setf}
                for x in m:
                    for j in s.bysp.get(x, ()): r.append((s.off[2] + j, (1. if j in has else 0.) - s.freq[j]))
            if d.nomega[t]: r.append((s.off[3], 1.))
            if dk >= 0 and d.prot[dk]: r.append((s.off[3] + 1, 1.))
            s.cache[key] = r
        return r
    def mat(s, T, K):
        ip, ix, v = [0], [], []; u = {}
        keys = list(zip(T.tolist(), K.tolist())); uk = list(dict.fromkeys(keys)); pos = {k: i for i, k in enumerate(uk)}
        for k in uk:
            for j, x in s.row(*k): ix.append(j); v.append(x)
            ip.append(len(ix))
        U = sp.csr_matrix((v, ix, ip), shape=(len(uk), s.k)); return U[[pos[k] for k in keys]]
def pmat(d, idx, nP=None):
    n = len(idx); nP = nP or d.nP; r = np.arange(n)
    return sp.csr_matrix((np.r_[np.ones(n), -np.ones(n)], (np.r_[r, r], np.r_[d.pA[idx], d.pB[idx]])), shape=(n, nP))
def weights(day, half, last=None):
    if not half: return np.ones(len(day))
    w = .5 ** ((day.max() - day) / half); return w * len(w) / w.sum()
SET = dict(lb=100, lp=900, ls=15, lc=60, lT=1, half=14)
def fit_site(d, tr, S=SET, F=None, w=None, extra=None):
    F = F or Feat(d, tr); X = (F.mat(d.A[tr], d.dA[tr]) - F.mat(d.B[tr], d.dB[tr])).tocsr(); P = pmat(d, tr); blocks = [X, P]
    lam = np.r_[np.full(F.nm, S['lb']), np.full(F.np, S['lp']), np.full(F.ns, S['lc']), np.full(2, S['lT']), np.full(d.nP, S['ls'])].astype(float)
    if w is None: w = weights(d.day[tr], S['half'])
    th = newton(sp.hstack(blocks).tocsr(), d.y[tr], w, lam); return F, th[:F.k], th[F.k:]
def setrange(d, F, th, tr):
    """each species' set value clamped to [weakest real build, best build on 5+ decks] (model.mjs setRange)"""
    c = th[F.off[2]:F.off[3]]; vals = defaultdict(list); sg = defaultdict(dict)
    for t, k in set(zip(d.A[tr].tolist(), d.dA[tr].tolist())) | set(zip(d.B[tr].tolist(), d.dB[tr].tolist())):
        if k < 0: continue
        has = {F.setf[f] for f in d.decks[k] if f in F.setf}
        for x in d.teams[t]:
            js = F.bysp.get(x)
            if not js: continue
            v = sum(c[j] * ((j in has) - F.freq[j]) for j in js); vals[x].append(v); key = tuple(j for j in js if j in has); o = sg[x].setdefault(key, [0, v]); o[0] += 1
    R = {}
    for x, a in vals.items():
        b = list(sg[x].values()); com = [v for n, v in b if n >= 5] or [max(b)[1]]; top = max(com); R[x] = (min(min(a), top), top)
    return R
def xclamp(d, F, th, R, T, K):
    base = F.mat(T, np.full(len(T), -1)) @ th; out = base.copy(); c = th[F.off[2]:F.off[3]]; memo = {}
    for i, (t, k) in enumerate(zip(T.tolist(), K.tolist())):
        if k < 0: continue
        v = memo.get((t, k))
        if v is None:
            has = {F.setf[f] for f in d.decks[k] if f in F.setf}; v = th[F.off[3] + 1] if d.prot[k] else 0.
            for x in d.teams[t]:
                js = F.bysp.get(x)
                if js: u = sum(c[j] * ((j in has) - F.freq[j]) for j in js); r = R.get(x); v += min(max(u, r[0]), r[1]) if r else u
            memo[(t, k)] = v
        out[i] += v
    return out
def slope(e, y):
    w = 1.
    for _ in range(30): p = sig(w * e); w -= np.sum((p - y) * e) / max(1e-9, np.sum(p * (1 - p) * e * e))
    return w
def ll(p, y): p = np.clip(p, 1e-9, 1 - 1e-9); return -(y * np.log(p) + (1 - y) * np.log(1 - p))
def inner(d, tr, frac=.8):
    """production's own split: the last 20% of training events, for the calibration stretch"""
    ev = sorted(set(d.ev[tr].tolist()), key=lambda e: (d.events[e][1], e)); late = set(ev[int(len(ev) * frac):]); m = np.array([e in late for e in d.ev[tr]]); return tr[~m], tr[m]
def compare(pa, pb, y, ev, B=2000, seed=7):
    """B minus A: log-loss and pick-rate gaps with 95% ranges, whole tournaments resampled (experiments/compare.mjs rule)"""
    dl = ll(pb, y) - ll(pa, y); hit = lambda p: np.where(p == .5, .5, (p > .5) == (y == 1)); dp = (hit(pb) - hit(pa)) * 100.; u, inv = np.unique(ev, return_inverse=True)
    n = np.bincount(inv).astype(float); a = np.bincount(inv, dl); b = np.bincount(inv, dp); r = np.random.default_rng(seed).integers(0, len(u), (B, len(u))); N = n[r].sum(1)
    L = a[r].sum(1) / N; P = b[r].sum(1) / N; q = lambda z: np.quantile(z, [.025, .975])
    return dict(n=len(y), dll=dl.mean(), dll_ci=q(L), dp=dp.mean(), dp_ci=q(P), verdict='KEEP' if q(L)[1] < 0 else 'REJECT' if q(L)[0] > 0 else 'no diff')
def show(name, c): print(f"{name:52s} n={c['n']:6d} dLL {c['dll']:+.5f} [{c['dll_ci'][0]:+.5f},{c['dll_ci'][1]:+.5f}] pick {c['dp']:+.2f} [{c['dp_ci'][0]:+.2f},{c['dp_ci'][1]:+.2f}] {c['verdict']}", flush=True)
def cutweeks(d, cuts):
    for c in cuts:
        a = dayno(c); yield c, np.where(d.day < a)[0], np.where((d.day >= a) & (d.day < a + 7))[0]
EXPLORE = ['2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19']; CONFIRM = ['2026-10-26', '2026-11-02']
