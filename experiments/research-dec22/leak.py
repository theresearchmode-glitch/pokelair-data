"""Is 'usual sets win more' about the TEAM or about the PLAYER? Split each side's typicality into the player's own average and how far
this sheet is from that average. A real team effect must show up in the second part."""
from r6 import *
base = run('base', std()); cuts = CUTS; te = np.concatenate([SPL[c][1] for c in cuts]); eb = np.concatenate([base[c] for c in cuts]); y = d.y[te]; o = np.concatenate([ref_skill(c) for c in cuts])
TA, TB = [], []; exp.d = df
for c in cuts:
    tr, t = SPL[c]; f = ty()(df, tr); TA.append(f(t, 'A')); TB.append(f(t, 'B'))
exp.d = d; w = np.array([.07, .04, .2]); a, b = np.concatenate(TA) @ w, np.concatenate(TB) @ w; P = np.r_[d.pA[te], d.pB[te]]; K = np.r_[df.dA[te], df.dB[te]]; T = np.r_[a, b]
u = {}; [u.setdefault((p, k), []).append(t) for p, k, t in zip(P, K, T)]; pm = defaultdict(list); [pm[p].append(np.mean(v)) for (p, k), v in u.items()]; M = {p: np.mean(v) for p, v in pm.items()}; multi = {p for p, v in pm.items() if len(v) > 1}
ma, mb = np.array([M[p] for p in d.pA[te]]), np.array([M[p] for p in d.pB[te]]); between, within = ma - mb, (a - ma) - (b - mb)
def logit(X, m=slice(None), off=0):
    X = np.column_stack(X)[m]; yy = y[m]; of = off[m] if not np.isscalar(off) else 0; th = np.zeros(X.shape[1])
    for _ in range(30): p = sig(X @ th + of); H = X.T @ (X * (p * (1 - p))[:, None]); th -= np.linalg.solve(H, X.T @ (p - yy))
    # sandwich by event
    r = X * (p - yy)[:, None]; ue, inv = np.unique(d.ev[te][m], return_inverse=True); g = np.zeros((len(ue), X.shape[1])); np.add.at(g, inv, r); V = np.linalg.inv(H) @ g.T @ g @ np.linalg.inv(H); return th, 1.96 * np.sqrt(np.diag(V))
print('spread of typicality: between players', np.std(list(M.values())).round(3), ' within', np.std(within).round(3), 'corr(player average, skill)', np.corrcoef(between, o)[0, 1].round(3))
for nm, m in (('all games', np.ones(len(y), bool)), ('both players known (20+ earlier games)', None), ('both use 2+ sheets', np.isin(d.pA[te], list(multi)) & np.isin(d.pB[te], list(multi)))):
    if m is None:
        m = np.concatenate([(lambda n: (n[d.pA[SPL[c][1]]] >= 20) & (n[d.pB[SPL[c][1]]] >= 20))(np.bincount(np.r_[d.pA[SPL[c][0]], d.pB[SPL[c][0]]], minlength=d.nP)) for c in cuts])
    th, s = logit([eb, between, within], m, o); t2, s2 = logit([eb, a - b], m, o); print(f'{nm:40s} n={m.sum()} skill held fixed: score {th[0]:.2f}+-{s[0]:.2f}  player-average typicality {th[1]:.2f}+-{s[1]:.2f}  this-sheet typicality {th[2]:.2f}+-{s[2]:.2f}  together {t2[1]:.2f}+-{s2[1]:.2f}')
tb, to = run('fold_base', None), run('typical_fold_floor4', None); mk = np.zeros(d.n, bool); mk[te[m]] = 0
kn = np.concatenate([(lambda n: (n[d.pA[SPL[c][1]]] >= 20) & (n[d.pB[SPL[c][1]]] >= 20))(np.bincount(np.r_[d.pA[SPL[c][0]], d.pB[SPL[c][0]]], minlength=d.nP)) for c in cuts]); mk = np.zeros(d.n, bool); mk[te[kn]] = 1
show('typical sets, both players known, skill-adj', judge(base, to, CUTS, True, mk)); show('typical sets, others, skill-adj', judge(base, to, CUTS, True, ~mk))
for md in ('bo1', 'bo3'): show(f'typical sets {md}', judge(base, to, CUTS, True, d.mode == md))
