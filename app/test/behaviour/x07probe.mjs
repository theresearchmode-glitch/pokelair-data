import {open,setGroup,closeAll,TEAM} from './harness.mjs'; setGroup('A-team');
let bad=0,n=0; const end=Date.now()+20*60e3;
for(let i=0;i<60&&Date.now()<end;i++){ let r; try{
 r=await open({team:TEAM}); await r.ui.go('My Team',300); await r.ui.waitText(/Strength Score/,12000); await r.ui.settle();
 await r.ui.openFold('Things to Know',true,600); await r.ui.choose('Defense',800);
 await r.pg.evaluate(()=>{window.__L=[];let b=null;const t0=performance.now(),L=x=>__L.push([Math.round(performance.now()-t0),x]);
  const f=()=>{const n=[...document.querySelectorAll('.mtf-plan')].find(e=>e.getClientRects().length);if(n!==b){L(n?'plan button new':'plan button gone');b=n;}
   const y=n?Math.round(n.getBoundingClientRect().top)+' doc '+Math.round(n.getBoundingClientRect().top+scrollY):null;if(y!==window.__y){L('top '+y);window.__y=y;}requestAnimationFrame(f)};f();
  for(const k of ['pointerdown','pointercancel','mousedown','mouseup','click'])document.addEventListener(k,e=>L(k+' at '+Math.round(e.clientY)+' on '+(e.target.className||e.target.tagName)+' trusted '+e.isTrusted),true);
  const o=V2.openGamePlan;V2.openGamePlan=function(){L('openGamePlan');return o.apply(this,arguments)};
  const c=V2.closeSheet;V2.closeSheet=function(){if(V2._sheet)L('closeSheet '+String(new Error().stack).replace(/\n/g,' < ').slice(0,300));return c.apply(this,arguments)};
  addEventListener('popstate',()=>L('popstate'));});
 await r.ui.choose('Whole roster',900); await r.ui.settle(); let err='';
 try{await r.ui.tapText(/^Game [Pp]lan( ›)?($| How to play)/,900);}catch(e){err=String(e.message).slice(0,100);}
 const s=!!(await r.ui.gamePlanSheet()); n++; const log=()=>r.pg.evaluate(()=>JSON.stringify(__L).slice(0,3500));
 if(!s||err){bad++;const a=await log();await r.pg.waitForTimeout(3000);console.log('BAD',i,err,'later',!!(await r.ui.gamePlanSheet()),await log());}
 else if(i===0)console.log('good example',await log());
 }catch(e){console.log('setup error',i,String(e.message).slice(0,150));} try{await r.close();}catch(e){} }
console.log('probe:',bad,'bad of',n); await closeAll();
