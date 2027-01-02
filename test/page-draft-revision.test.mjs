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
 const {fenceRemovableAutomaticRows,isRemovableLocalAutomatic}=await import('../src/local-memory-recycle.mjs');
 const records=[{scope:'scope-a',source:'Example',translation:'舊譯文'}],blocks=[{key:'blocked',blocked:true},{key:'new',translation:'舊自動譯文'}],fenced=fenceRemovableAutomaticRows(blocks);
 let finish;
 const durable=new Promise(r=>{finish=r;});
 const nodes={terms:{value:'custom'},profile:{value:'auto'},'memory-clear':{},'memory-status':{}};
 const env={
  records,blocks,fenceRemovableAutomaticRows,isRemovableLocalAutomatic,$:id=>nodes[id],fullSopOffline:false,loading:false,running:true,
  setButtons(){},defaultTerms:()=> 'baseline',localCache:new Map(),folderBootstrap:Promise.resolve(),
  vettedMemory:{start:async()=>({revision:1}),changeRecycle:()=>durable},folderBackupId:null,
  memoryOption:{checkbox:{checked:true}},readCorrections:JSON.parse,serializeCorrections:JSON.stringify,
  readAutomaticMemory:JSON.parse,serializeAutomaticMemory:JSON.stringify,readOnlineDraftMemory:JSON.parse,normalizeAutomaticGlossary:(_preset,terms)=>terms,refreshMemory(){},
  queueFolderBackup(){},invalidateReviewedCrossPageCards(){},refreshReviewedCrossPageCards(){},clearPendingVerifiedAssociations:()=>true,relationUI:null,recycleUI:null,localMemoryUI:null,localStorage:{removeItem(){}},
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
 assert.deepEqual(page.revision()[2],fenced);assert.deepEqual(fenced,[{key:'blocked',blocked:true},{key:'new',blocked:true}]);
 let observedCommit=false,settledBeforeCommit;
 page.bootstrap().then(()=>{observedCommit=true;});
 const final=await verifiedPageDraft(stale,page.revision,async()=>{
  const revision=page.revision();
  await Promise.resolve();
  settledBeforeCommit=observedCommit;
  finish({data:{corrections:'',automatic:JSON.stringify(fenced),glossary:JSON.stringify({preset:'auto',terms:'baseline'})}});
  await clear;
  return {revision,drafts:[{text:'新譯文'}]};
 });
 assert.equal(final?.drafts[0].text,'新譯文','same active state must not consume a second draft revision during durable readback');
 assert.equal(settledBeforeCommit,false,'new jobs must await the in-flight durable move');
 assert.equal(observedCommit,true);
 assert.match(nodes['memory-status'].textContent,/已移至本機回收區/u);
});

test('late catalogue facts are adopted at the next actual draft boundary, not midway through already resolved independent owners',async()=>{
 const {refreshCatalogAtDraftBoundary}=await import('../src/page-draft-revision.mjs');
 const ahead=new Map([[1,{revision:['known-source-terms'],drafts:[{text:'已核對'}]}],[2,{revision:['known-source-terms'],drafts:[{text:'另一頁'}]}]]);let current='known-source-terms',catalogue='late-confirmed-catalogue',reads=0;
 const refresh=()=>{reads++;current=catalogue;};
 assert.equal(refreshCatalogAtDraftBoundary(ahead,refresh),false);
 const first=ahead.get(1);ahead.delete(1);
 assert.equal(await verifiedPageDraft(first,()=>[current],()=>{throw Error('already verified owner must not retranslate');}),first);
 assert.equal(refreshCatalogAtDraftBoundary(ahead,refresh),false);
 const second=ahead.get(2);ahead.delete(2);
 assert.equal(await verifiedPageDraft(second,()=>[current],()=>{throw Error('already verified owner must not retranslate');}),second);
 assert.equal(reads,0);
 assert.equal(refreshCatalogAtDraftBoundary(ahead,refresh),true);assert.equal(reads,1);assert.equal(current,catalogue);
 const fresh=await verifiedPageDraft(first,()=>[current],async()=>({revision:[current],drafts:[{text:'新核對'}]}));assert.equal(fresh.drafts[0].text,'新核對');
});

test('true revision change reports only affected field labels, not private glossary or source text',async()=>{
 const seen=[], before={revision:['private-a','catalog-a','reviewed',[],'scope','chamber'],drafts:[]},corrections=before.revision[3];
 const live=()=>['private-b','catalog-b','reviewed',corrections,'scope','chamber'];
 assert.equal(await verifiedPageDraft(before,live,async()=>before,f=>seen.push(f)),null);
 assert.deepEqual(seen,[['glossary','catalogue'],['glossary','catalogue']]);assert.ok(!JSON.stringify(seen).includes('private'));
});

test('actual native vector losing current correction revision before transport return retries only the uncommitted selected page',async()=>{
 const {readFile}=await import('node:fs/promises');const {createMozillaPageBatch,runOrderedMozillaOwners}=await import('../src/mozilla-owner-batch.mjs');
 const mod=await import('../src/page-draft-revision.mjs'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('if(!reusesAhead.has(i)){',app.indexOf('let caution=false,review=false;')),b=app.indexOf('let evidence=reusesAhead.get(i);',a);assert.ok(a>=0&&b>a);
 const invoke=new Function('ctx','return (async()=>{const {i,reusesAhead,earlySelectedRelation,relationBarrier,canPair,j,stopAt,draftWidthAt,updateBodyProgress,computePageDrafts,signal,readRevocation,revocationCurrent,awaitRevocation,runCurrentRevokedNativeDraft,clearOrdinaryBodyFailure}=ctx;let bodyStage;'+app.slice(a,b)+'})()');
 for(const scenario of ['revoked','unchanged','changed-source','real-abort','repeated-revocation']){
   const ctl=new AbortController(),firstPage={target:'already committed'},reusesAhead=new Map(),j={sections:[firstPage]},ctx={i:1,reusesAhead,earlySelectedRelation:false,relationBarrier:{complete:()=>true},canPair:()=>true,j,stopAt:8,draftWidthAt:()=>3,updateBodyProgress(){},signal:ctl.signal,runCurrentRevokedNativeDraft:mod.runCurrentRevokedNativeDraft,clearOrdinaryBodyFailure:()=>{}};
   let revision={epoch:0,corrections:['old'],bootstrap:Promise.resolve()},sourceLive=true,attempts=[],waits=0;
   ctx.readRevocation=()=>revision;ctx.revocationCurrent=()=>sourceLive&&!ctl.signal.aborted;ctx.awaitRevocation=async next=>{waits++;await next.bootstrap;return next===revision};
   ctx.computePageDrafts=async(first,count)=>{
    attempts.push([first,count]);const captured=revision;
    const batch=createMozillaPageBatch(async rows=>{if(attempts.length===1||scenario==='repeated-revocation'){
     if(scenario==='real-abort')ctl.abort();
     if(scenario!=='unchanged')revision={epoch:captured.epoch+1,corrections:[],bootstrap:Promise.resolve()};
     if(scenario==='changed-source')sourceLive=false;
     if(scenario==='unchanged')throw new DOMException('Synthetic canceled transport','AbortError');
    }return rows.map(()=>({ok:true,target:'新譯文'}));},{current:()=>sourceLive&&captured===revision,signal:ctl.signal,width:1});
    try{const result=await runOrderedMozillaOwners([{text:'Owner'}],()=>batch.request('Owner',{source:{},context:{}}),{signal:ctl.signal,width:1});reusesAhead.set(first,{drafts:result});}finally{await batch.close();}
   };
   const p=invoke(ctx);if(scenario==='revoked'){await p;assert.deepEqual(attempts,[[1,3],[1,1]]);assert.equal(waits,1);assert.deepEqual(reusesAhead.get(1).drafts,['新譯文']);}
   else{await assert.rejects(p,{name:'AbortError'});assert.deepEqual(attempts,scenario==='repeated-revocation'?[[1,3],[1,1]]:[[1,3]]);assert.equal(reusesAhead.size,0);}
   assert.equal(j.sections[0],firstPage);
 }
});
