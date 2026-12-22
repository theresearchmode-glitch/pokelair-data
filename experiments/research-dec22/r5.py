from blocks import *
base = run('base', std()); U = ('u', monblock(v_use), 1); V = {'usage prior': [U], 'usage prior + trend': [('u', monblock(v_trend), 1)], 'usage prior + strong players usage': [('u', monblock(v_topuse), 1)], 'typical sets': [('t', blk_typical, 1)], 'usage prior + typical sets': [U, ('t', blk_typical, 1)]}
for k, b in V.items(): report(k, base, run(k.replace(' ', '_'), G(blocks=b, use=[x[0] for x in b])))
for k, S in {'usage prior, species ridge 250': dict(SET, lb=250), 'usage prior, species ridge 50': dict(SET, lb=50), 'usage prior, half-life 28': dict(SET, half=28)}.items(): report(k, base, run(k.replace(' ', '_'), G(S, blocks=[U], use='u')))
