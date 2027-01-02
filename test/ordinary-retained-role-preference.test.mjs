import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from '../src/logical-role-source-pins.mjs';
import {prepareOrdinaryExactRecoveredRoleReading} from '../src/native-split-clip-runtime.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
import catalogue from '../src/known-recovered-retained-reading-catalog.json' with {type:'json'};
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {currentRequiredReadingEquivalent} from '../src/current-required-reading-equivalence.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function prepareLogicalOwnerPage('),end=app.indexOf('function nativeSplitClipSection(',start);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
test('actual retained Fo14 and TEL approved source pins route ordinary single reading ahead of bundled role only without active owner/correction',async()=>{
 const execute=new AsyncFunction('j','input','activePrivateEntriesFor','privateEntriesFor','corrections','readSplitClipNativeInput','reviewedMemoryOverride','reviewedMemoryOverridePresent','sourceConflictFor','findScopedCorrection','resolveReviewedLogicalSource','reviewedLogicalRolePin','reviewedLogicalRoleProjection','prepareOrdinaryExactRecoveredRoleReading',app.slice(start,end)+'return prepareLogicalOwnerPage(j,input);');
 for(const [prefix,ordinal,source,target] of [
  ['6b257c08',9,'Application Note for Vacuum Chamber Preventative Maintenance (PM) Procedure','真空腔室預防保養（PM）程序應用說明'],
  ['74e51010',0,'Vacuum Chamber Preventive Maintenance Procedure to Wet Clean TEL OXS Modules','TEL OXS 模組濕式清潔的真空腔室預防保養程序']
 ]){
  const pin=reviewedLogicalRolePins.find(p=>p.edition.startsWith(prefix)&&p.page===2&&p.ordinal===ordinal),d=pack.find(r=>r.rawSHA===pin.edition),units=d.body[1].lines.map(orig=>({orig,text:orig,tr:null})),unit=units[ordinal],section={p:2,units},doc={fileDigest:pin.edition,sections:[{},section],renderComparison(){}},j={doc,docConsumables:{},sessionContextualEntries:[]},token={};
  assert.equal(H(unit.orig),pin.members[0].originalSourceSHA);assert.equal(H(source),pin.members[0].logicalSourceSHA);
  if(prefix==='74e51010')assert.ok(catalogue.records.some(r=>r.slice(0,5).join()=== [pin.edition,2,ordinal,H(unit.orig),H(source)].join()&&r[5]===H(target)));
  const whole=pin.members.length===2?source+' '+units[ordinal+1].orig:source;assert.equal(H(whole),pin.sourceSHA);
  const role={source:whole,members:pin.members.map(m=>({page:2,ordinal:m.ordinal})),target:reviewedLogicalRoleTargets[pin.targetSHA]};
  const scope='fab:document-'+pin.edition,proof={kind:'damaged-ligature',ordinal,source},terms=new Map(),context={};
  // Source-free app selection test uses actual retained source hashes and
  // approved target. The genuine helper on a fabricated token MUST reject;
  // positive native token admission remains the existing original fixture.
  assert.equal(prepareOrdinaryExactRecoveredRoleReading({token,doc,page:2,unit,terms,context,current:()=>true,blocked:()=>false}),null);
  const run=async({ordinary=true,rows=[],corrections=[],denyProof=false,forceWhole=false}={})=>{
   let selected=0,wholeCalls=0,live=true;
   const reservations=ordinary?new Map():null,input={doc,section,byUnit:new Map([[unit,token]]),terms,context,revision:[],readRevision:()=>[],current:()=>live,scope,exactScope:scope,ordinaryRetainedSingles:reservations};
   const result=await execute(j,input,()=>rows,()=>rows,corrections,()=>proof,()=>false,reviewedMemoryOverridePresent,()=>false,(list,scope,source)=>list.find(e=>e.scope===scope&&e.source===source)??null,async()=>{wholeCalls++;return {text:role.target,current:()=>true};},()=>pin,()=>forceWhole?null:role,({blocked,current})=>{
    selected++;if(denyProof||blocked(unit,source)||!current())return null;
    return {source,text:target,targetSHA:H(target),current:()=>current()&&!blocked(unit,source)};
   });
   return {result,reservations,selected,wholeCalls,stop:()=>{live=false;}};
  };
  const fresh=await run();assert.equal(fresh.result.size,0);assert.equal(fresh.reservations.get(unit)?.targetSHA,H(target));assert.equal(fresh.selected,1);assert.equal(fresh.wholeCalls,0);
  fresh.stop();assert.equal(fresh.reservations.get(unit).current(),false);
  for(const opt of [{ordinary:false},{denyProof:true},{forceWhole:true},{rows:[{scope,source:whole,translation:role.target,association:{version:2,edition:pin.edition,page:2}}]},{corrections:[{scope,source:whole,translation:'自訂'}]},{rows:Array.from({length:2},()=>({scope,source:whole,translation:role.target,association:{version:2,edition:pin.edition,page:2}}))}]){
   const r=await run(opt);assert.equal(r.reservations?.size??0,0);assert.ok(r.result.has(unit),'existing known role/private hold remains');
  }
  if(pin.members.length===2){const r=await run({corrections:[{scope,source:units[ordinal+1].orig,translation:'自訂'}]});assert.equal(r.reservations.size,0);assert.ok(r.result.has(unit));}
 }
 assert.match(app,/splitClipTechnicalBlocked=\(u,source\)=>ordinaryRetainedSingles\?\.has\(u\)/);
 assert.match(app,/logicalGroupBlocked=u=>exactRosterReadings\.get\(u\)\?\.current\(\)===true\|\|ordinaryRetainedSingles\?\.has\(u\)/);
 assert.match(app,/requiredRetainedReading:retainedSingle\?\?null/);
});

test('current exact damaged source origin survives prior task-local owner ID only with independently recovered identical complete logical source',async()=>{
 const {readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),{captureReviewedReconstructedTermIntent}=await import('../src/reconstructed-history-reading.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs'),{admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const m=pack.find(x=>x.id==='foamtec-14'),section=structuredClone(m.nativeSkeleton[1]),page=2,ordinal=11,unit=section.units[ordinal],doc={fileDigest:m.rawSHA,sections:[{},section]},token={},logical='3.0 Preparation',raw=unit.orig;
 // Existing authored glyph recovery hash for this exact Fo14 source is
 // independently pinned; controlled token seam does not claim new physical proof.
 assert.equal(H(logical),'0431dbae3d0284470b1600f43d9fbbc1c465d46d515b87b1cf87f0ec4b4d6e64');assert.equal(H(raw),'e7218884ca5dbc80b2287c630964c8e50c0dd202970c39b1f874ccff95e679be');
 const identity={edition:m.rawSHA,page,ordinal,ownerSHA:'f'.repeat(64),originalSourceSHA:H(raw),logicalSourceSHA:H(logical)};
 let active=true,blocked=false;const source=readFileSync(new URL('../src/exact-recovered-retained-body-reading.mjs',import.meta.url),'utf8'),code=source.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const deps={knownCatalogue:catalogue,readSplitClipNativeInput:(t,d,p,u)=>active&&t===token&&d===doc&&p===page&&u===unit?{kind:'damaged-ligature',source:logical}:null,readSplitClipLogicalIdentity:(t,d,p,u)=>active&&t===token&&d===doc&&p===page&&u===unit?identity:null,captureReviewedReconstructedTermIntent,sha:H,printedNumericInvariant,admitsDomainSentence,projectRequiredTerminology,readAcceptedPageAssociation,readPositiveApprovedSense,conditionScreen,exactBrandOrder,currentRequiredReadingEquivalent};
 const fn=new Function(...Object.keys(deps),code+'\nreturn prepareExactRecoveredRetainedBodyReading;')(...Object.values(deps)),terms=parseGlossary(defaultTerms('fab')),args={token,doc,page,unit,terms,current:()=>active,blocked:()=>blocked};
 const result=fn(args);assert.equal(result?.text,'3.0 準備工作');assert.equal(result?.sourceApprovedExactOrigin,true);assert.equal(result?.paintAuthority,false);assert.equal(result?.saveAuthority,false);assert.equal(result?.automaticStore,false);assert.equal(fn({...args,token:{}}),null);
 blocked=true;assert.equal(result.current(),false);assert.equal(fn(args),null);blocked=false;assert.equal(result.current(),false);active=false;assert.equal(fn(args),null);
});

test('actual Fo14 known damaged source without glyph proof gives approved text but preserves unresolved physical owner and no provider',async()=>{
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs'),m=pack.find(x=>x.id==='foamtec-14'),unit=structuredClone(m.nativeSkeleton[0].units[1]),source=unit.orig;
 const exact=readAcceptedPageAssociation({edition:m.rawSHA,page:1,kind:'body',source});assert.equal(exact.translation,'1.0 目的');
 const start=app.indexOf('const groupOwner=splitClipOwners.get(u)?.group?'),end=app.indexOf('const grouped=await paragraphDraft(',start);let active=true;
 const invoke=new AsyncFunction('u','splitClipOwners','splitClipUnits','splitClipCurrent','splitClipByUnit','splitClipHeldPhysicalDraft','coverageDoc','s','acceptedBodyReadings','conflict','publicTechnicalPhraseReading','readSplitClipNativeInput','publicTechnical','nativeSplitClip','acceptedCurrent','const exactRosterReadings=new Map(),fullSopOffline=false,ordinaryRetainedSingles=null;'+app.slice(start,end)+'return null;');
 const run=async conflict=>invoke(unit,new Map(),new Set([unit]),()=>true,new Map(),()=>({u:unit,a:{text:source,caution:true,review:true,untranslated:true,nativeSplitClip:true,sourceOnlyCandidate:true},remembered:null,builtinText:null,autoHit:null}),{},{p:1},new Map([[unit,{...exact,text:exact.translation,current:()=>active}]]),conflict,()=>null,()=>null,null,null,null);
 const got=await run(false);assert.equal(got.a.text,exact.translation);assert.equal(got.a.untranslated,true);assert.equal(got.a.nativeSplitClip,true);assert.equal(got.a.sourceOnlyCandidate,true);assert.equal(got.splitClipInput,null);assert.equal(got.fallbackCurrent(),true);assert.equal(unit.tr,null);
 active=false;assert.equal(got.fallbackCurrent(),false);
});

test('actual Fo14 p5 current exact approved whole lid-cleaning source reserves both intact prefix and recovered tail before the incomplete independent draft',async()=>{
 const {readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs'),{captureReviewedReconstructedTermIntent}=await import('../src/reconstructed-history-reading.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs'),{admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const m=pack.find(x=>x.id==='foamtec-14'),section=structuredClone(m.nativeSkeleton[4]),page=5,first=8,units=section.units.slice(first,first+2),doc={fileDigest:m.rawSHA,sections:[{},{},{},{},section]},claim={},byUnit=new Map([[units[1],claim]]),pin=catalogue.groups.find(q=>q[0]===m.rawSHA&&q[1]===page&&q[2]===first);
 const logical=units[0].orig+' '+units[1].orig.replace('por�on','portion').replace('ver�cal','vertical');assert.equal(H(logical),pin[3]);
 const raw=units.map(u=>u.orig).join(' '),target=readAcceptedPageAssociation({edition:m.rawSHA,page,kind:'body-group',source:raw});assert.equal(H(raw),'8cec5e058938d9382208902fe167fa7b1f7f4cffa399f906c39efa46cb60e705');assert.equal(target.targetSHA,pin[4]);
 const token={source:logical,sourceSHA:H(logical),members:pin[6].map(([ordinal,sourceSHA,logicalSourceSHA,geometrySHA])=>({page,ordinal,sourceSHA,logicalSourceSHA,geometrySHA}))};
 let live=true,blocked=false,opens=0;
 const source=readFileSync(new URL('../src/exact-recovered-retained-body-reading.mjs',import.meta.url),'utf8'),code=source.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const deps={knownCatalogue:catalogue,readSplitClipNativeInput:()=>null,readSplitClipLogicalIdentity:()=>null,readAdjacentLogicalReading:(t,d)=>live&&t===token&&d===doc?token:null,prepareAdjacentLogicalReading:o=>{opens++;return live&&o.doc===doc&&o.page===page&&o.first===first&&o.count===2&&o.claims.length===1&&o.claims[0]===claim&&o.current()?token:null;},captureReviewedReconstructedTermIntent,sha:H,printedNumericInvariant,admitsDomainSentence,projectRequiredTerminology,readAcceptedPageAssociation,readPositiveApprovedSense,conditionScreen,exactBrandOrder,currentRequiredReadingEquivalent};
 const fn=new Function(...Object.keys(deps),code+'\nreturn prepareExactApprovedRecoveredWholeReservations;')(...Object.values(deps)),terms=parseGlossary(defaultTerms('fab')),args={doc,section,byUnit,terms,current:()=>live,blocked:u=>blocked&&u===units[0],independent:()=>false};
 const r=fn(args);assert.equal(r.length,1);assert.deepEqual(r[0].ordinals,[8,9]);assert.equal(r[0].text,target.translation);assert.equal(r[0].paintAuthority,false);assert.equal(r[0].saveAuthority,false);assert.equal(opens,1,'only exact active whole source offers a token');assert.equal(units[0].tr,null);
 assert.deepEqual(fn({...args,independent:u=>u===units[0]}),[]);blocked=true;assert.deepEqual(fn(args),[]);assert.equal(r[0].current(),false);blocked=false;assert.equal(r[0].current(),false);live=false;assert.deepEqual(fn(args),[]);
});

test('ordinary actual app source reservation enters exact whole group before legacy fragment primary selection; explicit independent owner or local approval stays untouched',async()=>{
 const a=app.indexOf('if(ordinaryRetainedSingles instanceof Map&&splitClipByUnit.size){'),b=app.indexOf('const splitClipTechnicalBlocked=',a);assert.ok(a>=0&&b>a);
 const m=pack.find(x=>x.id==='foamtec-14'),s=structuredClone(m.nativeSkeleton[4]),units=s.units.slice(8,10),doc={fileDigest:m.rawSHA,sections:[{},{},{},{},s]},token={},j={doc},terms=new Map();
 const make=({active=false,user=false,historyGroup=false}={})=>{let calls=0,live=true;const splitClipByUnit=new Map([[units[1],{}]]),splitClipOwners=new Map(),ordinaryRetainedSingles=new Map(),empty=new Map(),historicalDraftReadings=new Map([[units[0],{text:'4.3 上蓋清潔：使用相同的 360 Diamond ScrubPAD® 清潔上蓋'}]]);
 const deps={ordinaryRetainedSingles,splitClipByUnit,splitClipOwners,acceptedBodyReadings:active?new Map([[units[0],{}]]):empty,freshRotatedOwners:empty,syntheticTargets:empty,recoveredTargets:empty,publicSeedReadings:empty,bundledBackfillReadings:empty,recoveredHistoricalOwners:historyGroup?new Map([[units[0],{}]]):empty,builtIn:empty,reviewedMemory:{actions:empty},batchReadings:empty,privateRows:empty,publicTechnicalPhraseReading:()=>null,publicTechnical:empty,verifiedRecoveryForPdfUnit:()=>null,currentFilenameFooter:()=>null,verifiedInstitutionHeaderLiteral:()=>null,renderContext:{},j,s,coverageDoc:doc,terms,correctionSnapshot:[],batchOverridden:u=>user&&u===units[0],logicalGroupSourceBlocked:()=>false,findScopedCorrection:()=>null,reviewedMemoryOverridePresent:()=>false,privateEntriesFor:()=>[],scope:'global',exactScope:'exact',splitClipCurrent:()=>live,memoryOption:{checkbox:{checked:false}},currentAutomaticHit:async()=>null,historicalDraftReadings,prepareExactApprovedRecoveredWholeReservations:({blocked,independent,current})=>{calls++;if(units.some(u=>blocked(u,u.orig)||independent(u)))return [];return [{ordinals:[8,9],token,current:()=>current()&&!units.some(u=>blocked(u,u.orig)||independent(u))}];},readAdjacentLogicalReading:t=>t===token?token:null};
 const run=new AsyncFunction(...Object.keys(deps),app.slice(a,b)+'return splitClipOwners;');return {run:()=>run(...Object.values(deps)),calls:()=>calls,stop:()=>live=false};};
 const one=make(),r=await one.run();assert.equal(one.calls(),1);assert.equal(r.get(units[0]),r.get(units[1]));assert.equal(r.get(units[0]).group,token);assert.equal(r.get(units[0]).current(),true);one.stop();assert.equal(r.get(units[0]).current(),false);
 for(const opts of [{active:true},{user:true},{historyGroup:true}])assert.equal((await make(opts).run()).size,0);
});
