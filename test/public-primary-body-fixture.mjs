import {compileLayoutUnitPutHook} from './source-extraction-closure.mjs';
import {renderUnitRevision} from '../src/render-unit-revision.mjs';
// Called by the existing fixed-original fixture, never an admission API.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {dualBomEdition,prepareDualBomMarkerPlan} from '../src/public-dual-bom-descriptor.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading,capturePublicPrimaryBodyReadingSet} from '../src/public-technical-phrases.mjs';
import {readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {prepareReviewedCompleteNativeAssociations,compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';

const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const nativeLayout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
export async function verifyPublicPrimaryBodyFixture(doc,section,rawToken,catalog,{supplementalExpected=[]}={}){
 const rows=catalog.primaryGroups.flatMap(g=>g.rows),expected=rows.map(r=>r.target);
 assert.equal(sealPublicReconstructedBodyDocument(rawToken,doc.sections),true);
 const original=doc.publicReconstructedBodyReadingAt;
 doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(rawToken);
 const bindings={guardDomainSenseDraft,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,preserveInstruction:()=>false,proposeNativePaperSafetyLabel:()=>{throw Error('primary paint');},safety:()=>{throw Error('primary paint');},stageSafety:()=>{throw Error('primary paint');},reviewedMemory:{current:()=>true},footerCurrent:[],storedChecked:false,associationToken:null,focus:false,liveReader:(_job,{row})=>{assert.equal(row[0],section.p-1);assert.ok(Number.isInteger(row[1])&&row[1]>=0);const index=rows.findIndex(r=>section.units[r.index]===row[2]);assert.ok(index>=0);assert.equal(row[3],row[4]?row[2].text:expected[index]);}};
 try{
  let blocked=null;const token=await preparePublicTechnicalPhrasePage(doc,section,{overridden:u=>u===blocked});
  const pending=rows.map(r=>({u:section.units[r.index],k:r.index,reading:publicTechnicalPhraseReading(token,section.units[r.index])}));
  assert.deepEqual(pending.map(x=>x.reading?.text),expected,'exact canonical primary source');
  const sourceContext={documentDigest:doc.fileDigest,sourcePage:section.p,nativePageLines:section.units.map(u=>u.text)};
  for(const x of pending)if(section.units.filter(u=>u.text===x.u.text).length>1)assert.equal(publicTechnicalPhraseForSource(token,x.u.text,sourceContext),null);
  assert.equal(commitPublicPrimaryBodyReadings(token,pending.slice(0,-1)),false);
  assert.equal(commitPublicPrimaryBodyReadings(token,[...pending,pending[0]]),false);
  for(const group of catalog.primaryGroups){
   blocked=section.units[group.rows[0].index];
   for(const r of group.rows)assert.equal(publicTechnicalPhraseReading(token,section.units[r.index]),null);
   blocked=null;
  }
  const old=section.units[0].orig;section.units[0].orig='foreign';
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),false);section.units[0].orig=old;
  const [first,second]=[section.units[0],section.units[1]];[section.units[0],section.units[1]]=[second,first];
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),false);[section.units[0],section.units[1]]=[first,second];
  const edition=doc.fileDigest;doc.fileDigest='0'.repeat(64);assert.equal(commitPublicPrimaryBodyReadings(token,pending),false);doc.fileDigest=edition;
  const pages=doc.sections;
  pages.push({p:pages.length+1});const appended=await preparePublicTechnicalPhrasePage(doc,section);
  assert.ok(pending.every(x=>publicTechnicalPhraseReading(appended,x.u)===null&&publicTechnicalPhraseReading(token,x.u)===null));pages.pop();
  doc.sections=pages.slice();const copied=await preparePublicTechnicalPhrasePage(doc,section);
  assert.ok(pending.every(x=>publicTechnicalPhraseReading(copied,x.u)===null&&publicTechnicalPhraseReading(token,x.u)===null));doc.sections=pages;
  if(pages.length>1){
   const last=pages.pop();const partial=await preparePublicTechnicalPhrasePage(doc,section);assert.ok(pending.every(x=>publicTechnicalPhraseReading(partial,x.u)===null&&publicTechnicalPhraseReading(token,x.u)===null));pages.push(last);
   pages[pages.length-1]={...last};const moved=await preparePublicTechnicalPhrasePage(doc,section);assert.ok(pending.every(x=>publicTechnicalPhraseReading(moved,x.u)===null&&publicTechnicalPhraseReading(token,x.u)===null));pages[pages.length-1]=last;
  }
  const proof=doc.publicReconstructedBodyReadingAt();doc.publicReconstructedBodyReadingAt=()=>({...proof});
  assert.equal(readPublicReconstructedPrimaryGroups({...proof},{edition:doc.fileDigest,section,sections:doc.sections}),null);
  const forged=await preparePublicTechnicalPhrasePage(doc,section);
  assert.ok(pending.every(x=>publicTechnicalPhraseReading(forged,x.u)===null));
  doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(rawToken);
  const originalTargets=section.units.map(u=>u.text),body=()=>({lines:originalTargets.slice(),result:originalTargets.map(()=> 'old target'),unresolved:originalTargets.map(()=>false),review:false});
  const mark=()=>{for(const x of pending){x.u.put('old target');clearPublicPrimaryBodyReading(x.u);}};
  const check=out=>{assert.deepEqual(rows.map(r=>out[r.index]),expected);for(const x of pending){assert.ok(!x.u.tr);assert.equal(readPublicPrimaryBodyReading(x.u),x.reading);}};
  // These isolated exact group-only branches have no ordinary stored-row
  // draft check preceding publicPending. Mirror production initial false;
  // the separate ordinary stored-row tests exercise the true guard.
  // No association ledger is created by this source-only extracted branch;
  // the real live row notification is checked at the fixture boundary.
  const restoreStart=app.indexOf('const publicCurrent=publicPending.every('),restoreEnd=app.indexOf('    }\n    // An approved reading',restoreStart);
  // The actual restore commit now also fences source-only logical rows.
  // This isolated primary-group fixture has no staged logical row; bind the
  // actual empty source-lane state instead of cutting out the new guard.
  const restore=new Function(...Object.keys(bindings),'receipt','i','j','publicPending','publicTechnical','keepOriginal','split','let provePublicResult=true;const originalReceipt=receipt[i],restoredRow={...originalReceipt,result:[...originalReceipt.result],unresolved:[...originalReceipt.unresolved]},stagedMemory=true,stagedPuts=[],restoreLabelCurrent=[],put=(u,t)=>stagedPuts.push(()=>u.put(t)),restoreFooterDrafts=[],receiptCurrent=()=>receipt[i]===originalReceipt;const restoreSplitUnits=split?.units??new Set(),restoreSplitReadings=[],restoreLogicalOwners=split?.owners??new Map(),restoreSplitCurrent=()=>true;'+app.slice(restoreStart,restoreEnd)+'return receipt[i];');
  mark();const heldReceipt=[body()],heldBefore=heldReceipt[0];
  assert.throws(()=>restore(...Object.values(bindings),heldReceipt,0,{},pending,token,()=>{},{units:new Set([pending[0].u]),owners:new Map([[pending[0].u,{current:()=>false}]])}),/原始字形來源已變更/);
  assert.equal(heldReceipt[0],heldBefore,'stale logical guard cannot commit primary restore');
  mark();const restored=restore(...Object.values(bindings),[body()],0,{},pending,token,()=>{});check(restored.result);
  const partialStart=app.indexOf('const publicCurrent=publicPending.every(',restoreEnd),partialEnd=app.indexOf('if(addedIncomplete)j.incomplete=',partialStart);
  const partial=new Function(...Object.keys(bindings),'publicPending','publicTechnical','revisedResults','revisedUnresolved','stagedPuts','signal','partial','let foreignHomeReview=false,addedIncomplete=0,keptOriginal=0;'+app.slice(partialStart,partialEnd));
  mark();const revised=body();partial(...Object.values(bindings),pending,token,revised.result,revised.unresolved,[],{aborted:false},{current:()=>true});check(revised.result);
  const freshStart=app.indexOf('const publicPageDrafts=drafts.filter('),freshEnd=app.indexOf('        if(!focus&&exactPrivateSlotsFor(j))',freshStart);
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const fresh=new AsyncFunction(...Object.keys(bindings),'drafts','j','$','canonicalMiraWipeReading','clearReviewedContextualNative','lines','texts','unresolved','hints','terms','i','let keptOriginal=0,review=false,caution=false,automaticPage=false,syntheticPublic=false,speculative=false;'+app.slice(freshStart,freshEnd));
  mark();const texts=[];await fresh(...Object.values(bindings),pending.map(x=>({u:x.u,a:{text:x.reading.text,publicTechnicalToken:token,primaryOnly:true,review:true},remembered:null,builtinText:null,autoHit:null})),{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],texts,[],[],new Map(),section.p-1);assert.deepEqual(texts,expected);for(const x of pending){assert.ok(!x.u.tr);assert.equal(readPublicPrimaryBodyReading(x.u),x.reading);}
  let actualDualLease=null;
  if(doc.fileDigest===dualBomEdition){
   // Same actual independently re-extracted source token and committed
   // markers; compare old per-member current path with the new routed plan.
   const priorReader=doc.publicReconstructedBodyReadingAt;let sourceReads=0;
   doc.publicReconstructedBodyReadingAt=(...a)=>{sourceReads++;return priorReader(...a);};
   try{
    assert.equal(pending.length,6);sourceReads=0;
    assert.ok(pending.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
    assert.equal(sourceReads,18,'old per-member primary source rereads');
    actualDualLease=capturePublicPrimaryBodyReadingSet(pending.map(x=>({unit:x.u,reading:x.reading})));assert.ok(actualDualLease);
    const plan=prepareDualBomMarkerPlan({edition:doc.fileDigest,section,read:readPublicPrimaryBodyReading});assert.ok(plan);
    sourceReads=0;assert.ok(actualDualLease.current());assert.equal(sourceReads,3);
    sourceReads=0;assert.ok(plan.current());assert.equal(sourceReads,3,'actual native BOM plan checks complete source once at each distinct group boundary');
   }finally{doc.publicReconstructedBodyReadingAt=priorReader;}
  }
  // Existing supplemental path suppresses only the members whose complete
  // physical canonical primary markers are current (all original groups here).
  const finalBody={...body(),label:section.label};for(const x of pending)finalBody.result[x.k]=x.reading.text;
  // A restored source-only card has no transient batch receipt. Exercise
  // the genuine app's fresh approved-association lookup on an exact native
  // document capability, not an unbound synthetic doc or arbitrary target.
  const coverageDoc={...doc,renderComparison(){throw Error('source-only fixture cannot paint');},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest)};
  const profile=detectDocumentProfile(coverageDoc.sections),scope=detectAutomaticMemoryScopeForDocument(coverageDoc,profile);
  const defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(coverageDoc.sections),coverageDoc.sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(coverageDoc.sections,coverageDoc.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(coverageDoc.fileDigest)});
  const terms=resolved.terms,revision=[0],active=[];
  const ctx={coverageRevision:()=>revision,termsFor:()=>terms,memoryScopeFor:()=>scope,fileCorrectionScope:()=>profile+':exact',scopeFor:()=>profile,sourceConflictFor:source=>Boolean(catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved)),findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading,memoryPending:false,nativeSelectionEpoch:1,activePrivateEntriesFor:()=>active,reviewedMemoryOverridePresent,prepareReviewedCompleteNativeAssociations,compatibleReviewedParagraphTerms};
  const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);
  const supplemental=new Function(...Object.keys(ctx),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(ctx));
  const job={doc:coverageDoc,profile,automaticScope:scope,sections:[finalBody]};
  const completeSupplement=await supplemental(job,finalBody);
  if(supplementalExpected.length){assert.ok(completeSupplement?.current());assert.deepEqual(completeSupplement.section.result,supplementalExpected);}
  else assert.equal(completeSupplement,null);
  const glossaryReading=proof.readings.find(r=>r.sourceSHA==='7494ce40ab313a2eda98ef2f69288bd31cedfb243fabe0a742c3aeb79b841073');
  if(glossaryReading){
   // Every exact approved target remains expected, including the catalogue
   // identity with the same target bytes. Wrong term and same-value user
   // override must hold only that approved association, not revive it.
   const lookup=()=>prepareReviewedCompleteNativeAssociations(coverageDoc,section.p-1,{profile,scope,terms,current:()=>true,blocked:s=>ctx.sourceConflictFor(s)});
   const original=lookup(),current=original.active.find(r=>r.reading===glossaryReading);assert.ok(current?.current());assert.equal(current.text,glossaryReading.target);
   const key='ht5790s',value=terms.get(key);assert.ok(value);
   terms.set(key,'不同耗材');assert.equal(current.current(),false);assert.equal((await supplemental(job,finalBody))?.section.result.includes(glossaryReading.target),false);
   terms.set(key,value);assert.equal(current.current(),false);assert.ok(lookup().active.some(r=>r.reading===glossaryReading));
   const userKeys=terms.userKeys;if(userKeys===undefined)terms.userKeys=new Set();
   const fresh=lookup().active.find(r=>r.reading===glossaryReading);assert.ok(fresh?.current());
   terms.userKeys.add(key);assert.equal(fresh.current(),false);assert.ok(lookup().held.some(h=>h.reading===glossaryReading&&h.reason==='current-term-conflict'));
   terms.userKeys.delete(key);if(userKeys===undefined)delete terms.userKeys;
   assert.equal(fresh.current(),false);assert.ok(lookup().active.some(r=>r.reading===glossaryReading));
   assert.ok(!(await supplemental({...job,profile:profile==='fab'?'litho':'fab'},finalBody))?.section.result.includes(glossaryReading.target));
  }
  clearPublicPrimaryBodyReading(pending[0].u);
  if(actualDualLease)assert.equal(actualDualLease.current(),false);
  const same=catalog.primaryGroups[0].rows.map(r=>section.units[r.index]),disjoint=pending.filter(x=>!same.includes(x.u));
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));
  assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),true);
  if(actualDualLease)assert.equal(actualDualLease.current(),false,'a replaced actual private marker group never revives the earlier scope');
  const companion=same.at(-1);companion.put('foreign target');
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));
  assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));companion.put(null);
  clearPublicPrimaryBodyReading(companion);
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),true);
  // Execute the real layout unit.put wrapper, including a null put on one
  // member. The group is invalidated even when no target was written.
  const boldRevision=new WeakMap([[companion,0]]),fo13Revision=new WeakMap([[companion,0]]),contextualRevision=new WeakMap([[companion,0]]);
  const instrument=await compileLayoutUnitPutHook(nativeLayout);
  instrument({section:{units:[companion]},klaBoldRevisions:boldRevision,fo13Revisions:fo13Revision,contextualStyleRevisions:contextualRevision});
  const beforeRevision=renderUnitRevision(companion),neighborRevisions=disjoint.map(x=>renderUnitRevision(x.u));
  companion.put(null);assert.equal(renderUnitRevision(companion),beforeRevision+1);assert.deepEqual(disjoint.map(x=>renderUnitRevision(x.u)),neighborRevisions);
  assert.equal(boldRevision.get(companion),1);assert.equal(fo13Revision.get(companion),1);assert.equal(contextualRevision.get(companion),1);assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  companion.put('foreign target');companion.put(null);assert.equal(renderUnitRevision(companion),beforeRevision+3,'same-value restore must not revive earlier native custody');assert.deepEqual(disjoint.map(x=>renderUnitRevision(x.u)),neighborRevisions);
  assert.equal(boldRevision.get(companion),3);assert.equal(fo13Revision.get(companion),3);assert.equal(contextualRevision.get(companion),3);assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  const incompleteSupplement=await supplemental(job,finalBody);assert.equal(incompleteSupplement?.section.result.length,1+supplementalExpected.length);
  if(supplementalExpected.length)assert.deepEqual(incompleteSupplement.section.result.slice(-supplementalExpected.length),supplementalExpected);
  // Changed live scope after preparation rejects all pending members before
  // the respective actual application loops; no stale translated native tr.
  blocked=pending[0].u;
  mark();const staleRestored=restore(...Object.values(bindings),[body()],0,{},pending,token,()=>{});
  assert.deepEqual(rows.map(r=>staleRestored.result[r.index]),pending.map(x=>x.u.text));
  assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  mark();const stalePartial=body();partial(...Object.values(bindings),pending,token,stalePartial.result,stalePartial.unresolved,[],{aborted:false},{current:()=>true});
  assert.deepEqual(rows.map(r=>stalePartial.result[r.index]),pending.map(x=>x.u.text));
  assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  mark();const staleTexts=[];await fresh(...Object.values(bindings),pending.map(x=>({u:x.u,a:{text:x.reading.text,publicTechnicalToken:token,primaryOnly:true,review:true},remembered:null,builtinText:null,autoHit:null})),{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],staleTexts,[],[],new Map(),section.p-1);
  assert.deepEqual(staleTexts,pending.map(x=>x.u.text));assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  blocked=null;
  for(const x of pending)clearPublicPrimaryBodyReading(x.u);
  return rows.length;
 }finally{if(original)doc.publicReconstructedBodyReadingAt=original;else delete doc.publicReconstructedBodyReadingAt;}
}
