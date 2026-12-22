from exp import *
base = run('base', std())
for k in sys.argv[1:]:
    o = run(k, None)
    for c in CUTS: show(f'{k} {c} skill-adj', judge(base, o, [c], True))
