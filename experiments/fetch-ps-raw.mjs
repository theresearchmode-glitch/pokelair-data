// Downloads the raw Pokémon Showdown files that experiments/gen-info-text.mjs reads via rd(),
// saving them into --out <dir> with '/' written as '_' (ready for PSDIR=<dir> node experiments/gen-info-text.mjs).
// Usage:
//   node experiments/fetch-ps-raw.mjs --out <dir> [--commit <sha>] [--base-url <url>]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GEN_PATH = path.join(ROOT, 'experiments/gen-info-text.mjs');

export function readGenSpec(genFile = GEN_PATH) {
  const src = fs.readFileSync(genFile, 'utf8');
  const cm = src.match(/\bCOMMIT\s*=\s*['"]([0-9a-f]{7,40})['"]/i);
  if (!cm) throw new Error(`could not find COMMIT in ${genFile}`);
  const files = [];
  const seen = new Set();
  for (const m of src.matchAll(/\b(?:rd|table|ppOf)\(\s*['"]([^'"]+\.ts)['"]\s*\)/g)) {
    if (!seen.has(m[1])) { seen.add(m[1]); files.push(m[1]); }
  }
  if (!files.length) throw new Error(`could not find any rd/table/ppOf file loads in ${genFile}`);
  return {commit: cm[1], files};
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchWithRetry(url, {timeoutMs, retryMs, retries}) {
  let lastErr = null;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const r = await fetch(url, {
        headers: {'User-Agent': 'NastyPlot data job (github.com/theresearchmode-glitch/pokelair-data)'},
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (!r.ok) {
        lastErr = new Error(`HTTP ${r.status}`);
        if ((r.status === 429 || r.status >= 500) && attempt < retries) { await sleep(retryMs); continue; }
        throw lastErr;
      }
      const text = await r.text();
      if (!text.length) throw new Error('empty response body');
      return text;
    } catch (e) {
      lastErr = e;
      if (attempt < retries) { await sleep(retryMs); continue; }
      throw lastErr;
    }
  }
  throw lastErr || new Error('download failed');
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (flag, d = null) => { const i = args.indexOf(flag); return i >= 0 && i + 1 < args.length ? args[i + 1] : d; };
  const outDir = arg('--out');
  if (!outDir) { console.error('usage: node experiments/fetch-ps-raw.mjs --out <dir> [--commit <sha>] [--base-url <url>]'); process.exit(2); }
  const spec = readGenSpec();
  const commit = arg('--commit', spec.commit);
  if (!/^[0-9a-f]{7,40}$/i.test(commit)) { console.error(`fetch-ps-raw: invalid commit "${commit}"`); process.exit(2); }
  const baseUrl = (arg('--base-url', process.env.PS_RAW_BASE || 'https://raw.githubusercontent.com/smogon/pokemon-showdown')).replace(/\/+$/, '');
  const timeoutMs = +(process.env.FETCH_PS_TIMEOUT_MS || 30000);
  const retryMs = process.env.FETCH_PS_RETRY_MS != null ? +process.env.FETCH_PS_RETRY_MS : 1500;
  const retries = +(process.env.FETCH_PS_RETRIES || 3);

  fs.mkdirSync(outDir, {recursive: true});
  let totalBytes = 0;
  for (const rel of spec.files) {
    const url = `${baseUrl}/${commit}/${rel}`;
    const destName = rel.replace(/\//g, '_');
    const destPath = path.join(outDir, destName);
    const body = await fetchWithRetry(url, {timeoutMs, retryMs, retries});
    fs.writeFileSync(destPath, body);
    totalBytes += Buffer.byteLength(body);
    console.log(`  ok  ${destName} (${body.length} bytes)`);
  }
  console.log(`fetch-ps-raw: wrote ${spec.files.length} files (${totalBytes} bytes) for ${commit.slice(0, 7)} -> ${outDir}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(e => { console.error(`fetch-ps-raw ERROR: ${e.message}`); process.exit(1); });
}
