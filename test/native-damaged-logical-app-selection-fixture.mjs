// Execute the actual app's extracted selection, source-only member resolver
// and commit-record code over original PDF.js source tokens. The surrounding
// test has no user corrections or memory; negative competitors are explicit.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readSplitClipNativeInput,prepareAdjacentLogicalReading,readAdjacentLogicalReading,readAdjacentLogicalIntactMember,splitClipHeldPhysicalDraft,translateAdjacentLogicalReading,translateSplitClipLogicalInput,readSplitClipLogicalIdentity,readSplitClipLogicalOutcome,readAdjacentLogicalDraft} from '../src/native-split-clip-runtime.mjs';
import {recoveredMaintenanceReading} from '../src/recovered-maintenance-reading.mjs';
import {nativeParagraphMemberEstablished} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {verifiedRecoveryForPdfUnit} from '../src/native-unnumbered-recovery.mjs';
import {verifiedInstitutionHeaderLiteral} from '../src/printed-literal-policy.mjs';
import {reviewedLogicalRolePin} from '../src/logical-role-source.mjs';
import {serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
export async function verifyNativeDamagedAppGroup({doc,section,tokens,terms,first,members,targetHash}){
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('        const logicalGroupSourceBlocked='),b=app.indexOf('        const reviewedCompleteAssociations=',a);
 const c=app.indexOf('          const groupOwner=splitClipOwners.get(u)'),d=app.indexOf('          const grouped=await paragraphDraft',c);
 const e=app.indexOf('         const readings=splitClipDrafts.flatMap'),f=app.indexOf('         if(readings.length)nativeSplitClipReadings.set',e);
 assert.ok(a>=0&&b>a&&c>=0&&d>c&&e>=0&&f>e);
 const renderContext={documentDigest:doc.fileDigest,sourcePage:section.p,nativePageLines:section.units.map(u=>u.text),nativeDocumentLines:doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:true};
 const memberUnits=members.map(m=>section.units[m[0]]),intact=memberUnits.filter(u=>!u.orig.includes('\ufffd'));
 const runSelection=async({blocked=null,blockedRef=null,protectMemory=false}={})=>{
  const owners=new Map(),byUnit=new Map();
  for(const token of tokens)for(const unit of section.units){if(readSplitClipNativeInput(token,doc,section.p,unit)){assert.ok(!byUnit.has(unit));byUnit.set(unit,token);}}
  // Actual known reviewed role pins retain first precedence, even though
  // this fixture does not install their private or bundled target memory.
  for(const u of section.units)if(reviewedLogicalRolePin(doc,section.p,u))owners.set(u,{reviewed:null,current:()=>true});
  const env={sourceConflictFor:()=>null,catalog:null,terms,reviewedMemoryOverridePresent:()=>false,correctionSnapshot:[],scope:'synthetic',exactScope:'synthetic-exact',activePrivateEntriesFor:()=>[],j:{},
   ordinaryRetainedSingles:null,splitClipOwners:owners,batchOverridden:u=>u===(blockedRef?.unit??blocked),splitClipByUnit:byUnit,readSplitClipNativeInput,coverageDoc:doc,s:section,
   syntheticTargets:new Map(),builtIn:new Map(),reviewedMemory:{actions:new Map()},batchReadings:new Map(),privateRows:null,publicTechnicalPhraseReading:()=>null,publicTechnical:null,
   readApprovedDomainRelation,renderContext,verifiedRecoveryForPdfUnit,currentFilenameFooter:()=>false,verifiedInstitutionHeaderLiteral,
   automaticMemory:[],serializeAutomaticMemory,splitClipCurrent:()=>true,prepareAdjacentLogicalReading,recoveredMaintenanceReading,readAdjacentLogicalIntactMember,nativeParagraphMemberEstablished,
   memoryOption:{checkbox:{checked:true}},currentAutomaticHit:async u=>protectMemory&&intact.includes(u)?{text:'existing reviewed literal'}:null,readAdjacentLogicalReading};
  await new AsyncFunction(...Object.keys(env),app.slice(a,b))(...Object.values(env));
  return {owners,byUnit};
 };
 const positive=await runSelection(),owner=positive.owners.get(memberUnits[0]);
 assert.ok(owner?.group&&owner.current());
 assert.deepEqual(owner.group.members.map(m=>[m.ordinal,m.sourceSHA,m.logicalSourceSHA,m.geometrySHA]),members);
 assert.ok(memberUnits.every(u=>positive.owners.get(u)===owner),'all exact members must share one owner');
 if(intact.length){
  for(const opts of [{blocked:intact[0]},{protectMemory:true}]){
   const negative=await runSelection(opts);
   assert.ok(memberUnits.every(u=>!negative.owners.get(u)?.group),'do not seize protected intact neighbor or split an incomplete group');
  }
 }
 let providers=0;
 const env={exactRosterReadings:new Map(),fullSopOffline:false,syntheticPublic:false,__LITE__:false,ordinaryRetainedSingles:null,splitClipOwners:positive.owners,splitClipUnits:new Set(positive.byUnit.keys()),splitClipCurrent:()=>true,splitClipByUnit:positive.byUnit,splitClipHeldPhysicalDraft,coverageDoc:doc,s:section,
  readSplitClipNativeInput,readAdjacentLogicalIntactMember,batchOverridden:()=>false,sourceConflictFor:()=>null,catalog:null,terms,findScopedCorrection:()=>null,correctionSnapshot:[],scope:'synthetic',exactScope:'synthetic-exact',
  translateAdjacentLogicalReading,renderContext,translateDraft:async()=>{providers++;throw Error('group must not invoke provider');},requestMeta:()=>null,
  translateSplitClipLogicalInput,readSplitClipLogicalOutcome,readSplitClipLogicalIdentity,readAdjacentLogicalDraft};
 const resolve=new AsyncFunction('u','lane',...Object.keys(env),app.slice(c,d)+'\nreturn null;');
 const drafts=[];
 for(const u of memberUnits){
  const r=await resolve(u,0,...Object.values(env));assert.ok(r&&r.a.nativeSplitClip&&r.a.untranslated&&r.a.text===u.orig&&r.logicalOwner===owner);assert.equal(u.tr,null);drafts.push(r);
  if(intact.includes(u))assert.equal(r.splitClipInput,null);
 }
 assert.equal(providers,0);assert.equal(readAdjacentLogicalDraft(owner.group,doc)?.targetSHA,targetHash);assert.equal(readAdjacentLogicalDraft(owner.group,doc)?.reviewedRelation?.kind,'bundled-reviewed-complete-reading');
 const entry={lines:section.units.map(u=>u.orig),result:section.units.map(u=>u.orig),unresolved:section.units.map(()=>true)};
 const commit=new Function('splitClipDrafts','readSplitClipNativeInput','j','s','entry','readAdjacentLogicalIntactMember',app.slice(e,f)+'\nreturn readings;');
 const readings=commit(drafts,readSplitClipNativeInput,{doc},section,entry,readAdjacentLogicalIntactMember);
 assert.equal(readings.length,members.length);
 assert.ok(readings.every(r=>r.logicalOwner===owner));
 for(const r of readings)if(!r.token)assert.equal(readAdjacentLogicalIntactMember(owner.group,doc,section.p,section.units[r.ordinal])?.sourceSHA,r.sourceSHA);
 // Actual card gate: all source-only members, including the intact token-
 // free neighbor, must still be present before the unified Chinese draft
 // is exposed. Missing a member must suppress the group, not display a
 // partial group or imply physical replacement.
 const cardStart=app.indexOf('  if(j){\n   const groups=[...new Set((nativeSplitClipReadings.get(s)'),cardEnd=app.indexOf('  // Fresh committed attempt metadata',cardStart);
 assert.ok(cardStart>=0&&cardEnd>cardStart);
 const card=new Function('j','s','nativeSplitClipReadings','readAdjacentLogicalDraft','document','el',app.slice(cardStart,cardEnd));
 const draw=records=>{
  const nodes=[],createElement=()=>({dataset:{},children:[],append(...x){this.children.push(...x);}});
  card({doc,sections:[entry]},entry,new WeakMap([[entry,records]]),readAdjacentLogicalDraft,{createElement},{append:x=>nodes.push(x)});return nodes;
 };
 const visible=draw(readings);assert.equal(visible.length,1);assert.equal(visible[0].dataset.nativeAdjacentLogicalReading,'true');
 assert.equal(visible[0].children[1].textContent,readAdjacentLogicalDraft(owner.group,doc).text);
 assert.equal(draw(readings.slice(1)).length,0);
 if(intact.length){
  const blockedRef={unit:null},state=await runSelection({blockedRef}),candidate=state.owners.get(memberUnits[0]);assert.ok(candidate?.current());
  blockedRef.unit=intact[0];assert.equal(candidate.current(),false);blockedRef.unit=null;assert.equal(candidate.current(),false);
 }
 return {members:members.length,intact:intact.length,negativeCompetitors:intact.length?3:0,providers};
}
