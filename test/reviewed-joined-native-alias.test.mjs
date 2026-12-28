import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
// Controlled exact production role boundary. The actual original-source
// fixture separately must mint the genuine private page/owner brand.
const module=readFileSync(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8');
function fixture(degree){
 const parts=degree?['The heater is normally maintained at 390','o','C. Inspect the indicator.']:['Remove the cover','and inspect the indicator','before use.'];
 const target=degree?'加熱器通常維持在 390°C。檢查指示器。':'取下外蓋，並在使用前檢查指示器。';
 const source=parts.join(' '),indices=parts.map((_,i)=>i+1),qa=degree?parts[0]+'°'+parts[2]:source;
 const edition='a'.repeat(64),page=2,rawStart=5,member={nativeIndices:indices,sourceSHA:sha(source),targetSHA:sha(target),target};
 const role={role:'raised-celsius-unit',temperature:'390',raisedOrdinal:2,memberOrdinals:[1,2,3],rawOrdinals:[5,6,7]};
 const ownerRows=[{sourceSHA:sha('Previous'),indices:[4]},...parts.map((x,i)=>({role:'native-extraction-source-items-only',sourceSHA:sha(x),indices:[rawStart+i]})),{sourceSHA:sha('Next'),indices:[8]}];
 const section={},snapshot={section,nativeRows:['Previous',...parts,'Next'].map(z=>[z])};
 const g={nativeGroups:true,edition,page,members:[member],...(degree?{raisedDegreeNativeGroup:true}:{reviewedJoinedNativeAliases:[{member:0,role:'reviewed-joined-native-procedure-v1'}]})};
 const prior={source,target,sourceSHA:member.sourceSHA,targetSHA:member.targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false};
 const spec={indices,temperature:'390',rawStart,sourceSHA:member.sourceSHA,targetSHA:member.targetSHA,projectedSourceSHA:sha(qa),dependentFragmentTargetSHAs:Object.freeze(['第一段','°','第三段'].map(sha))};
 let owner={rows:ownerRows},roles=degree?[role]:[],valid=true;
 const begin=module.indexOf('function reviewedJoinedNativeAliases('),end=module.indexOf('function combineCompleteNativeGroups(',begin);assert.ok(begin>=0&&end>begin);
 const make=Function('deps','const {teosDegreeSpecs,teosDegreeEdition,dense,own,equalRefs,nativeItemOwnershipForPage,nativeRaisedDegreeGroups,boundedSourceSHA256,printedNumericInvariant,translationIssues,admitsDomainSentence,acceptsApprovedBrandText,acceptsApprovedEtchText,conditionScreen,exactBrandOrder,validReviewedSourceGlossary}=deps;return ('+module.slice(begin,end).trim()+')')({
  teosDegreeSpecs:{[page]:spec},teosDegreeEdition:edition,dense:(x,n)=>Array.isArray(x)&&x.length<=n&&Reflect.ownKeys(x).length===x.length+1,own:(x,k)=>Object.hasOwn(Object.getOwnPropertyDescriptor(x,k)??{},'value'),equalRefs:(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),
  nativeItemOwnershipForPage:()=>owner,nativeRaisedDegreeGroups:()=>roles,boundedSourceSHA256:sha,printedNumericInvariant,translationIssues,admitsDomainSentence,acceptsApprovedBrandText,acceptsApprovedEtchText,conditionScreen,exactBrandOrder,validReviewedSourceGlossary:p=>Array.isArray(p)&&p.length===1&&Object.keys(p[0]).length===3&&['keySHA','valueSHA','targetTermSHA'].every(k=>/^[a-f0-9]{64}$/u.test(p[0][k]))
 });
 return {g,source,target,qa,prior,snapshot,role,make:()=>make(g,snapshot,[prior],()=>valid,null),setOwner:x=>{owner=x;},setRoles:x=>{roles=x;},ownerRows,stop:()=>{valid=false;}};
}
test('current reviewed joined native alias preserves exact whole source, QA target and private current owner, not per-row paint',()=>{
 for(const degree of [false,true]){
  const f=fixture(degree),x=f.make();assert.ok(x?.current());assert.equal(x.readings[0].source,f.source);assert.equal(x.readings[0].target,f.target);assert.equal(x.readings[0].paintAuthority,false);assert.equal(x.readings[0].automaticStore,false);assert.equal(x.reviewedGroups[0].legacyCompleteRole,true);
  assert.equal(x.reviewedGroups[0].joinedNativeAliasRole,degree?'raised-celsius-native-v1':'reviewed-joined-native-procedure-v1');
  if(degree){assert.equal(x.reviewedGroups[0].qaSource,f.qa);assert.equal(printedNumericInvariant(f.qa,f.target).exact,true);f.setRoles([]);assert.equal(x.current(),false);f.setRoles([f.role]);assert.equal(x.current(),false);}
  else {const bad=f.ownerRows.map(r=>({...r}));bad[2].indices=[5];f.setOwner({rows:bad});assert.equal(x.current(),false);assert.equal(f.make(),null);f.setOwner({rows:f.ownerRows});assert.equal(x.current(),false);}
 }
 const exact=fixture(false),pin=exact.g.reviewedJoinedNativeAliases[0];pin.sourceGlossary=[{keySHA:'a'.repeat(64),valueSHA:'b'.repeat(64),targetTermSHA:'c'.repeat(64)}];pin.associationOnly=true;
 assert.ok(exact.make()?.current());
 pin.associationOnly=false;assert.equal(exact.make(),null);pin.associationOnly=true;delete pin.sourceGlossary;assert.equal(exact.make(),null);
 const unknown=fixture(false);delete unknown.g.reviewedJoinedNativeAliases;assert.equal(unknown.make(),null);
 const badGlossary=fixture(false);badGlossary.g.reviewedJoinedNativeAliases[0].sourceGlossary=[{keySHA:'wrong'}];assert.equal(badGlossary.make(),null);
 const noOwner=fixture(true);noOwner.setOwner(null);assert.equal(noOwner.make(),null);
 const drift=fixture(true);drift.setRoles([{...drift.role,temperature:'500'}]);assert.equal(drift.make(),null);
 const target=fixture(false);target.prior.target+='錯誤';assert.equal(target.make(),null);
});

test('only exact genuine dependent degree chain supersedes current verified fragments; foreign prose, scope, term and target changes hold',async()=>{
 const code=readFileSync(new URL('../src/native-closed-caption-group.mjs',import.meta.url),'utf8');
 const start=code.indexOf('export function closedPublisherCaptionMember('),end=code.length;
 const chunk=code.slice(start,end).replace(/export (async )?function /gu,(_m,a)=>(a??'')+'function ');
 const degree={role:'raised-celsius-unit',raisedOrdinal:1,memberOrdinals:[0,1,2]},units=[{text:'At 390'},{text:'o'},{text:'C. Inspect.'}],section={units},doc={fileDigest:'exact',sections:[section]},group={members:units.map((_x,ordinal)=>({page:1,ordinal}))};
 const terms=new Map(),context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,documentDigest:'exact',nativePageLines:units.map(u=>u.text)};
 let current=true,degreeRoles=[degree],draftTargets=['第一段','°','第三段'];
 const prior={closedFragmentRole:'raised-celsius-native-v1',joinedNativeAliasRole:'raised-celsius-native-v1',dependentFragmentTargetSHAs:Object.freeze(draftTargets.map(sha)),current:()=>current};
 const f=Function('deps','const {reviewedNativeCompleteGroupTarget,nativeRaisedDegreeGroupsForDocument,nativeSemanticGroupCurrent,renderText,sha}=deps;const genuineCaptionGroups=new WeakSet(),fragmentMembers=new WeakMap();'+chunk+'return {prepareReviewedClosedFragmentGroup,closedPublisherCaptionMember};')({
  reviewedNativeCompleteGroupTarget:()=>prior,nativeRaisedDegreeGroupsForDocument:()=>degreeRoles,nativeSemanticGroupCurrent:()=>current,renderText:async(_x,_terms,_provider,ctx)=>({text:draftTargets[ctx.sourceOrdinal],verifiedProcedure:true}),sha
 });
 const args={doc,group,context,terms,current:()=>current},proof=await f.prepareReviewedClosedFragmentGroup(args);
 assert.ok(proof?.current());assert.deepEqual(proof.targets,['第一段','°','第三段']);assert.deepEqual(units.map(u=>f.closedPublisherCaptionMember(proof,u)),[true,true,true]);assert.equal(f.closedPublisherCaptionMember(proof,{text:'independent prose'}),false);
 assert.equal(f.closedPublisherCaptionMember({...proof},units[1]),false);
 assert.equal(await f.prepareReviewedClosedFragmentGroup({...args,context:{...context,nativeDocumentRef:{...doc}}}),null);
 draftTargets[0]='異動';assert.equal(await f.prepareReviewedClosedFragmentGroup(args),null);draftTargets[0]='第一段';
 terms.set('temperature','changed');assert.equal(proof.current(),false);terms.clear();assert.equal(proof.current(),false);
 degreeRoles=[];assert.equal(await f.prepareReviewedClosedFragmentGroup(args),null);
});
