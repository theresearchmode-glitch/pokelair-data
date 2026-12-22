from exp import *
base = run('base', std())
for ls in (1, 2.5, 5, 40, 1e6): report(f'skill ridge {ls:g} (today 15)', base, run(f'ls{ls:g}', std(dict(SET, ls=ls))))
for h in (7, 28, 0): report(f'half-life {h} (today 14)', base, run(f'half{h}', std(dict(SET, half=h))))
