// M36 fail-first test: every <dl> on #box must only contain <dt>/<dd> (or <div> containing only <dt>/<dd>),
// per HTML5 & axe-core's `definition-list` rule.
// Run: node experiments/box-dl-a11y-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const boxSrc = fs.readFileSync(path.join(ROOT, 'app/src/v2/pages/box.js'), 'utf8');

const m = boxSrc.match(/<dl class="mb-nums">([\s\S]*?)<\/dl>/);
if (!m) { console.error('FAIL: <dl class="mb-nums"> not found in box.js'); process.exit(1); }
const inner = m[1];
// Check that no <small> sits directly inside <div> outside <dd>...</dd>
const bad = /<\/dd>\s*\$\{[^}]*<small>|<\/dd>\s*<small>/.test(inner);
if (bad) {
  console.error('FAIL: <small> is a direct child of <dl> > <div> instead of inside <dd>');
  process.exit(1);
}
console.log('PASS: <dl class="mb-nums"> keeps <small> inside <dd> (valid HTML5 definition-list)');
