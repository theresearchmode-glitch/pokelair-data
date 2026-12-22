from blocks import *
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
