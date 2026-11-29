#!/usr/bin/env node
// "Refuses to break" — full-range responsive layout, typography, sprite, and asset test for NastyPlot v2.
//
// Builds app/dist/v2.html with today's origin/main data (restoring out/ immediately),
// serves app/ over local HTTP so real WOFF2 fonts (Instrument Sans, Unbounded) and
// WebP/PNG sprites load, verifies setup per view, and runs 7 layout/runtime detectors:
//   (1) MID_WORD_BREAK   — any word (including hyphenated words like "Kommo-o") broken across lines
//   (2) TEXT_OVERLAP     — bounding ink rects of two visible text runs intersecting
//   (3) RIGHT_OVERFLOW   — horizontal scrollbar, content past right edge, or footer cut off / covered
//   (4) LONE_ROW_ITEM    — Sim's rule 13: lone item on last row under a 3+ row, or lone wrapped action/card
//   (5) SPRITE_COVERED   — sprite opaque area covered >25% by another painted element (tags, labels)
//   (6) TEXT_CLIP        — visible text clipped by overflow:hidden/clip (scrollWidth > clientWidth)
//   (7) PAGE_OR_NET_ERROR — runtime page errors, console.error, HTTP >=400, requestfailed, broken img
//
// Usage:
//   node experiments/refuses-to-break.mjs --self-test
//   node experiments/refuses-to-break.mjs                          # full S13 matrix
//   node experiments/refuses-to-break.mjs --preset=cr-main --views=home,team,usage

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT, 'app');
const DIST_HTML = path.join(APP_DIR, 'dist', 'v2.html');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

function parseArgs(argv) {
  const args = {
    selfTest: false,
    noBuild: false,
    repoDir: ROOT,
    preset: 'full',
    browser: 'chromium',
    themes: ['day', 'night'],
    widths: null,
    minW: 320,
    maxW: 2560,
    stepW: 10,
    height: 900,
    dpr: 1,
    views: null,
    workers: 2,
    outJson: null,
    shotsDir: null,
  };
  for (const raw of argv.slice(2)) {
    if (raw === '--self-test') args.selfTest = true;
    else if (raw === '--no-build') args.noBuild = true;
    else if (raw.startsWith('--repo-dir=')) args.repoDir = path.resolve(raw.slice(11));
    else if (raw.startsWith('--preset=')) args.preset = raw.slice(9);
    else if (raw.startsWith('--browser=')) args.browser = raw.slice(10);
    else if (raw.startsWith('--themes=')) args.themes = raw.slice(9).split(',').filter(Boolean);
    else if (raw.startsWith('--widths=')) args.widths = raw.slice(9).split(',').map(Number).filter(Boolean);
    else if (raw.startsWith('--min=')) args.minW = Number(raw.slice(6));
    else if (raw.startsWith('--max=')) args.maxW = Number(raw.slice(6));
    else if (raw.startsWith('--step=')) args.stepW = Number(raw.slice(7));
    else if (raw.startsWith('--height=')) args.height = Number(raw.slice(9));
    else if (raw.startsWith('--dpr=')) args.dpr = Number(raw.slice(6));
    else if (raw.startsWith('--views=')) args.views = raw.slice(8).split(',').filter(Boolean);
    else if (raw.startsWith('--workers=')) args.workers = Math.max(1, Number(raw.slice(10)));
    else if (raw.startsWith('--out=')) args.outJson = path.resolve(raw.slice(6));
    else if (raw.startsWith('--shots-dir=')) args.shotsDir = path.resolve(raw.slice(12));
  }
  return args;
}

export function buildWithTodayData(repoRoot = ROOT) {
  const appDir = path.join(repoRoot, 'app');
  const distHtml = path.join(appDir, 'dist', 'v2.html');
  console.log(`[build] Checking out origin/main -- out/ and building ${distHtml} ...`);
  execFileSync('git', ['checkout', 'origin/main', '--', 'out/'], { cwd: repoRoot, stdio: 'inherit' });
  try {
    execFileSync(
      process.execPath,
      ['build.mjs', '--v2', '--preview-data', '--art=../src/v2/art/'],
      { cwd: appDir, stdio: 'inherit' }
    );
  } finally {
    execFileSync('git', ['restore', '--staged', '--worktree', '--source=HEAD', '--', 'out/'], {
      cwd: repoRoot,
      stdio: 'inherit',
    });
  }
  const dirtyOut = execFileSync('git', ['status', '--short', '--', 'out/'], {
    cwd: repoRoot,
    encoding: 'utf8',
  }).trim();
  if (dirtyOut) {
    throw new Error(`out/ was not cleanly restored:\n${dirtyOut}`);
  }
  if (!fs.existsSync(distHtml)) {
    throw new Error(`Expected ${distHtml} to exist after build`);
  }
}

function startAppServer(appDir = APP_DIR) {
  const srv = http.createServer((req, res) => {
    try {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = cleanUrl === '/' ? '/dist/v2.html' : cleanUrl;
      const fp = path.resolve(appDir, '.' + rel);
      if (!fp.startsWith(appDir + path.sep) && fp !== appDir) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end('Not found: ' + rel);
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=3600',
      });
      fs.createReadStream(fp).pipe(res);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });
  return new Promise((resolve, reject) => {
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      resolve({
        server: srv,
        port: srv.address().port,
        close: () => new Promise(r => {
          srv.closeAllConnections?.();
          srv.close(() => r());
        }),
      });
    });
  });
}

// Seeded 6-Pokémon team + 3 saved teams + Their Six for Battle (exact normSlots schema: n, a, it, mv, sp).
const SEED_STATE_SCRIPT = `
(() => {
  const team1Slots = [
    { n: 'Charizard-Mega-Y', a: 'Drought', it: { doubles: 'Charizardite Y' }, mv: { doubles: ['Heat Wave', 'Solar Beam', 'Air Slash', 'Protect'] }, sp: { doubles: { nat: 'Timid', v: [1, 0, 0, 32, 1, 32] } } },
    { n: 'Garchomp', a: 'Rough Skin', it: { doubles: 'Life Orb' }, mv: { doubles: ['Earthquake', 'Dragon Claw', 'Rock Slide', 'Protect'] }, sp: { doubles: { nat: 'Jolly', v: [1, 32, 1, 0, 0, 32] } } },
    { n: 'Primarina', a: 'Liquid Voice', it: { doubles: 'Leftovers' }, mv: { doubles: ['Hyper Voice', 'Moonblast', 'Calm Mind', 'Protect'] }, sp: { doubles: { nat: 'Modest', v: [32, 0, 2, 32, 0, 0] } } },
    { n: 'Incineroar', a: 'Intimidate', it: { doubles: 'Sitrus Berry' }, mv: { doubles: ['Fake Out', 'Flare Blitz', 'Parting Shot', 'Knock Off'] }, sp: { doubles: { nat: 'Careful', v: [32, 1, 15, 0, 17, 1] } } },
    { n: 'Kommo-o', a: 'Soundproof', it: { doubles: 'Throat Spray' }, mv: { doubles: ['Clangorous Soul', 'Clanging Scales', 'Aura Sphere', 'Protect'] }, sp: { doubles: { nat: 'Modest', v: [1, 0, 1, 32, 0, 32] } } },
    { n: 'Basculegion-F', a: 'Adaptability', it: { doubles: 'Focus Sash' }, mv: { doubles: ['Shadow Ball', 'Muddy Water', 'Ice Beam', 'Protect'] }, sp: { doubles: { nat: 'Modest', v: [1, 0, 1, 32, 0, 32] } } }
  ];
  const team2Slots = [
    { n: 'Gengar-Mega', a: 'Shadow Tag', it: { doubles: 'Gengarite' }, mv: { doubles: ['Shadow Ball', 'Sludge Bomb', 'Perish Song', 'Protect'] }, sp: { doubles: { nat: 'Timid', v: [32, 0, 2, 0, 0, 32] } } },
    { n: 'Rillaboom', a: 'Grassy Surge', it: { doubles: 'Miracle Seed' }, mv: { doubles: ['Grassy Glide', 'Wood Hammer', 'Fake Out', 'U-turn'] }, sp: { doubles: { nat: 'Adamant', v: [32, 32, 0, 0, 2, 0] } } },
    { n: 'Kingambit', a: 'Defiant', it: { doubles: 'Black Glasses' }, mv: { doubles: ['Kowtow Cleave', 'Sucker Punch', 'Iron Head', 'Protect'] }, sp: { doubles: { nat: 'Adamant', v: [32, 32, 0, 0, 2, 0] } } },
    { n: 'Pelipper', a: 'Drizzle', it: { doubles: 'Focus Sash' }, mv: { doubles: ['Weather Ball', 'Hurricane', 'Tailwind', 'Wide Guard'] }, sp: { doubles: { nat: 'Modest', v: [1, 0, 1, 32, 0, 32] } } },
    { n: 'Archaludon', a: 'Stamina', it: { doubles: 'Power Herb' }, mv: { doubles: ['Electro Shot', 'Draco Meteor', 'Flash Cannon', 'Body Press'] }, sp: { doubles: { nat: 'Modest', v: [32, 0, 2, 32, 0, 0] } } },
    { n: 'Incineroar', a: 'Intimidate', it: { doubles: 'Sitrus Berry' }, mv: { doubles: ['Fake Out', 'Flare Blitz', 'Parting Shot', 'Will-O-Wisp'] }, sp: { doubles: { nat: 'Careful', v: [32, 1, 15, 0, 17, 1] } } }
  ];
  const team3Slots = [
    { n: 'Garchomp-Mega', a: 'Sand Force', it: { doubles: 'Garchompite' }, mv: { doubles: ['Earthquake', 'Dragon Claw', 'Rock Slide', 'Protect'] }, sp: { doubles: { nat: 'Jolly', v: [1, 32, 1, 0, 0, 32] } } },
    { n: 'Tyranitar', a: 'Sand Stream', it: { doubles: 'Chople Berry' }, mv: { doubles: ['Rock Slide', 'Knock Off', 'Low Kick', 'Protect'] }, sp: { doubles: { nat: 'Adamant', v: [32, 32, 0, 0, 2, 0] } } },
    { n: 'Excadrill', a: 'Sand Rush', it: { doubles: 'Focus Sash' }, mv: { doubles: ['High Horsepower', 'Iron Head', 'Rock Slide', 'Protect'] }, sp: { doubles: { nat: 'Jolly', v: [1, 32, 1, 0, 0, 32] } } },
    { n: 'Primarina', a: 'Liquid Voice', it: { doubles: 'Leftovers' }, mv: { doubles: ['Hyper Voice', 'Moonblast', 'Calm Mind', 'Protect'] }, sp: { doubles: { nat: 'Modest', v: [32, 0, 2, 32, 0, 0] } } },
    { n: 'Rillaboom', a: 'Grassy Surge', it: { doubles: 'Miracle Seed' }, mv: { doubles: ['Grassy Glide', 'Wood Hammer', 'Fake Out', 'U-turn'] }, sp: { doubles: { nat: 'Adamant', v: [32, 32, 0, 0, 2, 0] } } },
    { n: 'Talonflame', a: 'Gale Wings', it: { doubles: 'Sharp Beak' }, mv: { doubles: ['Brave Bird', 'Tailwind', 'Flare Blitz', 'Will-O-Wisp'] }, sp: { doubles: { nat: 'Jolly', v: [1, 32, 1, 0, 0, 32] } } }
  ];
  const state = {
    format: 'doubles',
    slots: team1Slots,
    loadedId: 't_sun_tail',
    teams: [
      { id: 't_sun_tail', name: 'Sun & Song (Mega Charizard Y)', slots: team1Slots, format: 'doubles', saved: 1764400000000 },
      { id: 't_perish_rain', name: 'Rain Perish Trap', slots: team2Slots, format: 'doubles', saved: 1764390000000 },
      { id: 't_sand_rush', name: 'Sand Force & Rush', slots: team3Slots, format: 'doubles', saved: 1764380000000 }
    ],
    opp: ['Gengar-Mega', 'Incineroar', 'Rillaboom', 'Pelipper', 'Archaludon', 'Kingambit'],
    recentOpp: [
      ['Garchomp', 'Tyranitar', 'Excadrill', 'Talonflame', 'Primarina', 'Amoonguss']
    ]
  };
  try {
    localStorage.setItem('cc2.state', JSON.stringify(state));
  } catch (e) {}
})();
`;

// View definitions covering every page in nav + footer and every required sheet + Pokémon page.
export const ALL_VIEWS = [
  // Nav & Footer pages
  { id: 'home', group: 'page', label: 'Home (#home)', hash: '#home', expectArt: true },
  { id: 'build', group: 'page', label: 'Build (#build)', hash: '#build', expectArt: true },
  {
    id: 'team',
    group: 'page',
    label: 'My Team (#team, pasted 6)',
    hash: '#team',
    expectArt: true,
    debounceResize: true,
    waitExtra: async page => {
      await page.waitForFunction(() => !document.querySelector('.sg2-wait'), { timeout: 6000 }).catch(() => {});
    },
  },
  {
    id: 'battle',
    group: 'page',
    label: 'Battle (#battle, Their Six filled)',
    hash: '#battle',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => {
        const cur = V2.btPlan ? V2.btPlan() : { theirs: [] };
        if (V2.btSetOpp && (!cur.theirs || cur.theirs.length < 6)) {
          V2.btSetOpp(['Gengar-Mega', 'Incineroar', 'Rillaboom', 'Pelipper', 'Archaludon', 'Kingambit'], null);
          V2.redraw();
        }
      });
    },
  },
  { id: 'meta', group: 'page', label: 'Meta (#meta)', hash: '#meta', expectArt: true },
  { id: 'usage', group: 'page', label: 'Usage (#usage)', hash: '#usage', expectArt: true },
  { id: 'sets', group: 'page', label: 'Sets (#sets)', hash: '#sets', expectArt: true },
  { id: 'weekly', group: 'page', label: 'This Week (#weekly)', hash: '#weekly', expectArt: true },
  { id: 'news', group: 'page', label: 'News (#news)', hash: '#news', expectArt: true },
  { id: 'gifts', group: 'page', label: 'Gifts (#gifts)', hash: '#gifts', expectArt: true },
  { id: 'track', group: 'page', label: 'Track Record (#track)', hash: '#track', expectArt: true },
  {
    id: 'search',
    group: 'sheet',
    label: 'Search open (default)',
    hash: '#gifts',
    expectArt: false,
    openFn: async page => {
      await page.evaluate(() => V2.openSearch());
    },
  },
  {
    id: 'search-choice-specs',
    group: 'sheet',
    label: 'Search open ("choice" incl. Choice Specs + Pokémon)',
    hash: '#about',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => {
        V2.openSearch();
        const inp = document.querySelector('.np-sheet [data-v2q]');
        if (inp) {
          inp.value = 'choice';
          inp.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
    },
  },
  { id: 'about', group: 'page', label: 'About (#about)', hash: '#about', expectArt: false },
  { id: 'method', group: 'page', label: 'How We Calculate (#method)', hash: '#method', expectArt: false },

  // Pokémon pages
  { id: 'mon-garchomp', group: 'pokemon', label: 'Pokémon: Garchomp', hash: '#pokemon=garchomp', expectArt: true },
  { id: 'mon-charizard-mega-y', group: 'pokemon', label: 'Pokémon: Mega Charizard Y', hash: '#pokemon=charizard-mega-y', expectArt: true },
  { id: 'mon-kommo-o', group: 'pokemon', label: 'Pokémon: Kommo-o', hash: '#pokemon=kommo-o', expectArt: true },
  { id: 'mon-basculegion-f', group: 'pokemon', label: 'Pokémon: Basculegion-F', hash: '#pokemon=basculegion-f', expectArt: true },

  // Info sheets, Gift set, Saved Teams, Share Your Team
  {
    id: 'move-calm-mind',
    group: 'sheet',
    label: 'Move sheet: Calm Mind',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openMoveSheet('Calm Mind')); },
  },
  {
    id: 'move-hyper-voice',
    group: 'sheet',
    label: 'Move sheet: Hyper Voice',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openMoveSheet('Hyper Voice')); },
  },
  {
    id: 'item-leftovers',
    group: 'sheet',
    label: 'Item sheet: Leftovers',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openItemSheet('Leftovers')); },
  },
  {
    id: 'item-focus-sash',
    group: 'sheet',
    label: 'Item sheet: Focus Sash (2-word item; Choice Specs is in V2.IS_NOT_IN)',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openItemSheet('Focus Sash')); },
  },
  {
    id: 'item-charizardite-y',
    group: 'sheet',
    label: 'Item sheet: Charizardite Y',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openItemSheet('Charizardite Y')); },
  },
  {
    id: 'ability-liquid-voice',
    group: 'sheet',
    label: 'Ability sheet: Liquid Voice',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openAbilitySheet('Liquid Voice')); },
  },
  {
    id: 'ability-intimidate',
    group: 'sheet',
    label: 'Ability sheet: Intimidate',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openAbilitySheet('Intimidate')); },
  },
  {
    id: 'nature-modest',
    group: 'sheet',
    label: 'Nature sheet: Modest',
    hash: '#about',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openNatureSheet('Modest')); },
  },
  {
    id: 'gift-set',
    group: 'sheet',
    label: 'Mystery Gift set sheet (Charizard)',
    hash: '#gifts',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => {
        const P = V2.postNow();
        const g = [...P.live, ...P.past].map(V2.prG).find(x => x && x.mon && (x.nature || x.moves.length));
        if (g) V2.prSet(g.id);
      });
    },
  },
  {
    id: 'saved-teams',
    group: 'sheet',
    label: 'Saved Teams sheet (3 saved teams)',
    hash: '#team',
    expectArt: true,
    openFn: async page => { await page.evaluate(() => V2.openSavedTeams()); },
  },
  {
    id: 'share-card',
    group: 'sheet',
    label: 'Share Your Team (card)',
    hash: '#team',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => { V2.shUi.kind = 'card'; V2.openShare(); });
      await page.waitForSelector('.np-sheet [data-sh2img] img', { timeout: 25000 });
    },
  },
  {
    id: 'share-poster',
    group: 'sheet',
    label: 'Share Your Team (poster)',
    hash: '#team',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => { V2.shUi.kind = 'poster'; V2.openShare(); });
      await page.waitForSelector('.np-sheet [data-sh2img] img', { timeout: 25000 });
    },
  },
  {
    id: 'share-sheet',
    group: 'sheet',
    label: 'Share Your Team (sheet image)',
    hash: '#team',
    expectArt: true,
    openFn: async page => {
      await page.evaluate(() => { V2.shUi.kind = 'sheet'; V2.openShare(); });
      await page.waitForSelector('.np-sheet [data-sh2img] img', { timeout: 25000 });
    },
  },
  {
    id: 'team-sheet-dossier',
    group: 'sheet',
    label: 'Team Sheet Dossier (openTeamSheet)',
    hash: '#team',
    expectArt: true,
    debounceResize: true,
    openFn: async page => { await page.evaluate(() => V2.openTeamSheet()); },
  },
];

function browserAuditFactory() {
  const alphaCache = new Map();

  async function ensureAssetsReady() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const imgs = [...document.querySelectorAll('img')];
    for (const img of imgs) {
      if (img.loading === 'lazy') img.loading = 'eager';
    }
    await Promise.all(imgs.map(img => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise(resolve => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 2500);
      });
    }));
  }

  function getOpaqueSamplePoints(img) {
    const key = img.currentSrc || img.src || '';
    if (key && alphaCache.has(key)) return alphaCache.get(key);
    let pts = null;
    try {
      const nw = img.naturalWidth || 0;
      const nh = img.naturalHeight || 0;
      if (nw > 0 && nh > 0) {
        const cw = Math.min(48, nw);
        const ch = Math.min(48, nh);
        const c = document.createElement('canvas');
        c.width = cw;
        c.height = ch;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, cw, ch);
        const data = ctx.getImageData(0, 0, cw, ch).data;
        const opaque = [];
        for (let gy = 0; gy < 12; gy++) {
          for (let gx = 0; gx < 12; gx++) {
            const u = (gx + 0.5) / 12;
            const v = (gy + 0.5) / 12;
            const px = Math.min(cw - 1, Math.floor(u * cw));
            const py = Math.min(ch - 1, Math.floor(v * ch));
            const a = data[(py * cw + px) * 4 + 3];
            if (a > 90) opaque.push([u, v]);
          }
        }
        if (opaque.length >= 6) pts = opaque;
      }
    } catch (e) {}
    if (!pts) {
      pts = [];
      for (let gy = 0; gy < 5; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          pts.push([0.2 + gx * 0.15, 0.2 + gy * 0.15]);
        }
      }
    }
    if (key) alphaCache.set(key, pts);
    return pts;
  }

  function compLabel(el) {
    if (!el || el.nodeType !== 1) return 'root';
    const stop = el.closest(
      '.np-head, .np-bar, .np-foot, .is-tab, .is-stats, .is-users, .is-learn, .pr-setsh, .svt2-card, .svt2-sort, .sh2, .sh-file, ' +
      '.k-card, .k-move, .k-moves, .k-facts, .k-sent, .gs-facts, .us-facts, .us-groups, .us-bench, .mtf, .mt-belt, .sg2-card, ' +
      '.tm-acts, .bt-head, .bt-side, .bt-turn, .bt-plan, .ms-card, .ms-nums, .ms-forms, .ms-sec, .pk-card, .pk-sec, .pr-parcel, .pr-sw, .np-hit'
    ) || el;
    const tag = stop.tagName.toLowerCase();
    const cls = typeof stop.className === 'string' && stop.className.trim()
      ? '.' + stop.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '';
    return tag + cls;
  }

  function isSrOrDecor(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest('[hidden], [inert], template, script, style, svg, .vh, .sr-only')) return true;
    if (el.closest('.mc-bg, .k-bg, .sd-wm, .pr-spell')) return true;
    const gh = el.closest('[aria-hidden="true"]');
    if (gh && (gh.classList.contains('gh') || gh.classList.contains('ev') || gh.classList.contains('nt-stamp') || gh.classList.contains('pr-pm'))) {
      return true;
    }
    return false;
  }

  let visMap = new Map();
  function isVisibleEl(el) {
    if (!el || el.nodeType !== 1) return false;
    const hit = visMap.get(el);
    if (hit !== undefined) return hit;
    if (el.hasAttribute('hidden') || el.hasAttribute('inert') || (el.parentElement && el.parentElement.tagName === 'DETAILS' && !el.parentElement.open && el.tagName !== 'SUMMARY')) {
      visMap.set(el, false);
      return false;
    }
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse' || parseFloat(cs.opacity) === 0 || el.classList.contains('vh') || cs.clipPath === 'inset(50%)') {
      visMap.set(el, false);
      return false;
    }
    const p = el.parentElement;
    const ok = !p || p === document.documentElement ? true : isVisibleEl(p);
    visMap.set(el, ok);
    return ok;
  }

  function clipBoxFor(el, rootSheet) {
    let left = -1e6, top = -1e6, right = 1e6, bottom = 1e6;
    let clipPathRight = 1e6, clipPathEl = null;
    let cur = el.parentElement;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement && cur !== document.body && cur.id !== 'app' && cur.id !== 'main') {
      const cs = getComputedStyle(cur);
      const ox = cs.overflowX, oy = cs.overflowY;
      const hasClipPath = cs.clipPath && cs.clipPath !== 'none' && !cur.classList.contains('vh');
      if (ox === 'hidden' || ox === 'clip' || ox === 'auto' || ox === 'scroll' || hasClipPath) {
        const r = cur.getBoundingClientRect();
        left = Math.max(left, r.left);
        right = Math.min(right, r.right);
        if (hasClipPath && r.right < clipPathRight) {
          clipPathRight = r.right;
          clipPathEl = cur;
        }
      }
      if (oy === 'hidden' || oy === 'clip' || hasClipPath || (cur === rootSheet && (oy === 'auto' || oy === 'scroll'))) {
        const r = cur.getBoundingClientRect();
        top = Math.max(top, r.top);
        bottom = Math.min(bottom, r.bottom);
      }
      cur = cur.parentElement;
    }
    return { left, top, right, bottom, clipPathRight, clipPathEl };
  }

  function layerOf(el) {
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement) {
      const pos = getComputedStyle(cur).position;
      if (pos === 'fixed' || pos === 'sticky') return cur;
      cur = cur.parentElement;
    }
    return null;
  }

  function parseRgbaAlpha(s) {
    if (!s || s === 'transparent') return 0;
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return 1;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean);
    return parts.length >= 4 ? parseFloat(parts[3]) : 1;
  }

  async function measure(opts = {}) {
    visMap = new Map();
    if (!opts.skipAssetWait) {
      await ensureAssetsReady();
    }
    if (window.scrollY !== 0) window.scrollTo(0, 0);

    const sheet = document.querySelector('.np-sheet');
    const scope = sheet || document.getElementById('app') || document.body;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const docCw = document.documentElement.clientWidth || vw;

    const loadedFonts = [...new Set(
      [...(document.fonts || [])]
        .filter(f => f.status === 'loaded')
        .map(f => f.family.replace(/^["']|["']$/g, ''))
    )];
    const scopeImgs = [...scope.querySelectorAll('img')];
    const docImgs = [...document.querySelectorAll('img')];
    const artImgs = scopeImgs.filter(i => {
      const s = i.getAttribute('src') || '';
      return s && !s.startsWith('data:');
    });
    const docArtImgs = docImgs.filter(i => {
      const s = i.getAttribute('src') || '';
      return s && !s.startsWith('data:');
    });
    const countLoaded = arr => arr.filter(i => i.complete && i.naturalWidth > 0).length;

    const findings = [];
    const pushFinding = (detector, component, summary, detail) => {
      findings.push({ detector, component, summary, detail });
    };

    // Detector (7): broken images or error fallback UI inside DOM
    if (document.querySelector('#main [data-v2err]')) {
      pushFinding('PAGE_OR_NET_ERROR', 'main[data-v2err]', "Fallback error screen rendered ('This page didn't load')", {});
    }
    for (const img of scopeImgs) {
      if (!img.complete || img.naturalWidth === 0) {
        pushFinding('PAGE_OR_NET_ERROR', compLabel(img), `Image failed to load: ${img.getAttribute('src') || '(empty)'}`, {});
      }
    }

    const INLINE_TAGS = new Set(['SPAN', 'B', 'STRONG', 'EM', 'I', 'SMALL', 'ABBR', 'CODE', 'KBD', 'MARK', 'SUB', 'SUP', 'U', 'S', 'TIME']);
    const textRuns = [];
    let wordsMeasured = 0;
    let elementsMeasured = 0;

    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    const textNodesByBlock = new Map();
    let tn;
    while ((tn = walker.nextNode())) {
      const val = tn.nodeValue;
      if (!val || !val.trim()) continue;
      const p = tn.parentElement;
      if (!p || isSrOrDecor(p) || !isVisibleEl(p)) continue;
      let blk = p;
      while (blk.parentElement && blk.parentElement !== scope && INLINE_TAGS.has(blk.tagName)) {
        const d = getComputedStyle(blk).display;
        const pd = getComputedStyle(blk.parentElement).display;
        if (d !== 'inline' || pd.includes('flex') || pd.includes('grid')) break;
        blk = blk.parentElement;
      }
      if (!textNodesByBlock.has(blk)) textNodesByBlock.set(blk, []);
      textNodesByBlock.get(blk).push(tn);
    }

    const range = document.createRange();

    for (const [blk, nodes] of textNodesByBlock.entries()) {
      const segs = [[]];
      const walkBlk = node => {
        if (node.nodeType === 3) {
          if (nodes.includes(node)) segs[segs.length - 1].push(node);
          else if (node.nodeValue && /\s/.test(node.nodeValue) && segs[segs.length - 1].length) segs.push([]);
          return;
        }
        if (node.nodeType !== 1) return;
        if (node.tagName === 'BR') { segs.push([]); return; }
        if (isSrOrDecor(node) || !isVisibleEl(node)) return;
        let breaksWord = false;
        if (node !== blk) {
          const ncs = getComputedStyle(node);
          const pDisp = node.parentElement ? getComputedStyle(node.parentElement).display : '';
          breaksWord = ncs.display !== 'inline' || pDisp.includes('flex') || pDisp.includes('grid')
            || (parseFloat(ncs.paddingLeft) || 0) > 1 || (parseFloat(ncs.paddingRight) || 0) > 1
            || (parseFloat(ncs.marginLeft) || 0) > 1 || (parseFloat(ncs.marginRight) || 0) > 1;
        }
        if (breaksWord && segs[segs.length - 1].length) segs.push([]);
        for (const ch of node.childNodes) walkBlk(ch);
        if (breaksWord && segs[segs.length - 1].length) segs.push([]);
      };
      walkBlk(blk);

      // (1) MID_WORD_BREAK on every word token (including real hyphens like "Kommo-o", "Will-O-Wisp", "U-turn")
      for (const segNodes of segs) {
        if (!segNodes.length) continue;
        let full = '';
        const map = [];
        for (const n of segNodes) {
          const s = n.nodeValue;
          for (let i = 0; i < s.length; i++) {
            map.push([n, i]);
          }
          full += s;
        }
        const wordRe = /[A-Za-z0-9\u00C0-\u024F'’\u2011-]+/g;
        let m;
        while ((m = wordRe.exec(full)) !== null) {
          const word = m[0];
          if (word.length < 2 || /^[-'’]+$/.test(word)) continue;
          wordsMeasured++;
          const start = map[m.index];
          const end = map[m.index + word.length - 1];
          range.setStart(start[0], start[1]);
          range.setEnd(end[0], end[1] + 1);
          const rects = [...range.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5);
          if (rects.length >= 2) {
            const lines = [];
            for (const r of rects) {
              const existing = lines.find(L => !(r.top >= L.bottom - L.minH * 0.22 || r.bottom <= L.top + L.minH * 0.22));
              if (!existing) {
                lines.push({ top: r.top, bottom: r.bottom, minH: r.height, left: r.left, right: r.right });
              } else {
                existing.top = Math.min(existing.top, r.top);
                existing.bottom = Math.max(existing.bottom, r.bottom);
                existing.minH = Math.min(existing.minH, r.height);
              }
            }
            if (lines.length >= 2) {
              let splitIdx = -1;
              for (let k = 1; k < word.length; k++) {
                const pos = map[m.index + k];
                range.setStart(pos[0], pos[1]);
                range.setEnd(pos[0], pos[1] + 1);
                const crList = [...range.getClientRects()].filter(x => x.width > 0.2 && x.height > 0.5);
                const cr = crList[crList.length - 1] || range.getBoundingClientRect();
                if (cr.height > 0 && cr.top >= lines[0].bottom - lines[0].minH * 0.22) {
                  splitIdx = k;
                  break;
                }
              }
              const leftPart = splitIdx > 0 ? word.slice(0, splitIdx).replace(/-$/, '') : '';
              const rightPart = splitIdx > 0 ? word.slice(splitIdx).replace(/^-/, '') : '';
              const atHyphen = splitIdx > 0 && (word[splitIdx - 1] === '-' || word[splitIdx] === '-');
              // Ordinary prose hyphens ('sound-based', 'same-type', 'in-game') may break at the hyphen on purpose;
              // still flag short fragments (<=2 chars like 'Kommo-'/'o', 'M-'/'C', 'U-'/'turn', 'top-'/'8') and proper/species names ('Chien-Pao', 'Champions-MC').
              const isOrdinaryProseHyphen = atHyphen && leftPart.length >= 2 && rightPart.length >= 3 && /^[a-z]+$/.test(rightPart);
              if (!isOrdinaryProseHyphen) {
                const pieces = splitIdx > 0 ? `"${word.slice(0, splitIdx)}" / "${word.slice(splitIdx)}"` : `"${word}" (${lines.length} lines)`;
                pushFinding(
                  'MID_WORD_BREAK',
                  compLabel(start[0].parentElement),
                  `Word ${pieces} broke across lines${atHyphen ? ' (at hyphen)' : ' mid-word'}`,
                  { word, pieces, atHyphen, rectTop: Math.round(lines[0].top), rectLeft: Math.round(lines[0].left) }
                );
              }
            }
          }
        }
      }

      // Collect per-node line boxes for (2) TEXT_OVERLAP, (3) RIGHT_OVERFLOW, and clip-path (6) TEXT_CLIP
      for (const n of nodes) {
        const el = n.parentElement;
        const cs = getComputedStyle(el);
        if (cs.transform && cs.transform !== 'none' && el.matches('.pr-rub, .gr2-st, .ev, .nt-stamp')) continue;
        const fs = parseFloat(cs.fontSize) || 14;
        const clip = clipBoxFor(el, sheet);
        const layer = layerOf(el);
        const raw = n.nodeValue;
        const leadWs = (raw.match(/^\s*/) || [''])[0].length;
        const trailWs = (raw.match(/\s*$/) || [''])[0].length;
        if (leadWs >= raw.length - trailWs) continue;
        range.setStart(n, leadWs);
        range.setEnd(n, raw.length - trailWs);
        const rlist = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1);
        for (const r of rlist) {
          const txt = raw.replace(/\s+/g, ' ').trim().slice(0, 40);
          if (clip.clipPathEl && r.right > clip.clipPathRight + 1.5 && r.left < clip.clipPathRight - 2) {
            pushFinding(
              'TEXT_CLIP',
              compLabel(clip.clipPathEl),
              `Text "${txt}" clipped by clip-path (${Math.round(r.right)}px > ${Math.round(clip.clipPathRight)}px)`,
              { text: txt, right: Math.round(r.right), clipRight: Math.round(clip.clipPathRight), rectTop: Math.round(r.top) }
            );
          }
          const l = Math.max(r.left, clip.left);
          const rt = Math.min(r.right, clip.right);
          const midY = (r.top + r.bottom) / 2;
          const inkHalf = Math.min(r.height * 0.44, fs * 0.43);
          const t = Math.max(midY - inkHalf, clip.top);
          const b = Math.min(midY + inkHalf, clip.bottom);
          if (rt - l <= 1 || b - t <= 1) continue;
          textRuns.push({ el, blk, layer, left: l, right: rt, top: t, bottom: b, rawRight: r.right, clipRight: clip.right, txt });

          const visRight = Math.min(r.right, clip.right);
          if (visRight > docCw + 1.5) {
            pushFinding(
              'RIGHT_OVERFLOW',
              compLabel(el),
              `Text "${txt}" extends past right edge (${Math.round(visRight)}px > ${docCw}px)`,
              { text: txt, right: Math.round(visRight), vw: docCw, rectTop: Math.round(r.top) }
            );
          }
        }
      }
    }

    // (2) TEXT_OVERLAP pairwise check
    textRuns.sort((a, b) => a.top - b.top);
    const seenOverlapPairs = new Set();
    for (let i = 0; i < textRuns.length; i++) {
      const A = textRuns[i];
      for (let j = i + 1; j < textRuns.length; j++) {
        const B = textRuns[j];
        if (B.top >= A.bottom - 2.0) break;
        if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
        if (A.layer !== B.layer) continue;
        const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (ox > 2.2 && oy > 2.5) {
          const key = [A.txt, B.txt].sort().join('||') + '@' + compLabel(A.el);
          if (seenOverlapPairs.has(key)) continue;
          seenOverlapPairs.add(key);
          pushFinding(
            'TEXT_OVERLAP',
            compLabel(A.el),
            `Text "${A.txt}" overlaps "${B.txt}" by ${ox.toFixed(1)}×${oy.toFixed(1)}px`,
            { a: A.txt, b: B.txt, ox: +ox.toFixed(1), oy: +oy.toFixed(1), rectTop: Math.round(A.top) }
          );
        }
      }
    }

    // (3) RIGHT_OVERFLOW — horizontal scrollbar & footer cut-off / covered check
    if (!sheet) {
      const docSw = document.documentElement.scrollWidth;
      if (docSw > docCw + 1) {
        pushFinding(
          'RIGHT_OVERFLOW',
          'html',
          `Horizontal scrollbar / document overflow: scrollWidth=${docSw}px > clientWidth=${docCw}px`,
          { scrollWidth: docSw, clientWidth: docCw }
        );
      }
      const foot = document.querySelector('footer.np-foot');
      if (foot && isVisibleEl(foot)) {
        const fr = foot.getBoundingClientRect();
        if (fr.right > docCw + 1.5 || fr.left < -1.5) {
          pushFinding('RIGHT_OVERFLOW', 'footer.np-foot', `Footer extends outside viewport (${Math.round(fr.left)}..${Math.round(fr.right)} vs 0..${docCw})`, { rectTop: Math.round(fr.top) });
        }
        const docSh = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
        const maxScroll = Math.max(0, docSh - vh);
        const footBottomAtMax = fr.bottom - maxScroll;
        if (footBottomAtMax > vh + 2) {
          pushFinding('RIGHT_OVERFLOW', 'footer.np-foot', `Footer cut off vertically even at max scroll (${Math.round(footBottomAtMax)}px > ${vh}px)`, { rectTop: Math.round(fr.top) });
        }
        const bar = document.querySelector('nav.np-bar');
        if (bar && isVisibleEl(bar)) {
          const br = bar.getBoundingClientRect();
          if (br.height > 0 && br.top < vh) {
            const fLinks = [...foot.querySelectorAll('a, button, .np-ftxt')].filter(isVisibleEl);
            for (const fl of fLinks) {
              const flr = fl.getBoundingClientRect();
              const flBottomAtMax = flr.bottom - maxScroll;
              if (flBottomAtMax > br.top + 2) {
                pushFinding(
                  'RIGHT_OVERFLOW',
                  'footer.np-foot',
                  `Footer content "${fl.textContent.trim().slice(0, 30)}" covered by bottom nav bar at max scroll (${Math.round(flBottomAtMax)}px > bar top ${Math.round(br.top)}px)`,
                  { barTop: Math.round(br.top), footBottomAtMax: Math.round(flBottomAtMax), rectTop: Math.round(fr.top) }
                );
                break;
              }
            }
          }
        }
      }
    } else {
      if (sheet.scrollWidth > sheet.clientWidth + 1.5) {
        pushFinding(
          'RIGHT_OVERFLOW',
          compLabel(sheet),
          `Sheet horizontal overflow: scrollWidth=${sheet.scrollWidth}px > clientWidth=${sheet.clientWidth}px`,
          { scrollWidth: sheet.scrollWidth, clientWidth: sheet.clientWidth }
        );
      }
    }

    // Walk all elements in scope for (3) element RIGHT_OVERFLOW, (4) LONE_ROW_ITEM, (6) TEXT_CLIP, and candidate overlays for (5) SPRITE_COVERED
    const allEls = [scope, ...scope.querySelectorAll('*')];
    const extraBodyOverlays = !sheet ? [...document.body.children].filter(x => x !== scope && !x.matches('script, style, template')) : [];
    const overlayCandidates = [];

    for (const el of [...allEls, ...extraBodyOverlays]) {
      if (!isVisibleEl(el)) continue;
      const inScope = !extraBodyOverlays.includes(el);
      const cs = getComputedStyle(el);

      if (inScope) {
        elementsMeasured++;

        // (3b) Element box extending past right edge of viewport (unless inside an inner overflow container)
        if (!sheet && !isSrOrDecor(el) && el !== scope && el.id !== 'main' && !el.closest('.sd-crowd, .k-bg, .mc-bg')) {
          const er = el.getBoundingClientRect();
          if (er.width > 2 && er.height > 2 && er.right > docCw + 2) {
            const clip = clipBoxFor(el, sheet);
            const visRight = Math.min(er.right, clip.right);
            if (visRight > docCw + 2) {
              pushFinding(
                'RIGHT_OVERFLOW',
                compLabel(el),
                `Element extends past right edge (${Math.round(visRight)}px > ${docCw}px)`,
                { right: Math.round(visRight), vw: docCw, rectTop: Math.round(er.top) }
              );
            }
          }
        }

        // (6) TEXT_CLIP
        if (!isSrOrDecor(el) && (cs.overflowX === 'hidden' || cs.overflowX === 'clip')) {
          const hasDirectText = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 0)
            || (el.children.length <= 3 && el.textContent.trim().length > 0 && !el.querySelector('ul, ol, dl, section, article, div'));
          if (hasDirectText && el.clientWidth > 4 && el.clientHeight > 4 && el.scrollWidth > el.clientWidth + 1.5) {
            const txt = el.textContent.replace(/\s+/g, ' ').trim().slice(0, 50);
            const er = el.getBoundingClientRect();
            pushFinding(
              'TEXT_CLIP',
              compLabel(el),
              `Text clipped by overflow:${cs.overflowX} ("${txt}", scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth})`,
              { text: txt, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, textOverflow: cs.textOverflow, rectTop: Math.round(er.top) }
            );
          }
        }
      }

      if (el.tagName !== 'IMG' && !el.matches('.np-head, .np-bar, .np-scrim')) {
        const bgA = parseRgbaAlpha(cs.backgroundColor);
        const hasPaint = bgA > 0.08 || (cs.backgroundImage && cs.backgroundImage !== 'none') || el.tagName === 'SVG';
        const hasDirectTxt = !isSrOrDecor(el) && [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 0);
        if (hasPaint || hasDirectTxt) {
          const r = el.getBoundingClientRect();
          if (r.width > 2 && r.height > 2) {
            overlayCandidates.push({ el, r, hasPaint });
          }
        }
      }
      if (!inScope) continue;

      // (4) LONE_ROW_ITEM (Sim's Rule 13)
      const disp = cs.display;
      const isGrid = disp === 'grid' || disp === 'inline-grid';
      const isFlexWrap = (disp === 'flex' || disp === 'inline-flex') && cs.flexWrap !== 'nowrap';
      if ((isGrid || isFlexWrap) && !el.matches('button, a, label, summary, .sds-herd, .sdh-crowd, .npbands')) {
        if (el.matches('.ed-tys, .ms-tyr > div, .pk-tyr > div, .ty, .ms-ty')) continue;
        const kids = [...el.children].filter(k => {
          if (!isVisibleEl(k)) return false;
          const kp = getComputedStyle(k).position;
          if (kp === 'absolute' || kp === 'fixed') return false;
          const kr = k.getBoundingClientRect();
          return kr.width > 4 && kr.height > 4;
        });
        if (kids.length >= 3) {
          const rows = [];
          for (const k of kids) {
            const kr = k.getBoundingClientRect();
            const row = rows.find(R => Math.min(kr.bottom, R.maxBottom) - Math.max(kr.top, R.minTop) > 4);
            if (!row) {
              rows.push({ minTop: kr.top, maxBottom: kr.bottom, items: [{ el: k, r: kr }] });
            } else {
              row.minTop = Math.min(row.minTop, kr.top);
              row.maxBottom = Math.max(row.maxBottom, kr.bottom);
              row.items.push({ el: k, r: kr });
            }
          }
          if (rows.length >= 2) {
            const prev = rows[rows.length - 2];
            const last = rows[rows.length - 1];
            const elRect = el.getBoundingClientRect();
            const innerW = elRect.width - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
            const loneItem = last.items[0];
            const isFullSpan = last.items.length === 1 && loneItem.r.width >= innerW * 0.76;
            const isMultiBtnGroup = last.items.length === 1 && loneItem.el.querySelectorAll('button, a').length >= 2;
            const belowPrevRow = loneItem.r.top >= prev.maxBottom - 4;
            const isActionBar = el.matches('[class*="acts"], .ms-go, .sh-links');
            if (!isFullSpan && !isMultiBtnGroup && belowPrevRow && last.items.length === 1 && (prev.items.length >= 3 || (isActionBar && prev.items.length >= 2))) {
              const loneTxt = loneItem.el.textContent.replace(/\s+/g, ' ').trim().slice(0, 36) || loneItem.el.getAttribute('aria-label') || loneItem.el.tagName;
              const counts = rows.map(r => r.items.length).join('+');
              pushFinding(
                'LONE_ROW_ITEM',
                compLabel(el),
                `Row pattern [${counts}]: lone "${loneTxt}" on last row beneath ${prev.items.length}-item row`,
                { pattern: counts, lone: loneTxt, prevCount: prev.items.length, rectTop: Math.round(loneItem.r.top) }
              );
            }
          }
        }
      }
    }

    // (5) SPRITE_COVERED (>25% of sprite opaque pixels covered by another painted/text element)
    const spriteImgs = scopeImgs.filter(img => {
      if (!isVisibleEl(img) || !img.complete || img.naturalWidth === 0) return false;
      const src = img.getAttribute('src') || '';
      if (src.startsWith('data:')) return false;
      if (img.closest('.sd-crowd, .sdh-crowd, .sds-herd, .sdt-art, .k-bg, .mc-bg')) return false;
      return true;
    });

    const suspectSprites = [];
    for (const img of spriteImgs) {
      const ir = img.getBoundingClientRect();
      if (ir.width < 12 || ir.height < 12) continue;
      const cands = overlayCandidates.filter(c => {
        if (c.el === img || c.el.contains(img) || img.contains(c.el)) return false;
        if (c.el.matches('.sds-beam, .sds-ring, .sdh-haze')) return false;
        const ox = Math.min(ir.right, c.r.right) - Math.max(ir.left, c.r.left);
        const oy = Math.min(ir.bottom, c.r.bottom) - Math.max(ir.top, c.r.top);
        return ox > 2 && oy > 2;
      });
      if (!cands.length) continue;

      const pts = getOpaqueSamplePoints(img);
      let candidateHitCount = 0;
      for (const [u, v] of pts) {
        const px = ir.left + u * ir.width;
        const py = ir.top + v * ir.height;
        if (cands.some(c => px >= c.r.left && px <= c.r.right && py >= c.r.top && py <= c.r.bottom)) {
          candidateHitCount++;
        }
      }
      if (candidateHitCount / pts.length > 0.25) {
        suspectSprites.push({ img, ir, pts });
      }
    }

    if (suspectSprites.length > 0) {
      const prevScroll = sheet ? sheet.scrollTop : window.scrollY;
      const peStyle = document.createElement('style');
      peStyle.textContent = '*, *::before, *::after { pointer-events: auto !important; }';
      document.head.appendChild(peStyle);
      try {
        for (const { img, ir, pts } of suspectSprites) {
          let curIr = img.getBoundingClientRect();
          if (curIr.top < 64 || curIr.bottom > vh - 64) {
            if (sheet) {
              sheet.scrollTop = Math.max(0, sheet.scrollTop + curIr.top - vh * 0.35);
            } else {
              window.scrollTo(0, Math.max(0, window.scrollY + curIr.top - vh * 0.35));
            }
            curIr = img.getBoundingClientRect();
          }
          let covered = 0;
          let coverEl = null;
          for (const [u, v] of pts) {
            const px = curIr.left + u * curIr.width;
            const py = curIr.top + v * curIr.height;
            if (px < 0 || px >= vw || py < 0 || py >= vh) continue;
            const stack = document.elementsFromPoint(px, py);
            const imgIdx = stack.indexOf(img);
            if (imgIdx <= 0) continue;
            for (let s = 0; s < imgIdx; s++) {
              const topEl = stack[s];
              if (topEl.contains(img)) continue;
              if (topEl.closest('.np-head, .np-bar') || topEl.matches('.sds-beam, .sds-ring, .sdh-haze')) continue;
              const tcs = getComputedStyle(topEl);
              const bgA = parseRgbaAlpha(tcs.backgroundColor);
              const painted = bgA > 0.08 || (tcs.backgroundImage && tcs.backgroundImage !== 'none') || topEl.tagName === 'SVG'
                || [...topEl.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 0);
              if (painted) {
                covered++;
                if (!coverEl) coverEl = topEl;
                break;
              }
            }
          }
          const pct = Math.round((covered / pts.length) * 100);
          if (pct > 25) {
            const coverTxt = coverEl ? (coverEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 28) || compLabel(coverEl)) : 'overlay';
            pushFinding(
              'SPRITE_COVERED',
              compLabel(img),
              `Sprite (${(img.getAttribute('src') || '').split('/').pop()}) covered ${pct}% by "${coverTxt}"`,
              { pct, cover: coverTxt, src: img.getAttribute('src'), rectTop: Math.round(ir.top) }
            );
          }
        }
      } finally {
        peStyle.remove();
        if (sheet) sheet.scrollTop = prevScroll;
        else if (window.scrollY !== prevScroll) window.scrollTo(0, prevScroll);
      }
    }

    return {
      setup: {
        loadedFonts,
        scopeImgsLoaded: countLoaded(scopeImgs),
        scopeImgsTotal: scopeImgs.length,
        artLoaded: countLoaded(artImgs),
        artTotal: artImgs.length,
        docArtLoaded: countLoaded(docArtImgs),
        docArtTotal: docArtImgs.length,
        wordsMeasured,
        elementsMeasured,
        spritesMeasured: spriteImgs.length,
      },
      findings,
    };
  }

  return { measure, ensureAssetsReady };
}

const BROWSER_AUDIT_INIT = `window.__RTB = (${browserAuditFactory.toString()})();`;

async function waitForPageHydrated(page) {
  await page.waitForFunction(
    () => window.V2 && V2._dataOk && !V2.prePend && !document.querySelector('#main .np-loading'),
    { timeout: 12000 }
  );
  await page.evaluate(() => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()));
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
}

async function runSelfTest(baseUrl) {
  console.log('\n=== SELF-TEST: Proving all 7 detectors + setup gate fail when broken ===');
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 820, height: 900 } });
  await context.addInitScript(SEED_STATE_SCRIPT);
  await context.addInitScript(BROWSER_AUDIT_INIT);
  const page = await context.newPage();
  const netErrors = [];
  page.on('pageerror', e => netErrors.push(`pageerror: ${e.message}`));
  page.on('response', r => { if (r.status() >= 400) netErrors.push(`HTTP ${r.status()} ${r.url()}`); });

  await page.goto(`${baseUrl}/dist/v2.html#home`, { waitUntil: 'domcontentloaded' });
  await waitForPageHydrated(page);
  const base = await page.evaluate(() => window.__RTB.measure());
  console.log(
    `[self-test setup] home: sprites=${base.setup.artLoaded}/${base.setup.artTotal} ` +
    `fonts=[${base.setup.loadedFonts.join(', ')}] ` +
    `measured=${base.setup.elementsMeasured} els / ${base.setup.wordsMeasured} words`
  );
  if (!base.setup.loadedFonts.includes('Instrument Sans') || !base.setup.loadedFonts.includes('Unbounded')) {
    throw new Error(`Self-test setup failed: missing required fonts: ${base.setup.loadedFonts.join(', ')}`);
  }
  if (base.setup.artLoaded === 0 || base.setup.elementsMeasured === 0) {
    throw new Error('Self-test setup failed: 0 sprites or 0 measured');
  }

  const cases = [
    {
      id: '(1) MID_WORD_BREAK',
      detector: 'MID_WORD_BREAK',
      inject: () => {
        const d = document.createElement('div');
        d.id = 'rtb-bad-1';
        d.style.cssText = 'width:52px;font:700 20px Unbounded,sans-serif;word-break:break-all;';
        d.textContent = 'Leftovers';
        document.getElementById('main').prepend(d);
      },
      cleanup: () => document.getElementById('rtb-bad-1')?.remove(),
    },
    {
      id: '(2) TEXT_OVERLAP',
      detector: 'TEXT_OVERLAP',
      inject: () => {
        const d = document.createElement('div');
        d.id = 'rtb-bad-2';
        d.innerHTML = '<span style="display:inline-block;font-size:18px">Garchomp</span><span style="display:inline-block;font-size:18px;margin-left:-42px">48.2%</span>';
        document.getElementById('main').prepend(d);
      },
      cleanup: () => document.getElementById('rtb-bad-2')?.remove(),
    },
    {
      id: '(3) RIGHT_OVERFLOW',
      detector: 'RIGHT_OVERFLOW',
      inject: () => {
        const d = document.createElement('div');
        d.id = 'rtb-bad-3';
        d.style.cssText = 'width:3200px;height:24px;background:rgba(255,0,0,0.2)';
        d.textContent = 'Overflowing element';
        document.getElementById('main').prepend(d);
      },
      cleanup: () => document.getElementById('rtb-bad-3')?.remove(),
    },
    {
      id: '(4) LONE_ROW_ITEM',
      detector: 'LONE_ROW_ITEM',
      inject: () => {
        const d = document.createElement('div');
        d.id = 'rtb-bad-4';
        d.className = 'tm-acts';
        d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;width:360px;';
        d.innerHTML = ['One', 'Two', 'Three', 'LoneBtn'].map(t => `<button type="button" style="width:105px;height:36px">${t}</button>`).join('');
        document.getElementById('main').prepend(d);
      },
      cleanup: () => document.getElementById('rtb-bad-4')?.remove(),
    },
    {
      id: '(5) SPRITE_COVERED',
      detector: 'SPRITE_COVERED',
      inject: () => {
        const img = [...document.querySelectorAll('#main img:not([src^="data:"])')].find(
          x => !x.closest('.sd-crowd, .sdh-crowd, .sds-herd, .sdt-art, .k-bg, .mc-bg') && x.getBoundingClientRect().width > 28
        );
        const r = img.getBoundingClientRect();
        const badge = document.createElement('div');
        badge.id = 'rtb-bad-5';
        badge.textContent = 'MEGA';
        badge.style.cssText = `position:absolute;left:${window.scrollX + r.left}px;top:${window.scrollY + r.top}px;width:${r.width}px;height:${Math.round(r.height * 0.8)}px;background:#e8364f;color:#fff;z-index:9999;`;
        document.body.appendChild(badge);
      },
      cleanup: () => document.getElementById('rtb-bad-5')?.remove(),
    },
    {
      id: '(6) TEXT_CLIP',
      detector: 'TEXT_CLIP',
      inject: () => {
        const d = document.createElement('div');
        d.id = 'rtb-bad-6';
        d.style.cssText = 'width:60px;overflow:hidden;white-space:nowrap;font-size:18px;';
        d.textContent = 'Supercalifragilistic clipped label';
        document.getElementById('main').prepend(d);
      },
      cleanup: () => document.getElementById('rtb-bad-6')?.remove(),
    },
    {
      id: '(7) PAGE_OR_NET_ERROR',
      detector: 'PAGE_OR_NET_ERROR',
      inject: async () => {
        const img = document.createElement('img');
        img.id = 'rtb-bad-7';
        img.src = '/dist/missing-deliberate-404-sprite.webp';
        img.width = 48;
        img.height = 48;
        document.getElementById('main').prepend(img);
        await new Promise(r => setTimeout(r, 120));
      },
      cleanup: () => document.getElementById('rtb-bad-7')?.remove(),
    },
  ];

  let passedAll = true;
  for (const c of cases) {
    netErrors.length = 0;
    await page.evaluate(c.inject);
    const res = await page.evaluate(() => window.__RTB.measure());
    const combined = [
      ...res.findings,
      ...netErrors.map(msg => ({ detector: 'PAGE_OR_NET_ERROR', component: 'network', summary: msg })),
    ];
    const hit = combined.find(f => f.detector === c.detector);
    await page.evaluate(c.cleanup);
    if (hit) {
      console.log(`  PASS ${c.id}: caught -> ${hit.summary}`);
    } else {
      console.error(`  FAIL ${c.id}: detector ${c.detector} did NOT fire!`);
      passedAll = false;
    }
  }

  await browser.close();
  if (!passedAll) {
    console.error('SELF-TEST FAILED: one or more detectors failed to fire.');
    process.exit(1);
  }
  console.log('=== SELF-TEST PASSED: 7/7 detectors verified able to fail ===\n');
}

const BREAKPOINTS = [360, 430, 600, 700, 900, 1100, 1280];
function crossesBreakpoint(prevW, nextW) {
  if (!prevW) return true;
  const lo = Math.min(prevW, nextW), hi = Math.max(prevW, nextW);
  return BREAKPOINTS.some(bp => lo < bp && hi >= bp);
}

async function sweepSession({ browserObj, browserName, baseUrl, view, theme, widths, height, dpr, shotsDir }) {
  const context = await browserObj.newContext({
    viewport: { width: widths[0], height },
    deviceScaleFactor: dpr,
    colorScheme: theme === 'night' ? 'dark' : 'light',
    reducedMotion: 'reduce',
  });
  await context.addInitScript(SEED_STATE_SCRIPT);
  await context.addInitScript(
    `try { localStorage.setItem('np2.theme', ${JSON.stringify(theme)}); } catch (e) {}`
  );
  await context.addInitScript(BROWSER_AUDIT_INIT);

  const page = await context.newPage();
  const runtimeErrors = [];
  page.on('pageerror', e => runtimeErrors.push(`pageerror: ${e.message}`));
  page.on('console', m => {
    if (m.type() === 'error') runtimeErrors.push(`console.error: ${m.text()}`);
  });
  page.on('requestfailed', req => {
    const err = req.failure()?.errorText || 'failed';
    if (!err.includes('ERR_ABORTED')) runtimeErrors.push(`requestfailed: ${req.url()} (${err})`);
  });
  page.on('response', res => {
    if (res.status() >= 400) runtimeErrors.push(`HTTP ${res.status()}: ${res.url()}`);
  });

  await page.goto(`${baseUrl}/dist/v2.html${view.hash}`, { waitUntil: 'domcontentloaded' });
  await waitForPageHydrated(page);
  await page.evaluate(t => {
    document.documentElement.dataset.theme = t;
    if (window.V2 && V2.redraw) V2.redraw();
  }, theme);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  if (view.waitExtra) await view.waitExtra(page);
  if (view.openFn) await view.openFn(page);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  // Verify mandatory setup BEFORE sweeping
  const initCheck = await page.evaluate(() => window.__RTB.measure());
  const st = initCheck.setup;
  const spriteLoaded = view.expectArt ? st.artLoaded : st.docArtLoaded || st.scopeImgsLoaded;
  const spriteTotal = view.expectArt ? st.artTotal : st.docArtTotal || st.scopeImgsTotal;
  const totalMeasured = st.elementsMeasured + st.wordsMeasured + st.spritesMeasured;

  console.log(
    `[setup] ${browserName} dpr=${dpr} ${theme} h=${height} ${view.id}: ` +
    `sprites=${spriteLoaded}/${spriteTotal} (docArt=${st.docArtLoaded}/${st.docArtTotal}) ` +
    `fonts=[${st.loadedFonts.join(', ')}] measured=${totalMeasured} (els=${st.elementsMeasured}, words=${st.wordsMeasured}, sprites=${st.spritesMeasured})`
  );

  const hasFonts = st.loadedFonts.includes('Instrument Sans') && st.loadedFonts.includes('Unbounded');
  const spritesOk = spriteLoaded > 0 && spriteLoaded === spriteTotal;
  if (!hasFonts || !spritesOk || totalMeasured === 0) {
    await context.close();
    throw new Error(
      `FAILED SETUP on ${view.id} (${browserName} ${theme}): ` +
      `sprites=${spriteLoaded}/${spriteTotal}, fonts=[${st.loadedFonts.join(', ')}], measured=${totalMeasured}`
    );
  }

  const sessionFindings = [];
  let prevW = null;

  for (const w of widths) {
    runtimeErrors.length = 0;
    const crossedBp = crossesBreakpoint(prevW, w);
    if (prevW !== w) {
      await page.setViewportSize({ width: w, height });
      const needLongWait = view.debounceResize || crossedBp;
      if (needLongWait) {
        await page.waitForTimeout(160);
        if (view.waitExtra) await view.waitExtra(page);
      } else if (browserName === 'webkit') {
        await page.evaluate(() => {
          void document.body.offsetWidth;
          return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
      } else {
        await page.evaluate(() => new Promise(r => requestAnimationFrame(r)));
      }
    }
    prevW = w;

    const res = await page.evaluate(skip => window.__RTB.measure({ skipAssetWait: skip }), !crossedBp);
    const allF = [
      ...res.findings,
      ...runtimeErrors.map(msg => ({ detector: 'PAGE_OR_NET_ERROR', component: 'runtime', summary: msg, detail: {} })),
    ];

    for (const f of allF) {
      sessionFindings.push({
        browser: browserName,
        dpr,
        theme,
        height,
        width: w,
        view: view.id,
        viewLabel: view.label,
        detector: f.detector,
        component: f.component,
        summary: f.summary,
        detail: f.detail || {},
      });
    }
  }

  // Optional: take screenshot at worst width per (detector, component) in this session if shotsDir given
  if (shotsDir && sessionFindings.length > 0) {
    fs.mkdirSync(shotsDir, { recursive: true });
    const byComp = new Map();
    for (const f of sessionFindings) {
      const k = `${f.detector}__${f.component}`;
      if (!byComp.has(k)) byComp.set(k, []);
      byComp.get(k).push(f);
    }
    for (const [k, list] of byComp.entries()) {
      // Pick middle/worst width in Sim's 700-860 split-screen band first if present, else first width
      const inSplit = list.filter(x => x.width >= 700 && x.width <= 860);
      const pick = (inSplit.length ? inSplit[Math.floor(inSplit.length / 2)] : list[Math.floor(list.length / 2)]);
      const safeName = `${view.id}_${browserName}_${theme}_dpr${dpr}_h${height}_w${pick.width}_${k.replace(/[^a-zA-Z0-9_-]+/g, '-')}`.slice(0, 110) + '.png';
      const shotPath = path.join(shotsDir, safeName);
      if (!fs.existsSync(shotPath)) {
        await page.setViewportSize({ width: pick.width, height });
        await page.waitForTimeout(180);
        if (pick.detail && pick.detail.rectTop != null && (pick.detail.rectTop > height - 120 || pick.detail.rectTop < 40)) {
          await page.evaluate(({ y, h }) => {
            const sh = document.querySelector('.np-sheet');
            if (sh) sh.scrollTop = Math.max(0, sh.scrollTop + y - h * 0.35);
            else window.scrollTo(0, Math.max(0, y - h * 0.35));
          }, { y: pick.detail.rectTop, h: height });
          await page.waitForTimeout(60);
        }
        await page.screenshot({ path: shotPath, fullPage: false });
        pick.screenshot = shotPath;
      }
    }
  }

  await context.close();
  return {
    view: view.id,
    browser: browserName,
    theme,
    height,
    dpr,
    widthsCount: widths.length,
    setup: st,
    findings: sessionFindings,
  };
}

function buildSweepTasks(args) {
  const selectedViews = args.views
    ? ALL_VIEWS.filter(v => args.views.includes(v.id))
    : ALL_VIEWS;
  if (!selectedViews.length) {
    throw new Error(`No matching views for --views=${args.views}`);
  }

  const rangeWidths = [];
  for (let w = args.minW; w <= args.maxW; w += args.stepW) rangeWidths.push(w);
  const crWidths = args.widths || rangeWidths;
  const wkWidths = args.widths || [360, 390, 430, 700, 760, 820, 1024, 1180, 1366];
  const dpr2Widths = [390, 760, 1440];
  const extraHeightViews = ['home', 'team', 'battle', 'usage', 'saved-teams', 'item-leftovers', 'mon-charizard-mega-y'];

  const tasks = [];
  if (args.preset === 'custom') {
    for (const theme of args.themes) {
      for (const view of selectedViews) {
        tasks.push({ browserName: args.browser, view, theme, widths: crWidths, height: args.height, dpr: args.dpr });
      }
    }
    return tasks;
  }

  // Full S13 matrix (or presets)
  if (args.preset === 'full' || args.preset === 'cr-900') {
    for (const theme of args.themes) {
      for (const view of selectedViews) {
        tasks.push({ browserName: 'chromium', view, theme, widths: crWidths, height: 900, dpr: 1 });
      }
    }
  }
  if (args.preset === 'full' || args.preset === 'cr-heights') {
    const hViews = selectedViews.filter(v => args.views ? true : extraHeightViews.includes(v.id));
    for (const h of [700, 1100]) {
      for (const theme of args.themes) {
        for (const view of hViews) {
          tasks.push({ browserName: 'chromium', view, theme, widths: [360, 390, 700, 760, 820, 1024, 1280, 1440], height: h, dpr: 1 });
        }
      }
    }
  }
  if (args.preset === 'full' || args.preset === 'cr-dpr2') {
    for (const theme of args.themes) {
      for (const view of selectedViews) {
        tasks.push({ browserName: 'chromium', view, theme, widths: dpr2Widths, height: 900, dpr: 2 });
      }
    }
  }
  if (args.preset === 'full' || args.preset === 'webkit') {
    for (const theme of args.themes) {
      for (const view of selectedViews) {
        tasks.push({ browserName: 'webkit', view, theme, widths: wkWidths, height: 900, dpr: 1 });
      }
    }
  }
  return tasks;
}

function summarizeByComponent(allFindings) {
  const groups = new Map();
  for (const f of allFindings) {
    const key = `${f.detector} | ${f.view} | ${f.component} | ${f.summary.replace(/\d+(\.\d+)?px/g, 'Npx')}`;
    if (!groups.has(key)) {
      groups.set(key, {
        detector: f.detector,
        view: f.view,
        viewLabel: f.viewLabel,
        component: f.component,
        sampleSummary: f.summary,
        widths: new Set(),
        browsers: new Set(),
        themes: new Set(),
        dprs: new Set(),
        heights: new Set(),
        screenshots: [],
      });
    }
    const g = groups.get(key);
    g.widths.add(f.width);
    g.browsers.add(f.browser);
    g.themes.add(f.theme);
    g.dprs.add(f.dpr);
    g.heights.add(f.height);
    if (f.screenshot) g.screenshots.push(f.screenshot);
  }
  return [...groups.values()].map(g => {
    const ws = [...g.widths].sort((a, b) => a - b);
    return {
      detector: g.detector,
      view: g.view,
      viewLabel: g.viewLabel,
      component: g.component,
      summary: g.sampleSummary,
      minWidth: ws[0],
      maxWidth: ws[ws.length - 1],
      widths: ws,
      browsers: [...g.browsers],
      themes: [...g.themes],
      dprs: [...g.dprs],
      heights: [...g.heights],
      screenshot: g.screenshots[0] || null,
    };
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const appDir = path.join(args.repoDir, 'app');
  const distHtml = path.join(appDir, 'dist', 'v2.html');
  if (!args.noBuild) {
    buildWithTodayData(args.repoDir);
  } else if (!fs.existsSync(distHtml)) {
    buildWithTodayData(args.repoDir);
  }

  const srv = await startAppServer(appDir);
  const baseUrl = `http://127.0.0.1:${srv.port}`;
  console.log(`[server] Serving ${appDir} at ${baseUrl}/dist/v2.html`);

  try {
    if (args.selfTest) {
      await runSelfTest(baseUrl);
      return;
    }

    const tasks = buildSweepTasks(args);
    console.log(`[plan] Running ${tasks.length} view-sessions with workers=${args.workers} ...`);

    const browsers = {};
    const getBrowser = async name => {
      if (!browsers[name]) {
        browsers[name] = await (name === 'webkit' ? webkit : chromium).launch();
      }
      return browsers[name];
    };

    const results = [];
    const saveOut = () => {
      if (!args.outJson) return;
      const af = results.flatMap(r => r.findings);
      fs.mkdirSync(path.dirname(args.outJson), { recursive: true });
      fs.writeFileSync(args.outJson, JSON.stringify({ sessions: results.length, grouped: summarizeByComponent(af), allFindings: af }, null, 2));
    };
    let cursor = 0;
    const workerFn = async () => {
      while (cursor < tasks.length) {
        const idx = cursor++;
        const t = tasks[idx];
        const br = await getBrowser(t.browserName);
        const res = await sweepSession({
          browserObj: br,
          browserName: t.browserName,
          baseUrl,
          view: t.view,
          theme: t.theme,
          widths: t.widths,
          height: t.height,
          dpr: t.dpr,
          shotsDir: args.shotsDir,
        });
        results.push(res);
        saveOut();
        console.log(
          `[done ${results.length}/${tasks.length}] ${t.browserName} dpr=${t.dpr} h=${t.height} ${t.theme} ${t.view.id}: ` +
          `${t.widths.length} widths checked, ${res.findings.length} raw findings`
        );
        for (const f of res.findings.slice(0, 6)) {
          console.log(`   -> [${f.detector}] w=${f.width} ${f.view} (${f.component}): ${f.summary}`);
        }
        if (res.findings.length > 6) {
          console.log(`   -> ... and ${res.findings.length - 6} more raw width hits on ${t.view.id}`);
        }
      }
    };

    await Promise.all(Array.from({ length: Math.min(args.workers, tasks.length) }, () => workerFn()));
    for (const br of Object.values(browsers)) await br.close();

    const allFindings = results.flatMap(r => r.findings);
    const grouped = summarizeByComponent(allFindings);

    console.log(`\n=== SUMMARY ===`);
    console.log(`Sessions checked: ${results.length}`);
    console.log(`Total viewport checks: ${results.reduce((s, r) => s + r.widthsCount, 0)}`);
    console.log(`Raw width findings: ${allFindings.length}`);
    console.log(`Distinct component findings: ${grouped.length}`);
    for (const g of grouped) {
      console.log(
        `  [${g.detector}] ${g.view} :: ${g.component} (${g.minWidth}..${g.maxWidth}px, ${g.widths.length} widths, ` +
        `${g.browsers.join('+')} ${g.themes.join('/')}): ${g.summary}`
      );
    }

    if (args.outJson) {
      fs.mkdirSync(path.dirname(args.outJson), { recursive: true });
      fs.writeFileSync(args.outJson, JSON.stringify({ sessions: results.length, grouped, allFindings }, null, 2));
      console.log(`[saved] Wrote ${args.outJson}`);
    }

    if (allFindings.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await srv.close();
  }
}

main()
  .then(() => process.exit(process.exitCode || 0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
