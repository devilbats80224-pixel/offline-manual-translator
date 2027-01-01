import test from'node:test';import assert from'node:assert/strict';import {createQualifiedFrameReplacementDelta,applyQualifiedFrameEditionDeltas}from'../scripts/qualified-frame-replacement-delta.mjs';import {sha}from'../scripts/qualified-frame-incremental-proposal.mjs';
const H=x=>sha(JSON.stringify(x)),hex='a'.repeat(64),raw=Buffer.from('before'),after=Buffer.from('after'),beforeSHA=sha(raw),afterSHA=sha(after),geometry={viewBox:[0,0,10,10],rotation:0,userUnit:1},rows=[{rowId:0,source:'X',translation:'Y',memberOrdinals:[0],boxes:[[1,1,2,2]]}];
const priorFrame={schema:'public-draft-page-frame-v1',edition:hex,page:2,rawBytes:20,beforeSHA:hex,afterSHA:hex};
const proof={edition:hex,page:2,beforeSHA,afterSHA,width:10,height:10,geometry},proposal={proof,proposalSHA:H(proof),priorActiveProofSHA:hex},validatedProof={proofSHA:H(proof),basePackageSHA:hex,rows,record:{schema:'reviewed-existing-complete-preview-v1'}};
const replacementFrame={schema:'public-draft-page-frame-v1',edition:hex,page:2,rawBytes:20,complete:true,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,retainedSearchableProofSHA:H(proof),captureRecipe:H(proof),packageSHA:hex,beforeSHA,afterSHA,beforeCaptureSHA:beforeSHA,afterCaptureSHA:afterSHA,width:10,height:10,geometry,rows,before:raw.toString('base64'),after:after.toString('base64')};
const args={priorFrame,proposal,validatedProof,priorArchiveProof:{proofSHA:hex,record:{schema:'reviewed-existing-complete-preview-v1'}},activeProofSHA:hex,replacementFrame};
test('one verified exact frame supersedes one previous row without adding frame copies',()=>{const d=createQualifiedFrameReplacementDelta(args);assert.ok(d);const unrelated={schema:'public-draft-page-frame-v1',edition:hex,page:1};const orig=[unrelated,priorFrame],next=applyQualifiedFrameEditionDeltas(orig,[d]);assert.equal(next.length,2);assert.equal(next[0],unrelated);assert.deepEqual(next[1],replacementFrame);assert.equal(orig[1],priorFrame);assert.equal(applyQualifiedFrameEditionDeltas(next,[d]),null,'old active proof cannot be reapplied');});
test('stale proof, foreign target bytes, unrelated owner or duplicate replacement cannot enter delta',()=>{assert.equal(createQualifiedFrameReplacementDelta({...args,activeProofSHA:'b'.repeat(64)}),null);assert.equal(createQualifiedFrameReplacementDelta({...args,replacementFrame:{...replacementFrame,after:raw.toString('base64')}}),null);assert.equal(createQualifiedFrameReplacementDelta({...args,replacementFrame:{...replacementFrame,page:3}}),null);const d=createQualifiedFrameReplacementDelta(args);assert.equal(applyQualifiedFrameEditionDeltas([priorFrame,priorFrame],[d]),null);assert.equal(applyQualifiedFrameEditionDeltas([priorFrame],[d,d]),null);});
import {resolveQualifiedFrameSupersession}from'../src/qualified-frame-supersession.mjs';
test('source registry supersedes only exact prior active proof, not unbound or competing active frames',()=>{
 const p={rawSHA:hex},prior={proofSHA:hex,record:{schema:'reviewed-existing-complete-preview-v1',beforeSHA:'b'.repeat(64),afterSHA:'c'.repeat(64)}},proof={schema:'reviewed-existing-complete-preview-v1',edition:hex,page:2,beforeSHA,afterSHA,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false},r={priorActiveProofSHA:hex,priorBeforeSHA:prior.record.beforeSHA,priorAfterSHA:prior.record.afterSHA,proposalSHA:H(proof),proof},registry={schema:'exact-qualified-frame-supersession-registry-v1',sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,entries:[r]},next={proofSHA:H(proof),record:proof},args={pack:p,page:2,prior,registry,validate:()=>next};
 assert.equal(resolveQualifiedFrameSupersession(args),next);
 for(const patch of [{page:1},{prior:{...prior,proofSHA:beforeSHA}},{prior:{...prior,record:{...prior.record,beforeSHA}}},{registry:{...registry,entries:[r,r]}},{registry:{...registry,entries:[{...r,proof:{...proof,paintAuthority:true}}]}},{validate:()=>null},{validate:()=>({...next,proofSHA:hex})}])assert.equal(resolveQualifiedFrameSupersession({...args,...patch}),patch.prior??prior);
});
import {readFile}from'node:fs/promises';
import installedRegistry from '../src/public-qualified-frame-supersession-proof.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import sourceManifest from '../src/public-draft-first-preview-manifest.json' with {type:'json'};
import {readRetainedSearchablePage,readRetainedSearchableFrameProof}from'../src/retained-searchable-archive.mjs';
import {validateCompletedVisualFrameRecord}from'../src/reviewed-results-pack.mjs';
test('six generic replacements are held rather than losing current typed source/photo/correction custody',async()=>{
 const cases=[['foamtec-22',3,'photos'],['foamtec-10',7,'groups'],['foamtec-33',5,'sourcePhotoEvidenceRecordSHA'],['foamtec-23',4,'photos'],['tel-lithius-pm',8,'groups'],['kla-arizona-p15',5,'localCorrection']];
 assert.equal(installedRegistry.entries.length,0);
 for(const [id,page,field]of cases){
  const p=packs.find(p=>p.id===id),sh=sourceManifest.shards.find(s=>s.edition===p.rawSHA),active=readRetainedSearchablePage(p,page);assert.ok(active?.record[field],id);
  const raw=await readFile(new URL('../src/'+sh.file,import.meta.url));assert.equal(sha(raw),sh.sha256);assert.equal(raw.length,sh.bytes);
  const found=JSON.parse(raw).filter(f=>f.schema==='public-draft-page-frame-v1'&&f.page===page);assert.equal(found.length,1);const frame=found[0];
  assert.equal(frame.afterSHA,active.record.afterSHA);assert.ok(readRetainedSearchableFrameProof(frame,p));assert.ok(validateCompletedVisualFrameRecord(frame,p));
  const proof={...active.record,schema:'reviewed-existing-complete-preview-v1',edition:p.rawSHA,page,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false};delete proof[field];
  const q={priorActiveProofSHA:active.proofSHA,priorBeforeSHA:active.record.beforeSHA,priorAfterSHA:active.record.afterSHA,proposalSHA:H(proof),proof},registry={...installedRegistry,entries:[q]},next={proofSHA:q.proposalSHA,record:proof};
  assert.equal(resolveQualifiedFrameSupersession({pack:p,page,prior:active,registry,validate:()=>next}),active,id+' rejects generic typed-custody loss');
 }
 assert.equal(createQualifiedFrameReplacementDelta({...args,priorArchiveProof:{...args.priorArchiveProof,record:{schema:'reviewed-existing-complete-preview-v1',photos:[{}]}}}),null);
});
