// Permanent regression test for the Claude artifact host wrapper bug (Nov 27, Job M8).
// The Claude host wraps index.html in an unlayered <style> block (docs/maggi/files/host-wrapper-head.html on alt/maggi-jobs).
// Because NastyPlot's CSS lives in @layer, unlayered host styles win unless app/build.mjs emits its unlayered revert-layer block.
// Compares unwrapped vs host-wrapped dist/v2.html at 390x844 and 1440x900, light and dark:
//   - computed body background-color, color, font-family, font-size
//   - computed :root color-scheme, padding-top, padding-bottom
//   - full-page screenshot byte-for-byte PNG match (same Chromium renderer, reducedMotion: 'reduce')
// Before each shot every image is made eager, loaded and decoded, fonts ready, two frames painted (Job NN: async-decoded sprites
// below the fold under a drop-shadow differed by timing when art was present; 3 of 10 runs failed before, 0 of 10 after).
// The sprites are linked from app/src/v2/art(-s) beside PAGE when missing; any broken image (naturalWidth 0) at shot time fails.
// Each viewport gets up to 6 fresh pairs; it fails only if NO picture of the plain page is byte-identical to ANY picture of the
// wrapped page (Dec 22: Chromium paints a sprite in one of a few exact states per load, and on GitHub three pairs in a row landed
// on different states). The extra tries are for sprite pixels
// only: two pairs that differ in anything else (size, image boxes, pixels outside images, styles, errors) fail. Every state is printed.
// Dec 1: an attempt whose only differences are small (maxDelta <= 32, <= 0.1%) and all inside identical image boxes counts as
// renderer noise (two-state sprite painting that no Chromium flag removed); it is printed as a NOTE every time.
// Fails on any style difference, and on a screenshot difference that repeats.
// Usage: node experiments/host-wrapper-test.mjs  (or PAGE=app/dist/v2.html node experiments/host-wrapper-test.mjs)
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.resolve(ROOT, process.env.PAGE || 'app/dist/v2.html');

// Exact host wrapper head from docs/maggi/files/host-wrapper-head.html (alt/maggi-jobs).
const HOST_HEAD = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>';

if (!process.env.PAGE || !fs.existsSync(PAGE)) {
  const b = spawnSync(process.execPath, [path.join(ROOT, 'app/build.mjs'), '--v2', '--preview-data'], {cwd: ROOT, encoding: 'utf8'});
  if (b.status !== 0) { console.error('host-wrapper-test: build failed:\n' + (b.stderr || b.stdout)); process.exit(1); }
}
// The sprites must really be on the page (Job NN): the build without --art points at art/ and art-s/ beside the page, which CI
// does not have, so every sprite was a broken image and the host's img{max-width:100%} was never tested. Link the source art
// next to PAGE when it is missing (as podium-cover-test.mjs does); a broken image at shot time fails the test below.
for (const dir of ['art', 'art-s']) {
  const dst = path.join(path.dirname(PAGE), dir), src = path.join(ROOT, 'app/src/v2', dir);
  if (!fs.existsSync(dst) && fs.existsSync(src)) { try { fs.symlinkSync(src, dst); } catch (e) {} }
}

const WRAPPED = path.join(path.dirname(PAGE), 'v2-host-wrapped.html');
fs.writeFileSync(WRAPPED, HOST_HEAD + fs.readFileSync(PAGE, 'utf8') + '</body></html>', 'utf8');

let fails = 0, passes = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

const CASES = [
  {w: 390, h: 844, theme: 'day', scheme: 'light'},
  {w: 390, h: 844, theme: 'night', scheme: 'dark'},
  {w: 1440, h: 900, theme: 'day', scheme: 'light'},
  {w: 1440, h: 900, theme: 'night', scheme: 'dark'},
];

const readStyles = () => {
  const bs = getComputedStyle(document.body);
  const rs = getComputedStyle(document.documentElement);
  return {
    bodyBg: bs.backgroundColor,
    bodyColor: bs.color,
    bodyFont: bs.fontFamily,
    bodySize: bs.fontSize,
    rootScheme: rs.colorScheme,
    rootPadTop: rs.paddingTop,
    rootPadBot: rs.paddingBottom,
  };
};

const b = await chromium.launch();
try {
  const capture = async (file, {w, h, theme, scheme}) => {
    const ctx = await b.newContext({
      viewport: {width: w, height: h},
      isMobile: w < 700,
      hasTouch: w < 700,
      colorScheme: scheme,
      reducedMotion: 'reduce',
    });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    await p.addInitScript(th => {
      try {
        localStorage.setItem('np2.theme', th);
        localStorage.setItem('cc2.theme', JSON.stringify(th === 'night' ? 'dark' : 'light'));
      } catch (e) {}
    }, theme);
    await p.goto('file://' + file + '#home', {timeout: 60000});
    await p.waitForTimeout(2500);
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForTimeout(300);
    // Settle every image before the shot (Job NN, Nov 27): Home's sprites are loading="lazy" decoding="async", and a full-page
    // screenshot grows the viewport to the whole page, so below-the-fold sprites started loading DURING the capture and were
    // drawn (or not) by timing, which made the two shots differ by a sprite's pixels. Both shots get the same treatment:
    // every lazy image is made eager, then we wait until every image is complete and decoded (repeating while the set changes),
    // fonts are ready, and two frames have painted.
    const settle = await p.evaluate(async () => {
      const frame = () => new Promise(r => requestAnimationFrame(() => r()));
      let rounds = 0, last = '';
      for (; rounds < 20; rounds++) {
        const imgs = [...document.images];
        imgs.forEach(i => { if (i.loading === 'lazy') i.loading = 'eager'; });
        await Promise.all(imgs.map(i => i.complete ? null : new Promise(r => { i.addEventListener('load', r, {once: true}); i.addEventListener('error', r, {once: true}); })));
        await Promise.all(imgs.map(i => i.naturalWidth ? i.decode().catch(() => {}) : null));
        if (document.fonts) await document.fonts.ready;
        await frame(); await frame();
        const now = [...document.images].map(i => (i.currentSrc || i.src) + (i.complete ? '' : '?')).join('|');
        if (now === last && [...document.images].every(i => i.complete)) break;
        last = now;
      }
      const all = [...document.images], broken = all.filter(i => i.complete && !i.naturalWidth);
      return {rounds, imgs: all.length, incomplete: all.filter(i => !i.complete).length,
        loaded: all.filter(i => i.naturalWidth).length, broken: broken.length, brokenSrc: broken.slice(0, 3).map(i => i.currentSrc || i.src || '(no src)')};
    });
    if (settle.incomplete) errs.push(`images never settled: ${settle.incomplete}/${settle.imgs} incomplete after ${settle.rounds} rounds`);
    if (settle.broken) errs.push(`${settle.broken}/${settle.imgs} images broken (naturalWidth 0) at shot time, e.g. ${settle.brokenSrc.join(', ')}`);
    if (!settle.loaded) errs.push('no image loaded at all');
    const styles = await p.evaluate(readStyles);
    // page-coordinate boxes of every drawn image, grown by 1px for resampling bleed (used only to place renderer noise, below)
    const imgBoxes = await p.evaluate(() => [...document.images].map(i => i.getBoundingClientRect()).filter(r => r.width && r.height)
      .map(r => [Math.floor(r.left + scrollX) - 1, Math.floor(r.top + scrollY) - 1, Math.ceil(r.right + scrollX) + 1, Math.ceil(r.bottom + scrollY) + 1]));
    // the first full-page capture rasterizes the off-screen part of the page; the second one is the one compared
    await p.screenshot({fullPage: true, animations: 'disabled'});
    const png = await p.screenshot({fullPage: true, animations: 'disabled'});
    await ctx.close();
    return {styles, png, errs, settle, imgBoxes};
  };

  const diffPngs = async (pngA, pngB, boxes) => {
    const p = await b.newPage();
    try {
      return await p.evaluate(async ([a64, b64, boxes]) => {
        const loadImg = s => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + s; });
        const [ia, ib] = await Promise.all([loadImg(a64), loadImg(b64)]);
        if (ia.width !== ib.width || ia.height !== ib.height) return {sizeDiff: `${ia.width}x${ia.height} vs ${ib.width}x${ib.height}`, diffPx: -1, totalPx: ia.width * ia.height};
        const W = ia.width, H = ia.height;
        const get = img => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, W, H).data; };
        const da = get(ia), db = get(ib);
        const inImg = new Uint8Array(W * H);
        for (const [x0, y0, x1, y1] of boxes) for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) inImg.fill(1, y * W + Math.max(0, x0), y * W + Math.min(W, x1));
        let diffPx = 0, maxDelta = 0, first = null, outsideImg = 0, firstOutside = null, x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let i = 0; i < da.length; i += 4) {
          const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3]));
          if (d > 0) {
            diffPx++;
            if (d > maxDelta) maxDelta = d;
            const px = i / 4, x = px % W, y = Math.floor(px / W);
            if (!first) first = {x, y, a: [da[i], da[i + 1], da[i + 2]], b: [db[i], db[i + 1], db[i + 2]]};
            if (!inImg[px]) { outsideImg++; if (!firstOutside) firstOutside = {x, y}; }
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
        return {w: W, h: H, diffPx, totalPx: W * H, pct: +(100 * diffPx / (W * H)).toFixed(4), maxDelta, first, outsideImg, firstOutside,
          bbox: diffPx ? `${x0},${y0}-${x1},${y1}` : ''};
      }, [pngA.toString('base64'), pngB.toString('base64'), boxes]);
    } finally { await p.close(); }
  };

  for (const c of CASES) {
    const label = `${c.w}x${c.h} ${c.scheme}`;
    // Up to 6 attempts, each a fresh unwrapped + wrapped pair held to 0 differing pixels (Job NN, Nov 27). Chromium itself sometimes
    // rasterizes a few sprites differently on a fresh load (measured: the UNWRAPPED page alone gave 2 different PNGs in 12 loads),
    // so one odd pair is renderer noise; a real wrapper difference repeats on every attempt and still fails. Every differing
    // attempt is printed, so the noise stays visible.
    // Dec 1 flake fix: Chromium paints a few sprites in one of two exact states per load (measured on the UNWRAPPED page alone,
    // fresh context each time: 390x844 light gave 2 different PNGs in 10 loads, 5/5 with --disable-checker-imaging; the states
    // differ by 2098-3913 px, maxDelta 21-26, only inside sprite boxes, e.g. sprite 10087 drawn at 36px and 143px on Home).
    // Neither --num-raster-threads=1 nor --disable-checker-imaging removed it, and on GitHub all 3 pairs sometimes landed on
    // different states. So an attempt also passes as RENDERER NOISE, printed every time, only when ALL of these hold:
    //   every image box is identical in both pages (any moved/resized/missing image = a real difference),
    //   every differing pixel lies inside an image box (a colour, font or layout change outside images fails),
    //   maxDelta <= 32 (a hidden or swapped image changes pixels by far more), and at most 0.1% of the page differs.
    const NOISE_MAX_DELTA = 32, NOISE_MAX_PCT = 0.1, TRIES = 6;
    const seen = {plain: [], wrapped: []}, sum = b => createHash('sha1').update(b).digest('hex').slice(0, 8);
    let match = '';
    let u, w, px, attempt = 0, tolerated = '';
    const noisy = [], real = []; // real: pairs that differ in more than sprite pixels; one odd load is forgiven, a second fails (Wren)
    while (attempt < TRIES) {
      attempt++;
      u = await capture(PAGE, c);
      w = await capture(WRAPPED, c);
      seen.plain.push(sum(u.png)); seen.wrapped.push(sum(w.png));
      px = Buffer.compare(u.png, w.png) === 0 ? {diffPx: 0, pct: 0, maxDelta: 0} : await diffPngs(u.png, w.png, u.imgBoxes);
      if (px.diffPx === 0) break;
      const sameBoxes = JSON.stringify(u.imgBoxes) === JSON.stringify(w.imgBoxes);
      const desc = px.sizeDiff || `${px.diffPx} px (${px.pct}%), maxDelta=${px.maxDelta}, ${px.outsideImg} outside image boxes${px.firstOutside ? ' e.g. ' + JSON.stringify(px.firstOutside) : ''}, bbox ${px.bbox}, image boxes ${sameBoxes ? 'identical' : 'DIFFER'}`;
      if (!px.sizeDiff && sameBoxes && px.outsideImg === 0 && px.maxDelta <= NOISE_MAX_DELTA && px.pct <= NOISE_MAX_PCT) {
        tolerated = `attempt ${attempt}: ${desc}`;
        console.log(`  NOTE  ${c.w}x${c.h} ${c.scheme} renderer noise tolerated (inside sprite boxes only): ${tolerated}`);
        break;
      }
      noisy.push(`attempt ${attempt}: ${desc}`);
      if (px.sizeDiff || !sameBoxes || px.outsideImg || JSON.stringify(u.styles) !== JSON.stringify(w.styles) || u.errs.length || w.errs.length) {
        real.push(attempt);
        if (real.length > 1) break;
      }
      match = seen.plain.find(h => seen.wrapped.includes(h)) || '';
      if (match) break;
    }
    const shotOk = real.length < 2 && (px.diffPx === 0 || !!tolerated || !!match), states = `plain ${seen.plain.join(' ')}; wrapped ${seen.wrapped.join(' ')}`;
    const styleDiffs = [];
    for (const k of Object.keys(u.styles)) {
      if (u.styles[k] !== w.styles[k]) styleDiffs.push(`${k}: unwrapped=${JSON.stringify(u.styles[k])} vs wrapped=${JSON.stringify(w.styles[k])}`);
    }
    ok(!u.errs.length && !w.errs.length && !styleDiffs.length,
      `${label} styles match (${styleDiffs.length ? styleDiffs.join('; ') : `bodyBg=${w.styles.bodyBg}, rootScheme=${w.styles.rootScheme}`}, images loaded ${u.settle.loaded}/${u.settle.imgs} and ${w.settle.loaded}/${w.settle.imgs}${u.errs.length || w.errs.length ? '; errs=' + [...u.errs, ...w.errs].join('|') : ''})`);
    ok(shotOk,
      `${label} full-page screenshot pixel-identical (${px.diffPx === 0 ? `${u.png.length} B, 0 differing pixels on attempt ${attempt}` : tolerated ? `only renderer noise inside sprite boxes on ${tolerated}` : match ? `a plain and a wrapped picture are byte-identical (${match}) after ${attempt} attempts; ${states}` : `${real.length > 1 ? `attempts ${real.join(' and ')} differ in more than sprite pixels` : `all ${attempt} attempts differ, no plain picture equals a wrapped one`} (${states}); last: ${px.sizeDiff || `${px.diffPx}/${px.totalPx} px (${px.pct}%), maxDelta=${px.maxDelta}, ${px.outsideImg} px outside image boxes, first=${JSON.stringify(px.first)}`}`}${noisy.length && shotOk ? `; differing attempts before: ${noisy.join('; ')}` : ''}${noisy.length && !shotOk ? `; every attempt: ${noisy.join('; ')}` : ''})`);
  }
} finally {
  await b.close();
  fs.rmSync(WRAPPED, {force: true});
}

console.log(fails ? `host-wrapper-test: ${fails} FAILED (${passes} passed)` : `host-wrapper-test: ALL ${passes} PASSED`);
process.exit(fails ? 1 : 0);
