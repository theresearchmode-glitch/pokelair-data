from wlib import *
base = run('S_base', sides()); cuts = CUTS[1:]; ea, eb, te, wk = pool(base, cuts); pr('today', wtest(ea, eb, te, wk)); 
for pl in (.5, 1, 5): pr(f'today, player ridge {pl}', wtest(ea, eb, te, wk, pl=pl))
pr('explore weeks', wtest(*pool(base, EXPLORE[1:]))); pr('confirm weeks', wtest(*pool(base, CONFIRM)))
# (1) players whose own earlier results can't have fed the score
nt = np.concatenate([np.minimum(*(lambda n: (n[d.pA[SPL[c][1]]], n[d.pB[SPL[c][1]]]))(np.bincount(np.r_[d.pA[SPL[c][0]], d.pB[SPL[c][0]]], minlength=d.nP))) * 0 + np.maximum(*(lambda n: (n[d.pA[SPL[c][1]]], n[d.pB[SPL[c][1]]]))(np.bincount(np.r_[d.pA[SPL[c][0]], d.pB[SPL[c][0]]], minlength=d.nP))) for c in cuts])
pr('only players with <=10 earlier games', wtest(ea, eb, te, wk, mask=nt <= 10))
# (2) practice: how often the player ran this exact six before this event
hist = defaultdict(list)
for s in 'AB':
    t, _, p = side(np.arange(d.n), s); [hist[(int(a), int(b))].append(int(dy)) for a, b, dy in zip(p, SIX[t], d.day)]
import bisect; [v.sort() for v in hist.values()]
prac = lambda s: np.array([np.log1p(bisect.bisect_left(hist[(int(p), int(x))], int(dy))) for p, x, dy in zip(side(te, s)[2], SIX[side(te, s)[0]], d.day[te])]); pa, pb = prac('A'), prac('B')
pr('+ practice with this six (log earlier games)', wtest(ea, eb, te, wk, covs=[pa - pb]))
# (3) control: shuffle each player's entries' scores among that player's own events -> within must be 0
rng = np.random.default_rng(0); P = np.r_[d.pA[te], d.pB[te]]; E2 = np.r_[d.ev[te], d.ev[te]]; V = np.r_[ea, eb]; ent = {}; [ent.setdefault((p, e), v) for p, e, v in zip(P, E2, V)]; by = defaultdict(list); [by[p].append((p, e)) for (p, e) in ent]; sh = {}
for p, ks in by.items(): v = [ent[k] for k in ks]; rng.shuffle(v); sh.update(dict(zip(ks, v)))
pr('control: scores shuffled inside each player', wtest(np.array([sh[k] for k in zip(d.pA[te], d.ev[te])]), np.array([sh[k] for k in zip(d.pB[te], d.ev[te])]), te, wk))
# (4) simulation: same schedule, same players and teams, known truth. truth team effect = today's score x 1; skill ~ N(0,.45) and correlated with the player's average score
for rho in (0, 1.):
    r = []
    for s in range(6):
        g = np.random.default_rng(s); M = np.zeros(d.nP); c = np.zeros(d.nP); np.add.at(M, P, V); np.add.at(c, P, 1); M = M / np.maximum(c, 1); sk = g.normal(0, .45, d.nP) + rho * (M - V.mean()); ys = (g.random(len(te)) < sig(ea - eb + sk[d.pA[te]] - sk[d.pB[te]])).astype(float); q = wtest(ea, eb, te, wk, y=ys); r.append(q['b'][:2])
    print(f'simulation, truth = 1.00 within, skill tied to score {rho}: between, within =', np.mean(r, 0).round(2), 'sd', np.std(r, 0).round(2))
for ls in (1, 2.5, 5, 1e6): pr(f'trained with player ridge {ls:g} (today 15)', wtest(*pool(run(f'S_ls{ls:g}', sides(dict(SET, ls=ls))), cuts)))
