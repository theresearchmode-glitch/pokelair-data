// Weekly M-D review. The previous M-C retune used four October windows and
// cannot be applied to December. Its source and last report are in trial.frozen.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {trial,cohort,calculate,digest,numericDigest} from './experiments/md-trial.mjs';
import {predict} from './experiments/md-predict.mjs';

const read = f => JSON.parse(fs.readFileSync(f,'utf8'));
const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:50e6}).trim();
const snapshot = (sha,file) => {
  assert(/^[0-9a-f]{40}$/.test(sha),'Expected an immutable Git revision');
  return JSON.parse(git('show',sha+':'+file));
};

export async function review({data,base,settings,model,previous,source,now=Date.now(),predictor=predict}) {
  const c=cohort(data,base,now);
  assert(model.reg===trial.reg && Number.isFinite(Date.parse(model.updated)), 'Invalid model snapshot');
  assert(/^[0-9a-f]{40}$/.test(source));
  const prior=previous?.id===trial.id ? previous : null;
  const result = {
    ...trial, date:new Date(now).toISOString().slice(0,10), source,
    matchesUpdated:data.updated, modelUpdated:model.updated, trainedModelActive:model.ships===true,
    locked:settings, settingsChanged:false,
    status:'collecting', events:c.events, matches:c.matches.length, throughExclusive:c.end,
    verdict:'Collecting new tournaments. No accuracy verdict or settings change.'
  };
  if (prior?.status==='checkpoint') {
    assert(prior.checkpoint && prior.matches>=trial.minMatches && prior.events>=trial.minEvents);
    // Preserve the exact first eligible sample. Later weekly checks still
    // validate the feed, but never peek at newer results for a second decision.
    return {...prior, lastChecked:result.date};
  }
  // Don't silently count a truncated feed as a fresh evaluation.
  if(prior) assert(c.events>=prior.events && c.matches.length>=prior.matches,'Trial lost previously counted matches or events');
  // Exercise the complete engine even during the empty first week. Synthetic
  // pairings of frozen sheets never count as new matches or enter the report.
  const inputs=c.matches.length ? c.matches.map(({a,b,d,f})=>({a,b,d,f}))
    : [{a:590,d:735,b:151,f:171},{a:151,d:171,b:590,f:735}];
  const pred=await predictor(base,c.matches.length?data:base,inputs);
  assert(pred.length===inputs.length && pred.every(p=>['locked','raw','readiness','early'].every(k=>Number.isFinite(p[k]))),'Invalid trial predictions');
  if(!c.matches.length) assert(pred[0].early===11 && Object.keys(pred[0]).every(k=>pred[0][k]===-pred[1][k]),'Frozen scorer drift');
  if(c.ready) {
    assert(process.env.SEALED==='1','End-of-phase check requires SEALED=1');
    // Compute paired metrics only at the checkpoint. Keep them out of public
    // logs and verify the private reproduction against this fingerprint.
    const metricsHash=numericDigest(calculate(pred,c.matches));
    result.status='checkpoint';
    result.checkpoint={source,metricsHash,dataHash:digest(data),predictionsHash:numericDigest(pred)};
    result.verdict='Checkpoint frozen. Run the private sealed comparison on this snapshot. No settings change.';
  }
  return result;
}

export async function unseal(report,base,predictor=predict) {
  assert(process.env.SEALED==='1' && !process.env.CI && !process.env.GITHUB_ACTIONS,'Private end-of-phase evaluation only');
  assert(report.id===trial.id && report.status==='checkpoint' && report.checkpoint?.source===report.source,'No frozen checkpoint');
  const data=snapshot(report.source,'out/matches.json');
  assert.equal(digest(data),report.checkpoint.dataHash);
  const c=cohort(data,base,Date.parse(data.updated));
  assert(c.ready && c.events===report.events && c.matches.length===report.matches);
  const pred=await predictor(base,data,c.matches.map(({a,b,d,f})=>({a,b,d,f})));
  assert.equal(numericDigest(pred),report.checkpoint.predictionsHash,'Predictions differ from the checkpoint');
  const metrics=calculate(pred,c.matches);
  assert.equal(numericDigest(metrics),report.checkpoint.metricsHash);
  return metrics;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const base=snapshot(trial.frozen,'out/matches.json'), previous=read('out/recheck.json');
  if(process.argv.includes('--final')){
    console.log(JSON.stringify(await unseal(previous,base),null,2));
  }else{
    const source=git('rev-parse','HEAD'), data=read('out/matches.json');
    assert.equal(digest(data),digest(snapshot(source,'out/matches.json')),'Input must be committed');
    const settings=read('model-settings.json');
    assert.deepEqual(settings,snapshot(trial.frozen,'model-settings.json'),'Baseline changed. Review the protocol before continuing.');
    assert.equal(read('out/reg.json').id,trial.reg,'New regulation requires a new trial');
    const locked=Object.fromEntries(Object.entries(settings).filter(([,v])=>['number','boolean'].includes(typeof v)));
    const report=await review({base,previous,data,settings:locked,model:read('out/model.json'),source});
    const msg=`${report.reg} · ${report.events}/${trial.minEvents} events · ${report.matches}/${trial.minMatches} matches. ${report.verdict}`;
    console.log(msg);
    if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,msg+'\n');
    if(!process.argv.includes('--dry-run'))fs.writeFileSync('out/recheck.json',JSON.stringify(report,null,2)+'\n');
  }
}
