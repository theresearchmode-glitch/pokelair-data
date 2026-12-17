import assert from 'node:assert/strict';
import {trial,cohort,calculate,predictionInput,digest} from './md-trial.mjs';
import {review,unseal} from '../weekly-recheck.mjs';
const base={reg:trial.reg,events:[['old','2026-12-02']],teams:[],feats:[],decks:[],m:[]};
const data={reg:trial.reg,updated:'2027-01-15T08:00:00Z',teams:['A|B|C|D|E|F','H|I|J|K|L|M'],feats:['A@Item','M@Item'],decks:[[0],[1]],
  events:Array.from({length:20},(_,i)=>['id'+i,trial.from]),
  m:Array.from({length:2000},(_,i)=>[0,1,i%2,Math.floor(i/100),0,1,i%100+1,0,1])};
const now=Date.parse(data.updated);
const check=m=>cohort(m,base,now);
const c=check(data);
assert(c.ready && c.matches.length===2000 && c.events===20);
assert(!check({...data,m:data.m.slice(1)}).ready);
const events=data.events.slice();
events[0]=['old',trial.from]; events[1]=['sd-ladder',trial.from]; events[2]=['prior','2026-12-18']; events[3]=['open','2027-01-15'];
assert.equal(check({...data,events}).matches.length,1600);
assert.equal(check({...data,m:[[0,0,1,1],[0,1,.5,2],data.m[0]]}).matches.length,1);
assert(!check({...data,m:data.m.map((g,i)=>i<100?[0,1,1,1,2,3,i+1,0,1]:g)}).ready);
for(const bad of [{events:[]},{reg:'M-C'},{m:[]},{updated:'2026-12-02'},{updated:'oops'},{decks:[]},{m:[...data.m,data.m[0]]},{m:[[0,1,1,299]]},{m:[[0,1,null,0]]},{events:[...data.events,data.events[0]]}])
  assert.throws(()=>check({...data,...bad}));
const {m,pairs}=predictionInput(base,data,c.matches);
assert.deepEqual(m.m,[]); assert.deepEqual(m.events,base.events); assert.equal(pairs.length,2000);assert.equal(m.teams.length,2);
let calls=0;
const predictor=async (b,d,rows)=>{
  calls++;
  assert(rows.every(r=>!('result' in r)));
  return rows.map((row,j)=>({locked:0,raw:0,early:j%2?-11:11,readiness:0}));
};
const input={base,data,settings:{},source:'a'.repeat(40),model:{reg:'M-D',updated:data.updated,ships:false},now,predictor};
const waiting=await review({...input,data:{...data,m:data.m.slice(0,50)}});
assert.equal(waiting.status,'collecting'); assert(!waiting.checkpoint);
const before=await review({...input,data:{...data,m:[[0,1,.5,0]]}});
assert.equal(before.matches,0);
await assert.rejects(review({...input,predictor:async()=>[]}));
await assert.rejects(review({...input,previous:waiting,data:{...data,m:data.m.slice(0,1)}}));
const saved=process.env.SEALED;
try {
  delete process.env.SEALED;
  await assert.rejects(review(input),/SEALED/);
  await assert.rejects(unseal(waiting,base));
  process.env.SEALED='1';
  const final=await review(input);
  assert.equal(final.status,'checkpoint');assert.equal(final.checkpoint.dataHash,digest(data));
  assert.equal(final.checkpoint.metricsHash.length,64);assert(!JSON.stringify(final).includes('logLoss'));
  const n=calls;
  const repeated=await review({...input,previous:final});
  assert.deepEqual(repeated.checkpoint,final.checkpoint);assert.equal(n,calls);
}finally{if(saved==null)delete process.env.SEALED;else process.env.SEALED=saved}
const tied=calculate([{locked:0,raw:0,early:0,readiness:0}],[{i:0,result:1}]);
assert.equal(tied.blend.accuracy,.5);assert.equal(tied.earlyAccuracy,.5);
assert.equal(tied.raw.brier,.25);assert.equal(tied.locked.logLoss,Math.log(2));
assert.deepEqual(tied.raw.blendMinusBaseline95,[0,0]);
console.log('Weekly trial fixtures passed');
