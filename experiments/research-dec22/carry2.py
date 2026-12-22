"""Carry-over, tested harder. Usage: RSFILE=<merged> RSCUTS=... NEWDAY=yyyy-mm-dd python3 carry2.py   (NEWDAY = first day of the new regulation)
Rule fixed after the M-B -> M-C look (carry.py): last regulation's games stay in at weight .3, stretch left at 1."""
from wlib import *; import exp
NEW = dayno(os.environ['NEWDAY']); isnew = d.day >= NEW; print('old games', (~isnew).sum(), 'new games', isnew.sum())
def fitx(r, w): return fit_site(d, r, SET, w=w)[:2]
def sidefit(kind, w0=.3, ctl=None):
    def f(_, tr, te):
        old, new = tr[~isnew[tr]], tr[isnew[tr]]; y0 = d.y
        if kind == 'cold': F, th = fitx(new, weights(d.day[new], 14))
        else:
            if ctl == 'coin': d.y = y0.copy(); d.y[old] = np.random.default_rng(3).integers(0, 2, len(old))
            F, th = fitx(np.r_[old, new], np.r_[np.full(len(old), w0), weights(d.day[new], 14)]); d.y = y0
        out = F.mat(d.A[te], d.dA[te]) @ th, F.mat(d.B[te], d.dB[te]) @ th
        # the same 400 common new-regulation sixes, valued every week, to see how much scores move
        return out
    return f
for c in CUTS: tr, te = SPL[c]; n = tr[isnew[tr]]; F, th, sk = fit_site(d, n, dict(SET, ls=2.5, half=45)); exp._ref[c] = sk[d.pA[te]] - sk[d.pB[te]]
V = {'cold': sidefit('cold'), 'carry .1': sidefit('c', .1), 'carry .3': sidefit('c', .3), 'carry .6': sidefit('c', .6), 'control old results = coin flips': sidefit('c', .3, 'coin')}
S_ = {k: run('c2_' + k.replace(' ', '_').replace('=', ''), f) for k, f in V.items()}; O = {k: {c: v[c][0] - v[c][1] for c in CUTS} for k, v in S_.items()}
print('week  new-games-so-far  test  | log-loss / pick / best stretch:', list(V))
for c in CUTS: tr, te = SPL[c]; y = d.y[te]; print(c, isnew[tr].sum(), len(te), '  '.join(f'{ll(sig(o[c]), y).mean():.4f}/{((o[c] > 0) == (y == 1)).mean() * 100:.1f}/{slope(o[c], y):.2f}' for o in O.values()), flush=True)
grp = {'first 2 weeks': CUTS[:2], 'first 4 weeks': CUTS[:4], 'later weeks': CUTS[4:]}
for k in V:
    if k == 'cold': continue
    for g, cs in grp.items():
        if cs:
            for j in (False, True): show(f"{k} vs cold | {g} {'skill-adj' if j else 'plain'}", judge(O['cold'], O[k], cs, j))
for g, cs in grp.items():
    if cs:
        for k in ('cold', 'carry .3'): pr(f'within-player {k} {g}', wtest(*pool(S_[k], cs)))
seen = {x for t in set(d.A[~isnew]) | set(d.B[~isnew]) for x in d.teams[t]}; nn = np.array([sum(x not in seen for x in t) for t in d.teams]); m = (nn[d.A] > 0) | (nn[d.B] > 0); print('share of new-reg games with a Pokemon the old regulation never had', m[isnew].mean().round(3))
for nm, mk in (('a side has a new Pokemon', m), ('neither side has', ~m)):
    if (mk[np.concatenate([SPL[c][1] for c in CUTS[:4]])]).sum() > 500: show(f'carry .3 vs cold | first 4 weeks, {nm}', judge(O['cold'], O['carry .3'], CUTS[:4], False, mk))
# steadiness: the same popular new-regulation sheets valued on consecutive days, in points (122 x win-chance change vs an even team)
nt = np.where(isnew)[0]; top = [k for k, _ in Counter(zip(d.A[nt].tolist(), d.dA[nt].tolist())).most_common(400)]; T = np.array([k[0] for k in top]); K = np.array([k[1] for k in top])
for w in (7, 14, 28):
    r = []
    for kind in ('cold', 'c'):
        v = []
        for g in (0, 1):
            tr = np.where(d.day < NEW + w + g)[0]; old, new = tr[~isnew[tr]], tr[isnew[tr]]
            F, th = fitx(new, weights(d.day[new], 14)) if kind == 'cold' else fitx(np.r_[old, new], np.r_[np.full(len(old), .3), weights(d.day[new], 14)]); x = F.mat(T, K) @ th; v.append(122 * (sig(x - x.mean()) - .5))
        r.append(f'{kind}: typical one-day move {np.median(abs(v[1] - v[0])):.2f} points, 95th {np.quantile(abs(v[1] - v[0]), .95):.2f}, spread {v[0].std():.1f}'); 
    print('day', w, ' | '.join(r), flush=True)
