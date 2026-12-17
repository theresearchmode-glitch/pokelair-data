// ---------- persistence: db (synced to your account) with browser fallback ----------
let db=null,uid=null,docRef=null,saveTimer=null;
// when the last data document arrived (load speed, Nov 1): background work waits until the pieces stop arriving
var META_AT=0;
/* pre-launch check 1 (Nov 17): which daily documents have answered at least once, and whether there is no data store at all; the
   rebuild waits for all of them before drawing numbers (bridge.js V2.dataReady), so a page never shows the built-in numbers and then swaps */
var META_SEEN=new Set(),META_NODB=false,META_KEYS=['doubles','doubles_ingame','doubles_tour','singles','status','teams','history','perf','results','model','events','track','practice','weekly','calendar','post','info'];
let writing=null,pending=false,lastJson='';
// Multi-device safety (Nov 7, Sim): each part of your data (box, saved teams, current team, …) is saved on its own, and only
// when it changed, so a phone or tab that was open with older data can't overwrite what you did on another device. The page
// also listens for your other devices' changes and takes them in live, unless this device has its own unsaved change to
// that same part (then this device's newer change wins when it saves).
let saved={},docExists=false;
// this page's own saves come back from the account as updates too, sometimes late and out of order; each save is stamped with
// this page's id so they are recognised and left alone (Sim, Nov 7: an old echo of his own save redrew the editor while he
// typed in Add a Pokémon, clearing the box again and again)
const DEV=Math.random().toString(36).slice(2,10)+Date.now().toString(36);let pendingRemote=[];
// every value of each part this page has loaded or saved: an older one coming back is this page's own past save, not news
const savedHist={};const noteSaved=(k,j)=>{const h=savedHist[k]||(savedHist[k]=[]);if(!h.includes(j)){h.push(j);if(h.length>30)h.shift()}};
function snapObj(){return JSON.parse(snapshot())}
function snapshot(){return JSON.stringify({slots:S.slots,box:S.box,teams:S.teams,loadedId:S.loadedId||null,format:S.format,maxMega:S.maxMega===2?2:1,megaGoal:megaGoal(),opp:S.opp,boxV:S.boxV,excl:S.excl,megaV:S.megaV,log:S.log||[],leads:S.leads||null,recentOpp:S.recentOpp||[]})}
// the account document in the page's own shape (the same cleaning as when the page opens)
function fromDoc(v){return {slots:Array.isArray(v.slots)?v.slots:S.slots,box:Array.isArray(v.box)?v.box.filter(x=>typeof x==='string'):S.box,teams:Array.isArray(v.teams)?v.teams.filter(t=>t&&t.id&&Array.isArray(t.slots)).slice(0,10):[],loadedId:v.loadedId||null,format:'doubles',maxMega:v.maxMega===2?2:1,megaGoal:[0,1,2].includes(v.megaGoal)?v.megaGoal:undefined,opp:Array.isArray(v.opp)?v.opp:[],boxV:v.boxV,excl:Array.isArray(v.excl)?v.excl:[],megaV:v.megaV,log:Array.isArray(v.log)?v.log:[],
  /* your lead pick and recent opponents (Nov 10): saved to the account too; an account copy from before then has neither, so this device's own are kept */
  leads:Array.isArray(v.leads)?v.leads.filter(x=>typeof x==='string').slice(0,2):('leads' in v?null:(S.leads||null)),
  recentOpp:Array.isArray(v.recentOpp)?v.recentOpp.filter(x=>Array.isArray(x)&&x.every(n=>typeof n==='string')).slice(0,5):(S.recentOpp||[])}}
const fieldJ=o=>{const r={};for(const k in o)r[k]=JSON.stringify(o[k]===undefined?null:o[k]);return r};
let saveFailToast=false;
async function flush(){if(!docRef)return;if(writing){pending=true;return}
  const o=snapObj(),J=fieldJ(o),patch={};for(const k in J)if(saved[k]!==J[k])patch[k]=o[k]===undefined?null:o[k];
  if(!Object.keys(patch).length)return;
  writing=docExists&&typeof docRef.update==='function'?docRef.update({...patch,_dev:DEV}):docRef.set({...o,_dev:DEV});
  try{await writing;docExists=true;for(const k in patch){saved[k]=J[k];noteSaved(k,J[k])}lastJson=snapshot();syncNote('saved')}
  catch(e){if(e&&e.code==='invalid_argument'&&docExists){docExists=false;pending=true}else if(e&&e.code==='unavailable'){setTimeout(flush,1500+Math.random()*1000)}
    /* Sim's code review #16 (Nov 29): any other failed save says so (the line under Saved teams and My box, and one toast), never "Saved" */
    else{syncNote('failed');if(!saveFailToast){saveFailToast=true;toast(e&&e.code==='quota_exceeded'?'Storage is full. Delete a saved team.':'Couldn’t save to your Claude account. Your changes are kept in this browser.')}}}
  finally{writing=null;if(pending){pending=false;flush()}}}
function persist(){LS.set('cc2.state',S);if(!docRef)return;clearTimeout(saveTimer);saveTimer=setTimeout(flush,700)}
// a change from your other device: take each part that changed there, unless this device changed that part and hasn't saved it yet
const typingInBox=()=>{const a=document.activeElement;return !!(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&a.value)};
function waitTyping(){const f=()=>setTimeout(()=>{if(typingInBox()){waitTyping();return}const ps=pendingRemote;pendingRemote=[];ps.forEach(takeRemote)},250);document.addEventListener('focusout',f,{once:true,capture:true})}
function takeRemote(v){if(v&&v._dev===DEV)return;
  /* while you're typing in a box, a change from another device waits until you leave the box (a redraw would clear it) */
  if(typingInBox()){const first=!pendingRemote.length;pendingRemote.push(v);if(first)waitTyping();return}
  const N=fromDoc(v),RJ=fieldJ(N),o=snapObj(),LJ=fieldJ(o),got=[];
  for(const k in RJ){if(!(k in v))continue;if(RJ[k]===LJ[k]){saved[k]=RJ[k];noteSaved(k,RJ[k]);continue}if(savedHist[k]&&savedHist[k].includes(RJ[k]))continue;if(saved[k]!==undefined&&LJ[k]!==saved[k])continue;S[k]=N[k];saved[k]=RJ[k];noteSaved(k,RJ[k]);got.push(k)}
  if(!got.length)return;fixSlots();fixTeams();fixLog();LS.set('cc2.state',S);lastJson=snapshot();
  if(got.some(k=>k==='slots'||k==='loadedId')&&typeof ui==='object'){ui.undoStack=[];ui.undo=null}
  render();toast(got.includes('box')&&got.length===1?'Your box was updated from your other device':'Updated from your other device');syncNote('saved')}
// the line under Saved teams and My box that says where your data lives
function syncText(st){return st==='failed'?'Not saved to your Claude account: the last save failed. Your changes are kept in this browser.':st==='local'?'Saved in this browser only: this device isn’t connected to your Claude account.':'Saved to your Claude account and kept in step across your devices.'}
function syncNote(st){ui.syncSt=st;const t=syncText(st);
  ['saveWhere','boxSync'].forEach(id=>{const el=$(id);if(el)el.textContent=id==='saveWhere'?'Up to 10 teams. '+t:t})}
// A daily data document can be stored in two parts (meta/<k> and meta/<k>_2) when it grows past the per-document size limit
// (Nov 10: meta/results reached 263,734 bytes and the morning refresh was refused). split-docs.mjs moves whole keys or the tail
// of an array to part 2 and stamps both parts with the same id; here they are joined back in order. Part 2 is used only when
// its stamp matches part 1, so a refresh caught halfway never mixes two days; with no part 2 the document is used as it is.
function joinParts(a,b){const o=Object.assign({},a);for(const k of Object.keys(b)){if(k==='_part'||k==='__proto__')continue;const x=o[k],y=b[k];o[k]=Array.isArray(x)&&Array.isArray(y)?x.concat(y):x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)?Object.assign({},x,y):y}delete o._part;return o}
// speed (Nov 17, helper report): an empty or unmatched second part used to send the same document again (cleaning, ratings, a full
// redraw and a planner restart, twice); now a document goes on only when its first part or a matching second part is new
var META_EMITS={};
function metaJoin(d,k,cb){let p1=null,p2=null,got1=false,sent=null;const emit=()=>{if(!got1)return;const a=p1&&p1.exists?p1.data():null,b=p2&&p2.exists?p2.data():null;
    const two=!!(a&&b&&a._part&&b._part&&a._part.id===b._part.id);if(sent&&sent[0]===p1&&sent[1]===(two?p2:null))return;sent=[p1,two?p2:null];META_EMITS[k]=(META_EMITS[k]||0)+1;
    const v=two?joinParts(a,b):a&&a._part?(()=>{const o=Object.assign({},a);delete o._part;return o})():a;cb({exists:!!v,data:()=>v})};
  d.doc('meta/'+k).onSnapshot(s=>{p1=s;got1=true;emit()});try{d.doc('meta/'+k+'_2').onSnapshot(s=>{p2=s;emit()},()=>{})}catch(e){}}
(async()=>{try{
  let c=window.__NP_CLAUDE||window.claude;
  if((!c||!c.use)&&window.__NP_PUBLIC){
    const base=String(window.NP_DATA||'/data/').replace(/\/?$/,'/');
    const cache=new Map();
    const load=k=>{if(!cache.has(k))cache.set(k,fetch(base+k+'.json').then(r=>r.ok?r.json():null).catch(()=>null));return cache.get(k)};
    // Fix 5 (Job 61): load only the /data/*.json documents this route needs for first paint immediately; defer the rest until
    // after first paint so non-critical files (e.g. practice.json, track.json) don't contend on slow connections.
    const routeNeed=(()=>{
      const p=String(location.pathname||'/').replace(/\/+$/,'')||'/';
      const core=['perf','results','teams','events','model'];
      if(p==='/')return new Set([...core,'post','weekly','calendar','track','doubles_tour','doubles_ingame']);
      if(p==='/team'||p==='/build'||p==='/compare'||p==='/test-run')return new Set([...core,'doubles','doubles_tour','doubles_ingame']);
      if(p==='/battle'||p==='/calc'||p==='/speed'||p==='/speed-tiers'||p==='/types')return new Set(['perf','results','model','doubles','doubles_tour','doubles_ingame']);
      if(p==='/practice')return new Set(['practice','perf','results','doubles','doubles_tour']);
      if(p==='/meta'||p==='/usage'||p==='/sets')return new Set([...core,'doubles','doubles_tour','doubles_ingame','history']);
      if(p.startsWith('/pokemon/'))return new Set([...core,'doubles','doubles_tour','doubles_ingame','history']);
      if(p==='/gifts'||p==='/news')return new Set(['post','calendar','perf','results']);
      if(p==='/events'||p==='/winning-teams'||p==='/tournaments'||p==='/archetypes')return new Set([...core,'calendar']);
      if(p==='/this-week')return new Set(['weekly',...core]);
      if(p==='/track-record')return new Set(['track',...core]);
      if(p==='/natures'||p==='/about'||p==='/how-it-works'||p==='/how-we-calculate'||p==='/feedback'||p==='/box')return new Set(['perf','results']);
      return new Set(core);
    })();
    let deferQ=[],deferRun=false;
    const flushDefer=()=>{if(deferRun)return;deferRun=true;const q=deferQ;deferQ=[];for(const fn of q)fn()};
    const afterPaint=fn=>{if(deferRun)return fn();deferQ.push(fn)};
    const kick=()=>{if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>setTimeout(flushDefer,0));else setTimeout(flushDefer,50)};
    if(document.readyState==='complete')kick();else addEventListener('load',kick,{once:true});
    setTimeout(flushDefer,2500);
    c={use:async n=>n==='db'?{doc:p=>({onSnapshot:cb=>{if(!p.startsWith('meta/')||p.endsWith('_2')){setTimeout(()=>cb({exists:false,data:()=>null}),0);return()=>{}}const k=p.slice(5),go=()=>load(k).then(v=>cb({exists:v!=null,data:()=>v}));
      // Practice is used on one screen only. Keep the subscription for the first in-app visit.
      if(k==='practice' && !routeNeed.has(k) && window.__NP_ROUTES && location.hash!=='#practice'){
        c.practiceOnDemand = () => {
          if(!c.practicePending) c.practicePending = go().finally(() => {
            delete c.practiceOnDemand;
            if(V2.route()==='practice') scheduleRender();
          });
        };
      }else if(routeNeed.has(k))go();else afterPaint(go);return()=>{}},get:async()=>({exists:false}),set:async()=>{},update:async()=>{}})}:null};
    window.__NP_PUBDB=c;/* Job Y (Nov 26): the public site's data source, so V2.dataReady (shell.js) waits for today's /data/ instead of drawing the built-in numbers first */
  }
  if(!c||!c.use)return;/* __NP_CLAUDE: the Preview build's data (Nov 12: inside the Claude app window.claude can't be replaced) */
  const [d,u]=await Promise.all([c.use('db'),c.use('user')]);
  if(!d){META_NODB=true;if(typeof scheduleRender==='function')scheduleRender()}
  if(d){META_KEYS.forEach(k=>{try{metaJoin(d,k,s=>{META_AT=performance.now();META_SEEN.add(k);const v=s.exists?s.data():null;/* weekly digest and event calendar (Nov): their own cleaners, kept out of the data-date line (a fresh calendar must not hide stale results) */
    /* meta/post (Nov 18): the Mystery Gifts and news list, read by the new site only (post-data.js V2.postTake); the old page has no V2 */if(k==='post'){try{if(typeof V2==='object'&&V2&&typeof V2.postTake==='function')V2.postTake(v)}catch(e){}metaVersion++;scheduleRender();return}
    if(k==='weekly'||k==='calendar'){try{META[k]=k==='weekly'?cleanWeekly(v):cleanCalendar(v)}catch(e){META[k]=null}metaVersion++;scheduleRender();return}noteDataDate(k,v);if(k==='perf')META.reg=v&&typeof v==='object'&&v.reg&&typeof v.reg==='object'&&/^[A-Z]-[A-Z]$/.test(v.reg.id)?v.reg:null;if(k==='perf')setTimeout(()=>{if(typeof RESULTS==='object'&&RES===RESULTS&&!builtinOk()){RES=META.results||null;planCache={key:null,plans:[]};recCache={key:null,val:null};metaVersion++;scheduleRender()}},0);if(k==='practice'){META.practice=typeof cleanPractice==='function'?cleanPractice(v):null;/* only the practice page uses it: no full redraw (Nov) */if(typeof view!=='undefined'&&view==='practice'&&typeof renderPractice==='function'&&(!META.practice||pr.step==='start'))safe('practice',renderPractice);return}if(k==='info'){META.info=v&&typeof v==='object'&&v.mv&&typeof v.N==='number'&&v.N>0?v:null;metaVersion++;scheduleRender();return}/* info sheets (Nov 22): who runs each move, item and Ability (out/info.json); read when a sheet opens, no redraw */if(k==='model'){META.model=v&&typeof v==='object'&&v.mons?v:null;metaVersion++;scheduleRender();return}if(k==='track'){META.track=typeof cleanTrack==='function'?cleanTrack(v):null;if(typeof view!=='undefined'&&view==='track'&&typeof renderTrack==='function')safe('track record',renderTrack);if(typeof view!=='undefined'&&view==='home')scheduleRender();return}if(k==='results'){META.results=cleanResults(v);RES=META.results||(typeof RESULTS==='object'&&builtinOk()?RESULTS:null);planCache={key:null,plans:[]};recCache={key:null,val:null};metaVersion++;scheduleRender();return}META[k]=k==='status'?cleanStatus(v):k==='teams'?cleanTeams(v):k==='history'?cleanHistory(v):k==='perf'?cleanPerf(v):k==='events'?cleanEvents(v):cleanMeta(v);usageCache={};metaVersion++;scheduleRender()},()=>{})}catch(e){}})}
  if(!d||!u){syncNote('local');return}
  const id=await u.id();if(!id){syncNote('local');return}db=d;uid=id;
  // the account's copy is read first; only then can this device save (a change made in the first moment can't overwrite it)
  const ref=db.doc('data/users/'+uid+'/state'),snap=await ref.get();
  if(snap.exists){const v=snap.data()||{};S=fromDoc(v);fixSlots();fixTeams();fixLog();LS.set('cc2.state',S);saved=fieldJ(fromDoc(v));['leads','recentOpp'].forEach(k=>{if(!(k in v))delete saved[k]});for(const k in saved)noteSaved(k,saved[k]);docExists=true;render()}
  docRef=ref;if(!snap.exists)await flush();
  lastJson=snapshot();syncNote('saved');
  try{ref.onSnapshot(s2=>{try{if(!s2||!s2.exists||(s2.metadata&&s2.metadata.hasPendingWrites))return;docExists=true;takeRemote(s2.data()||{})}catch(e){}},()=>{})}catch(e){}
}catch(e){}})();
