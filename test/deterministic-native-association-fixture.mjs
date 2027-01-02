import {prepareAcceptedNativeBodyPage} from '../src/reviewed-accepted-page-associations.mjs';
import {acceptsProtectedReading} from './deterministic-protected-meaning.mjs';
// Actual original source -> existing app admission -> memory CAS and separate
// readback on a test-only in-memory storage owner. No browser or real storage.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {bindNativeItemOwnershipDocument,nativeTypedRoleOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {parseGlossary,renderText,verifyAutomaticRelation,verifySavedProcedure} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {isOfficeSourceDocument} from '../src/office-source.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import * as memory from '../src/automatic-translation-memory.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,translationAssociationProposalsCurrent} from '../src/translation-time-association.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {lookupVerifiedContextualMemory} from '../src/verified-contextual-memory.mjs';
import {readNativeTypedRole} from '../src/native-typed-role-source.mjs';
import {prepareNativeTypedOccurrence,readNativeTypedOccurrence,lookupNativeTypedOccurrence} from '../src/native-typed-occurrence-memory.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyDeterministicNativeAssociations(doc,selected,reopen){
 doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('function maintenanceRenderingContext('),end=app.indexOf('\nglobalThis.pdfjsWorker',start);
 const maintenanceRenderingContext=new Function('maintenanceContext','automaticRenderingScope','documentMaintenanceFor',app.slice(start,end)+'return maintenanceRenderingContext;')(maintenanceContext,memory.automaticRenderingScope,d=>Boolean(d.renderComparison)&&maintenanceContext(d.sections.slice(0,2).flatMap(p=>p.units.map(u=>u.text))));
 const learnStart=app.indexOf('async function learnFinishedJob('),learnEnd=app.indexOf('async function runBatch(',learnStart);assert.ok(learnStart>=0&&learnEnd>learnStart);
 const offerStart=app.indexOf('if(!isOfficeSourceDocument(j.doc)&&a.verifiedProcedure===true&&!a.pageBoundRecovery&&!a.review&&!a.issue&&remembered===null'),offerEnd=app.indexOf('\n          }',offerStart);assert.ok(offerStart>=0&&offerEnd>offerStart);
 const offer=new Function('a','u','j','i','lines','memoryOption','offerAutomaticProposal','newAutomaticBatchProposals','isOfficeSourceDocument','const remembered=null,builtinText=null,autoHit=null;'+app.slice(offerStart,offerEnd));
 const profile=detectDocumentProfile(doc.sections),scope=memory.detectAutomaticMemoryScopeForDocument(doc,profile),baseline=parseGlossary(defaultTerms(profile)),catalog=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest),resolution=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue:catalog,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)}),terms=resolution.terms;
 const chamber=detectDocumentChamber(doc.sections,profile)?.scope??null,feed=cassetteFeedProcedureContext(doc.sections,verifiedPublicSource(doc.fileDigest)),revision=['test actual source revision'],whole=captureDocumentSourceContext(doc);assert.ok(whole);
 const output=doc.sections.map(s=>({lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(()=>true)})),job={doc,sections:output,autoProposals:memory.newAutomaticBatchProposals(),automaticScope:scope,profile,docConsumables:catalog,glossary:'test',cassetteFeedContext:feed},memoryOption={checkbox:{checked:true}},sourceConflictFor=(source)=>catalogConflict(source,catalog)??scopedLexicalConflict(source,resolution);
 let generic=0,typed=0,provider=0,held=0,sourceOnly=0,negatives=0,reopenedHits=0;
 const selectedRows=[];
 for(const section of doc.sections){
  const local=selected.filter(r=>r[1]===section.p);if(!local.length)continue;
  const page=section.p-1,context=maintenanceRenderingContext(doc,page,chamber,undefined,feed,scope),entry=output[page],token=captureImageCoverageContext(doc,section.p,revision,whole);assert.ok(token);
  const dispositions=entry.lines.map(()=> 'not-verified');
  for(const [,,ordinal,sourceSHA,targetSHA] of local){
   const i=ordinal-1,u=section.units[i];assert.equal(H(u.text),sourceSHA);assert.equal(Boolean(sourceConflictFor(u.text)),false);
   const a=await renderText(u.text,terms,()=>{provider++;throw Error('unexpected provider')},context);
   assert.ok(acceptsProtectedReading(sourceSHA,a.text,targetSHA),'source-bound operational meaning or previously approved wording');const exactOnly=a.sourceOnlyCandidate===true&&a.positiveApprovedSense==='exact-source-origin';
   if(exactOnly){assert.equal(a.verifiedProcedure,false);let allowed=true;const proof=prepareAcceptedNativeBodyPage({doc,section,terms,context,current:()=>allowed,blocked:()=>false,ordinals:[i]}).get(u);assert.ok(proof?.current());assert.equal(proof.text,a.text);assert.equal(printedNumericInvariant(u.text,a.text).exact,true);assert.deepEqual(translationIssues(u.text,a.text,true),[]);
    allowed=false;assert.equal(proof.current(),false);allowed=true;assert.equal(proof.current(),false);negatives++;
    assert.equal(await verifySavedProcedure(u.text,a.text,terms,context),false);assert.equal(await verifyAutomaticRelation(u.text,a.text,terms,context),false);
    assert.equal(prepareAcceptedNativeBodyPage({doc,section,terms,context,current:()=>true,blocked:()=>true,ordinals:[i]}).get(u),undefined);negatives++;sourceOnly++;
   }else assert.equal(a.verifiedProcedure,true);
   assert.equal(!!a.untranslated,false);assert.equal(!!a.review,false);assert.equal(!!a.issue,false);
   entry.result[i]=a.text;entry.unresolved[i]=false;dispositions[i]=exactOnly?'source-only':'verified-current-relation';
   offer(a,u,job,page,Array(i),memoryOption,memory.offerAutomaticProposal,memory.newAutomaticBatchProposals,isOfficeSourceDocument);
   const eligible=memory.automaticReuseSourceEligible(scope,u.text)&&await verifyAutomaticRelation(u.text,a.text,terms,context);
   const role=readNativeTypedRole(u.text),owner=role&&nativeTypedRoleOwnershipForDocument(doc,section.p,i);
   if(exactOnly){assert.equal(eligible,false);}else if(eligible)generic++;else if(owner){typed++;assert.equal(role.target,a.text);}else held++;
   selectedRows.push({page,ordinal:i,u,target:a.text,eligible,typed:Boolean(!exactOnly&&!eligible&&owner),exactOnly,context,token});
  }
  const rows=section.units.map((unit,i)=>Object.freeze({unit,source:entry.lines[i],target:entry.result[i],disposition:dispositions[i]}));
  assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:(s,t,ordinal)=>verifySavedProcedure(s,t,terms,{...context,sourceOrdinal:ordinal})}),true);
 }
 const evidence=readTranslationAssociationEvidence(doc,output);
 for(const r of selectedRows)assert.equal(evidence.find(e=>e.page===r.page+1)?.rows[r.ordinal]?.state,r.exactOnly?'source-only':'verified-current-relation');
 let disk,updates=0;
 const move=async f=>{if(f){const next=f(structuredClone(disk));if(next!==undefined){disk=structuredClone(next);updates++;}}return structuredClone(disk);};
 const instance=()=>createDurableMemory({move,seed:()=>({automatic:memory.serializeAutomaticMemory([]),corrections:'[]',glossary:'test'}),validate:o=>o});
 const vettedMemory=instance();const before=await vettedMemory.start(),corrections=[];
 const flushStart=app.indexOf('async function flushCommittedContextualPages('),flushEnd=app.indexOf('async function finalizeIncrementalGenericCompletion(',flushStart);assert.ok(flushStart>=0&&flushEnd>flushStart);
 const contextualFlushes=new WeakMap(),contextualLearningQueues=new WeakMap();
 const flushCommittedContextualPages=new Function('contextualFlushes','contextualLearningQueues',app.slice(flushStart,flushEnd)+'return flushCommittedContextualPages;')(contextualFlushes,contextualLearningQueues);
 const env={flushCommittedContextualPages,readNativeTypedRole,automaticReuseSourceEligible:memory.automaticReuseSourceEligible,fullSopOffline:false,memoryOption,readyDocument:()=>true,cancelled:false,$:()=>({checked:false}),memoryNeedsRetry:false,jobs:[job],memoryScopeFor:()=>profile,memoryEpoch:0,automaticMemory:[],automaticMemoryStoredBytes:before.data.automatic,automaticMemoryBasis:{corrections:'[]',glossary:'test'},termsFor:()=>terms,activeGlossary:()=>job.glossary,corrections,serializeCorrections:JSON.stringify,sourceConflictFor,findScopedCorrection:()=>null,captureAutomaticSourceGraph:memory.captureAutomaticSourceGraph,translationAssociationProposalsCurrent,learnFinishedTranslations:memory.learnFinishedTranslations,learnNativeTypedOccurrenceTranslations:memory.learnNativeTypedOccurrenceTranslations,verifyAutomaticRelation,maintenanceRenderingContext,chamberScopeFor:()=>chamber,serializeAutomaticMemory:memory.serializeAutomaticMemory,vettedMemory,queueFolderBackup:()=>{},refreshMemory:()=>{},captureDocumentSourceContext,captureImageCoverageContext,coverageRevision:()=>revision,reviewedMemoryOverride:()=>false,fileCorrectionScope:()=>profile+':test',scopeFor:()=>profile,prepareNativeTypedOccurrence,readNativeTypedOccurrence};
 const learn=new Function(...Object.keys(env),app.slice(learnStart,learnEnd)+'return learnFinishedJob;')(...Object.values(env));
 await learn(job);const readback=await instance().start(),stored=memory.readAutomaticMemory(readback.data.automatic);
 assert.equal(stored.length,generic+typed);assert.equal(updates,generic+typed?2:1);
 // An approved exact-source reading is not itself a durable proposal.
 // If no generic proposal or typed candidate even reaches admission, the
 // correct early stage is not-eligible, not a hypothetical failed write.
 const candidateRows=selectedRows.filter(r=>{const role=readNativeTypedRole(r.u.text);return role&&!memory.automaticReuseSourceEligible(scope,r.u.text)&&role.target===r.target;});
 if(!generic&&!typed&&!job.autoProposals.rows.length&&!candidateRows.length){
  assert.ok(selectedRows.length>0&&selectedRows.every(r=>r.exactOnly&&!r.eligible&&!r.typed));
  assert.equal(job.associationBatchState,'not-eligible');assert.equal(stored.length,0);assert.equal(updates,1,'only initial seed; no association write');
 }else assert.equal(job.associationBatchState,generic+typed?'readback-confirmed':'no-current-proposals');
 for(const r of selectedRows){
  if(r.exactOnly){assert.equal(await memory.getAutomaticTranslation(stored,scope,r.u.text,()=>true,memory.captureAutomaticSourceGraph(doc,scope)),null);const actual=readNativeTypedRole(r.u.text)?await prepareNativeTypedOccurrence({doc,page:r.page+1,unit:r.u,profile,terms,context:r.context,sourceContext:r.token,readRevision:()=>revision,current:()=>true,blocked:()=>false}):null;assert.equal(actual&&lookupNativeTypedOccurrence(stored,actual),null);}
  if(r.eligible)assert.equal(await memory.getAutomaticTranslation(stored,scope,r.u.text,(s,t)=>verifyAutomaticRelation(s,t,terms,r.context),memory.captureAutomaticSourceGraph(doc,scope)),r.target);
  if(r.typed){
   let blocked=false;
   const args={doc,page:r.page+1,unit:r.u,profile,terms,context:r.context,sourceContext:r.token,readRevision:()=>revision,current:()=>true,blocked:()=>blocked};
   const proof=await prepareNativeTypedOccurrence(args);assert.ok(proof);
   assert.equal(lookupNativeTypedOccurrence(stored,proof)?.text,r.target);
   assert.equal(await memory.getAutomaticTranslation(stored,scope,r.u.text,()=>true,memory.captureAutomaticSourceGraph(doc,scope)),null);
   blocked=true;assert.equal(lookupNativeTypedOccurrence(stored,proof),null);blocked=false;assert.equal(lookupNativeTypedOccurrence(stored,proof),null);negatives++;
   assert.equal(await prepareNativeTypedOccurrence({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),null);negatives++;
   assert.equal(await prepareNativeTypedOccurrence({...args,blocked:()=>true}),null);negatives++;
   const current=await prepareNativeTypedOccurrence(args);assert.ok(current);const box=r.u.boxes[0],x=box.x;box.x+=1;assert.equal(lookupNativeTypedOccurrence(stored,current),null);box.x=x;assert.equal(lookupNativeTypedOccurrence(stored,current),null);negatives++;
  }
 }
 // Independent original re-open: new PDF.js native object graph/font aliases,
 // same immutable edition and selected physical membership. Execute the real
 // pre-provider app lookup, not a stored hash surrogate.
 if(typed){
  const reopened=await reopen();assert.notEqual(reopened,doc);reopened.nativeSourceItemAt=bindNativeItemOwnershipDocument(reopened.sections,reopened.fileDigest);
  const freshWhole=captureDocumentSourceContext(reopened),freshRevision=['reopened exact source'];assert.ok(freshWhole);
  const helperStart=app.indexOf('async function currentAutomaticHit('),helperEnd=app.indexOf('// Select only exact current native paragraph runs',helperStart);assert.ok(helperStart>=0&&helperEnd>helperStart);
  for(const r of selectedRows.filter(x=>x.typed)){
   const s=reopened.sections[r.page],u=s.units[r.ordinal],context=maintenanceRenderingContext(reopened,r.page,chamber,undefined,feed,scope);
   const sourceContext=captureImageCoverageContext(reopened,r.page+1,freshRevision,freshWhole);assert.ok(sourceContext);
   const args={memoryOption,automaticMemory:stored,automaticReuseSourceEligible:memory.automaticReuseSourceEligible,j:{doc:reopened,automaticScope:scope,profile},findScopedCorrection:()=>null,correctionSnapshot:[],scope:profile,exactScope:profile+':test',syntheticPublic:false,readNativeTypedRole,batchOverridden:()=>false,serializeAutomaticMemory:memory.serializeAutomaticMemory,batchCurrent:()=>true,nativeSelectionEpoch:0,batchSelectionEpoch:0,prepareNativeTypedOccurrence,lookupNativeTypedOccurrence,lookupVerifiedContextualMemory,coverageDoc:reopened,s,terms,renderContext:context,alternatePageContext:sourceContext,coverageRevision:()=>freshRevision};
   const selectionDeclaration=app.match(/const selectionCurrent=\(\)=>multi\?jobs\.includes\(j\)&&j\.doc===bodyDocument:nativeSelectionEpoch===batchSelectionEpoch;/u)?.[0];assert.ok(selectionDeclaration);
   let selectionEpoch=0;const selection=new Function('multi','jobs','j','bodyDocument','batchSelectionEpoch','readEpoch',selectionDeclaration.replace('nativeSelectionEpoch===','readEpoch()===')+'return selectionCurrent;');
   args.selectionCurrent=selection(false,[args.j],args.j,reopened,0,()=>selectionEpoch);
   assert.ok(args.selectionCurrent());selectionEpoch++;assert.equal(args.selectionCurrent(),false);selectionEpoch=0;
   const batchSelection=selection(true,[args.j],args.j,reopened,99,()=>selectionEpoch);assert.equal(batchSelection(),true);
   args.j.doc=doc;assert.equal(batchSelection(),false);args.j.doc=reopened;
   const lookup=new Function(...Object.keys(args),app.slice(helperStart,helperEnd)+'return currentAutomaticHit;')(...Object.values(args));
   const hit=await lookup(u);assert.equal(hit?.text,r.target);assert.equal(hit.current(),true);reopenedHits++;
   freshRevision[0]='changed';assert.equal(hit.current(),false);freshRevision[0]='reopened exact source';assert.equal(hit.current(),false);negatives++;
  }
 }
 // A duplicate actual batch never performs a new durable write.
 await learn(job);const again=await instance().start();assert.equal(again.data.automatic,readback.data.automatic);assert.equal(again.revision,readback.revision);assert.equal(updates,generic+typed?2:1);
 assert.equal(provider,0);return {generic,typed,held,sourceOnly,negatives,provider,observed:selectedRows.length,readback:stored.length,reopenedHits};
}
