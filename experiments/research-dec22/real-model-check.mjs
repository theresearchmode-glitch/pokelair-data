import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [,,S,file,cutsS,reg]=process.argv,cuts=cutsS.split(','),M=JSON.parse(fs.readFileSync(`${S}/rsdata/${file}.json`)),N=M.nOldEvents,D=i=>M.events[i][1];
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;const add=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const kinds={cold:0,carry:.3,coin:.3},out={};
for(const c of cuts){const end=add(c,+(process.env.SPAN||7))<'2027-01-01'?add(c,+(process.env.SPAN||7)):'2027-01-01';for(const k in kinds){const keep=M.m.filter(g=>g[2]!==.5&&D(g[3])<end&&(kinds[k]||g[3]>=N)).map(g=>k==='coin'&&g[3]<N?[g[0],g[1],rnd()<.5?1:0,...g.slice(3)]:g);
 const f=`${S}/chk/m.json`;fs.writeFileSync(f,JSON.stringify({...M,reg,m:keep}));const o=`${S}/chk/${file}-${c}-${k}.json`;
 execFileSync('node',['chk-model.mjs'],{cwd:S+'/res',env:{...process.env,MATCHES:f,TEST_DATE:c,TRAIN_ONLY:'1',CARRY:String(kinds[k]),DUMP:o,MODEL_OUT:S+'/chk/x.json'},stdio:['ignore','ignore','inherit'],maxBuffer:1<<28});(out[k]??=[]).push(JSON.parse(fs.readFileSync(o)))}
 const L=(e,r)=>Math.log(1+Math.exp(r?-e:e));console.log(c,out.cold.at(-1).length,Object.keys(kinds).map(k=>{const p=out[k].at(-1);return `${k} ll ${(p.reduce((a,[e,r])=>a+L(e,r),0)/p.length).toFixed(4)} pick ${(100*p.filter(([e,r])=>(e>0)===(r===1)).length/p.length).toFixed(1)}`}).join(' | '))}
// tournament bootstrap of carry - cold
for(const [nm,a,b] of [['weeks 1-2',0,2],['weeks 2-4',1,4],['weeks 1-4',0,4],['later',4,99]]){const X=out.cold.slice(a,b).flat(),Y=out.carry.slice(a,b).flat(),Z=out.coin.slice(a,b).flat();if(!X.length)continue;const L=(e,r)=>Math.log(1+Math.exp(r?-e:e));
 for(const [n2,Q] of [['carry',Y],['coin control',Z]]){const by=new Map();X.forEach((x,i)=>{const e=by.get(x[2])||[0,0,0];e[0]+=L(Q[i][0],x[1])-L(x[0],x[1]);e[1]+=((Q[i][0]>0)===(x[1]===1))-((x[0]>0)===(x[1]===1));e[2]++;by.set(x[2],e)});const v=[...by.values()],st=[];
 for(let t=0;t<2000;t++){let s=[0,0,0];for(let i=0;i<v.length;i++){const e=v[Math.floor(rnd()*v.length)];s=s.map((q,j)=>q+e[j])}st.push([s[0]/s[2],100*s[1]/s[2]])}
 const q=(j,p)=>st.map(x=>x[j]).sort((a,b)=>a-b)[Math.floor(p*2000)],T=v.reduce((s,e)=>s.map((q,j)=>q+e[j]),[0,0,0]);console.log(`${nm} ${n2}: games ${T[2]} events ${v.length} log-loss ${(T[0]/T[2]).toFixed(4)} [${q(0,.025).toFixed(4)}, ${q(0,.975).toFixed(4)}] pick ${(100*T[1]/T[2]).toFixed(2)} [${q(1,.025).toFixed(2)}, ${q(1,.975).toFixed(2)}]`)}}
