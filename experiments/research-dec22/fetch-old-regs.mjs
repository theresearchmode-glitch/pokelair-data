// Research only (Dec 22): older regulations' Limitless events (public API, 6.5 s between calls, as docs/legal-sources.md),
// so "carry strength from the last regulation into a young one" can be tested on real regulation changes.
// Player accounts are replaced by a keyed hash with a throwaway key before anything is saved. Output goes OUTSIDE the repo.
// Usage: node experiments/research-dec22/fetch-old-regs.mjs <outDir>
import fs from 'node:fs'; import crypto from 'node:crypto';
import {offFormat} from '../../formats.mjs';
const OUT = process.argv[2]; if (!OUT) throw new Error('outDir needed'); fs.mkdirSync(OUT + '/ev', {recursive: true});
const KF = OUT + '/salt'; if (!fs.existsSync(KF)) fs.writeFileSync(KF, crypto.randomBytes(32).toString('hex')); const KEY = fs.readFileSync(KF, 'utf8');
const pid = s => 'Q' + crypto.createHmac('sha256', KEY).update(String(s ?? '').trim().toLowerCase()).digest('hex').slice(0, 10);
const API = 'https://play.limitlesstcg.com/api', sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(p) { for (let k = 0; k < 5; k++) { await sleep(6500); let r; try { r = await fetch(API + p, {headers: {'User-Agent': 'vgc-research/1.0'}, signal: AbortSignal.timeout(60000)}); } catch (e) { continue; }
  if (r.status === 429) { await sleep(((+r.headers.get('retry-after')) || 60) * 1000 + 2000); continue; } if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); } throw new Error(p + ' failed'); }
// windows, most useful first: [format tag, from, to)
const WIN = [['M-B', '2026-06-17', '2026-07-15', 24], ['M-A', '2026-05-15', '2026-06-17', 40]]; // the Aug 1 to Sep 8 M-B window (24+ players, largest first) was fetched first, 163 events
const LF = OUT + '/lists.json', lists = fs.existsSync(LF) ? JSON.parse(fs.readFileSync(LF)) : {}; if (!lists['M-B']) for (const F of ['M-B', 'M-A']) { lists[F] = []; for (let p = 1; p < 30; p++) { const r = await get(`/tournaments?game=VGC&format=${F}&limit=100&page=${p}`); if (!r.length) break; lists[F].push(...r.map(t => ({id: t.id, d: t.date, p: t.players, name: t.name}))); } }
fs.writeFileSync(OUT + '/lists.json', JSON.stringify(lists)); for (const F in lists) console.log(F, lists[F].length, 'events listed');
for (const [F, a, b, minP] of WIN) { const L = lists[F].filter(t => t.d >= a && t.d < b && t.p >= minP && !offFormat(t.name)).sort((x, y) => y.p - x.p); console.log(F, a, b, L.length, 'events');
  for (const t of L) { const f = `${OUT}/ev/${t.id}.json`; if (fs.existsSync(f)) continue;
    try { const s = await get(`/tournaments/${t.id}/standings`); if (!s.some(x => (x.decklist || []).length)) { fs.writeFileSync(f, '{"e":[]}'); continue; } const P = await get(`/tournaments/${t.id}/pairings`);
      const W = w => w == null ? null : String(w) === '0' || String(w) === '-1' ? String(w) : pid(w);
      fs.writeFileSync(f, JSON.stringify({f: F, d: t.d, p: t.p, name: t.name, e: s.map(x => ({id: pid(x.player || ''), pl: x.placing ?? null, w: x.record ? x.record.wins : 0, l: x.record ? x.record.losses : 0,
        dk: (x.decklist || []).map(m => ({n: m.name || '', i: m.item || '', a: m.ability || '', mv: (m.attacks || m.moves || []).map(String), nt: m.nature || ''}))})), pr: P.map(x => [x.round ?? null, pid(x.player1 ?? ''), pid(x.player2 ?? ''), W(x.winner), x.phase ?? null])}));
    } catch (e) { console.log('skip', t.id, e.message); } } console.log('done', F, a, b); }
console.log('ALL DONE');
