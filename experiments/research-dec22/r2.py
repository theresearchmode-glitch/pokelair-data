from exp import *
base = run('base', std()); sid = {}; S = np.array([sid.setdefault(k, len(sid)) for k in d.six])
def sl(e, y, off=0):
    w = 1.
    for _ in range(40): p = sig(w * e + off); w -= np.sum((p - y) * e) / np.sum(p * (1 - p) * e * e)
    return w, 1 / np.sqrt(np.sum(p * (1 - p) * e * e))
print('best stretch on later games (1 = right as is), plain and with player skill held fixed; and player leakage')
for c in CUTS:
    tr, te = SPL[c]; e = base[c]; y = d.y[te]; o = ref_skill(c); w, se = sl(e, y); w2, s2 = sl(e, y, o); ws, ss = sl(o, y, 0)
    print(c, f'plain {w:.2f}+-{1.96*se:.2f}  skill-adj {w2:.2f}+-{1.96*s2:.2f}  sd edge {e.std():.3f} sd skill {o.std():.3f} corr(edge,skill) {np.corrcoef(e,o)[0,1]:.3f}  skill slope {ws:.2f}+-{1.96*ss:.2f} LL skill+team {ll(sig(e+o),y).mean():.4f} pick {np.mean((e+o>0)==(y==1))*100:.1f}')
# by how known the six is, train counts only
te = np.concatenate([SPL[c][1] for c in CUTS[1:]]); e = np.concatenate([base[c] for c in CUTS[1:]]); o = np.concatenate([ref_skill(c) for c in CUTS[1:]]); y = d.y[te]
cA, cB = [], []; pk = []
for c in CUTS[1:]:
    tr, t = SPL[c]; n = np.bincount(np.r_[S[d.A[tr]], S[d.B[tr]]], minlength=len(sid)); cA.append(n[S[d.A[t]]]); cB.append(n[S[d.B[t]]]); pp = np.bincount(np.r_[d.pA[tr], d.pB[tr]], minlength=d.nP); pk.append(np.c_[pp[d.pA[t]], pp[d.pB[t]]])
cA, cB = np.concatenate(cA), np.concatenate(cB); pk = np.concatenate(pk)
print('side results by earlier games of the exact six: won - predicted (points), plain | skill held fixed')
for lo, hi in ((0, 0), (1, 9), (10, 29), (30, 99), (100, 299), (300, 1e9)):
    r = []
    for off in (0, o):
        p = sig(e + off); g = np.r_[(y - p)[(cA >= lo) & (cA <= hi)], (p - y)[(cB >= lo) & (cB <= hi)]]; r.append((g.mean() * 100, 196 * g.std() / len(g) ** .5))
    print(lo, hi, len(g), ' | '.join('%+.2f+-%.2f' % x for x in r))
print('by earlier games of the PLAYER'); 
for lo, hi in ((0, 0), (1, 9), (10, 29), (30, 99), (100, 1e9)):
    r = []
    for off in (0, o):
        p = sig(e + off); g = np.r_[(y - p)[(pk[:, 0] >= lo) & (pk[:, 0] <= hi)], (p - y)[(pk[:, 1] >= lo) & (pk[:, 1] <= hi)]]; r.append((g.mean() * 100, 196 * g.std() / len(g) ** .5))
    print(lo, hi, len(g), ' | '.join('%+.2f+-%.2f' % x for x in r))
for nm, m in (('bo1', d.mode[te] == 'bo1'), ('bo3', d.mode[te] == 'bo3'), ('both sixes unseen', (cA == 0) & (cB == 0)), ('one unseen', (cA == 0) ^ (cB == 0)), ('both 30+', (cA >= 30) & (cB >= 30))):
    w, se = sl(e[m], y[m]); w2, s2 = sl(e[m], y[m], o[m]); print(nm, m.sum(), f'stretch {w:.2f}+-{1.96*se:.2f} skill-adj {w2:.2f}+-{1.96*s2:.2f} pick {100*np.mean((e[m]>0)==(y[m]==1)):.1f}')
