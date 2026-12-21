// ---------- fix planner ----------
function synergy(p,team){let s=0;const t=metaEntry(p);if(t&&t.tm)for(const [n,v] of t.tm){const q=byName.get(n);if(q&&team.some(m=>m.base===q.b))s+=(v==null?20:+v)}
  for(const m of team){const u=metaEntry(m.p);if(u&&u.tm&&u.tm.some(([n])=>{const q=byName.get(n);return q&&q.b===p.b}))s+=15}return s}
function stateScore(team,useA){const a=analyze(team,useA);const ctx=teamContext(useA?team:[]);
  const en=team.flatMap(m=>attackEntries({...m,ability:useA?m.ability:null},m._mv||memberMoves(m).moves,ctx));
  const even=a.rows.filter(t=>t.w>0&&t.w===t.r).length;const quad=a.rows.reduce((s,t)=>s+t.who.filter(o=>o.x>=4).length,0);
  const off=offenseCount(en);return {a,off,s:a.excess*100+a.unresisted.length*45+quad*6+even*3-off*4}}
// How often two Pokémon really share a team: rank in each other's official in-game teammate lists (0 to 16).
let pairCache=new Map();
function pairSyn(a,b){const k=a.p.n<b.p.n?a.p.n+'|'+b.p.n:b.p.n+'|'+a.p.n;let c=pairCache.get(k);if(c===undefined){c=pairSyn_(a,b);pairCache.set(k,c)}return c}
function pairSyn_(a,b){let s=0;const ta=setFor(a.p).tm,tb=setFor(b.p).tm;
  const ia=ta.findIndex(([n])=>{const q=byName.get(n);return q&&(q.n===b.p.n||q.b===b.p.b)}),ib=tb.findIndex(([n])=>{const q=byName.get(n);return q&&(q.n===a.p.n||q.b===a.p.b)});
  if(ia>=0)s+=8-Math.min(7,ia);if(ib>=0)s+=8-Math.min(7,ib);return s}
// Tournament evidence for a pair (doubles): how many real Reg M-C teams ran both, and how they did.
let RES=typeof RESULTS==='object'?RESULTS:null;
// Today's Limitless results (meta/results, written by the daily refresh from the pokelair-data job): used only if it
// looks complete; otherwise the snapshot built into the page stays.
// cleanResults: moved to 05-data-clean.js (R4, Nov 11; shared with the rebuild)
function pairRes(a,b){if(!RES)return null;const k=[a.p.n,b.p.n].sort().join('|');return RES.pairs[k]||null}
// pair counts are put on the old 377-team scale so a common pair scores the same as before, whatever the data size
function tourSyn(a,b){const r=pairRes(a,b);if(!r)return 0;return Math.min(14,3*Math.log2(1+r[0]*377/(RES.teams||377)))+(r[1]-RES.base)*60}
// How much real play a Pokémon has: the best of its usage % (ladder/tournament source in use) and its share of Limitless teams
/* Reg M-D day one (Sim, Dec 2: "just bc theres no game data doesnt mean we shouldnt then still be able to give suggestions based on what
   OUR DATA SAYS IS BEST"): a new regulation with no usage, no top cut and no live ladder yet. U() refuses the built-in Reg M-C snapshot,
   so every Pokémon read 0% and the planner had 0 of 378 candidates (live, Dec 2). The Strength Score already grades against Reg M-C's
   teams until Reg M-D results arrive (V2.scoreSrc), so suggestions use the same stand-in: the snapshot's usage (p.u). Live data takes over. */
/* "enough of its own" (review, Dec 2): the same bar the ratings use, 50+ top-cut rows (v3Evidence), or usage for 30+ Pokémon. A thin first
   results file or a handful of ladder rows must not switch the stand-in off (that brought back 0 suggestions) */
function dayOneStandIn(){try{if(typeof builtinOk!=='function'||builtinOk())return false;const tc=typeof RES==='object'&&RES&&RES.tc&&RES.tc.rows;if(tc&&Object.keys(tc).length>=50)return false;
  const lu=typeof liveUsage==='function'?liveUsage(S.format):null;return !(lu&&lu.size>=30)}catch(e){return false}}
function evidPct(p){const u=Math.max(U(p)||0,dayOneStandIn()?(+p.u||0):0);const r=RES&&RES.mons&&RES.mons[p.n];const t=r&&RES.teams?100*(+r[0]||0)/RES.teams:0;return Math.max(u,t)}
// How a Pokémon did in real tournaments, above or below the field (doubles; shrunk, so rare picks stay near 0).
function monSuccess(p){if(!RES)return 0;const r=RES.mons[p.n];return r?(r[1]-RES.base)*100*(+r[0]||0)/((+r[0]||0)+50):0}
// Weights fitted on real tournament teams vs random usage-weighted teams, checked on held-out tournaments.
// Fitted Oct 2026: 0.82 held-out accuracy telling real tournament teams from random teams of the same Pokémon.
let TV_W={via:.05,syn:1,tsyn:.19,succ:.1,type:.04,plan:.5,threat:.05,mega:6};
// The whole model in one number (higher is better).
function teamValue(team,useA=true){const st=stateScore(team,useA),gp=gamePlan(team),tr=threatReport(team,useA);
  const v=team.reduce((a,m)=>a+pickVia(m.p),0);let syn=0,tsyn=0;const FM=OFFMETA?{s:.3,t:0}:{s:1,t:1};
  for(let i=0;i<team.length;i++)for(let j=i+1;j<team.length;j++){syn+=pairSyn(team[i],team[j]);tsyn+=tourSyn(team[i],team[j])}
  const succ=team.reduce((a,m)=>a+monSuccess(m.p),0),megas=team.filter(m=>m.mega).length;
  const W=TV_W,parts={via:v*W.via,syn:syn*W.syn*FM.s,tsyn:tsyn*W.tsyn*FM.t,succ:succ*W.succ*FM.t,type:-st.s*W.type,plan:-gp.penalty*W.plan,threat:-tr.pen*W.threat,mega:(team.length>=5&&megas===2?1:0)*W.mega};
  return {score:Object.values(parts).reduce((a,b)=>a+b,0),parts,st,gp,tr}}
// Type balance as the planner and auto-build weigh it. In 377 tournament teams the raw count of leftover weaknesses
// did not separate winners from losers (≈3.9 either way), but stacking did: teams where one type hits 3+ more members
// than resist it won 51% vs 55%, and teams with two or more types that each hit 3+ members won 50%. So stacks cost the most.
function typeShape(a){const maxStack=a.rows.reduce((m,r)=>Math.max(m,r.w-r.r),0),w3=a.rows.filter(r=>r.w>=3).length;return {maxStack,w3}}
// Leftover weaknesses count only lightly: winning tournament teams average 3.9 of them. Stacks (one type hitting 3+ more
// members than resist it, or two types each hitting 3+) and many unresisted types are what tournament results punish.
function typeEmphasis(a){const {maxStack,w3}=typeShape(a);const un=a.unresisted.length;return a.excess*4+un*4+Math.max(0,un-2)*15+Math.max(0,maxStack-2)*35+Math.max(0,w3-1)*25}
// The doubles pillars winning tournament teams almost all have (377 teams, 61 with 70%+ wins):
// speed control (90% of winners: Tailwind, Trick Room or speed drops) and spread damage (2.1 attackers on average).
function spreadUsers(team){return team.filter(m=>{const mv=m._mv&&m._mv.length?m._mv:(m.moves||[]);return mv.slice(0,6).some(x=>x.spread&&x.bp>0&&(!mv.pct||!mv.pct.size||(mv.pct.get(x.name)||0)>=40))}).length}
function pillarCost(team,gp){if(team.length<5)return 0;let c=0;
  const sp=(gp.rows.find(r=>r.k==='speed')||{}).st;if(sp!=='ok')c+=sp==='part'?14:30;
  const su=spreadUsers(team);c+=Math.max(0,2-su)*7;return c}
// Open game-plan gaps one Pokémon can close (Oct 30, Sim: Mega Swampert with nothing to set rain got no rain setter
// suggested, because suggestions were ranked only by readiness for the top threats, and closing the team's own gap earned
// nothing). A gap is a game-plan row that is missing or partial for: weather an ability needs (Swift Swim, Chlorophyll, Sand
// Rush, Slush Rush), Trick Room attackers, terrain (a seed nothing activates), lead support, speed control.
const GAP_KEYS=['weather','terrain','trfit','support','speed'];  // GP_RANK (miss < opt = part < ok) is defined below
function gpGaps(gp){return gp?gp.rows.filter(r=>GAP_KEYS.includes(r.k)&&(r.st==='miss'||r.st==='part')).map(r=>r.k):[]}
// the weathers the team's speed abilities need (Swift Swim: rain, Chlorophyll: sun…) and the weathers it sets
function weatherNeeds(team){return Object.keys(W_TYPE).filter(w=>team.some(m=>ARCH[w].abAb.includes(m.ability)&&WEATHER_SPEED[m.ability]))}
function weatherSets(team){return [...new Set(team.filter(m=>WEATHER_OF[m.ability]).map(m=>WEATHER_OF[m.ability]))]}
// what a change does to those gaps: which it closes (with plain reasons), and whether it brings in a weather that works
// against the team's own (a sun setter next to Swift Swim Mega Swampert): that never counts as a fix and is never suggested
function gapEffect(team0,gp0,team,gp){const fix=[],why=[],st=k=>(gp.rows.find(r=>r.k===k)||{}).st,st0=k=>(gp0.rows.find(r=>r.k===k)||{}).st;
  // clash: an added weather while the team still has a Pokémon that needs a different one (rain next to Chlorophyll Venusaur)
  const need0=weatherNeeds(team0),needT=weatherNeeds(team),set0=new Set(weatherSets(team0)),added=weatherSets(team).filter(w=>!set0.has(w)),clash=added.some(w=>needT.some(n=>n!==w)),need=need0;
  const newM=team.filter(m=>!team0.some(x=>x.p===m.p));
  for(const k of gpGaps(gp0)){
    // a support setter whose weather nothing else uses (Pelipper with no rain partners): swapping it out also clears the gap
    if(k==='weather'&&wxLone(gp0)&&!weatherSets(team).length&&!needT.length){const out=team0.filter(m=>WEATHER_OF[m.ability]&&!team.some(x=>x.p===m.p));
      if(out.length){why.push(`Swaps out ${out.map(m=>m.d).join(', ')}, whose ${ARCH[WEATHER_OF[out[0].ability]].name.toLowerCase()} nothing on your team uses`);fix.push(k)}continue}
    if(GP_RANK[st(k)||'miss']<=GP_RANK[st0(k)])continue;
    // weather counts only when the change sets the weather a Pokémon needs (or gives a used-by-nobody weather a user while
    // keeping its setter): swapping out the Pokémon that needs it is not a fix
    if(k==='weather'){if(clash)continue;const w=added.find(x=>need.includes(x)&&needT.includes(x));
      if(!w&&(st0(k)==='miss'||weatherSets(team).length<set0.size))continue;
      if(w){const setter=newM.find(m=>WEATHER_OF[m.ability]===w),users=team.filter(m=>ARCH[w].abAb.includes(m.ability)&&WEATHER_SPEED[m.ability]);
        why.push(`Sets ${ARCH[w].name.toLowerCase()} for ${users.map(m=>`${m.d} (${m.ability})`).join(', ')}${setter?` with ${setter.ability}`:''}`)}
      else{const w0=weatherSets(team)[0];why.push(w0?`Gives your ${ARCH[w0].name.toLowerCase()} a Pokémon that uses it`:'Gives your weather a Pokémon that uses it')}}
    else if(k==='trfit')why.push('Slow attacker for your Trick Room');
    else if(k==='terrain')why.push('Fixes your terrain: '+String((gp0.rows.find(r=>r.k==='terrain')||{}).note||'').replace(/\.$/,'').replace(/^./,c=>c.toLowerCase()));
    else if(k==='support')why.push('Adds lead support (Fake Out, Intimidate or redirection)');
    else if(k==='speed')why.push('Adds speed control');
    fix.push(k)}
  return {fix,why,clash}}
// what a change must not make worse (Oct 30 sweep): lead support (swapping out the only Fake Out / Intimidate), Trick Room
// attackers, terrain and weather (taking away the Pokémon that uses the team's sand, or adding a second weather), and speed
// control (swapping out the only Tailwind setter). Returns the keys that got worse.
// the team sets a weather only a support setter is there for, with nothing else using it (Nov 7)
const wxLone=gp=>!!(gp&&gp.rows.some(r=>r.k==='weather'&&r.lone));
const wxOvr=gp=>!!(gp&&gp.rows.some(r=>r.k==='weather'&&r.override));
// a plan may never leave a support setter's weather with nobody to use it, or bring one in that nobody uses
// and never adds a second weather to a team that already sets one (sun next to Pelipper's rain: each cancels the other)
// Team setup flaws (Nov 7 audit), shared by the suggestions and Build for me. A pairing real players have run on 100+ tournament
// teams with a better-than-average win rate is never called a flaw (Basculegion with Mega Charizard Y: its Last Respects
// doesn't care about sun; 359 teams, 55%). Indeedee-F with Rillaboom (163 teams, 47.5%) still is.
const provenPair=(a,b)=>{const r=pairRes(a,b);return !!(r&&r[0]>=100&&r[1]>=((RES&&RES.base)||.5))};
const mvsOf=m=>{try{return mvNames(m._mv&&m._mv.length||m.moves&&m.moves.length?m:{...m,_mv:memberMoves(m).moves})}catch(e){return []}};
// teammates whose priority (Fake Out, Sucker Punch, Grassy Glide…) a Psychic Terrain setter on the team switches off
function psyBlocked(team){const ps=team.filter(m=>TERRAIN_OF[m.ability]==='psy');if(!ps.length)return [];const P=new Set([...ROLE.prio,'Fake Out']);
  return team.filter(m=>TERRAIN_OF[m.ability]!=='psy'&&mvsOf(m).some(n=>P.has(n))&&!ps.some(x=>provenPair(x,m)))}
// attackers the team's own working rain or sun weakens (Fire in rain, Water in sun); Fake Out and Intimidate users are support
function wxHurtT(team){const w=wxSetsOf(team);if(w.length!==1||!['rain','sun'].includes(w[0]))return [];const dn=w[0]==='rain'?'Fire':'Water',set=team.filter(m=>WEATHER_OF[m.ability]);
  return team.filter(m=>{if(WEATHER_OF[m.ability])return false;const t=m.types||m.p.t;if(!t.includes(dn))return false;const mv=mvsOf(m);return !(m.ability==='Intimidate'||mv.includes('Fake Out'))&&!wxSupportRole(mv)&&wxMainType(m,mv)===dn&&!set.some(x=>provenPair(x,m))})}
// Nov 18 (rule-holes sweep: 36 real teams, 2 event winners, e.g. a support Milotic (Haze, Muddy Water, Ice Beam) on a sun team):
// the weather weakens an attacker only when its strongest attack is of the weakened type and it has no support job on the team.
// Support moves: speed control, screens, status, Haze, Helping Hand, Wide Guard and the like. Redirection is left out: a Rage
// Powder Volcarona still attacks with Fire (the Nov 7 audit case, Volcarona into rain).
const WX_SUPPORT_MV=new Set(['Haze','Clear Smog','Reflect','Light Screen','Aurora Veil','Helping Hand','Coaching','Wide Guard','Quick Guard','Tailwind','Trick Room','Icy Wind','Electroweb','Encore','Taunt','Will-O-Wisp','Thunder Wave','Glare','Nuzzle','Spore','Sleep Powder','Yawn','Perish Song','Pollen Puff','Heal Pulse','Life Dew','Parting Shot','Snarl','Imprison','Decorate','Instruct','After You']);
const wxSupportRole=mv=>mv.some(n=>WX_SUPPORT_MV.has(n));
// the type of a member's strongest attack (power × same-type bonus), from its moves
function wxMainType(m,mv){const t=m.types||m.p.t;let best=null,bv=0;for(const n of mv){const x=mvByName.get(n);if(!x||!(x.cat>0)||!(x.bp>0))continue;const v=x.bp*(t.includes(x.type)?1.5:1);if(v>bv){bv=v;best=x.type}}return best}
// Nov 18 (Sim; rule-holes sweep hole 9: 71 plans, 50 on good teams): a plan may swap out the terrain setter while a teammate's move
// needs that terrain (Indeedee out, Mega Meowstic's Expanding Force kept). Terrain roles add nothing beyond the grade (Nov 9,
// GUARD_KEYS), so the plan stays; its card says what is lost (LANE.line, 36-lanes.js).
const T_NEED_MV={'Expanding Force':'psy','Grassy Glide':'grassy','Rising Voltage':'elec','Misty Explosion':'misty'};
function terrainLoss(pl){if(!pl||!pl.team||!pl.ch)return [];const lost=[...new Set(pl.ch.map(x=>x.out&&TERRAIN_OF[x.out.ability]).filter(Boolean))];if(!lost.length)return [];
  let have;try{have=teamField(pl.team).t}catch(e){have=new Set(pl.team.map(m=>TERRAIN_OF[m.ability]).filter(Boolean))}
  const out=[];for(const t of lost){if(have.has(t))continue;for(const m of pl.team)for(const n of mvsOf(m))if(T_NEED_MV[n]===t)out.push({m,mv:n,t})}return out}
const terrainLossLine=pl=>{const L=terrainLoss(pl);if(!L.length)return '';const t=ARCH[L[0].t].name;
  return `<span class="warnline">Loses ${esc(t)}</span>: ${esc(wxAnd(L.map(x=>`${x.m.d}'s ${x.mv}`)))} ${L.length>1?'need':'needs'} it`}
// a team's flaws in words (Build for me never makes a team with any; the suggestions never add one)
function teamFlaws(team,gp){gp=gp||gamePlan(team.map(m=>m._mv&&m._mv.length?m:{...m,_mv:memberMoves(m).moves}));const row=k=>gp.rows.find(r=>r.k===k)||{},f=[];
  if(row('weather').lone)f.push('weather nobody uses');if(new Set(team.map(m=>TERRAIN_OF[m.ability]).filter(Boolean)).size>1)f.push('two terrains');
  /* Psychic Terrain over the team's own priority: a note on the terrain row, never a flaw (Sim, Nov 18; rule-holes sweep hole 7:
     70 real teams, 43 good). Plans still never bring in a Psychic Surge setter over 2+ teammates' priority (psyHit). */if(row('trfit').st==='miss')f.push('Trick Room with no slow attacker');
  if(wxHurtT(team).length)f.push('its weather weakens its own attacker');return f}
// and never brings an attacker the team's own working rain or sun weakens (Volcarona into rain)
const wxHurtIn=(gp0,pl)=>{const r=gp0&&gp0.rows.find(r=>r.k==='weather');if(!r||r.st!=='ok'||!pl.team)return false;return wxHurtT(pl.team).some(m=>pl.ch.some(x=>x.c.p===m.p))};
// Psychic Terrain from an incoming Indeedee: how many teammates' priority it would switch off
const psyHit=pl=>{if(!pl.team||!pl.ch.some(x=>TERRAIN_OF[x.c.mem.ability]==='psy')||pl.team.some(m=>!pl.ch.some(x=>x.c.p===m.p)&&TERRAIN_OF[m.ability]==='psy'))return 0;return psyBlocked(pl.team).length};
// a Trick Room setter brought into a team with no slow attackers for it (and a team that had no Trick Room before)
const trNew=(gp0,pl)=>{const r=pl.gp&&pl.gp.rows.find(r=>r.k==='trfit');return r&&!gp0.rows.some(r=>r.k==='trfit')?r.st:null};
// and never brings in a second terrain: an incoming setter whose terrain differs from one already on the team (Nov 18 audit, live
// data: Rillaboom's Grassy Surge offered next to Indeedee's Psychic Surge; the terrain row stopped blocking plans on Nov 9, GUARD_KEYS)
const tkN=t=>new Set(t.map(m=>TERRAIN_OF[m.ability]).filter(Boolean)).size;
const terrain2=pl=>{if(!pl.team||!pl.ch||!pl.ch.some(x=>TERRAIN_OF[x.c.mem.ability]))return false;const n=tkN(pl.team);if(n<2)return false;
  const before=pl.team.filter(m=>!pl.ch.some(x=>x.c.p===m.p)).concat(pl.ch.filter(x=>x.out).map(x=>x.out));return n>tkN(before)};
const wxLoneBad=(gp0,pl)=>terrain2(pl)||psyHit(pl)>=2||trNew(gp0,pl)==='miss'||wxHurtIn(gp0,pl)||(wxLone(pl.gp)&&(!wxLone(gp0)||pl.ch.some(x=>WEATHER_OF[x.c.mem.ability])))||(wxOvr(pl.gp)&&pl.ch.some(x=>WEATHER_OF[x.c.mem.ability]))||(pl.team&&pl.ch&&wxSetsOf(pl.team).length>1&&wxSetsOf(pl.team).length>wxSetsOf(pl.team.filter(m=>!pl.ch.some(x=>x.c.p===m.p))).length&&pl.ch.some(x=>WEATHER_OF[x.c.mem.ability]));
/* Nov 9 (Phase 3 gates): terrain and lead-support roles were tested on later real games on Nov 8 and add nothing beyond the grade
   (commit f05576d), so they no longer block a suggestion; speed control, Trick Room attackers and weather stay guarded (no loss at all). */
const GUARD_KEYS=['speed','trfit','weather'];
function gpWorse(gp0,gp){return GUARD_KEYS.filter(k=>{const o=(gp0.rows.find(r=>r.k===k)||{}).st;if(!o)return false;const n=(gp.rows.find(r=>r.k===k)||{}).st;return GP_RANK[n||'miss']<GP_RANK[o]})}
// the gap the first two suggestions must cover: the most serious one they leave open (missing before partial, then weather,
// Trick Room attackers, terrain, lead support; speed control has its own rule). Partial lead support never forces a pick.
// Returns [] when nothing needs forcing, else [key].
function gapTarget(gp0,top){const order=['weather','trfit','terrain','support'],st=k=>(gp0.rows.find(r=>r.k===k)||{}).st,covered=k=>top.slice(0,2).some(pl=>pl.gap&&pl.gap.fix.includes(k));
  const open=gpGaps(gp0).filter(k=>order.includes(k)&&!(k==='support'&&st(k)!=='miss')).sort((a,b)=>(st(a)==='miss'?0:1)-(st(b)==='miss'?0:1)||order.indexOf(a)-order.indexOf(b));
  const k=open.find(k=>!covered(k));return k&&!(st(k)==='part'&&open.some(j=>st(j)==='miss'&&covered(j)))?[k]:[]}
// The fix planner. planFixes works the plans out at once; planFixesG is the same search as a generator that pauses between
// candidate plans, so the page can work them out in small slices between frames (an edit then paints at once: about 3 s of
// frozen page per edit on a mid-range phone before, Oct 31). Both run exactly the same code, so the plans are identical.
// Pokémon that Apply just swapped out (Nov 7 audit: suggestion loops, Sylveon for Primarina then Primarina for Sylveon). They stay
// out of the suggestions while the team is the one Apply left; any other change to the team (an edit, a loaded team) clears them.
/* review FP-4 (Nov 16): the key covers each set (moves, item, nature, stat points), so any edit clears the list, as the comment above says */
const swKeyOf=()=>S.slots.map(x=>[x.n||'',JSON.stringify(x.mv||null),JSON.stringify(x.it||null),JSON.stringify(x.sp||null)].join('~')).join('|');
/* the key is taken the first time it is asked for after Apply (the sets are filled in by then), so only a later edit clears the list */
function swOutNow(){if(!ui.swOut||!ui.swOut.size)return null;if(ui.swKey==null)ui.swKey=swKeyOf();if(ui.swKey!==swKeyOf()){ui.swOut=null;return null}return ui.swOut}
function planFixes(ms,pool,useA,opts){const g=planFixesG(ms,pool,useA,opts);let r;do r=g.next();while(!r.done);return r.value}
function* planFixesG(ms,pool,useA,opts){
  // speed (Nov 17, pre-launch 2d): every loop below pauses once about 25 ms have passed (a phone's scroll frame budget), same order, same results
  let t0=performance.now();const due=()=>performance.now()-t0>25,rs=()=>{t0=performance.now()};
  const maxMega=megaGoal();const full=ms.length===6;
  const emptyIdx=S.slots.map((s,i)=>byName.get(s.n)?-1:i).filter(i=>i>=0);
  const base=stateScore(ms,useA);
  const swapMega=$('swapMega').checked;
  const canOut=m=>!S.slots[m.i].lock&&(!m.mega||swapMega);
  const rolesBase=teamRoles(ms);
  // evidence floor (Oct 28 audit): suggestions come from Pokémon real players actually run, unless you ask for off-meta.
  // Best of ladder/tournament usage and the share of Limitless teams: 2%+, or 0.5%+ for Pokémon in your box, whichever pool is
  // picked (sweep, Oct 31: Box + catch dropped your own box Pokémon that My box offered, so the bigger pool gave worse plans).
  // speed (Nov 17, pre-launch 2d): built in pieces (the whole pool at once was a 200 ms step on a phone); same list, same order
  const swo=swOutNow(),cands=[];{let k=0;for(const p of pool){if(!(!ms.some(m=>m.base===p.b)&&!(swo&&swo.has(p.b))&&(inBox(p)||poolOK(p,25))&&(OFFMETA||evidPct(p)>=(inBox(p)?.5:2))))continue;const mm=memberFrom(p,metaAbility(p)||undefined);const pm=runMoves(p);
    cands.push({p,mem:{...mm,i:-1,p,d:p.d,moves:pm,_mv:pm.some(isCoverage)?pm:[]}});if(due()){yield;rs()}}}
  // never more Megas than the goal, or (when the team is already over it: Megas on team 0 with a Mega in) than it has now
  const mega0=ms.filter(m=>m.mega).length,legal=(team)=>{const n=team.filter(m=>m.mega).length;return n<=maxMega||n<=mega0};
  const singles=[];
  // one change: fill an empty slot, or swap a member (a Mega only for another Mega)
  for(const c of cands){
    if(!full&&emptyIdx.length){const t=[...ms,c.mem];if(legal(t))singles.push({ch:[{out:null,slot:emptyIdx[0],c}],team:t})}
    if(full)for(const m of ms){if(!canOut(m))continue;if(m.mega&&!c.p.m&&!swapMega)continue;
      const t=ms.map(x=>x===m?{...c.mem,i:m.i}:x);if(legal(t))singles.push({ch:[{out:m,slot:m.i,c}],team:t})}if(due()){yield;rs()}}
  // Lower is better: the team's model score (teamValue), plus the type-balance emphasis (typeEmphasis),
  // a cost for losing an active archetype, and a small cost per change so plans stay minimal.
  // Mega goal: every Mega the finished team would still be short of costs a lot, so plans that bring one in rise to the top
  const gp0=gamePlan(ms);
  const evalPlan=pl=>{const tv=teamValue(pl.team,useA);let s=-tv.score+typeEmphasis(tv.st.a)+megaShort(pl.team)*35+Math.max(0,pl.team.filter(m=>m.mega).length-maxMega)*35+pillarCost(pl.team,tv.gp);
    // the team's own rain or sun: a change that brings in what it hurts (a Water attacker into sun, Primarina's Liquid Voice) or a
    // weather nobody uses (Pelipper next to Fire attackers) costs a little (audit, Oct 30)
    {const n0=wxNet(ms),n1=wxNet(pl.team);if(n1<n0)s+=(n0-n1)*12;s+=psyHit(pl)*10;if(trNew(gp0,{gp:tv.gp})==='part')s+=15;if(wxSetsOf(pl.team).length>wxSetsOf(ms).length&&n1<=0)s+=12}pl.megaShort=megaShort(pl.team);pl.tv=tv;pl.st=tv.st;pl.gp=tv.gp;pl.roles=teamRoles(pl.team);
    for(const a of rolesBase.arch)if(a.active&&a.key!=='tw'&&!pl.roles.arch.some(b=>b.key===a.key&&b.active))s+=20;
    for(const x of pl.ch){const rest=pl.team.filter(m=>m.p!==x.c.p);const v=viability(x.c.p);x.v=v;if(v<12&&!OFFMETA)s+=15;if(OFFMETA&&isMetaPick(x.c.p))s+=10;
      const f=archFit(x.c.p,x.c.mem.ability,rest,rolesBase);x.why=f.why;s-=f.s*.2;x.syn=synergy(x.c.p,rest);
      if(x.out)s+=4+(x.out.mega?6:0);if(ui.pool==='boxfill'&&!inBox(x.c.p))s+=12}
    pl.gap=pl.ch.length?gapEffect(ms,gp0,pl.team,tv.gp):{fix:[],why:[],clash:false};s-=pl.gap.fix.length*14;
    pl.score=s;return pl};
  // Items and staples (Oct 28 audit): a plan may never leave the team with more item problems (Item Clause, a dead seed,
  // Scarf under your own Trick Room) than it has now, and never swaps out a staple (15%+ usage) for a rarely used pick
  const ip0=typeof itemProblemCount==='function'?itemProblemCount(ms):0;
  const ipOf=pl=>{if(pl._ip===undefined)pl._ip=typeof itemProblemCount==='function'?itemProblemCount(pl.team):0;return pl._ip};
  const keepOK=pl=>ipOf(pl)<=ip0&&(OFFMETA||pl.ch.every(x=>!x.out||U(x.out.p)<15||evidPct(x.c.p)>=5));
  {const keep=[];for(const pl of singles){if(keepOK(pl))keep.push(pl);if(due()){yield;rs()}}singles.length=0;singles.push(...keep)}
  const basePl=evalPlan({ch:[],team:ms});
  for(const pl of singles){evalPlan(pl);yield;rs()}singles.sort((x,y)=>x.score-y.score);
  if(opts&&opts.singlesOnly)return {singles,basePl,base,full};
  // two changes, built from the strongest single changes
  // best 8 single changes per slot, so two-change plans can combine fixes for different slots
  const bySlot=new Map();for(const s of singles){const k=s.ch[0].out?s.ch[0].out.i:'add';const arr=bySlot.get(k)||[];if(arr.length<(k==='add'?10:5))arr.push(s);bySlot.set(k,arr)}
  const top=[...bySlot.values()].flat(),doubles=[];
  for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){const A=top[i].ch[0],B=top[j].ch[0];
    if(A.c.p.b===B.c.p.b)continue;
    if(A.out&&B.out){if(A.out===B.out)continue;const t=ms.map(x=>x===A.out?{...A.c.mem,i:x.i}:x===B.out?{...B.c.mem,i:x.i}:x);if(legal(t))doubles.push({ch:[{...A},{...B}],team:t})}
    else if(!A.out&&!B.out&&emptyIdx.length>=2){const t=[...ms,A.c.mem,B.c.mem];if(legal(t))doubles.push({ch:[{...A,slot:emptyIdx[0]},{...B,slot:emptyIdx[1]}],team:t})}}
  yield;rs();{const keep=[];for(const pl of doubles){if(keepOK(pl))keep.push(pl);if(due()){yield;rs()}}doubles.length=0;doubles.push(...keep)} /* speed (Nov 17): pauses inside, same plans kept */
  for(const pl of doubles){evalPlan(pl);yield;rs()}
  const clean=base.a.excess===0&&!base.a.unresisted.length;
  // a plan must never make the type rating worse, and must beat the current team by a clear margin
  // and must never take away the team's speed control or start a weather clash
  const gpst=(pl,k)=>(pl.gp.rows.find(r=>r.k===k)||{}).st;
  /* Phase 3 (Nov 8): only the rules a player would call logical stay: never leave the team with no speed control, never break a
     weather it relies on, never a clash. The other game-plan rows (terrain, lead support…) blocked the best swaps (a 62 team kept
     from 99 for losing Grassy Terrain) and, tested on 6,270 later games (experiments/structure-check.mjs), none of those roles adds
     anything beyond the grade: terrain +0.3, Fake Out −1.8, Intimidate +0.6, redirection +0.2 pts, all within chance. */
  /* Phase 3 gates (Nov 9): a team with full speed control keeps it (was: only 'none' blocked; the Nov 7 audit rule, which GitHub had
     stopped reaching, says any loss). */const keepsPlan=pl=>!(gpst(basePl,'speed')!=='miss'&&gpst(pl,'speed')==='miss')&&!(gpst(basePl,'speed')==='ok'&&gpst(pl,'speed')!=='ok')&&!(gpst(basePl,'weather')==='ok'&&gpst(pl,'weather')==='miss')&&!(pl.gap&&pl.gap.clash)&&!wxLoneBad(gp0,pl)&&!(pl.gp&&gpWorse(gp0,pl.gp).length);
    let all=[...singles,...doubles].filter(pl=>keepsPlan(pl)&&(!full||((pl.st.a.excess<=base.a.excess)&&pl.st.a.unresisted.length<=base.a.unresisted.length&&pl.score<basePl.score-(clean?25:10)))).sort((x,y)=>x.score-y.score);
  // Readiness decides (Oct 28): every plan that ends in a full six is judged by the share of the top-30 threats it's ready for.
  // Item problems come first; then a plan must raise readiness by 2+, the highest leads, and an extra change has to earn 2 more.
  // The planner's own score only shortlists (the 70 most promising) and breaks ties; the type rules relax to "at most one more
  // weakness, no new stack".
  const tsBase=useTSPick()&&full?(yield* tsOfG(ms)):null;let tsOn=false;const gBase=useTSPick()&&full?gradeTeam(ms):null,gOK=pl=>gBase==null||planGrade(pl)==null||pl._g>=gBase||(ipOf(pl)<ip0&&pl._g>=gBase-3);/* a suggestion never lowers the grade (Sim, Nov 7: a red 'Win rate 59.9% → 59.1%' card); only fixing an illegal item may cost a little */
  if(useTSPick()){const sh0=typeShape(base.a).maxStack;
    /* Phase 3 (Nov 8): the type-chart rules "at most one more weakness" and "at most one more unresisted type" blocked the best swap
       on 9 of 30 real teams and predict nothing beyond the grade (experiments/type-check.mjs, 6,270 later games: +0.1, −0.1 and 0.0 pts,
       all tight). Kept only as a guard players would call logical: no swap leaves 4+ Pokémon weak to the same type. */
    const short0=[...singles,...doubles].filter(pl=>pl.team.length===6&&keepsPlan(pl)&&typeShape(pl.st.a).maxStack<=Math.max(3,sh0)&&megaShort(pl.team)<=megaShort(ms)).sort((x,y)=>x.score-y.score);
    const short=tsShortlist(short0,70);
    /* Phase 3 (Nov 8): ideas from grade gains. The shortlist above ranks by the planner's own score, so the grade never saw some of
       the best swaps (on 30 real teams the best single swap beat the planner's best idea by 3+ points for 15, and 6 got no idea at
       all). The 20 candidates the grade's fast strength rates highest join the shortlist; every rule below still applies. */
    /* speed (Nov 18, pre-launch 2d): the fast strengths are worked out first in a loop that pauses (abY keeps them), so the line below
       finds them ready; same values, same order */
    if(full&&typeof abY==='function')for(const pl of short0){if(pl.team.length===6&&!short.includes(pl))abY(pl.team);if(due()){yield;rs()}}
    if(full&&typeof abY==='function'){const gy=short0.filter(pl=>pl.team.length===6&&!short.includes(pl)).map(pl=>[abY(pl.team),pl]).filter(x=>x[0]!=null).sort((a,b)=>b[0]-a[0]).slice(0,20);for(const [,pl] of gy)short.push(pl)}
    // plans that fix an item problem are always checked, and qualify without the usual readiness gain (they may not lower it by more than 3)
    if(ip0>0)for(const pl of short0.filter(pl=>ipOf(pl)<ip0).slice(0,12))if(!short.includes(pl))short.push(pl);
    // so are the best plans that close a game-plan gap (rain for Swift Swim, Trick Room attackers…)
    for(const pl of short0.filter(pl=>pl.gap&&pl.gap.fix.length).slice(0,12))if(!short.includes(pl))short.push(pl);
    // (Nov 7, Sim) plans are judged by the grade, the big number on My team, not readiness alone: a plan must raise the grade by
    // 2+, or fix a real problem (an item problem, a game-plan gap) for at most 3 grade points, and may never cost more than 3
    // readiness points. Extra changes cost 2 grade points each in the ranking, as they did for readiness.
    for(const pl of short){if(pl._ts===undefined){pl._ts=yield* tsOfG(pl.team);yield}/* speed (Nov 18, 2d): a pause after each threat */if(gBase!=null&&pl._g===undefined){planGrade(pl);yield}}
    // speed (Nov 18, 2d): how sure each swap is, worked out here with pauses for exactly the plans qual() below asks about (same numbers)
    if(tsBase!=null&&gBase!=null)for(const pl of short){if(pl._ts!=null&&pl._g!=null&&pl._sure===undefined){pl._sure=swapSure(ms,pl.team);if(due()){yield;rs()}}}
    if(short.some(pl=>pl._ts!=null)){tsOn=true;
      const fixOf=pl=>ipOf(pl)<ip0||pl.gap.fix.length,gKey=pl=>pl._g!=null?pl._g-(pl.ch.length-1)*2:-1e9;
      const qual=pl=>{if(pl._ts==null)return false;if(tsBase==null)return true;
        if(gBase!=null&&pl._g!=null){if(pl._sure===undefined)pl._sure=swapSure(ms,pl.team);/* step 6 (Nov 8): a grade-raising swap must also be 75%+ sure to help, from how much real evidence backs the parts that change; fixes for real problems are exempt */
          /* matchups are already inside the grade, so readiness is only a guard against a collapse (was −3, Phase 3 Nov 8) */
          return pl._ts>=tsBase-8&&((pl._g>=gBase+TS_GAIN&&(pl._sure==null||pl._sure>=SWAP_MIN))||(fixOf(pl)&&pl._g>=gBase)||(ipOf(pl)<ip0&&pl._g>=gBase-3));}
        return pl._ts>=tsBase+TS_GAIN||(fixOf(pl)&&pl._ts>=tsBase-3)};
      /* Nov 24: a plan that sets the weather a teammate's Ability needs (rain for Swift Swim Mega Swampert) ranks first: on Nov 24's data
         the rain setter had slipped to the 3rd plan (suggest-gaps failed on live data, passed on frozen data) */
      const wxKey=pl=>pl.gap&&pl.gap.fix.includes('weather')&&pl.gap.why.some(w=>/^Sets [a-z ]+ for /.test(w))?1:0;
      let ranked=short.filter(qual).sort((x,y)=>(ipOf(x)-ipOf(y))||(wxKey(y)-wxKey(x))||gKey(y)-gKey(x)||tsKey(y)-tsKey(x)||x.score-y.score); /* item fixes (an illegal team) still come first (code review, Nov 24) */
      /* Variety (Sim, Nov 9: "it keeps suggesting the same pokemon"; Step D). On 400 real teams, Kingambit, Basculegion and Farigiraf
         were 48% of every Suggestion 1, because many strong Pokémon are tied within the score's margin of error and the engine always
         took the one a hair ahead (real one-swap pairs among viable Pokémon: 52.4%, a coin flip). Options within SUGG_TIE score points
         of the best count as ties; among ties the order is a fixed shuffle per team (the same team always shows the same order), so
         every tied Pokémon, rarely used ones included, gets a fair place. Real problems (item fixes) still come first. */
      if(ranked.length>1){const T=PLAN_TIE,top=gKey(ranked[0]),ip=ipOf(ranked[0]),wx=wxKey(ranked[0]),tied=ranked.filter(pl=>ipOf(pl)===ip&&wxKey(pl)===wx&&gKey(pl)>=top-T),rest=ranked.filter(pl=>!tied.includes(pl));
        const key=ms.map(m=>m.p.n).sort().join('|'),h=str=>{let x=2166136261;for(let i=0;i<str.length;i++){x^=str.charCodeAt(i);x=Math.imul(x,16777619)}return x>>>0};
        const hk=pl=>h(key+'#'+pl.ch.map(x=>x.c.p.b).sort().join(','));tied.sort((x,y)=>hk(x)-hk(y));ranked=[...tied,...rest]}
      all=[...ranked,...all.filter(pl=>pl.team.length<6)]}}
  // a suggestion never lowers the winning-team checklist score (worked out only for the plans actually shown)
  let ck0=null;const ckDrop=pl=>{if(typeof proChecks!=='function')return false;if(ck0==null)ck0=(proChecks(ms,useA)||{pass:0}).pass;if(pl._ck===undefined)pl._ck=(proChecks(pl.team,useA)||{pass:0}).pass;return pl._ck<ck0};
  // pick up to 3 plans that don't share an incoming Pokémon or the same outgoing set
  const out=[],usedIn=new Set();
  for(const pl of all){if(out.length>=3)break;const ins=pl.ch.map(x=>x.c.p.b);if(ins.some(b=>usedIn.has(b))||ckDrop(pl))continue;
    const outs=pl.ch.map(x=>x.out?x.out.i:'e'+x.slot).sort().join();if(out.some(o=>o._outs===outs&&o.ch.length===pl.ch.length&&pl.ch.length===1))continue;
    pl._outs=outs;ins.forEach(b=>usedIn.add(b));out.push(pl)}
  // speed control is the job teams most often lack: if it's missing, make sure one plan fixes it
  const sp=pl=>(pl.gp.rows.find(r=>r.k==='speed')||{}).st;
  if(basePl.gp&&sp(basePl)!=='ok'&&!out.some(pl=>sp(pl)==='ok')){
    // look past the score cutoff: any plan that adds speed control without hurting the type rating
    const pool2=[...singles,...doubles].filter(pl=>keepsPlan(pl)&&sp(pl)==='ok'&&gOK(pl)&&(!tsOn||tsBase==null||pl.team.length<6||(pl._ts!==undefined?pl._ts:(pl._ts=tsOf(pl.team)))==null||pl._ts>=tsBase-3)&&pl.st.a.excess<=Math.max(base.a.excess,full?base.a.excess:base.a.excess+1)&&pl.st.a.unresisted.length<=base.a.unresisted.length+(full?0:1)).sort((x,y)=>x.score-y.score);
    const fix=pool2.find(pl=>!ckDrop(pl)&&!pl.ch.some(x=>out.some(o=>o.ch.some(y=>y.c.p.b===x.c.p.b))))||pool2.find(pl=>!ckDrop(pl));
    if(fix){if(out.length>=3)out.pop();out.push(fix)}}
  // an open game-plan gap (weather a Swift Swim / Chlorophyll / Sand Rush / Slush Rush Pokémon needs, Trick Room attackers,
  // terrain, lead support): one of the first two plans closes it, if anything in the pool can without hurting the type rating
  // or lowering readiness by more than 3. Otherwise out.gapNone says which gaps nothing in the pool closes.
  // (partial lead support, one weaker option, doesn't force a plan; a missing one does)
  // The most serious open gap is the one that must be covered: missing before partial, weather first.
  {const gk=gapTarget(gp0,out),fixes=pl=>pl.gap&&pl.gap.fix.some(k=>gk.includes(k));
    if(gk.length){
      const pool3=[...singles,...doubles].filter(pl=>fixes(pl)&&keepsPlan(pl)&&gOK(pl)&&(!tsOn||tsBase==null||pl.team.length<6||(pl._ts!==undefined?pl._ts:(pl._ts=tsOf(pl.team)))==null||pl._ts>=tsBase-3)&&pl.st.a.excess<=Math.max(base.a.excess,full?base.a.excess:base.a.excess+1)&&pl.st.a.unresisted.length<=base.a.unresisted.length+(full?0:1)&&megaShort(pl.team)<=megaShort(ms))
        .sort((x,y)=>y.gap.fix.length-x.gap.fix.length||x.ch.length-y.ch.length||((y._ts||0)-(x._ts||0))||x.score-y.score);
      const fix=pool3.find(pl=>!ckDrop(pl)&&!pl.ch.some(x=>out.some(o=>o.ch.some(y=>y.c.p.b===x.c.p.b))))||pool3.find(pl=>!ckDrop(pl));
      if(fix){const j=out.indexOf(fix);if(j>=0)out.splice(j,1);out.splice(Math.min(1,out.length),0,fix);if(out.length>3)out.pop()}
      else{out.gapNone=gk;const r=gp0.rows.find(x=>x.k===gk[0])||{};
        out.gapNote=`${r.note?r.note+' ':''}Nothing in ${ui.pool==='box'?'your box':ui.pool==='boxfill'?'your box or the usual picks to catch':'the whole roster'} fixes it without weakening the team${ui.pool==='box'?': try "Box + catch" or "Whole roster"':ui.pool==='boxfill'?': try "Whole roster"':''}.`}}}
  // over the Mega goal (Megas on team 0 with a Mega in, audit Oct 30): say so, and say why no plan drops it
  if(mega0>maxMega&&!out.some(pl=>pl.team.filter(m=>m.mega).length<mega0)){const t=`Your team has ${mega0} Mega${mega0===1?'':'s'} and Megas on team is set to ${maxMega}. ${$('swapMega').checked?'No swap without '+(mega0===1?'it':'them')+' keeps your game plan, so these plans keep '+(mega0===1?'it':'them')+'.':(typeof V2==='object'&&V2&&V2.redraw?'Set "Swap my Mega?" to Yes':'Turn on "Let plans swap my Mega"')+' to see swaps without '+(mega0===1?'it':'them')+'.'}`;out.gapNote=(out.gapNote?out.gapNote+' ':'')+t}
  // More ideas: further plans with new incoming Pokémon, then (for a full team) side-grades that keep the type rating and speed control
  /* Phase 3 (Nov 8): an idea in More ideas never lowers the grade (a strong team had 37 of 39 ideas there that made it worse:
     side-grades were picked by type rating alone). Every idea is checked against the grade; rounding allows half a point. */
  const notWorse=pl=>gBase==null||pl.team.length<6||(planGrade(pl)??-1)>=gBase-.5;
  const more=[],inSeen=new Set(out.flatMap(pl=>pl.ch.map(x=>x.c.p.b)));
  for(const pl of all){if(more.length>=12)break;const ins=pl.ch.map(x=>x.c.p.b);if(ins.some(b=>inSeen.has(b))||!notWorse(pl))continue;ins.forEach(b=>inSeen.add(b));more.push(pl)}
  if(full){const side=singles.filter(pl=>keepsPlan(pl)&&pl.st.a.excess<=base.a.excess&&pl.st.a.unresisted.length<=base.a.unresisted.length&&pl.score<=basePl.score+60&&megaShort(pl.team)<=megaShort(ms)&&(OFFMETA||ui.pool==='box'?ratingLoose(pl.ch[0].c.p)>=35:rating(pl.ch[0].c.p).total>=50)).sort((x,y)=>(x.score-rating(x.ch[0].c.p).total*.3)-(y.score-rating(y.ch[0].c.p).total*.3));
    for(const pl of side){if(more.length>=18)break;const b=pl.ch[0].c.p.b;if(inSeen.has(b)||!notWorse(pl))continue;inSeen.add(b);pl.side=pl.score>=basePl.score-(clean?25:10);more.push(pl)}}
  // item problems now: make sure one plan fixes them (the item card above the plans offers the direct item swap too)
  if(ip0>0&&!out.some(pl=>ipOf(pl)<ip0)){const fix=[...singles,...doubles].filter(pl=>ipOf(pl)<ip0&&keepsPlan(pl)&&gOK(pl)&&(!tsOn||tsBase==null||pl.team.length<6||(pl._ts!==undefined?pl._ts:(pl._ts=tsOf(pl.team)))==null||pl._ts>=tsBase-3)).sort((x,y)=>ipOf(x)-ipOf(y)||x.score-y.score)[0];
    if(fix){if(out.length>=3)out.pop();out.unshift(fix)}}
  /* Deep Check, Nov 8 (Sim: "a 6/7 team and suggestions said none would improve it"): every unmet check gets one plan that
     meets it, even on a high-grade team where nothing raises the grade, as long as the cost is 3 grade points or less. The
     honest grade change shows on the card, with the check it fixes and its cost written out. */
  if(full){let CK0=null;try{CK0=proChecks(ms,true)}catch(e){}
    const unmet=CK0?CK0.items.filter(x=>!x.skip&&!x.ok&&!x.note&&x.k!=='items').map(x=>x.k):[];
    for(const k of unmet){if(out.some(pl=>{try{const c=proChecks(pl.team,true).items.find(x=>x.k===k);return c&&c.ok}catch(e){return false}}))continue;
      const tsOK=pl=>tsBase==null||pl.team.length<6||(pl._ts!==undefined?pl._ts:(pl._ts=tsOf(pl.team)))==null||pl._ts>=tsBase-8;/* same readiness floor as every other plan (Phase 3 gates, Nov 9) */
      const meets=pl=>{if(!tsOK(pl))return false;try{const c=proChecks(pl.team,true).items.find(x=>x.k===k);return c&&c.ok}catch(e){return false}},best=a=>a.sort((x,y)=>(planGrade(y)??0)-(planGrade(x)??0)||x.score-y.score)[0];
      // within 3 grade points first; if every fix costs more, still show the cheapest one, with its honest cost (Sim: never "none")
      const cand=best([...singles,...doubles].filter(pl=>keepsPlan(pl)&&(gBase==null||planGrade(pl)==null||pl._g>=gBase-3)).filter(meets))||best([...singles,...doubles].filter(pl=>keepsPlan(pl)&&planGrade(pl)!=null).filter(meets));/* the honest-cost fallback still keeps speed control, weather and Trick Room logic (Phase 3 gates, Nov 9) */
      if(cand){const lab=(CK0.items.find(x=>x.k===k)||{}).label||k,cost=gBase!=null&&cand._g!=null?gBase-cand._g:0;
        cand.gap={...(cand.gap||{}),why:[...((cand.gap&&cand.gap.why)||[]),`Meets the "${lab}" check`+(cost>0.5?`, for ${Math.round(cost)} grade point${Math.round(cost)===1?'':'s'}${cost>3?' (a real trade-off: your team is stronger without it)':''}`:'')]};
        if(!out.includes(cand)){if(out.length>=3)out.pop();out.push(cand)}}}}
  out.ip0=ip0;
  out.more=more;
  /* Part 3 (Nov 10): fixes first, swaps only past the measured bar, honest sizes, "Nothing to fix" (36-lanes.js) */
  if(full&&!(opts&&opts.singlesOnly))try{LANE.apply(out,ms,gBase)}catch(e){}
  out.base=base;out.rolesBase=rolesBase;out.gp=basePl.gp;out.basePl=basePl;out.baseA=basePl.st.a;out.full=full;out.tsBase=tsBase;out.gBase=gBase;out.tsOn=tsOn;
  out.singles=singles.filter(pl=>keepsPlan(pl)&&(full?(pl.st.a.excess<=base.a.excess&&pl.st.a.unresisted.length<=base.a.unresisted.length):pl.st.a.excess<=base.a.excess+1));return out;
}
// Item problems in words, to say exactly which one a plan fixes ("Choice Scarf under Trick Room", "Psychic Seed that never activates")
function ipWords(ms){let p=[];try{p=itemProblems(ms)}catch(e){}return p.map(x=>x.k==='scarftr'?`Choice Scarf under Trick Room (${x.ms[0].d})`:x.k==='clause'?`two ${x.item}`:`${x.ms[0].d}'s ${x.item} that can't work here`)}
// Game-plan jobs a plan fills or breaks, in plain words.
const GP_RANK={miss:0,opt:1,part:1,ok:2};
const GP_WORD={speed:'speed control',backup:'backup speed',trfit:'Trick Room attackers',weather:'weather',terrain:'terrain',support:'lead support (Fake Out, Intimidate or redirection)',prio:'priority',anti:'an answer to their speed control'};
function gpDiff(a,b){if(!a||!b)return [];const out=[];
  for(const r of b.rows){const o=a.rows.find(x=>x.k===r.k);
    if(!o){if(r.st!=='ok'&&r.note)out.push(`<span class="warnline">${esc(r.label)}</span>: ${esc(r.note)}`);continue}
    if(r.k==='prio'&&r.st==='opt')continue;const d=GP_RANK[r.st]-GP_RANK[o.st];
    // a gain that rests on priority moves is called priority, never speed control
    const word=(r.k==='speed'&&r.mode==='priority and speed boosts')||(r.k==='backup'&&r.prioOnly)?'priority':GP_WORD[r.k]||r.label;
    if(d>0)out.push(`<b>${r.st==='ok'?'Covers':'Improves'} ${esc(word)}</b>${r.who?': '+esc(r.who):''}`);
    else if(d<0)out.push(`<span class="warnline">Weakens ${esc(GP_WORD[r.k]||r.label)}</span>${r.note?': '+esc(r.note):''}`)}
  return out}
// Apply a suggestion to the team (R4, Nov 11; shared with the rebuild): keeps Undo, remembers what it swapped out, writes the
// new Pokémon into the slots. The caller redraws and shows the toast.
function applyPlan(pl){keepUndo();
    // what Apply swapped out: no suggestion offers it straight back while you keep applying suggestions (swOutNow, 29-fix-planner.js) (Nov 7 audit: Sylveon for Primarina, then Primarina for Sylveon)
    if(!ui.swOut)ui.swOut=new Set();pl.ch.forEach(x=>{if(x.out)ui.swOut.add(x.out.p.b)});
    // Nov 9: the card graded the newcomer as a typical build (its Ability not "chosen", 35-win-model.js SET_UNKNOWN_AVG); writing that
    // Ability as chosen made Apply grade it exactly, so the result missed the card by a rank point. Same Ability shown either way.
    pl.ch.forEach(x=>{S.slots[x.slot]={n:x.c.p.n,a:x.c.mem.abChosen?x.c.mem.ability:null,lock:false}});
    ui.swKey=null;
    undoMark(pl.ch.map(x=>x.out?`${x.c.p.d} for ${x.out.d}`:`${x.c.p.d} added`).join(', '));}
// A one-change quick add (Quick add under a problem, or an addition on Build), R4 Nov 11, shared with the rebuild: keeps Undo and
// the Undo bar, puts the newcomer in its spot; returns the toast. The caller redraws.
function applyQuick(pl){const x=pl.ch[0];keepUndo();S.slots[x.slot]={n:x.c.p.n,a:x.c.mem.abChosen?x.c.mem.ability:null,lock:false}; /* as Apply writes it, so the same swap gets the same score (review FP-1, Nov 16) */undoMark(x.out?`${x.c.p.d} for ${x.out.d}`:`${x.c.p.d} added`);
  return `${x.out?x.out.d+' → ':'Added '}${x.c.p.d}`}
// Which suggestions show, in order (R4, Nov 11; shared with the rebuild): plans that would lower readiness by 5+ go after the
// ones that keep or raise it (the plans array is reordered in place, as before), then the extra ones "More suggestions" opened.
function planListOf(plans,baseTS,shown){const planTS=pl=>{if(!baseTS||pl.team.length!==6)return null;if(pl._ts===undefined)pl._ts=tsOf(pl.team);return pl._ts};
  const rank=x=>{const t=planTS(x);return t!=null&&t<=baseTS.score-5?1:0};
  const ordered=[...plans].map((pl,i)=>({pl,i})).sort((x,y)=>rank(x.pl)-rank(y.pl)||x.i-y.i).map(x=>x.pl);plans.splice(0,plans.length,...ordered);
  return [...plans,...(shown||[])]}
// A suggestion's reasons, the ones its Why? lists (R4, Nov 11: moved unchanged out of renderPlans, shared with the rebuild).
// X = {ms, a: analyze(playForm(ms)), plans, covered: offenseRows(...).covered, baseTS: {score} or null}; k = its place in the list
// (threat lines are worked out for the first plans.length+6). keep=false works the reasons out without storing them on the plan.
function planWhy(pl,k,X,keep=true){const {ms,plans,covered,baseTS}=X;const st=pl.st;
    /* review FP-2 (Nov 16): the before side is the planner's own read of the team (plans.baseA), made the same way as each plan's st.a;
       X.a turned a second Mega back to its base form, so on two-Mega teams Why? listed type changes the swap didn't make */
    const a=plans&&plans.baseA||X.a;
    const ts=!baseTS||pl.team.length!==6?null:pl._ts===undefined?(pl._ts=tsOf(pl.team)):pl._ts,dT=ts!=null?ts-baseTS.score:null;
    const fixed=a.rows.filter((t,j)=>t.w>t.r&&!(st.a.rows[j].w>st.a.rows[j].r)).map(t=>t.atk);
    const nowRes=a.rows.filter((t,j)=>t.r===0&&st.a.rows[j].r>0).map(t=>t.atk);
    const newWeak=st.a.rows.filter((t,j)=>t.w>t.r&&!(a.rows[j].w>a.rows[j].r)).map(t=>t.atk);
    const syn=pl.ch.map(x=>{const t=metaEntry(x.c.p);const mates=(t&&t.tm||[]).map(([n])=>byName.get(n)).filter(q=>q&&pl.team.some(m=>m.base===q.b&&m.p!==x.c.p)).map(q=>q.d);return mates.length?`${esc(x.c.p.d)} is often paired with ${esc(mates.slice(0,2).join(' and '))}`:''}).filter(Boolean);
    const roleLines=gpDiff(plans.gp,pl.gp),thrLines=pl.team.length===6&&ms.length===6&&k<plans.length+6?threatDiff(ms,pl.team,3).map(x=>x.html):[];
    const archLines=pl.ch.flatMap(x=>(x.why||[]).map(w=>`${esc(x.c.p.d)}: ${w}`));
    const cw=[...thrLines,...roleLines].some(l=>String(l).includes('Covers weather')),lines=[...(pl.gap?pl.gap.why:[]).filter(w=>!(cw&&/^Gives your /.test(w))).map(w=>`<b>${esc(w)}</b>`),...thrLines.filter(l=>l.startsWith('<b>')),plans.ip0&&pl._ip!==undefined&&pl._ip<plans.ip0?(()=>{const A=ipWords(ms),B=new Set(ipWords(assignItems(pl.team))),fx=A.filter(w=>!B.has(w));return fx.length?`<b>Fixes ${esc(fx.join('; '))}</b>`:`<b>Fixes ${plans.ip0-pl._ip===1?'an item problem':plans.ip0-pl._ip+' item problems'}</b>`})():'',fixed.length?`Fixes the ${fixed.join(', ')} weakness${fixed.length>1?'es':''}`:'',nowRes.length?`Adds a resist to ${nowRes.join(', ')}`:'',...roleLines,...archLines,
      dT!=null&&plans.gBase!=null?(()=>{const h0=CH.hand(baseTS),h1=CH.hand(prepOf(pl.team));return h0&&h1?`Ready for top threats: ${h0.x}/${h0.n} → ${h1.x}/${h1.n}`:''})():'',newWeak.length?`New weak spot: ${newWeak.join(', ')}`:'No new weak spots',
      st.off!==covered?`Offense: ${covered} → ${st.off} of 18 types hit super effectively`:`Offense stays at ${covered} of 18 types`,...thrLines.filter(l=>!l.startsWith('<b>')),...syn];
    // kept on the plan so the My team suggestion cards can show the same reasons behind a Why? button
    const wk=a.excess===st.a.excess?null:[wsTxt(a),wsTxt(st.a)];if(keep){pl._why=lines.filter(Boolean);pl._wk=wk}return {lines,dT,ts,wk}}
// the plans renderPlans adds after the list when nothing improves the team (their reasons are worked out too)
function planExtra(plans,list){return !plans.length?(plans.more||[]).slice(0,3).filter(x=>!list.includes(x)):[]}
function renderPlans(ms,a,plans,useA,covered){const el=$('sugs');const full=ms.length===6;if(el&&!(el.previousElementSibling&&el.previousElementSibling.classList.contains('chundohost'))){const u=document.createElement('div');u.className='chundohost';el.before(u)}undoBarSync();
  $('sugTitle').textContent='Suggestions';
  if(!ms.length){el.innerHTML='<div class="empty-note">Add at least one Pokémon to get plans.</div>';return}
  const base=plans.base;const more=plans.more||[],pg=ui.planMore||0,shown=more.slice(0,pg*3),left=more.length-shown.length;
  // item problems (Item Clause, an item that can't work here) come first, each with a one-tap item swap
  // a game-plan gap nothing in this pool can close (Mega Swampert needs rain and the box has no rain setter): say so, and where to look
  const itf=(typeof itemFixHtml==='function'?itemFixHtml(ms):'')+(typeof setTipsHtml==='function'?setTipsHtml():'')+(plans.gapNote?`<p class="t2 gapnote">${esc(plans.gapNote)}</p>`:'');
  const moreBtn=`<div class="morebar">${left>0?`<button class="btn" type="button" id="planMoreBtn">More suggestions</button><span class="vsub">${left} more suggestion${left===1?'':'s'}, including different options and rarely used picks</span>`:more.length?`<span class="vsub">That's every suggestion that keeps your type rating and speed control.</span><button class="btn sm" type="button" id="planMoreReset">Show fewer</button>`:''}</div>`;
  const none=!plans.length&&!shown.length;if(none){let pre='';try{const ms=members();pre=LANE.protCard(ms)+(plans.nothing?LANE.noneCard():'')}catch(e){}/* Part 3: "Nothing to fix" and the Protect fix lead here too */el.innerHTML=pre+itf+`<div class="empty-note">${plans.tsOn&&plans.tsBase!=null?`No change from this pool raises the team's Strength Score${plans.gBase!=null?` (it's at ${plans.gBase})`:''}. Keep this team, or try "Whole roster" or unlock a Pokémon.`:base&&base.a.excess===0&&!base.a.unresisted.length?'This team has no type problems, and no change from this pool makes it meaningfully better. Keep it.':'No change from this pool improves the team. Try "Whole roster" or unlock a Pokémon.'}</div>`+moreBtn}
  // each plan's readiness next to the current one, so a plan never hides that it leaves the team less prepared
  const baseTS=(ui.vsum&&ui.vsum.RD)||null,planTS=pl=>{if(!baseTS||pl.team.length!==6)return null;if(pl._ts===undefined)pl._ts=tsOf(pl.team);return pl._ts};
  // plans that would lower readiness by 5+ go after the ones that keep or raise it
  const list=planListOf(plans,baseTS,shown);
  // nothing improves the team: the top side-grades still get their reasons worked out (My team shows them behind Why?)
  const extra=planExtra(plans,list);
  const htmls=[...list,...extra].map((pl,k)=>{const {lines,dT,ts}=planWhy(pl,k,{ms,a,plans,covered,baseTS});const tA=typeof assignItems==='function'?assignItems(pl.team):pl.team;
    return `<div class="plan${k>=plans.length?' idea':''}"><div class="ph"><span class="pt">Suggestion ${k+1} · ${pl.ch.length} change${pl.ch.length>1?'s':''}</span>${(()=>{const g0=plans.gBase,g1=planGrade(pl);return g0!=null&&g1!=null?gradeChip(g0,g1,null,pl.team):dT!=null?`<span class="tsd ${dT>0?'up':dT<0?'dn':''}" title="${esc(tsTitle(baseTS,{score:ts}))}">${readyDelta(dT)}</span>`:''})()}</div>${(()=>{try{return LANE.line(pl)}catch(e){return ''}})()/* Part 3 (Nov 10): the honest kind-and-size line replaces the model's sureness word, which measured no better than a coin flip (51.4% when "sure") */}
      ${pl.ch.map(x=>`<div class="swap">${x.out?`<span class="out">${esc(x.out.d)}</span> →`:'Add'} ${sprite(x.c.p,'mini')}<span class="in">${esc(x.c.p.d)}</span>${confChip(x.c.p)}<span class="chips">${x.c.p.t.map(t=>chip(t)).join('')}</span>${x.c.p.m?'<span class="tag mega ico" title="Mega Evolution">Mega</span>':''}${inBox(x.c.p)?'<span class="tag box ico" title="In your box">Box</span>':ui.pool!=='all'?'<span class="tag catch ico" title="Not in your box yet">TO CATCH</span>':''}${ratingTag(x.c.p)}${isGem(x.c.p)?'<span class="tag offmeta">HIDDEN GEM</span>':ideaTag(x.c.p)}<span class="vsub">${esc(x.c.mem.ability)}${(t=>t&&t.item?' @ '+esc(t.item):'')(tA.find(m=>m.p===x.c.p))}${U(x.c.p)?` · <span title="${esc(windowWords('tour'))}">${U(x.c.p).toFixed(1)}% usage</span>`:''}</span></div>`).join('')}
      ${(()=>{const L=lines.filter(Boolean),ul=`<ul>${L.map(l=>`<li>${l}</li>`).join('')}</ul>`;if(L.length<=2)return ul;/* Phase 3: the grade is the headline; the first two reasons show, the rest (readiness, offense, weak spots) behind one tap */return `<ul>${L.slice(0,2).map(l=>`<li>${l}</li>`).join('')}</ul><details class="planwhy"><summary>${L.length-2} more reason${L.length-2===1?'':'s'}</summary><ul>${L.slice(2).map(l=>`<li>${l}</li>`).join('')}</ul></details>`})()}
      ${pl.side?'<p class="t2" style="margin:0">A different look: keeps your type rating and speed control without being clearly better.</p>':''}
      <div><button class="btn sm primary" type="button" data-plan="${k}">Apply ${k>=plans.length?'this':'suggestion '+(k+1)}</button></div></div>`});
  if(!none){let pre='';try{const ms=members();pre=LANE.protCard(ms)+(plans.nothing?LANE.noneCard():'')}catch(e){}el.innerHTML=pre+itf+htmls.slice(0,list.length).join('')+moreBtn;}
  ui.planList=list;
}
function pctBars(arr,limit){return (arr||[]).slice(0,limit).map(([n,v])=>`<div class="bar"><span class="bn" style="--w:${Math.max(0,Math.min(100,+v||0))}%">${esc(n)}</span><span class="bv">${v==null?'':(+v).toFixed(1)+'%'}</span></div>`).join('')}
function stat(title,arr,limit,bas){return arr&&arr.length?`<div class="stat"><h4>${title}${bas?' · '+bas:''}</h4>${pctBars(arr,limit)}</div>`:''}
function renderMeta(){
  if(!META[SRC[ui.metaView]]){const alt=['tour','ladder','ingame'].find(k=>META[SRC[k]]);if(alt)ui.metaView=alt}
  document.querySelectorAll('[data-src]').forEach(x=>{const has=!!META[SRC[x.dataset.src]];x.disabled=!has;x.title=has?(x.dataset.src==='ingame'?'Ranked ladder: in-game usage order from Pokémon Champions Battle Data':''):'No data from this source yet'});
  const d=META[SRC[ui.metaView]],st=META.status;
  $('srcSeg').hidden=false;document.querySelectorAll('[data-src]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.src===ui.metaView));
  $('metaTitle').textContent='Doubles meta';
  if(!d){$('metaSource').textContent='Live data appears here when the page is opened in Claude.';$('metaList').innerHTML='<div class="empty-note">No meta data loaded yet.</div>';$('metaStatus').innerHTML='';return}
  const when=t=>{try{return new Date(t).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return t}};
  $('metaSource').textContent=`${d.source}${d.period&&!String(d.source).includes(d.period)?' · '+(/^\d{4}-\d{2}$/.test(d.period)?new Date(d.period+'-15T12:00:00').toLocaleDateString('en-US',{month:'short',year:'numeric'}):d.period):''}${d.battles?` · ${(+d.battles).toLocaleString()} battles`:''}${ui.metaView==='ingame'&&d.updated?' · data of '+perfDateText(d.updated):''}`;
  $('metaStatus').innerHTML=st?`Last refresh ${esc(when(st.lastRun))}${st.ok===false?' · <span class="bad">failed: '+esc(st.note||'')+'</span>':st.note?' · '+esc(st.note):''} · ${esc(st.schedule||'Refreshes daily')}`:'';
  const kind=d.kind||'ladder';
  const umx=Math.max(0,...(d.top||[]).map(x=>+x.u||0));
  $('metaList').innerHTML=(d.top||[]).map(t0=>{const p=byName.get(t0.n);let t=t0,sb=null;if(p&&!(t0.mv&&t0.mv.length)){const st=setFor(p,'doubles','tour');t={...t0,mv:st.mv,it:st.it,ab:st.ab,na:st.na,tm:st.tm};sb=f=>{const b=setBasis(p,st,f);return b?b.html:''}}else if(t0.teams){const h=basis(t0.teams,'team','sets',{pre:'of'});sb=()=>h}const u=kind==='ladder'?t.u:null;
    const sets=[t.w?`<div class="stat"><h4>Win rate · ${esc(d.source||'this list')}</h4><div class="pc">${(+t.w).toFixed(1)}%</div>${t.wt||t.teams?basis(t.wt||t.teams,'team','teams',{pre:'from its',cls:'blk'}):''}</div>`:'',stat('Abilities',t.ab,3,sb&&sb('ab')),stat('Items',t.it,5,sb&&sb('it')),stat('Moves',t.mv,8,sb&&sb('mv')),stat('Natures',t.na,3,sb&&sb('na')),t.cc&&t.cc.length?`<div class="stat"><h4>Checks &amp; counters</h4><div style="font-size:13px">${t.cc.slice(0,5).map(([n,v])=>{const q=byName.get(n);return esc(q?q.d:n)+` <span class="vsub">${(+v).toFixed(0)}</span>`}).join(', ')}</div></div>`:'',
      t.tm&&t.tm.length?`<div class="stat"><h4>Teammates</h4><div style="font-size:13px">${t.tm.slice(0,5).map(([n,v])=>{const q=byName.get(n);return esc(q?q.d:n)+(v!=null?` <span class="vsub">${(+v).toFixed(0)}%</span>`:'')}).join(', ')}</div></div>`:''].join('');
    const add=p&&!members().some(m=>m.base===p.b)&&S.slots.some(s=>!byName.get(s.n))?`<button class="btn sm" type="button" data-addmeta="${esc(t.n)}">Add to team</button>`:'';
    return `<details class="mrow${t.r<=3?' medal md'+t.r:''}"><summary${p?` class="tyacc" style="${tyv(p)}"`:''}><span class="rk">${t.r}</span>${(p&&sprite(p,'mini'))||'<span class="spr mini"></span>'}<span class="nm">${esc(p?p.d:t.n)}${(()=>{const tr=trendFor(t.n,t.r);return tr?`<span class="trend ${tr.cls}" title="${esc(tr.long?`${tr.long}. Daily ranks, ${META.history?META.history.days.length:0} days kept.`:`New in the usage ranks this week`)}">${tr.txt}${tr.cls!=='new'?rankSpark(t.n):''}</span>`:''})()} <span class="chips" style="display:inline-flex;vertical-align:middle">${p?p.t.map(x=>chip(x)).join(''):''}</span></span><span class="pc">${t.teams?`${t.u!=null?(+t.u).toFixed(1)+'%'+ubar(t.u,umx):''}${basis(t.teams,'team','teams',{cls:'blk'})}`:u?u.toFixed(1)+'%'+ubar(u,umx):''}</span></summary><div class="mbody">${sets||'<div class="none">No set details for this one yet.</div>'}${add?`<div>${add}</div>`:''}</div></details>`}).join('')+(d.more&&d.more.length?`<div class="t2" style="padding:4px 2px">Also ranked ${d.more[0].r}–${d.more[d.more.length-1].r}: ${d.more.slice(0,40).map(m=>{const q=byName.get(m.n);return esc(q?q.d:m.n)}).join(', ')}${d.more.length>40?` and ${d.more.length-40} more`:''}</div>`:'')+(d.note?`<div class="t2" style="padding:0 2px">${esc(d.note)}</div>`:'')||'<div class="empty-note">No Pokémon in this list.</div>';
}
// Ability picker: says plainly which ability most players run and whether you changed it.
function abilBlock(s,i,m){const p=m.p,A=abilChoices(s,m),meta=A.meta,rec=A.rec,st=A.st;
  const mine=A.mine;
  const tag=mine?`<span class="tag mine">YOUR PICK</span><button class="linkbtn" type="button" data-abreset="${i}">Use ${esc(rec)}</button>`
    :p.a.length===1?`<span class="tag rec soft">${p.m?'MEGA ABILITY':'ONLY ABILITY'}</span>`
    :meta?`<span class="tag rec" title="Most used in ${esc(srcWord(st.src.ab))} ${S.format}">MOST USED</span>`:`<span class="tag rec soft">SUGGESTED</span><span class="vsub">no usage data</span>`;
  return `<div class="abil"><div class="lblrow"><span class="lbl">Ability</span>${tag}</div>
    <select class="field" id="ab${i}" data-i="${i}" aria-label="Ability for ${esc(p.d)}">${A.list.map(({name:a,pct:pc})=>{return `<option value="${esc(a)}"${a===m.ability?' selected':''}>${esc(a)}${pc!=null?` (${(+pc).toFixed(pc<1?1:0)}%)`:''}${a===rec?' ★':''}</option>`}).join('')}</select></div>`}
// Every held item players actually run in Champions (from all the usage data loaded), so the picker never offers one the game lacks.
var itemPoolCache;function notStone(n){return n==='Eviolite'||!STONE_RE.test(n)}
function itemPool(){if(!itemPoolCache)itemPoolCache={v:-1,list:[]};if(itemPoolCache.v===metaVersion&&itemPoolCache.list.length)return itemPoolCache.list;const seen=new Map();
  for(const d of [META.doubles_ingame,META.doubles,META.singles,META.doubles_tour])if(d)for(const row of [...(d.top||[]),...(d.more||[])])for(const [n,v] of (row.it||[]))
    if(n&&typeof n==='string'&&notStone(n)&&!/^(nothing|other|none|no item|no held item)$/i.test(n))seen.set(n,(seen.get(n)||0)+(+v||0));
  /* day one of a new regulation (Sim, Dec 2: "i cant change the item?"): no usage rows yet, so the list was empty and Edit Set offered only
     the default or no item. Every legal held item instead, until usage arrives. */
  if(!seen.size&&typeof REGMC_ITEMS==='object')for(const n of REGMC_ITEMS)if(n&&notStone(n))seen.set(n,0);
  const list=[...seen.keys()].sort((a,b)=>a.localeCompare(b));itemPoolCache={v:metaVersion,list};return list}
// Item picker: the items most players run on it first (with %), then every other item. A Mega's stone can't change.
function itemBlock(s,i,m,clash){const p=m.p;
  const same=x=>x.p.n===p.n;
  const warn=clash&&clash.sc.some(same)?`<div class="itwarn" role="note"><b>Clashes with Trick Room.</b> ${clash.tr.length===1&&same(clash.tr[0])?'It sets Trick Room itself':'Your team sets Trick Room'}, and under it the Scarf makes ${esc(m.d)} move later.</div>`:'';
  const C=itemChoices(s,i,m);
  if(C.fixed!=null)return `<div class="abil"><div class="lblrow"><span class="lbl">Item</span><span class="tag rec soft">MEGA STONE</span></div><div class="itfixed">${esc(C.fixed)}</div></div>`;
  const {pop,def,rest,shown,moved}=C;
  const tag=moved?`<span class="tag rec soft" title="Item Clause: one of each item per team">${esc(def)} is on a teammate</span>`:m.heldItem&&m.heldItem!==def?`<span class="tag mine">YOUR PICK</span><button class="linkbtn" type="button" data-itreset="${i}">Use ${esc(def||'the usual item')}</button>`
    :pop.length?`<span class="tag rec">MOST USED</span>`:`<span class="tag rec soft">NO USAGE DATA</span>`;
  const o=(n,pc)=>`<option value="${esc(n)}"${n===shown?' selected':''}>${esc(n)}${pc!=null?` (${(+pc).toFixed(+pc<1?1:0)}%)`:''}${n===def?' ★':''}</option>`;
  return `<div class="abil"><div class="lblrow"><span class="lbl">Item</span>${tag}</div>
    <select class="field" id="it${i}" data-iti="${i}" aria-label="Held item for ${esc(p.d)}">${m.item?'':'<option value="" selected>(no item)</option>'}${pop.length?`<optgroup label="Most used in ${S.format}">${pop.map(([n,v])=>o(n,v)).join('')}</optgroup>`:''}${rest.length?`<optgroup label="Other items">${rest.map(n=>o(n,null)).join('')}</optgroup>`:''}</select>${warn}</div>`}
// Moves: four tiles, each a dropdown. Popular moves for this format come first with their usage %.
function movesBlock(s,i,m){const p=m.p,M=moveChoices(s,p),sm=M.sm,pm=M.pm,pct=M.pct,rest=M.rest,src=M.src;
  const label=sm.custom?`<span class="tag mine">YOUR SET</span><button class="linkbtn" type="button" data-mvreset="${i}">Reset to popular</button>`:`<span class="tag rec">${src.toUpperCase()}</span>`;
  const opt=(x,cur)=>`<option value="${esc(x.name)}"${x.name===cur?' selected':''}${x.name!==cur&&sm.names.includes(x.name)?' disabled':''}>${esc(x.name)} · ${x.type}${x.cat?' '+(x.bp||'var'):''}${pct.has(x.name)?' · '+(+pct.get(x.name)).toFixed(0)+'%':''}</option>`;
  const tiles=sm.names.map((nm,j)=>{const mv=mvByName.get(nm);
    const sel=`<select class="mvpick" id="mv${i}_${j}" data-mvi="${i}:${j}" aria-label="Move ${j+1} for ${esc(p.d)}"><option value=""${nm?'':' selected'}>(no move)</option>${pm.length?`<optgroup label="${pm.src==='guess'?'Suggested (no usage data)':'Popular in '+(pm.src==='other'?OTHER():S.format)+(pm.src==='sd'?' (Showdown)':'')}">${pm.map(x=>opt(x,nm)).join('')}</optgroup>`:''}<optgroup label="All moves it learns">${rest.map(x=>opt(x,nm)).join('')}</optgroup></select>`;
    return mv?`<div class="mvset" style="--tc:${TC[mv.type]||'#999'}"><span class="nm">${esc(mv.name)}</span><span class="mi">${chip(mv.type)}<span class="bp" title="${mv.cat?(mv.bp?mv.bp+' power':'Power varies'):'Status move'}${pct.has(mv.name)?' · used by '+(+pct.get(mv.name)).toFixed(0)+'%':''}">${mv.cat?(mv.bp||'var'):'—'}${pct.has(mv.name)?` · ${(+pct.get(mv.name)).toFixed(0)}%`:''}</span></span><span class="caret">▾</span>${sel}</div>`
             :`<div class="mvset empty"><span class="nm">Pick a move</span><span class="caret">▾</span>${sel}</div>`}).join('');
  return `<div><div class="lblrow" style="margin-bottom:4px"><span class="lbl">Moves</span>${label}<span class="vsub" style="margin-left:auto">power · % used</span></div><div class="moves">${tiles}</div>
    <button class="linkbtn" type="button" data-fullset="${esc(p.n)}" style="margin-top:6px">Full popular sets ›</button></div>`}
function mcell(x){const c=x===0?'m0':x>=4?'mq':x>=2?'mh':x<1?'m2':'';return `<span class="m ${c}">${x===0?'0':x===.25?'¼':x===.5?'½':x+'×'}</span>`}
function dcell(x){const c=x===0?'m0':x>=4?'m4':x>=2?'m2':x<=.25?'mq':x<=.5?'mh':'';return `<span class="m ${c}">${x===0?'0':x===.25?'¼':x===.5?'½':x===1?'':x+'×'}</span>`}
