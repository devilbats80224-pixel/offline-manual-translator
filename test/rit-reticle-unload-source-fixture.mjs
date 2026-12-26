import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {buildResidualAssociationQueue,createResidualAssociationAudit} from '../src/residual-association-queue.mjs';
import {readReticleUnloadUiPair} from '../src/publisher-equipment-ui-relations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
export async function verifyRitReticleUnloadSource({doc,args,token,proof,entry}){
 if(entry?.semanticRole!=='reticle-unload-ui-pair-v1')return {groups:0,negatives:0};
 const s=args.section,lines=s.units.map(u=>u.text),a=s.units[16],b=s.units[17];
 assert.equal(H(lines[15]),'c3a0cbad656b5ef8f25b70083025033ee195f80dbbaaa2bf71e6f71c85feee30');
 assert.equal(H(lines[18]),'6a661c8e4d24e8aafaddd7ea0bd159aab831850ad6f32efbfb8917289c19374a');
 assert.deepEqual([a,b].map(u=>H(u.text)),['28aeaceaeddc5a7ce7b7b41ade007b324bc7b9ea077b5120683d54bfcb51fc54','2312cd130a9ab075deb3227ab254bb34b6e15006752ef31c0290d1b55379439c']);
 assert.deepEqual([a,b].map(u=>H(JSON.stringify(u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])))),['b9437be34fac531136b2ed66baabc59193d291beaae13d420c420613023f7ce5','0312844113e95cf89ac5a3b4d5e4abc0f3f34f6ec5c10143abad12c145101fcd']);
 // The generic isolated row path still cannot promote this continuation.
 assert.equal(readApprovedDomainRelation(a.text,lines),null);assert.equal(readApprovedDomainRelation(b.text,lines),null);
 const correct=readReticleUnloadUiPair(lines,16),expected=entry.primaryGroups[0].rows.map(x=>x.target);
 assert.deepEqual(correct,expected);
 const primaryReadings=proof.readings.filter(r=>!r.reviewedCompleteNativeGroup);
 assert.equal(proof.affectedRows.filter(r=>[16,17].includes(r.index)).length,2);assert.equal(primaryReadings.length,1);assert.equal(H(expected.join(' ')),'62c58e28fc634ed292b305fa319d562069232f7e19b752545892fa7c69626d8c');
 assert.equal(primaryReadings[0].targetSHA,H(expected.join(' ')));assert.equal(proof.paintAuthority,false);assert.equal(proof.automaticStore,false);assert.equal(proof.ownerApproved,false);
 for(const [i,u] of [a,b].entries()){
  assert.deepEqual(translationIssues(u.text,expected[i],true),[]);assert.ok(printedNumericInvariant(u.text,expected[i]).exact&&admitsDomainSentence(u.text,expected[i]));
 }
 const changed=(index,value)=>lines.map((x,i)=>i===index?value:x),reordered=lines.slice();[reordered[16],reordered[17]]=[reordered[17],reordered[16]];
 const missing=lines.slice();missing.splice(17,1);
 const getter=lines.slice();let calls=0;Object.defineProperty(getter,'17',{get(){calls++;return b.text;}});
 for(const wrong of [changed(15,'Foreign heading'),changed(16,a.text.replace('Mat Hdl','Other Menu')),changed(17,b.text.replace('Unlock','Lock')),changed(17,b.text.replace('3 –','4 –')),changed(18,lines[18].replace('6.6.2','6.6.3')),missing,reordered,[...lines,b.text],getter]){
  assert.equal(readReticleUnloadUiPair(wrong,16),null);
 }
 assert.equal(calls,0);
 assert.equal(readReticleUnloadUiPair([a.text],0),null);
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);
 for(const i of [15,16,17,18]){
  const u=s.units[i],old=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=old;
 }
 assert.equal(sealPublicReconstructedBodyDocument(token,doc.sections),true);
 const original=doc.publicReconstructedBodyReadingAt;
 doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(token);
 try{
  const current=await preparePublicTechnicalPhrasePage(doc,s),readings=[a,b].map(u=>({u,reading:publicTechnicalPhraseReading(current,u)}));
  assert.ok(readings.every(x=>x.reading?.primaryOnly===true&&x.reading.paintAuthority===false&&x.reading.ownerApproved===false));
  assert.deepEqual(readings.map(x=>x.reading.text),expected);
  assert.equal(publicTechnicalPhraseReading(current,{text:a.text,orig:a.text}),null);
  assert.equal(publicTechnicalPhraseForSource(current,a.text,{documentDigest:doc.fileDigest,sourcePage:7,nativePageLines:lines}),null);
  assert.equal(commitPublicPrimaryBodyReadings(current,readings.slice(0,1)),false);
  assert.equal(commitPublicPrimaryBodyReadings(current,[readings[0],readings[0]]),false);
  const blocked=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===b});
  assert.equal(publicTechnicalPhraseReading(blocked,a),null);assert.equal(publicTechnicalPhraseReading(blocked,b),null);
  assert.equal(commitPublicPrimaryBodyReadings(current,readings),true);
  assert.ok(readings.every(x=>!x.u.tr&&readPublicPrimaryBodyReading(x.u)===x.reading));
  // Actual exact whole group used to appear as two unrelated semantic
  // queue entries, even after committed primary targets. These are source
  // fixtures only: do not render or claim original-position acceptance.
  const previousRender=doc.renderComparison,previousItems=doc.nativeSourceItemAt;
  doc.renderComparison=()=>{throw Error('source-only fixture must not render');};
  doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);
  try{
   const owner=nativeItemOwnershipForDocument(doc,7);
   assert.deepEqual(owner.rows[16].indices,[75,77,79,80,82]);
   assert.deepEqual(owner.rows[17].indices,[84,86,87,89,91,93]);
   const output=doc.sections.map(p=>({lines:p.units.map(u=>u.text),result:p.units.map(u=>u.text),unresolved:p.units.map(()=>true)}));
   for(const r of entry.primaryGroups[0].rows){output[6].result[r.index]=r.target;output[6].unresolved[r.index]=false;}
   const revision=[0],read=()=>buildResidualAssociationQueue({doc,sections:output,revision,readRevision:()=>revision,current:()=>true,maintenance:true});
   const selected=q=>q?.rows.filter(r=>r.page===7&&[16,17].includes(r.ordinal));
   const actual=await read();assert.ok(actual);
   assert.deepEqual(selected(actual).map(r=>[r.ordinal,r.stage,r.authority,r.route]),[16,17].map(i=>[i,'physical','exact-primary-native-group-reproof','verify-preview-save-reopen']));
   assert.equal(selected(actual)[0].groupSHA,selected(actual)[1].groupSHA);
   const batch=actual.batches.find(q=>q.groupSHA===selected(actual)[0].groupSHA);
   assert.deepEqual(batch.members.map(r=>[r.ordinal,r.sourceSHA,r.targetSHA]),entry.primaryGroups[0].rows.map(r=>[r.index,r.sourceSHA,r.targetSHA]));
   assert.ok(batch.members.every(r=>/^[a-f0-9]{64}$/u.test(r.anchorSHA)));
   for(const flag of ['physicalOwnerProven','activeApproval','automaticStore','paintAuthority','visualAccepted'])assert.equal(actual[flag],false);
   const held=async()=>{const q=await read();assert.ok(q);assert.ok(selected(q).every(r=>r.stage!=='physical'&&r.authority===null));assert.ok(!q.batches.some(g=>g.page===7&&g.members.some(r=>[16,17].includes(r.ordinal))));};
   const originalTarget=output[6].result[17];output[6].result[17]=output[6].result[16];await held();output[6].result[17]=originalTarget;
   output[6].unresolved[17]=true;await held();output[6].unresolved[17]=false;
   const originalSource=output[6].lines[17];output[6].lines[17]=output[6].lines[16];await held();output[6].lines[17]=originalSource;
   const bound=doc.nativeSourceItemAt;delete doc.nativeSourceItemAt;await held();doc.nativeSourceItemAt=bound;
   clearPublicPrimaryBodyReading(b);await held();assert.equal(commitPublicPrimaryBodyReadings(current,readings),true);
   // A same output/revision cannot retain a stale marker through a live
   // async queue build. Revocation must invalidate, not recreate authority.
   const pending=read();clearPublicPrimaryBodyReading(a);const after=await pending;
   assert.ok(after===null||selected(after).every(r=>r.authority===null));
   assert.equal(commitPublicPrimaryBodyReadings(current,readings),true);
   const audit=createResidualAssociationAudit(),job={},published=[],save={selectionEpoch:1,overflow:2,layoutRows:2};
   const input={job,read:()=>({doc,sections:output,images:[],revision,output:save,selectionEpoch:1,maintenance:true}),current:()=>true,publish:r=>published.push(r)};
   const first=await audit(input);assert.ok(first&&selected(first).every(r=>r.stage==='physical'));assert.equal(first.visualAccepted,false);
   clearPublicPrimaryBodyReading(b);const refreshed=await audit(input);
   assert.notEqual(refreshed,first);assert.ok(refreshed&&selected(refreshed).every(r=>r.authority===null));
   assert.equal(commitPublicPrimaryBodyReadings(current,readings),true);const restored=await audit(input);
   assert.notEqual(restored,refreshed);assert.ok(restored&&selected(restored).every(r=>r.stage==='physical'));
  }finally{
   if(previousRender)doc.renderComparison=previousRender;else delete doc.renderComparison;
   if(previousItems)doc.nativeSourceItemAt=previousItems;else delete doc.nativeSourceItemAt;
  }
  clearPublicPrimaryBodyReading(a);assert.equal(readPublicPrimaryBodyReading(b),null);
 }finally{
  clearPublicPrimaryBodyReading(a);clearPublicPrimaryBodyReading(b);
  if(original)doc.publicReconstructedBodyReadingAt=original;else delete doc.publicReconstructedBodyReadingAt;
 }
 return {groups:1,negatives:34};
}
