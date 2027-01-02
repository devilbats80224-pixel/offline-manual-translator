import {captureFreshGenericAssociationReceipts,freshGenericAssociationReceiptsCurrent} from '../src/fresh-generic-association-receipt.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {parseGlossary,verifySavedProcedure,verifyAutomaticRelation} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,translationAssociationContextualLearningCurrent,translationAssociationProposalCurrent,currentContextualLearningRows,currentNativeWholeContextualLearningRows} from '../src/translation-time-association.mjs';
import {prepareVerifiedContextualLearning,lookupVerifiedContextualMemory,readVerifiedContextualLearning,prepareVerifiedContextualGroupLearning,reprovePendingVerifiedContextualProposal} from '../src/verified-contextual-memory.mjs';
import {readCommittedExactSupplementalGroups} from '../src/native-main-body-projection.mjs';
import {learnVerifiedContextualTranslations,readAutomaticMemory,serializeAutomaticMemory,getAutomaticTranslation,verifiedContextualAssociationResolved} from '../src/automatic-translation-memory.mjs';
import {pendingVerifiedAssociationCount,readPendingVerifiedAssociationCandidates,retainPendingVerifiedAssociation,clearResolvedPendingVerifiedAssociation,clearPendingVerifiedAssociations} from '../src/pending-verified-association.mjs';
// Existing reviewed contextual relation; test source geometry is invented,
// not an assertion of real PDF placement or all-manual completion.
const source='MiraWIPES® are the key step for defect reduction and improved tool recovery',target='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
function fixture({note='Preventive maintenance procedure',edition='a'.repeat(64),extra=false,later=false,extraGeneric=false,sourceText=source,targetText=target}={}){
 const source=sourceText,target=targetText;
 const genericSource='Once the etch is complete, transfer the wafers back into the cassette.',genericTarget='蝕刻完成後，將這些晶圓移回晶圓盒。';
 const lines=['P5000 Chamber A TEOS SOP',...(extraGeneric?[genericSource]:[]),...(extra?['Another instruction before the note.']:[]),note,source],index=lines.length-1,items=lines.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,40,100-i*20],width:Math.min(500,str.length*5),height:10,hasEOL:true,fontName:'F1'}));
 const raw={items},units=items.map((item,i)=>({text:lines[i],orig:lines[i],tr:null,boxes:[{...nativeLineSourceProjection([item]),noOverlay:false}]})),view={width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},section={p:1,view,units};
 recordNativeItemOwnership(raw,section,new Map(units.map((u,i)=>[u.boxes[0],[i]])));
 const doc={fileDigest:edition,sections:[section],scannedPages:[],renderComparison(){}};
 const laterSource='Record the result after maintenance.';
 if(later){const item={str:laterSource,dir:'ltr',transform:[10,0,0,10,40,100],width:180,height:10,hasEOL:true,fontName:'F1'},box={...nativeLineSourceProjection([item]),noOverlay:false},u={text:laterSource,orig:laterSource,tr:null,boxes:[box]},p2={p:2,view:{...view},units:[u]};recordNativeItemOwnership({items:[item]},p2,new Map([[box,[0]]]));doc.sections.push(p2);}
 doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
 const profile=detectDocumentProfile(doc.sections),terms=parseGlossary(defaultTerms(profile)),revision=['current'],sourceProof=captureImageCoverageContext(doc,1,revision,captureDocumentSourceContext(doc));
 const context={nativePageLines:lines,nativeDocumentLines:later?[...lines,laterSource]:lines,nativeAdjacentPageLines:{prev:null,next:later?{page:2,lines:[laterSource]}:null},documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(later?[...lines,laterSource]:lines),documentScope:'fab:amat-p5000-chamber-a-teos',automaticMemoryScope:'fab:amat-p5000-chamber-a-teos'};
 const entry={lines:lines.slice(),result:lines.map((t,i)=>i===index?target:extraGeneric&&i===1?genericTarget:t),unresolved:lines.map((_,i)=>i!==index&&!(extraGeneric&&i===1))},rows=units.map((u,i)=>Object.freeze({unit:u,source:lines[i],target:entry.result[i],disposition:i===index||extraGeneric&&i===1?'verified-current-relation':'untranslated'}));
 let blocked=false;const input={doc,page:1,unit:units[index],profile,terms,context,sourceProof,readRevision:()=>revision,current:()=>true,blocked:()=>blocked};
 return {input,doc,section,entry,rows,index,token:sourceProof,revision,readRevision:()=>revision,current:()=>true,verify:(s,t)=>verifySavedProcedure(s,t,terms,context),block:()=>{blocked=true;}};
}
test('actual deterministic context relation is history-only before new durable context path, exact fresh readback and no generic spill',async()=>{
 const x=fixture();assert.equal(await verifySavedProcedure(source,target,x.input.terms,x.input.context),true);
 assert.equal(await verifyAutomaticRelation(source,target,x.input.terms,x.input.context),false);
 assert.equal(await sealTranslationAssociationPage(x),true);assert.equal(readTranslationAssociationEvidence(x.doc,[x.entry])[0].rows[2].state,'verified-current-relation');
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);const rows=learnVerifiedContextualTranslations([],[token,token]);assert.equal(rows.length,1);
 const stored=readAutomaticMemory(serializeAutomaticMemory(rows));assert.equal((await lookupVerifiedContextualMemory(stored,fixture().input))?.text,target);
 let currentMemory=stored;const related=fixture(),hit=await lookupVerifiedContextualMemory(stored,{...related.input,readMemory:()=>currentMemory});assert.ok(hit?.current());
 currentMemory=[{...stored[0]},{key:'e'.repeat(64),translation:'其他獨立關聯'}];assert.equal(hit.current(),true);
 currentMemory=[{key:stored[0].key,blocked:true}];assert.equal(hit.current(),false);currentMemory=stored;assert.equal(hit.current(),false);
 const overrideHit=await lookupVerifiedContextualMemory(stored,{...related.input,readMemory:()=>currentMemory});assert.ok(overrideHit?.current());related.block();assert.equal(overrideHit.current(),false);

 assert.equal(await getAutomaticTranslation(stored,x.input.context.documentScope,source,()=>true),null);
 assert.equal(await lookupVerifiedContextualMemory(stored,fixture({note:'Other current procedure'}).input),null);
 assert.equal((await lookupVerifiedContextualMemory(stored,fixture({edition:'b'.repeat(64),extra:true}).input))?.text,target);
 assert.equal(await lookupVerifiedContextualMemory(stored,fixture().input,'錯誤'),null);
 const foreign=fixture();assert.equal(await prepareVerifiedContextualLearning(foreign.input,{entry:x.entry,target}),null);
 const fake=fixture();fake.rows[fake.index]=Object.freeze({...fake.rows[fake.index],disposition:'existing-reviewed-context',proofCurrent:()=>true});assert.equal(await sealTranslationAssociationPage(fake),true);assert.equal(translationAssociationContextualLearningCurrent({doc:fake.doc,entry:fake.entry,page:1,ordinal:fake.index,source,target}),false);assert.equal(await prepareVerifiedContextualLearning(fake.input,{entry:fake.entry,target}),null);
 assert.equal(await lookupVerifiedContextualMemory([{...stored[0],translation:'錯誤譯文'}],fixture().input),null);
 const overridden=fixture();Object.defineProperty(overridden.input.terms,'userKeys',{value:new Set(['mirawipes'])});assert.equal(await lookupVerifiedContextualMemory(stored,overridden.input),null);
 x.entry.result[2]='不同';assert.equal(readVerifiedContextualLearning(token),null);x.entry.result[2]=target;assert.equal(readVerifiedContextualLearning(token),null);
 assert.deepEqual(learnVerifiedContextualTranslations([],[token]),[]);
});

test('genuine private reviewed context commit is admitted only into contextual memory and independently re-proves actual text',async()=>{
 const {buildReviewedPairIndex,reviewedPairContextSHA,captureReviewedPairDocument,lookupReviewedPairs,beginReviewedPairCommit}=await import('../src/reviewed-pair-index.mjs');
 const {createHash}=await import('node:crypto');const H=s=>createHash('sha256').update(s).digest('hex');
 const x=fixture(),d=x.doc,u=x.input.unit,p=x.input.profile,scope=null;
 const row={edition:d.fileDigest,page:1,ordinal:x.index+1,sourceSHA:H(source),targetSHA:H(target),target:null,sourceNativeSHA:H('source'),sourceGeometrySHA:H('geometry'),nativeAnchorSHA:H('anchor'),contextSHA:await reviewedPairContextSHA({profile:p,scope,previousSHA:H(x.entry.lines[x.index-1]),sourceSHA:H(source),nextSHA:'document-end'}),profile:p,scope,role:'complete-native-prose',state:'context-verified-relation',reviewEvidenceSHA:H('controlled reviewed commit')};
 const docToken=captureReviewedPairDocument(d,{current:()=>true});assert.ok(docToken);
 // The actual detected named scope may differ from the semantic fixture's
 // explicit context. Build the exact controlled reviewed record from it.
 const actual={...row,scope:docToken.scope,contextSHA:await reviewedPairContextSHA({profile:docToken.profile,scope:docToken.scope,previousSHA:H(x.entry.lines[x.index-1]),sourceSHA:H(source),nextSHA:'document-end'})};
 const index=await buildReviewedPairIndex([actual],{verifyReview:r=>JSON.stringify(r)===JSON.stringify(actual)?actual.state:null});
 const hits=await lookupReviewedPairs(index,docToken,[u],{terms:x.input.terms,verifyRelation:()=>target});assert.equal(hits.length,1);
 const finish=beginReviewedPairCommit(hits[0],{doc:d,unit:u,target,current:()=>true});assert.ok(finish);u.tr=target;const committed=finish({placed:true});assert.ok(committed);
 x.rows[x.index]=Object.freeze({...x.rows[x.index],disposition:'existing-reviewed-context',proofCurrent:committed.current});
 assert.equal(await sealTranslationAssociationPage(x),true);
 const input={doc:d,entry:x.entry,page:1,ordinal:x.index,source,target};
 assert.equal(translationAssociationProposalCurrent(input),false);assert.equal(translationAssociationContextualLearningCurrent(input),true);
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
 assert.equal(learnVerifiedContextualTranslations([],[token]).length,1);
});

test('new page current candidates are immediately available before later pages complete; earlier history is not replayed',async()=>{
 const x=fixture();assert.equal(await sealTranslationAssociationPage(x),true);
 const rows=currentContextualLearningRows(x.doc,x.entry,1);assert.equal(rows.length,1);assert.equal(rows[0].translation,target);
 const queue=[];for(const row of rows){const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target:row.translation});assert.ok(token);queue.push(token);}
 let memory=learnVerifiedContextualTranslations([],queue);assert.equal(memory.length,1);
 assert.equal((await lookupVerifiedContextualMemory(memory,fixture({edition:'c'.repeat(64),extra:true}).input))?.text,target);
 const wrong=fixture();wrong.input.current=()=>{wrong.input.unit.orig='changed';return true;};wrong.input.blocked=()=>{wrong.input.unit.orig=source;return false;};
 assert.equal(await lookupVerifiedContextualMemory(memory,wrong.input),null);
 x.entry.result[x.index]='different';assert.deepEqual(currentContextualLearningRows(x.doc,x.entry,1),[]);
});

test('actual app incremental collection, durable retry, reopen and cross-document readback occur before next page',async()=>{
 const {readFile}=await import('node:fs/promises'),{createDurableMemory}=await import('../src/local-durable-memory.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const contextualLearningQueues=new WeakMap()'),b=app.indexOf('async function learnFinishedJob(job){',a);assert.ok(a>=0&&b>a);
 for(const mode of ['ordinary','generic-retry','generic-reopen','generic-external-match','mixed-capacity']){
  const capacity=mode==='mixed-capacity',generic=mode.startsWith('generic'),externalMatch=mode==='generic-external-match',params=generic?{sourceText:'Once the etch is complete, transfer the wafers back into the cassette.',targetText:'蝕刻完成後，將這些晶圓移回晶圓盒。'}:capacity?{extraGeneric:true}:{};
  let durable,writes=0,failCount=0,retains=0,clears=0;const disk=new Map(),storage={get length(){return disk.size;},key:i=>[...disk.keys()][i]??null,getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
  const move=async update=>{if(update){if(failCount&&durable){const next=update(durable);if(next!==undefined){failCount--;if(externalMatch)durable=structuredClone(next);throw Error('Transient verified local write failure');}}const next=update(durable);if(next!==undefined){durable=structuredClone(next);writes++;}}return structuredClone(durable);};
  const seed={automatic:serializeAutomaticMemory(capacity?Array.from({length:4999},(_,i)=>({key:i.toString(16).padStart(64,'0'),translation:'已核對。'})):[]),corrections:'[]',glossary:'fixed'};
  const make=async (x,reopen=false)=>{
   const job={doc:x.doc,sections:[x.entry],profile:x.input.profile,automaticScope:x.input.context.automaticMemoryScope,docConsumables:null},sourceNow=x.input.unit.text;let targetNow=x.entry.result[x.index];
   if(reopen){
    // Execute the exact normal app consumer before any provider/draft
    // fallback. The newly reopened draft is deliberately different.
    const oldDraft=targetNow,start=app.indexOf('if(!syntheticPublic&&!fullSopOffline&&coverageDoc.renderComparison&&alternatePageContext&&memoryOption.checkbox.checked&&!conflict&&!abrasiveBath'),end=app.indexOf('// Context-sensitive verified rules',start);assert.ok(start>=0&&end>start);
    const bindings={syntheticPublic:false,fullSopOffline:false,coverageDoc:x.doc,alternatePageContext:x.token,memoryOption:{checkbox:{checked:true}},conflict:false,abrasiveBath:null,nativeObjective:null,remembered:null,lexicalLabel:null,builtinText:null,autoHit:null,batchOverridden:()=>false,u:x.input.unit,globalThis:{localStorage:storage},pendingAssociationStorage:()=>storage,pendingVerifiedAssociationCount,automaticMemory:[],serializeAutomaticMemory,same:()=>true,reprovePendingVerifiedContextualProposal,s:x.section,j:job,terms:x.input.terms,renderContext:x.input.context,coverageRevision:()=>x.revision,preserveInstruction:()=>true,source:sourceNow};
    const execute=new Function(...Object.keys(bindings),'return (async()=>{'+app.slice(start,end)+'})()');
    const wrong=fixture({later:true,edition:'e'.repeat(64),extra:true,sourceText:sourceNow.replace('complete','not complete'),targetText:oldDraft});
    assert.equal(await reprovePendingVerifiedContextualProposal(storage,[],wrong.input),null);
    assert.equal(await execute(...Object.values({...bindings,batchOverridden:()=>true})),undefined);
    const result=await execute(...Object.values(bindings));assert.ok(result?.fallbackCurrent());assert.equal(result.a.verifiedProcedure,true);assert.notEqual(result.a.text,oldDraft);
    targetNow=result.a.text;x.entry.result[x.index]=targetNow;x.rows[x.index]=Object.freeze({...x.rows[x.index],target:targetNow});
   }
   assert.equal(await verifyAutomaticRelation(sourceNow,targetNow,x.input.terms,x.input.context),generic);assert.equal(await sealTranslationAssociationPage(x),true);
   const vettedMemory=createDurableMemory({move,seed:()=>seed,validate:v=>v});const record=await vettedMemory.start(),timers=[];
   const deps={globalThis:{localStorage:storage},setTimeout:f=>{timers.push(f);return timers.length;},fullSopOffline:false,syntheticPublic:false,memoryOption:{checkbox:{checked:true}},cancelled:false,$:(id)=>({checked:id==='page-step'?false:generic}),jobs:[job],memoryEpoch:0,memoryScopeFor:()=>x.input.context.documentScope,scopeFor:()=>job.profile,fileCorrectionScope:(scope,edition)=>scope+edition,corrections:[],serializeCorrections:JSON.stringify,termsFor:()=>x.input.terms,activeGlossary:()=>seed.glossary,coverageRevision:()=>x.revision,reviewedMemoryOverride:()=>false,sourceConflictFor:()=>false,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],findScopedCorrection:()=>null,maintenanceRenderingContext:()=>x.input.context,chamberScopeFor:()=>null,currentContextualLearningRows,currentNativeWholeContextualLearningRows,prepareVerifiedContextualLearning,readCommittedExactSupplementalGroups,prepareVerifiedContextualGroupLearning,readVerifiedContextualLearning,learnVerifiedContextualTranslations,serializeAutomaticMemory,readAutomaticMemory,captureFreshGenericAssociationReceipts,freshGenericAssociationReceiptsCurrent,verifiedContextualAssociationResolved,retainPendingVerifiedAssociation:async(...args)=>{retains++;return retainPendingVerifiedAssociation(...args);},clearResolvedPendingVerifiedAssociation:async(...args)=>{clears++;return clearResolvedPendingVerifiedAssociation(...args);},vettedMemory,queueFolderBackup:()=>{},refreshMemory:()=>{}};
   const api=new Function(...Object.keys(deps),'let automaticMemory=readAutomaticMemory('+JSON.stringify(record.data.automatic)+'),automaticMemoryStoredBytes='+JSON.stringify(record.data.automatic)+',automaticMemoryBasis=Object.freeze({corrections:"[]",glossary:"fixed"});'+app.slice(a,b)+'\nreturn {collectCommittedContextualPage,flushCommittedContextualPages,finalizeIncrementalGenericCompletion,memory:()=>automaticMemory};')(...Object.values(deps));
   return {api,job,x,sourceNow,targetNow,timers};
  };
  let active=await make(fixture({later:true,...params}));writes=0;
  await active.api.collectCommittedContextualPage(active.job,active.x.entry,1,active.x.token,active.x.revision);assert.equal(writes,0);
  if(mode==='ordinary')await active.api.collectCommittedContextualPage(active.job,active.x.entry,1,active.x.token,active.x.revision);
  failCount=externalMatch?1:generic?2:0;await active.api.flushCommittedContextualPages(active.job);assert.equal(failCount,0);
  if(mode==='ordinary'){assert.equal(retains,1,'same current key and target retain only one durable pending intent');assert.equal(clears,1,'same exact resolved intent clears once, not once per duplicate token');}
  if(externalMatch){assert.equal(writes,0,'the actual own save failed');assert.equal(active.api.memory().length,1,'independent matching durable row resolves the queue');assert.equal(pendingVerifiedAssociationCount(storage),0);await active.api.finalizeIncrementalGenericCompletion(active.job);assert.notEqual(active.job.associationBatchState,'readback-confirmed','other writer exact bytes cannot attest a fresh own pair');continue;}
  if(capacity){assert.equal(writes,1);assert.equal(active.api.memory().length,5001);assert.equal(pendingVerifiedAssociationCount(storage),0,'both verified candidates durably recorded above the former arbitrary limit');assert.equal(active.timers.length,0,'successful full write is not retried');await active.api.flushCommittedContextualPages(active.job);assert.equal(writes,1);assert.equal(pendingVerifiedAssociationCount(storage),0);continue;}
  if(generic){
   assert.equal(writes,0);await active.api.finalizeIncrementalGenericCompletion(active.job);assert.notEqual(active.job.associationBatchState,'readback-confirmed','failed CAS cannot earn fresh generic terminal credit');assert.equal(pendingVerifiedAssociationCount(storage),1,'actual two failed writes retain current intent');assert.equal(active.timers.length,1);
   if(mode==='generic-retry'){active.timers.shift()();await active.api.flushCommittedContextualPages(active.job,false);}
   else{
    // Reopen a distinct exact current original. Pending local data never
    // supplied a translation hit or a token: real current source/target
    // verification must mint a new private token on the reopened page.
    assert.equal(active.api.memory().length,0);
    active=await make(fixture({later:true,edition:'b'.repeat(64),extra:true,...params,targetText:'剛重新開啟尚未核對的不同譯文。'}),true);assert.equal(pendingVerifiedAssociationCount(storage),1);assert.equal(active.api.memory().length,0);
    await active.api.collectCommittedContextualPage(active.job,active.x.entry,1,active.x.token,active.x.revision);await active.api.flushCommittedContextualPages(active.job);
   }
  }
  assert.equal(writes,1,'confirmed actual page must durably bind once');assert.equal(pendingVerifiedAssociationCount(storage),0);assert.equal(active.job.sections.length,1);assert.equal(active.job.doc.sections.length,2);assert.equal(active.api.memory().length,1);
  await active.api.finalizeIncrementalGenericCompletion(active.job);
  if(generic){assert.equal(active.job.associationBatchState,'readback-confirmed');assert.equal(active.job.automaticBatchSummary.newPairs,1);assert.equal(active.job.automaticBatchSummary.incrementalNewPairs,1);assert.equal(active.job.automaticBatchSummary.completionNewPairs,0);assert.equal(active.job.automaticIncrementalCurrent(),true);}else assert.notEqual(active.job.associationBatchState,'readback-confirmed','contextual-only key is not a generic terminal commit');
  const next=fixture({later:true,edition:'c'.repeat(64),extra:true,...params});if(generic){const verify=(s,t)=>verifyAutomaticRelation(s,t,next.input.terms,next.input.context);assert.equal(await getAutomaticTranslation(active.api.memory(),next.input.context.automaticMemoryScope,active.sourceNow,verify),active.targetNow);assert.equal(await getAutomaticTranslation(active.api.memory(),'fab:other-equipment',active.sourceNow,verify),null);assert.equal(await getAutomaticTranslation(active.api.memory(),next.input.context.automaticMemoryScope,active.sourceNow.replace('complete','not complete'),verify),null);await active.api.collectCommittedContextualPage(active.job,active.x.entry,1,active.x.token,active.x.revision);await active.api.flushCommittedContextualPages(active.job);assert.equal(writes,1,'idempotent current page reproof');await active.api.finalizeIncrementalGenericCompletion(active.job);assert.equal(active.job.automaticBatchSummary.newPairs,1,'existing key never earns duplicate fresh credit');
   // Another tab appended a different verified key while the in-memory
   // candidate was already present. The unchanged path must rebase the
   // actual durable record, not strand the pending intent or overwrite it.
   const foreignRow={key:'f'.repeat(64),translation:'另已核對。'};durable={...durable,revision:durable.revision+1,data:{...durable.data,automatic:serializeAutomaticMemory([...active.api.memory(),foreignRow])}};
   await active.api.collectCommittedContextualPage(active.job,active.x.entry,1,active.x.token,active.x.revision);await active.api.flushCommittedContextualPages(active.job);assert.equal(writes,1);assert.equal(active.api.memory().length,2);assert.equal(active.api.memory().find(x=>x.key===foreignRow.key)?.translation,foreignRow.translation);assert.equal(pendingVerifiedAssociationCount(storage),0);
  }else{assert.equal((await lookupVerifiedContextualMemory(active.api.memory(),next.input))?.text,target);Object.defineProperty(next.input.terms,'userKeys',{value:new Set(['mirawipes'])});assert.equal(await lookupVerifiedContextualMemory(active.api.memory(),next.input),null);}
 }
 assert.match(app,/showQueue\(\);setButtons\(\);offerProgressivePreview\(j\);\s*observeBodyCommitPhase\('body-dom-published',s\.p\);\s*if\(associationToken\)\{observeBodyCommitPhase\('contextual-learning-start',s\.p\);await collectCommittedContextualPage\(j,entry,s\.p,associationToken,associationRevision\);await flushCommittedContextualPages\(j\);observeBodyCommitPhase\('contextual-learning-end',s\.p\);\}/u);
});

test('reopened exact existing generic semantic target does not mint a second contextual key',async()=>{
 const sourceText='Once the etch is complete, transfer the wafers back into the cassette.',targetText='蝕刻完成後，將這些晶圓移回晶圓盒。';
 const first=fixture({sourceText,targetText});assert.equal(await sealTranslationAssociationPage(first),true);
 const initial=await prepareVerifiedContextualLearning(first.input,{entry:first.entry,target:targetText});assert.ok(initial);
 const rows=learnVerifiedContextualTranslations([],[initial]);assert.equal(rows.length,1);
 const second=fixture({edition:'b'.repeat(64),extra:true,sourceText,targetText});
 second.rows[second.index]=Object.freeze({...second.rows[second.index],disposition:'not-verified'});
 assert.equal(await sealTranslationAssociationPage(second),true);
 const candidate={entry:second.entry,target:targetText},input=second.input;
 assert.equal(translationAssociationProposalCurrent({doc:second.doc,entry:second.entry,page:1,ordinal:second.index,source:sourceText,target:targetText}),false);
 assert.equal(await verifyAutomaticRelation(sourceText,targetText,input.terms,input.context),true);
 const distinct=await prepareVerifiedContextualLearning(input,candidate);assert.ok(distinct);assert.notEqual(readVerifiedContextualLearning(distinct).key,rows[0].key);
 const reused=await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows,current:()=>true})},candidate);assert.ok(reused);const reusedProof=readVerifiedContextualLearning(reused);assert.equal(reusedProof.key,rows[0].key);assert.equal(reusedProof.nativeAction.edition,second.doc.fileDigest);const joined=learnVerifiedContextualTranslations(rows,[reused]);assert.equal(joined.length,1);assert.equal(joined[0].nativeActions.length,2);assert.equal(joined[0].translation,targetText);
 assert.equal(learnVerifiedContextualTranslations(joined,[reused]),joined,'same exact durable native owner is a no-op, not another copied ledger');assert.equal(await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows:joined,current:()=>true})},candidate),null,'already attached exact native owner emits no new learning transaction');
 const legacy=rows.map(({nativeActions,...row})=>row),migrate=await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows:legacy,current:()=>true})},candidate);assert.ok(migrate);assert.equal(learnVerifiedContextualTranslations(legacy,[migrate])[0].nativeActions.length,1);
 const revoked=[{key:rows[0].key,blocked:true}];const denied=learnVerifiedContextualTranslations(revoked,[reused]);assert.equal(denied[0].blocked,true);assert.equal(denied[0].nativeActions,undefined);assert.deepEqual(learnVerifiedContextualTranslations([],[reused]),[]);const intervening=[{key:rows[0].key,translation:'另一個譯文。'}];assert.deepEqual(learnVerifiedContextualTranslations(intervening,[reused]),intervening);assert.equal(verifiedContextualAssociationResolved(rows,reused),false);assert.equal(verifiedContextualAssociationResolved(joined,reused),true);assert.equal(verifiedContextualAssociationResolved([],reused),true);
 const foreign=[{...rows[0],key:'f'.repeat(64)}];
 assert.ok(await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows:foreign,current:()=>true})},candidate));
 const changed=[{...rows[0],translation:'另一個譯文。'}];
 assert.ok(await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows:changed,current:()=>true})},candidate));
 assert.equal(await prepareVerifiedContextualLearning({...input,existingGenericMemory:()=>({rows,current:()=>false})},candidate),null);
});

test('both actual verified pending intents survive the former artificial capacity limit',async()=>{
 const one=fixture(),two=fixture({sourceText:'Once the etch is complete, transfer the wafers back into the cassette.',targetText:'蝕刻完成後，將這些晶圓移回晶圓盒。',edition:'d'.repeat(64)});assert.equal(await sealTranslationAssociationPage(one),true);assert.equal(await sealTranslationAssociationPage(two),true);
 const tokens=await Promise.all([one,two].map(x=>prepareVerifiedContextualLearning(x.input,{entry:x.entry,target:x.entry.result[x.index]})));assert.ok(tokens.every(Boolean));assert.notEqual(readVerifiedContextualLearning(tokens[0]).key,readVerifiedContextualLearning(tokens[1]).key);
 const disk=new Map(),storage={get length(){return disk.size;},key:i=>[...disk.keys()][i]??null,getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
 for(const token of tokens)assert.equal(await retainPendingVerifiedAssociation(storage,token),true);assert.equal(pendingVerifiedAssociationCount(storage),2);
 const base=Array.from({length:4999},(_,i)=>({key:i.toString(16).padStart(64,'0'),translation:'已核對。'}));let report;
 const next=learnVerifiedContextualTranslations(base,tokens,{onReport:r=>{report=r;}});assert.equal(next.length,5001);assert.equal(report.capacityHeld,0);
 assert.equal(await clearResolvedPendingVerifiedAssociation(storage,next,tokens[0]),true);assert.equal(await clearResolvedPendingVerifiedAssociation(storage,next,tokens[1]),true);assert.equal(pendingVerifiedAssociationCount(storage),0);
 assert.equal(await retainPendingVerifiedAssociation(storage,{}),false);assert.equal(await clearResolvedPendingVerifiedAssociation(storage,next,{}),false);assert.equal(pendingVerifiedAssociationCount(storage),0);assert.equal(clearPendingVerifiedAssociations(storage),true);assert.equal(pendingVerifiedAssociationCount(storage),0);
});

test('revision and sealed association callbacks cannot return valid stale terms then restore a learning receipt',async()=>{
 for(const boundary of ['sourceRevision','associationRevision']){
  const x=fixture();let mutate=false,calls=0;
  const callback=()=>{if(mutate){calls++;x.input.terms.set('mirawipes','已變更譯名');}return x.revision;};
  if(boundary==='sourceRevision')x.input.readRevision=callback;else x.readRevision=callback;
  assert.equal(await sealTranslationAssociationPage(x),true);
  const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
  const before=new Map(x.input.terms);mutate=true;
  assert.equal(readVerifiedContextualLearning(token),null,boundary);assert.equal(calls,1);
  mutate=false;x.input.terms.clear();for(const [k,v] of before)x.input.terms.set(k,v);
  assert.equal(readVerifiedContextualLearning(token),null,boundary+' observed drift is sticky');
  assert.deepEqual(learnVerifiedContextualTranslations([],[token]),[]);
 }
});

test('unverified candidate can learn only its independently re-proven current context even with no named whole document scope',async()=>{
 const x=fixture({edition:'e'.repeat(64)});x.input.context.automaticMemoryScope=null;x.input.context.documentScope=null;
 x.rows[x.index]=Object.freeze({...x.rows[x.index],disposition:'not-verified'});
 assert.equal(await sealTranslationAssociationPage(x),true);
 const relation={doc:x.doc,entry:x.entry,page:1,ordinal:x.index,source,target};
 assert.equal(translationAssociationProposalCurrent(relation),false);assert.equal(translationAssociationContextualLearningCurrent(relation),false);
 assert.equal(currentContextualLearningRows(x.doc,x.entry,1).length,1);
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
 const stored=readAutomaticMemory(serializeAutomaticMemory(learnVerifiedContextualTranslations([],[token])));assert.equal(stored.length,1);
 const wrong=fixture({note:'Different surrounding instruction',edition:'f'.repeat(64)});wrong.input.context.automaticMemoryScope=null;wrong.input.context.documentScope=null;
 assert.equal(await lookupVerifiedContextualMemory(stored,wrong.input),null);
 const invalid=fixture({edition:'e'.repeat(64)});invalid.input.context.automaticMemoryScope=null;invalid.input.context.documentScope=null;
 const guessed='使用高纖無塵布可以大幅增加設備速度。';invalid.entry.result[invalid.index]=guessed;invalid.rows[invalid.index]=Object.freeze({...invalid.rows[invalid.index],target:guessed,disposition:'not-verified'});
 assert.equal(await sealTranslationAssociationPage(invalid),true);assert.equal(await prepareVerifiedContextualLearning(invalid.input,{entry:invalid.entry,target:guessed}),null);
 x.entry.result[x.index]='其他';assert.equal(readVerifiedContextualLearning(token),null);x.entry.result[x.index]=target;assert.equal(readVerifiedContextualLearning(token),null);
});

test('verified Taiwan technical label uses durable contextual CAS despite short two-word source; another current context must not replay',async()=>{
 const sourceText='Spin coating',targetText='旋轉塗佈',note='Photoresist coating on the wafer substrate';
 const x=fixture({sourceText,targetText,note});assert.equal(await verifySavedProcedure(sourceText,targetText,x.input.terms,x.input.context),true);
 assert.equal(await sealTranslationAssociationPage(x),true);assert.equal(readTranslationAssociationEvidence(x.doc,[x.entry])[0].rows[x.index].state,'verified-current-relation');
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target:targetText});assert.ok(token);const rows=learnVerifiedContextualTranslations([],[token,token]);assert.equal(rows.length,1);
 const stored=readAutomaticMemory(serializeAutomaticMemory(rows));const reopened=fixture({sourceText,targetText,note,edition:'d'.repeat(64)});
 const hit=await lookupVerifiedContextualMemory(stored,reopened.input);assert.equal(hit?.text,targetText);assert.ok(hit?.current());
 const wrong=fixture({sourceText,targetText,note:'Marketing campaign'});assert.equal(await lookupVerifiedContextualMemory(stored,wrong.input),null);assert.equal(await prepareVerifiedContextualLearning(wrong.input,{entry:wrong.entry,target:targetText}),null);
 const override=fixture({sourceText,targetText,note});override.input.terms.set('spin coating','使用者自訂');assert.equal(await lookupVerifiedContextualMemory(stored,override.input),null);
 reopened.input.unit.text='changed';assert.equal(hit.current(),false);reopened.input.unit.text=sourceText;assert.equal(hit.current(),false);
});

test('actual owner worker verifies and journals complete source before unresolved sibling; same page seal never repeats the proof',async()=>{
 const {readFile}=await import('node:fs/promises'),{runOrderedMozillaOwners}=await import('../src/mozilla-owner-batch.mjs'),{sealImmediateTranslationAssociationOwner,readImmediateTranslationAssociationOwner}=await import('../src/translation-time-association.mjs'),{canonicalMiraWipeReading}=await import('../src/approved-domain-relations.mjs'),{guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{createLiveReaderLedger}=await import('../src/live-reader-coverage.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),x=fixture(),{doc,section,index,input}=x,u=input.unit,job={doc,profile:input.profile,sections:[]},a=app.indexOf('async function collectImmediateContextualOwner('),b=app.indexOf('function pendingAssociationStorage()',a),c=app.indexOf('async function completeIndependentOwner(d)'),d=app.indexOf('return {units:s.units,revision,resolveDraft,completeIndependentOwner',c),workSource=app.match(/const work=async\(\{index,u\},lane\)=>[^\n]+/u)?.[0];assert.ok(a>=0&&b>a&&c>=0&&d>c&&workSource);
 const disk=new Map(),storage={get length(){return disk.size;},key:i=>[...disk.keys()][i]??null,getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)},queues=new WeakMap(),tokens=new WeakMap();
 const semanticNotes=[];let compared=0,verified=0,release,stalled=new Promise(r=>{release=r;}),done,produced=new Promise(r=>{done=r;});const signal=new AbortController().signal,ledger=createLiveReaderLedger(doc,x.revision,{maintenance:true});assert.ok(ledger);
 const bindings={contextualLearningEnabled:()=>true,automaticMemoryBasis:{},readImmediateTranslationAssociationOwner,prepareVerifiedContextualLearning,retainPendingVerifiedAssociation,pendingAssociationStorage:()=>storage,immediateContextualTokens:tokens,contextualLearningQueues:queues};
 const collector=new Function(...Object.keys(bindings),app.slice(a,b)+'return collectImmediateContextualOwner;')(...Object.values(bindings));
 const completeBindings={focus:false,syntheticPublic:false,s:section,index:0,coverageDoc:doc,alternatePageContext:input.sourceProof,batchCurrent:()=>true,selectionCurrent:()=>true,batchOverridden:()=>false,canonicalMiraWipeReading,projectRequiredTerminology,terms:input.terms,guardDomainSenseDraft,signal,cancelled:false,pairCommitCurrent:()=>true,sealImmediateTranslationAssociationOwner,readImmediateTranslationAssociationOwner,coverageRevision:()=>x.revision,verifySavedProcedure:async(...args)=>{verified++;return verifySavedProcedure(...args);},renderContext:input.context,liveReader:(_j,o)=>{compared++;assert.ok([0,index].includes(o.row[1]));assert.equal(ledger.row(...o.row,x.revision),true);},j:job,noteImmediateSemanticComparison:(_j,row)=>semanticNotes.push(row),collectImmediateContextualOwner:async(...args)=>{const result=await collector(...args);done(result);return result;}};
 const completeIndependentOwner=new Function(...Object.keys(completeBindings),app.slice(c,d)+'return completeIndependentOwner;')(...Object.values(completeBindings));
 const first=section.units[0],good={u,a:{text:target,verifiedProcedure:true,review:false,caution:false},remembered:null,builtinText:null,autoHit:null},held={u:first,a:{text:first.text,untranslated:true},remembered:null,builtinText:null,autoHit:null};
 const plans=[{units:section.units,resolveDraft:async unit=>unit===first?(await stalled,held):good,completeIndependentOwner}];const failures=[];const work=new Function('plans','first','signal','cancelled','recordOrdinaryBodyFailure','j','bodyAttemptDoc','updateBodyProgress',workSource+'\nreturn work;')(plans,0,signal,false,(_j,f)=>failures.push(f),job,doc,()=>{});
 let finished=false;const result=runOrderedMozillaOwners([{index:0,u:first},{index:0,u}],work,{signal,width:2}).then(r=>{finished=true;return r;});
 try{
  assert.equal(await produced,true);assert.equal(finished,false);assert.equal(compared,1);assert.equal(verified,1);assert.equal(pendingVerifiedAssociationCount(storage),1);
  assert.equal(job.sections.length,0);assert.equal(queues.has(job),false);assert.ok(tokens.get(job).get(u).token);assert.equal((await reprovePendingVerifiedContextualProposal(storage,[],fixture({edition:'e'.repeat(64)}).input))?.text,target);
  assert.equal(await reprovePendingVerifiedContextualProposal(storage,[],fixture({note:'Foreign context'}).input),null);
  assert.equal(await prepareVerifiedContextualLearning(input,{target,immediateOwnerReceipt:{}}),null);
  release();const resolved=await result;assert.equal(finished,true);assert.equal(resolved[0].u,held.u);assert.equal(compared,2);assert.ok(resolved[1].immediateOwnerReceipt);assert.equal(semanticNotes.length,1);assert.equal(semanticNotes[0].journaled,true);
  x.rows[index]=Object.freeze({...x.rows[index],immediateOwnerReceipt:resolved[1].immediateOwnerReceipt});
  assert.equal(await sealTranslationAssociationPage({...x,verify:async()=>{verified++;throw Error('must not repeat exact source verification');}}),true);
  assert.equal(verified,1);assert.deepEqual(failures,[]);assert.equal(readTranslationAssociationEvidence(doc,[x.entry])[0].rows[index].state,'verified-current-relation');
  const earlyToken=tokens.get(job).get(u).token,memory=learnVerifiedContextualTranslations([],[earlyToken]);assert.equal(memory.length,1);assert.ok(await clearResolvedPendingVerifiedAssociation(storage,memory,earlyToken));assert.equal(pendingVerifiedAssociationCount(storage),0);
  u.text='changed';assert.equal(readImmediateTranslationAssociationOwner(resolved[1].immediateOwnerReceipt,{doc,page:1,ordinal:index,unit:u,source,target}),null);
  assert.equal(readVerifiedContextualLearning(earlyToken),null);u.text=source;assert.equal(readVerifiedContextualLearning(earlyToken),null);
 }finally{release();await result;}
});

test('current paragraph revision tracks exact contextual member and whole candidate keys without revoking unrelated learned rows',async()=>{
 const x=fixture(),{contextualParagraphRevisionKeys}=await import('../src/verified-contextual-memory.mjs'),{captureAutomaticMemberMemory}=await import('../src/automatic-translation-memory.mjs');
 assert.equal(await sealTranslationAssociationPage(x),true);
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
 const learned=learnVerifiedContextualTranslations([],[token]);assert.equal(learned.length,1);
 const contextualParagraph={doc:x.doc,page:1,ordinals:[x.index],source,profile:x.input.profile,terms:x.input.terms,context:x.input.context};
 const keys=await contextualParagraphRevisionKeys(contextualParagraph);assert.ok(keys.includes(learned[0].key));
 const current=await captureAutomaticMemberMemory([],x.input.context.automaticMemoryScope,[source],{contextualParagraph});
 assert.equal(current([{key:'b'.repeat(64),translation:'無關內容'}]),true);
 assert.equal(current(learned),false);
 const same=await captureAutomaticMemberMemory(learned,x.input.context.automaticMemoryScope,[source],{contextualParagraph});
 assert.equal(same([...learned,{key:'b'.repeat(64),translation:'無關內容'}]),true);
 assert.equal(same([{key:learned[0].key,blocked:true}]),false);
 assert.equal(same([{key:learned[0].key,translation:'不同譯文'}]),false);
});

// Real storage failure, not a chosen count or translated paragraph length,
// determines whether durable recovery is possible. The untrusted candidates
// still require exact digests and independent current source verification.
test('verified recovery intents remain durable beyond former pending-count and target-size limits',async()=>{
 const x=fixture();assert.equal(await sealTranslationAssociationPage(x),true);
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
 const prefix='paperflow.verified-association-pending.v1:',disk=new Map();
 const storage={get length(){return disk.size;},key:i=>[...disk.keys()][i]??null,getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
 for(let i=0;i<5000;i++)disk.set(prefix+i.toString(16).padStart(64,'0')+':'+ 'a'.repeat(64),'{}');
 assert.equal(await retainPendingVerifiedAssociation(storage,token),true);assert.equal(pendingVerifiedAssociationCount(storage),5001);
 const long='本段是待核對的完整技術描述。'.repeat(70),key='e'.repeat(64),targetSHA=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(long))),n=>n.toString(16).padStart(2,'0')).join('');
 storage.setItem(prefix+key+':'+targetSHA,JSON.stringify({target:long}));
 const [candidate]=await readPendingVerifiedAssociationCandidates(storage,key);assert.equal(candidate?.text,long);assert.equal(candidate.current(),true);
 storage.setItem(prefix+key+':'+targetSHA,JSON.stringify({target:long+'改'}));assert.equal(candidate.current(),false);assert.deepEqual(await readPendingVerifiedAssociationCandidates(storage,key),[]);
 const rows=[{key,translation:long}];assert.deepEqual(readAutomaticMemory(serializeAutomaticMemory(rows)),rows);
 storage.setItem=()=>{throw new Error('QuotaExceededError');};
 const other=fixture({sourceText:'Once the etch is complete, transfer the wafers back into the cassette.',targetText:'蝕刻完成後，將這些晶圓移回晶圓盒。',edition:'d'.repeat(64)});assert.equal(await sealTranslationAssociationPage(other),true);const otherToken=await prepareVerifiedContextualLearning(other.input,{entry:other.entry,target:other.entry.result[other.index]});assert.ok(otherToken);assert.equal(await retainPendingVerifiedAssociation(storage,otherToken),false);
});

import {createLocalNativeActionSnapshot,localNativeActionKey} from '../src/local-native-action-format.mjs';
import {configureLocalNativeActionInventory,captureLocalNativeActionInventory,captureLocalNativeRequestScope} from '../src/local-native-action-source.mjs';
import {createTrainedMozillaNativeSession} from '../src/trained-mozilla-native-session.mjs';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
import {rememberCorrection,serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';

test('actual verified page CAS updates native decoder decision inventory before generation; scoped explicit replacement, revocation and portable migration',async()=>{
 const x=fixture(),y=fixture({edition:'b'.repeat(64),note:'Chamber preventive maintenance procedure'});assert.equal(await sealTranslationAssociationPage(x),true);assert.equal(await sealTranslationAssociationPage(y),true);
 const tx=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target}),ty=await prepareVerifiedContextualLearning(y.input,{entry:y.entry,target});
 assert.ok(tx&&ty);const rx=readVerifiedContextualLearning(tx),ry=readVerifiedContextualLearning(ty),owner=rx.nativeAction;
 assert.ok(owner);assert.notEqual(localNativeActionKey(owner),localNativeActionKey(ry.nativeAction));
 const learned=learnVerifiedContextualTranslations([],[tx,ty]);assert.equal(learned.length,2);assert.equal(learned.every(r=>r.nativeActions?.length===1),true);
 let stored;const move=async update=>{if(update){const next=update(stored);if(next!==undefined)stored=structuredClone(next);}return structuredClone(stored);};
 const vm=createDurableMemory({move,seed:()=>({automatic:'',corrections:'',glossary:''}),validate:x=>x});
 await vm.start();const bytes=serializeAutomaticMemory(learned),readback=await vm.save({automatic:bytes},{expected:{automatic:''}});assert.equal(readback.data.automatic,bytes);
 let automatic=readAutomaticMemory(readback.data.automatic),corrections=[];
 configureLocalNativeActionInventory(()=>({automatic,corrections}));
 const provenance=q=>({area:'body',source:q.input.unit,context:{...q.input.context,nativeActiveTerms:q.input.terms}});
 const provenanceX=provenance(x),provenanceY=provenance(y),scope=(q,inventory)=>({localInventoryRevision:inventory.revision,localNativeAction:captureLocalNativeRequestScope(source,q,inventory)});
 const old=target,changed='MiraWIPES® 高纖無塵布是減少缺陷及改善機台復機的關鍵步驟。';
 const surfaces=[old,changed].map(t=>t.normalize('NFKC').replace(/\s+/gu,' ').trim()),idsFor=t=>surfaces.indexOf(t)+70;
 let decoderCalls=0,ordinaryCalls=0;
 const native={ids:[4],spans:[{id:4,start:0,end:new TextEncoder().encode(source).length}]};
 const model={encodeNativeSourceSpans:()=>native,encodeNativeTarget:t=>[idsFor(t)],decodeNativeTarget:ids=>surfaces[ids[0]-70],
  translateNativeSourceActions(s,plans){decoderCalls+=s.length;return plans.map(p=>{assert.equal(p.slots.length,1);assert.equal(p.slots[0].targetTokenVariants.length,1);const ids=p.slots[0].targetTokenVariants[0];assert.deepEqual(p.slots[0].sourceTokenIndices,[0]);return {complete:true,candidateCoverage:true,targetIds:[...ids,0],neuralSteps:1,traces:[{actionIndex:0,begin:0,end:ids.length}]};});}};
 const index={schema:'trained-mozilla-product-native-ref-index-v1',negativeChoicesEncoded:0,final35Unused:true,sourceCorpusSHA:'test',directExactSourceMap:{},standaloneApprovedTermContextActions:[],v16ContextualPositiveActions:[],v16EscContextWitnesses:[]},session=createTrainedMozillaNativeSession({model,index,ordinary:()=>{ordinaryCalls++;throw Error('native known source must not fall through');}});
 try{
  const first=captureLocalNativeActionInventory();assert.equal(session.installLocalNativeActions(first),first.revision);
  const firstScope=scope(provenanceX,first),firstResult=await session.translate(source,firstScope);assert.equal(firstResult.targetRef.kind,'local-approved-native');assert.equal(resolveTrainedMozillaResult(source,firstResult,firstScope),old);
  const otherScope=scope(provenanceY,first);assert.ok(otherScope.localNativeAction);assert.equal(resolveTrainedMozillaResult(source,await session.translate(source,otherScope),otherScope),old);
  // Approval, not another guessed candidate, replaces the exact owner in
  // the same existing canonical correction CAS and gives no stale choices.
  corrections=rememberCorrection([],{scope:'fab:document-'+x.doc.fileDigest,source,translation:changed,nativeActions:[owner]});
  const correctedBytes=serializeCorrections(corrections),corrected=await vm.save({corrections:correctedBytes},{expected:{automatic:bytes,corrections:''}});corrections=readCorrections(corrected.data.corrections);
  const second=captureLocalNativeActionInventory();assert.notEqual(second.revision,first.revision);session.installLocalNativeActions(second);
  const calls=decoderCalls;await assert.rejects(session.translate(source,firstScope),e=>e.reason==='local-native-inventory-stale');assert.equal(decoderCalls,calls);
  assert.throws(()=>resolveTrainedMozillaResult(source,firstResult,firstScope),/revision mismatch/);
  const secondScope=scope(provenanceX,second),replace=await session.translate(source,secondScope);assert.equal(resolveTrainedMozillaResult(source,replace,secondScope),changed);
  const sameTermOtherScope=scope(provenanceY,second);assert.equal(resolveTrainedMozillaResult(source,await session.translate(source,sameTermOtherScope),sameTermOtherScope),old);
  assert.equal(ordinaryCalls,0);
  // Transfer preserves old source proof metadata but is dormant until this
  // device independently re-proves current native ownership/target.
  let other;const move2=async update=>{if(update){const next=update(other);if(next!==undefined)other=structuredClone(next);}return structuredClone(other);};
  const recipient=createDurableMemory({move:move2,seed:()=>({automatic:'',corrections:'',glossary:''}),validate:x=>x});await recipient.start();
  const portable=await vm.exportPortable(),imported=await recipient.importPortable(portable);const transferred=readAutomaticMemory(imported.record.data.automatic);
  assert.ok(transferred.every(r=>!r.nativeActions&&r.pendingNativeActions?.length));
  const again=learnVerifiedContextualTranslations(transferred,[tx]);assert.ok(again.find(r=>r.key===rx.key).nativeActions?.length);assert.ok(!again.find(r=>r.key===rx.key).pendingNativeActions);
  // Exact source conflict cannot return either old automatic option or
  // frozen model option; unrelated same spelling owner remains intact.
  corrections=[];automatic=automatic.map(r=>r.key===rx.key?{key:r.key,blocked:true,nativeActions:r.nativeActions}:r);
  const revoked=captureLocalNativeActionInventory();session.installLocalNativeActions(revoked);
  const before=decoderCalls;await assert.rejects(session.translate(source,scope(provenanceX,revoked)),e=>e.reason==='local-native-source-conflicting-approved-meaning');assert.equal(decoderCalls,before);
  assert.equal(resolveTrainedMozillaResult(source,await session.translate(source,scope(provenanceY,revoked)),scope(provenanceY,revoked)),old);
 }finally{configureLocalNativeActionInventory(()=>({automatic:[],corrections:[]}));}
});

test('full current contextual revision key includes long source and large exact owner group without weakening scope identity',async()=>{
 const {contextualParagraphRevisionKeys}=await import('../src/verified-contextual-memory.mjs');
 const long='Inspect the current component and preserve the original procedure context. '.repeat(1100);
 const x=fixture({sourceText:long}),i=x.index;
 const sourceArgs={doc:x.doc,page:1,ordinals:[i],source:long,profile:x.input.profile,terms:x.input.terms,context:x.input.context};
 const keys=await contextualParagraphRevisionKeys(sourceArgs);assert.equal(keys.length,2);assert.ok(keys.every(k=>/^[a-f0-9]{64}$/u.test(k)));
 const units=x.section.units;for(let n=0;n<23;n++){const s='Preserve the current native owner segment '+String.fromCharCode(65+n)+'.';units.push({orig:s,text:s});}
 const lines=units.map(u=>u.orig),ctx={...x.input.context,nativePageLines:lines,nativeDocumentLines:lines,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(lines)};
 const ordinals=Array.from({length:24},(_,n)=>i+n),group=ordinals.map(n=>lines[n]).join(' ');
 const args={...sourceArgs,context:ctx,source:group,ordinals};
 const complete=await contextualParagraphRevisionKeys(args);
 assert.equal(complete.length,25,'every exact member and the full 24-member context key stay active');
 assert.equal((await contextualParagraphRevisionKeys({...args,ordinals:ordinals.filter((_,n)=>n!==5)})).length,0);
 assert.equal((await contextualParagraphRevisionKeys({...args,context:{...ctx,documentDigest:'e'.repeat(64)}})).length,0);
});

test('actual deterministic approved source continues to learn and reload with long current neighboring context',async()=>{
 const note='Preventive maintenance procedure with intact current source context. '.repeat(4500);
 const x=fixture({note});assert.ok(await sealTranslationAssociationPage(x));
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target});assert.ok(token);
 const stored=readAutomaticMemory(serializeAutomaticMemory(learnVerifiedContextualTranslations([],[token])));
 assert.equal(stored.length,1);
 const current=fixture({note}),hit=await lookupVerifiedContextualMemory(stored,current.input);
 assert.equal(hit?.text,target);assert.ok(hit.current());
 current.section.units[current.index-1].orig+='changed';
 assert.equal(hit.current(),false);
 assert.equal(await lookupVerifiedContextualMemory(stored,fixture({note:note+' foreign'}).input),null);
});

test('actual current native owner with a complete three-word instruction and no stop punctuation enters contextual durable association without weakening role/neighbor proof',async()=>{
 const sourceText='Load the wafer',targetText='裝載晶圓（wafer）。',local=(note)=>{const x=fixture({sourceText,targetText,...(note?{note}:{})});x.input.context.automaticMemoryScope=null;return x;},x=local();
 assert.ok(await sealTranslationAssociationPage(x));
 const token=await prepareVerifiedContextualLearning(x.input,{entry:x.entry,target:targetText});assert.ok(token);
 const memory=readAutomaticMemory(serializeAutomaticMemory(learnVerifiedContextualTranslations([],[token])));
 assert.equal(memory.length,1);
 const lookup=await lookupVerifiedContextualMemory(memory,local().input);assert.equal(lookup?.text,targetText);
 const foreign=local('Unrelated native operating context');
 assert.equal(await lookupVerifiedContextualMemory(memory,foreign.input),null);
});
