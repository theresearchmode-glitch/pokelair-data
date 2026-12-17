// Fail-first mocked unit tests for M16 (outside audit M-8): watchdog.mjs + .github/workflows/watchdog.yml.
// Zero live network calls: mocks GitHub API / raw fetches and the workflow's actions/github-script step.
// Usage: node experiments/watchdog-test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOW_ISO = '2026-11-28T13:00:00Z';
const NOW = Date.parse(NOW_ISO);
const ago = h => new Date(NOW - h * 36e5).toISOString();

let passes = 0, fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + msg); cond ? passes++ : fails++; };

function makeMockFetch(overrides = {}) {
  const seen = [];
  const defaults = {
    'update.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(2), head_sha: 'aaaaaaa', html_url: 'https://example/1'}],
    'test.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(2), head_sha: 'bbbbbbb', html_url: 'https://example/2'}],
    'promote.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(2), head_sha: 'ccccccc', html_url: 'https://example/3'}],
    'deploy.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(2), head_sha: 'ddddddd', html_url: 'https://example/4'}],
    'weekly.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(24), head_sha: 'eeeeeee', html_url: 'https://example/5'}],
    'monthly.yml': [{status: 'completed', conclusion: 'success', updated_at: ago(48), head_sha: 'fffffff', html_url: 'https://example/6'}],
    liveUpdated: ago(2),
  };
  const cfg = {...defaults, ...overrides};
  const fetchImpl = async (url, opts = {}) => {
    seen.push({url: String(url), hasSignal: !!(opts && opts.signal && typeof opts.signal.aborted === 'boolean')});
    if (String(url).includes('live/out/limitless.json')) {
      return {ok: true, status: 200, json: async () => ({updated: cfg.liveUpdated})};
    }
    const m = String(url).match(/workflows\/([^/]+)\/runs/);
    if (m && cfg[m[1]] !== undefined) {
      return {ok: true, status: 200, json: async () => ({workflow_runs: cfg[m[1]]})};
    }
    return {ok: false, status: 404, json: async () => ({})};
  };
  return {fetchImpl, seen};
}

// Extract the script block from .github/workflows/watchdog.yml and run it with mocked github/context
async function runWorkflowIssueScript({outcome, report, openIssues}) {
  const yml = fs.readFileSync(path.join(ROOT, '.github/workflows/watchdog.yml'), 'utf8');
  const m = yml.match(/script:\s*\|\n([\s\S]+)$/);
  if (!m) throw new Error('script block not found in watchdog.yml');
  const script = m[1].replace(/^ {12}/gm, '');
  const tmp = path.join(os.tmpdir(), `watchdog-test-${Date.now()}-${Math.random().toString(36).slice(2)}.md`);
  fs.writeFileSync(tmp, report, 'utf8');
  const calls = {comments: [], updates: [], creates: []};
  const github = {
    paginate: async () => openIssues,
    rest: {
      issues: {
        listForRepo: () => {},
        createComment: async args => calls.comments.push(args),
        update: async args => calls.updates.push(args),
        create: async args => calls.creates.push(args),
      },
    },
  };
  const context = {serverUrl: 'https://github.com', repo: {owner: 'o', repo: 'r'}, runId: 12345};
  const fn = vm.runInNewContext(`(async (require, process, github, context) => {\n${script}\n})`, {});
  try {
    await fn(
      mod => { if (mod === 'fs') return fs; throw new Error('unexpected require ' + mod); },
      {env: {WATCHDOG_REPORT: tmp, OUTCOME: outcome}},
      github,
      context,
    );
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
  return calls;
}

// 1. Check watchdog.mjs exports runWatchdog (avoids running live fetches on import)
const watchdogSrc = fs.readFileSync(path.join(ROOT, 'watchdog.mjs'), 'utf8');
const exportsRun = /export\s+async\s+function\s+runWatchdog/.test(watchdogSrc);
ok(exportsRun, 'watchdog.mjs exports runWatchdog() for mocked testing');

if (exportsRun) {
  const {runWatchdog} = await import(path.join(ROOT, 'watchdog.mjs'));
  {
    const {fetchImpl} = makeMockFetch({'weekly.yml': [
      {head_branch:'trial',status:'completed',conclusion:'success',updated_at:ago(1)},
      {head_branch:'main',status:'completed',conclusion:'failure',updated_at:ago(2)},
      {head_branch:'main',status:'completed',conclusion:'success',updated_at:ago(24)}
    ]});
    const res = await runWatchdog({fetchImpl, now: NOW, repo:'o/r'});
    ok(res.red.some(r=>r.name==='Weekly settings re-check'), 'a recent main failure cannot hide behind an older success or branch rehearsal');
  }


  // 1a. All green + AbortSignal.timeout(15000) attached to every fetch
  {
    const {fetchImpl, seen} = makeMockFetch();
    const res = await runWatchdog({fetchImpl, now: NOW, repo: 'o/r', token: 't'});
    const deployRow = res.rows.find(r => r.name === 'Deploy nastyplot.org');
    ok(res.red.length === 0 && !!deployRow && deployRow.level === 'green',
      `all green includes Deploy nastyplot.org green (red=${res.red.length}, deploy=${deployRow ? deployRow.level : 'missing'})`);
    ok(seen.length >= 7 && seen.every(s => s.hasSignal),
      `every fetch carries an AbortSignal (${seen.filter(s => s.hasSignal).length}/${seen.length} have signal)`);
  }

  // 1b. Deploy nastyplot.org failed -> red; skipped (DEPLOY_ENABLED=false) -> green
  {
    const {fetchImpl} = makeMockFetch({'deploy.yml': [{status: 'completed', conclusion: 'failure', updated_at: ago(1)}]});
    const res = await runWatchdog({fetchImpl, now: NOW, repo: 'o/r'});
    const row = res.rows.find(r => r.name === 'Deploy nastyplot.org');
    ok(!!row && row.level === 'red' && res.red.length === 1,
      `deploy.yml failure -> red (level=${row && row.level}, red=${res.red.length})`);
  }
  {
    const {fetchImpl} = makeMockFetch({'deploy.yml': [{status: 'completed', conclusion: 'skipped', updated_at: ago(1)}]});
    const res = await runWatchdog({fetchImpl, now: NOW, repo: 'o/r'});
    const row = res.rows.find(r => r.name === 'Deploy nastyplot.org');
    ok(!!row && row.level === 'green' && res.red.length === 0,
      `deploy.yml skipped (DEPLOY_ENABLED=false) -> green (level=${row && row.level}, red=${res.red.length})`);
  }

  // 1c. Promote and Deploy: cancelled / timed_out / startup_failure -> red (only success is green; deploy also allows skipped)
  for (const bad of ['cancelled', 'timed_out', 'startup_failure']) {
    const pMock = makeMockFetch({'promote.yml': [{status: 'completed', conclusion: bad, updated_at: ago(1)}]});
    const pRes = await runWatchdog({fetchImpl: pMock.fetchImpl, now: NOW, repo: 'o/r'});
    const pRow = pRes.rows.find(r => r.name === 'Promote to live');
    ok(!!pRow && pRow.level === 'red', `promote.yml ${bad} -> red (got ${pRow && pRow.level})`);

    const dMock = makeMockFetch({'deploy.yml': [{status: 'completed', conclusion: bad, updated_at: ago(1)}]});
    const dRes = await runWatchdog({fetchImpl: dMock.fetchImpl, now: NOW, repo: 'o/r'});
    const dRow = dRes.rows.find(r => r.name === 'Deploy nastyplot.org');
    ok(!!dRow && dRow.level === 'red', `deploy.yml ${bad} -> red (got ${dRow && dRow.level})`);
  }
} else {
  ok(/AbortSignal\.timeout\(\s*15000\s*\)/.test(watchdogSrc), 'watchdog.mjs uses AbortSignal.timeout(15000)');
  ok(/deploy\.yml/.test(watchdogSrc), 'watchdog.mjs checks deploy.yml');
}

// 2. watchdog.yml issue logic: must NOT close an open issue while any row is amber (🟠)
{
  const openIssue = [{number: 7, title: 'NastyPlot watchdog', body: '## 🔴 old problem\n\n- **Tests on main**: failed'}];
  const amberReport = '## 🟢 NastyPlot watchdog: all running (2026-11-28)\n\n| Job | Status | Detail |\n|---|---|---|\n| Live data (live branch) | 🟠 | data from 2026-11-26 (40 h old) |\n';
  const calls = await runWorkflowIssueScript({outcome: 'success', report: amberReport, openIssues: openIssue});
  const closed = calls.updates.some(u => u.state === 'closed');
  ok(!closed, `watchdog.yml does NOT close open issue while any row is amber (closed=${closed}, updates=${JSON.stringify(calls.updates.map(u => u.state || 'body'))})`);
}
{
  const openIssue = [{number: 7, title: 'NastyPlot watchdog', body: '## 🔴 old problem\n\n- **Tests on main**: failed'}];
  const greenReport = '## 🟢 NastyPlot watchdog: all running (2026-11-28)\n\n| Job | Status | Detail |\n|---|---|---|\n| Live data (live branch) | 🟢 | data from 2026-11-28 (2 h old) |\n';
  const calls = await runWorkflowIssueScript({outcome: 'success', report: greenReport, openIssues: openIssue});
  const closed = calls.updates.some(u => u.state === 'closed');
  ok(closed && calls.comments.length === 1, `watchdog.yml closes open issue once all rows are green (closed=${closed}, comments=${calls.comments.length})`);
}

console.log(`\nwatchdog-test: ${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
