import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {join} from 'node:path';import {fileURLToPath} from 'node:url';
import {classifyReviewedPairAudit,readExactAuditBatch} from '../scripts/reviewed-pair-audit-intake.mjs';
import {buildReviewedPairIndex} from '../src/reviewed-pair-index.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),edition=H('invented original'),native=H('native'),geometry=H('geometry');
const row=(n,extra={})=>({kind:'body',ordinal:n,category:'chineseScreenClear',sourceSHA:H('source'+n),targetSHA:H('target'+n),sourceAnchorSHA:H('anchor'+n),procedureRelation:true,qaFlags:[],...extra});
const page=(rows)=>({edition,page:1,sourceNativeSHA:native,sourceGeometrySHA:geometry,rows});
const pin=(n,state='verified-relation')=>({edition,page:1,ordinal:n,sourceSHA:row(n).sourceSHA,targetSHA:row(n).targetSHA,sourceNativeSHA:native,sourceGeometrySHA:geometry,nativeAnchorSHA:row(n).sourceAnchorSHA,contextSHA:H('context'+n),reviewEvidenceSHA:H('prior review'+n),state});
test('bulk audit joins exact old physical pins and queues distinct review candidates without minting authority',async()=>{
 const p=page([row(1),row(2),row(3),row(4,{qaFlags:['number-mismatch']}),row(5,{procedureRelation:false}),row(6,{sourceAnchorSHA:null}),row(7,{category:'partialEnglishLeft'}),row(1,{kind:'ocr'})]);
 const result=classifyReviewedPairAudit([p],[pin(1),pin(2,'source-only')]);
 assert.deepEqual(result.counts,{body:7,ocr:1,bodyScreenClear:6,existingExact:2,existingIndependentAnchor:0,existingDeterministic:1,existingSourceOnlyOrCandidate:1,existingDrift:0,pinsNotObserved:0,unindexedClear:4,priorityReproof:1,unindexedClearReview:3,otherBody:1});
 assert.deepEqual(result.queue.map(r=>[r.ordinal,r.disposition]),[[3,'deterministic-reproof-required'],[4,'semantic-review-required'],[5,'semantic-review-required']]);
 assert.equal(result.approval,'not-granted');assert.equal(result.automaticStore,false);assert.equal(result.paintAuthority,false);
 // Existing index deliberately cannot accept bare audit rows or turn the
 // new review queue into approved corpus records, even with a permissive mock.
 const prior=await buildReviewedPairIndex(result.queue,{verifyReview:()=> 'approved-complete'});assert.equal(prior.records,0);assert.equal(prior.held,3);
 assert.ok(result.queue.every(r=>!('target' in r)&&!('state' in r)&&!('contextSHA' in r)&&r.automaticStore===false&&r.paintAuthority===false));
});
test('same physical ordinal with changed source/target/native/geometry/anchor is drift, never replacement authority',()=>{
 for(const delta of [{sourceSHA:H('changed')},{targetSHA:H('changed')},{sourceAnchorSHA:H('changed')}]){const r=classifyReviewedPairAudit([page([row(1,delta)])],[pin(1)]);assert.equal(r.counts.existingDrift,1);assert.equal(r.queue.length,0);}
 for(const delta of [{sourceNativeSHA:H('different')},{sourceGeometrySHA:H('different')}])assert.equal(classifyReviewedPairAudit([{...page([row(1)]),...delta}],[pin(1)]).counts.existingDrift,1);
 assert.throws(()=>classifyReviewedPairAudit([page([row(1),row(1)])],[]),/duplicate-row/);
 assert.throws(()=>classifyReviewedPairAudit([page([]),page([])],[]),/duplicate-page/);
 assert.throws(()=>classifyReviewedPairAudit([page([])],[pin(1),pin(1)]),/prior-physical-conflict/);
});
test('exact owner-index and all receipt bytes/run/package/page identity mandatory; tampered or repinned contradictory sources rejected',()=>{
 const directory=mkdtempSync(join(fileURLToPath(new URL('.',import.meta.url)),'.reviewed-audit-synthetic-'));
 const pack=H('package'),manifest=H('manifest'),output=H('output'),commit='a'.repeat(40);
 const identity={run:'123',attempt:'1',packageSha:pack,manifestSha:manifest,publicCommit:commit,fixtureCheckoutSHA:commit,prHeadSHA:commit,prBaseSHA:commit};
 const receiptPage={...page([row(1)]),packageSHA:pack,outputSHA:output,observedPairIdentityComplete:true,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown'};
 const receipt={schema:4,...identity,shard:0,receipts:[{id:'invented-fixture',successful:true,sourceSha:edition,outputSha:output,packageSha:pack,pages:1,pagesObserved:[receiptPage]}]};
 const summary={schema:'actual-current-product-qa-aggregate-v1',...identity,expectedDocuments:1,expectedPages:1,observedDocuments:1,missingShards:0,completeActualPairedOutput:true,sourceRegionAcceptance:'unknown',semanticAcceptance:'unknown',visualAcceptance:'unknown',totals:{rows:1},documents:[{id:'invented-fixture',successful:true,sourceSHA:edition,expectedPages:1,observedPages:1,completePairedPages:1}]};
 function put(name,data){const raw=JSON.stringify(data);writeFileSync(join(directory,name),raw);return {receiptBytes:Buffer.byteLength(raw),receiptSHA:H(raw)};}
 function stage(r=receipt,s=summary){const shard=put('current-product-qa-0.json',r),sum=put('current-product-qa-summary.json',s);return put('owner-index.json',{schema:'owner-exact-typed-shards-v1',run:identity.run,manifestSha:manifest,shards:[{...identity,shard:0,...shard}],summary:sum}).receiptSHA;}
 try{
  const original=stage();assert.equal(readExactAuditBatch(directory,original).pages.length,1);
  assert.throws(()=>readExactAuditBatch(directory,H('wrong index')),/receipt-digest/);
  put('current-product-qa-0.json',{...receipt,attempt:'2'});assert.throws(()=>readExactAuditBatch(directory,original),/receipt-(digest|file-shape)/);
  const repin=stage({...receipt,attempt:'2'});assert.throws(()=>readExactAuditBatch(directory,repin),/shard-identity/);
  assert.throws(()=>readExactAuditBatch(directory,stage(receipt,{...summary,semanticAcceptance:'accepted'})),/aggregate-identity/);
  assert.throws(()=>readExactAuditBatch(directory,stage({...receipt,receipts:[{...receipt.receipts[0],pagesObserved:[{...receiptPage,edition:H('wrong')}]}]})),/page-identity/);
  assert.throws(()=>readExactAuditBatch(directory,stage(receipt,{...summary,totals:{rows:2}})),/aggregate-cardinality/);
  assert.throws(()=>readExactAuditBatch(directory,stage(receipt,{...summary,documents:[{...summary.documents[0],id:'foreign-fixture'}]})),/document-aggregate-drift/);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
