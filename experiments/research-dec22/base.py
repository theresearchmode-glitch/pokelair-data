from lab import *; import time, pickle
d = load(); print(d.n, 'games', len(d.events), 'events'); out = {}
for c, tr, te in cutweeks(d, EXPLORE + CONFIRM):
    t0 = time.time(); a, b = inner(d, tr); Fi, thi, _ = fit_site(d, a); e = Fi.mat(d.A[b], d.dA[b]) @ thi - Fi.mat(d.B[b], d.dB[b]) @ thi; cal = slope(e, d.y[b])
    F, th, sk = fit_site(d, tr); R = setrange(d, F, th, tr); xa, xb = xclamp(d, F, th, R, d.A[te], d.dA[te]), xclamp(d, F, th, R, d.B[te], d.dB[te])
    p = sig(cal * (xa - xb)); y = d.y[te]; known = np.isin(d.pA[te], np.r_[d.pA[tr], d.pB[tr]]) & np.isin(d.pB[te], np.r_[d.pA[tr], d.pB[tr]])
    es = xa - xb + sk[d.pA[te]] - sk[d.pB[te]]
    out[c] = dict(te=te, p=p, eta=xa - xb, cal=cal, sk=sk[d.pA[te]] - sk[d.pB[te]], known=known)
    print(c, len(tr), len(te), f'cal {cal:.3f} ll {ll(p, y).mean():.5f} pick {100*np.mean((p>.5)==(y==1)):.2f} | +skill pick {100*np.mean((es>0)==(y==1)):.2f} | noMega {th[F.off[3]]:.3f} protLow {th[F.off[3]+1]:.3f} {time.time()-t0:.0f}s', flush=True)
pickle.dump(out, open(D + '/base.pkl', 'wb'))
for nm, cs in (('explore', EXPLORE), ('confirm', CONFIRM), ('4wk baseline weeks', EXPLORE[2:] + CONFIRM)):
    te = np.concatenate([out[c]['te'] for c in cs]); p = np.concatenate([out[c]['p'] for c in cs]); print(nm, len(te), f'll {ll(p, d.y[te]).mean():.5f} pick {100*np.mean((p>.5)==(d.y[te]==1)):.2f}')
