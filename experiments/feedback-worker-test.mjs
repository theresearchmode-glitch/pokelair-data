// Tests for the anonymous feedback Worker, D1 schema, wrangler.toml, and public feedback POST (Node 22, no network).
// Usage: node experiments/feedback-worker-test.mjs
import fs from 'node:fs';
import worker from '../worker/feedback.mjs'; import {validateFeedback, verifyTurnstile, originAllowed} from '../worker/feedback-lib.mjs';

let failed = 0;
const check = (id, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id}${detail ? ': ' + detail : ''}`);
  if (!ok) failed++;
};

// W1-W5: strict body validation (only text, page, kind)
check('W1-reject-extra-field', !!validateFeedback({text: 'Calc off', page: 'calc', kind: 'bug', ip: '1.2.3.4'}).error);
check('W2-reject-legacy-fields', !!validateFeedback({text: 'Calc off', page: 'calc', kind: 'bug', w: 'phone', d: '2026-11-24'}).error);
check('W3-reject-long-text', !!validateFeedback({text: 'x'.repeat(2001), page: 'calc', kind: 'idea'}).error);
check('W4-reject-bad-kind', !!validateFeedback({text: 'Calc off', page: 'calc', kind: 'spam'}).error);
check('W24-page-is-a-route-only', validateFeedback({text: 'great site', page: 'kid@gmail.com', kind: 'like'}).ok?.page === 'other' && validateFeedback({text: 'great site', page: '555 123 4567', kind: 'like'}).ok?.page === 'other' && validateFeedback({text: 'x y z', page: 'pokemon=mr-mime', kind: 'like'}).ok?.page === 'pokemon=mr-mime'); /* Kip job 36 A #4; M18: invalid page -> 'other' (never 400) */
check('W5-accept-valid', !!validateFeedback({text: 'Calc off on Mega Sol', page: 'calc', kind: 'mistake'}).ok);

// W6-W10: Worker fetch behavior, Turnstile verification, D1 4-column privacy, /data/ 404
{
  const bound = [];
  const env = {
    TURNSTILE_SECRET: 'test-secret',
    DB: {prepare: sql => ({bind: (...args) => ({run: async () => { bound.push({sql, args}); }})})},
    ASSETS: {fetch: async req => new Response('Not Found', {status: 404})},
  };
  const getRes = await worker.fetch(new Request('https://nastyplot.org/api/feedback', {method: 'GET'}), env);
  check('W6-get-405', getRes.status === 405, `status=${getRes.status}`);

  const origFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({success: false}), {status: 200});
    const badTok = await worker.fetch(new Request('https://nastyplot.org/api/feedback', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'CF-Turnstile-Response': 'bad'},
      body: JSON.stringify({text: 'Broken button', page: 'team', kind: 'bug'}),
    }), env);
    check('W7-turnstile-fail-403', badTok.status === 403 && bound.length === 0, `status=${badTok.status}`);

    globalThis.fetch = async () => new Response(JSON.stringify({success: true, hostname: 'nastyplot.org', action: 'feedback'}), {status: 200});
    const okReq = new Request('https://nastyplot.org/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Turnstile-Response': 'good-token',
        'CF-Connecting-IP': '203.0.113.9',
        'User-Agent': 'SensitiveUA/1.0',
      },
      body: JSON.stringify({text: 'Broken button', page: 'team', kind: 'bug'}),
    });
    const okRes = await worker.fetch(okReq, env);
    check('W8-d1-stores-only-4-cols',
      okRes.status === 201 && bound.length === 1 && bound[0].args.length === 4 &&
      /^\d{4}-\d{2}-\d{2}$/.test(bound[0].args[0]) &&
      bound[0].args[1] === 'team' && bound[0].args[2] === 'bug' && bound[0].args[3] === 'Broken button',
      JSON.stringify(bound[0] && bound[0].args));

    // W13-W16 (Nov 25, launch review S1/S2 + Workers rate limit): a good token from another site or another form is refused;
    // the rate limit answers 429 and saves nothing; its key never reaches D1
    const post = (h = {}) => new Request('https://nastyplot.org/api/feedback', {method: 'POST', headers: {'Content-Type': 'application/json', 'CF-Turnstile-Response': 'tok', 'CF-Connecting-IP': '203.0.113.9', ...h}, body: JSON.stringify({text: 'Broken button', page: 'team', kind: 'bug'})});
    const n0 = bound.length;
    globalThis.fetch = async () => new Response(JSON.stringify({success: true, hostname: 'evil.example', action: 'feedback'}), {status: 200});
    const wrongHost = await worker.fetch(post(), env);
    check('W13-turnstile-other-site-403', wrongHost.status === 403 && bound.length === n0, `status=${wrongHost.status}`);
    globalThis.fetch = async () => new Response(JSON.stringify({success: true, hostname: 'nastyplot.org', action: 'login'}), {status: 200});
    const wrongAct = await worker.fetch(post(), env);
    check('W14-turnstile-other-action-403', wrongAct.status === 403 && bound.length === n0, `status=${wrongAct.status}`);
    globalThis.fetch = async () => new Response(JSON.stringify({success: true, hostname: 'nastyplot.org', action: 'feedback'}), {status: 200});
    const keys = []; const limited = await worker.fetch(post(), {...env, FEEDBACK_RL: {limit: async o => { keys.push(o.key); return {success: false}; }}});
    check('W15-rate-limit-429-nothing-saved', limited.status === 429 && bound.length === n0 && keys[0] === 'fb:203.0.113.9', `status=${limited.status} keys=${keys}`);
    /* W15b (Sim's code review #19, Nov 29): two IPv6 addresses in one /64 share one limit key */
    const k6 = []; const rl6 = {...env, FEEDBACK_RL: {limit: async o => { k6.push(o.key); return {success: false}; }}};
    await worker.fetch(post({'CF-Connecting-IP': '2001:db8:aa:bb:1:2:3:4'}), rl6); await worker.fetch(post({'CF-Connecting-IP': '2001:db8:aa:bb:9:9:9:9'}), rl6);
    check('W15b-rate-limit-ipv6-per-64', k6.length === 2 && k6[0] === k6[1] && !k6[0].includes(':1:2:3:4'), `keys=${k6}`);
    const allowed = await worker.fetch(post(), {...env, FEEDBACK_RL: {limit: async () => ({success: true})}});
    check('W16-rate-limit-pass-saves-no-ip', allowed.status === 201 && bound.length === n0 + 1 && !JSON.stringify(bound[bound.length - 1].args).includes('203.0.113.9'), `status=${allowed.status}`);

    // W17-W21 (Kip job 34, Nov 25): @handles scrubbed on the server; counts rate-limited; a failing D1, Turnstile or body never crashes
    const before17 = bound.length;
    await worker.fetch(new Request('https://nastyplot.org/api/feedback', {method: 'POST', headers: {'Content-Type': 'application/json', 'CF-Turnstile-Response': 'tok'}, body: JSON.stringify({text: 'add me on discord @kidplayer123 (or @kid.two)', page: 'home', kind: 'idea'})}), env);
    const saved17 = bound[before17] && bound[before17].args[3];
    check('W17-handles-scrubbed-on-server', bound.length === before17 + 1 && !/@kid/.test(saved17) && /\[handle removed\]/.test(saved17), JSON.stringify(saved17));
    const cnt = (e2) => worker.fetch(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9'}, body: '{"k":"teamcheck"}'}), e2);
    const nc = bound.length, ck = []; const lim = await cnt({...env, COUNT_RL: {limit: async o => { ck.push(o.key); return {success: false}; }}});
    check('W18-count-rate-limit-429', lim.status === 429 && bound.length === nc && ck[0] === 'cnt:203.0.113.9', `status=${lim.status}`);
    const badDb = {...env, DB: {prepare: () => ({bind: () => ({run: async () => { throw new Error('D1_ERROR: secret internals'); }})})}};
    const r19 = await worker.fetch(post(), badDb), t19 = await r19.text();
    check('W19-d1-failure-503-no-details', r19.status === 503 && !/D1_ERROR|internals/.test(t19), `status=${r19.status} body=${t19}`);
    globalThis.fetch = async () => { throw new Error('network down'); };
    const r20 = await worker.fetch(post(), env);
    check('W20-turnstile-unreachable-403', r20.status === 403, `status=${r20.status}`);
    globalThis.fetch = async () => new Response(JSON.stringify({success: true, hostname: 'nastyplot.org', action: 'feedback'}), {status: 200});
    const broken = new ReadableStream({pull(c) { c.error(new Error('client went away')); }});
    const r21 = await worker.fetch(new Request('https://nastyplot.org/api/feedback', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: broken, duplex: 'half'}), env);
    check('W21-cut-off-body-no-crash', r21.status === 503 || r21.status === 400, `status=${r21.status}`);

    const data404 = await worker.fetch(new Request('https://nastyplot.org/data/missing.json'), env);
    check('W9-data-missing-404', data404.status === 404, `status=${data404.status}`);
  } finally {
    globalThis.fetch = origFetch;
  }
}

// W10-W12: schema.sql, wrangler.toml (Job 19 app/dist), and client __NP_PUBLIC gating
{
  const schema = fs.readFileSync('worker/schema.sql', 'utf8');
  const fbTable = (schema.match(/CREATE TABLE IF NOT EXISTS feedback \(([\s\S]*?)\n\);/) || ['', ''])[1]; /* Nov 25: the file also holds the counts table */
  const cols = [...fbTable.matchAll(/^\s+(\w+)\s+(?:INTEGER|TEXT)/gm)].map(m => m[1]);
  check('W10-schema-4-data-cols', cols.join(',') === 'id,at,page,kind,text', cols.join(','));

  const toml = fs.readFileSync('wrangler.toml', 'utf8');
  check('W11-wrangler-app-dist',
    toml.includes('directory = "./app/dist"') &&
    toml.includes('main = "worker/feedback.mjs"') &&
    toml.includes('run_worker_first = ["/api/feedback", "/api/count"]') /* Nov 25: /data/* are plain static files (Free plan: Worker requests count toward 100,000 a day) */ &&
    /workers_dev = false/.test(toml) && /preview_urls = false/.test(toml) /* no duplicate site on workers.dev or preview addresses (SEO audit #4) */);

  const fb2 = fs.readFileSync('app/src/v2/pages/feedback.js', 'utf8');
  const fb1 = fs.readFileSync('app/src/app/53-feedback.js', 'utf8');
  check('W12-client-public-turnstile',
    fb2.includes('window.__NP_PUBLIC') && fb2.includes('CF-Turnstile-Response') && fb2.includes('__npTurnstileCb') &&
    fb1.includes('window.__NP_PUBLIC') && fb1.includes('CF-Turnstile-Response') && fb1.includes('__npTurnstileCb'));
}

// W22 (Nov 25): the daily clean-up deletes feedback older than 180 days and nothing newer, on the real schema in SQLite;
// wrangler.toml runs it once a day
{
  const {DatabaseSync} = await import('node:sqlite');
  const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync('worker/schema.sql', 'utf8'));
  const ins = db.prepare('INSERT INTO feedback (at, page, kind, text) VALUES (?, ?, ?, ?)');
  for (const at of ['2026-05-28', '2026-05-29', '2026-05-30', '2026-11-25']) ins.run(at, 'home', 'idea', 'x');
  const env = {DB: {prepare: sql => ({bind: (...a) => ({run: async () => db.prepare(sql).run(...a)})})}};
  await worker.scheduled({scheduledTime: Date.parse('2026-11-25T07:17:00Z')}, env);
  const left = db.prepare('SELECT at FROM feedback ORDER BY at').all().map(r => r.at);
  check('W22-daily-delete-after-180-days', JSON.stringify(left) === JSON.stringify(['2026-05-29', '2026-05-30', '2026-11-25']), JSON.stringify(left));
  const wt = fs.readFileSync('wrangler.toml', 'utf8');
  check('W23-cleanup-runs-daily', /\[triggers\]\s*\ncrons = \["17 7 \* \* \*"\]/.test(wt));
}

// Kip job 78 (Nov 28): the live config refuses requests with no Origin, GET /api/feedback names its method, the purge has its index
{ const toml = fs.readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8'), sql = fs.readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8');
  check('K78-require-origin-in-wrangler', /\n\[vars\][^\[]*\nREQUIRE_ORIGIN = "1"/.test(toml), 'wrangler.toml [vars] REQUIRE_ORIGIN = "1"');
  check('K78-no-origin-refused-when-required', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST'}), {REQUIRE_ORIGIN: '1'}) === false);
  /* Rook, Dec 1: no Origin, but the browser says same-origin or the Referer is ours -> allowed; a foreign Referer or nothing -> refused */
  check('D1-no-origin-same-origin-allowed', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {'Sec-Fetch-Site': 'same-origin'}}), {REQUIRE_ORIGIN: '1'}) === true);
  check('D1-no-origin-our-referer-allowed', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Referer: 'https://nastyplot.org/team'}}), {REQUIRE_ORIGIN: '1'}) === true);
  check('D1-no-origin-foreign-referer-refused', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Referer: 'https://evil.example/x'}}), {REQUIRE_ORIGIN: '1'}) === false);
  check('D1-no-origin-cross-site-refused', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {'Sec-Fetch-Site': 'cross-site', Referer: 'https://nastyplot.org/team'}}), {REQUIRE_ORIGIN: '1'}) === false);
  check('D1-no-origin-bad-referer-refused', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Referer: 'not a url'}}), {REQUIRE_ORIGIN: '1'}) === false);
  /* Rook, Dec 2: Firefox and WebKit send `Origin: null` on a same-origin sendBeacon when the page's Referrer-Policy is no-referrer
     (Fetch spec "append a request Origin header", step 3.1, for a no-cors POST). null is treated like a missing Origin, so the same
     two fallbacks apply; anything else about it stays refused, with or without REQUIRE_ORIGIN. */
  const nul = (h, env = {REQUIRE_ORIGIN: '1'}) => originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Origin: 'null', ...h}}), env);
  check('D2-origin-null-same-origin-allowed', nul({'Sec-Fetch-Site': 'same-origin'}) === true);
  check('D2-origin-null-our-referer-allowed', nul({Referer: 'https://www.nastyplot.org/team'}) === true);
  check('D2-origin-null-nothing-refused', nul({}) === false);
  check('D2-origin-null-nothing-refused-even-without-require', nul({}, {}) === false);
  check('D2-origin-null-cross-site-refused', nul({'Sec-Fetch-Site': 'cross-site'}) === false);
  check('D2-origin-null-same-site-refused', nul({'Sec-Fetch-Site': 'same-site'}) === false);
  check('D2-origin-null-fetch-site-none-refused', nul({'Sec-Fetch-Site': 'none'}) === false);
  check('D2-origin-null-foreign-referer-refused', nul({Referer: 'https://evil.example/x'}) === false);
  check('D2-origin-null-cross-site-with-our-referer-refused', nul({'Sec-Fetch-Site': 'cross-site', Referer: 'https://nastyplot.org/team'}) === false);
  check('D2-foreign-origin-same-origin-claim-refused', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin'}}), {REQUIRE_ORIGIN: '1'}) === false);
  check('K78-same-origin-still-allowed', originAllowed(new Request('https://nastyplot.org/api/count', {method: 'POST', headers: {Origin: 'https://nastyplot.org', 'Sec-Fetch-Site': 'same-origin'}}), {REQUIRE_ORIGIN: '1'}) === true);
  check('K78-purge-index', /CREATE INDEX IF NOT EXISTS idx_feedback_at ON feedback\(at\)/.test(sql)); }
// M18 (Nov 28, outside audit M-1): strict page tag allow-list + contact scrub -> 'other' (never 400); split-routes keeps V2.FB.from
{
  check('M18-encoded-email-page-to-other', validateFeedback({text: 'great site', page: 'john%40gmail.com', kind: 'like'}).ok?.page === 'other');
  check('M18-phone-page-to-other', validateFeedback({text: 'great site', page: '212-555-0199', kind: 'like'}).ok?.page === 'other');
  check('M18-accented-pokemon-never-400', validateFeedback({text: 'great site', page: 'pokemon=Flabébé', kind: 'like'}).ok?.page === 'other' && validateFeedback({text: 'great site', page: 'pokemon=Farfetch’d', kind: 'like'}).ok?.page === 'other');
  check('M18-normalised-slug-accepted', validateFeedback({text: 'great site', page: 'pokemon=flabebe', kind: 'like'}).ok?.page === 'pokemon=flabebe' && validateFeedback({text: 'great site', page: 'pokemon=farfetchd', kind: 'like'}).ok?.page === 'pokemon=farfetchd' && validateFeedback({text: 'great site', page: 'test-run', kind: 'like'}).ok?.page === 'test-run');
  const sh = fs.readFileSync(new URL('../app/src/v2/shell.js', import.meta.url), 'utf8');
  const fb = fs.readFileSync(new URL('../app/src/v2/pages/feedback.js', import.meta.url), 'utf8');
  check('M18-shell-tracks-fb-from', sh.includes('V2.fbPageTag') && sh.includes('V2.FB.from'), 'shell.js tracks normalised V2.FB.from before feedback.js lazy-loads');
  check('M18-feedback-preserves-from', fb.includes('V2.FB && V2.FB.from'), 'feedback.js preserves V2.FB.from set by shell.js');
}
// M21 (Nov 28, audit M-7): practice deploy sets PRACTICE=1 so /api/feedback and /api/count answer 200 {"practice":true} without touching D1
{
  let dbTouched = 0;
  const pEnv = {
    PRACTICE: '1', REQUIRE_ORIGIN: '1',
    DB: {prepare: () => { dbTouched++; throw new Error('practice must never touch D1'); }},
    ASSETS: {fetch: async () => new Response('ok')},
  };
  const fbRes = await worker.fetch(new Request('https://nastyplot-practice.example.workers.dev/api/feedback', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Origin: 'https://nastyplot-practice.example.workers.dev'},
    body: JSON.stringify({text: 'Practice click', page: 'home', kind: 'idea'}),
  }), pEnv);
  const fbJson = await fbRes.json().catch(() => null);
  check('M21-practice-feedback-200-no-d1', fbRes.status === 200 && fbJson && fbJson.practice === true && dbTouched === 0, `status=${fbRes.status} body=${JSON.stringify(fbJson)} db=${dbTouched}`);

  const cntRes = await worker.fetch(new Request('https://nastyplot-practice.example.workers.dev/api/count', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', Origin: 'https://nastyplot-practice.example.workers.dev'},
    body: JSON.stringify({k: 'teamcheck'}),
  }), pEnv);
  const cntJson = await cntRes.json().catch(() => null);
  check('M21-practice-count-200-no-d1', cntRes.status === 200 && cntJson && cntJson.practice === true && dbTouched === 0, `status=${cntRes.status} body=${JSON.stringify(cntJson)} db=${dbTouched}`);

  const getRes = await worker.fetch(new Request('https://nastyplot-practice.example.workers.dev/api/feedback', {method: 'GET'}), pEnv);
  check('M21-practice-get-still-405', getRes.status === 405 && dbTouched === 0, `status=${getRes.status}`);

  await worker.scheduled({scheduledTime: Date.now()}, pEnv).catch(() => { dbTouched++; });
  check('M21-practice-scheduled-no-d1', dbTouched === 0, `db=${dbTouched}`);

  const yml = fs.readFileSync(new URL('../.github/workflows/practice-deploy.yml', import.meta.url), 'utf8');
  check('M21-practice-yml-sets-var-and-strips-d1', yml.includes('PRACTICE') && yml.includes('d1_databases'), 'practice-deploy.yml sets PRACTICE=1 and strips d1_databases');
}

// M24 (audit L-4): Turnstile siteverify receives remoteip (CF-Connecting-IP) in memory only; never stored in D1 or logged
{
  const bound24 = [], calls24 = [], logs24 = [];
  const env24 = {
    TURNSTILE_SECRET: 'test-secret',
    DB: {prepare: sql => ({bind: (...args) => ({run: async () => { bound24.push({sql, args}); }})})},
    ASSETS: {fetch: async () => new Response('Not Found', {status: 404})},
  };
  const origFetch = globalThis.fetch, origLog = console.log, origErr = console.error, origWarn = console.warn;
  try {
    globalThis.fetch = async (url, init) => {
      calls24.push({url: String(url), body: String(init && init.body || '')});
      return new Response(JSON.stringify({success: true, hostname: 'nastyplot.org', action: 'feedback'}), {status: 200});
    };
    const capture = (...a) => logs24.push(a.join(' '));
    console.log = capture; console.error = capture; console.warn = capture;
    const res = await worker.fetch(new Request('https://nastyplot.org/api/feedback', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'CF-Turnstile-Response': 'tok-24', 'CF-Connecting-IP': '2001:db8:85a3::8a2e:370:7334'},
      body: JSON.stringify({text: 'Calc test message', page: 'calc', kind: 'bug'}),
    }), env24);
    const resNoIp = await worker.fetch(new Request('https://nastyplot.org/api/feedback', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'CF-Turnstile-Response': 'tok-24b'},
      body: JSON.stringify({text: 'Calc test no ip', page: 'calc', kind: 'bug'}),
    }), env24);
    console.log = origLog; console.error = origErr; console.warn = origWarn;
    const p1 = new URLSearchParams(calls24[0] ? calls24[0].body : '');
    const p2 = new URLSearchParams(calls24[1] ? calls24[1].body : '');
    check('M24-turnstile-remoteip-sent', res.status === 201 && p1.get('remoteip') === '2001:db8:85a3::8a2e:370:7334', `remoteip=${p1.get('remoteip')}`);
    check('M24-turnstile-no-remoteip-when-missing', resNoIp.status === 201 && !p2.has('remoteip'), `has=${p2.has('remoteip')}`);
    check('M24-no-ip-in-d1-or-logs',
      bound24.length === 2 && !JSON.stringify(bound24).includes('2001:db8') && !logs24.join('\n').includes('2001:db8'),
      `bound=${bound24.length} logs=${logs24.length}`);
  } finally {
    globalThis.fetch = origFetch; console.log = origLog; console.error = origErr; console.warn = origWarn;
  }
}
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
if (failed) process.exit(1);
