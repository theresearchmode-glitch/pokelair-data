// ---------- win model (trained on real tournament games, player skill removed) + your own battle log ----------
// code review C8: the model is used only when its fields have the right shape (a missing or mistyped table threw deep in a page);
// otherwise the site falls back to the check-based score, as before the model arrives. Checked once per model object.
function modelOK(){const m=META.model;if(!(m&&m.ships&&m.mons&&typeof m.mons==='object'&&Object.keys(m.mons).length))return false;if(modelOK._m===m)return modelOK._ok;
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),opt=(k,f)=>m[k]==null||f(m[k]),fin=x=>typeof x==='number'&&isFinite(x);
  const ok=!!obj(m.pairs)&&['monSd','pairSd','sets','team','ctr','dist','setRange','setFreq','eval'].every(k=>opt(k,obj))&&opt('tested',Array.isArray)&&['meanX','supK','calib','half','pairSd0'].every(k=>opt(k,fin));
  modelOK._m=m;modelOK._ok=ok;return ok}
function modelX(names){const m=META.model;let x=0;for(const n of names)x+=m.mons[n]||0;
  for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){const a=names[i]<names[j]?names[i]+'|'+names[j]:names[j]+'|'+names[i];x+=m.pairs[a]||0}return x}
// Set features (item, Ability and moves per Pokémon; Abilities as "Sneasler#Unburden" once the model ships them, Nov 8), when the model kept them: each member's usual item (or Mega Stone) and its 4 moves.
// v2 models center them within the species: a feature counts (1 − how often that species runs it) when the set has it and
// (− how often) when it doesn't, so the usual set adds about nothing and a Pokémon's strength sits in its own shrunk number.
let spFeatCache={m:null,map:null};
function spFeats(){const m=META.model;if(spFeatCache.m===m)return spFeatCache.map;const map=new Map();
  for(const k of Object.keys((m&&m.sets)||{})){const sp=k.split(/[@:#]/)[0];if(!map.has(sp))map.set(sp,[]);map.get(sp).push(k)}spFeatCache={m,map};return map}
function setX(ms){return (ms||[]).reduce((a,m)=>a+setOne(m),0)}
/* Sets you didn't enter count as an average build (Nov 8, foundation plan Phase 1, experiments/site-board.mjs): the page's default
   sets come from in-game usage and often miss what tournament players run (Garchomp without Stomping Tantrum, which 77% of
   tournament Garchomp run), so grading a typed-in team on those guesses cost it up to ~20 rank points. On 6,270 later games,
   counting an unknown item, Ability or move set as average predicted results better than the default sets, beyond chance.
   Known = an item you picked (or a Mega Stone), moves you edited or pasted, an Ability you chose. SET_UNKNOWN_AVG=false: old way. */
let SET_UNKNOWN_AVG=true; /* Sim chose, Nov 8 ("typical build"): the page SHOWS each Pokémon's most common complete tournament set, but a set the player
   hasn't changed counts as a typical build in the grade (on 6,270 later games: typical build 55.3% vs exact popular set 54.5-54.8%,
   beyond chance); whatever the player changes is graded exactly. */
function setOne(m){const M=META.model,sets=M&&M.sets;if(!sets||!m)return 0;let x=0;const ms=[m];const center=!!M.center,fq=M.setFreq||{},F=center?spFeats():null;
  for(const m of ms){const p=m.p;if(!p)continue;let it='';try{it=p.m?stoneFor(p):m._deadItem?'':(m.heldItem||m.item||(topItem(p)||[])[0]||'')}catch(e){}
    if(center){const mv=new Set((m.moves||[]).map(v=>v&&v.name).filter(Boolean));
      const kn=SET_UNKNOWN_AVG?{'@':!!(p.m||m.heldItem||m._deadItem),'#':!!m.abChosen,':':!!m.custom}:{'@':1,'#':1,':':1};
      let u=0;const ab=String(m.ability||'').toLowerCase();for(const k of (F.get(p.n)||[])){const c=k[p.n.length];if(!kn[c])continue;const v=k.slice(p.n.length+1),has=c==='@'?v===it:c==='#'?v.toLowerCase()===ab:mv.has(v),dead=has&&(c==='#'?!!m._deadAb:c===':'&&!!(m._deadMv&&m._deadMv.has(v)));/* a dead piece: never better than not having it (no bonus; a penalty stays) */u+=dead?Math.min(sets[k]*(1-(fq[k]||0)),sets[k]*(0-(fq[k]||0))):sets[k]*((has?1:0)-(fq[k]||0))}
      // a build only counts as much as real builds of this Pokémon have shown (10th-90th percentile of real decks)
      const r=M.setRange&&M.setRange[p.n];x+=r?Math.max(r[0],Math.min(r[1],u)):u;continue}
    if(it)x+=sets[p.n+'@'+it]||0;for(const mv of (m.moves||[]))if(mv&&mv.name)x+=sets[p.n+':'+mv.name]||0}
  return x}
const sig=z=>1/(1+Math.exp(-z));
// Your own results, shrunk hard toward zero: 10 games of prior per Pokémon, so a few wins barely move anything.
function personalAdj(){const L=Array.isArray(S.log)?S.log:[];if(L.length<5)return null;const w=new Map(),g=new Map();
  for(const e of L)for(const n of e.b){g.set(n,(g.get(n)||0)+1);if(e.r==='W')w.set(n,(w.get(n)||0)+1)}
  const out=new Map();for(const [n,k] of g){const p=((w.get(n)||0)+5)/(k+10);out.set(n,Math.log(p/(1-p))*.5)}return out}
// calibration from held-out events: edges are scaled by how well they held up on games the model never saw
const calibK=()=>{const c=+(META.model&&META.model.calib);return c>0&&c<3?c:1};
// raw team strength x (the model's own units), and the chance to beat an average tournament team
// Only one Pokémon can Mega Evolve per game, and real teams bring at most 3 Mega options (2 on 73% of them), so only the
// two strongest Mega options count; any extra Mega counts as an average Pokémon. Stacking Megas can't raise the score.
function teamX(names,ms){let x=modelX(names);const M=META.model,byN=new Map((ms||[]).map(m=>[m.p.n,m]));
  const val=n=>(M.mons[n]||0)+(byN.has(n)?setOne(byN.get(n)):0);
  const megas=names.filter(n=>{const p=byName.get(n);return p&&p.m}).sort((a,b)=>val(b)-val(a));
  for(const n of megas.slice(2))x-=M.mons[n]||0;
  if(ms)for(const m of ms)if(!megas.slice(2).includes(m.p.n))x+=setOne(m);
  return x+teamBasicsX(names,ms)}
// team-wide basics (model v6, Deep Check Nov 8): each one's size is learned from real tournament rounds, added when the team
// lacks it. Sim, Nov 8: a no-Mega team graded 98 while real no-Mega teams win 34%. Move-based ones need the sets (ms).
function teamBasicsOf(names,ms){if(names.length!==6)return null;const o={noMega:names.some(n=>(byName.get(n)||{}).m)?0:1};
  if(ms&&ms.length===6){const mv=ms.map(m=>((m._mv&&m._mv.length?m._mv:m.moves)||[]).map(z=>z&&(z.name||z)).filter(Boolean)),has=n=>mv.some(L=>L.includes(n));
    /* Sim, Nov 16 (batch 2B): the whole Protect family counts (Detect, Spiky Shield, King's Shield...), as the suggestions count it; measured on
       18,642 later games: as accurate as Protect alone (log-loss 0.68084 vs 0.68088), and the score now agrees with the advice */
    {const PF=typeof LANE==='object'&&LANE.PROT?LANE.PROT:new Set(['Protect','Detect','Spiky Shield',"King's Shield",'Baneful Bunker','Silk Trap','Burning Bulwark','Obstruct']);o.protectLow=mv.filter(L=>L.some(n=>PF.has(n))).length<=2?1:0}
    {const trU=mv.map((L,i)=>L.includes('Trick Room')?i:-1).filter(i=>i>=0);o.trNoSlow=trU.length&&names.filter((n,i)=>!trU.includes(i)&&((byName.get(n)||{}).sp??100)<=60).length<2?1:0}
    // Nov 18 (rule-holes sweep, hole 10): the game plan's speed tools (Tailwind, Trick Room, every ROLE.drop move, weather speed
    // with its setter) plus Choice Scarf; the trainer's copy is team-basics.mjs, and suggest-gaps.mjs checks they agree on real sheets
    {const wx=new Set(ms.map(m=>WEATHER_OF[m.ability]).filter(Boolean));
    o.noSpeed=has('Tailwind')||has('Trick Room')||ROLE.drop.some(has)||ms.some(m=>/Choice Scarf/.test(m.heldItem||m.item||''))||ms.some(m=>WEATHER_SPEED[m.ability]&&wx.has(WEATHER_NEED[m.ability]))?0:1}
    o.noFakeOut=has('Fake Out')?0:1}
  return o}
function teamBasicsX(names,ms){const T=META.model&&META.model.team;if(!T||!Object.keys(T).length)return 0;const o=teamBasicsOf(names,ms);if(!o)return 0;let x=0;for(const k in T)if(o[k])x+=T[k];return x}
// tested pairs: how many of the team's 15 pairs real players brought together on 15+ tournament teams (shipped by the model)
let testedCache={m:null,set:null};
function testedPairs(names){const M=META.model;if(!M||!Array.isArray(M.tested))return null;if(testedCache.m!==M)testedCache={m:M,set:new Set(M.tested)};let k=0;
  for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){const a=names[i],b=names[j];if(testedCache.set.has(a<b?a+'|'+b:b+'|'+a))k++}return k}
// an untried mix gets its edge pulled toward the average: credit 0.5 + 0.5 × min(1, tested pairs / supK)
function mixCredit(names){const M=META.model,k=testedPairs(names);if(k==null||!M.supK)return 1;return .5+.5*Math.min(1,k/M.supK)}
// the pillars at least 82% of recent event winners have (see the checklist): the model learned from teams that have them,
// so it can't vouch for the upside of a team without them. Same for a weather or terrain the team needs but never sets.
// Each missing piece cuts the above-average edge by 15% (never below 40% of it in all). Oct 27: plans that can't work
// count too, a Trick Room team without slow attackers (30%) and items you picked that never activate (15% each).
const PILLARS={speed:'no speed control',fake:'no lead support (Fake Out, Intimidate or redirection)',spread:'no spread damage',mega:'no Mega'};
function structCredit(ms){if(ms.length!==6)return {c:1,miss:[]};let CK=null;try{CK=proChecks(ms,true)}catch(e){}if(!CK)return {c:1,miss:[]};
  // the Mega rule is fixed (at least one Mega), so the score never depends on your "Megas on team" setting
  const miss=CK.items.filter(x=>PILLARS[x.k]&&x.k!=='mega'&&!x.ok&&!x.skip).map(x=>PILLARS[x.k]);if(!ms.some(m=>m.p&&m.p.m))miss.push(PILLARS.mega);
  let w=.15*miss.length;const add=(t,k)=>{miss.push(t);w+=k};
  // a Pokémon whose ability needs weather or terrain that nothing on the team sets (Swift Swim with no rain) is a broken piece
  try{const fullMs=ms.map(m=>m._mv&&m._mv.length?m:{...m,_mv:memberMoves(m).moves});const gp=gamePlan(fullMs);for(const r of gp.rows)if((r.k==='weather'||r.k==='terrain')&&r.st==='miss')add(String(r.note||(r.k==='weather'?'weather it needs':'terrain it needs')).replace(/[.\s]+$/,''),.15);
    // a Trick Room team (no Tailwind) with at most one slow Pokémon besides its setters. Real Limitless teams built like
    // that won 47.9% of games vs 51.6% with two slow attackers (Oct 27): about half the edge of a strong team, so 30%.
    const tp=trPlan(fullMs);if(tp&&!tp.tw){const att=tp.slow.filter(m=>!tp.set.includes(m));if(att.length<=1)add(`Trick Room with ${att.length?'only one slow attacker ('+att[0].d+')':'no slow attackers'} to use it`,.3)}
    // the Trick Room setter itself holds Choice Scarf: it moves last under its own room and is locked into the move
    if(tp&&tp.scarf.some(m=>tp.set.includes(m)))add(`${tp.scarf.filter(m=>tp.set.includes(m)).map(m=>m.d).join(', ')} sets Trick Room while holding Choice Scarf`,.15);
    // an item you picked that can never work (a Terrain Seed with no terrain, Room Service with no Trick Room)
    // (Choice Scarf on a non-setter is a warning only: real teams with it did no worse, see the setter rule above)
    for(const d of deadItems(fullMs))if(d.k!=='scarftr'&&d.m.heldItem)add(d.why,.15)}catch(e){}
  return {c:Math.max(.4,1-w),miss}}
// Team strength in the model's own units, adjusted exactly as the Team Score adjusts it. Team Score, fix plans, Best
// additions, Build for me and the Gauntlet all read this one number, so they can never disagree about which team is stronger.
// upside needs proof: an untried mix, or a team missing what nearly every winning team has, gets its above-average edge cut
// Every team is read the same way: 4 moves (an opponent's likely-move list keeps its 4 most used), its default item when
// none is set, then Item Clause and dead items (a mirror of your own six in the Gauntlet is exactly even).
/* Set pieces that can't work together get no bonus (Sim, Nov 30: "lets go with your recommendations"). The model scores each item,
   Ability and move on its own, so the best-scoring pieces could add up to a set that plays worse (found Nov 30: Basculegion @ Choice
   Scarf with Protect, Garchomp's Sand Veil with no sand on the team, reaching 100). As with an item that does nothing on this team
   (itemWorks: a Seed with no terrain), such a piece counts as average (no bonus, no penalty); everything else stays open to explore. */
const CHOICE_ITEMS=new Set(['Choice Scarf','Choice Band','Choice Specs']);
const CHOICE_DEAD=new Set(['Protect','Detect','Spiky Shield',"King's Shield",'Baneful Bunker','Silk Trap','Burning Bulwark','Obstruct','Endure','Swords Dance','Nasty Plot','Calm Mind','Dragon Dance','Quiver Dance','Bulk Up','Shell Smash','Iron Defense','Belly Drum','Coil','Shift Gear','Tidy Up','Victory Dance','Agility','Rock Polish','Autotomize','Growth','Work Up','Hone Claws','Cosmic Power','Amnesia','Acid Armor','Cotton Guard','Geomancy','Tail Glow','Howl','Substitute','Recover','Roost','Life Dew','Strength Sap','Synthesis','Moonlight','Morning Sun','Slack Off','Soft-Boiled','Shore Up','Rest','Wish','Pain Split']); /* Maggi M97: recovery moves too */
const AB_NEEDS_W={'Sand Veil':'sand','Sand Rush':'sand','Sand Force':'sand','Swift Swim':'rain','Rain Dish':'rain','Hydration':'rain','Chlorophyll':'sun','Solar Power':'sun','Leaf Guard':'sun','Flower Gift':'sun','Slush Rush':'snow','Ice Body':'snow','Snow Cloak':'snow'},AB_NEEDS_T={'Surge Surfer':'Electric','Grass Pelt':'Grassy'};
function setDead(all,m){if(!m||!m.p)return m;let o=m;const it=m.heldItem||m.item;
  /* Maggi M97 (Nov 30): a Pokémon with Trick or Switcheroo hands the Choice item away and is free again (142 of the 207 real Choice +
     Protect sets run Trick, e.g. Indeedee @ Choice Scarf with Trick + Protect): a real tech, so nothing is flagged */
  if(it&&CHOICE_ITEMS.has(it)){const mvs=(m.moves||[]).map(v=>v&&v.name),trick=mvs.includes('Trick')||mvs.includes('Switcheroo'),d=trick?[]:mvs.filter(n=>CHOICE_DEAD.has(n));if(d.length)o={...o,_deadMv:new Set(d)}}
  const ab=m.ability;if(ab&&((AB_NEEDS_W[ab]&&!weatherSet(all,AB_NEEDS_W[ab]))||(AB_NEEDS_T[ab]&&!terrainSet(all,AB_NEEDS_T[ab]))))o={...o,_deadAb:true};return o}
function strengthX(names,ms,skipStruct){if(ms){ms=resolveItems(ms.map(m=>{if(!m||!m.p)return m;let o=m;if(o.moves&&o.moves.length>4)o={...o,moves:o.moves.slice(0,4)};if(!o.item&&!o.p.m)o={...o,item:defaultItem(o.p)};return o}));const all=ms;ms=ms.map(m=>m&&m.heldItem&&!itemWorks(all,m.heldItem)?{...m,_deadItem:true}:m).map(m=>setDead(all,m))}const mx=META.model.meanX||0,xRaw0=teamX(names,ms),dev=xRaw0-mx;
  const cr=dev>0?mixCredit(names):1,sc=!skipStruct&&dev>0&&ms?structCredit(ms):{c:1,miss:[]};return {xRaw:mx+(dev>0?dev*cr*sc.c:dev),x0:xRaw0,cr,sc}}
// The model is trained on doubles tournament games only.
function winVsField(names,mine,msIn){if(!modelOK()||names.length<6)return null;{const b=names.map(n=>(byName.get(n)||{}).b||n);if(new Set(b).size<b.length)return null}
  const ms=mine?(msIn||members()):null,mx=META.model.meanX||0;
  const {xRaw,x0,cr,sc}=strengthX(names,ms),x=calibK()*(xRaw-mx);
  const pa=mine?personalAdj():null;let xp=null;if(pa){xp=x;for(const n of names)xp+=(pa.get(n)||0)/4}
  return {p:sig(x),pYou:xp==null?null:sig(xp),x:xRaw,pct:strengthPct(xRaw),pctRaw:strengthPct(x0),credit:cr,tested:testedPairs(names),struct:sc,illegal:ms?itemClause(ms):[]}}
function winVs(a,b,ma,mb){if(!modelOK())return null;return sig(calibK()*(strengthX(a,ma).xRaw-strengthX(b,mb).xRaw))}
// where a team's strength falls among real tournament teams from the last 45 days (0-100, from the shipped percentiles)
function strengthPct(x){const d=META.model&&META.model.dist,q=d&&Array.isArray(d.q)&&d.q.length===101?d.q:null;if(!q)return null;
  if(x<=q[0])return 0;if(x>=q[100])return 100;let i=0;while(i<99&&q[i+1]<x)i++;const lo=q[i],hi=q[i+1];return i+(hi>lo?(x-lo)/(hi-lo):0)}
function modelLine(){const m=META.model;if(!m||!m.eval)return '';const e=m.eval,t=e.model_teams_only,r=e.raw_win_rates;
  return `Trained on ${(m.games||0).toLocaleString('en-US')} real games with player skill taken out. ${m.sets&&Object.keys(m.sets).length?'It reads items, Abilities and moves too. ':''}On ${e.test_games.toLocaleString('en-US')} held-out games it called ${(t.acc*100).toFixed(1)}% of winners (raw win rates: ${(r.acc*100).toFixed(1)}%).`}


// ---- team preparation: what every suggestion, build and saved team is judged by (Oct 28) ----
// The win model above stays loaded in the background (research, and the Sleepers same-players test), but it no longer
// scores or ranks teams: predicting who wins from six Pokémon, knowing nothing about the players, isn't something the data
// supports (held-out: the model told top 8 from the rest only 59% of the time, 50% at regionals). Teams are judged by facts
// instead: the share of the top-30 threats they're ready for (55-threats.js), and 0 when the Item Clause makes them illegal.
// tsOf keeps its old name so every caller (Fix plans, Quick add, Best additions, Build for me, saved teams) switches at once.
/* code review A2-M9 (documented, Nov 16): an Item Clause clash makes tsOf 0 on purpose (an illegal team is never counted as strong in the
   background numbers: track record, winners' medians); the Strength Score itself (CH.gradeOf) keeps its number and flags the team
   'Not legal yet', so a player sees the score their six would get once the items are fixed */
function tsOf(team){if(!team||team.length!==6)return null;try{const ms=typeof assignItems==='function'?assignItems(team):team;
  if(typeof itemClash==='function'&&itemClash(ms).length)return 0;const r=THR.teamReport(ms);return r?r.score:null}catch(e){return null}}
// the full report for any six (or fewer), with the items each member would really hold
function prepOf(team){if(!team||!team.length)return null;try{const ms=typeof assignItems==='function'?assignItems(team):team;return THR.teamReport(ms)}catch(e){return null}}
// speed (Nov 18, pre-launch 2d): tsOf and prepOf for the background planner (yield* them): a pause after each threat, same numbers, same cache
function* tsOfG(team){if(!team||team.length!==6)return null;try{const ms=typeof assignItems==='function'?assignItems(team):team;
  if(typeof itemClash==='function'&&itemClash(ms).length)return 0;const r=yield* THR.teamReportG(ms);return r?r.score:null}catch(e){return null}}
function* prepOfG(team){if(!team||!team.length)return null;try{const ms=typeof assignItems==='function'?assignItems(team):team;return yield* THR.teamReportG(ms)}catch(e){return null}}
// Which plans get a full readiness check: the planner's own best n (the readiness check is the slow part)
function tsShortlist(pls,n){return pls.slice(0,n)}
// Fix plans, Best additions and Build for me choose by readiness (off-meta searches keep their own picks)
function useTSPick(){return !OFFMETA}
// What "improves the team" means everywhere (Fix plans, Quick add, Best additions): ready for at least this many more points
var TS_GAIN=2;
var PLAN_TIE=2; // Step D (Nov 9): suggestions within 2 Strength Score points of the best count as ties (see 29-fix-planner.js)
// a plan's readiness, less 2 per extra change and 10 if it would put Choice Scarf on a Trick Room team
function tsKey(pl){let k=pl._ts-((pl.ch?pl.ch.length:1)-1)*2;try{if(scarfTrClash(pl.team))k-=10}catch(e){}return k}
function tsInfo(team){const s=tsOf(team);return s==null?null:{score:s}}
function tsTitle(base,t,team){const a=CH.hand(base),b=CH.hand(t&&t.rows?t:team?prepOf(team):null);return a&&b?`Ready for ${a.x}/${a.n} → ${b.x}/${b.n} top threats`:`${base.score}% → ${t.score}% ready for the top 30 threats`}
// A team's grade, the big number on My team (readiness + team strength − missed checks), for any six (Nov 7, Sim: "it says +2
// ready but my score went from 93 to 91"). Suggestions are judged and labelled by it, so the card matches what Apply does.
// a member's nature and stat points as a cache-key part (code review A2-I4 + A1-I2, Nov 17: the grade memo and Test Run's cache
// ignored them, so a spread edit kept the old number); 'c' = the common spread
function spreadKey(m){const c=m&&m.spread;return c?(c.nat||'')+'/'+[c.hp,c.atk,c.def,c.spa,c.spd,c.spe].join('.'):'c'}
const gradeMemo=new Map();
function gradeTeam(team){if(!team||team.length<6||typeof CH!=='object'||!CH.gradeOf)return null;
  const k=metaVersion+'#'+team.map(m=>m.p.n+'@'+(m.ability||'')+(m.abChosen?'!':'')+'/'+(m.heldItem||'')+(m.itemDefault?'d':'')+':'+(m.custom?'!':'')+((m._mv&&m._mv.length?m._mv:m.moves)||[]).map(x=>x&&x.name).join(',')+'~'+spreadKey(m)).sort().join('|');
  if(gradeMemo.has(k))return gradeMemo.get(k);let g=null;
  try{const ms=typeof assignItems==='function'?assignItems(team):team,RD=THR.teamReport(ms),G=CH.gradeOf(RD,proChecks(ms,true),ms);g=G?G.s:null;
    // a six that real players ran and lost with more than the field average is never an upgrade, whatever its grade
    // (Nov 7, Sim: the top suggestion took a 93 (A) to a C) a six that is a real tournament team is graded by its real win rate
    // on My team, so it is judged on that same scale here (CH.recScore, the Strength Score's own formula: 60% wins = 90, 54% = 80)
    }catch(e){}
  if(gradeMemo.size>500)gradeMemo.clear();gradeMemo.set(k,g);return g}
function planGrade(pl){if(!pl||!pl.team||pl.team.length!==6)return null;if(pl._g===undefined)pl._g=gradeTeam(pl.team);return pl._g}
// "Grade 93 → 95" on a suggestion; the title keeps the readiness detail
// "Grade 93 → 96" on a suggestion: the same one grade My team shows (Nov 7: one grade out of 100, real results blended in)
function gradeChip(g0,g1,cls){if(g0==null||g1==null)return '';const d=g1-g0;
  const a=CH.eOfS(g0),b=CH.eOfS(g1),tt=a!=null&&b!=null?`Strength Score now ${Math.round(g0)} (${CH.wordOf(Math.round(g0))}). With this change ${Math.round(g1)} (${CH.wordOf(Math.round(g1))}): teams scoring like this win about ${Math.round(b)}% against today\u2019s tournament teams. In real games, teams that made a change like this won about 1 to 2 more games per 100: the score rates the team, your play decides the rest.`:`Your grade now ${g0} (${CH.grade(g0)}); with this change ${g1} (${CH.grade(g1)})`;
  return `<span class="${cls||'tsd'} ${d>0?'up':d<0?'dn':''}" title="${tt}">${CH.gradeMove(g0,g1)}</span>`}
function tsChip(team){let ms=null;try{ms=members()}catch(e){}const g0=ms&&ms.length===6?gradeTeam(ms):null,g1=gradeTeam(team);if(g0!=null&&g1!=null)return gradeChip(g0,g1,null,team);
  const base=ui.vsum&&ui.vsum.RD;const t=tsInfo(team);if(!t||!base)return '';const d=t.score-base.score;
  const h0=CH.hand(base),h1=CH.hand(prepOf(team));if(h0&&h1){const k=h1.x-h0.x;return `<span class="tsd ${k>0?'up':k<0?'dn':''}" title="${esc(tsTitle(base,t,team))}">${k===0?'Same threats ready':`${k>0?'+':'\u2212'}${Math.abs(k)} top threat${Math.abs(k)===1?'':'s'} ready`}</span>`}
  return `<span class="tsd ${d>0?'up':d<0?'dn':''}" title="${esc(tsTitle(base,t))}">${readyDelta(d)}</span>`}
// round words 2: the damage-calc reason in calc shorthand. Only the wording changes; every number, move and condition stays
// ("Mega Charizard Y moves first and OHKOs with Weather Ball, 212–249% of HP" -> "Mega Charizard Y: moves first, OHKO with Weather Ball, 212–249% HP").
// The full sentence stays as the line's title.
function calcShort(w){return String(w||'')
  .replace(/ moves first( \([^)]*\))? and OHKOs with /,(m,t)=>`: moves first${t||''}, OHKO with `)
  .replace(/ survives its (.+?) \(at most (\d+)% of HP\) and OHKOs back with /,': survives $1 (≤$2% HP), OHKO back with ')
  .replace(/ takes at most (\d+)% of HP from (.+?) and 2HKOs with /,': takes ≤$1% HP from $2, 2HKO with ')
  .replace(/ is immune to its attacks and 2HKOs with /,': immune to its attacks, 2HKO with ')
  .replace(/% of HP/g,'% HP').replace(/ \(only if your (.+?) isn't up: leave its setter out\)/,'\nNot in your $1: leave its setter out')}
// What a change does to the team's preparation, threat by threat, in plain words: [{up, html}] (best gains first, then losses)
function threatDiff(baseTeam,team,max=3){const A=prepOf(baseTeam),B=prepOf(team);if(!A||!B||A.rows.length!==B.rows.length)return [];
  const up=[],dn=[];A.rows.forEach((ra,j)=>{const rb=B.rows[j];if(!rb||ra.t.n!==rb.t.n)return;
    if(rb.level>ra.level){const ev=THR.evidence(rb);up.push({w:ra.t.w,html:`<b>Covers ${esc(rb.t.d)}</b>: ${ra.label} → ${rb.label}<span class="thcalc" title="${esc(ev)}">${calcShort(ev).split('\n').map((x,i)=>i?`<span class="thcond">${esc(x)}</span>`:esc(x)).join('')}</span>`})}
    else if(rb.level<ra.level)dn.push({w:ra.t.w,html:`<span class="warnline">Loses ${esc(rb.t.d)}:</span> ${ra.label} → ${rb.label}`})});
  up.sort((x,y)=>y.w-x.w);dn.sort((x,y)=>y.w-x.w);return [...up.slice(0,max).map(x=>({up:true,html:x.html})),...dn.slice(0,max).map(x=>({up:false,html:x.html}))]}// ---------- matchups learned from real games (ctr.mjs, Nov 8): which Pokémon do well against which, once each team's strength
// and each player's skill are taken out. Only used against a known opponent (Battle: Plan a Match); averaged over the whole
// field it added nothing to the grade, so the grade never uses it.
let ctrCache={m:null,ix:null,K:0};
function ctrVal(a,b){const C=META.model&&META.model.ctr;if(!C||!Array.isArray(C.sp)||!Array.isArray(C.v))return null;
  if(ctrCache.m!==C)ctrCache={m:C,ix:new Map(C.sp.map((n,i)=>[n,i])),K:C.sp.length};const {ix,K}=ctrCache,i=ix.get(a),j=ix.get(b);if(i==null||j==null||i===j)return null;
  const lo=Math.min(i,j),hi=Math.max(i,j),k=lo*K-lo*(lo+1)/2+(hi-lo-1),v=(C.v[k]||0)/1000;return i<j?v:-v}
const ONE_GAME_K=.85;
// your six against theirs: a verdict in words, and the pairs that move it most
function realMatch(mine,theirs){if(!modelOK()||!META.model.ctr)return null;const A=mine.map(m=>m.p.n),B=theirs.map(o=>o.p.n);if(A.length<4||B.length<4)return null;
  let mt=0;const pr=[];for(const a of A)for(const b of B){const v=ctrVal(a,b);if(v==null)continue;mt+=v;pr.push({a,b,v})}
  let base=0,full=false;try{if(A.length===6&&B.length===6){base=calibK()*(teamX(A,mine)-teamX(B,null));full=true}}catch(e){}
  // ONE game, not a tournament round (Sim, Nov 8: single games first). The model learned from rounds, 86.5% best of 3. On single
  // games its edges fit 1.02× (5,250 team-sheet games, ±0.26), 0.82× (20,000 ladder games, ±0.35) and 0.6× (best-of-1 rounds,
  // ±0.37); weighted by how sure each is, about 0.85 (docs/deep-check.md).
  const z=ONE_GAME_K*(base+mt),p=sig(z),word=p>=.53?'Favoured':p>.47?'Even match':'Unfavoured';/* the word list (Sim, Nov 9): three words, same as My Team; the old five-step scale's .53/.47 edges kept */
  pr.sort((x,y)=>Math.abs(y.v)-Math.abs(x.v));return {p,word,full,key:pr.filter(x=>Math.abs(x.v)>=.02).slice(0,3),games:META.model.ctr.games||0}}
// ---------- how sure a suggestion is to help (Nov 8, step 6): a swap changes only some Pokémon and pairs, so only their
// uncertainty counts. P(the new six is really stronger) from the change in strength and the spread of the parts that differ
// (model.monSd / pairSd, scaled by SWAP_K: experiments/unsure.mjs found the raw spreads about 30% wide on later results).
// Grade-raising suggestions need 75%+ (a third of strength-raising swaps qualify); fixes for real problems don't.
var SWAP_K=.7,SWAP_MIN=.75;
function swapSure(base,team){const M=META.model;if(!M||!M.monSd||!base||!team||base.length!==6||team.length!==6)return null;
  const vals=Object.values(M.monSd).filter(isFinite);if(!vals.length)return null;
  const A=base.map(m=>m.p.n),B=team.map(m=>m.p.n),sa=new Set(A),sb=new Set(B),mx=Math.max(...vals),p0=+M.pairSd0||.05,pk=(a,b)=>a<b?a+'|'+b:b+'|'+a;
  const pairs=ns=>{const s=new Set();for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)s.add(pk(ns[i],ns[j]));return s},pa=pairs(A),pb=pairs(B);let v=0;
  for(const n of A)if(!sb.has(n))v+=(M.monSd[n]??mx)**2;for(const n of B)if(!sa.has(n))v+=(M.monSd[n]??mx)**2;
  for(const k of pa)if(!pb.has(k))v+=((M.pairSd||{})[k]??p0)**2;for(const k of pb)if(!pa.has(k))v+=((M.pairSd||{})[k]??p0)**2;
  if(!(v>0))return null;let d;try{d=teamX(B,team)-teamX(A,base)}catch(e){return null}
  const z=d/(Math.sqrt(v)*SWAP_K);return 1/(1+Math.exp(-1.702*z))} // normal CDF, logistic approximation
function sureWord(p){return p==null?'':p>=.9?'Likely helps':p>=SWAP_MIN?'Probably helps':''}
