from blocks import *
base = run('base', std()); report('stats+typing prior', base, run('attr', G(blocks=[('a', blk_attr, 20)], use='a'))); report('stats+typing prior, tight species', base, run('attr2', G(dict(SET, lb=250), blocks=[('a', blk_attr, 10)], use='a')))
report('base-form sharing', base, run('bform', G(dict(SET, lb=200), blocks=[('b', blk_base, 150)], use='b')))
f = G(blocks=[('c', blk_crowd, 1)], use='c'); report('crowd (popularity) features', base, run('crowd', f)); f(d, *SPL['2026-11-02']); print('crowd weights [log users of six, log 5-of-6 users, sum log usage, rarest log usage, never seen]', f.__closure__ and run and f.info if hasattr(f, 'info') else '')
