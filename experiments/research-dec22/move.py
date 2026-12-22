"""How far would shown scores move? The 400 most-played M-C sheets, today's fit vs the same fit with M-B kept at weight .3, in score points (122 x win chance)."""
import os; os.environ.update(RSFILE='mbmc', RSCUTS='2026-10-05')
from exp import *
NEW = dayno('2026-09-09'); new_ = d.day >= NEW
for w in (14, 28, 61):
    tr = np.where(d.day < NEW + w)[0]; o, n = tr[~new_[tr]], tr[new_[tr]]; top = [k for k, _ in Counter(zip(d.A[n].tolist(), d.dA[n].tolist())).most_common(400)]; T, K = np.array([k[0] for k in top]), np.array([k[1] for k in top]); fT, fK = d.A[n], d.dA[n]; v = []
    for r, ww in ((n, weights(d.day[n], 14)), (np.r_[o, n], np.r_[np.full(len(o), .3), weights(d.day[n], 14)])):
        F, th, _ = fit_site(d, r, SET, w=ww); fld = F.mat(fT, fK) @ th; q = np.quantile(fld, np.linspace(.005, .995, 100)); v.append(80 + 122 * np.array([sig(x - q).mean() - .5 for x in F.mat(T, K) @ th]))
    m = abs(v[1] - v[0]); print('day', w, f'typical move {np.median(m):.1f}, 90% within {np.quantile(m, .9):.1f}, biggest {m.max():.1f}, rank agreement {np.corrcoef(*[x.argsort().argsort() for x in v])[0, 1]:.2f}, spread today {v[0].std():.1f} new {v[1].std():.1f}')
