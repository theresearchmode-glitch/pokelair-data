"""Correlated player effects: every training row also carries each player's AVERAGE sheet (over that player's training events). Its
coefficients soak up 'which players bring this' and are dropped from the team number. Ridge ld -> infinity = today's model."""
from wlib import *
def blk_mean(F_kw={}, drop='~', cols=None):
    def mk(d, tr):
        F = Feat(d, tr, drop=drop, **F_kw); ent = {}
        for s in 'AB':
            t, k, p = side(tr, s)
            for a, b, c, e in zip(t.tolist(), k.tolist(), p.tolist(), d.ev[tr].tolist()): ent.setdefault((c, e), (a, b))
        ks = list(ent); X = F.mat(np.array([ent[k][0] for k in ks]), np.array([ent[k][1] for k in ks])); R = sp.csr_matrix((np.ones(len(ks)), ([k[0] for k in ks], np.arange(len(ks)))), shape=(d.nP, len(ks))); n = np.asarray(R.sum(1)).ravel(); M = sp.diags(1 / np.maximum(n, 1)) @ R @ X
        if cols: M = M[:, cols(F)]
        M = M.tocsr(); return lambda i, s: M[side(i, s)[2]]
    return mk
if __name__ == '__main__':
    cuts = CUTS[1:]
    for ls in (15, 2.5):
        for ld in (300, 100, 30, 10): pr(f'player-average block ridge {ld}, player ridge {ls}', wtest(*pool(run(f'S_cre{ld}_ls{ls}', sides(dict(SET, ls=ls), blocks=[('m', blk_mean(), ld)])), cuts)))
