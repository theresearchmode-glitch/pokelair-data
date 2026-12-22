"""The click test. A player changes teams or sets between events. Does the score's CHANGE predict the change in results as strongly as the
score's gap between different players does? If the score measured only the team, both numbers would be the same (and near 1).
Walk-forward scores (train earlier, test later weeks); player effects are conditioned out within the test period itself."""
from exp import *
def parts(c):
    f = f'{D}/parts_{c}.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    tr, te = SPL[c]; a, b = inner(d, tr); F0, t0, _ = fit_site(d, a); cal = slope((F0.mat(d.A[b], d.dA[b]) - F0.mat(d.B[b], d.dB[b])) @ t0, d.y[b]); F, th, _ = fit_site(d, tr); o = F.off; r = []
    for T, K in ((d.A[te], d.dA[te]), (d.B[te], d.dB[te])):
        X = F.mat(T, K).tocsc(); r.append(np.c_[X[:, :o[1]] @ th[:o[1]], X[:, o[1]:o[2]] @ th[o[1]:o[2]], X[:, o[2]:o[3]] @ th[o[2]:o[3]], X[:, o[3]:] @ th[o[3]:]] * cal)
    pickle.dump(r, open(f, 'wb')); return r
if __name__ == '__main__':
    cuts = CUTS[1:]; te = np.concatenate([SPL[c][1] for c in cuts]); R = [parts(c) for c in cuts]; A = np.vstack([r[0] for r in R]); B = np.vstack([r[1] for r in R]); y = d.y[te]; o = np.concatenate([ref_skill(c) for c in cuts]); wkid = np.concatenate([np.full(len(SPL[c][1]), i) for i, c in enumerate(cuts)])
    # centre each week (the model changes between weeks; only differences inside a week mean anything)
    for i in range(len(cuts)): m = wkid == i; mu = np.vstack([A[m], B[m]]).mean(0); A[m] -= mu; B[m] -= mu
    P = np.r_[d.pA[te], d.pB[te]]; S2 = np.vstack([A, B]); E_ = np.r_[d.ev[te], d.ev[te]]
    ent = {}; [ent.setdefault((p, e), v) for p, e, v in zip(P, E_, S2)]; pm = defaultdict(list); [pm[p].append(v) for (p, e), v in ent.items()]; M = {p: np.mean(v, 0) for p, v in pm.items()}
    ma = np.array([M[p] for p in d.pA[te]]); mb = np.array([M[p] for p in d.pB[te]]); bt, wi = ma - mb, (A - ma) - (B - mb)
    n = np.bincount(P, minlength=d.nP); 
    def fit(cols, m, sk=True, pl=None):
        X = np.column_stack(cols)[m]; k = X.shape[1]; yy = y[m]; off = o[m] if sk else np.zeros(m.sum())
        if pl is not None: X = sp.hstack([sp.csr_matrix(X), pmat(d, te[m])]).tocsr(); lam = np.r_[np.full(k, 1e-6), np.full(d.nP, pl)]; th = newton(X, yy, np.ones(len(yy)), lam); p = sig(X @ th); Xd = X
        else: th = newton(sp.csr_matrix(X), yy, np.ones(len(yy)), np.full(k, 1e-6), off); p = sig(X @ th + off); Xd = sp.csr_matrix(X)
        # event bootstrap would refit; use sandwich on the k effects after projecting out nothing (players are ridge-shrunk)
        import scipy.sparse.linalg as sl
        H = (Xd.T @ Xd.multiply((p * (1 - p))[:, None])).tocsc() + sp.diags(2 * (np.r_[np.full(k, 1e-6), np.full(Xd.shape[1] - k, pl or 0)])); lu = sl.splu(H.tocsc()); I = np.zeros((Xd.shape[1], k)); I[:k, :k] = np.eye(k); Hi = lu.solve(I)
        ue, inv = np.unique(d.ev[te][m], return_inverse=True); s = (Xd @ Hi) * (p - yy)[:, None]; g = np.zeros((len(ue), k)); np.add.at(g, inv, s); return th[:k], 1.96 * np.sqrt((g ** 2).sum(0))
    al = np.ones(len(y), bool); f = lambda t: '  '.join(f'{a:.2f}+-{b:.2f}' for a, b in zip(*t))
    print('games', len(y), '| whole score: spread between players', bt.sum(1).std().round(3), 'within player', wi.sum(1).std().round(3))
    print('plain: one slope                      ', f(fit([(A - B).sum(1)], al, False))); print('skill offset: one slope               ', f(fit([(A - B).sum(1)], al)))
    print('skill offset: [between, within player]', f(fit([bt.sum(1), wi.sum(1)], al)))
    print('player effects fitted in test weeks (ridge 2.5): [between, within]', f(fit([bt.sum(1), wi.sum(1)], al, pl=2.5)))
    for i, nm in enumerate(['Pokemon', 'pairs', 'sets', 'basics']): print(f'  part {nm:8s} [between, within] skill offset', f(fit([np.delete(bt, i, 1).sum(1), np.delete(wi, i, 1).sum(1), bt[:, i], wi[:, i]], al)))
