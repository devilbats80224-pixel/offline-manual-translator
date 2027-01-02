import {nextStrictNativePreviewPreparation} from '../src/strict-native-preview-preparation.mjs';
import {currentMountedPreparedNativePreviewFile} from '../src/pdf-preview-scope.mjs';
import {documentOutputExtension} from '../src/document-formats.mjs';
import {unmountedCurrentVisualDraft,unmountedMixedCompletePlan} from './unmounted-current-visual-draft-fixture.mjs';
import {readRetainedReadingCoverage} from '../src/retained-reading-alignment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMountedCompletionAuditQueue} from '../src/current-page-completion.mjs';
import {createFreshQaAutomaticProvenance} from '../src/fresh-qa-automatic-provenance.mjs';
import {serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {hasOnlyBundledVerifiedContextualMemory} from '../src/verified-contextual-backfill.mjs';
import {createCanonicalPublisherCapture,freshQaUnrelatedDrafts} from '../src/ordinary-terminal-page-capture.mjs';
import {createCurrentOrdinaryArchiveReader} from '../src/ordinary-current-archive-reader.mjs';
import {assertHeldNoModelSaveStatus} from './shared-no-model-save-status.mjs';

test('actual Save status separates unresolved ordinary restore from protected confirmed instructions',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf("    status(originalOnlyCurrent(j)?'已儲存原始內容及原格式"),end=app.indexOf('    if(!intent.independent)await saveHistory(j,post);',start);
 assert.ok(start>=0&&end>start);
 const show=new Function('j','gaps','coverage','imageNotice','suffix','sourceScreenPending','graphicReadingPending','status','$','out','retained','currentOrdinaryReadings','originalOnlyCurrent',app.slice(start,end));
 const coverage={body:4,counts:{'reading-screen-clear':3,'unresolved-target':1},graphicSourceUnknown:1,semanticAccepted:false,visualAccepted:false};
 function actual(j={overflow:[{}, {}, {}],incomplete:1,protected:0},gaps=[{}],audit=coverage){
  const element={textContent:''};show(j,gaps,audit,'','_繁中_有待排版',audit.body-(audit.counts['reading-screen-clear']??0)-(audit.counts['exact-printed-literal']??0),Math.max(0,audit.graphicSourceUnknown-(audit.graphicReadingReviewedPages?.length??0)),s=>element.textContent=s,()=>element,{visualDraft:false},{members:0},new Set(),()=>false);return element.textContent;
 }
 const status=actual();
 // The exact former Windows oracle failed against this actual source path.
 assert.throws(()=>assert.match(status,/1 處操作指令保留英文/u));
 assertHeldNoModelSaveStatus(status,coverage);
 const existing=actual({overflow:[{}],sections:[{result:['已有中文草稿']}]},[{section:1,unit:1}]);assert.match(existing,/1 段已有中文草稿/u);assert.doesNotMatch(existing,/1 段譯文未完成/u);
 assert.throws(()=>assertHeldNoModelSaveStatus(actual({overflow:[{}],incomplete:0,protected:1},[]),coverage));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,graphicSourceUnknown:0}));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,semanticAccepted:true}));
 assert.throws(()=>assertHeldNoModelSaveStatus(status,{...coverage,counts:{'reading-screen-clear':4}}));
});


test('actual post-download operations publish bounded closed timing without replacing the Save or association CAS',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const extract=(a,b)=>{const first=app.indexOf(a),last=app.indexOf(b,first);assert.ok(first>=0&&last>first);return app.slice(first,last);};
 const handler=extract("$('save').onclick=async()=>{","$('reading').onclick"),history=extract('async function saveHistory(','// Optional desktop folder backup.'),show=extract('function showCurrent(','function coverageRevision'),redraw=extract('function redraw(','function save(blob,');
 const auxiliary=extract('const pendingRawCanonicalCards=new Map();','function mountPendingRawCanonicalCard(')+extract('function refreshReviewedCrossPageCards(','function invalidateReviewedCrossPageCards(')+extract('function refreshCrossMainBodyProjections(','// Passive hash-only current paired observation')+extract('function refreshNativePlacementPassive(','function queueNativePlacementVerification(')+extract('function scheduleNativePlacementVerification(','async function drainNativePlacementVerification(')+extract('function refreshOfficeComparison()',"$('office-compare-open').addEventListener")+extract('const mountedCompletionAudits=createMountedCompletionAuditQueue();','function refreshPdfPreviewProgress(');
 const expected=['download-issued','history-entered','history-identity-returned','history-evidence-entered','history-evidence-returned','history-store-entered','history-current-entered','history-current-returned','history-store-returned','history-readback-entered','history-readback-returned','history-refresh-entered','history-refresh-returned','history-returned','redraw-entered','redraw-queue-returned','redraw-cards-returned','redraw-terminal-entered','redraw-terminal-returned','redraw-coverage-entered','redraw-coverage-returned','redraw-current-returned','redraw-buttons-returned','redraw-returned','late-retry-entered','late-retry-dispatched'];
 for(const scenario of ['stable','dataset-throws','stale','bad-clock','history-drift','history-disabled','cap']){
  const calls=[],elements=new Map(),blob=new Blob(['invented']),doc={sections:[{}]},job={doc,file:{name:'invented.pdf'},sections:[{result:['invented']}],imageSections:[],repairs:[],glossary:'terms',historyGeneration:1};
  const element=id=>{if(!elements.has(id))elements.set(id,{textContent:'',dataset:{},replaceChildren(){}});return elements.get(id);};
  if(scenario==='dataset-throws')Object.defineProperty(element('save').dataset,'exportPostDownloadTiming',{configurable:false,set(){throw Error('observer only');}});
  let ticks=0,proofCalls=0;
  const evidence=[{invented:true}],identity={key:'invented'},intent={job,epoch:1,generation:null,context:{},current:()=>true};
  class StaleRenderGenerationError extends Error{}
  const env={nextStrictNativePreviewPreparation,currentMountedPreparedNativePreviewFile,originalOnlyCurrent:()=>false,scheduleUnselectedPartialArchives:()=>{},documentOutputExtension,currentIndependentMountedVisualDraft:unmountedCurrentVisualDraft(app),currentCompleteMixedMountedVisualPlan:unmountedMixedCompletePlan(app),cancelBackgroundPdfVisualPages:async()=>{},activeNativeUiRenderTicket:null,pdfPreviewSaveReserved:()=>false,jobs:[job],__LITE__:false,documentWorkActive:()=>false,cancelled:false,$:element,current:job,loading:true,compareJob:null,syntheticPublic:false,StaleRenderGenerationError,
   reserveDocumentExport:async()=>intent,requireDocumentExportIntent:()=>{if(scenario==='stale')throw new StaleRenderGenerationError();},setButtons:()=>calls.push('buttons'),status:(s,error)=>{if(error&&scenario!=='stale')assert.fail(s);},exportResult:async()=>({blob}),uploadOutputReceipts:new WeakMap(),outputCoverageCurrent:()=>true,coverageRevision:()=>[],imageReviewNotice:()=>'',imageReviewReport:()=>[],readRetainedReadingCoverage,untranslatedParagraphs:()=>[],uploadCoverage:()=>({body:0,counts:{},graphicSourceUnknown:0}),documentMaintenanceFor:()=>false,draftSuffix:()=>'',showLayoutResult:()=>{},save:out=>{assert.equal(out,blob);calls.push('download');},translatedName:()=>'',retrySettledEvidence:async()=>{calls.push('retry');},
   fullSopOffline:false,historyOption:{checkbox:{checked:scenario!=='history-disabled'}},readyDocument:()=>true,activeGlossary:()=>job.glossary,historyIdentity:async()=>identity,readTranslationAssociationEvidence:()=>{calls.push('proof');return scenario==='history-drift'&&proofCalls++>0?[]:evidence;},
   historyStore:{save:async(value,opts)=>{assert.equal(value.associationEvidence,evidence);calls.push('store');const current=opts.associationCurrent();assert.equal(current,scenario!=='history-drift');if(scenario==='cap')for(let i=0;i<20;i++)assert.equal(opts.associationCurrent(),true);return {saved:current};},get:async()=>{calls.push('readback');return {record:{associationEvidence:evidence},generation:1};}},
   refreshHistory:async()=>calls.push('refresh'),historyStatus:()=>{},queueFolderBackup:()=>calls.push('backup'),syncNativeSelection:()=>{},publicCatalog:{updateDocument(){}},showQueue:()=>calls.push('queue'),chamberScopeFor:()=>null,visibleReviewedCrossPageCards:new Map(),visibleNativeMainBodyCards:new Map(),activeCrossMainPairs:new Set(),activeCrossMainBodies:new Set(),activeCrossMainLeftBodies:new Set(),nativeDocumentPlacementQueues:new WeakMap(),officePreviewJob:null,officePreviewDocument:null,running:null,activeBatch:null,ordinaryMultiFileAdmission:false,createCanonicalPublisherCapture,createFreshQaAutomaticProvenance,hasOnlyBundledVerifiedContextualMemory,serializeAutomaticMemory,freshQaUnrelatedDrafts,createCurrentOrdinaryArchiveReader,verifiedCanonicalPublicSourceOrigin:()=>false,createMountedCompletionAuditQueue,card:()=>({}),repairCard:()=>({}),updateAssociationBatchTerminal:()=>calls.push('terminal'),showImageProgress:()=>{},updateUploadCoverage:()=>calls.push('coverage'),
   performance:{now:()=>scenario==='bad-clock'&&ticks>0?NaN:ticks++}};
  const click=new Function(...Object.keys(env),handler+history+show+redraw+auxiliary+extract('async function waitForSelectedOrdinarySavePages(','async function stopOrdinaryVisualCompletion(')+extract('function prepareCommittedImagePreview(','function documentSaveAvailable(')+extract("const ordinaryArchivePreparationJobs=new Set();","async function materializeEarlyDraft(")+"return $('save').onclick;")(...Object.values(env));await click();
  const raw=element('save').dataset.exportPostDownloadTiming;
  if(scenario==='stale'){assert.equal(raw,undefined);assert.ok(!calls.includes('download'));assert.ok(!calls.includes('store'));}
  else{
   assert.equal(calls.filter(x=>x==='download').length,1);assert.equal(calls.filter(x=>x==='retry').length,1);
   assert.equal(calls.filter(x=>x==='store').length,scenario==='history-disabled'?0:1);
   assert.equal(calls.filter(x=>x==='proof').length,scenario==='history-disabled'?0:scenario==='cap'?22:2);
   assert.equal(calls.filter(x=>x==='readback').length,['history-drift','history-disabled'].includes(scenario)?0:1);
   assert.equal(element('save').dataset.exportStage,'download-issued');
   if(scenario==='dataset-throws')assert.equal(raw,undefined);
   else{
    const trace=JSON.parse(raw);assert.deepEqual(Object.keys(trace),['schema','rows']);assert.equal(trace.schema,'save-post-download-timing-v1');
    const wanted=scenario==='bad-clock'?expected.slice(0,1):scenario==='history-drift'?expected.filter(s=>!s.startsWith('history-readback')&&!s.startsWith('history-refresh')):scenario==='history-disabled'?expected.filter(s=>!s.startsWith('history-')||['history-entered','history-returned'].includes(s)):scenario==='cap'?[...expected.slice(0,6),...Array.from({length:21},()=>['history-current-entered','history-current-returned']).flat()].slice(0,32):expected;
    assert.deepEqual(trace.rows,wanted.map((phase,i)=>[phase,i]));assert.ok(trace.rows.length<=32);
   }
  }
 }
});
