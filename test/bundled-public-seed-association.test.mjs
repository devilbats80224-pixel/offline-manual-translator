import test from 'node:test';
import {createHash} from 'node:crypto';
import {makeDocumentHistory} from '../src/document-history.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as seed from '../src/reviewed-public-contextual-seed.mjs';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,currentContextualLearningRows,translationAssociationContextualCandidateCurrent,historyAssociationEvidence} from '../src/translation-time-association.mjs';

test('seed one-use target transition is exact, sticky and does not invalidate unrelated approved owners',async()=>{
 const code=await readFile(new URL('../src/reviewed-public-contextual-seed.mjs',import.meta.url),'utf8');
 const a=code.indexOf('function capturePriorSeedTargetLeases('),b=code.indexOf('// Bind current native source/target',a);
 assert.ok(a>=0&&b>a);
 const capture=new Function(code.slice(a,b)+'\nreturn capturePriorSeedTargetLeases;')();
 const units=[{tr:null},{tr:null}],lease=capture(units);lease.select([0,1]);
 if(typeof lease.begin!=='function'){units[0].tr='核准譯文';assert.equal(lease.current(0),true,'actual reviewed target commit must retain a current source-bound lease, not invalidate it');return;}
 const first=lease.begin(0,'核准譯文');assert.equal(typeof first,'function','prior reviewed seed must have one-use target transition rather than observation only');
 assert.equal(lease.begin(0,'核准譯文'),null);
 units[0].tr='核准譯文';assert.equal(first(true),true);assert.equal(first(true),false);
 lease.observe();assert.equal(lease.current(0),true);assert.equal(lease.current(1),true);
 const second=lease.begin(1,'另一核准譯文');assert.equal(second(false),true);assert.equal(lease.current(1),true,'semantic association does not require paint or native put');
 units[0].tr='新內容';lease.observe();units[0].tr='核准譯文';assert.equal(lease.current(0),false,'observed ABA stays revoked');
 const wrong=[{tr:null}],q=capture(wrong),finish=q.begin(0,'核准譯文');wrong[0].tr='錯誤';assert.equal(finish(true),false);wrong[0].tr='核准譯文';assert.equal(q.current(0),false);
 const unplaced=[{tr:null}],z=capture(unplaced),no=z.begin(0,'核准譯文');unplaced[0].tr='核准譯文';assert.equal(no(false),false);
 const accessor=[{tr:null}],x=capture(accessor),mut=x.begin(0,'核准譯文');Object.defineProperty(accessor[0],'tr',{get:()=> '核准譯文',configurable:true});assert.equal(mut(true),false);
});

test('forged seed context cannot claim association, history or automatic learning',async()=>{
 const source='Inspect the component.',target='檢查零組件。',unit={text:source,orig:source,boxes:[{x:1,y:2,w:30,h:10}]},section={p:1,units:[unit]},doc={fileDigest:'a'.repeat(64),sections:[section]},entry={lines:[source],result:[target]},revision=['terms'];
 const fake={text:target,current:()=>true,automaticStore:false,paintAuthority:false};
 assert.equal(typeof seed.beginReviewedPublicSeedCommit,'function');
 assert.equal(seed.beginReviewedPublicSeedCommit(fake,{doc,unit,target}),null);
 assert.equal(seed.readCommittedPublicSeedAssociation(()=>true,{doc,unit,source,target,entry,page:1,ordinal:0,sourceSHA:'b'.repeat(64),targetSHA:'c'.repeat(64)}),null);
 const rows=[Object.freeze({unit,source,target,disposition:'existing-reviewed-seed-context',proofCurrent:()=>true})];
 const args={doc,section,entry,rows,token:captureImageCoverageContext(doc,1,revision),revision,readRevision:()=>revision,current:()=>true,verify:()=>assert.fail('forged semantic receipt must not invoke another verifier')};
 assert.equal(await sealTranslationAssociationPage(args),true);
 const ev=readTranslationAssociationEvidence(doc,[entry]);assert.equal(ev[0].rows[0].state,'target-reproof-held');assert.equal(ev[0].rows[0].reviewedContext,undefined);
 assert.deepEqual(currentContextualLearningRows(doc,entry,1),[]);
 assert.equal(translationAssociationContextualCandidateCurrent({doc,entry,page:1,ordinal:0,source,target}),false);
 assert.equal(ev[0].automaticStore,false);assert.equal(ev[0].paintAuthority,false);
 assert.deepEqual(historyAssociationEvidence(ev,doc.fileDigest,[entry]),ev);
});

test('seed history observation needs its exact context and cannot mint live approval',async()=>{
 const source='Inspect the component.',target='檢查零組件。',digest=v=>createHash('sha256').update(v).digest('hex');
 const edition='a'.repeat(64),entry={label:'PDF 第 1 頁',lines:[source],result:[target]},body=[entry];
 const evidence=[{edition,page:1,pageSHA:'b'.repeat(64),rows:[{ordinal:0,sourceSHA:digest(source),targetSHA:digest(target),state:'existing-reviewed-seed-context'}],automaticStore:false,paintAuthority:false}];
 assert.equal(historyAssociationEvidence(evidence,edition,body),undefined,'missing private seed context must not survive as reviewed history');
 const fake=structuredClone(evidence);fake[0].rows[0].reviewedContext={contextSHA:'c'.repeat(64),reviewEvidenceSHA:'d'.repeat(64)};
 assert.deepEqual(historyAssociationEvidence(fake,edition,body),fake,'well-shaped history is observation only');
 const h=makeDocumentHistory(async()=>assert.fail('forged historic receipt cannot reach a write'));
 await assert.rejects(h.save({key:'e'.repeat(64),fileDigest:edition,recipe:'f'.repeat(64),name:'Synthetic.pdf',type:'pdf',completed:true,status:'draft',body,associationEvidence:fake},{generation:0,associationCurrent:()=>true}),TypeError);
 const wrong=structuredClone(fake);delete wrong[0].rows[0].reviewedContext.reviewEvidenceSHA;assert.equal(historyAssociationEvidence(wrong,edition,body),undefined);
 const doc={fileDigest:edition,sections:[{p:1,units:[{text:source,orig:source,tr:target}]}]};
 assert.deepEqual(currentContextualLearningRows(doc,entry,1),[]);assert.equal(translationAssociationContextualCandidateCurrent({doc,entry,page:1,ordinal:0,source,target}),false);
});
