// Job 94 test: verifies timeout + retry + stale-file preservation on closed local port and hung socket
// for calendar.mjs, official.mjs, and sources.mjs.
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };

// Find an unused (closed) local port
const closedPort = await new Promise((res, rej) => {
  const s = net.createServer();
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
  s.on('error', rej);
});

// Start a hanging server that accepts TCP connections and never replies
const hangSrv = http.createServer(() => {});
await new Promise(res => hangSrv.listen(0, '127.0.0.1', res));
const hangPort = hangSrv.address().port;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fetch-limits-'));
fs.mkdirSync(path.join(tmp, 'out'), {recursive: true});

try {
  // 1. calendar.mjs against hung server (timeout aborts cleanly) + closed port (keeps previous file)
  {
    const calFile = path.join(tmp, 'out', 'calendar.json');
    const prev = JSON.stringify({v: 1, updated: '2026-11-20T00:00:00.000Z', checked: '2026-11-20', ev: [{s: '2027-01-01', e: '2027-01-02'}]});
    fs.writeFileSync(calFile, prev);
    const t0 = Date.now();
    const r = spawnSync('node', [path.join(ROOT, 'calendar.mjs')], {
      cwd: tmp,
      env: {...process.env, CAL_API: `http://127.0.0.1:${hangPort}/wp-json`, CAL_TIMEOUT_MS: '150', CAL_RETRY_MS: '0'},
      encoding: 'utf8', timeout: 10000
    });
    const dt = Date.now() - t0;
    const after = fs.readFileSync(calFile, 'utf8');
    /* Nov 29: calendar.mjs now paces its requests through http.mjs (code review #10): 2 pages x 3 tries at least 1.1 s apart = about
       5.5 s even when every try times out at 150 ms. Without the timeout each try would hang 60 s, so 9 s still proves the abort */
    ok(r.status === 0 && dt < 9000 && after === prev, `1a. calendar.mjs aborts hung socket via AbortSignal.timeout (${dt}ms) and preserves previous out/calendar.json`);

    const r2 = spawnSync('node', [path.join(ROOT, 'calendar.mjs')], {
      cwd: tmp,
      env: {...process.env, CAL_API: `http://127.0.0.1:${closedPort}/wp-json`, CAL_TIMEOUT_MS: '500', CAL_RETRY_MS: '0'},
      encoding: 'utf8', timeout: 10000
    });
    ok(r2.status === 0 && fs.readFileSync(calFile, 'utf8') === prev, `1b. calendar.mjs on closed port preserves previous out/calendar.json untouched`);
  }

  // 2. official.mjs against hung server (timeout aborts cleanly) + closed port (keeps previous file)
  {
    const offFile = path.join(ROOT, 'out', 'official.json');
    const prev = fs.readFileSync(offFile, 'utf8');
    const t0 = Date.now();
    const r = spawnSync('node', [path.join(ROOT, 'official.mjs')], {
      cwd: ROOT,
      env: {...process.env, OFFICIAL_VR: `http://127.0.0.1:${hangPort}/wp-json`, OFFICIAL_TIMEOUT_MS: '150', OFFICIAL_RETRY_MS: '0', GAP: '0'},
      encoding: 'utf8', timeout: 10000
    });
    const dt = Date.now() - t0;
    ok(r.status === 0 && dt < 5000 && /kept the previous out\/official\.json/.test(r.stdout) && fs.readFileSync(offFile, 'utf8') === prev, `2a. official.mjs aborts hung socket via AbortSignal.timeout (${dt}ms) and preserves out/official.json`);

    const r2 = spawnSync('node', [path.join(ROOT, 'official.mjs')], {
      cwd: ROOT,
      env: {...process.env, OFFICIAL_VR: `http://127.0.0.1:${closedPort}/wp-json`, OFFICIAL_TIMEOUT_MS: '500', OFFICIAL_RETRY_MS: '0', GAP: '0'},
      encoding: 'utf8', timeout: 10000
    });
    ok(r2.status === 0 && /kept the previous out\/official\.json/.test(r2.stdout) && fs.readFileSync(offFile, 'utf8') === prev, `2b. official.mjs on closed port preserves out/official.json untouched`);
  }

  // 3. sources.mjs against closed local port: must NOT wipe out/sources.json or stamp a new updated date
  {
    const srcFile = path.join(tmp, 'out', 'sources.json');
    const prev = JSON.stringify({reg: 'M-C', updated: '2026-11-20T00:00:00.000Z', sdt: {rows: [{n: 'Garchomp'}]}, problems: []});
    fs.writeFileSync(srcFile, prev);
    const r = spawnSync('node', [path.join(ROOT, 'sources.mjs')], {
      cwd: ROOT,
      env: {
        ...process.env,
        SOURCES_SDT_URL: `http://127.0.0.1:${closedPort}/sdt`,
        SOURCES_PIKA_URL: `http://127.0.0.1:${closedPort}/pika`,
        SOURCES_RETRY_MS: '0',
        SOURCES_OUT: srcFile
      },
      encoding: 'utf8', timeout: 15000
    });
    const after = fs.readFileSync(srcFile, 'utf8');
    ok(r.status === 1 && after === prev, `3. sources.mjs on total outage (closed port) exits 1 and preserves previous out/sources.json (old updated date kept)`);
  }
} finally {
  hangSrv.close();
  fs.rmSync(tmp, {recursive: true, force: true});
}

console.log(`fetch-limits-test: ${fails ? fails + ' FAILED' : 'ALL PASSED'}`);
process.exit(fails ? 1 : 0);
