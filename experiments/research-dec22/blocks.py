from exp import *
import re
_js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../app/src/data/data.js')).read()
ROS = {r['n']: r for r in json.loads(re.search(r'const ROSTER=(\[.*?\]);\n', _js, re.S).group(1))}; MV = {m[0]: m for m in json.loads(re.search(r'const MOVES=(\[[\s\S]*?\]);\n', _js).group(1))}
TYPES = sorted({t for r in ROS.values() for t in r['t']})
def mon_attr(d):
    """species -> stats, typing, Mega, key Abilities (things known the day a Pokemon is announced)"""
    KA = ['Intimidate', 'Drought', 'Drizzle', 'Sand Stream', 'Snow Warning', 'Grassy Surge', 'Psychic Surge', 'Electric Surge', 'Misty Surge', 'Chlorophyll', 'Swift Swim', 'Sand Rush', 'Prankster', 'Defiant', 'Competitive', 'Armor Tail', 'Regenerator', 'Unburden']
    A = np.zeros((len(d.mons), 8 + len(TYPES) + len(KA)))
    for i, n in enumerate(d.mons):
        r = ROS.get(n) or ROS.get(n.split('-')[0]);
        if not r: continue
        st = np.array(r['st'], float); A[i, :6] = (st - 85) / 30; A[i, 6] = (r['s'] - 540) / 80; A[i, 7] = r['m']
        for t in r['t']: A[i, 8 + TYPES.index(t)] = 1
        for a in r['a']:
            if a in KA: A[i, 8 + len(TYPES) + KA.index(a)] = 1
    return A
_c = {}
def team_mon(d):
    if 'tm' not in _c: _c['tm'] = np.array([[d.mi[x] for x in t] for t in d.teams])
    return _c['tm']
def blk_attr(d, tr):
    A = mon_attr(d); TA = A[team_mon(d)].sum(1); return lambda i, s: TA[side(i, s)[0]]
def blk_base(d, tr):
    ids = {}; b = np.array([ids.setdefault((ROS.get(n) or {'b': n})['b'], len(ids)) for n in d.mons]); M = np.zeros((len(d.teams), len(ids)))
    for j in range(6): M[np.arange(len(d.teams)), b[team_mon(d)[:, j]]] += 1
    M = sp.csr_matrix(M); return lambda i, s: M[side(i, s)[0]]
def crowd(d, tr, days=28):
    """how the field votes: learned from training sheets only"""
    r = tr[d.day[tr] >= d.day[tr].max() - days]; T = np.r_[d.A[r], d.B[r]]; P = np.r_[d.pA[r], d.pB[r]]; K = np.r_[d.dA[r], d.dB[r]]; E_ = np.r_[d.ev[r], d.ev[r]]
    ent = {(int(p), int(e)): (int(t), int(k)) for p, e, t, k in zip(P, E_, T, K)}; pl = {}
    for (p, e), (t, k) in ent.items(): pl.setdefault(p, []).append((t, k))
    six = defaultdict(set); mon = Counter(); n = 0; five = defaultdict(set); tm = team_mon(d)
    for p, L in pl.items():
        for t in {t for t, _ in L}:
            six[SIX[t]].add(p); n += 1; m = sorted(tm[t])
            for x in m: mon[x] += 1
            for i in range(6): five[tuple(m[:i] + m[i + 1:])].add(p)
    U = np.array([mon[i] / max(n, 1) for i in range(len(d.mons))]); lu = np.log(U + 1e-3)
    out = np.zeros((len(d.teams), 5))
    for t in range(len(d.teams)):
        m = sorted(tm[t]); q = len(six.get(SIX[t], ())); f = len(set().union(*[five.get(tuple(m[:i] + m[i + 1:]), set()) for i in range(6)])); l = np.sort(lu[m])
        out[t] = [np.log1p(q), np.log1p(f), l.sum() / 5, l[0], q == 0]
    return out
def blk_crowd(d, tr): C = crowd(d, tr); return lambda i, s: C[side(i, s)[0]]
def entries(d, tr, days=None):
    r = tr if days is None else tr[d.day[tr] >= d.day[tr].max() + 1 - days]; o = {}
    for s in 'AB':
        t, k, p = side(r, s)
        for a, b, c, e in zip(t, k, p, d.ev[r]): o[(int(c), int(e))] = (int(a), int(b))
    return o
def monuse(d, ent, eps=5, w=None):
    """log share of players using each species (each player's team counts once per six); eps = a few phantom players"""
    c = np.zeros(len(d.mons)); tm = team_mon(d); seen = {(p, t) for (p, e), (t, k) in ent.items()}; n = 0.
    for p, t in seen: v = 1. if w is None else w[p]; c[tm[t]] += v; n += v
    return np.log((c + eps * 6 / len(d.mons)) / (n + eps))
def monblock(vals):  # species-level numbers (k columns) -> team sums
    def mk(d, tr): V = vals(d, tr); V = V.reshape(len(d.mons), -1); T = V[team_mon(d)].sum(1); return lambda i, s: T[side(i, s)[0]]
    return mk
def v_use(d, tr): u = monuse(d, entries(d, tr, 28)); return u - u.mean()
def v_trend(d, tr): a, b = monuse(d, entries(d, tr, 28), 20), monuse(d, entries(d, tr, 7), 20); return np.c_[a - a.mean(), b - a]
def v_topuse(d, tr):
    F, th, sk = fit_site(d, tr, dict(SET, ls=2.5, half=45)); w = np.exp(np.clip(1.5 * sk / max(sk.std(), 1e-6), -3, 3)); a, b = monuse(d, entries(d, tr, 28), 20), monuse(d, entries(d, tr, 28), 20, w); return np.c_[a - a.mean(), b - a]
def blk_typical(d, tr):
    """how usual each member's item / Ability / moves are for that species (sum of log share), learned on training sheets"""
    ent = entries(d, tr, 28); fc = Counter(); sc = Counter()
    for (p, e), (t, k) in ent.items():
        if k < 0: continue
        for f in d.decks[k]: fc[f] += 1
        for x in d.teams[t]: sc[x] += 1
    sp = [re.split('[@:#~]', f)[0] for f in d.feats]; kind = [next((i for i, z in enumerate('@#:~') if z in f), 9) for f in d.feats]; memo = {}
    tot = np.zeros((len(d.decks), 3)); 
    for k, dk in enumerate(d.decks):
        for f in dk:
            if kind[f] < 3: tot[k, kind[f]] += np.log((fc[f] + 1) / (sc[sp[f]] + 4))
    tot /= np.array([3, 1, 10.]); base_ = tot[[k for t, k in ent.values() if k >= 0]].mean(0)
    return lambda i, s: np.where((side(i, s)[1] >= 0)[:, None], tot[side(i, s)[1]], base_)
