// ---------- start ----------
// Test hook: the test runner sets window.__PL_TEST before load to reach internals.
if(window.__PL_TEST)window.__PL={byName,rating,members,damage,likelySpeed,sideDefaults,mvByName,koText,winVsField,teamScore,normSlots,proChecks,render,planMatchup,oppMember,META,getS:()=>S,parseReplay:typeof parseReplay==='function'?parseReplay:null,exportPaste,parsePaste,THR,prepOf,tsOf,itemProblems,assignItems,gamePlan,planFixes:typeof planFixes==='function'?planFixes:null,withOffMeta:typeof withOffMeta==='function'?withOffMeta:null,gauntletPrep,itemClause,resolveItems,trPlan,deadItems,teamCode:typeof teamCode==='function'?teamCode:null,decodeTeam:typeof decodeTeam==='function'?decodeTeam:null,turnOneField:typeof turnOneField==='function'?turnOneField:null,canonItem:typeof canonItem==='function'?canonItem:null,spdCalc,moveAcc,cleanResults:typeof cleanResults==='function'?cleanResults:null,slotSpread,pasteItemOK,itTab,calcItems:CALC_ITEMS,regmcItems:typeof REGMC_ITEMS==='object'?REGMC_ITEMS:null,renderCalc,dc:()=>dc,critStage,NOT_COUNTED,flingBp,spdAbNote,turnOnePlan:typeof turnOnePlan==='function'?turnOnePlan:null,turnOneData:typeof turnOneData==="function"?turnOneData:null,battlePlan:typeof battlePlan==="function"?battlePlan:null,LST:typeof LST==='object'?LST:null};
// Retired option (Oct 27): the Meta map is hidden; the tier board is the default.
ui.lmode='board';try{LS.set('cc2.lmode','board')}catch(e){}
// any edit to the open team keeps it open; Save changes updates it
try{document.querySelectorAll('.phonefold').forEach(d=>{d.open=!PHONE()})}catch(e){}
render();setView(view,false);
/* page switches fade in from now on (not the first page at load) */
try{setTimeout(()=>{document.body.dataset.npReady='1'},0)}catch(e){}
try{if(typeof checkSharedLink==='function')checkSharedLink()}catch(e){}
})();
