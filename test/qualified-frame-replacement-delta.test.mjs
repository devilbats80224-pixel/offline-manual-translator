import test from'node:test';import assert from'node:assert/strict';import {createQualifiedFrameReplacementDelta,applyQualifiedFrameEditionDeltas}from'../scripts/qualified-frame-replacement-delta.mjs';import {sha}from'../scripts/qualified-frame-incremental-proposal.mjs';
const H=x=>sha(JSON.stringify(x)),hex='a'.repeat(64),raw=Buffer.from('before'),after=Buffer.from('after'),beforeSHA=sha(raw),afterSHA=sha(after),geometry={viewBox:[0,0,10,10],rotation:0,userUnit:1},rows=[{rowId:0,source:'X',translation:'Y',memberOrdinals:[0],boxes:[[1,1,2,2]]}];
const priorFrame={schema:'public-draft-page-frame-v1',edition:hex,page:2,rawBytes:20,beforeSHA:hex,afterSHA:hex};
const proof={edition:hex,page:2,beforeSHA,afterSHA,width:10,height:10,geometry},proposal={proof,proposalSHA:H(proof),priorActiveProofSHA:hex},validatedProof={proofSHA:H(proof),basePackageSHA:hex,rows};
const replacementFrame={schema:'public-draft-page-frame-v1',edition:hex,page:2,rawBytes:20,complete:true,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,retainedSearchableProofSHA:H(proof),captureRecipe:H(proof),packageSHA:hex,beforeSHA,afterSHA,beforeCaptureSHA:beforeSHA,afterCaptureSHA:afterSHA,width:10,height:10,geometry,rows,before:raw.toString('base64'),after:after.toString('base64')};
const args={priorFrame,proposal,validatedProof,activeProofSHA:hex,replacementFrame};
test('one verified exact frame supersedes one previous row without adding frame copies',()=>{const d=createQualifiedFrameReplacementDelta(args);assert.ok(d);const unrelated={schema:'public-draft-page-frame-v1',edition:hex,page:1};const orig=[unrelated,priorFrame],next=applyQualifiedFrameEditionDeltas(orig,[d]);assert.equal(next.length,2);assert.equal(next[0],unrelated);assert.deepEqual(next[1],replacementFrame);assert.equal(orig[1],priorFrame);assert.equal(applyQualifiedFrameEditionDeltas(next,[d]),null,'old active proof cannot be reapplied');});
test('stale proof, foreign target bytes, unrelated owner or duplicate replacement cannot enter delta',()=>{assert.equal(createQualifiedFrameReplacementDelta({...args,activeProofSHA:'b'.repeat(64)}),null);assert.equal(createQualifiedFrameReplacementDelta({...args,replacementFrame:{...replacementFrame,after:raw.toString('base64')}}),null);assert.equal(createQualifiedFrameReplacementDelta({...args,replacementFrame:{...replacementFrame,page:3}}),null);const d=createQualifiedFrameReplacementDelta(args);assert.equal(applyQualifiedFrameEditionDeltas([priorFrame,priorFrame],[d]),null);assert.equal(applyQualifiedFrameEditionDeltas([priorFrame],[d,d]),null);});
import {resolveQualifiedFrameSupersession}from'../src/qualified-frame-supersession.mjs';
test('source registry supersedes only exact prior active proof, not unbound or competing active frames',()=>{
 const p={rawSHA:hex},prior={proofSHA:hex,record:{beforeSHA:'b'.repeat(64),afterSHA:'c'.repeat(64)}},proof={edition:hex,page:2,beforeSHA,afterSHA,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false},r={priorActiveProofSHA:hex,priorBeforeSHA:prior.record.beforeSHA,priorAfterSHA:prior.record.afterSHA,proposalSHA:H(proof),proof},registry={schema:'exact-qualified-frame-supersession-registry-v1',sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,entries:[r]},next={proofSHA:H(proof),record:proof},args={pack:p,page:2,prior,registry,validate:()=>next};
 assert.equal(resolveQualifiedFrameSupersession(args),next);
 for(const patch of [{page:1},{prior:{...prior,proofSHA:beforeSHA}},{prior:{...prior,record:{...prior.record,beforeSHA}}},{registry:{...registry,entries:[r,r]}},{registry:{...registry,entries:[{...r,proof:{...proof,paintAuthority:true}}]}},{validate:()=>null},{validate:()=>({...next,proofSHA:hex})}])assert.equal(resolveQualifiedFrameSupersession({...args,...patch}),patch.prior??prior);
});
import {readFile}from'node:fs/promises';
import installedRegistry from '../src/public-qualified-frame-supersession-proof.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import sourceManifest from '../src/public-draft-first-preview-manifest.json' with {type:'json'};
import {readRetainedSearchablePage,readRetainedSearchableFrameProof}from'../src/retained-searchable-archive.mjs';
import {validateCompletedVisualFrameRecord}from'../src/reviewed-results-pack.mjs';
test('six installed independently qualified page frames supersede their exact prior source proof, with one live record and no Save authority',async()=>{
 const expected=new Map([
  ['foamtec-22:3','44119c8e58e5f165e7a59c510d315494f3f635a3d1e8c2fc9b4168e8887a126c'],
  ['foamtec-10:7','ce460767f4a69bc205126999e29d550b17567bf6fb2064d84dd26c772d883a4a'],
  ['foamtec-33:5','5a01f7fd238fc981804651ebcb96090cab17dbb502deeefb7d283078c8b0367a'],
  ['foamtec-23:4','24c8be22143d0e4471ef614b21cc07061f065d47c867bbee325207fcf216d67d'],
  ['tel-lithius-pm:8','ccef7da94008cdb94fee36923ef10a6ca32168f8990a4685a1950db1fd4c00ac'],
  ['kla-arizona-p15:5','ad16f046d550006253f12d79d8bc62f085f6c2069d9d0b693c27cc0acd63a2a2']
 ]);
 assert.equal(installedRegistry.entries.length,6);
 for(const e of installedRegistry.entries){
  const {proof}=e,p=packs.find(p=>p.rawSHA===proof.edition),key=p.id+':'+proof.page,sh=sourceManifest.shards.find(s=>s.edition===proof.edition);assert.ok(expected.has(key));assert.ok(sh);
  const raw=await readFile(new URL('../src/'+sh.file,import.meta.url));assert.equal(sha(raw),sh.sha256);assert.equal(raw.length,sh.bytes);
  const rr=JSON.parse(raw),found=rr.filter(f=>f.schema==='public-draft-page-frame-v1'&&f.page===proof.page);assert.equal(found.length,1);
  const frame=found[0],active=readRetainedSearchablePage(p,proof.page);assert.equal(H(frame),expected.get(key));assert.equal(active.proofSHA,e.proposalSHA);assert.notEqual(active.proofSHA,e.priorActiveProofSHA);assert.ok(readRetainedSearchableFrameProof(frame,p));
  const result=validateCompletedVisualFrameRecord(frame,p);assert.ok(result);assert.equal(sha(result.before),frame.beforeSHA);assert.equal(sha(result.after),frame.afterSHA);assert.equal(frame.saveAuthority,false);assert.equal(frame.paintAuthority,false);expected.delete(key);
 }
 assert.equal(expected.size,0);
});
