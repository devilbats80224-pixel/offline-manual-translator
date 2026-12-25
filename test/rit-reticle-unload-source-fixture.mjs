import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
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
 assert.equal(proof.affected,2);assert.equal(proof.readings.length,1);assert.equal(H(expected.join(' ')),'62c58e28fc634ed292b305fa319d562069232f7e19b752545892fa7c69626d8c');
 assert.equal(proof.readings[0].targetSHA,H(expected.join(' ')));assert.equal(proof.paintAuthority,false);assert.equal(proof.automaticStore,false);assert.equal(proof.ownerApproved,false);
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
  clearPublicPrimaryBodyReading(a);assert.equal(readPublicPrimaryBodyReading(b),null);
 }finally{
  clearPublicPrimaryBodyReading(a);clearPublicPrimaryBodyReading(b);
  if(original)doc.publicReconstructedBodyReadingAt=original;else delete doc.publicReconstructedBodyReadingAt;
 }
 return {groups:1,negatives:26};
}
