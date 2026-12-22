from exp import *
base = run('base', std()); e = np.concatenate([base[c] for c in CONFIRM]); t = np.concatenate([SPL[c][1] for c in CONFIRM]); print('base confirm', ll(sig(e), d.y[t]).mean())
V = {'noclamp': G(), 'player-six effect (lam 8)': G(blocks=[('ps', blk_playersix, 8)]), 'player-six effect + ls 5': G(dict(SET, ls=5), blocks=[('ps', blk_playersix, 8)]),
     'exact-six effect trained and used (lam 50)': G(blocks=[('six', blk_six, 50)], use=('six',)), 'exact-six effect trained, not used (lam 50)': G(blocks=[('six', blk_six, 50)]),
     'natures as set features': G(drop=''), 'no sets': G(F_kw=dict(useSets=False)), 'sets need 15 decks, lc 120': G(dict(SET, lc=120), F_kw=dict(sets=15)), 'no pairs': G(dict(SET, lp=1e7))}
for k, f in V.items(): report(k, base, run(k.replace(' ', '_').replace('(', '').replace(')', ''), f))
