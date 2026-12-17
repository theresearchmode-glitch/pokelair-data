// ---------- helpers ----------
// One rounding rule for every printed percentage (Sim, Nov 2): 10 and up → whole number, under 10 → one decimal, under 0.1 → "<0.1".
// pctTxt(9.43) = "9.4%", pctTxt(23.6) = "24%". ptsTxt is the same rule for a change in points, without the % sign.
function ptsTxt(v){v=+v;if(!isFinite(v))return '—';const a=Math.abs(v);if(a===0)return '0';if(a<.1)return '<0.1';const r1=Math.round(a*10)/10;return (v<0?'−':'')+(r1>=10?String(Math.round(a)):r1.toFixed(1))}
function pctTxt(v){return ptsTxt(v)+'%'}
// a change in readiness, in points (Nov 2: "-2% ready" read like 2% of something): "+3 points ready", "−1 point ready", "no change"
function readyDelta(d){d=Math.round(+d||0);return d===0?'no change in ready':`${d>0?'+':'−'}${Math.abs(d)} point${Math.abs(d)===1?'':'s'} ready`}
function memberOf(s,i){const p=byName.get(s.n);if(!p)return null;const ab=s.a&&p.a.includes(s.a)?s.a:(metaAbility(p)||bestAbility(p));
  const sm=slotMoves(s,p),hi=slotItem(s,p);return {i,p,name:p.n,d:p.d,types:p.t,ability:ab,abChosen:!!(s.a&&p.a.includes(s.a)),mega:p.m,base:p.b,moves:sm.moves,custom:sm.custom,item:hi||defaultItem(p),heldItem:hi,spread:slotSpread(s,p)}}
// Nature and spread a member is shown with (Sim, Nov 9: the team sheet, the sheet fold and the share image all show the nature):
// your own spread, your nature on the most common points, or the most common spread; the nature falls back to the most common one.
function memberSpread(m){const own=m.spread,sp=own||(typeof commonSpread==='function'?commonSpread(m.p):null);
  let nat=sp&&sp.nat?sp.nat:'';if(!nat){try{nat=((setFor(m.p).na||[])[0]||[])[0]||''}catch(e){}}
  const mc=sp&&sp.mc?` Reg\u00a0${String(sp.mc).replace('-','\u2011')}`:''; /* Reg M-D day one: the carried Reg M-C ladder spreads say so (Dec 2) */
  return {sp,nat,src:own?(own.assumed?`Your nature, most common${mc} points`:'Your spread'):sp?`Most common${mc} spread`:'No spread data yet'}}
// Your nature and stat points (from a paste or link), in the same shape as commonSpread(): {nat,hp,atk,def,spa,spd,spe,mine:true}
function slotSpread(s,p){const x=s.sp&&s.sp[S.format];if(!x)return null;const cs=typeof commonSpread==='function'?commonSpread(p):null;
  // a team sheet gives a nature but no stat points: your nature on the most common spread, marked as assumed
  if(x.assumed){if(!cs)return null;return {nat:x.nat||cs.nat||null,hp:cs.hp,atk:cs.atk,def:cs.def,spa:cs.spa,spd:cs.spd,spe:cs.spe,mine:true,assumed:true,...(cs.mc?{mc:cs.mc}:{})}}
  if(!Array.isArray(x.v))return null;const v=x.v;
  return {nat:x.nat||(cs&&cs.nat)||null,hp:v[0],atk:v[1],def:v[2],spa:v[3],spd:v[4],spe:v[5],mine:true}}
// Held item: a Mega's stone is fixed; otherwise your pick for this format (s.it[format]) or the item most players run.
function defaultItem(p){try{if(p.m)return stoneFor(p)||'';const t=topItems(p);return t&&t.it[0]?t.it[0][0]:''}catch(e){return ''}}
function slotItem(s,p){if(p.m)return null;const c=s.it&&s.it[S.format];return c&&typeof c==='string'?c:null}
// Choice Scarf works against your own Trick Room: under it the faster Pokémon moves last, so the Scarf only makes its holder slower.
// Only when Trick Room is the main speed mode: with Tailwind on the team it's a backup and the Scarf still works (Oct 28)
function scarfTrClash(ms){const tr=ms.filter(m=>(m.moves||[]).some(x=>x&&x.name==='Trick Room'));if(!tr.length)return null;
  if(ms.some(m=>(m.moves||[]).some(x=>x&&x.name==='Tailwind')))return null;
  /* Nov 18: the same exemptions as the item check (54-items.js trMain): weather speed, or an Imprison Trick Room user */
  if(typeof trMain==='function'&&!trMain(ms))return null;
  const sc=ms.filter(m=>m.item==='Choice Scarf');return sc.length?{tr,sc}:null}
function clashText(c){const n=a=>a.map(m=>esc(m.d)).join(', ');const self=c.sc.length===1&&c.tr.length===1&&c.sc[0]===c.tr[0];
  return self?`${n(c.sc)} holds Choice Scarf and sets Trick Room. Once Trick Room is up, the Scarf makes it move later, and it stays locked into Trick Room until it switches. Give it a different item.`
    :`${n(c.sc)} hold${c.sc.length===1?'s':''} Choice Scarf, but ${n(c.tr)} sets Trick Room. Under Trick Room the slowest moves first, so the Scarf makes ${c.sc.length===1?'it':'them'} move later. Pick a different item, or drop Trick Room.`}
// The 4 moves a slot runs in the current format: your edits if you made any, else the popular set.
function slotMoves(s,p){const learn=new Set((LEARN[p.n]||[]).map(k=>MV[k].name));const c=s.mv&&s.mv[S.format];
  if(c){const names=c.map(x=>learn.has(x)?x:'');if(names.some(Boolean))return {names,moves:names.map(x=>mvByName.get(x)).filter(Boolean),custom:true}}
  const pm=popularMoves(p).slice(0,4);const names=pm.map(m=>m.name);while(names.length<4)names.push('');return {names,moves:pm,custom:false}}
// Nov 7: a team member the current regulation doesn't have (after a regulation change) is kept in storage, in case it comes
// back, but left out of every page. goneNote() says so instead of letting it vanish silently.
const goneOf=slots=>(slots||[]).filter(s=>s&&!byName.get(s.n)&&(s.n||s.gone)).map(s=>String(s.n||s.gone).replace(/-/g,' '));
const goneNote=slots=>{const g=goneOf(slots);if(!g.length)return '';const one=g.length===1,reg=typeof regName==='function'?regName():'this regulation';
  return `${esc(g.join(', '))} ${one?"isn't":"aren't"} legal in ${esc(reg)}, so ${one?'it is':'they are'} left out of this team. ${one?'It stays':'They stay'} saved in case ${one?'it comes':'they come'} back.`};
const members=()=>{const ms=S.slots.map(memberOf).filter(Boolean);return typeof assignItems==='function'?assignItems(ms):ms};
// The team as it can actually play for the type chart: only one Mega Evolves per battle, so with 2+ Megas every Mega but the
// chosen one (ui.megaPick, else the first) is read in its base form (types and ability). Moves and items stay.
function playForm(ms,pick=ui.megaPick){const megas=(ms||[]).filter(m=>m&&m.p&&m.p.m);if(megas.length<2)return ms;const keep=megas.find(m=>m.p.n===pick)||megas[0];
  return ms.map(m=>{if(!m||!m.p||!m.p.m||m===keep)return m;const b=byName.get(m.p.b);if(!b)return m;const ab=b.a.includes(m.ability)?m.ability:(metaAbility(b)||bestAbility(b));return {...m,types:b.t,ability:ab,d:b.d,mega:false,_base:true}})}
// Item Clause (VGC): no two Pokémon may hold the same item. The Team Score (strengthX) reads the team through this: items
// you picked stay as you picked them (two of the same makes the team illegal, see itemClause); a member on its default
// (most-used) item takes the most-used item nobody else on the team holds. Mega Stones are fixed.
// A default is also never an item that can't work on this team (a Terrain Seed nothing activates, Room Service with no
// Trick Room): those only count against a team when you picked them yourself.
function resolveItems(ms){if(typeof assignItems==='function')return assignItems(ms);if(!Array.isArray(ms))return ms;const used=new Set();for(const m of ms)if(m&&(m.heldItem||(m.p&&m.p.m))&&m.item)used.add(m.item);
  const ok=it=>it&&!used.has(it)&&itemWorks(ms,it);
  return ms.map(m=>{if(!m||m.heldItem||(m.p&&m.p.m)||!m.item)return m;if(ok(m.item)){used.add(m.item);return m}
    let alt='';try{const t=topItems(m.p);for(const r of (t&&t.it)||[]){const n=Array.isArray(r)?r[0]:r;if(ok(n)){alt=n;break}}}catch(e){}
    if(alt)used.add(alt);return {...m,item:alt,itemAuto:true}})}
function itemWorks(ms,it){if(SEED_T[it])return terrainSet(ms,SEED_T[it]);if(ROCK_W[it])return weatherSet(ms,ROCK_W[it]);if(it==='Room Service')return !!trPlan(ms);return true}
// weather rocks only extend a weather someone on the team sets (by ability or move)
const ROCK_W={'Damp Rock':'rain','Heat Rock':'sun','Smooth Rock':'sand','Icy Rock':'snow'},W_MOVE={rain:'Rain Dance',sun:'Sunny Day',sand:'Sandstorm',snow:'Snowscape'};
const weatherSet=(ms,w)=>(ms||[]).some(m=>m&&((typeof WEATHER_OF==='object'&&WEATHER_OF[m.ability]===w)||mvNames(m).includes(W_MOVE[w])));
const terrainSet=(ms,t)=>(ms||[]).some(m=>m&&(m.ability===t+' Surge'||mvNames(m).includes(t+' Terrain')||(t==='Electric'&&m.ability==='Hadron Engine')));
// Items you picked that break the Item Clause: [[item, [members holding it]]]
function itemClause(ms){const by=new Map();for(const m of ms||[]){const it=m&&m.heldItem;if(!it)continue;if(!by.has(it))by.set(it,[]);by.get(it).push(m)}
  return [...by].filter(([,a])=>a.length>1)}
const mvNames=m=>((m&&m._mv&&m._mv.length?m._mv:m&&m.moves)||[]).map(x=>x&&x.name).filter(Boolean);
// Trick Room plan: who sets it, who is slow enough to use it (base Speed 60 or less, the setter included) and whether the
// team also runs Tailwind (then Trick Room is a second mode, not the plan). Real Limitless teams (Oct 27): teams whose
// only speed control is Trick Room won 47.9% of games with 0-1 slow members vs 50.7% with 2-3.
const TR_SLOW=60;
function trPlan(ms){ms=ms||[];const set=ms.filter(m=>mvNames(m).includes('Trick Room'));if(!set.length)return null;
  return {set,slow:ms.filter(m=>m.p&&m.p.st&&m.p.st[5]<=TR_SLOW),tw:ms.some(m=>mvNames(m).includes('Tailwind')),scarf:ms.filter(m=>m.item==='Choice Scarf')}}
const SEED_T={'Psychic Seed':'Psychic','Electric Seed':'Electric','Grassy Seed':'Grassy','Misty Seed':'Misty'};
// deadItems / itemProblems / assignItems live in 54-items.js (one source for every tool)
// Box ownership: every regular form is caught separately (Wash Rotom is not Heat Rotom); a Mega comes from its base form.
const ownKey=p=>p.m?(p.n==='Meowstic-F-Mega'&&byName.has('Meowstic-F')?'Meowstic-F':p.b==='Floette'?'Floette-Eternal':p.b):p.n;
const inBox=p=>!!p&&S.box.includes(ownKey(p));
// Never-suggest list: excluding a Pokémon also excludes its Megas; excluding a Mega excludes only that Mega.
// Where suggestions come from: box only, box first then the roster, or the full roster; minus excluded Pokémon.
function suggestPool(){return (ui.pool==='box'?ROSTER.filter(inBox):ROSTER).filter(p=>!isExcl(p)&&!isTrap(p))}
const isExcl=p=>!!p&&(S.excl.includes(p.n)||(!!p.m&&S.excl.includes(ownKey(p))));
function modText(ab){const m=ABILITY_MODS[ab];if(!m)return'';return Object.entries(m).map(([t,v])=>v===0?`Immune to ${t}`:v<1?`Takes ½ from ${t}`:`Takes ${v}× from ${t}`).join(' · ')}
// Plain words for leftover weaknesses (more of your Pokémon weak to a type than resist it), used on pills.
// Phone layout: shorter lists and folded details so pages don't run on forever.
const PHONE=()=>{try{return !!(window.matchMedia&&window.matchMedia('(max-width:760px)').matches)}catch(e){return false}};
const wsTxt=a=>a.excess?`${a.excess} extra weakness${a.excess>1?'es':''}`:'No extra weaknesses';
const RC=x=>['b0','b1','b2','b3','b4'][Math.min(x,4)];
// Type-shape numbers behind the checklist, measured the same way on 377 real tournament teams (doubles).
// Defense points: type stacks, unresisted types, and how much of the meta hits 3+ of your Pokémon super effectively.
// Offense: share of the meta (usage-weighted top 30) that 2+ of your Pokémon hit super effectively, nudged by type coverage.
function proGrades(ms,useA){const th=metaThreats();if(!ms.length||!th.length)return null;const ctx=teamContext(useA?ms:[]),per=ms.map(m=>vsThreats(m,ctx,useA,th));
  const W=th.reduce((a,o)=>a+o.w,0)||1;let se2=0,danger=0;const thin=[];th.forEach((o,j)=>{const nh=per.filter(x=>x[j].off&&x[j].off.x>=2).length;if(nh>=2)se2+=o.w;else thin.push({o,nh});if(per.filter(x=>x[j].def&&x[j].def.x>=2).length>=3)danger+=o.w});se2/=W;danger/=W;
  const a=analyze(ms,useA),sh=typeShape(a),un=a.unresisted.length;
  const dp=(sh.maxStack>=3?2:sh.maxStack===2?1:0)+(sh.w3>=2?2:sh.w3)+(un>=2?1:0)+(danger>.66?1:danger>.56?.5:0);
  const dg=dp===0?0:dp<=1?1:dp<=2?2:dp<=3.5?3:4;
  const off=offenseCount(ms.flatMap(m=>attackEntries({...m,ability:useA?m.ability:null},m._mv||memberMoves(m).moves,ctx)));
  const oc=se2+(off>=18?.03:off>=17?0:-.05),og=oc>=.782?0:oc>=.747?1:oc>=.673?2:oc>=.577?3:4; // tournament p90/p75/p50/p25 (4-move sets)
  thin.sort((x,y)=>y.o.w-x.o.w);
  return {dg,og,se2,danger,dp,thin,full:ms.length===6}}
// Winning-team checklist: plain yes/no checks for what recent event winners usually have (rates measured live, see proLine).
// No check predicts wins on its own; they flag gaps, not quality.
/* Notes, not checks (Sim, Nov 9: "fake out is not something that is 100% essential for a team"). experiments/checks-real.mjs ran
   these checks on all 10,575 real team sheets: with player skill taken into account, passing speed control (-0.6 points, range
   -1.7 to +0.5), spread damage (+0.1, -1.1 to +1.4) or lead support (-1.6, -2.6 to -0.4) didn't help teams win. They're still
   shown, as notes: not counted in "X of N checks", never a fail mark, and suggestions don't chase them. */
const CK_NOTE='Optional: in 38,513 real games, with player skill taken into account, teams with it won no more often.';
// The chart can preview either Mega. Score one legal choice at a time and keep
// the one missing fewer type checks. Break ties by name so order never picks a plan.
function checkTypes(ms,useA){
  const megas=ms.filter(m=>m&&m.p&&m.p.m);
  if(megas.length<2)return analyze(ms,useA);
  let best=null;
  for(const m of megas){
    const a=analyze(playForm(ms,m.p.n),useA), sh=typeShape(a);
    const misses=Number(sh.maxStack>2)+Number(sh.w3>1);
    if(!best||misses<best.misses||(misses===best.misses&&m.p.n<best.name))best={a,misses,name:m.p.n};
  }
  return best.a;
}
function proChecks(ms,useA,opts){if(!ms.length)return null;const PG=proGrades(ms,useA);const a=checkTypes(ms,useA),sh=typeShape(a),out=[];
  const fullMs=ms.map(m=>m._mv&&m._mv.length?m:{...m,_mv:memberMoves(m).moves});
  {let gp=null;try{gp=gamePlan(fullMs)}catch(e){}const sp=gp&&gp.rows.find(r=>r.k==='speed')||{};
    out.push({k:'speed',note:true,ok:sp.st==='ok',part:sp.st==='part',label:'Speed control',have:(sp.who||'')+(sp.st==='part'?' (only some sets run it)':''),miss:'No Tailwind, Trick Room or weather speed core.',pro:CK_NOTE});
    const su=spreadUsers(fullMs);out.push({k:'spread',note:true,ok:su>=1,label:'Spread damage',have:su+' Pokémon with moves that hit both foes'+(su===1?' (most teams have 2)':''),miss:'No moves that hit both foes at once.',pro:CK_NOTE});
    const fi=fullMs.filter(m=>m.ability==='Intimidate'||relMove(m,ROLE.fake)[0]>=.3||relMove(m,ROLE.redir)[0]>=.3).map(m=>m.d);
    out.push({k:'fake',note:true,ok:fi.length>0,label:'Lead support',have:fi.join(', ')+' (Fake Out, Intimidate or redirection)',miss:'No Fake Out, Intimidate, Follow Me or Rage Powder.',pro:CK_NOTE});
    const mc=megaCount(ms);if(opts&&opts.itemsUnknown&&!mc){const can=ms.filter(m=>m.p.m||megasOf(m.p).length).map(m=>m.d);
      out.push({k:'mega',skip:true,ok:false,label:'Mega Evolution',have:'',miss:can.length?`Held items aren't listed for this team, so we can't tell which Pokémon Mega Evolved. Could Mega: ${can.join(', ')}.`:'Held items aren\'t listed, and none of these Pokémon can Mega Evolve.',pro:'Not counted'})}
    else out.push({k:'mega',ok:mc>=Math.min(1,megaGoal())||megaGoal()===0,label:'Mega Evolution',have:mc+' Mega'+(mc===1?'':'s')+(mc>1?' (you can only Mega one per game)':''),miss:'No Mega.',pro:proLine('mega','100% of event winners (81% bring 2)')});}
  const worst=a.rows.slice().sort((x,y)=>(y.w-y.r)-(x.w-x.r))[0];
  out.push({k:'stack',ok:sh.maxStack<=2,label:'No major weak spot',have:'No attack type hits 3+ more of yours than resist it',miss:worst?`${worst.atk} hits ${worst.w} of yours and only ${worst.r} resist${worst.r===1?'s':''}.`:'',pro:proLine('stack','91% of event winners')});
  const big=a.rows.filter(r=>r.w>=3).map(r=>r.atk);
  out.push({k:'w3',ok:sh.w3<=1,label:'Weak spots spread out',have:big.length?`Only ${big[0]} hits 3+ of yours`:'No type hits 3+ of yours',miss:`${big.join(' and ')} each hit 3+ of yours.`,pro:proLine('w3','78% of event winners')});
  // ready for the top threats (55-threats.js: real calcs with your sets against the sets most players run)
  {let RD=null;try{RD=typeof prepOf==='function'?prepOf(ms):null}catch(e){}if(RD){const pc=RD.score,un=RD.rows.filter(r=>r.level===0).sort((x,y)=>y.t.w-x.t.w).map(r=>r.t.d),unT=un.length?`; not ready for ${un.slice(0,3).join(', ')}${un.length>3?` and ${un.length-3} more`:''}`:'';
    out.push({k:'reach',ok:pc>=75,part:pc>=65,label:'Ready for the top threats',have:`Ready for ${pc}% of the top 30 threats${unT}`,miss:`Ready for only ${pc}% of the top 30 threats${unT}${ckWin.wmed!=null?` (recent event winners: ${ckWin.wmed}% at the median)`:''}.`,pro:proLine('reach','most recent event winners')})}}
  // items: Item Clause and items that can't work here (a row only when there's a problem, so clean teams keep the same checks)
  {let ip=[];try{ip=typeof itemProblems==='function'?itemProblems(ms):[]}catch(e){}if(ip.length)out.push({k:'items',ok:false,label:'Items work',have:'',miss:ip.map(x=>x.why).join(' '),pro:'VGC rule: each item once per team'})}
  // partly there (Trick Room with too few slow attackers, priority instead of speed control…) shows as ~ and doesn't count as passed
  const cnt=out.filter(x=>!x.skip&&!x.note);return {items:out,pass:cnt.filter(x=>x.ok).length,n:cnt.length,full:ms.length===6,PG}}
// a team check's state (shared with the rebuild, R4 Nov 11): unk / part / note / ok / no, with its mark and spoken word
const CK_MARK={unk:['?','unknown'],part:['~','partly'],note:['i','note'],ok:['✓','yes'],no:['✗','no']};
const ckState=x=>x.skip?'unk':x.soft?'part':x.note&&!x.ok?'note':x.ok?'ok':x.part?'part':'no';
const ckIcon=x=>{const k=ckState(x);return `<span class="ck ${k}" aria-label="${CK_MARK[k][1]}">${CK_MARK[k][0]}</span>`};
// same item assignment as the open team (members()), so a saved team shows the same checks as when it's open
function teamRating(slots){const m0=slots.map(memberOf).filter(Boolean),ms=typeof assignItems==='function'?assignItems(m0):m0;return {ms,a:analyze(ms,true)}}
// toast(text, true) adds an Undo button (and stays up longer) for changes that replace team members
/* Darkrai (Sim, Nov 9) on plain confirmations only (saved, copied, imported, opened, deleted, cleared), never on notices that
   carry team data, grades or warnings; set by app/build.mjs as window.NP_MASCOT */
const TOAST_DK=/^(Saved|Team link copied|Box link copied|Stat points saved|Spread saved|Nature saved|Imported|Opened|Deleted|Team cleared)\b/;
function toast(t,undo){const el=$('toast');const dk=TOAST_DK.test(t)&&typeof AR==='object'&&AR.mascot?AR.mascot():null;el.innerHTML=(dk?`<img class="toastdk" src="${window.NP_MASCOT}" alt="" width="36" height="36">`:'')+(dk?`<span class="toastt">${esc(t)}</span>`:esc(t))+(undo&&ui.undo?' <button type="button" class="tundo" id="toastUndo">Undo</button>':'');el.hidden=false;clearTimeout(toast._t);toast._t=setTimeout(()=>el.hidden=true,undo?6000:2200)}
// remember the team before a change, so Undo can put it back
function keepUndo(){ui.undo={slots:JSON.parse(JSON.stringify(S.slots)),loadedId:S.loadedId}}
// Undo bar (Nov 7, Sim: "I should be able to revert a suggestion in 1 click"): every suggestion applied is kept (up to 8), and
// a bar above the suggestions offers Undo for the last one until the team is changed some other way. Undo again steps back further.
const slotsKey=()=>S.slots.map(x=>x.n||'').join();
function undoMark(label){if(!ui.undo)return;const st=ui.undoStack||(ui.undoStack=[]);if(st.length&&st[st.length-1].after!==slotsKey()&&st[st.length-1].after!==ui.undo.slots.map(x=>x.n||'').join())st.length=0;
  st.push({slots:ui.undo.slots,loadedId:ui.undo.loadedId,label,after:slotsKey()});if(st.length>8)st.shift()}
function undoTop(){const st=ui.undoStack;if(!st||!st.length)return null;const t=st[st.length-1];if(t.after!==slotsKey()){ui.undoStack=[];return null}return t}
function undoBarHtml(){const t=undoTop();return t?`<div class="chundo" role="status"><span class="t">Applied <b>${esc(t.label)}</b></span><button type="button" class="chghost chundob" data-undobar>Undo</button></div>`:''}
function undoBarSync(){document.querySelectorAll('.chundohost').forEach(h=>{const x=undoBarHtml();if(h.innerHTML!==x)h.innerHTML=x})}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-undobar]');if(!b)return;const t=undoTop();if(!t)return;ui.undoStack.pop();
  S.slots=JSON.parse(JSON.stringify(t.slots));fixSlots();S.loadedId=t.loadedId;ui.undo=null;keepScroll(()=>render());toast(`Undone: ${t.label}`)});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#toastUndo');if(!b||!ui.undo)return;
  /* code review A2-M7: an Undo toast undoes only its own change; if the team was changed again since, nothing is rolled back */
  if(ui.undoAfter&&ui.undoAfter!==JSON.stringify(S.slots)){ui.undo=null;ui.undoAfter=null;toast('The team changed since then, so nothing was undone');return}const u=ui.undo;ui.undo=null;ui.undoAfter=null;
  S.slots=u.slots;fixSlots();S.loadedId=u.loadedId;keepScroll(()=>render());toast('Change undone')});

// How often recent event winners pass each check, measured live from the Events data (each winner's real team and moves),
// so the claims under the checklist stay true as the meta moves. Computed in small idle chunks after the data loads.
let ckWin={key:null,rates:null,two:null,busy:false,wmed:null};
// Before the live rates are measured (or with too few winners), no number is shown: never a stale hard-coded one.
function proLine(k,fb){const r=ckWin.rates&&ckWin.rates[k];if(!r||r[1]<20)return 'most recent event winners';
  return `${Math.round(100*r[0]/r[1])}% of ${r[1]} recent event winners${k==='mega'&&ckWin.two!=null?` (${Math.round(100*ckWin.two/r[1])}% bring 2)`:''}`}
// Team Score's track record, measured live: inside each recent event's top cut, take every pair of teams that finished in
// different places and check whether the one with the higher Team Score finished higher. 50% would mean no better than a
// coin flip. Computed in small idle chunks; refreshed whenever the events, the model or the meta data change.
let tsTrack={key:null,busy:false,res:null};
function trackRefresh(){const E=META.events;if(!E||!modelOK())return;const key=E.updated+'|'+E.events.length+'|'+metaVersion;if(tsTrack.key===key||tsTrack.busy)return;
  tsTrack.busy=true;const evs=E.events.slice();let i=0,agree=0,pairs=0,nev=0;
  const mk=t=>assignItems(t.mons.map(m=>{const p=byName.get(m.n);const mv=(m.mv||[]).map(x=>mvByName.get(x)).filter(Boolean);const it=!p.m&&m.i&&typeof m.i==='string'?m.i:null;return {...memberFrom(p,p.a.includes(m.a)?m.a:undefined),i:-1,p,d:p.d,moves:mv,_mv:mv,custom:true,heldItem:it,item:it||defaultItem(p),mega:p.m,base:p.b,types:p.t}}));
  const step=()=>{const t0=Date.now();try{while(i<evs.length&&Date.now()-t0<15){const ev=evs[i++];
      const sc=(ev.top||[]).filter(t=>t&&t.mons&&t.mons.length===6&&t.mons.every(m=>byName.get(m.n))).map(t=>({pl:t.place,s:tsOf(mk(t))})).filter(x=>x.s!=null);if(sc.length>=2)nev++;
      for(let a=0;a<sc.length;a++)for(let b=a+1;b<sc.length;b++){const A=sc[a],B=sc[b];if(A.pl===B.pl||A.s===B.s)continue;pairs++;if((A.s>B.s)===(A.pl<B.pl))agree++}}}
    catch(e){tsTrack.busy=false;return}
    if(i<evs.length){setTimeout(step,30);return}
    tsTrack={key,busy:false,res:pairs>=200?{acc:agree/pairs,pairs,events:nev}:null};safe('track record',()=>render())};
  setTimeout(step,1200)}
// one plain sentence for the track record, or '' before it's measured
function trackLine(){const r=tsTrack.res;if(!r)return '';return `Track record: in ${r.events} recent events, the team with the higher Team Score finished higher in ${Math.round(r.acc*100)}% of ${r.pairs.toLocaleString('en-US')} head-to-head pairs (50% would be a coin flip).`}
// Only the My team checklist shows these numbers (load speed, Nov 1): other pages don't start the ~120-team pass, and the
// checklist says "most recent event winners" until it's measured
function ckWinNeeded(){return typeof view==='undefined'||view==='report'||view==='build'||view==='coverage'}
function ckWinRefresh(){const E=META.events;if(!E)return;
  // load speed (Nov 1): this pass is ~120 full team calcs (long tasks on a phone); while the data is still arriving every new piece
  // would restart it, so it waits until the pieces have stopped for 1.5 s, then runs once
  {const q=performance.now()-META_AT;if(META_AT&&q<1500){clearTimeout(ckWinRefresh.t);ckWinRefresh.t=setTimeout(()=>safe('checklist claims',ckWinRefresh),1550-q);return}}const key=E.updated+'|'+E.events.length+'|'+metaVersion+'|'+megaGoal()+'|'+modelOK();if(ckWin.key===key||ckWin.busy)return;
  // the same data as last visit (every document's date, the events list, the Mega setting): reuse the numbers saved then
  // instead of the ~120-team pass (load speed, Nov 1). New data has new dates, so it's measured again.
  const skey=JSON.stringify([Object.keys(DATA_AT).sort().map(k=>k+DATA_AT[k]),E.events.length,(E.events[0]||{}).id||'',(E.events[E.events.length-1]||{}).id||'',megaGoal(),modelOK()]);
  {const c=LS.get('np.ckwin',null);if(c&&c.k===skey&&c.v&&c.v.rates){ckWin=Object.assign({},c.v,{key,busy:false,track:ckWin.track||null});safe('checklist claims',()=>bgRender());return}}
  // code review B-C1 (Nov 16): the daily data job works these numbers out once (ckwin-snapshot.mjs) and stores them with the events, stamped
  // with the events' and the model's dates and the Mega setting; when all match, the visitor's phone skips the ~120-team pass
  {const P=E.ckwin,Md=META.model;if(P&&P.v&&P.v.rates&&P.ev===E.updated&&P.n===E.events.length&&Md&&P.model===Md.updated&&P.mega===megaGoal()&&modelOK()){ckWin=Object.assign({},P.v,{key,busy:false,track:ckWin.track||null});try{LS.set('np.ckwin',{k:skey,v:P.v})}catch(e){}safe('checklist claims',()=>bgRender());return}}
  const list=E.events.map(ev=>ev.top[0]).filter(t=>t&&t.place===1&&t.mons.length===6&&t.mons.every(m=>byName.get(m.n)));if(list.length<20)return;
  ckWin.busy=true;const acc={},wts=[],se2s=[];let i=0,two=0,n=0,pend=null;
  // runs only while the browser is idle, in short slices, so it never competes with scrolling (Nov 5)
  const later=f=>typeof requestIdleCallback==='function'?requestIdleCallback(f,{timeout:1500}):setTimeout(f,30);
  // and waits while the page is being scrolled
  if(!ckWin.scrollHook){ckWin.scrollHook=1;const busy=()=>{ckWin.lastScroll=Date.now()};addEventListener('scroll',busy,{passive:true});
    /* speed audit Nov 16: also waits while the visitor taps or types, so a tap never queues behind a team calc */for(const ev of ['pointerdown','keydown','input'])addEventListener(ev,busy,{passive:true,capture:true})}
  const step=dl=>{if(Date.now()-(ckWin.lastScroll||0)<500){setTimeout(()=>later(step),300);return}const t0=Date.now(),budget=dl&&dl.timeRemaining?Math.max(3,Math.min(8,dl.timeRemaining()-1)):6;try{while((i<list.length||pend)&&Date.now()-t0<budget){
      /* speed audit Nov 16 (4x CPU: 72 long tasks, longest 378 ms): one team's two calcs used to run back to back in one slice; now its
         checklist runs in the next slice (same order, same numbers), so no slice holds the page for two calcs */
      if(pend){const ms=pend;pend=null;const CK=proChecks(ms,true);if(!CK)continue;n++;if(CK.PG&&isFinite(CK.PG.se2))se2s.push(CK.PG.se2);for(const x of CK.items){if(x.skip)continue;const a=acc[x.k]||(acc[x.k]=[0,0]);a[1]++;if(x.ok)a[0]++}if(ms.filter(m=>m.p.m).length===2)two++;continue}
      const t=list[i++];
      // each winner read with its own moves and held item, as registered
      const ms=assignItems(t.mons.map(m=>{const p=byName.get(m.n);const mv=m.mv.map(x=>mvByName.get(x)).filter(Boolean);const it=!p.m&&m.i&&typeof m.i==='string'?m.i:null;return {...memberFrom(p,p.a.includes(m.a)?m.a:undefined),i:-1,p,d:p.d,moves:mv,_mv:mv,custom:true,heldItem:it,item:it||defaultItem(p),mega:p.m,base:p.b,types:p.t}}));
      if(typeof tsOf==='function'){const t=tsOf(ms);if(t!=null)wts.push(t)}
      pend=ms}}
    catch(e){ckWin.busy=false;return}
    if(i<list.length||pend){later(step);return}
    wts.sort((a,b)=>a-b);se2s.sort((a,b)=>a-b);ckWin={key,rates:acc,two,busy:false,wmed:wts.length>=20?wts[wts.length>>1]:null,wq75:wts.length>=20?wts[Math.floor(wts.length*.75)]:null,se2med:se2s.length>=20?se2s[se2s.length>>1]:null,track:ckWin.track||null};try{LS.set('np.ckwin',{k:skey,v:{rates:ckWin.rates,two:ckWin.two,wmed:ckWin.wmed,wq75:ckWin.wq75,se2med:ckWin.se2med}})}catch(e){}safe('checklist claims',()=>bgRender())};
  setTimeout(()=>later(step),400)}
/* One rounding rule for every printed percentage (Nov 2, "numbers read like school grades"): 10 or more → whole number,
   under 10 → one decimal, under 0.1 → "<0.1". v is already a percentage (12.6, not .126); sign=false drops the "%".
   (11-game-plan.js keeps its own local pctTxt for a different job, so this one is pctFmt.) */
function pctFmt(v,sign=true){if(v==null||v===''||!isFinite(+v))return '–';v=+v;const a=Math.abs(v),s=sign?'%':'';
  if(a===0)return '0'+s;if(a<.1)return (v<0?'>−':'<')+'0.1'+s;return (v<0?'−':'')+(a>=9.95?String(Math.round(a)):a.toFixed(1))+s}

/* win rates keep one decimal (Sim, Nov 2): 51.6% and 52.0% must not both read 52%; every other % follows pctFmt */
function winFmt(v){if(v==null||v===''||!isFinite(+v))return '–';return (+v).toFixed(1)+'%'}
/* No real player names on the site (Sim, Nov 10; kids use it, launch is public): a tournament team is shown by its result instead,
   "1st place", "1st place · 7-2", "Went 6-2". The data keeps the name only to match a team with its own sets (never shown). */
function ordTxt(n) { n = +n; const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
/* Sim, Nov 10: in the Pokémon world's words, the team that won its event is the Champion and every other team a Challenger */
function teamWho(t) { if (!t) return 'Challenger'; const r = String(t.record || ''), m = r.match(/#(\d+)/), place = +t.place || (m ? +m[1] : 0), wl = (r.match(/\b(\d+-\d+(?:-\d+)?)\b/) || [])[1];
  if (place === 1) return `Champion${wl ? ' · ' + wl : ''}`;
  return `Challenger${place ? ' · ' + ordTxt(place) + ' place' : ''}${wl ? ' · ' + wl : ''}`; }
/* a short event name for tight lists ("2027 Gdańsk Pokémon Regional Championships · 758 players" -> "Gdańsk Regional") */
function evShort(s) { s = String(s || '').split(' · ')[0].replace(/^\d{4}\s+/, '').replace(/\s*Pokémon\s+/, ' ').replace(/Regional Championships?/i, 'Regional').replace(/International Championships?/i, 'Internationals').replace(/World Championships?/i, 'Worlds').replace(/\s+/g, ' ').trim();
  /* small touches pass 3 (Nov 26): cut at the last whole word, never mid-word ("Buenos Aires Special Champi…" on Test Run), nor inside an emoji */
  if (s.length <= 28) return s; const c = s.slice(0, 28), sp = s[28] === ' ' ? 28 : c.lastIndexOf(' ');
  return (sp >= 12 ? c.slice(0, sp) : [...s].slice(0, 26).join('')).replace(/[\s|·;,:–-]+$/, '').trim() + '…'; }
// copy text to the clipboard (moved unchanged from 45-team-links.js, R4 Nov 11)
async function copyText(t) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
  if (!ok) { try { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) {} }
  return ok; }
