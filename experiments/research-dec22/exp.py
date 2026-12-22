"""Walk-forward variant runner. Each variant = function(d, tr, te) -> team-only win chances for te (train rows only).
Judges: J1 = plain (today's rule); J2 = the same edges + a fixed player-skill offset learned from the training weeks (one reference, the
same for every variant), so a variant can't win by smuggling player quality into the team number."""
from lab import *; import time, pickle, sys
RSF = os.environ.get('RSFILE'); d = load(f'{D}/{RSF}.json' if RSF else None); CUTS = os.environ['RSCUTS'].split(',') if 'RSCUTS' in os.environ else EXPLORE + CONFIRM
SPL = {c: (tr, te) for c, tr, te in cutweeks(d, CUTS)}
def fit2(d, tr, S, F=None, wt=None, wsk=None, useSets=True, solve=True):
    """fit with separate recency for players: skill rows can't have their own weights in one likelihood, so skill half-life only changes w"""
    return fit_site(d, tr, S, F, wt)
def std(S=SET, clamp=True, calmode='inner', minpair=30, minset=40):
    def run(d, tr, te):
        def edges(tr, te):
            F = Feat(d, tr, minpair, minset); F, th, sk = fit_site(d, tr, S, F)
            if clamp: R = setrange(d, F, th, tr); return xclamp(d, F, th, R, d.A[te], d.dA[te]) - xclamp(d, F, th, R, d.B[te], d.dB[te]), F, th, sk
            return F.mat(d.A[te], d.dA[te]) @ th - F.mat(d.B[te], d.dB[te]) @ th, F, th, sk
        a, b = inner(d, tr); cal = slope(edges(a, b)[0], d.y[b]); e = edges(tr, te)[0]; return cal * e
    return run
_ref = {}
def ref_skill(c):
    """reference player skill: ridge chosen by likelihood (see skill.py), 60-day memory"""
    if c not in _ref:
        tr, te = SPL[c]; S = dict(SET, ls=2.5, half=45); F, th, sk = fit_site(d, tr, S); _ref[c] = sk[d.pA[te]] - sk[d.pB[te]]
    return _ref[c]
def run(name, fn, cuts=CUTS, cache=True):
    pd_ = f'{D}/pred' + (f'_{RSF}' if RSF else ''); f = f'{pd_}/{name}.pkl'; os.makedirs(pd_, exist_ok=True)
    if cache and os.path.exists(f): return pickle.load(open(f, 'rb'))
    o = {}
    for c in cuts: tr, te = SPL[c]; o[c] = fn(d, tr, te)
    pickle.dump(o, open(f, 'wb')); return o
def judge(a, b, cuts, j2=False, mask=None):
    te = np.concatenate([SPL[c][1] for c in cuts]); ea = np.concatenate([a[c] for c in cuts]); eb = np.concatenate([b[c] for c in cuts])
    if j2: o = np.concatenate([ref_skill(c) for c in cuts]); ea, eb = ea + o, eb + o
    if mask is not None: m = mask[te]; te, ea, eb = te[m], ea[m], eb[m]
    return compare(sig(ea), sig(eb), d.y[te], d.ev[te])
def report(name, a, b):
    for nm, cs in (('explore', EXPLORE), ('confirm', CONFIRM)): show(f'{name} | {nm} plain', judge(a, b, cs)); show(f'{name} | {nm} skill-adj', judge(a, b, cs, True))
# ---------- general fit: site model + extra random-effect / feature blocks ----------
def G(S=SET, blocks=(), drop='~', wfun=None, use=(), clamp=False, lb=None, F_kw={}):
    """blocks: list of fn(d, idx, side 'A'/'B', ctx) -> (sparse/ndarray n x k); lam per block. use = names of blocks that count in the
    team number at prediction time (others are only there in training, to soak up what isn't the team's)"""
    def edges(tr, te):
        F = Feat(d, tr, drop=drop, **F_kw); X = [F.mat(d.A[tr], d.dA[tr]) - F.mat(d.B[tr], d.dB[tr]), pmat(d, tr)]
        lam = [np.full(F.nm, S['lb']) if lb is None else lb(d, tr, F), np.full(F.np, S['lp']), np.full(F.ns, S['lc']), np.full(2, S['lT']), np.full(d.nP, S['ls'])]; ctxs = []
        for nm, make, l in blocks:
            fn = make(d, tr); ctxs.append((nm, fn)); Z = sp.csr_matrix(fn(tr, 'A')) - sp.csr_matrix(fn(tr, 'B')); X.append(Z); lam.append(np.full(Z.shape[1], float(l)))
        w = weights(d.day[tr], S['half']) if wfun is None else wfun(d, tr); th = newton(sp.hstack(X).tocsr(), d.y[tr], w, np.concatenate(lam).astype(float))
        if clamp: R = setrange(d, F, th, tr); e = xclamp(d, F, th, R, d.A[te], d.dA[te]) - xclamp(d, F, th, R, d.B[te], d.dB[te])
        else: e = (F.mat(d.A[te], d.dA[te]) - F.mat(d.B[te], d.dB[te])) @ th[:F.k]
        k = F.k + d.nP; info = {}
        for nm, fn in ctxs:
            ZA, ZB = sp.csr_matrix(fn(te, 'A')), sp.csr_matrix(fn(te, 'B')); c = th[k:k + ZA.shape[1]]; k += ZA.shape[1]; info[nm] = c
            if nm in use: e = e + (ZA - ZB) @ c
        return e, info
    def run(d_, tr, te):
        a, b = inner(d, tr); cal = slope(edges(a, b)[0], d.y[b]); e, info = edges(tr, te); run.info = info; print("   ", {k: np.round(v, 3).tolist() for k, v in info.items() if len(v) < 9}) if any(len(v) < 9 for v in info.values()) else 0; return cal * e
    return run
sidm = {}; SIX = np.array([sidm.setdefault(k, len(sidm)) for k in d.six]); nSIX = len(sidm)
side = lambda i, s: (d.A[i], d.dA[i], d.pA[i]) if s == 'A' else (d.B[i], d.dB[i], d.pB[i])
def onehot(j, k): j = np.asarray(j); m = j >= 0; return sp.csr_matrix((np.ones(m.sum()), (np.where(m)[0], j[m])), shape=(len(j), k))
def blk_playersix(d, tr):
    ids = {}; 
    for s in 'AB':
        t, _, p = side(tr, s); [ids.setdefault((int(x), int(y)), len(ids)) for x, y in zip(SIX[t], p)]
    return lambda i, s: onehot([ids.get((int(x), int(y)), -1) for x, y in zip(SIX[side(i, s)[0]], side(i, s)[2])], len(ids))
blk_six = lambda d, tr: (lambda i, s: onehot(SIX[side(i, s)[0]], nSIX))
def dense(f):  # f(d,tr) -> per (team,deck) feature function
    return f
