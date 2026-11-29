V2.kFit = root => { const r = root || document;
  const els = r.querySelectorAll ? [...r.querySelectorAll('[data-kmax]')] : []; if (r.matches && r.matches('[data-kmax]')) els.push(r);
  if (!els.length) return;
  const lv = new Map(); let todo = [], maxAll = 0;
  for (const e of els) { e.dataset.kf = '0'; lv.set(e, 0); const mx = +e.dataset.kmax || 0; if (mx > maxAll) maxAll = mx; }
  for (const e of els) { if (e.clientWidth >= 2 && e.scrollWidth > e.clientWidth + 1 && (+e.dataset.kmax || 0) > 0) todo.push(e); }
  for (let f = 1; f <= maxAll && todo.length; f++) {
    for (const e of todo) { e.dataset.kf = String(f); lv.set(e, f); }
    const next = [];
    for (const e of todo) { if (f < (+e.dataset.kmax || 0) && e.scrollWidth > e.clientWidth + 1) next.push(e); }
    todo = next;
  }
  const rows = new Set(els.map(e => e.closest('.k-roster')).filter(Boolean));
  const writes = [];
  for (const row of rows) for (const sel of ['.k-name', '.k-form']) { const g = [...row.querySelectorAll(sel)], m = Math.max(0, ...g.map(e => lv.has(e) ? lv.get(e) : +e.dataset.kf || 0)); for (const e of g) if ((+e.dataset.kf || 0) < m && e.clientWidth > 1) writes.push([e, String(m)]); }
  for (const [e, m] of writes) e.dataset.kf = m; };
