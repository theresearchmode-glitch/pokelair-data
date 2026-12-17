// Build and fit inside a disposable snapshot. Only the frozen commit is executed.
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {trial,predictionInput} from './md-trial.mjs';

export async function predict(base,data,matches) {
  const {m,pairs,sheets} = predictionInput(base,data,matches);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'np-trial-'));
  let browser;
  try {
    const archive = execFileSync('git',['archive',trial.frozen,'app/src','app/test','app/shared','app/parts.json','app/parts-v2.json','app/build.mjs','app/data-docs.mjs','model.mjs','model-settings.json','team-basics.mjs','formats.mjs','regulation.json','pilot.mjs','out'],{maxBuffer:180e6});
    execFileSync('tar',['-x','-C',tmp],{input:archive});
    const read = f=>fs.readFileSync(path.join(tmp,f),'utf8');
    const write = (f,s)=>fs.writeFileSync(path.join(tmp,f),s);
    assert.deepEqual(base,JSON.parse(read('out/matches.json')));
    const run = args=>execFileSync(process.execPath,args,{cwd:tmp,env:{PATH:process.env.PATH},stdio:'pipe',timeout:300000});
    // Stop the pinned training script before model selection and publication.
    // Fit once on the frozen period, with the locked settings. Never use the
    // site's saved model or its calibration as a substitute for a failed fit.
    const prefix = read('model.mjs').split('const species = FAST');
    assert.equal(prefix.length,2);
    write('out/matches.json',JSON.stringify(m));
    write('sheets.json',JSON.stringify(sheets));
    write('fit.mjs',prefix[0]+`
      const feats=buildFeatures(G), locked=fit(G,{...LAM,useSets:true,lc:LC.lc},feats), raw=rawBaseline(G,feats);
      const outputs=JSON.parse(fs.readFileSync('sheets.json')).map(([t,d])=>[locked.x(t,d),raw.x(t)]);
      fs.writeFileSync('pred.json',JSON.stringify(outputs));
    `);
    run(['fit.mjs']);
    const strengths = JSON.parse(read('pred.json'));
    assert.equal(strengths.length,sheets.length);
    write('out/matches.json',JSON.stringify(base));
    run(['app/build.mjs','--v2','--preview-data','--no-static','--keep-comments']);
    const {chromium} = await import('playwright');
    browser=await chromium.launch();
    const page=await browser.newPage();
    await page.addInitScript(()=>{window.__PL_TEST=1;});
    const html=read('app/dist/v2.html');
    await page.route('**/*',route=>route.request().isNavigationRequest()
      ? route.fulfill({contentType:'text/html',body:html}) : route.abort());
    await page.goto('https://trial.invalid/#team');
    await page.waitForFunction(()=>window.__ev && window.__ev('V2.dataReady() && META.model?.games === 3256'));
    const teams=sheets.map(([t,d])=>m.teams[t].split('|').map(n=>{
      const values = symbol=>m.decks[d].map(j=>m.feats[j]).filter(k=>k.startsWith(n+symbol)).map(x=>x.slice(n.length+1));
      return {n,a:values('#')[0],it:values('@')[0],mv:values(':')};
    }));
    const map=new Map();
    for(let i=0;i<teams.length;i+=30) {
      const scores=await page.evaluate(batch=>{
        window.trialBatch=batch;
        return window.__ev(`window.trialBatch.map(team=>{
          S.slots=team.map(x=>({n:x.n,a:x.a||null,lock:false,it:x.it?{doubles:x.it}:undefined,mv:x.mv.length?{doubles:x.mv}:undefined}));
          fixSlots();
          const ms=members();
          if(ms.length!==6) throw Error('Incomplete roster in frozen scorer');
          const rd=prepOf(ms), grade=CH.gradeOf(rd,proChecks(ms,true),ms);
          return [rd.score,grade.s];
        })`);
      },teams.slice(i,i+30));
      scores.forEach((s,j)=>{
        const values=[...strengths[i+j],...s];
        assert(values.every(Number.isFinite),'Invalid frozen score');
        map.set(sheets[i+j],values);
      });
    }
    return pairs.map(([a,b])=>{
      const [locked,raw,readiness,early]=map.get(a).map((x,j)=>x-map.get(b)[j]);
      return {locked,raw,readiness,early};
    });
  } finally {
    try { await browser?.close(); } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
  }
}
