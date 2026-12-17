// Check the published HTML, including the content visible before hydration.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

export function checkProfiles(site) {
  const dir = path.join(site, 'pokemon');
  const files = fs.readdirSync(dir).filter(f => f !== '404.html' && f.endsWith('.html'));
  assert.ok(files.length, 'No Pokémon profiles were generated');
  let recorded = 0;
  for (const file of files) {
    const page = fs.readFileSync(path.join(dir, file), 'utf8');
    const body = page.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    assert.match(body, /Pokémon Champions · VGC doubles/, file + ' missing static profile');
    const games = body.match(/win rate · ([\d,]+) games?\b/);
    const lead = body.match(/([\d,]+) tournament games? recorded\./);
    if (games && games[1] !== '0') {
      recorded++;
      assert.equal(lead?.[1].replaceAll(',', ''), games[1].replaceAll(',', ''), file + ' game count mismatch');
      assert.doesNotMatch(body, /no tournament teams yet|nobody has brought/i, file);
    }
  }
  return {total: files.length, recorded};
}
