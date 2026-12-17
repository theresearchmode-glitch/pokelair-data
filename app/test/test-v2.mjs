// npm test / npm run test:v2 (Sim's code review #30 and #32, Nov 29, 2026): the new site's quick checks, on any system.
// The old script set PAGE=... in the shell, which Windows cmd can't do; this launcher sets it for each step itself.
// The old page's suite is still there as npm run test:old (app/test/run.mjs).
import {spawnSync} from 'node:child_process';
const PAGE = 'app/dist/v2.html';
const steps = [['app/test/track-usage.mjs'], ['app/test/v2-guard.mjs'], ['app/test/tokens-doc.mjs'], ['app/build.mjs', '--v2', '--preview-data'],
  ['app/test/v2-caches.mjs', PAGE], ['app/test/v2-folds.mjs', PAGE], ['app/test/v2-partial.mjs', PAGE]];
for (const [file, ...rest] of steps) { const page = rest[0] === PAGE ? rest.shift() : null;
  console.log(`> node ${file} ${rest.join(' ')}${page ? ` (PAGE=${page})` : ''}`);
  const r = spawnSync(process.execPath, [file, ...rest], {stdio: 'inherit', env: page ? {...process.env, PAGE: page} : process.env});
  if (r.status !== 0) { console.log(`test-v2: stopped, ${file} exited ${r.status}`); process.exit(r.status || 1); } }
console.log('test-v2: all steps passed');
