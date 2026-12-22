"""Could today's METHOD give a within-player slope of 0.3 in a world where the score's additive idea is exactly right? Known truth, same
schedule; all results (training weeks too) re-drawn; the shipped fit is re-run each time."""
from wlib import *
cuts = CUTS[2:]; al = np.arange(d.n); F, th, sk = fit_site(d, al, dict(SET, half=0, ls=2.5)); xa = F.mat(d.A, d.dA) @ th[:F.k]; xb = F.mat(d.B, d.dB) @ th[:F.k]; P = np.r_[d.pA, d.pB]; V = np.r_[xa, xb]
M = np.zeros(d.nP); c = np.zeros(d.nP); np.add.at(M, P, V); np.add.at(c, P, 1); M = M / np.maximum(c, 1); M -= np.average(M, weights=c); print('true team spread', V.std().round(3), 'player-average spread', np.sqrt(np.average(M ** 2, weights=c)).round(3))
y0 = d.y.copy()
for scale, rho in ((1, 0), (1, 1.5), (.5, 2.), (.33, 2.5)):
    for S, nm in ((SET, 'today'), (dict(SET, ls=2.5), 'player ridge 2.5')):
        r = []
        for s in range(3):
            g = np.random.default_rng(100 + s); skl = g.normal(0, .42, d.nP) + rho * M; d.y = (g.random(d.n) < sig(scale * (xa - xb) + skl[d.pA] - skl[d.pB])).astype(float); o = {c: sides(S)(d, *SPL[c]) for c in cuts}; q = wtest(*pool(o, cuts)); ea, eb, te, wk = pool(o, cuts); r.append([*q['b'][:2], q['sdw'], ll(sig(ea - eb), d.y[te]).mean()])
        r = np.array(r); print(f'truth: team effect x{scale}, player quality follows team score x{rho} | {nm:17s} between {r[:,0].mean():.2f} WITHIN {r[:,1].mean():.2f} (sd {r[:,1].std():.2f}) sdw {r[:,2].mean():.3f} plain ll {r[:,3].mean():.4f}', flush=True)
d.y = y0
