// The Reg M-D guide (/reg-m-d): one static public page that answers "Pokémon Champions Regulation M-D" (Sim's go, Dec 1 night; he
// reviews the pictures before it ships). Called by app/static-pages.mjs, which draws it in the built page like /pokemon, so the cards,
// item pictures and move tickets are the site's own (kit.js). Every fact comes from a data file; nothing is typed here:
//   dates           regulation.json regs[M-D] (since, end, announced.url) and shell.js V2.REG_START_MD (the start time)
//   new Pokémon     data/md-add.json (the roster add file), each one linked to its /pokemon/<slug> page with its picture
//   new items       data/regmd-items.txt minus data/regmc-items.txt, each with its picture (ITEM_IMG) and its line (INFO_TEXT.it, read from app/src/data/info-text.js)
//   new Abilities   Abilities on a new Pokémon that no Reg M-C Pokémon has (ROSTER), plus guide.alsoNewAbilities; lines from INFO_TEXT.ab
//   Dec 2 patch     app/shared/reg-md-guide.json (the official notes' list), checked here against MOVE_ACC, MOVE_META, LEARN and INFO_TEXT:
//                   the page is refused if the data and the notes disagree (so it never says what the site doesn't do)
// Checked by experiments/reg-guide-test.mjs.
import fs from 'node:fs';

/* node side: read the files and pass plain data into the page */
export function regGuideInput(root, pages, lastmod, now = Date.now()) {
  const rd = f => fs.readFileSync(root + f, 'utf8'), guide = JSON.parse(rd('app/shared/reg-md-guide.json')), regs = JSON.parse(rd('regulation.json')).regs;
  const reg = regs[guide.reg], prev = regs[guide.prev]; if (!reg || !prev || !reg.announced || !reg.since || !reg.end) throw new Error(`reg guide: regulation.json has no full ${guide.reg} entry`);
  const list = f => rd(f).split('\n').map(s => s.trim()).filter(Boolean), was = new Set(list(prev.items));
  const items = list(reg.items).filter(n => !was.has(n)), adds = JSON.parse(rd('data/md-add.json'));
  const src = guide.sources.map(([label, u]) => [label, u === 'announced.url' ? reg.announced.url : u === 'patch.url' ? guide.patch.url : u]);
  /* INFO_TEXT is a route chunk of its own in a --split-routes build (build.mjs ROUTE_CHUNKS 'info-text'), so it isn't in the page here: read it from its file */
  const itLine = rd('app/src/data/info-text.js').split('\n').find(l => l.startsWith('const INFO_TEXT=')); if (!itLine) throw new Error('reg guide: no INFO_TEXT line in app/src/data/info-text.js');
  const info = JSON.parse(itLine.slice('const INFO_TEXT='.length).replace(/;\s*$/, ''));
  return {info, guide, reg: {id: guide.reg, prev: guide.prev, long: reg.long, since: reg.since, end: reg.end, announced: reg.announced.url}, adds: adds.map(a => a.n), items, src,
    pages: Object.fromEntries(pages.map(p => [p.n, p.s])), lastmod, now};
}

/* page side (runs in the built page, through Playwright): returns {html, facts} or throws with the first disagreement */
export function drawRegGuide(I) {
  const E = V2.esc, G = I.guide, P = G.patch, fail = m => { throw new Error('reg guide: ' + m); };
  const link = n => { const s = I.pages[n]; if (!s) fail(`no page for ${n}`); return '/pokemon/' + s; };
  const nb = x => String(x).replace('-', '‑'), R = nb(I.reg.id);
  const day = t => new Date(t).toLocaleDateString('en-US', {timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'});
  const hm = t => new Date(t).toLocaleTimeString('en-GB', {timeZone: 'UTC', hour: '2-digit', minute: '2-digit'}) + ' UTC';
  const start = Date.parse(V2.REG_START_MD), end = Date.parse(I.reg.end);
  if (!(start > 0) || new Date(start).toISOString().slice(0, 10) !== I.reg.since) fail(`V2.REG_START_MD (${V2.REG_START_MD}) is not on regulation.json's since (${I.reg.since})`);
  const days = Math.ceil((end - start) / 864e5), dayN = Math.max(1, Math.min(days, Math.floor((I.now - start) / 864e5) + 1)), started = I.now >= start;
  const evs = (typeof META === 'object' && META.events && Array.isArray(META.events.events)) ? META.events.events.filter(e => String((e && e.date) || '') >= I.reg.since).length : 0;

  /* 1. the new Pokémon: dex order, each base before its forms */
  const by = n => V2.byName.get(n) || fail(`${n} (data/md-add.json) is not in the roster`);
  const order = n => { const p = by(n); return [p.n === p.b ? 0 : 1, p.m ? 1 : 0]; };
  const base = n => by(n).b || n, firstAt = {}; I.adds.forEach((n, i) => { const b = base(n); if (!(b in firstAt)) firstAt[b] = i; });
  const adds = [...I.adds].sort((a, c) => firstAt[base(a)] - firstAt[base(c)] || order(a)[0] - order(c)[0] || order(a)[1] - order(c)[1] || a.localeCompare(c));
  const megas = adds.filter(n => by(n).m);
  const card = n => V2.kCard(n, {size: 'small', alt: ''}).replace(/^<div class="k-card/, `<a href="${link(n)}" class="k-card`).replace(/<\/div>$/, '</a>');
  const monHtml = `<ul class="rg-mons k-roster" data-n="4" role="list">${adds.map(n => `<li>${card(n)}</li>`).join('')}</ul>`;

  /* 2. the new items: held items, then Mega Stones (each stone says whose it is) */
  const txt = (k, n) => (I.info[k] && I.info[k][n]) || fail(`INFO_TEXT.${k} has no line for ${n}`);
  const pic = n => V2.itemImg(n) || fail(`no item picture for ${n} (art/items.json)`);
  const stone = n => /ite$/.test(n) && /Mega Evolve/.test(txt('it', n));
  const held = I.items.filter(n => !stone(n)), stones = I.items.filter(stone);
  const stoneFor = n => { const t = txt('it', n), m = t.match(/held by an? (.+?),/); const who = m && m[1]; const ms = megas.filter(x => by(x).b === who); return {who, ms}; };
  const itemCard = n => { const st = stone(n) ? stoneFor(n) : null;
    return `<li class="rg-it"><img class="rg-itp" src="${E(pic(n))}" alt="" width="64" height="64" loading="lazy" decoding="async"><div class="rg-itw"><h4 class="rg-itn u">${E(n)}</h4>${st ? '' : `<p class="rg-itt">${E(txt('it', n))}</p>`}${st && st.ms.length ? `<p class="rg-itm">${st.ms.map(x => `<a class="pd-form" href="${link(x)}"><span>${E(V2.disp(x))}</span></a>`).join('')}</p>` : ''}</div></li>`; };
  if (stones.some(n => !stoneFor(n).ms.length)) fail('a new Mega Stone has no new Mega: ' + stones.filter(n => !stoneFor(n).ms.length).join(', '));
  const itemHtml = `<div class="rg-items"><h3 class="rg-h3">Held items <small>${held.length}</small></h3><ul class="rg-its" data-n="${held.length}" role="list">${held.map(itemCard).join('')}</ul>${stones.length ? `<h3 class="rg-h3">Mega Stones <small>${stones.length}</small></h3><ul class="rg-its" data-n="${stones.length}" role="list">${stones.map(itemCard).join('')}</ul>` : ''}</div>`;

  /* 3. the new Abilities: on a new Pokémon and on no Reg M-C Pokémon (plus the listed exceptions, each with its reason in the JSON) */
  const addSet = new Set(I.adds), oldAb = new Set(ROSTER.filter(p => !addSet.has(p.n)).flatMap(p => p.a || []));
  const abs = [...new Set(adds.flatMap(n => by(n).a || []))].filter(a => !oldAb.has(a) || (G.alsoNewAbilities || {})[a]);
  /* who has it, short: forms of one Pokémon share its name ("Mega Tatsugiri: Curly · Droopy · Stretchy"); every word is a link to that page, its full name for screen readers */
  const whoHtml = who => { const groups = new Map(); for (const n of who) { const k = (by(n).b || n) + (by(n).m ? ' mega' : ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(n); }
    return [...groups.values()].map(g => { if (g.length === 1) return `<a href="${link(g[0])}">${E(V2.disp(g[0]))}</a>`;
      const form = n => { const f = V2.kName(n).form.replace(/^Mega( · )?/, ''); return f || V2.kName(n).name; }, mega = by(g[0]).m;
      return `${mega ? `<span>Mega ${E(V2.kName(g[0]).name)}:</span> ` : ''}${g.map(n => `<a href="${link(n)}" aria-label="${E(V2.disp(n))}">${E(mega ? form(n) : V2.kName(n).form ? form(n) : V2.kName(n).name)}</a>`).join('<span aria-hidden="true"> · </span>')}`; }).join('<span aria-hidden="true"> · </span>'); };
  const abRow = a => { const who = adds.filter(n => (by(n).a || []).includes(a));
    return `<li><p class="rg-abl"><b class="rg-abn">${E(a)}</b><i aria-hidden="true"></i><span class="rg-abw">${whoHtml(who)}</span></p><p class="rg-abt">${E(txt('ab', a))}</p></li>`; };
  const abHtml = `<div class="rg-rc"><p class="rg-rn u">NastyPlot</p><p class="rg-rk">* * * New Abilities · Reg ${R} * * *</p><ul class="rg-abs" role="list">${abs.map(abRow).join('')}</ul><p class="rg-rtot"><span>Abilities new to Champions</span><b class="u">${abs.length}</b></p></div>`;

  /* 4. the Dec 2 balance patch, checked against what the site now does */
  const acc = n => (typeof MOVE_ACC === 'object' && n in MOVE_ACC) ? MOVE_ACC[n] : 100;
  for (const [n, , to] of P.accuracy) if (acc(n) !== to) fail(`${n}: the notes say ${to}% accuracy, MOVE_ACC says ${acc(n)}%`);
  for (const [n, , to] of P.flinch) { const s = ((MOVE_META[n] || {}).s || [])[0]; if (!s || s[0] !== to) fail(`${n}: the notes say ${to}% flinch, MOVE_META says ${s ? s[0] : 'none'}`); }
  const mvIx = n => { const i = MOVES.findIndex(m => m[0] === n); if (i < 0) fail(`${n} is not in MOVES`); return i; };
  for (const [mv, who] of Object.entries(P.learn)) for (const n of who) if (!(LEARN[n] || []).includes(mvIx(mv))) fail(`${n} does not learn ${mv} in LEARN (the patch adds it)`);
  const flinch = Object.fromEntries(P.flinch.map(([n, a, b]) => [n, [a, b]]));
  const bar = (a, b, kind) => `<span class="rg-bar rg-${kind}" style="--a:${+a};--b:${+b}" aria-hidden="true"><i></i><b></b></span>`;
  const accRow = ([n, a, b]) => `<li class="rg-pr">${V2.kMove(n, {plain: true})}<div class="rg-prs"><p class="rg-prl"><span>Accuracy</span><b class="u">${a}%<i aria-hidden="true"> → </i><span class="vh"> to </span>${b}%</b></p>${bar(a, b, 'up')}${flinch[n] ? `<p class="rg-prl"><span>Flinch chance</span><b class="u rg-down">${flinch[n][0]}%<i aria-hidden="true"> → </i><span class="vh"> to </span>${flinch[n][1]}%</b></p>${bar(flinch[n][0], flinch[n][1], 'down')}` : ''}</div></li>`;
  const learnRow = ([mv, who]) => `<li class="rg-lr">${V2.kMove(mv, {plain: true})}<p class="rg-lw">${who.map(n => `<a class="pd-form" href="${link(n)}"><span>${E(V2.disp(n))}</span></a>`).join('')}</p></li>`;
  const patchHtml = `<div class="rg-patch"><h3 class="rg-h3">Moves <small>${P.accuracy.length}</small></h3><ul class="rg-prsl" role="list">${P.accuracy.map(accRow).join('')}</ul>
    <h3 class="rg-h3">Abilities <small>${P.abilities.length}</small></h3><ul class="rg-pab" role="list">${P.abilities.map(a => `<li><b class="rg-abn">${E(a)}</b><p class="rg-abt">${E(txt('ab', a))}</p></li>`).join('')}</ul>
    <h3 class="rg-h3">Newly learned <small>${Object.keys(P.learn).length} moves</small></h3><ul class="rg-learn" role="list">${Object.entries(P.learn).map(learnRow).join('')}</ul></div>`;

  /* the header: the page's one idea is the regulation ticket, a receipt with the dates and a plot bar of how far into M-D we are */
  const counts = [['New Pokémon', adds.length], [`Megas among them`, megas.length], ['New items', I.items.length], ['New Abilities', abs.length]];
  const ticket = `<aside class="rg-tix" aria-label="Reg ${R} at a glance"><p class="rg-rn u">Reg ${R}</p><p class="rg-rk">* * * Pokémon Champions · VGC doubles * * *</p>
    <p class="rg-dates u"><span>${E(new Date(start).toLocaleDateString('en-US', {timeZone: 'UTC', month: 'short', day: 'numeric'}))}</span><i aria-hidden="true">→</i><span class="vh"> to </span><span>${E(new Date(end).toLocaleDateString('en-US', {timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric'}))}</span></p>
    <ul class="rg-tl" role="list"><li><span>Starts</span><i aria-hidden="true"></i><b>${E(day(start))}, ${E(hm(start))}</b></li><li><span>Ends</span><i aria-hidden="true"></i><b>${E(day(end))}, ${E(hm(end))}</b></li>${counts.map(([l, v]) => `<li><span>${E(l)}</span><i aria-hidden="true"></i><b>${E(v)}</b></li>`).join('')}</ul>
    <div class="rg-day"><p class="rg-dayl"><b class="u">${started ? `Day ${dayN}` : 'Starts soon'}</b><span>of ${days}</span></p><span class="rg-bar rg-run" style="--b:${Math.round(100 * (started ? dayN : 0) / days)}" role="img" aria-label="${started ? `Day ${dayN} of ${days}` : `0 of ${days} days`}"><b></b></span></div>
    <p class="rg-note">${started ? `Reg ${R} tournament data is just starting: ${evs} event${evs === 1 ? '' : 's'} in our data so far. Ratings and sets stay on Reg ${nb(I.reg.prev)} games until there are enough Reg ${R} ones; the two are never mixed.` : `Ratings and sets are from Reg ${nb(I.reg.prev)} games.`}</p></aside>`;
  const head = `<div class="rg-top"><div class="rg-lead">${V2.kHead({kicker: `POKÉMON CHAMPIONS · ${nb(I.reg.long).toUpperCase()}`, h1Html: `${E(nb(I.reg.long))}. <em>What's new.</em>`,
    lead: `${nb(I.reg.long)} runs from ${day(start).replace(/^\w+, /, '')} to ${day(end).replace(/^\w+, /, '')}: ${adds.length} newly usable Pokémon (${megas.length} of them Megas), ${I.items.length} newly allowed items, ${abs.length} new Abilities, and the ${new Date(P.date + 'T12:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric'})} balance patch.`})}
    ${V2.kGo(`Build for Reg ${R}.`, {href: '/build'})}<p class="st-ways">${V2.kLink('Damage calc', {href: '/calc'})}${V2.kLink('The meta', {href: '/meta'})}${V2.kLink('Every Pokémon, A to Z', {href: '/pokemon'})}</p></div>${ticket}</div>`;

  const sec = (id, h, note, body) => `<section class="rg-sec" aria-labelledby="rg-${id}"><div class="k-sec"><h2 class="k-h2 u" id="rg-${id}">${h}</h2>${note ? `<span class="k-note">${E(note)}</span>` : ''}</div>${body}</section>`;
  const srcs = `<p class="rg-src"><b>Sources</b> ${I.src.map(([l, u]) => `<a href="${E(u)}" rel="noopener">${E(l)}</a>`).join('<span aria-hidden="true"> · </span>')}<span aria-hidden="true"> · </span>Move, item and Ability lines: Pokémon Showdown's data (MIT), with the patch on top. Built ${E(new Date(I.now).toISOString().slice(0, 10))}.</p>`;
  const html = `<div class="ra gsp rg">${head}
    ${sec('mons', `${adds.length} new Pokémon.`, 'each one opens its page', monHtml)}
    ${sec('items', `${I.items.length} new items.`, `allowed from Reg ${R}`, itemHtml)}
    <div class="rg-two">${sec('abs', `${abs.length} new Abilities.`, 'only the new Pokémon have them', abHtml)}${sec('patch', `The ${new Date(P.date + 'T12:00:00Z').toLocaleDateString('en-US', {month: 'short', day: 'numeric'})} patch.`, 'in every regulation', patchHtml)}</div>
    ${srcs}</div>${/kty-/.test(patchHtml) ? (() => { const sp = document.getElementById('k-tysprite'); if (!sp) fail('the move tickets use type symbols but the page has no symbol sprite'); return sp.outerHTML; })() : ''}`;
  return {html, facts: {mons: adds.map(n => [V2.disp(n), link(n)]), megas, items: I.items, held, stones, abilities: abs, days, dayN, started, events: evs, start: new Date(start).toISOString(), end: I.reg.end}};
}
