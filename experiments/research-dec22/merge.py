"""python3 merge.py old.json new.json out.json : one file, players kept apart (ids can't be matched across the two sources)"""
import json, sys
a, b = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])); ti = {t: i for i, t in enumerate(a['teams'])}; T = a['teams'][:]
tm = [ti.setdefault(t, len(ti)) for t in b['teams']]; T += [t for t, i in zip(b['teams'], tm) if i >= len(a['teams'])]; T = T[:len(ti)]
fi = {t: i for i, t in enumerate(a['feats'])}; F = a['feats'][:]
for f in b['feats']:
    if f not in fi: fi[f] = len(F); F.append(f)
dk = a['decks'] + [[fi[b['feats'][x]] for x in k] for k in b['decks']]; nd, ne, np_ = len(a['decks']), len(a['events']), a['players']
m = a['m'] + [[tm[g[0]], tm[g[1]], g[2], g[3] + ne, g[4] + np_, g[5] + np_, g[6], g[7] + nd, g[8] + nd, *g[9:]] for g in b['m']]
json.dump(dict(events=a['events'] + b['events'], teams=T, players=np_ + b['players'], feats=F, decks=dk, m=m, nOldEvents=ne), open(sys.argv[3], 'w')); print(len(m), 'games', ne, 'old events')
