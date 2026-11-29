// Job 107 test: verifies experiments/fetch-ps-raw.mjs against a local HTTP server (no real network)
// for expected filenames ('/' -> '_'), file contents, --commit override, and non-zero exit on failure.
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readGenSpec} from './fetch-ps-raw.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'experiments/fetch-ps-raw.mjs');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

function runNode(args, env = {}) {
  return new Promise((res, rej) => {
    const child = spawn(process.execPath, [SCRIPT, ...args], {cwd: ROOT, env: {...process.env, ...env}, stdio: ['ignore', 'pipe', 'pipe']});
    let stdout = '', stderr = '';
    child.stdout.on('data', d => { stdout += d; });
    child.stderr.on('data', d => { stderr += d; });
    const to = setTimeout(() => { child.kill('SIGKILL'); rej(new Error('timeout')); }, 15000);
    child.on('close', status => { clearTimeout(to); res({status, stdout, stderr}); });
    child.on('error', err => { clearTimeout(to); rej(err); });
  });
}

const spec = readGenSpec();
ok(spec.files.length >= 5 && spec.files.includes('data/text/moves.ts') && spec.files.includes('data/mods/champions/moves.ts'),
  `1. readGenSpec extracts COMMIT (${spec.commit.slice(0, 7)}) and ${spec.files.length} files from gen-info-text.mjs`);

let failOne = false;
const srv = http.createServer((req, res) => {
  if (failOne && req.url.endsWith('/data/moves.ts')) {
    res.writeHead(404, {'Content-Type': 'text/plain'});
    res.end('not found');
    return;
  }
  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end(`// fake content for ${req.url}\n`);
});
await new Promise(res => srv.listen(0, '127.0.0.1', res));
const port = srv.address().port;

const closedPort = await new Promise((res, rej) => {
  const s = net.createServer();
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
  s.on('error', rej);
});

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fetch-ps-raw-test-'));
try {
  // 2. Happy path: fetches all files with '/' written as '_'
  const outOk = path.join(tmp, 'ok');
  const r1 = await runNode(['--out', outOk, '--commit', 'abcdef1234567', '--base-url', `http://127.0.0.1:${port}`], {
    FETCH_PS_RETRY_MS: '0', FETCH_PS_TIMEOUT_MS: '2000'
  });
  const written = fs.existsSync(outOk) ? fs.readdirSync(outOk).sort() : [];
  const expected = spec.files.map(f => f.replace(/\//g, '_')).sort();
  const namesMatch = JSON.stringify(written) === JSON.stringify(expected);
  const sampleBody = namesMatch ? fs.readFileSync(path.join(outOk, 'data_mods_champions_moves.ts'), 'utf8') : '';
  ok(r1.status === 0 && namesMatch && sampleBody.includes('/abcdef1234567/data/mods/champions/moves.ts'),
    `2. fetch-ps-raw writes all ${expected.length} files with '/' -> '_' and --commit override (exit=${r1.status}, match=${namesMatch})`);

  // 3. HTTP 404 on one file -> non-zero exit
  failOne = true;
  const out404 = path.join(tmp, 'fail404');
  const r2 = await runNode(['--out', out404, '--base-url', `http://127.0.0.1:${port}`], {
    FETCH_PS_RETRY_MS: '0', FETCH_PS_TIMEOUT_MS: '2000'
  });
  ok(r2.status === 1 && /HTTP 404/.test(r2.stderr), `3. fetch-ps-raw exits 1 on HTTP 404 (exit=${r2.status})`);

  // 4. Closed local port -> non-zero exit
  const outClosed = path.join(tmp, 'failClosed');
  const r3 = await runNode(['--out', outClosed, '--base-url', `http://127.0.0.1:${closedPort}`], {
    FETCH_PS_RETRY_MS: '0', FETCH_PS_TIMEOUT_MS: '1000', FETCH_PS_RETRIES: '2'
  });
  ok(r3.status === 1 && /fetch-ps-raw ERROR/.test(r3.stderr), `4. fetch-ps-raw exits 1 on closed port (exit=${r3.status})`);
} finally {
  srv.close();
  fs.rmSync(tmp, {recursive: true, force: true});
}

console.log(`fetch-ps-raw-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
