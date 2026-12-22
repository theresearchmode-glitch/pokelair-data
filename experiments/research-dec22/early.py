"""Early Score (what the site shows before the model switches on) against the carried-over model, same games. Early Score gets its best
possible scale (fitted on these very games), which favours it."""
import os; os.environ.update(RSFILE='mbmc', RSCUTS='2026-09-15,2026-09-21')
from exp import *
S = json.load(open(D + '/early.json')); T = json.load(open(D + '/mc_nat.json'))['teams']; g = {T[int(k)]: v[0] for k, v in S.items()}
O = {k: run(k, None) for k in ('c2_cold', 'c2_carry_.3')}
e = {c: np.array([g.get('|'.join(d.teams[a]), np.nan) - g.get('|'.join(d.teams[b]), np.nan) for a, b in zip(d.A[SPL[c][1]], d.B[SPL[c][1]])]) for c in CUTS}; miss = sum(np.isnan(v).sum() for v in e.values()); e = {c: np.nan_to_num(v) for c, v in e.items()}; print('ungraded games', miss)
y = np.concatenate([d.y[SPL[c][1]] for c in CUTS]); a = np.concatenate([e[c] for c in CUTS]); w = slope(a / 10, y) / 10; es = {c: v * w for c, v in e.items()}; print('Early Score best scale per point', round(w, 4), 'll', ll(sig(a * w), y).mean().round(5))
for k, o in {'cold model': O['c2_cold'], 'carry .3': O['c2_carry_.3']}.items():
    o = {c: o[c][0] - o[c][1] for c in CUTS}
    for nm, cs in (('week of Sep 15', CUTS[:1]), ('week of Sep 21', CUTS[1:]), ('both', CUTS)): show(f'{k} vs Early Score | {nm}', judge(es, o, cs))
for c in CUTS: t = d.y[SPL[c][1]]; v = e[c]; print(c, 'Early Score pick', (np.where(v == 0, .5, (v > 0) == (t == 1)).mean() * 100).round(2), 'games', len(t))
