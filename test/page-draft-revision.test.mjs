import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedPageDraft} from '../src/page-draft-revision.mjs';

test('a conflicting catalog update after page two precomputation cannot replace its source in either view',async()=>{
 const first={drafts:[{text:'第 1 頁',overlay:'第 1 頁'}],revision:['registered-term-v1']};
 const stale={drafts:[{text:'鑽石研磨頭',overlay:'鑽石研磨頭'}],revision:['registered-term-v1']};
 let revision=['new-exact-sku-conflict']; const recomputed=[];
 const final=await verifiedPageDraft(stale,()=>revision,async()=>{
  recomputed.push(2);
  return {drafts:[{text:'HT179080 Original',overlay:null,review:true}],revision};
 });
 assert.deepEqual(recomputed,[2]);
 assert.deepEqual(first.drafts,[{text:'第 1 頁',overlay:'第 1 頁'}]);
 assert.equal(final.drafts[0].text,'HT179080 Original');
 assert.equal(final.drafts[0].overlay,null);
 assert.equal(final.drafts[0].review,true);
});
test('unchanged pages are reused, and continued revision churn cannot commit an earlier draft',async()=>{
 const original={revision:['scope-a',null],drafts:[{text:'orig'}]};
 assert.equal(await verifiedPageDraft(original,()=>['scope-a',null],()=>{throw Error('unnecessary rerun');}),original);
 let t=1;
 assert.equal(await verifiedPageDraft(original,()=>[t],async()=>({revision:[t++],drafts:[]})),null);
});

test('actual bulk memory revocation invalidates the active page once even when durable recycle commits within its bounded draft retry',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const handler=source.slice(source.indexOf("$('memory-clear').onclick="),source.indexOf("async function saveManualGlossary("));
 const action=source.slice(source.indexOf('async function applyMemoryRecycle(action)'),source.indexOf("$('folder-backup-drafts').onchange="));
 const records=[{scope:'scope-a',source:'Example',translation:'舊譯文'}],blocks=[{key:'blocked',blocked:true}];
 let finish,indexedMoves=0,indexedReads=0;
 const durable=new Promise(r=>{finish=r;});
 const nodes={terms:{value:'custom'},profile:{value:'fab'},'memory-clear':{},'memory-status':{}};
 const env={
  records,blocks,$:id=>nodes[id],fullSopOffline:false,loading:false,running:true,
  setButtons(){},defaultTerms:()=> 'baseline',localCache:new Map(),folderBootstrap:Promise.resolve(),
  vettedMemory:{start:async()=>({revision:1}),changeRecycle:()=>durable},folderBackupId:null,indexedDraftApp:{recycleAll:async()=>{indexedMoves++;},status:async()=>{indexedReads++;}},
  memoryOption:{checkbox:{checked:true}},readCorrections:JSON.parse,serializeCorrections:JSON.stringify,
  readAutomaticMemory:JSON.parse,serializeAutomaticMemory:JSON.stringify,readOnlineDraftMemory:JSON.parse,normalizeAutomaticGlossary:(_preset,terms)=>terms,refreshMemory(){},
  queueFolderBackup(){},invalidateReviewedCrossPageCards(){},refreshReviewedCrossPageCards(){},clearPendingVerifiedAssociations:()=>true,relationUI:null,recycleUI:null,localStorage:{removeItem(){}},
  memoryKey:'legacy',automaticMemoryKey:'auto',parseGlossary:()=>null
 };
 const page=new Function(...Object.keys(env),`
 let memoryPending=false,memoryEpoch=0,memoryNeedsRetry=false,lastPreset,memoryBootstrap=Promise.resolve();
 let corrections=records,automaticMemory=blocks,onlineDraftMemory=[],automaticMemoryStoredBytes=JSON.stringify(blocks),automaticMemoryBasis=null,contextualBackfillSummary=null,ocrConfirmationRevision=0;
 ${handler}
 ${action}
 return {revision:()=>[$('terms').value,corrections,automaticMemory,memoryEpoch],
  clear:()=>$('memory-clear').onclick(),bootstrap:()=>memoryBootstrap};
 `)(...Object.values(env));
 const stale={revision:page.revision(),drafts:[{text:'舊譯文'}]};
 const clear=page.clear();
 assert.notEqual(page.revision()[1],stale.revision[1],'revokes old correction synchronously');
 assert.equal(page.revision()[0],'baseline');
 assert.deepEqual(page.revision()[2],blocks);
 let observedCommit=false,settledBeforeCommit;
 page.bootstrap().then(()=>{observedCommit=true;});
 const final=await verifiedPageDraft(stale,page.revision,async()=>{
  const revision=page.revision();
  await Promise.resolve();
  settledBeforeCommit=observedCommit;
  finish({data:{corrections:'',automatic:JSON.stringify(blocks),glossary:JSON.stringify({preset:'fab',terms:'baseline'})}});
  await clear;
  return {revision,drafts:[{text:'新譯文'}]};
 });
 assert.equal(final?.drafts[0].text,'新譯文','same active state must not consume a second draft revision during durable readback');
 assert.equal(settledBeforeCommit,false,'new jobs must await the in-flight durable move');
 assert.equal(observedCommit,true);
 assert.match(nodes['memory-status'].textContent,/已移至本機回收區/u);assert.equal(indexedMoves,1);assert.equal(indexedReads,1);
});
