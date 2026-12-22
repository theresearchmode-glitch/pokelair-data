// ---------- set data: moves, items, abilities, natures, teammates ----------
// Every field comes from the first source that has it, so a gap in one source never hides another's data.
// Best first: the live in-game list (refreshed daily, top Pokémon only), then the official in-game data built
// into this page (every eligible Pokémon), then tournament and Showdown lists. A Mega uses Showdown's
// Mega-specific set first, because the in-game data counts a Mega under its base form.
const FK=f=>f==='singles'?'S':'D';
// Blue and White plumage have no separate in-game file; they share Green's and Yellow's (same abilities).
const SHARED={'Squawkabilly-Blue':'Squawkabilly','Squawkabilly-White':'Squawkabilly-Yellow'};
function gameKey(p){if(SHARED[p.n])return SHARED[p.n];if(!p.m)return p.n;if(p.n==='Meowstic-F-Mega')return 'Meowstic-F';return ownKey(p)}
const hasSet=t=>!!t&&((t.mv&&t.mv.length)||(t.it&&t.it.length)||(t.ab&&t.ab.length));
// A row for exactly this form. Only a Mega may fall back to its base form's row (never Wash Rotom to Rotom).
function findIn(d,p,exact){if(!d||!d.top)return null;const t=d.top.find(t=>t.n===p.n&&hasSet(t));if(t||exact||!p.m)return t||null;
  return d.top.find(t=>t.n===gameKey(p)&&hasSet(t))||null}
const pairsOf=(a,f)=>{const o=[];for(let i=0;i+1<a.length;i+=2){const n=f(a[i]);if(n!=null&&a[i+1]>0)o.push([n,a[i+1]])}return o};
let gameCache=new Map();
/* a new regulation's first days (Reg M-D, Dec 2): no list of the new regulation carries a set yet, so the built-in Reg M-C set snapshots
   (SETS: in-game and Showdown) are used for sets and spreads, as the Strength Score is "Graded against Reg M-C's teams until Reg M-D results
   arrive" (V2.scoreSrc). Without them every Pokémon got a guessed set from its learnset (Mega Charizard Y: Overheat, Fly, Double-Edge,
   Earthquake; Incineroar without Fake Out) under "the set most players run". As soon as any list of the new regulation has sets, the
   built-in ones are refused again (Nov 7: a new regulation's own data is never topped up with the old one's). */
function setsFallback(){if(builtinOk())return false;try{return !['ingame','tour','ladder'].some(k=>{const d=META[SRC[k]];return d&&Array.isArray(d.top)&&d.top.some(hasSet)})}catch(e){return false}}
function gameRow(p,fmt){const fb=setsFallback();if(!builtinOk()&&!fb)return null;const k=(fb?'F':'')+FK(fmt)+'|'+p.n;if(gameCache.has(k))return gameCache.get(k);
  const r=typeof SETS==='object'&&SETS[FK(fmt)][gameKey(p)];let o=null;
  if(r)o={n:gameKey(p),partial:!!r[5],mv:r[5]?[]:pairsOf(r[0],i=>MV[i]?MV[i].name:null),it:pairsOf(r[1],i=>SETS.IT[i]),ab:pairsOf(r[2],x=>x),na:pairsOf(r[3],i=>SETS.NAT[i]),tm:r[4].map(i=>ROSTER[i]?[ROSTER[i].n,null]:null).filter(Boolean),shared:!!SHARED[p.n]};
  gameCache.set(k,o);return o}
function sdRow(p,fmt){const fb=setsFallback();if(!builtinOk()&&!fb)return null;const k=(fb?'F':'')+'M'+FK(fmt)+'|'+p.n;if(gameCache.has(k))return gameCache.get(k);
  const r=typeof SETS==='object'&&SETS['M'+FK(fmt)][p.n];let o=null;
  if(r)o={n:p.n,mv:pairsOf(r[0],i=>MV[i]?MV[i].name:null),na:r[1].map(i=>[SETS.NAT[i],null]),tm:r[2].map(i=>ROSTER[i]?[ROSTER[i].n,null]:null).filter(Boolean),it:[],ab:[],u:r[3],raw:r[4],cut:r[5]};
  gameCache.set(k,o);return o}
const STONE_RE=/^(?!Eviolite$).*(?:ite( [XYZ])?|inite)$/; // Nov 15 (code review A4): Eviolite ends in 'ite' but is no Mega Stone; paste, team links and the Calc dropped it
// Moves under 80% accuracy. Only worth running with No Guard (or the weather that makes them sure-hit).
const LOW_ACC=new Set(['Zap Cannon','Inferno','Dynamic Punch','Grass Whistle','Sing','Supersonic','Hypnosis','Lovely Kiss','Sleep Powder','Stun Spore','Poison Powder','Focus Blast','Iron Tail','Mega Kick','Thunder','Blizzard','Hurricane','Fissure','Guillotine','Horn Drill','Sheer Cold','Sweet Kiss','Dark Void','Magma Storm','Smog','Slam','Submission']);
// Moves a plain form shouldn't inherit from its Mega's set: species-level rows (the in-game data, tournament and
// ladder lists) count Mega users under the plain name, so plain Raichu picked up Mega Raichu Y's No Guard Zap Cannon.
const MEGA_AB_MOVES={'Drought':['Solar Beam','Solar Blade','Weather Ball'],'Mega Sol':['Solar Beam','Solar Blade','Weather Ball'],'Drizzle':['Weather Ball','Thunder','Hurricane'],'Sand Stream':['Weather Ball'],'Snow Warning':['Weather Ball','Blizzard','Aurora Veil']};
const ATE_AB=new Set(['Aerilate','Pixilate','Refrigerate','Galvanize','Dragonize']);
function dropMegaMoves(p,mv){if(p.n!==p.b&&p.n!=='Floette-Eternal')return mv;
  const megaAb=new Set(ROSTER.filter(q=>q.m&&q.b===p.b).flatMap(q=>q.a).filter(a=>!p.a.includes(a)));if(!megaAb.size&&!ROSTER.some(q=>q.m&&q.b===p.b))return mv;
  const bad=n=>{const m=mvByName.get(n);if(megaAb.has('No Guard')&&LOW_ACC.has(n))return true;
    for(const a of megaAb)if(MEGA_AB_MOVES[a]&&MEGA_AB_MOVES[a].includes(n))return true;
    if(m&&m.type==='Normal'&&m.cat>0&&!p.t.includes('Normal')&&[...megaAb].some(a=>ATE_AB.has(a)))return true;return false};
  // a special Mega (Mega Garchomp Z) leaks special attacks into a physical plain form's set, and the reverse
  const st=p.st||[0,0,0,0,0,0],megas=ROSTER.filter(q=>q.m&&q.b===p.b&&q.st);
  const offSide=st[1]-st[3]>=30&&megas.some(q=>q.st[3]>q.st[1])?2:st[3]-st[1]>=30&&megas.some(q=>q.st[1]>q.st[3])?1:0;
  const out=mv.filter(([n])=>{if(bad(n))return false;if(!offSide)return true;const m=mvByName.get(n);return !(m&&m.cat===offSide&&m.bp>0)});return out.length>=3?out:[]}
let setCache=new Map();
// pref: which doubles list leads ('ingame', 'tour' or 'ladder'); defaults to the one picked on the Meta tab.
// fmt 'singles' is still live: the page is doubles only, but singles sets are the fallback when doubles has none (OTHER()).
/* Nov 29 (code review batch, legality-check): an item a player typed that isn't a Champions item (Pixie Plate on one Sylveon sheet, 0.1%)
   is never shown in a set; the list is items-list.js REGMC_ITEMS (the data job checks against the same list) */
let ITEM_LEGAL=null;const itemLegal=n=>{if(typeof REGMC_ITEMS!=='object'||!REGMC_ITEMS||!REGMC_ITEMS.length)return true;if(!ITEM_LEGAL)ITEM_LEGAL=new Set(REGMC_ITEMS);return ITEM_LEGAL.has(n)};
function setFor(p,fmt,pref){fmt=fmt||S.format;pref=fmt==='singles'?'ingame':(pref||ui.metaSrc);
  const bk=fmt+'|'+pref+'|'+metaVersion;let bucket=setCache.get(bk);if(!bucket){bucket=new Map();setCache.set(bk,bucket)}const hit=bucket.get(p.n);if(hit)return hit;
  const sd=sdRow(p,fmt),gm=gameRow(p,fmt),C=[];
  if(fmt==='singles'){C.push(['live',findIn(META.singles,p,true)]);if(p.m)C.push(['sd',sd]);C.push(['live',findIn(META.singles,p)],['game',gm])}
  else{if(pref!=='ingame')C.push([pref,findIn(META[SRC[pref]],p,true)]);
    C.push(['live',findIn(META[SRC.ingame],p,true)]);if(p.m)C.push(['sd',sd]);C.push(['live',findIn(META[SRC.ingame],p)],['game',gm]);
    for(const k of ['tour','ladder'])if(k!==pref)C.push([k,findIn(META[SRC[k]],p,true)])}
  if(!p.m)C.push(['sd',sd]);
  const learn=new Set((LEARN[p.n]||[]).map(k=>MV[k].name));
  // items: hand-typed spellings merged into the real item (canonItem), shares added up, most used first
  const mergeIt=a=>{const tot=new Map();for(const [n,pct] of a){const c=typeof canonItem==='function'?canonItem(n):n;if(!c||/^no item$/i.test(c))continue;tot.set(c,(tot.get(c)||0)+(+pct||0))}return [...tot].sort((x,y)=>y[1]-x[1]).map(([n,v])=>[n,Math.round(v*10)/10])};
  // moves: hand-typed spellings ("make it rain", "U-Turn") merged into the real move the same way
  const mergeMv=a=>{const tot=new Map();for(const [n,pct] of a){const c=typeof canonMove==='function'?canonMove(n,p):n;if(!c)continue;tot.set(c,(tot.get(c)||0)+(pct==null?NaN:+pct||0))}return [...tot].sort((x,y)=>(isNaN(y[1])?-1:y[1])-(isNaN(x[1])?-1:x[1])).map(([n,v])=>[n,isNaN(v)?null:Math.min(100,Math.round(v*10)/10)])};
  const clean={mv:a=>mergeMv(a).filter(([n])=>learn.has(n)),it:a=>p.m?[]:mergeIt(a).filter(([n])=>(!STONE_RE.test(n)||n==='Eviolite')&&itemLegal(n)),ab:a=>a.filter(([n])=>p.a.includes(n)),na:a=>a,tm:a=>a.filter(([n])=>byName.has(n)&&n!==p.n)};
  const out={src:{},sd:null,shared:!!(gm&&gm.shared)};
  for(const f of ['mv','it','ab','na','tm']){out[f]=[];for(const [src,row] of C){if(!row||!row[f]||!row[f].length)continue;const v=clean[f](row[f]);if(!v.length)continue;out[f]=v;out.src[f]=src;if(src==='sd')out.sd=row;break}}
  // a base form whose players nearly all hold its Mega Stone: keep how many do, so the sheet can say so instead of showing the
  // few leftover items as tiny bars (Sim, Oct 31: Golisopod's items added up to about 1%)
  if(!p.m&&out.src.it){const row=(C.find(([src])=>src===out.src.it)||[])[1];if(row&&row.it){const sts=mergeIt(row.it).filter(([n])=>STONE_RE.test(n)&&n!=='Eviolite'),st=sts.reduce((a,[,v])=>a+(+v||0),0);if(st>0){out.itStone=Math.min(100,Math.round(st*10)/10);out.itStones=sts}}}
  if(!p.m&&out.mv.length&&out.src.mv!=='sd')out.mv=dropMegaMoves(p,out.mv);
  if(p.m){const stn=stoneFor(p);out.it=stn?[[stn,null]]:[];out.src.it='mega';out.ab=[[p.a[0],null]];out.src.ab='mega'}
  if(gm&&gm.partial&&out.src.mv!=='sd')out.partial=true;
  bucket.set(p.n,out);return out}
// Words for where a field came from.
function srcWord(src,fmt){return {live:'in-game',game:'in-game',sd:'Showdown 1630+',tour:'tournament',ladder:'Showdown ladder',mega:'',other:(fmt||OTHER())}[src]||''}
// Kept for callers that want "the meta row": the merged set.
function metaEntry(p){return setFor(p)}
/* Default sets (Sim, Nov 8): "a lot of people don't know what moves they want… use the most popular moveset, items and
   everything… and if the person changes anything, rejudge it on what they chose". A team member you haven't edited gets the
   most popular TOURNAMENT moves, item and Ability (Limitless team sheets), not the in-game usage the Meta page may be showing,
   and the grade judges exactly what is shown. */
let DEFSET_ON=true; /* false: the old way (the Meta page's source), for before/after checks */
const DEF_SRC=()=>S.format==='doubles'&&DEFSET_ON?'tour':undefined;
function defSet(p){return setFor(p,S.format,DEF_SRC())}
/* the most common COMPLETE tournament set (Sim, Nov 8: "the most popular moveset"): one real build players run, item + Ability +
   all four moves together (meta_tour cs, from update.mjs). Defaults use it first; separate top picks fill any gap. */
function csOf(p){if(!DEFSET_ON||S.format!=='doubles')return null;const T=META.doubles_tour;if(!T)return null;const r=[...(T.top||[]),...(T.more||[])].find(x=>x.n===p.n);return r&&r.cs&&Array.isArray(r.cs.mv)&&r.cs.mv.length?r.cs:null}
const FMT=f=>f==='singles'?'Singles':'Doubles';
const megaGoal=()=>[0,1,2].includes(S.megaGoal)?S.megaGoal:2;
const megaCount=t=>t.filter(m=>m.mega).length;
// Megas the team is still short of: those it has, plus one per open slot, against the goal
const megaShort=(t,slots=6)=>Math.max(0,megaGoal()-megaCount(t)-Math.max(0,slots-t.length));
function fixTeams(){S.teams=(Array.isArray(S.teams)?S.teams:[]).filter(t=>t&&Array.isArray(t.slots)).slice(0,10).map((t,i)=>({
  id:typeof t.id==='string'&&/^[\w-]{1,40}$/.test(t.id)?t.id:'t'+Date.now().toString(36)+i,name:str(t.name,40)||'Untitled team',slots:normSlots(t.slots),format:t.format==='singles'?'singles':'doubles',saved:num(t.saved)||0}));
  if(!S.teams.some(t=>t.id===S.loadedId))S.loadedId=null;
  S.box=(Array.isArray(S.box)?S.box:[]).filter(b=>typeof b==='string'&&byName.has(b)&&!byName.get(b).m).slice(0,400);
  if(S.boxV!==2){S.box=[...new Set(S.box.map(b=>b==='Rotom'?'Rotom-Wash':b))];S.boxV=2}
  if(S.megaV!==1){S.maxMega=2;S.megaV=1}
  // how many Megas the team should carry: plans, additions and Build for me aim for exactly this many
  if(![0,1,2].includes(S.megaGoal))S.megaGoal=S.maxMega===1?1:2;
  S.excl=[...new Set((Array.isArray(S.excl)?S.excl:[]).filter(n=>typeof n==='string'&&byName.has(n)))].slice(0,100)}
// One shape for every team slot, live or saved: a known Pokémon, a string ability, a lock. Moves come from the meta.
// Custom moves are kept per format: {doubles:[4 names], singles:[4 names]}. No entry means "use the popular set".
// The singles entries come from the retired singles mode; they're kept so stored user data is never lost.
// Champions allows 66 stat points in total (32 in any one stat); a saved, pasted or linked spread over that is dropped
const SP_TOTAL=66;
// NATURES is declared further down (damage calc); before that runs, any short name is kept and checked on the next fix
function natOK(n){try{return NATURES.includes(n)}catch(e){return true}}
const NEUTRAL_NAT=new Set(['Docile','Serious','Bashful','Quirky']);
function normNat(n){if(typeof n!=='string')return null;const s=n.trim();if(!s||s.length>12)return null;const c=s[0].toUpperCase()+s.slice(1).toLowerCase();if(natOK(c))return c;return NEUTRAL_NAT.has(c)&&natOK('Hardy')?'Hardy':null}
function normMv(mv){if(!mv||typeof mv!=='object'||Array.isArray(mv))return null;const o={};
  for(const f of ['doubles','singles']){const a=mv[f];if(!Array.isArray(a))continue;const c=a.slice(0,4).map(x=>typeof x==='string'&&mvByName.has(x)?x:'');while(c.length<4)c.push('');if(c.some(Boolean))o[f]=c}
  return Object.keys(o).length?o:null}
// Nov 15 (code review A2): a Pokémon this regulation doesn't have keeps its name in `gone` (and its set in `gset`), so goneNote's
// promise holds: it stays saved and comes back, set and all, if a later regulation has it. Every page still sees an empty slot (n:'').
const goneId=x=>typeof x==='string'&&/^[\w-]{1,40}$/.test(x)?x:'';
function goneBack(s){const g=!byName.has(s.n)&&goneId(s.gone);return g&&byName.has(g)?Object.assign({},s.gset&&typeof s.gset==='object'?s.gset:{},{n:g,a:s.a,lock:s.lock}):s}
function normSlots(arr){const out=(Array.isArray(arr)?arr:[]).slice(0,6).map(s=>s&&typeof s==='object'?goneBack(s):{}).map(s=>{const o={n:byName.has(s.n)?s.n:'',a:typeof s.a==='string'?s.a:null,lock:!!s.lock};
    if(!o.n){const g=goneId(s.n)||goneId(s.gone);if(g){o.gone=g;const gs=s.gone===g&&s.gset?s.gset:{mv:s.mv,it:s.it,sp:s.sp};try{if(JSON.stringify(gs).length<=2000)o.gset=JSON.parse(JSON.stringify(gs))}catch(e){}}}const mv=o.n&&normMv(s.mv);if(mv)o.mv=mv;
    // held items per format ({doubles:'Sitrus Berry'}), kept only as short plain strings
    if(o.n&&s.it&&typeof s.it==='object'){const it={};for(const f of ['doubles','singles'])if(typeof s.it[f]==='string'&&s.it[f]&&s.it[f].length<=40)it[f]=s.it[f];if(Object.keys(it).length)o.it=it}
    // your nature and stat points per format ({doubles:{nat:'Jolly',v:[hp,atk,def,spa,spd,spe]}}), from a paste or team link
    if(o.n&&s.sp&&typeof s.sp==='object'){const sp={};for(const f of ['doubles','singles']){const x=s.sp[f];if(x&&x.assumed===true)sp[f]={nat:normNat(x.nat),assumed:true};else if(x&&Array.isArray(x.v)&&x.v.length===6&&x.v.every(n=>Number.isInteger(n)&&n>=0&&n<=32)&&x.v.reduce((a,b)=>a+b,0)<=SP_TOTAL)sp[f]={nat:normNat(x.nat),v:x.v.slice()}}if(Object.keys(sp).length)o.sp=sp}return o});
  while(out.length<6)out.push(blank());return out}
// Battle log entries: {t: time, r: 'W'|'L', b: the 4 brought (leads first), tm: the team's 6, o: opponent's Pokémon}
// Nov 15 (code review A2): names this regulation doesn't have are kept per list in gx, and rejoin their list if they come back
function fixLog(){const arr=x=>Array.isArray(x)?x:[];S.log=arr(S.log).filter(e=>e&&(e.r==='W'||e.r==='L')&&Array.isArray(e.b)).slice(-400).map(e=>{const gx=e.gx&&typeof e.gx==='object'?e.gx:{},out={t:+e.t||0,r:e.r},keep={};
  for(const [k,max] of [['b',4],['tm',6],['o',6]]){const all=arr(e[k]).concat(arr(gx[k])).filter(n=>typeof n==='string');out[k]=all.filter(n=>byName.has(n)).slice(0,max);const g=all.filter(n=>!byName.has(n)&&goneId(n)).slice(0,max);if(g.length)keep[k]=g}
  if(Object.keys(keep).length)out.gx=keep;if(typeof e.rp==='string'&&e.rp.length<24)out.rp=e.rp;/* a logged replay's fingerprint, so the same replay isn't logged twice (Nov 16) */return out})}
function fixSlots(){S.slots=normSlots(S.slots);S.opp=(Array.isArray(S.opp)?S.opp:[]).slice(0,6).map(n=>typeof n==='string'&&byName.has(n)?n:'');while(S.opp.length<6)S.opp.push('')}
fixSlots();fixTeams();fixLog();
for(const k of ['doubles','doubles_ingame','doubles_tour','singles'])META[k]=cleanMeta(META[k]);
META.teams=cleanTeams(META.teams);META.history=cleanHistory(META.history);
/* metaView (Nov 21): which list the Meta > Usage page shows; Online tournaments by default since Nov 21 (the in-game list now comes from
   Pokémon Champions Battle Data, Nov 29). metaSrc is still the source sets and ratings follow (unchanged: in-game first) until the visitor picks
   one on the Meta page, which sets both, as before. Neither is saved between visits. */
let ui={recSrc:LS.get('cc2.recsrc','box')==='all'?'all':'box',abSrc:LS.get('cc2.absrc','box')==='all'?'all':'box',pool:['box','boxfill','all'].includes(LS.get('cc2.pool',''))?LS.get('cc2.pool',''):'boxfill',setMon:LS.get('cc2.setMon',null),setSrc:'ingame',metaSrc:'ingame',metaView:'tour',sort:'recent',confirmDel:null,renaming:null,saving:false};

// "Data as of …" in the header: the newest date any data document carries (pre-launch, Nov 2: "as of" reads as a date stamp).
const DATA_AT={};
function noteDataDate(k,v){try{if(k==='model')modelOff=!!(v&&v.ships===false);const t=v&&(v.updated||v.pulled||v.date);const ms=t?Date.parse(String(t).length===10?t+'T12:00:00':t):NaN;if(!isNaN(ms))DATA_AT[k]=ms;showDataDate()}catch(e){}}
// days are counted as calendar days, as Events counts them (stress test Nov 16: the footer said "5 days old" while Events said "6 days ago" for the same date)
const calDays=(a,b)=>{const x=new Date(a),y=new Date(b);return Math.round((Date.UTC(y.getFullYear(),y.getMonth(),y.getDate())-Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()))/864e5)};
/* code review A2-M8: the date of the data the scores stand on (results, teams, events, model: the oldest of those that arrived), so one fresher
   side part can never make it read newer than the scores; the newest of everything only when none of those has arrived */
const DATA_CORE=['results','teams','events','model'];
/* Dec 21: a win model that isn't on yet (ships: false) scores nothing, so its old date can't make the day's data read as stale */
let modelOff=false;const dataCore=()=>DATA_CORE.filter(k=>DATA_AT[k]!=null&&!(k==='model'&&modelOff));
function dataDateText(){const ts=Object.values(DATA_AT);if(!ts.length)return '';const core=dataCore().map(k=>DATA_AT[k]);const last=core.length?Math.min(...core):Math.max(...ts),days=calDays(last,Date.now());
  return 'Data as of '+new Date(last).toLocaleDateString('en-US',{month:'short',day:'numeric'})+(days>2?' ('+days+' days old)':'')}
function showDataDate(){try{if(typeof renderHealth==='function')renderHealth()}catch(e){}const t=dataDateText();if(!t)return;const el=document.getElementById('eyebrow');
  if(el&&!el.querySelector('.datadate')){const sp=document.createElement('span');sp.className='datadate';el.append(' · ',sp)}
  if(el)el.querySelector('.datadate').textContent=t;const sf=document.getElementById('sideFoot');if(sf)sf.textContent='Pokémon Champions, '+regName()+', '+t}
