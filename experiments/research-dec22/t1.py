from blocks import *
base = run('base', std()); o = run('typical_sets', None)
c = '2026-10-26'; tr, te = SPL[c]; y = d.y[te]; dl = ll(sig(o[c]), y) - ll(sig(base[c]), y); tot = Counter(); n = Counter()
for v, e in zip(dl, d.ev[te]): tot[e] += v; n[e] += 1
for e, v in sorted(tot.items(), key=lambda x: -x[1])[:5]: print(d.events[e][1:], n[e], round(v, 2))
f = blk_typical(d, tr); a, b = f(te, 'A'), f(te, 'B'); print('spread', np.r_[a, b].std(0), 'min', np.r_[a, b].min(0), np.quantile(np.r_[a, b], [.01, .05, .25, .5, .75], axis=0).round(2).tolist())
i = np.argsort(-dl)[:6]
for j in i: print(round(dl[j], 2), a[j].round(1), b[j].round(1), y[j], [d.feats[f] for f in d.decks[(d.dA if a[j].sum() < b[j].sum() else d.dB)[te[j]]]][:12])
