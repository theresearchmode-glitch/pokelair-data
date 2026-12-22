# same games, but every item / Ability / move in its list spelling (RSFILE=fold)
from blocks import *
import exp, lab, blocks
base = run('base', std()); df = load(D + '/mc_fold.json'); assert (df.y == d.y).all() and (df.pA == d.pA).all()
def onfold(fn):  # run a variant on the folded sheets
    def r(_d, tr, te):
        keep = exp.d; exp.d = df
        try: return fn(df, tr, te)
        finally: exp.d = keep
    return r
def ty(floor=4., eps=1, days=28, kinds=(0, 1, 2)):
    def mk(d, tr):
        ent = entries(d, tr, days); fc = Counter(); sc = Counter()
        for (p, e), (t, k) in ent.items():
            if k < 0: continue
            for f in d.decks[k]: fc[f] += 1
            for x in d.teams[t]: sc[x] += 1
        sp_ = [re.split('[@:#~]', f)[0] for f in d.feats]; kind = [next((i for i, z in enumerate('@#:~') if z in f), 9) for f in d.feats]; tot = np.zeros((len(d.decks), 3))
        for k, dk in enumerate(d.decks):
            for f in dk:
                if kind[f] in kinds: tot[k, kind[f]] += max(-floor, np.log((fc[f] + eps) / (sc[sp_[f]] + 4 * eps)))
        base_ = tot[[k for t, k in ent.values() if k >= 0]].mean(0); return lambda i, s: np.where((side(i, s)[1] >= 0)[:, None], tot[side(i, s)[1]] - base_, 0)
    return mk
if __name__ == '__main__':
    fb = run('fold_base', onfold(std())); report('list spelling only', base, fb)
    for k, a in {'typical fold floor4': dict(), 'typical fold floor3': dict(floor=3), 'typical fold floor4 eps4 ': dict(eps=4), 'typical item only': dict(kinds=(0,)), 'typical moves only': dict(kinds=(2,))}.items():
        o = run(k.replace(' ', '_'), onfold(G(blocks=[('t', ty(**a), 1)], use='t'))); report(k + ' vs today', base, o); report(k + ' vs list spelling', fb, o)
