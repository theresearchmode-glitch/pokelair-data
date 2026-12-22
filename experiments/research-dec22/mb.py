"""Fresh confirmation on Reg M-B (Aug 1 to Sep 8), a regulation no tuning here ever touched. Choices were made on Reg M-C explore weeks.
RSFILE=mb_now RSCUTS=2026-08-15,2026-08-22,2026-08-29,2026-09-05 python3 mb.py"""
from blocks import *
b = run('base', std()); y = np.concatenate([d.y[SPL[c][1]] for c in CUTS]); e = np.concatenate([b[c] for c in CUTS]); print('games', len(y), 'base ll', ll(sig(e), y).mean().round(5), 'pick', (((e > 0) == (y == 1)).mean() * 100).round(2), 'coin', round(np.log(2), 5))
for c in CUTS: t = d.y[SPL[c][1]]; print('  ', c, 'train', len(SPL[c][0]), 'test', len(t), 'll', ll(sig(b[c]), t).mean().round(5), 'best stretch', round(slope(b[c], t), 2))
def ty(floor=4., days=28):
    def mk(d, tr):
        ent = entries(d, tr, days); fc = Counter(); sc = Counter()
        for (p, q), (t, k) in ent.items():
            if k < 0: continue
            for f in d.decks[k]: fc[f] += 1
            for x in d.teams[t]: sc[x] += 1
        sp_ = [re.split('[@:#~]', f)[0] for f in d.feats]; kind = [next((i for i, z in enumerate('@#:~') if z in f), 9) for f in d.feats]; tot = np.zeros((len(d.decks), 3))
        for k, dk in enumerate(d.decks):
            for f in dk:
                if kind[f] < 3: tot[k, kind[f]] += max(-floor, np.log((fc[f] + 1) / (sc[sp_[f]] + 4)))
        b_ = tot[[k for t, k in ent.values() if k >= 0]].mean(0); return lambda i, s: np.where((side(i, s)[1] >= 0)[:, None], tot[side(i, s)[1]] - b_, 0)
    return mk
V = {'usage prior': G(blocks=[('u', monblock(v_use), 1)], use='u'), 'typical sets (floor 4)': G(blocks=[('t', ty(), 1)], use='t'), 'usage + typical': G(blocks=[('u', monblock(v_use), 1), ('t', ty(), 1)], use='ut'),
 'half-life 28': std(dict(SET, half=28)), 'half-life none': std(dict(SET, half=0)), 'skill ridge 5': std(dict(SET, ls=5)), 'skill ridge 2.5': std(dict(SET, ls=2.5)), 'half 28 + ridge 5': std(dict(SET, half=28, ls=5)), 'natures': G(drop=''), 'no sets': std(minset=10**9)}
for k, f in V.items():
    o = run(k.replace(' ', '_'), f)
    for j in (False, True): show(f"{k} | M-B {'skill-adj' if j else 'plain'}", judge(b, o, CUTS, j))
