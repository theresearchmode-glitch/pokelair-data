// Fail-first node test for Job 175: V2.prSet in app/src/v2/pages/postroom.js.
// Builds the Mystery Gift set sheet HTML using the real kit.js and postroom.js for:
//   1. A full gift (nature, ability, held, extras, known moves, source)
//   2. A moves-only gift (no nature/ability/held/extras -> no empty <dl class="pr-setdl">)
//   3. A gift with one known move and one unknown move (unknown move -> escaped plain text, no dead <button>)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const kitSrc = fs.readFileSync(path.join(ROOT, 'app/src/v2/kit.js'), 'utf8');
const prSrc = fs.readFileSync(path.join(ROOT, 'app/src/v2/pages/postroom.js'), 'utf8');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
let lastSheet = null;
const fakePost = {live: [], past: []};

const ctx = vm.createContext({
  URL, Date, Math, Array, Object, String, Number, Map, Set, RegExp, JSON,
  addEventListener() {},
  document: {addEventListener() {}, body: null, getElementById() { return null; }},
  mvByName: new Map([
    ['Protect', {type: 'Normal', cat: 0, bp: 0}],
    ['Flamethrower', {type: 'Fire', cat: 2, bp: 90}],
  ]),
  V2: {
    esc,
    pages: {},
    TYPES: ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'],
    byName: new Map([['Pikachu', {n: 'Pikachu'}], ['Charizard', {n: 'Charizard'}]]),
    disp: n => n,
    mon: (n, o) => `<div class="np-mon" data-m="${esc(n)}" data-iw="${o && o.iw || ''}"></div>`,
    safeUrl: u => /^https:\/\//.test(String(u || '')) ? u : '',
    officialHost: () => false,
    openInfo: () => {},
    postNow: () => fakePost,
    sheet: (html, opts) => { lastSheet = {html, opts}; },
  },
});

vm.runInContext(kitSrc, ctx, {filename: 'kit.js'});
vm.runInContext(prSrc, ctx, {filename: 'postroom.js'});

const renderGift = gift => {
  fakePost.past = [gift];
  lastSheet = null;
  ctx.V2.prSet(gift.id);
  return lastSheet && lastSheet.html || '';
};

let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

// 1. Full gift
const fullHtml = renderGift({
  id: 'g-full', mon: 'Charizard', how: 'serial', code: 'TEST1234',
  nature: 'Timid', ability: 'Solar Power', held: 'Choice Specs', extras: ['Ribbon'],
  moves: ['Flamethrower', 'Protect'],
  src: [{name: 'Official', url: 'https://example.org/gift'}],
  start: '2026-11-01T00:00:00Z', end: '2026-11-10T00:00:00Z',
});
ok(fullHtml.includes('<dl class="pr-setdl">') && fullHtml.includes('<dt>Nature</dt><dd>Timid</dd>') && fullHtml.includes('<dt>Also inside</dt><dd>Ribbon</dd>'),
  'full gift renders <dl class="pr-setdl"> with all rows');
ok((fullHtml.match(/<button type="button" class="k-move"/g) || []).length === 2,
  'full gift renders both known moves as interactive k-move buttons');

// 2. Moves-only gift
const movesOnlyHtml = renderGift({
  id: 'g-moves', mon: 'Pikachu', how: 'event',
  moves: ['Protect', 'Flamethrower'],
  start: '2026-11-01T00:00:00Z', end: '2026-11-10T00:00:00Z',
});
ok(!movesOnlyHtml.includes('<dl class="pr-setdl">'),
  'moves-only gift omits empty <dl class="pr-setdl">');
ok((movesOnlyHtml.match(/<button type="button" class="k-move"/g) || []).length === 2,
  'moves-only gift still renders its known moves');

// 3. Gift with one known move and one unknown move
const unkHtml = renderGift({
  id: 'g-unk', mon: 'Pikachu', how: 'event', nature: 'Jolly',
  moves: ['Protect', 'Celebrate <script>'],
  start: '2026-11-01T00:00:00Z', end: '2026-11-10T00:00:00Z',
});
const knownButtons = (unkHtml.match(/<button type="button" class="k-move"/g) || []).length;
const unkBtn = /data-v2infon="Celebrate/.test(unkHtml);
const unkPlain = /<li>Celebrate &lt;script&gt;<\/li>/.test(unkHtml);
ok(knownButtons === 1 && !unkBtn && unkPlain && !unkHtml.includes('<script>'),
  `unknown move renders as escaped plain text <li> instead of dead k-move button (buttons=${knownButtons}, unkBtn=${unkBtn}, unkPlain=${unkPlain})`);

console.log(`gift-set-sheet-test: ${fails ? fails + ' failed' : 'all passed'}`);
process.exit(fails ? 1 : 0);
