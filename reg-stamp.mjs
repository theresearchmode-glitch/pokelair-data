import fs from 'node:fs';
// Regulation stamp helper (Nov 24): adds {reg: "<id>"} to any out/ JSON object without altering existing fields.
import {activeReg} from './formats.mjs';
export const stampReg = (doc, id = activeReg().id) =>
  doc && typeof doc === 'object' && !Array.isArray(doc) ? {...doc, reg: id} : doc;

// The day the regulation switches, the old one's full game file is kept in out/archive/<old>/matches.json (Dec 22): model.mjs keeps learning
// from it at a small weight (carry-over). Never replaced by a smaller file; returns the path when it wrote one.
export function archiveMatches(prev, reg, dir = 'out/archive') { const old = prev && prev.reg;
  if (!/^[A-Z]-[A-Z]$/.test(old || '') || old === reg || !Array.isArray(prev.m) || !prev.m.length) return null;
  const f = `${dir}/${old}/matches.json`; try { if (JSON.parse(fs.readFileSync(f, 'utf8')).m.length >= prev.m.length) return null; } catch (e) { /* none yet, or unreadable */ }
  fs.mkdirSync(`${dir}/${old}`, {recursive: true}); fs.writeFileSync(f + '.tmp', JSON.stringify(prev)); fs.renameSync(f + '.tmp', f); return f; }
