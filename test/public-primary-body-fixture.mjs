// Called by the existing fixed-original fixture, never an admission API.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const nativeLayout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
export async function verifyPublicPrimaryBodyFixture(doc,section,rawToken,catalog){
 const rows=catalog.primaryGroups.flatMap(g=>g.rows),expected=rows.map(r=>r.target);
 assert.equal(sealPublicReconstructedBodyDocument(rawToken,doc.sections),true);
 const original=doc.publicReconstructedBodyReadingAt;
 doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(rawToken);
 const bindings={guardDomainSenseDraft,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,preserveInstruction:()=>false,proposeNativePaperSafetyLabel:()=>{throw Error('primary paint');},safety:()=>{throw Error('primary paint');},stageSafety:()=>{throw Error('primary paint');},reviewedMemory:{current:()=>true},footerCurrent:[]};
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
  const restoreStart=app.indexOf('const publicCurrent=publicPending.every('),restoreEnd=app.indexOf('    }\n    // An approved reading',restoreStart);
  const restore=new Function(...Object.keys(bindings),'receipt','i','j','publicPending','publicTechnical','keepOriginal','let provePublicResult=true;const originalReceipt=receipt[i],restoredRow={...originalReceipt,result:[...originalReceipt.result],unresolved:[...originalReceipt.unresolved]},stagedMemory=true,stagedPuts=[],put=(u,t)=>stagedPuts.push(()=>u.put(t)),restoreFooterDrafts=[],receiptCurrent=()=>receipt[i]===originalReceipt;'+app.slice(restoreStart,restoreEnd)+'return receipt[i];');
  mark();const restored=restore(...Object.values(bindings),[body()],0,{},pending,token,()=>{});check(restored.result);
  const partialStart=app.indexOf('const publicCurrent=publicPending.every(',restoreEnd),partialEnd=app.indexOf('if(addedIncomplete)j.incomplete=',partialStart);
  const partial=new Function(...Object.keys(bindings),'publicPending','publicTechnical','revisedResults','revisedUnresolved','stagedPuts','signal','partial','let foreignHomeReview=false,addedIncomplete=0,keptOriginal=0;'+app.slice(partialStart,partialEnd));
  mark();const revised=body();partial(...Object.values(bindings),pending,token,revised.result,revised.unresolved,[],{aborted:false},{current:()=>true});check(revised.result);
  const freshStart=app.indexOf('const publicPageDrafts=drafts.filter('),freshEnd=app.indexOf('        if(!focus&&exactPrivateSlotsFor(j))',freshStart);
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const fresh=new AsyncFunction(...Object.keys(bindings),'drafts','j','$','canonicalMiraWipeReading','clearReviewedContextualNative','lines','texts','unresolved','hints','terms','let keptOriginal=0,review=false,caution=false,automaticPage=false,syntheticPublic=false,speculative=false;'+app.slice(freshStart,freshEnd));
  mark();const texts=[];await fresh(...Object.values(bindings),pending.map(x=>({u:x.u,a:{text:x.reading.text,publicTechnicalToken:token,primaryOnly:true,review:true},remembered:null,builtinText:null,autoHit:null})),{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],texts,[],[],new Map());assert.deepEqual(texts,expected);for(const x of pending){assert.ok(!x.u.tr);assert.equal(readPublicPrimaryBodyReading(x.u),x.reading);}
  // Existing supplemental path suppresses only the members whose complete
  // physical canonical primary markers are current (all original groups here).
  const finalBody={...body(),label:section.label};for(const x of pending)finalBody.result[x.k]=x.reading.text;
  const ctx={coverageRevision:()=>[0],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:exact',scopeFor:()=> 'fab',sourceConflictFor:()=>false,findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readPublicPrimaryBodyReading};
  const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);
  const supplemental=new Function(...Object.keys(ctx),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(ctx));
  const job={doc,sections:[finalBody]};
  assert.equal(await supplemental(job,finalBody),null);
  clearPublicPrimaryBodyReading(pending[0].u);
  const same=catalog.primaryGroups[0].rows.map(r=>section.units[r.index]),disjoint=pending.filter(x=>!same.includes(x.u));
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));
  assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),true);
  const companion=same.at(-1);companion.put('foreign target');
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));
  assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));companion.put(null);
  clearPublicPrimaryBodyReading(companion);
  assert.equal(commitPublicPrimaryBodyReadings(token,pending),true);
  // Execute the real layout unit.put wrapper, including a null put on one
  // member. The group is invalidated even when no target was written.
  const wrapStart=nativeLayout.indexOf('for(const unit of section.units){const put=unit.put.bind(unit);unit.put=v=>{noteRenderUnitChange(unit);clearReviewedContextualNative(unit);clearPublicPrimaryBodyReading(unit);put(v);};}');
  assert.ok(wrapStart>0);const wrapEnd=nativeLayout.indexOf('\n',wrapStart);
  const revStart=nativeLayout.indexOf('const unitRevisions=new WeakMap();'),revEnd=nativeLayout.indexOf('const limit=',revStart);
  assert.ok(revStart>0&&revEnd>revStart);
  const revision=new Function('section','clearReviewedContextualNative','clearPublicPrimaryBodyReading',nativeLayout.slice(revStart,revEnd)+nativeLayout.slice(wrapStart,wrapEnd)+'\nreturn renderUnitRevision;')({units:[companion]},()=>{},clearPublicPrimaryBodyReading);
  const beforeRevision=revision(companion),neighborRevisions=disjoint.map(x=>revision(x.u));
  companion.put(null);assert.equal(revision(companion),beforeRevision+1);assert.deepEqual(disjoint.map(x=>revision(x.u)),neighborRevisions);
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  companion.put('foreign target');companion.put(null);assert.equal(revision(companion),beforeRevision+3,'same-value restore must not revive earlier native custody');assert.deepEqual(disjoint.map(x=>revision(x.u)),neighborRevisions);
  assert.ok(same.every(u=>readPublicPrimaryBodyReading(u)===null));assert.ok(disjoint.every(x=>readPublicPrimaryBodyReading(x.u)===x.reading));
  assert.equal((await supplemental(job,finalBody))?.section.result.length,1);
  // Changed live scope after preparation rejects all pending members before
  // the respective actual application loops; no stale translated native tr.
  blocked=pending[0].u;
  mark();const staleRestored=restore(...Object.values(bindings),[body()],0,{},pending,token,()=>{});
  assert.deepEqual(rows.map(r=>staleRestored.result[r.index]),pending.map(x=>x.u.text));
  assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  mark();const stalePartial=body();partial(...Object.values(bindings),pending,token,stalePartial.result,stalePartial.unresolved,[],{aborted:false},{current:()=>true});
  assert.deepEqual(rows.map(r=>stalePartial.result[r.index]),pending.map(x=>x.u.text));
  assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  mark();const staleTexts=[];await fresh(...Object.values(bindings),pending.map(x=>({u:x.u,a:{text:x.reading.text,publicTechnicalToken:token,primaryOnly:true,review:true},remembered:null,builtinText:null,autoHit:null})),{},()=>({checked:false,dataset:{}}),canonicalMiraWipeReading,()=>{},[],staleTexts,[],[],new Map());
  assert.deepEqual(staleTexts,pending.map(x=>x.u.text));assert.ok(pending.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===null));
  blocked=null;
  for(const x of pending)clearPublicPrimaryBodyReading(x.u);
  return rows.length;
 }finally{if(original)doc.publicReconstructedBodyReadingAt=original;else delete doc.publicReconstructedBodyReadingAt;}
}
