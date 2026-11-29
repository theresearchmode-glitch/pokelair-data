// Fail-first test for Job 173 (Add to Home Screen): Web App Manifest, icons, head tags, and CSP.
// Checks:
//   1. site.webmanifest exists, parses as JSON, and has NastyPlot's required fields (id, name, short_name, start_url, scope, display, colours)
//   2. Every icon in site.webmanifest exists on disk with a valid PNG header matching its declared WxH sizes (192, 512, 512 maskable)
//   3. Every public HTML page links /site.webmanifest and carries apple-touch-icon, apple-mobile-web-app-* metas, viewport-fit=cover, and light/dark theme-color
//   4. _headers CSP allows manifest-src 'self'
//   5. public-site.mjs ALLOW regex accepts site.webmanifest
// Usage:
//   node experiments/home-screen-test.mjs              # builds app/dist (--public --no-static) unless NO_BUILD=1, then checks app/dist (or SITE_DIR)
//   node experiments/home-screen-test.mjs --self-test  # pure node-only proof: passes on valid fixture (with real brand-kit PNGs) and fails on every broken case
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const ROOT = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function readPngSize(filePath) {
  const b = fs.readFileSync(filePath);
  if (b.length < 24 || !b.subarray(0, 8).equals(PNG_SIG)) return null;
  return {w: b.readUInt32BE(16), h: b.readUInt32BE(20)};
}

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export function checkHomeScreen(siteDir) {
  const results = [];
  const ok = (c, m) => results.push({ok: Boolean(c), msg: m});

  // 1. site.webmanifest parses & required fields
  const mfPath = path.join(siteDir, 'site.webmanifest');
  let mf = null;
  try { mf = JSON.parse(fs.readFileSync(mfPath, 'utf8')); } catch (e) { mf = null; }
  ok(mf && typeof mf === 'object', `site.webmanifest exists and parses as JSON (${mfPath})`);

  if (mf) {
    ok(mf.id === '/' && mf.name === 'NastyPlot' && mf.short_name === 'NastyPlot' && mf.start_url === '/' && mf.scope === '/' && mf.display === 'standalone',
      `manifest fields valid (id=${mf.id}, name=${mf.name}, short_name=${mf.short_name}, start_url=${mf.start_url}, scope=${mf.scope}, display=${mf.display})`);
    ok(mf.background_color === '#FBFAF7' && mf.theme_color === '#FBFAF7',
      `manifest colours match tokens.css day --bg (#FBFAF7) (bg=${mf.background_color}, theme=${mf.theme_color})`);

    // 2. icons exist and PNG IHDR dimensions match declared sizes
    const icons = Array.isArray(mf.icons) ? mf.icons : [];
    const has192 = icons.some(i => i.src === '/icon-192.png' && i.sizes === '192x192');
    const has512 = icons.some(i => i.src === '/icon-512.png' && i.sizes === '512x512');
    const hasMask = icons.some(i => i.src === '/icon-512-maskable.png' && i.sizes === '512x512' && /\bmaskable\b/.test(String(i.purpose || '')));
    ok(has192 && has512 && hasMask,
      `manifest lists 192, 512, and 512 maskable icons (192=${has192}, 512=${has512}, maskable=${hasMask})`);

    const badIcons = [];
    for (const ic of icons) {
      const rel = String(ic.src || '').replace(/^\//, '');
      const full = path.join(siteDir, rel);
      if (!rel || !fs.existsSync(full)) { badIcons.push(`${ic.src}: missing`); continue; }
      const dim = readPngSize(full);
      const want = String(ic.sizes || '');
      if (!dim) { badIcons.push(`${ic.src}: not a valid PNG`); continue; }
      if (`${dim.w}x${dim.h}` !== want) badIcons.push(`${ic.src}: PNG is ${dim.w}x${dim.h}, manifest says ${want}`);
    }
    ok(icons.length >= 3 && badIcons.length === 0,
      `all ${icons.length} manifest icons exist with matching PNG header sizes${badIcons.length ? ' (' + badIcons.join('; ') + ')' : ''}`);
  } else {
    ok(false, 'manifest fields valid (skipped: manifest missing/unparseable)');
    ok(false, 'manifest colours valid (skipped)');
    ok(false, 'manifest icon list valid (skipped)');
    ok(false, 'manifest icon PNG headers valid (skipped)');
  }

  // 3. Every public HTML page links site.webmanifest and has Apple + theme-color + viewport-fit=cover tags
  const htmls = walkHtml(siteDir);
  const missingManifest = [], missingMeta = [];
  for (const f of htmls) {
    const h = fs.readFileSync(f, 'utf8'), rel = path.relative(siteDir, f);
    if (!/<link\s+rel="manifest"\s+href="\/site\.webmanifest"/.test(h)) missingManifest.push(rel);
    const need = [
      ['viewport-fit=cover', /viewport-fit=cover/],
      ['apple-touch-icon', /<link\s+rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png"/],
      ['apple-mobile-web-app-capable', /<meta\s+name="apple-mobile-web-app-capable"\s+content="yes"/],
      ['apple-mobile-web-app-title', /<meta\s+name="apple-mobile-web-app-title"\s+content="NastyPlot"/],
      ['apple-mobile-web-app-status-bar-style', /<meta\s+name="apple-mobile-web-app-status-bar-style"\s+content="default"/],
      ['theme-color light', /<meta\s+name="theme-color"\s+content="#FBFAF7"\s+media="\(prefers-color-scheme:\s*light\)"/],
      ['theme-color dark', /<meta\s+name="theme-color"\s+content="#12121B"\s+media="\(prefers-color-scheme:\s*dark\)"/],
    ];
    const miss = need.filter(([, re]) => !re.test(h)).map(([k]) => k);
    if (miss.length) missingMeta.push(`${rel}: ${miss.join(',')}`);
  }
  ok(htmls.length > 0 && missingManifest.length === 0,
    `every public HTML page (${htmls.length}) links /site.webmanifest${missingManifest.length ? ' (missing: ' + missingManifest.slice(0, 5).join(', ') + ')' : ''}`);
  ok(htmls.length > 0 && missingMeta.length === 0,
    `every public HTML page (${htmls.length}) has viewport-fit=cover, apple-touch-icon, apple-mobile-web-app-*, and light/dark theme-color${missingMeta.length ? ' (missing: ' + missingMeta.slice(0, 3).join('; ') + ')' : ''}`);

  // 4. _headers CSP allows manifest-src 'self'
  const hdrPath = path.join(siteDir, '_headers');
  const hdr = fs.existsSync(hdrPath) ? fs.readFileSync(hdrPath, 'utf8') : '';
  const cspLine = (hdr.match(/^\s*Content-Security-Policy:\s*(.+)$/m) || [])[1] || '';
  ok(/\bmanifest-src\s+'self'/.test(cspLine), `_headers CSP allows manifest-src 'self'`);

  // 5. public-site.mjs ALLOW regex accepts site.webmanifest
  const pubSrc = fs.readFileSync(path.join(ROOT, 'public-site.mjs'), 'utf8');
  const allowMatch = pubSrc.match(/const ALLOW\s*=\s*(\/[^;]+\/)/);
  const allowRe = allowMatch ? new Function(`return ${allowMatch[1]}`)() : null;
  ok(Boolean(allowRe && allowRe.test('site.webmanifest')), `public-site.mjs ALLOW filter copies site.webmanifest`);

  return {results, fails: results.filter(r => !r.ok).length};
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'np-home-screen-selftest-'));
  let fails = 0;
  const assert = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
  try {
    const icoDir = path.join(ROOT, 'docs/brand/nastyplot-brand-assets/3-website-icons');
    for (const f of ['icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png']) {
      fs.copyFileSync(path.join(icoDir, f), path.join(tmp, f));
    }
    const validManifest = {
      id: '/', name: 'NastyPlot', short_name: 'NastyPlot', start_url: '/', scope: '/',
      display: 'standalone', background_color: '#FBFAF7', theme_color: '#FBFAF7',
      icons: [
        {src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any'},
        {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'},
        {src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
      ],
    };
    const validHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#FBFAF7" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#12121B" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="NastyPlot"><meta name="apple-mobile-web-app-status-bar-style" content="default"></head><body></body></html>`;
    const validHeaders = `/*\n  Content-Security-Policy: default-src 'none'; manifest-src 'self'\n`;
    const writeValid = () => {
      fs.writeFileSync(path.join(tmp, 'site.webmanifest'), JSON.stringify(validManifest, null, 2));
      fs.writeFileSync(path.join(tmp, 'index.html'), validHtml);
      fs.mkdirSync(path.join(tmp, 'pokemon'), {recursive: true});
      fs.writeFileSync(path.join(tmp, 'pokemon/garchomp.html'), validHtml);
      fs.writeFileSync(path.join(tmp, '_headers'), validHeaders);
    };

    writeValid();
    const good = checkHomeScreen(tmp);
    assert(good.fails === 0, `self-test baseline passes with real brand-kit PNGs (${good.results.length} checks)`);

    // Mutation 1: broken JSON manifest
    fs.writeFileSync(path.join(tmp, 'site.webmanifest'), '{not json');
    assert(checkHomeScreen(tmp).fails > 0, 'self-test catches unparseable site.webmanifest');

    // Mutation 2: wrong PNG dimensions declared in manifest
    writeValid();
    const wrongSize = structuredClone(validManifest);
    wrongSize.icons[0].sizes = '256x256';
    fs.writeFileSync(path.join(tmp, 'site.webmanifest'), JSON.stringify(wrongSize));
    assert(checkHomeScreen(tmp).fails > 0, 'self-test catches PNG header dimension mismatch');

    // Mutation 3: missing maskable icon file
    writeValid();
    fs.unlinkSync(path.join(tmp, 'icon-512-maskable.png'));
    assert(checkHomeScreen(tmp).fails > 0, 'self-test catches missing icon-512-maskable.png');
    fs.copyFileSync(path.join(icoDir, 'icon-512-maskable.png'), path.join(tmp, 'icon-512-maskable.png'));

    // Mutation 4: an HTML page missing <link rel="manifest">
    writeValid();
    fs.writeFileSync(path.join(tmp, 'pokemon/garchomp.html'), validHtml.replace('<link rel="manifest" href="/site.webmanifest">', ''));
    assert(checkHomeScreen(tmp).fails > 0, 'self-test catches HTML page missing manifest link');

    // Mutation 5: CSP missing manifest-src 'self'
    writeValid();
    fs.writeFileSync(path.join(tmp, '_headers'), `/*\n  Content-Security-Policy: default-src 'none'\n`);
    assert(checkHomeScreen(tmp).fails > 0, 'self-test catches CSP missing manifest-src');
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
  console.log(`home-screen-test (--self-test): ${fails ? fails + ' failed' : 'all passed'}`);
  process.exit(fails ? 1 : 0);
}

if (process.argv.includes('--self-test')) {
  runSelfTest();
} else {
  const target = process.env.SITE_DIR ? path.resolve(process.env.SITE_DIR) : path.join(ROOT, 'app/dist');
  if (process.env.NO_BUILD !== '1' && !process.env.SITE_DIR) {
    execFileSync('node', ['app/build.mjs', '--v2', '--split', '--split-routes', '--item-files', '--art=art/', '--public', '--no-static'], {cwd: ROOT, stdio: 'pipe', maxBuffer: 50e6});
  }
  const {results, fails} = checkHomeScreen(target);
  for (const r of results) console.log((r.ok ? '  PASS  ' : '  FAIL  ') + r.msg);
  console.log(`home-screen-test: ${fails ? fails + ' failed' : 'all passed'}`);
  process.exit(fails ? 1 : 0);
}
