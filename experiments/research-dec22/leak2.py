"""Usage and usual-sets: team effect, or a mark of better players? A player's average (between) vs this entry's gap from it (within).
Weights are fixed in advance (one number per side), so the within slope isn't blurred by re-estimation. Works on any RSFILE."""
from wlib import *; import mb_blk as M
b = run('base', std()); te = np.concatenate([SPL[c][1] for c in CUTS]); wk = np.concatenate([np.full(len(SPL[c][1]), i) for i, c in enumerate(CUTS)]); eb = np.concatenate([b[c] for c in CUTS]); y = d.y[te]
def feat(mk, w): 
    L = [[], []]
    for c in CUTS:
        fn = mk(d, SPL[c][0]); 
        for q, s in enumerate('AB'): L[q].append(np.asarray(fn(SPL[c][1], s)) @ np.array(w))
    return np.concatenate(L[0]), np.concatenate(L[1])
for nm, mk, w in (('usage', M.monblock(M.v_use), [1.]), ('typical sets', M.ty(), [.33, .33, .33]), ('typical: moves only', M.ty(), [0, 0, 1.])):
    a, bb = feat(mk, w); r = wtest(a, bb, te, wk, covs=[eb]); pr(nm + ' (score held)', r)
    z = (r['b'][0] - r['b'][1]) / np.hypot(r['se'][0], r['se'][1]); print(f'     between minus within z {z:.1f}; within share of between {r["b"][1] / r["b"][0]:.2f}')
    # power: if the effect were fully the team's, what would "within" read? same schedule, planted effect = the between slope, skill sd .44
    out = []
    for s in range(6): g = np.random.default_rng(s); sk = g.normal(0, .44, d.nP); ys = (g.random(len(te)) < sig(eb + r['b'][0] * (a - bb) + sk[d.pA[te]] - sk[d.pB[te]])).astype(float); out.append(wtest(a, bb, te, wk, y=ys, covs=[eb])['b'][:2])
    print('     planted as a true team effect: between, within read', np.mean(out, 0).round(3), 'sd', np.std(out, 0).round(3), flush=True)
