import {readEarlyBundledDraft,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {fo17CompactEdition,prepareFo17CompactMarkerPlan} from '../src/public-fo17-compact-descriptor.mjs';
import {preparePublicTrailingUrlHostIntent,hasPublicTrailingUrlPage,publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {fo13HostReading,fo13Page4HostReading} from '../src/public-fo13-native-binding.mjs';
import {projectRetainedDraftAlignment} from '../src/retained-reading-alignment.mjs';
import {pickNormalNativeCandidate,captureNormalNativePreviewScope} from '../src/pdf-native-layout-plan.mjs';
import {nativeWorkerFixturePlan} from './native-worker-browser-fixture.mjs';
import {currentOrdinarySaveRoute} from '../src/mixed-visual-draft-route.mjs';
import {prepareDualBomMarkerPlan} from '../src/public-dual-bom-descriptor.mjs';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const method=source.match(/    async hasCurrentStrictNativeSaveRoute[\s\S]*?\n    },\n    async readCurrentNativeOutputText/)?.[0]?.split('\n    async readCurrentNativeOutputText')[0]?.trim().replace(/^async /,'async function ').replace(/,$/,'');
function harness({edition=fo17CompactEdition,section,allSections,read,overrides={}}={}){
 const sections=allSections??[section??{p:1,view:{rotation:0},units:[]}],result={sections,fileDigest:edition};
 const none=()=>null;
 const bindings={result,sections,inventoryEdition:edition,lazySkeleton:false,hydratedNativePages:new Set(),prepareFo17CompactMarkerPlan,prepareDualBomMarkerPlan,readPublicPrimaryBodyReading:read??none,fo13HostReading:none,fo13Page4HostReading:none,fo13Revisions:new WeakMap(),imageGeometry:new Map(),bindReviewedKlaBoldRow:none,klaBoldRevisions:new WeakMap(),bindPairedReservationNativeIntent:none,contextualStyleRevisions:new WeakMap(),readReviewedContextualNative:none,hitsRaster:()=>false,verifiedNativeHeading:none,documentBuffer:{byteLength:1},telCompositeBytes:2,prepareTelCompositeHostPlan:none,nativePageReviewFor:none,reviewedReplacement:null,reviewedSingletonPages:{hasCurrentSelection:()=>false,currentSourceSelection:()=>null},reviewedDamagedHosts:{capture:none},atomicPrimaryHostIntent:none,legacyPrimarySingleIntent:none,legacyPrimaryMultiIntent:none,nativeReplacementProducer:none,captureScopedSaveSourceIntent:none,pickNormalNativeCandidate,captureNormalNativePreviewScope,nativeOnce:null,disjointFitHostIntent:async()=>null,hasPublicTrailingUrlPage:()=>false,preparePublicTrailingUrlHostIntent:async()=>null,...overrides};
 assert.ok(method,'ordinary Save must consult the actual existing private native source route');
 result.hasCurrentStrictNativeSaveRoute=new Function(...Object.keys(bindings),'return ('+method+')')(...Object.values(bindings));
 return result;
}
const operation={current:()=>true};
function markers(){
 const group=catalog.find(g=>g.edition===fo17CompactEdition&&g.page===1).primaryGroups[0],units=Array.from({length:28},()=>({tr:null})),m=new Map();
 for(const r of group.rows)m.set(units[r.index],Object.freeze({group:'public-primary-'+fo17CompactEdition+':1:0',sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,text:r.target,literal:false,primaryOnly:true,sourceOnly:true,paintAuthority:false,ownerApproved:false}));
 return {units,m,section:{p:1,view:{rotation:0,viewBox:[0,0,612,792]},units}};
}
test('exact existing Fo17 strict native marker routes Save without building or rendering a native candidate',async()=>{
 const {units,m,section}=markers(),doc=harness({section,read:u=>m.get(u),overrides:{nativeReplacementProducer:()=>{throw Error('must not dispatch');}}});
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),true);
 const saved=m.get(units[23]);m.delete(units[23]);assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),false);m.set(units[23],saved);
 units[22].tr='changed target';assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),false);units[22].tr=null;
 assert.equal(await harness({edition:'a'.repeat(64),section,read:u=>m.get(u)}).hasCurrentStrictNativeSaveRoute(operation),false);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,signal:{aborted:true}}),null);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute.call({...doc},operation),null);
 doc.fileDigest='0'.repeat(64);assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),null);
});
test('ordinary source is visual-draft eligible; only one live native source intent selects strict, async invalidation holds',async()=>{
 assert.equal(await harness().hasCurrentStrictNativeSaveRoute(operation),false);
 assert.equal(await harness({overrides:{atomicPrimaryHostIntent:(_e,_s,_c,routingOnly)=>{assert.equal(routingOnly,true);return {current:()=>true};}}}).hasCurrentStrictNativeSaveRoute(operation),true);
 assert.equal(await harness({overrides:{atomicPrimaryHostIntent:()=>({current:()=>false})}}).hasCurrentStrictNativeSaveRoute(operation),false);
 let live=true;
 assert.equal(await harness({overrides:{disjointFitHostIntent:async(_e,_s,_c,_trace,routingOnly)=>{assert.equal(routingOnly,true);live=false;return {current:()=>true};}}}).hasCurrentStrictNativeSaveRoute({current:()=>live}),null);
});

test('selected ordinary page does not inherit another page intent; global uniqueness and stale selection remain strict',async()=>{
 const pages=[1,2].map(p=>({p,view:{rotation:0},units:[{orig:'Source '+p,tr:'譯文 '+p}]}));
 const finder=(_e,s)=>s.p===1?{section:s,unit:s.units[0],current:()=>true}:null;
 const doc=harness({allSections:pages,overrides:{atomicPrimaryHostIntent:finder}});
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute(operation),true);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:1}),true);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:2}),false);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:3}),null);
 const report=await doc.hasCurrentStrictNativeSaveRoute({...operation,page:1,audit:true});assert.equal(report.hasStrictIntent,true);assert.equal(report.allCurrentTranslatedRowsCovered,true);assert.equal(report.paintAuthority,false);assert.deepEqual(report.coveredRows,[{ordinal:0,source:'Source 1',target:'譯文 1'}]);
 pages[0].units.push({orig:'Other source',tr:'其他譯文'});
 assert.equal((await doc.hasCurrentStrictNativeSaveRoute({...operation,page:1,audit:true})).allCurrentTranslatedRowsCovered,false);
 const multi=harness({allSections:pages,overrides:{atomicPrimaryHostIntent:(_e,s)=>({section:s,unit:s.units[0],current:()=>true})}});
 assert.equal(await multi.hasCurrentStrictNativeSaveRoute({...operation,page:1}),false);
 const singleton=harness({allSections:pages,overrides:{reviewedSingletonPages:{hasCurrentSelection:()=>true,currentSourceSelection:(_doc,selected)=>{assert.deepEqual(selected,[1,2]);return {pages:[{page:2,ordinals:[0]}],current:()=>true};}}}});
 assert.equal(await singleton.hasCurrentStrictNativeSaveRoute({...operation,page:1}),false);
 assert.equal(await singleton.hasCurrentStrictNativeSaveRoute({...operation,page:2}),true);
 const scope=await singleton.hasCurrentStrictNativeSaveRoute({...operation,page:2,audit:true});assert.equal(scope.allCurrentTranslatedRowsCovered,false,'singleton source-only group must not be claimed complete from ordinal alone');assert.equal(scope.coverageUnknown,true);
});
test('real retained URL cohort admits page 2 actual exact candidate only, never whole-page translation coverage',async()=>{
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const rows=packs.filter(p=>publicTrailingUrlRows(p.rawSHA));assert.equal(rows.length,13);
 for(const p of rows){
  const args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),body=prior.body,skeleton=await readBundledNativeSkeleton(prior.lazySource,args),sections=skeleton.sections.map((s,i)=>({...s,units:s.units.map((u,k)=>({...u,tr:body[i].result[k]===u.orig||body[i].unresolved?.[k]?null:projectRequiredTerminology(u.orig,body[i].result[k],null,{nativePageLines:body[i].lines})}))}));
  const doc=harness({edition:p.rawSHA,allSections:sections,overrides:{hasPublicTrailingUrlPage,preparePublicTrailingUrlHostIntent}});
  assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:1}),false,p.id);
  assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:2}),true,p.id);
  const all=await doc.hasCurrentStrictNativeSaveRoute({...operation,audit:true});assert.deepEqual(all.completePages,[]);assert.deepEqual(all.unknownPages,[]);assert.equal(all.pages.length,sections.length);const proof=all.pages[1];
  assert.equal(proof.hasStrictIntent,true);assert.equal(proof.coveredRows.length,publicTrailingUrlRows(p.rawSHA).length);assert.equal(proof.allCurrentTranslatedRowsCovered,false,p.id);assert.equal(proof.coverageUnknown,false,p.id);assert.deepEqual(proof.nativeOnlySourceRows,[{kind:"trailing-url",ordinals:proof.coveredRows.map(r=>r.ordinal)}],p.id);
 }
});

test('mutually separate partial source intents cannot be counted as one full native page; atomic admission suppresses fit on other pages',async()=>{
 const sections=[1,2].map(p=>({p,view:{rotation:0},units:[{orig:'A',tr:'甲'},{orig:'B',tr:'乙'}]}));
 const intent=(s,n)=>({section:s,unit:s.units[n],current:()=>true});
 const doc=harness({allSections:sections,overrides:{atomicPrimaryHostIntent:(_e,s)=>s.p===1?intent(s,0):null,legacyPrimarySingleIntent:(_e,s)=>s.p===1?intent(s,1):null,nativeReplacementProducer:()=>{throw Error('must not run');},disjointFitHostIntent:async()=>{throw Error('atomic global admission already excludes fit');}}});
 const a=await doc.hasCurrentStrictNativeSaveRoute({...operation,page:1,audit:true});assert.equal(a.coveredRows.length,2);assert.equal(a.allCurrentTranslatedRowsCovered,false);
 assert.equal(await doc.hasCurrentStrictNativeSaveRoute({...operation,page:2}),false);
});

test('one batch audit traverses whole-document admission once and returns per-page unknown/complete plans',async()=>{
 const sections=[1,2,3].map(p=>({p,view:{rotation:0},units:[{orig:'Source '+p,tr:'譯文 '+p}]}));
 const calls=[];
 const doc=harness({allSections:sections,overrides:{atomicPrimaryHostIntent:(_e,s)=>{calls.push(s.p);return s.p===1?{unit:s.units[0],current:()=>true}:null;},reviewedSingletonPages:{hasCurrentSelection:()=>true,currentSourceSelection:(_doc,selected)=>{assert.deepEqual(selected,[1,2,3]);return {pages:[{page:2,ordinals:[0]}],current:()=>true};}}}});
 const r=await doc.hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.deepEqual(calls,[1,2,3]);assert.deepEqual(r.completePages,[1]);assert.deepEqual(r.unknownPages,[2]);assert.equal(r.pages[2].hasStrictIntent,false);assert.ok(Object.isFrozen(r.pages));
});

test('Fo13 installed reading metadata verifies current page 4 native intent without promoting page 2 or a partial document to strict native coverage',async()=>{
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const p=packs.find(x=>x.id==='foamtec-13'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs'),body=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body,sections=p.nativeSkeleton.map((s,i)=>({...s,units:s.units.map((u,k)=>({...u,tr:body[i].result[k]===u.orig||body[i].unresolved?.[k]?null:body[i].result[k]}))}));
 const doc=harness({edition:p.rawSHA,allSections:sections,overrides:{fo13HostReading,fo13Page4HostReading}});
 const result=await doc.hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.equal(result.pages[1].hasStrictIntent,false);assert.equal(result.pages[3].hasStrictIntent,true);assert.equal(result.pages[3].coveredRows.length,1);assert.deepEqual(result.completePages,[]);assert.deepEqual(result.pages[3].nativeOnlySourceRows,[{kind:"single-line",ordinals:result.pages[3].coveredRows.map(r=>r.ordinal)}]);
});

test('exact current Fo13 two-line target admits the matching installed source-qualified reading, but not altered targets or foreign source',async()=>{
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),technical=JSON.parse(await readFile(new URL('../src/public-technical-phrase-pack.json',import.meta.url),'utf8'));
 const p=packs.find(x=>x.id==='foamtec-13'),body=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),sections=p.nativeSkeleton.map((s,i)=>({...s,units:s.units.map((u,k)=>({...u,tr:body[i].result[k]===u.orig||body[i].unresolved?.[k]?null:body[i].result[k]}))}));
 const owner=sections[4].units[8],ordinary=owner.tr,proof=technical.find(g=>g.edition===p.rawSHA&&g.page===5).rows.find(r=>r.index===8),strict=proof.target,sha=t=>createHash('sha256').update(t).digest('hex');
 const accepted=readAcceptedPageAssociation({edition:p.rawSHA,page:5,kind:'body',source:owner.orig});
 assert.equal(sha(owner.orig),proof.sourceSHA);assert.equal(sha(strict),proof.targetSHA);assert.equal(accepted?.targetSHA,proof.targetSHA);assert.equal(accepted?.translation,strict);assert.equal(body[4].lines[8],owner.orig);assert.equal(body[4].result[8],strict);assert.equal(ordinary,strict);
 const doc=harness({edition:p.rawSHA,allSections:sections,overrides:{fo13HostReading,fo13Page4HostReading}});
 const audit=()=>doc.hasCurrentStrictNativeSaveRoute({...operation,page:5,audit:true});
 assert.deepEqual((await audit()).nativeOnlySourceRows,[{kind:'two-line',ordinals:[8]}]);
 owner.tr=strict.replace('3-5 分鐘','5-8 分鐘');assert.notEqual(owner.tr,strict);assert.deepEqual((await audit()).nativeOnlySourceRows,[]);
 owner.tr=strict;assert.deepEqual((await audit()).nativeOnlySourceRows,[{kind:'two-line',ordinals:[8]}]);
 owner.tr=strict+'!';assert.deepEqual((await audit()).nativeOnlySourceRows,[]);
 owner.tr=strict;const foreign=harness({edition:'a'.repeat(64),allSections:sections,overrides:{fo13HostReading,fo13Page4HostReading}});
 assert.deepEqual((await foreign.hasCurrentStrictNativeSaveRoute({...operation,page:5,audit:true})).nativeOnlySourceRows,[]);
});

test('exact existing scoped Save source plan admits its own page and exact current rows, not foreign or held source',async()=>{
 const section={p:1,view:{rotation:0},units:[{orig:'Exact source',tr:'精確譯文'}]},other={p:2,view:{rotation:0},units:[]};
 let sourceCurrent=true,workerCalls=0;
 const make=()=>harness({allSections:[section,other],overrides:{nativeReplacementProducer:()=>{workerCalls++;throw Error('must not dispatch from audit')},captureScopedSaveSourceIntent:()=>sourceCurrent?{section,rows:[{rowIndex:0,original:section.units[0].orig,localized:section.units[0].tr}],current:()=>sourceCurrent}:null}});
 const a=await make().hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.deepEqual(a.pages[0].nativeOnlySourceRows,[{kind:'scoped-save',ordinals:[0]}]);assert.equal(a.pages[1].hasStrictIntent,false);assert.equal(workerCalls,0);
 sourceCurrent=false;assert.deepEqual((await make().hasCurrentStrictNativeSaveRoute({...operation,audit:true})).pages[0].intents,[]);
});


test('current ordinary Save keeps the unique normal native source review eligible instead of prematurely exporting the mounted visual fallback',async()=>{
 const {plan}=nativeWorkerFixturePlan(),unit={orig:plan.source,tr:plan.localized,text:plan.source,boxes:plan.unit.boxes.map(x=>({...x}))},literal={orig:'607 nm',tr:null,text:'607 nm',boxes:[{text:'607 nm',x:60,y:595,w:43.2,h:12}]};
 const section={p:1,view:{rotation:0,viewBox:[0,0,612,792]},units:[unit,literal]},sections=[section];let calls=0;
 const candidate=pickNormalNativeCandidate(sections,null),scope=captureNormalNativePreviewScope(sections,1);assert.ok(candidate&&scope);
 const doc=harness({allSections:sections,overrides:{nativeOnce:{admission:JSON.stringify(candidate),current:scope.current},nativeReplacementProducer:()=>{calls++;throw Error('source eligibility must not dispatch a second worker')}}});
 const audit=await doc.hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.equal(audit.pages[0].hasStrictIntent,true);
 assert.deepEqual(audit.pages[0].coveredRows,[{ordinal:0,source:plan.source,target:plan.localized}]);
 assert.equal(audit.pages[0].sourceOnly,true);assert.equal(audit.pages[0].paintAuthority,false);
 assert.equal(currentOrdinarySaveRoute({audit,selectedPage:1,hasCurrentFrame:true,images:[false]}).route,'native');
 assert.equal(calls,0);
 const notStarted=harness({allSections:sections,overrides:{nativeReplacementProducer:()=>{calls++;throw Error('unrelated source audit must not start native work')}}});
 const ordinary=await notStarted.hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.equal(ordinary.pages[0].hasStrictIntent,false);
 assert.equal(currentOrdinarySaveRoute({audit:ordinary,selectedPage:1,hasCurrentFrame:true,images:[false]}).route,'visual');
 unit.tr=plan.localized+'!';const held=await doc.hasCurrentStrictNativeSaveRoute({...operation,audit:true});
 assert.equal(held.pages[0].hasStrictIntent,false);
 assert.equal(currentOrdinarySaveRoute({audit:held,selectedPage:1,hasCurrentFrame:true,images:[false]}).route,'visual');
 assert.equal(calls,0);
});
