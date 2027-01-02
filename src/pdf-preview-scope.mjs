import {abortOrdinaryPreview,ordinaryPreviewAbortOrigin} from './ordinary-preview-cancellation.mjs';
import {currentFo13SourceLabelStillVisible} from './current-fo13-diagram-label-integrity.mjs';
import {readProtectedNativePreparedArtifact,readLogicalProtectedNativePreparedArtifact} from './protected-native-prepared-artifact.mjs';
import {readCurrentRetainedOrdinaryGroups} from './retained-reading-alignment.mjs';
import {readReviewedSingletonFinalPreview} from './native-reviewed-singleton-carrier.mjs';
import {captureOrdinarySupplementVisualBody,currentApprovedSeparateWholeVisualReading} from './ordinary-complete-supplement-source.mjs';
import {ordinaryVisualBodyCoverage,inspectOrdinaryVisualPage} from './ordinary-visual-completion.mjs';
import {createOrdinaryVisualBoundaryCheck} from './ordinary-visual-boundary.mjs';
import {readOrdinaryArchiveBody} from './ordinary-archive-body.mjs';
import {equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive,captureVisualDraftLayoutMetadata} from './reviewed-results-pack.mjs';
export {captureVisualDraftLayoutMetadata} from './reviewed-results-pack.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {readGraphicDraftPreview} from './graphic-draft-preview.mjs';
import {claimNativeGraphicDisplayFrame,hasUnclaimedNativeGraphicDisplayFrame} from './native-vector-optical-protection.mjs';
import {nativeSourceGraph,isNativeDecorationOnlyInventory} from './source-graphic-inventory.mjs';
import {currentImageNoPaintDisposition,captureImageNoPaintLedgerCurrent} from './upload-coverage.mjs';
import {captureDocumentRenderGeneration,capturePageRenderGeneration,captureBodyOnlyPageRenderGeneration,captureDerivedFigure,requireCurrentRenderGeneration,currentReviewedFigure,effectiveFigureInput,StaleRenderGenerationError,committedRenderFrameGeneration,committedRenderFrameCurrent,committedRenderFramePairCurrent,mountedGenerationIncludesPhysical} from './current-render-generation.mjs';
export function pdfPreviewSections(sections,page){
 if(page==null)return sections;
 if(!Number.isInteger(page)||page<1||sections[page-1]?.p!==page)throw new RangeError('預覽頁碼不在原文件內。');
 return [sections[page-1]];
}
function figureFor(job,page){
 return currentReviewedFigure(job,page)??effectiveFigureInput(job,page);
}
// Visual layer identity is distinct from the ordered reading ledger.
// Only a real source-proved native-decoration-only page can canonically
// lack a figure layer, including later independently recorded no-raster
// completion. Unknown, copied, corrected or actual overlay figures must
// keep their own identity and invalidate the prior visual generation.
function previewVisualFigureReader(job,page,figureRevision){
 const ordinary={figure:figureFor,underlying:effectiveFigureInput,current:undefined};
 try{
  if(typeof figureRevision!=='function')return ordinary;
  const doc=job.doc,native=doc.sections?.[page-1],method=doc.graphicInventoryAt,inventory=typeof method==='function'?method.call(doc,page):null;
  if(!native||!isNativeDecorationOnlyInventory(inventory)||inventory.needsQuickScan!==false)return ordinary;
  const receiptSeals=new WeakMap();let valid=true;
  const structure=()=>job.doc===doc&&doc.sections?.[page-1]===native&&doc.graphicInventoryAt===method;
  const current=()=>{try{return valid=valid&&structure()&&method.call(doc,page)===inventory&&structure();}catch{return valid=false;}};
  const read=(j,p)=>{
   if(j!==job||p!==page||!current())return null;
   const raw=effectiveFigureInput(j,p),reviewed=currentReviewedFigure(j,p),override=j.verifiedFigurePreview?.has(p)===true;
   let underlying=raw;
   if(!override&&reviewed===undefined&&raw&&typeof raw==='object'){
    const revision=figureRevision();let old=receiptSeals.get(raw);
    if(!old){const ledger=captureImageNoPaintLedgerCurrent(doc,page,raw,revision),seal=ledger&&captureDerivedFigure(raw);if(ledger&&seal?.())receiptSeals.set(raw,old={ledger,seal});}
    // Previously admitted raw identity alone is not enough: the actual
    // source receipt and its exact revision stay current on each boundary.
    if(old&&old.ledger(revision)&&old.seal())underlying=undefined;
   }
   if(!structure()||effectiveFigureInput(j,p)!==raw||currentReviewedFigure(j,p)!==reviewed||(j.verifiedFigurePreview?.has(p)===true)!==override||!current())return null;
   return {figure:reviewed??underlying,underlying};
  };
  return {underlying:(j,p)=>read(j,p)?.underlying,figure:(j,p)=>read(j,p)?.figure,current,read};
 }catch{return ordinary;}
}
// Repair scheduling is a visual retry identity, not the ordered coverage
// ledger. Only the existing private current no-paint reader may omit a
// newly committed figure from that identity. Other figures stay exact.
export function previewRepairVisualFigure(job,page,figureRevision){
 const raw=job.imageSections?.[page-1]??null;
 if(raw===null||typeof figureRevision!=='function')return raw;
 try{
  const reader=previewVisualFigureReader(job,page,figureRevision),q=reader.read?.(job,page);
  return q&&q.figure===undefined&&q.underlying===undefined&&effectiveFigureInput(job,page)===raw&&job.imageSections?.[page-1]===raw?null:raw;
 }catch{return raw;}
}
export function capturePdfPageRenderGeneration(job,page,imageCurrent,{bodyOnly=false,figureRevision,visualReader}={}){
 if(bodyOnly)return imageCurrent===undefined?captureBodyOnlyPageRenderGeneration(job,page):null;
 const reader=visualReader??previewVisualFigureReader(job,page,figureRevision);
 return capturePageRenderGeneration(job,page,reader.figure,imageCurrent,reader.underlying,reader.current,reader.read);
}
function previewImageNotes(job,page,figure){
 if(figure===job.imageSections?.[page-1])return job.imageSections;
 const out=job.imageSections?.slice()??[];
 out[page-1]=figure;
 return out;
}
// A native document has one actual worker slot, shared by progressive
// Preview and explicit Save. The existing preview-only queue cannot order
// these two different consumers. Reserve a Save before its document export
// captures a new native generation, which would revoke an active Preview.
// Only the already-running same-document worker custody may be drained.
// A revoked frame stays revoked; its completion is not Save authority.
// No queued preview, extra worker, source bytes, or retry is added.
const activePreviewExports=new Set(),draftSaveLeases=new WeakMap();let savePreviewReservation=null,backgroundVerification=null,backgroundVisualPageWork=null;
// Scheduling only: actual current first-useful visible holder, not a queued
// request, mounted upgrade, detached observer or Save.
const recognitionPriorityListeners=new Set();
function notifyRecognitionPriority(){for(const listener of [...recognitionPriorityListeners])try{listener();}catch{}}
export function currentPdfPreviewRecognitionPage(job){
 const holders=[...activePreviewExports].filter(a=>a.job===job&&a.doc===job.doc&&a.visible?.firstUseful===true&&a.visible.current()===true);
 return holders.length===1?holders[0].visible.page:null;
}
export function subscribePdfPreviewRecognitionPriority(listener){
 if(typeof listener!=='function')return ()=>{};
 recognitionPriorityListeners.add(listener);return ()=>recognitionPriorityListeners.delete(listener);
}
export function notePdfPreviewRecognitionDeferred(job){
 const page=currentPdfPreviewRecognitionPage(job);if(page===null)return;
 const holder=[...activePreviewExports].find(a=>a.job===job&&a.doc===job.doc&&a.visible?.firstUseful===true&&a.visible.page===page&&a.visible.current()===true);
 holder?.visible.observe('ui-ocr-background-deferred');
}
function cancelBackgroundVerification(job=null){const r=backgroundVerification;if(r&&(!job||r.job===job)){r.controller.abort();return r.done;}return null;}
async function drainBackgroundVerification(){const draining=cancelBackgroundVerification();if(!draining)return true;let timer;try{return await Promise.race([draining.then(()=>true),new Promise(r=>{timer=setTimeout(()=>r(false),9000);})]);}finally{clearTimeout(timer);}}
export const pdfPreviewSaveReserved=()=>savePreviewReservation!==null;
// Only a latest explicit selection can request a frame after the Save.
// The callback owns no source bytes and must recheck the actual UI ticket.
export function deferPdfPreviewSelection(job,current,render){
 const reservation=savePreviewReservation;
 if(!reservation||reservation.job!==job||reservation.doc!==job.doc||typeof current!=='function'||typeof render!=='function')return false;
 reservation.deferred={current,render};return true;
}
function makeVisibleUiLease(job,page,value){
 if(typeof value.uiCurrent!=='function')return null;
 const doc=job.doc;
 return Object.freeze({job,doc,page,get firstUseful(){return value.prioritizeRecognition===true;},current:()=>{try{return job.doc===doc&&value.uiCurrent()===true;}catch{return false;}},observe:(phase,detail)=>{try{value.uiPhase?.(phase,detail);}catch{}}});
}
function retireStaleVisibleExports(visible){
 if(!visible||visible.current()!==true)return [];
 const holders=[...activePreviewExports].filter(a=>a.visible&&a.visible!==visible&&a.job===visible.job&&a.doc===visible.doc);
 for(const a of holders)if(a.retireForVisible(visible))visible.observe('ui-prior-retired');
 return holders;
}
async function runPdfPreviewExport(job,generation,stopped,mayYield,work,externalSignal=null,visible=null){
 // Explicit or progressive UI requests retain priority over the detached
 // background observer. Await only its own cancellation and complete drain.
 if(!externalSignal&&backgroundVisualPageWork){
  if(!await drainBackgroundVisualPages())throw new StaleRenderGenerationError();
 }
 if(!externalSignal&&backgroundVerification){
  visible?.observe('ui-background-drain-start');
  if(!await drainBackgroundVerification())throw new StaleRenderGenerationError();
  visible?.observe('ui-background-drain-end');
 }
 if(visible){
  if(visible.current()!==true)throw new StaleRenderGenerationError();
  // Both visible exports use the actual running holder, never the last
  // queued selection. Do not cancel unrelated or still-current work.
  const holders=retireStaleVisibleExports(visible);
  if(holders.some(a=>a.visible.current()===true))throw new StaleRenderGenerationError();
  if(holders.length){visible.observe('ui-active-drain-start');await Promise.all(holders.map(a=>a.done));visible.observe('ui-active-drain-end');}
  if(visible.current()!==true||[...activePreviewExports].some(a=>a.visible&&a.job===job&&a.doc===job.doc))throw new StaleRenderGenerationError();
 }
 if(savePreviewReservation)throw new StaleRenderGenerationError();
 const doc=job.doc;let finish;const cancellation=new AbortController();
 const current=()=>{try{return job.doc===doc&&generation.current()===true&&!stopped?.();}catch{return false;}};
 if(!current()||savePreviewReservation||externalSignal?.aborted)throw new StaleRenderGenerationError();
 const active=Object.freeze({job,doc,visible,done:new Promise(r=>{finish=r;}),retireForVisible(next){
  if(!visible||next===visible||next?.job!==job||next.doc!==doc||next.current()!==true||visible.current()===true)return false;
  if(cancellation.signal.aborted)return false;cancellation.abort();return true;
 },stopForSave(){
  // Explicit preview retains its right to complete. The same-document
  // accepted Save may yield only this background or already revoked work.
  if(generation.current()!==true||mayYield()===true)cancellation.abort();
 }});
 const abort=()=>cancellation.abort();externalSignal?.addEventListener('abort',abort,{once:true});if(externalSignal?.aborted)abort();
 activePreviewExports.add(active);notifyRecognitionPriority();
 // Visible Preview is an interactive task. Yield at real work boundaries,
 // allowing already-queued input to change the selected ticket before any
 // additional expensive work. This is scheduling, never a proof threshold.
 // Non-UI/Save work does not get this callback.
 let lastYield=performance.now();
 const uiCheckpoint=visible?async(force=false)=>{
  if(cancellation.signal.aborted||visible.current()!==true||job.doc!==doc)throw new StaleRenderGenerationError();
  if(force||performance.now()-lastYield>=12){
   await new Promise(resolve=>setTimeout(resolve,0));lastYield=performance.now();
   if(cancellation.signal.aborted||visible.current()!==true||!current())throw new StaleRenderGenerationError();
  }
 }:null;
 try{if(uiCheckpoint)await uiCheckpoint(true);const result=await work(cancellation.signal,uiCheckpoint);if(cancellation.signal.aborted)throw new StaleRenderGenerationError();return result;}catch(e){if(cancellation.signal.aborted){visible?.observe('ui-preview-export-cancelled');throw new StaleRenderGenerationError();}throw e;}finally{externalSignal?.removeEventListener('abort',abort);activePreviewExports.delete(active);finish();notifyRecognitionPriority();}
}
// Wait for the real earlier owner to release. Native workers retain their own
// terminal error/cancellation behavior; the entire current Preview is not
// subject to a second arbitrary wall-clock deadline. A revoked source or
// selection stops this wait without dispatching another native worker.
export function waitCurrentPreviewResource(done,{current,signal}={}){
 if(typeof current!=='function'||current()!==true||signal?.aborted)return Promise.resolve(false);
 return new Promise(resolve=>{
  let settled=false;const finish=ok=>{if(settled)return;settled=true;clearInterval(watch);signal?.removeEventListener('abort',abort);resolve(ok);},abort=()=>finish(false);
  const watch=setInterval(()=>{try{if(current()!==true||signal?.aborted)finish(false);}catch{finish(false);}},25);
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)return abort();
  Promise.resolve(done).then(()=>{try{finish(current()===true&&!signal?.aborted);}catch{finish(false);}},()=>finish(false));
 });
}
export function reservePdfPreviewForSave(job,generation,writeCurrent,signal){
 try{
  if(savePreviewReservation||signal?.aborted||typeof writeCurrent!=='function'||generation?.current()!==true||writeCurrent()!==true)return null;
  const doc=job.doc,active=[...activePreviewExports];
  if(active.length>1||active.some(a=>a.job!==job||a.doc!==doc)||savePreviewReservation||activePreviewExports.size!==active.length||active.some(a=>!activePreviewExports.has(a)))return null;
  const visualDrain=cancelBackgroundPdfVisualPages(null,'save-reservation');
  const selected=active[0]?.visible,state=selected?directFrames.get(job):null,entry=state?.cache.get(selected?.page);
  const existingVisible=entry&&entry.visible===selected&&entry.generation.current()===true&&selected.current()===true?entry:null;
  let retainedVisible=null;
  const reservation={job,doc};savePreviewReservation=reservation;let valid=true,waited=false,drained=false,heldStage='preview-drain-current-held';
  const current=()=>{try{return valid=valid&&savePreviewReservation===reservation&&!signal?.aborted&&job.doc===doc&&generation.current()===true&&writeCurrent()===true;}catch{return valid=false;}};
  const release=()=>{
   valid=false;if(savePreviewReservation!==reservation)return;
   savePreviewReservation=null;
   const deferred=reservation.deferred;reservation.deferred=null;
   if(deferred)queueMicrotask(()=>{try{if(!savePreviewReservation&&deferred.current()===true)deferred.render();}catch{}});
  };
  const lease=Object.freeze({current,release,heldStage:()=>heldStage,visibleFrame:()=>current()&&retainedVisible?.generation.current()===true?retainedVisible:null,async ready(){
   if(waited||!current())return false;waited=true;
   if(visualDrain&&!await waitCurrentPreviewResource(visualDrain,{current,signal}))return false;
   if(!active.length)return drained=activePreviewExports.size===0&&!backgroundVisualPageWork&&current();
   const earlier=active[0];
   earlier.stopForSave();
   const settled=await waitCurrentPreviewResource(earlier.done,{current,signal});
   // An active renderer releases its worker before the existing direct
   // frame promise has completed its final physical/source readback. Await
   // that exact selected promise too; no extra paint is dispatched.
   if(settled&&existingVisible&&existingVisible.visible===selected&&selected.current()===true&&directFrames.get(job)===state&&state.cache.get(selected.page)===existingVisible){
    let frame;const terminal=existingVisible.promise.then(r=>{frame=r;},()=>{});
    const complete=await waitCurrentPreviewResource(terminal,{current,signal});
    if(!complete)return false;
    if(frame?.generation.current()===true&&selected.current()===true&&directFrames.get(job)===state&&state.cache.get(selected.page)===existingVisible)retainedVisible=frame;
   }
   // Completion is a resource release, not a proof about the old frame.
   const live=current();if(!live)heldStage='preview-drain-current-held';
   return drained=settled&&live&&earlier.job===job&&earlier.doc===doc&&activePreviewExports.size===0;
  }});draftSaveLeases.set(lease,{job,doc,reservation,current,drained:()=>drained});return lease;
 }catch{return null;}
}

// Never hold a merged full-document preview in front of first-page paint.
// Cache at most two pages from the exact current translation inputs.
export function getPdfPreviewOutput(job,page,imageCurrent,{background=false,bodyOnly=false,figureRevision,uiCurrent=null,uiPhase=null,nativeBasePreviewOnly=false}={}){
 cancelBackgroundVerification();
 if(savePreviewReservation)return Promise.reject(new StaleRenderGenerationError());
 pdfPreviewSections(job.doc.sections??job.sections,page);
 const visualReader=previewVisualFigureReader(job,page,figureRevision),figure=bodyOnly?undefined:visualReader.figure(job,page);
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,imageCurrent,bodyOnly,nativeBasePreviewOnly];
 const generation=capturePdfPageRenderGeneration(job,page,imageCurrent,{bodyOnly,figureRevision,visualReader});
 requireCurrentRenderGeneration(generation);
 if(uiCurrent!==null&&(typeof uiCurrent!=='function'||uiCurrent()!==true))return Promise.reject(new StaleRenderGenerationError());
 const cache=job.pagePreview??=new Map();
 const previous=cache.get(page);
 if(previous&&!!previous.visible===(uiCurrent!==null)&&previous.generation.current()&&scope.every((item,i)=>item===previous.scope[i])){
  if(background!==true)previous.background=false;
  if(uiCurrent&&previous.visible){previous.uiCurrent=uiCurrent;previous.uiPhase=uiPhase;}
  cache.delete(page);cache.set(page,previous);return previous.promise;
 }
 cache.delete(page);
 const value={scope,generation,background:background===true,promise:null,uiCurrent,uiPhase,pending:true,visible:null};
 const visible=value.visible=makeVisibleUiLease(job,page,value);visible?.observe('ui-fallback-queued');retireStaleVisibleExports(visible);
 const stopped=()=>value.pending&&visible&&visible.current()!==true;
 value.promise=Promise.resolve().then(()=>runPdfPreviewExport(job,generation,stopped,()=>value.background,async (signal,uiCheckpoint)=>{
  requireCurrentRenderGeneration(generation);visible?.observe('ui-fallback-export-start');
  const result=await job.doc.export(bodyOnly?[]:previewImageNotes(job,page,figure),job.repairs,page,null,{signal,shouldStop:()=>signal.aborted||stopped(),nativeReviewedCurrent:generation.current,nativeBasePreviewOnly,...(uiCheckpoint?{uiCheckpoint,uiLayoutPhase:visible.observe}:{})});
  visible?.observe('ui-fallback-export-end');requireCurrentRenderGeneration(generation);if(stopped())throw new StaleRenderGenerationError();value.pending=false;value.result=result;return result;
 },null,visible));
 cache.set(page,value);
 while(cache.size>2)cache.delete(cache.keys().next().value);
 value.promise.catch(()=>{if(cache.get(page)===value)cache.delete(page);});
 return value.promise;
}

// A document owns one paint queue. Keep only the two most recent pairs; the
// full document and the current translated PDF never enter this preview cache.
const directFrames=new WeakMap(),normalFrameMeta=new WeakMap(),mountedNormalFrames=new WeakMap();
// One display-canvas budget across native and ordinary exported fallback
// frames. A fallback is only an exact already-mounted display, never a
// physical proof, and must remain backed by its existing page-output entry.
const settledDisplayPages=new WeakMap(),directDisplayIds=new WeakMap();
// An LRU marker must not itself keep the direct entry/promise/canvas alive
// after the renderer cache independently retires it. Use weak identity keys.
function directDisplayId(entry){let id=directDisplayIds.get(entry);if(!id)directDisplayIds.set(entry,id=Symbol());return id;}
const fullDisplayCanvases=(canvases,generation)=>Array.isArray(canvases)&&canvases.length===2&&canvases.every(c=>c?.width>1&&c?.height>1)&&canvases[0].width===canvases[1].width&&canvases[0].height===canvases[1].height&&committedRenderFramePairCurrent(canvases[0],canvases[1],generation);
export function noteSettledMountedPdfPreview(job,page,{frame=null,pdf,canvases,generation,imageCurrent,figureRevision,uiCurrent}={}){
 try{
  if(uiCurrent?.()!==true||!fullDisplayCanvases(canvases,generation))return false;
  const direct=directFrames.get(job)?.cache.get(page),fallback=job.pagePreview?.get(page);
  let entry;
  if(frame){
   const meta=normalFrameMeta.get(frame);
   if(!meta||meta.job!==job||meta.doc!==job.doc||meta.page!==page||meta.bodyOnly||direct?.scope.at(-1)!==false||direct?.pending!==false||frame.pdf!==pdf||frame.canvases!==canvases||frame.generation!==direct.generation||(!mountedGenerationIncludesPhysical(generation,frame.generation)&&!frame.generation.current()))return false;
   entry={directId:directDisplayId(direct)};
  }else{
   const figure=previewVisualFigureReader(job,page,figureRevision).figure(job,page);
   const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,imageCurrent,false,false];
   if(!fallback||fallback.pending||fallback.result!==pdf||!fallback.generation.current()||!scope.every((x,i)=>x===fallback.scope[i]))return false;
   entry={fallback,pdf,canvases,generation,revision:job.doc.nativeNormalPreviewRevision?.(page)};
  }
  if(uiCurrent()!==true||!fullDisplayCanvases(canvases,generation))return false;
  const pages=settledDisplayPages.get(job)??new Map();settledDisplayPages.set(job,pages);
  pages.delete(page);pages.set(page,entry);
  while(pages.size>2){
   const oldest=pages.keys().next().value,old=pages.get(oldest);pages.delete(oldest);
   const cache=directFrames.get(job)?.cache;
   if(old.directId&&directDisplayIds.get(cache?.get(oldest))===old.directId)cache.delete(oldest);
   if(old.fallback&&job.pagePreview?.get(oldest)===old.fallback)job.pagePreview.delete(oldest);
  }
  return true;
 }catch{return false;}
}
// The user already sees this exact ordinary direct canvas pair. A complete
// mixed private draft may encode it without starting any PDF source/paint
// work. Only the actual settled display brand, current source scope and
// exact mounted canvases can issue this intent; no background-frame swap.
const settledOrdinaryVisualIntents=new WeakMap();
export function currentSettledMountedOrdinaryVisualIntent(job,page,{before,after,figureRevision,current}={}){
 try{
  const doc=job?.doc,state=directFrames.get(job),cached=state?.cache.get(page),settled=settledDisplayPages.get(job)?.get(page),scope=cached?.scope,generation=committedRenderFrameGeneration(before);
  if(!doc||!Number.isSafeInteger(page)||!settled?.directId||!cached||cached.pending||!cached.visible||cached.visualDraftOverlay!==true||!scope||scope[5]!==true||scope[11]!==false||scope[13]!==false||!cached.draftRegionSeal?.current()||!generation||!fullDisplayCanvases([before,after],generation)||typeof figureRevision!=='function'||typeof current!=='function')return null;
  const figure=previewVisualFigureReader(job,page,figureRevision).figure(job,page),section=doc.sections?.[page-1],body=job.sections?.[page-1],regionSeal=cached.draftRegionSeal;let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&job.doc===doc&&doc.sections[page-1]===section&&job.sections[page-1]===body&&directFrames.get(job)===state&&state.cache.get(page)===cached&&settledDisplayPages.get(job)?.get(page)===settled&&directDisplayIds.get(cached)===settled.directId&&cached.pending===false&&cached.generation.current()===true&&regionSeal.current()===true&&fullDisplayCanvases([before,after],generation)&&before.isConnected!==false&&after.isConnected!==false&&previewVisualFigureReader(job,page,figureRevision).figure(job,page)===figure&&[doc,body,figure,job.repairs,job.glossary].every((v,i)=>scope[i]===v)&&scope[10]===job.doc.nativeNormalPreviewRevision?.(page);}catch{return valid=false;}};
  if(!live())return null;
  const token=Object.freeze({page,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});settledOrdinaryVisualIntents.set(token,{job,doc,page,section,body,before,after,cached,regionSeal,live});return token;
 }catch{return null;}
}
// Preserve the actually mounted direct canvas while it is still visible.
// The resulting immutable byte frame remains source-current after changing
// the selected page; captureCurrent is required throughout the encode and
// never substitutes a background frame or claims native Save authority.
export async function captureSettledMountedOrdinaryVisualSnapshot({job,intent,body,current}={}){
 try{
  const r=settledOrdinaryVisualIntents.get(intent),doc=job?.doc;
  if(!r||r.job!==job||r.doc!==doc||typeof current!=='function'||!current()||!r.live()||savePreviewReservation)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&job.doc===doc&&doc.sections[r.page-1]===r.section&&job.sections[r.page-1]===r.body;}catch{return valid=false;}};
  const captureCurrent=()=>live()&&!savePreviewReservation&&r.live();
  const frame=await r.cached.promise;if(!frame||frame.pdf?.direct!==true||frame.pdf.blob!==null||frame.canvases?.[0]!==r.before||frame.canvases?.[1]!==r.after||!frame.generation?.current()||!captureCurrent())return null;
  return await snapshotCurrentVisualDraftFrame({frame,regionSeal:r.regionSeal,section:r.section,body:body??r.body,edition:doc.fileDigest,page:r.page,live,reusedCurrentPreview:true,captureCurrent});
 }catch{return null;}
}
export async function captureSettledMountedOrdinaryVisualFrameForSave({job,intent,reservation,body,current}={}){
 try{
  const r=settledOrdinaryVisualIntents.get(intent),lease=draftSaveLeases.get(reservation),doc=job?.doc;
  if(!r||r.job!==job||r.doc!==doc||!lease||lease.job!==job||lease.doc!==doc||!lease.drained()||savePreviewReservation!==lease.reservation||activePreviewExports.size||typeof current!=='function')return null;
  const live=()=>r.live()&&lease.current()&&lease.drained()&&savePreviewReservation===lease.reservation&&activePreviewExports.size===0&&current()===true;
  if(!live())return null;
  const frame=await r.cached.promise;if(!frame||frame.pdf?.direct!==true||frame.pdf.blob!==null||frame.canvases?.[0]!==r.before||frame.canvases?.[1]!==r.after||!frame.generation?.current()||!live())return null;
  return await snapshotCurrentVisualDraftFrame({frame,regionSeal:r.regionSeal,section:r.section,body:body??r.body,edition:doc.fileDigest,page:r.page,live,reusedCurrentPreview:true,captureCurrent:live});
 }catch{return null;}
}
export function currentSettledMountedFallback(job,page,{imageCurrent,figureRevision,uiCurrent}={}){
 try{
  const pages=settledDisplayPages.get(job),q=pages?.get(page),entry=q?.fallback;
  const figure=previewVisualFigureReader(job,page,figureRevision).figure(job,page);
  const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,imageCurrent,false,false];
  if(!entry||uiCurrent?.()!==true||savePreviewReservation||job.pagePreview?.get(page)!==entry||entry.pending||entry.result!==q.pdf||!scope.every((x,i)=>x===entry.scope[i])||q.revision!==job.doc.nativeNormalPreviewRevision?.(page)||!entry.generation.current()||!q.generation.current()||!fullDisplayCanvases(q.canvases,q.generation))return null;
  if(uiCurrent()!==true||!q.generation.current())return null;
  return {pdf:q.pdf,canvases:q.canvases,generation:q.generation};
 }catch{return null;}
}

const graphicFrameInputs=new WeakMap(),mountedGraphicFrames=new WeakMap();
// Seal the actual renderer's layout at return, not at Save click. Only an
// exact tight-mask preview-only label linked to the current private graphic
// draft reading can select the visual-draft route. Layout metadata alone is
// never proof of pixel custody or native Save authority.
function capturePlacedGraphicDraft(pdf,figure,page){
 try{
  const d=Object.getOwnPropertyDescriptor(pdf,'layout'),layout=d?.value,lease=readGraphicDraftPreview(figure);
  if(!d||!Object.hasOwn(d,'value')||!Array.isArray(layout)||!lease?.current())return null;
  const rows=layout.filter(r=>r?.page===page&&r.state==='ocr-image-text-replaced'&&r.previewDraft===true&&r.tightMask===true&&r.semanticApproved===false&&r.saveVerified===false&&Number.isSafeInteger(r.sourceMaskPixels)&&r.sourceMaskPixels>0&&['tight','varied'].includes(r.sourceMaskMode));
  if(!rows.length)return null;
  const exact=r=>lease.rows.filter(q=>r.sourceBox===q.box&&figure.lines[q.i]===r.source&&figure.result[q.i]===r.translation&&figure.unresolved[q.i]===false);
  const selected=rows.map(r=>exact(r));
  if(selected.some(q=>q.length!==1)||new Set(selected.map(q=>q[0].i)).size!==selected.length)return null;
  const seal=captureDerivedFigure(layout);let valid=true;
  const current=()=>{if(!valid)return false;try{const now=Object.getOwnPropertyDescriptor(pdf,'layout');return valid=!!now&&Object.hasOwn(now,'value')&&now.value===layout&&now.configurable===d.configurable&&now.enumerable===d.enumerable&&now.writable===d.writable&&readGraphicDraftPreview(figure)===lease&&lease.current()&&seal()&&rows.every((r,i)=>exact(r).length===1&&exact(r)[0]===selected[i][0])&&seal()&&lease.current();}catch{return valid=false;}};
  return current()?Object.freeze({current}):null;
 }catch{return null;}
}
// Private physical display only. No committed generation is reissued, and
// the old carrier cannot be used for new semantic, native or Save authority.
export function noteMountedNativeGraphicFrame(job,page,frame,before,after,{epoch,surface,current}={}){
 try{
  if(!hasUnclaimedNativeGraphicDisplayFrame(frame?.pdf,before,after))return false;
  const entry=graphicFrameInputs.get(frame),generation=committedRenderFrameGeneration(before);
  if(!Number.isSafeInteger(epoch)||epoch<0||!['normal','mobile'].includes(surface)||typeof current!=='function'||current()!==true||!entry||entry.job!==job||entry.doc!==job.doc||entry.page!==page||frame.canvases[0]!==before||frame.canvases[1]!==after||!generation||!committedRenderFramePairCurrent(before,after,generation)||entry.input.current()!==true)return false;
  const proof=claimNativeGraphicDisplayFrame(frame.pdf,{before,after});
  if(!proof||!proof.currentPixels()||entry.input.current()!==true||!committedRenderFramePairCurrent(before,after,generation)||current()!==true||entry.input.current()!==true||committedRenderFrameGeneration(before)!==generation||committedRenderFrameGeneration(after)!==generation||!proof.currentPixels())return false;
  mountedGraphicFrames.set(before,{...entry,frame,after,generation,proof,epoch,surface,retained:null});return true;
 }catch{return false;}
}
export function retainNativeGraphicFrameOnRefusal(job,page,before,after,input,{epoch,surface,current:uiCurrent}={}){
 try{
  const old=mountedGraphicFrames.get(before);if(!old||old.epoch!==epoch||old.surface!==surface||old.job!==job||old.doc!==job.doc||old.page!==page||old.after!==after||old.frame.canvases[0]!==before||old.frame.canvases[1]!==after||typeof uiCurrent!=='function'||!input||savePreviewReservation)return false;
  const structure=()=>mountedGraphicFrames.get(before)===old&&job.doc===old.doc&&committedRenderFrameGeneration(before)===old.generation&&committedRenderFrameGeneration(after)===old.generation&&before.isConnected!==false&&after.isConnected!==false&&!savePreviewReservation;
  let live=true;const current=()=>{try{return live=live&&structure()&&old.proof.currentPixels()&&old.input.current()===true&&input.current()===true&&uiCurrent()===true&&structure()&&old.input.current()===true&&input.current()===true&&uiCurrent()===true&&structure()&&old.proof.currentPixels();}catch{return live=false;}};
  if(!current())return false;
  if(!current())return false;
  old.retained=Object.freeze({current,displayOnly:true,paintAuthority:false,saveAuthority:false});
  const normal=mountedNormalFrames.get(before),attempt=directFrames.get(job)?.last;
  // Only the exact current optional revision just attempted may suppress
  // another automatic identical revision. Explicit selection remains free.
  if(normal?.frame===old.frame&&normal.after===after&&normal.job===job&&normal.doc===job.doc&&normal.page===page&&attempt?.page===page&&attempt.scope[0]===job.doc&&attempt.scope[9]===true&&attempt.scope[11]===false&&attempt.scope[13]===false&&attempt.generation.current()===true&&current())normal.attemptedRevision=attempt.scope[10];
  return current();
 }catch{return false;}
}
// Seal the real renderer-owned metadata when the frame is first returned,
// before mount or any later carry request. Equal-valued replacement and
// observed ABA must not acquire a new region stamp.
function captureNativeBodyRegion(pdf){
 try{
  const desc=Object.getOwnPropertyDescriptor(pdf,'nativeRegion');
  if(desc&&!Object.hasOwn(desc,'value')||!desc&&'nativeRegion' in pdf)return null;
  const value=desc?.value,graph=captureDerivedFigure(value);let valid=true;
  const current=()=>{if(!valid)return false;try{
   const now=Object.getOwnPropertyDescriptor(pdf,'nativeRegion'),same=desc===undefined?now===undefined&&!('nativeRegion' in pdf):!!now&&Object.hasOwn(now,'value')&&now.value===value&&now.configurable===desc.configurable&&now.enumerable===desc.enumerable&&now.writable===desc.writable;
   return valid=same&&graph();
  }catch{return valid=false;}};
  return current()?Object.freeze({value,current}):null;
 }catch{return null;}
}
// Visual custody is not a reopened original parser or native paint proof.
// Capture the exact renderer-owned mounted surfaces and actual region while
// its temporary original-source lease is still alive. Keep the native proof
// untouched so SOP/Save/native observers cannot borrow visual authority.
const selectedOrdinaryFrameProofs=new WeakMap();
function captureSelectedOrdinaryFrameProof(pdf,canvases,inputCurrent,observe=()=>{}){
 const held=reason=>{try{observe('ui-direct-selected-'+reason+'-held');}catch{}return null;};
 try{
  const d=Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent');
  if(pdf?.direct!==true||pdf.blob!==null||'nativeReviewedDamagedCurrent' in pdf||'ordinaryVisualOverlayCurrent' in pdf||!Object.hasOwn(d??{},'value')||typeof d.value!=='function')return held('capture-structure');
  if(!inputCurrent())return held('capture-input');
  if(d.value()!==true)return held('capture-native');
  const region=captureNativeBodyRegion(pdf),[before,after]=canvases,width=before?.width,height=before?.height;
  if(!region?.current()||!region.value||before===after||width!==after?.width||height!==after?.height||width!==region.value.width||height!==region.value.height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))return held('capture-region');
  const read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;
  const pixels=[new Uint8ClampedArray(read(before)),new Uint8ClampedArray(read(after))],reports=[pdf.layout,pdf.overflow],reportsCurrent=captureDerivedFigure(reports);let valid=true;
  const refuse=reason=>{held(reason);return valid=false;};
  const current=()=>{if(!valid)return false;try{
   const now=Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent');
   if(!inputCurrent())return refuse('current-input');
   if(pdf.direct!==true||pdf.blob!==null||'nativeReviewedDamagedCurrent' in pdf||'ordinaryVisualOverlayCurrent' in pdf||!now||!Object.hasOwn(now,'value')||now.value!==d.value||now.configurable!==d.configurable||now.enumerable!==d.enumerable||now.writable!==d.writable)return refuse('current-descriptor');
   if(canvases[0]!==before||canvases[1]!==after||before.width!==width||before.height!==height||after.width!==width||after.height!==height)return refuse('current-canvas');
   if(!region.current())return refuse('current-region');
   if(pdf.layout!==reports[0]||pdf.overflow!==reports[1]||!reportsCurrent())return refuse('current-report');
   if(!equalReviewedFixedBytes(pixels[0],read(before),true,true)||!equalReviewedFixedBytes(pixels[1],read(after),true,true))return refuse('current-pixels');
   if(!inputCurrent())return refuse('current-input');
   return true;
  }catch{return refuse('current-exception');}};
  if(d.value()!==true)return held('current-native');
  const readPlacedRows=(section,edition)=>current()?collectVisualDraftSearchRows({region:region.value,section,edition,beforePixels:pixels[0],afterPixels:pixels[1],width,height}):null;
  return current()?Object.freeze({pdf,canvases,current,readPlacedRows}):null;
 }catch{return held('capture-exception');}
}
function selectedOrdinaryFrameCurrent(pdf,canvases){
 const proof=selectedOrdinaryFrameProofs.get(pdf);
 return proof?.canvases===canvases&&proof.current()===true;
}
// Only a genuinely mounted native body-only frame can protect its actual
// prior native owner footprints when images arrive. A genuinely proved
// new source-owned reflow can move target ink; an unproved legacy result
// may only retain the already mounted exact physical owner.
function nativeBodyFootprints(frame){
 try{
  const region=frame.pdf.nativeRegion,rows=region?.rows,placements=region?.placements??[],before=frame.canvases[0],after=frame.canvases[1],width=before.width,height=before.height;
  if(!placements.length)return Object.freeze([]);
  if(!Array.isArray(rows)||!Array.isArray(placements)||region.width!==width||region.height!==height||after.width!==width||after.height!==height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1)return null;
  const box=q=>{
   if(!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]>=q[2]||q[1]>=q[3])throw Error('invalid footprint');
   const x=Math.max(0,q[0]),y=Math.max(0,q[1]),r=Math.min(width,q[2]),b=Math.min(height,q[3]);if(x>=r||y>=b)throw Error('out of frame');
   return Object.freeze([x,y,r,b]);
  };
  const seen=new Set(),out=[];
  for(const r of placements){
   const members=r.memberOrdinals??[r.rowId];if(!Array.isArray(members)||!members.length||!members.every(Number.isSafeInteger)||!Array.isArray(r.boxes)||!r.boxes.length)return null;
   const sourceRows=members.map(i=>rows.find(q=>q.rowId===i));if(sourceRows.some(q=>!q||!Array.isArray(q.boxes)||!q.boxes.length))return null;
   const identity=JSON.stringify([r.rowId,r.source,r.translation,members]);
   if(seen.has(identity))return null;seen.add(identity);
   const boxes=[...r.boxes,...sourceRows.flatMap(q=>q.boxes)].map(box);
   out.push(Object.freeze({identity,boxes:Object.freeze(boxes)}));
  }
  return Object.freeze(out);
 }catch{return null;}
}
function bodyFootprintsCurrent(old,frame,before,after){
 try{
  const prior=old.bodyFootprints,proposed=nativeBodyFootprints(frame),nextBefore=frame.canvases[0],nextAfter=frame.canvases[1];
  if(!prior||!proposed)return false;
  if(!prior.length)return true;
  // The current selected renderer has independently verified source/target
  // ownership, protected original and actual compositing before it released
  // its native lease. The immutable frame receipt binds those exact pixels;
  // compare actual visible owner identity, not the prior target geometry.
  const physical=selectedOrdinaryFrameProofs.get(frame.pdf);
  if(physical?.canvases===frame.canvases){
   const visible=physical.readPlacedRows(old.doc.sections?.[old.page-1],old.doc.fileDigest);
   if(!Array.isArray(visible))return false;
   const identities=new Set(visible.map(r=>JSON.stringify([r.rowId,r.source,r.translation,r.memberOrdinals??[r.rowId]])));
   return prior.every(r=>identities.has(r.identity))&&physical.current();
  }
  // An old result without independent current source/target proof is not
  // free to invent reflow. Only exact prior mounted physical custody remains.
  if(nextBefore.width!==before.width||nextBefore.height!==before.height||nextAfter.width!==after.width||nextAfter.height!==after.height)return false;
  const same=(x,y,q)=>{
   const [a,b,r,z]=q,w=r-a,h=z-b,one=x.getContext('2d',{willReadFrequently:true})?.getImageData(a,b,w,h)?.data,two=y.getContext('2d',{willReadFrequently:true})?.getImageData(a,b,w,h)?.data;
   if(!(one instanceof Uint8ClampedArray)||!(two instanceof Uint8ClampedArray)||one.length!==w*h*4||two.length!==one.length)return false;
   for(let i=0;i<one.length;i++)if(one[i]!==two[i])return false;
   return true;
  };
  const checked=new Set();
  return prior.every(r=>{
   const match=proposed.find(q=>q.identity===r.identity&&JSON.stringify(q.boxes)===JSON.stringify(r.boxes));if(!match)return false;
   return r.boxes.every(q=>{const k=JSON.stringify(q);if(checked.has(k))return true;if(!same(before,nextBefore,q)||!same(after,nextAfter,q))return false;checked.add(k);return true;});
  });
 }catch{return false;}
}
// Exact private frame metadata only. A detached or foreign canvas cannot
// schedule another paint and a disappeared/stale revision cannot downgrade.
export function noteNativeNormalPreviewFrame(job,page,frame,before,after){
 try{
  const held=normalFrameMeta.get(frame),generation=committedRenderFrameGeneration(before);
  if(!held||held.job!==job||held.doc!==job.doc||held.page!==page||frame.canvases[0]!==before||frame.canvases[1]!==after||!generation||(!mountedGenerationIncludesPhysical(generation,frame.generation)&&frame.generation.current()!==true)||
     !committedRenderFramePairCurrent(before,after,generation))return false;
  const rows=frame.pdf.nativeRegion?.placements??[];
  if(!Array.isArray(rows))return false;
  const placements=rows.map(r=>Object.freeze({rowId:r.rowId,source:r.source,translation:r.translation,members:JSON.stringify(r.memberOrdinals??null)}));
  if(held.bodyOnly&&held.regionSeal?.current()!==true)return false;
  const bodyFootprints=held.bodyOnly?nativeBodyFootprints(frame):null;
  if(held.bodyOnly&&held.regionSeal.current()!==true)return false;
  mountedNormalFrames.set(before,{...held,after,frame,frameGeneration:frame.generation,generation,placements:Object.freeze(placements),bodyFootprints,attemptedRevision:null,attemptedInput:null});return true;
 }catch{return false;}
}
export function nativeNormalPreviewUpgradeNeeded(job,page,before,after){
 try{const held=mountedNormalFrames.get(before);if(!held||held.job!==job||held.doc!==job.doc||held.page!==page||held.after!==after)return false;
  const next=job.doc.nativeNormalPreviewRevision?.(page);return !!next&&next!==held.revision&&next!==held.attemptedRevision;
 }catch{return false;}
}
// Optional upgrade cannot replace an independently current earlier native
// frame with a refused or smaller physical result. It is a retention guard,
// not proof or a line/paragraph-count rule. A changed source generation may
// still show its new ordinary base and publish its own held status.
export function admitNativeNormalPreviewFrame(job,page,frame,before,after){
 try{
  const next=normalFrameMeta.get(frame),old=mountedNormalFrames.get(before);
  if(old?.bodyOnly&&next&&!next.bodyOnly&&old.after===after&&old.job===job&&next.job===job&&old.doc===job.doc&&next.doc===job.doc&&old.page===page&&next.page===page&&mountedStableBodyOnly(job,page,before,after)===old){
   if(old.regionSeal?.current()!==true||old.bodyFootprints?.length&&next.regionSeal?.current()!==true||frame.generation.current()!==true||!bodyFootprintsCurrent(old,frame,before,after)||frame.generation.current()!==true||mountedStableBodyOnly(job,page,before,after)!==old){old.attemptedInput=next.inputGeneration;return false;}
  }
  if(!next?.revision||!old||old.after!==after||next.job!==job||old.job!==job||next.doc!==job.doc||old.doc!==job.doc||next.page!==page||old.page!==page||old.revision===next.revision||old.frame.generation.current()!==true||!committedRenderFrameCurrent(before,old.generation)||!committedRenderFrameCurrent(after,old.generation))return true;
  if(frame.generation.current()!==true)return false;
  const previous=old.placements,proposed=frame.pdf.nativeRegion?.placements??[];
  const sameOwner=(a,b)=>a.rowId===b.rowId&&a.source===b.source&&a.translation===b.translation&&a.members===JSON.stringify(b.memberOrdinals??null);
  const outcome=job.doc.nativeNormalPreviewOutcome?.(page,next.revision);
  if((outcome==='held'||outcome==='reviewed'&&job.doc.nativeNormalPreviewApplied?.(page,next.revision,frame.pdf)===true)&&Array.isArray(previous)&&Array.isArray(proposed)&&
    previous.every(r=>proposed.some(q=>sameOwner(r,q)&&q.boxes?.length))&&frame.generation.current()===true&&old.frame.generation.current()===true&&committedRenderFrameCurrent(before,old.generation)&&committedRenderFrameCurrent(after,old.generation))return true;
  old.attemptedRevision=next.revision;return false;
 }catch{return false;}
}
// A rejected figure upgrade keeps the prior body visible until a genuinely
// different full input generation arrives. This is not a Save decision.
export function nativeBodyOnlyFigureUpgradeNeeded(job,page,before,after){
 try{const old=mountedNormalFrames.get(before);if(!old?.bodyOnly||old.after!==after||old.job!==job||old.doc!==job.doc||old.page!==page||!old.frame.generation.current()||!committedRenderFrameCurrent(before,old.generation)||!committedRenderFrameCurrent(after,old.generation))return true;
  return old.attemptedInput?.current()!==true;
 }catch{return true;}
}
const bodyFigureUpgradeAttempts=new WeakMap(),bodyFigureUpgradeMounts=new WeakMap();
export function noteMountedBodyFigureUpgrade(job,page,before,after,generation){
 try{
  if(!job?.doc||!Number.isSafeInteger(page)||page<1||!job.sections?.[page-1]||!before||!after||before===after||!generation||committedRenderFrameGeneration(before)!==generation||committedRenderFrameGeneration(after)!==generation)return false;
  const known=mountedNormalFrames.get(before),previous=bodyFigureUpgradeMounts.get(before);
  if(known&&(known.job!==job||known.doc!==job.doc||known.page!==page||known.after!==after||!known.bodyOnly)||previous&&(previous.job!==job||previous.doc!==job.doc||previous.page!==page||previous.after!==after))return false;
  bodyFigureUpgradeMounts.set(before,{job,doc:job.doc,page,after,mounted:generation});return true;
 }catch{return false;}
}
// Scheduling only. A mounted body and one exact current full input can
// request a real upgrade once, even if the old physical body lease retired.
// A different figure generation is a new request; no Preview/Save grant.
export function claimNativeBodyOnlyFigureUpgrade(job,page,before,after){
 try{
  if(!before||!after||before===after||!Number.isSafeInteger(page)||page<1)return false;
  const mounted=committedRenderFrameGeneration(before),holder=bodyFigureUpgradeMounts.get(before);
  if(!mounted||holder?.job!==job||holder.doc!==job.doc||holder.page!==page||holder.after!==after||holder.mounted!==mounted||committedRenderFrameGeneration(after)!==mounted||!nativeBodyOnlyFigureUpgradeNeeded(job,page,before,after))return false;
  const previous=bodyFigureUpgradeAttempts.get(before);
  if(previous?.job===job&&previous.doc===job.doc&&previous.page===page&&previous.after===after&&previous.mounted===mounted&&previous.input.current()===true)return false;
  const input=capturePdfPageRenderGeneration(job,page);
  if(input?.current()!==true||bodyFigureUpgradeMounts.get(before)!==holder||holder.doc!==job.doc||committedRenderFrameGeneration(before)!==mounted||committedRenderFrameGeneration(after)!==mounted)return false;
  bodyFigureUpgradeAttempts.set(before,{job,doc:job.doc,page,after,mounted,input});return true;
 }catch{return false;}
}
// An early SOP page may be selected before its body exists. Its genuine
// mounted provisional base is not the BODY-only route. Admit one fresh
// full-input render after images/reading become ready, even if the old
// page generation retired; never reattempt identical failed input.
const provisionalFigureUpgradeAttempts=new WeakMap();
export function claimProvisionalFigureUpgrade(job,page,before,after,figureRevision){
 try{
  if(!job?.doc||!Number.isSafeInteger(page)||page<1||!before||!after||before===after||typeof figureRevision!=='function')return false;
  const mounted=committedRenderFrameGeneration(before);
  if(!mounted||committedRenderFrameGeneration(after)!==mounted)return false;
  const previous=provisionalFigureUpgradeAttempts.get(before);
  if(previous?.job===job&&previous.doc===job.doc&&previous.page===page&&previous.after===after&&previous.mounted===mounted&&previous.input.current()===true)return false;
  const input=capturePdfPageRenderGeneration(job,page,undefined,{figureRevision});
  if(input?.current()!==true||committedRenderFrameGeneration(before)!==mounted||committedRenderFrameGeneration(after)!==mounted)return false;
  provisionalFigureUpgradeAttempts.set(before,{job,doc:job.doc,page,after,mounted,input});return true;
 }catch{return false;}
}
const bodyOnlyCarryTokens=new WeakMap(),stableBodyCarryData=new WeakMap();
// Structural custody is callback-free. The actual same mounted pair shares
// ONE exact committed generation; validate it once, then verify both
// private canvas registrations again. Untagged independent physical
// generations still require their own current callback.
function mountedBodyOnlyStructure(job,page,before,after){
 const old=mountedNormalFrames.get(before);
 return old?.bodyOnly&&old.after===after&&old.job===job&&old.doc===job.doc&&old.page===page&&
  old.frame.generation===old.frameGeneration&&old.frame.canvases[0]===before&&old.frame.canvases[1]===after&&
  committedRenderFrameGeneration(before)===old.generation&&committedRenderFrameGeneration(after)===old.generation?old:null;
}
function mountedCurrentBodyOnly(job,page,before,after){
 const old=mountedBodyOnlyStructure(job,page,before,after);if(!old)return null;
 if(!mountedGenerationIncludesPhysical(old.generation,old.frameGeneration)&&old.frameGeneration.current()!==true)return null;
 return mountedBodyOnlyStructure(job,page,before,after)===old&&old.generation.current()===true&&
  mountedBodyOnlyStructure(job,page,before,after)===old?old:null;
}
function mountedStableBodyOnly(job,page,before,after){
 const old=mountedBodyOnlyStructure(job,page,before,after);if(!old||!old.inputGeneration||old.regionSeal?.current()!==true)return null;
 return old.inputGeneration.current()===true&&old.regionSeal.current()===true&&mountedBodyOnlyStructure(job,page,before,after)===old?old:null;
}
// Distinct current native body reference for a later genuine disjoint
// figure composition. The caller cannot construct a corresponding token
// from pixels/metadata. It grants no paint or Save authority.
export function captureCurrentBodyOnlyPreview(job,page,before,after){
 try{
  const old=mountedBodyOnlyStructure(job,page,before,after);
  if(!old||!old.bodyFootprints?.length||old.frame.pdf.nativeRegion?.page!==page)return null;
  if(old.carryToken)return readCurrentBodyOnlyPreview(old.carryToken,{doc:job.doc,page})?old.carryToken:null;
  const seal=old.regionSeal;if(!seal?.current())return null;
  const nativeRegion=seal.value;
  let valid=true,physicalValid=true;
  const bodyCurrent=()=>{if(!valid)return false;try{return valid=mountedStableBodyOnly(job,page,before,after)===old;}catch{return valid=false;}};
  const current=()=>{if(!physicalValid)return false;try{return physicalValid=bodyCurrent()&&mountedCurrentBodyOnly(job,page,before,after)===old&&bodyCurrent();}catch{return physicalValid=false;}};
  if(!bodyCurrent())return null;
  const token=Object.freeze({}),data=Object.freeze({before,after,nativeRegion,current,paintAuthority:false,saveAuthority:false});
  const entry={doc:job.doc,page,data,old,bodyCurrent};bodyOnlyCarryTokens.set(token,entry);stableBodyCarryData.set(data,entry);old.carryToken=token;return token;
 }catch{return null;}
}
export function readCurrentBodyOnlyPreview(token,{doc,page}={}){
 try{const r=bodyOnlyCarryTokens.get(token);return r?.doc===doc&&r.page===page&&r.bodyCurrent()?r.data:null;}catch{return null;}
}
// Only a genuine body artifact admitted at an actual current mount.
// The consumer must still prove the fresh owner identity and actual
// source/target/foreign pixels; this supplies no current physical claim.
export function readStableBodyCarryData(data){try{const r=stableBodyCarryData.get(data);return r?.bodyCurrent()===true?Object.freeze({bodyCurrent:r.bodyCurrent}):null;}catch{return null;}}

// A direct full upgrade may refuse without returning a private frame.
// Do not paint its generic PDF fallback over a still-current native body.
export function retainNativeBodyOnlyFrameOnRefusal(job,page,before,after,inputGeneration){
 try{const old=mountedStableBodyOnly(job,page,before,after);if(!old||!old.placements.length)return false;
  if(inputGeneration?.current()!==true)return true;
  old.attemptedInput=inputGeneration;return true;
 }catch{return false;}
}
function currentDamagedPreviewCover(cover){
 try{const descriptor=Object.getOwnPropertyDescriptor(cover,'current');return !!descriptor&&Object.hasOwn(descriptor,'value')&&typeof descriptor.value==='function'&&descriptor.value()===true&&Object.getOwnPropertyDescriptor(cover,'current')?.value===descriptor.value;}catch{return false;}
}
// Capture what the real writer was offered, not whether each owner could
// physically fit. These immutable source/target/ordinal descriptors survive
// an unrelated lazy page hydration without transferring old paint authority.
function deliveredAdaptiveOwnerSignature(cover,page){
 try{
  if(cover==null)return Object.freeze([]);
  if(cover.page!==page||!currentDamagedPreviewCover(cover))return null;
  const rows=cover.rows??[],local=cover.localMultilineRows??[],supplemental=cover.supplementalGroups??[];
  if(!Array.isArray(rows)||!Array.isArray(local)||!Array.isArray(supplemental))return null;
  const result=[];
  const append=(r,mode)=>{
   if(!r||!Number.isSafeInteger(r.ordinal)||r.ordinal<0||typeof r.source!=='string'||typeof r.target!=='string')return false;
   const group=r.group?.ordinals??[];
   if(!Array.isArray(group)||group.some(n=>!Number.isSafeInteger(n)||n<0))return false;
   const role=r.recoveredRunIn?'recovered':r.reviewedCompletePair?'reviewed-pair':r.group?'group':r.mark||r.primaryReading?'primary':r.ordinaryDraftOwner?'ordinary':'row';
   result.push(JSON.stringify([mode,r.ordinal,r.source,r.target,role,group]));return true;
  };
  if(rows.some(r=>!append(r,'adaptive'))||local.some(r=>typeof r.current!=='function'||!r.current()||!append(r,'local')))return null;
  // The complete source-owned supplement is offered directly to the same
  // painter, not through adaptive rows. A frame captured before this group
  // existed must not be reused just because other owner descriptors match.
  for(const r of supplemental){
   if(typeof r?.current!=='function'||!r.current()||!Array.isArray(r.ordinals)||!r.ordinals.length||new Set(r.ordinals).size!==r.ordinals.length||r.ordinals.some(n=>!Number.isSafeInteger(n)||n<0)||typeof r.source!=='string'||typeof r.target!=='string')return null;
   result.push(JSON.stringify(['supplemental',r.ordinals[0],r.source,r.target,'group',r.ordinals]));
  }
  if(!currentDamagedPreviewCover(cover))return null;
  return Object.freeze([...new Set(result)].sort());
 }catch{return null;}
}
function deliveredAdaptiveOwnersCover(expected,delivered,page){
 const needed=deliveredAdaptiveOwnerSignature(expected,page);
 return needed!==null&&(!needed.length||Array.isArray(delivered)&&needed.every(row=>delivered.includes(row)));
}
// An offered supplemental signature proves delivery intent, not that the
// foreground (without the dedicated background visual lane) committed this
// whole owner. Only the actual mounted source/target record or independently
// approved complete separate owner placement can avoid the necessary one
// background attempt. Existing genuine background attempts remain reusable.
export function cachedForegroundSupplementalOwnersMounted({cover,page,nativeRegion,nativeSection,body}={}){
 try{
  if(cover==null)return true;
  if(cover.page!==page||!currentDamagedPreviewCover(cover))return false;
  const groups=cover.supplementalGroups??[];if(!Array.isArray(groups))return false;if(!groups.length)return true;
  const rows=nativeRegion?.placements;if(!Array.isArray(rows))return false;
  const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  const physical=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
  return groups.every(g=>{
   if(typeof g?.current!=='function'||!g.current()||!Array.isArray(g.ordinals)||!g.ordinals.length)return false;
   const hits=rows.filter(r=>r.wholeNativeGroup===true&&r.rowId===g.ordinals[0]&&same(r.memberOrdinals,g.ordinals)&&r.source===g.source&&r.translation===g.target&&Array.isArray(r.boxes)&&r.boxes.length&&r.boxes.every(physical));
   return hits.length===1||hits.length===0&&currentApprovedSeparateWholeVisualReading(g,{body,frameRows:rows,nativeSection});
  })&&currentDamagedPreviewCover(cover);
 }catch{return false;}
}
// Foreground quick preview can deliberately leave native owners for the
// dedicated current-source painter. A delivered adaptive signature is not
// evidence that this exact owner was painted. Only check caches that still
// contain the actual deferred source record; completed frames and a genuine
// previous dedicated worker result are never repainted for this reason.
export function cachedForegroundDeferredNativeOwnersMounted({frame,region,section,body,edition,page,readRetainedGroups=()=>[]}={}){
 try{
  const layout=frame?.pdf?.layout??[],overflow=frame?.pdf?.overflow??[],deferred=r=>r?.page===page&&r.kind==='native-ordinary-current-source-pending'&&r.state==='unsupported-layout';
  if(![...layout,...overflow].some(deferred))return true;
  const [before,after]=frame.canvases,w=before.width,h=before.height;
  if(before===after||after.width!==w||after.height!==h||frame.generation.current()!==true)return false;
  const read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const rows=collectVisualDraftSearchRows({region,section,edition,beforePixels:read(before),afterPixels:read(after),width:w,height:h});
  if(!rows||frame.generation.current()!==true)return false;
  const report=currentVisualDraftReport({section,body,rows,layout,overflow,page,retainedGroups:readRetainedGroups()});
  return ![...report.layout,...report.overflow].some(deferred);
 }catch{return false;}
}
// Each exact cached render owns its finite authored phase history. A
// subsequent same-page, same-generation caller receives that actual
// history and future phases, not the stale comparison ticket's callback.
// Unknown/dynamic phase data is never retained or replayed.
const adaptiveReplayStages=new Set('adaptive-filtered-source-bound adaptive-filtered-source-cohort-held adaptive-filtered-source-crop-baseline adaptive-filtered-source-crop-current adaptive-filtered-source-current adaptive-filtered-source-full-baseline adaptive-filtered-source-full-current adaptive-filtered-source-full-raw-exterior-held adaptive-filtered-source-open adaptive-filtered-source-render adaptive-filtered-source-retained-full-current adaptive-filtered-source-whole-owner-render-held adaptive-group-carrier-held adaptive-group-hook-enter adaptive-group-source-binding-held adaptive-group-source-current adaptive-group-source-held adaptive-group-source-member-held adaptive-group-source-multiline-held adaptive-group-source-native-owner-held adaptive-group-source-owner-held adaptive-group-source-union-held adaptive-hook-carrier-enter adaptive-hook-carrier-held adaptive-hook-current-held adaptive-hook-enter adaptive-hook-precondition-held adaptive-hook-source-enter adaptive-hook-source-held adaptive-hook-unit-held adaptive-host-cleanup-held adaptive-host-clip-held adaptive-host-context-held adaptive-host-current-held adaptive-host-exception-held adaptive-host-frame-proof-held adaptive-host-input-held adaptive-host-outside-owner-held adaptive-host-prior-delta-held adaptive-host-prior-base-delta-held adaptive-host-prior-protected-delta-held adaptive-host-prior-empty-delta-held adaptive-host-neighbor-delta-held adaptive-host-vector-delta-held adaptive-host-prior-protected-held adaptive-host-retained-frame-current adaptive-host-scale-held adaptive-host-scope-held adaptive-host-scratch-held adaptive-host-terminal-held adaptive-host-viewport-held adaptive-host-write-held adaptive-owner-accepted adaptive-owner-already-placed adaptive-owner-body-carry-current adaptive-owner-body-carry-prior-token-held adaptive-owner-compose-current adaptive-owner-compose-held adaptive-owner-loop-enter adaptive-owner-prepare-current adaptive-owner-prepare-held adaptive-preview-direct-current adaptive-preview-direct-glyph-layer adaptive-preview-direct-glyph-layer-current adaptive-preview-direct-glyph-rows adaptive-preview-direct-physical adaptive-preview-direct-source-claimed-held adaptive-preview-isolated-source adaptive-preview-isolated-target adaptive-preview-optical-graph adaptive-preview-optical-graph-current adaptive-preview-optical-image-copy adaptive-preview-optical-image-copy-current adaptive-preview-physical adaptive-preview-reopen adaptive-preview-resource-current adaptive-preview-source-clip adaptive-preview-source-clip-current adaptive-preview-source-neighbor-start adaptive-preview-source-neighbor-original-reused adaptive-preview-source-neighbor-end adaptive-preview-source-vector-start adaptive-preview-source-vector-original-reused adaptive-preview-source-vector-end adaptive-preview-source-recorded-envelope-start adaptive-preview-source-recorded-envelope-end adaptive-preview-source-filter-start adaptive-preview-source-filter-end adaptive-preview-source-measured-start adaptive-preview-source-measured-end adaptive-preview-source-paint-support-current adaptive-preview-source-paint-support-held adaptive-read-clean adaptive-read-original adaptive-save-resource-proof adaptive-save-selectable-carrier adaptive-save-selectable-readback adaptive-source-filter-exterior-retained adaptive-source-readback adaptive-target-fit adaptive-target-fit-current adaptive-target-fit-held adaptive-target-line-contract-held adaptive-target-visible body-only-figure-source-held body-only-verified-no-figure-paint direct-adaptive-cover-current-held direct-adaptive-cover-delivered direct-adaptive-cover-rebound direct-cache-hit direct-export-enter direct-export-no-frame direct-owner-composition-boundary ordinary-primary-authored-font-boundary ordinary-primary-combined-omission ordinary-primary-current-target ordinary-primary-isolated-omission ordinary-primary-omission-hash ordinary-primary-resource-graph-authored-ref-count-held ordinary-primary-resource-graph-candidate-binding-held ordinary-primary-resource-graph-current ordinary-primary-resource-graph-current-held ordinary-primary-resource-graph-held ordinary-primary-source-font-membership-held ordinary-primary-source-font-role-held ordinary-primary-source-line-membership-held ordinary-primary-source-line-show-missing ordinary-primary-source-paint-operators-held ordinary-primary-source-protected-inventory-held ordinary-primary-source-protected-overlap-held ordinary-primary-source-rebind-held ordinary-primary-source-selected-items-held ordinary-primary-source-session-held ordinary-primary-source-style ordinary-primary-source-style-semantic-held ordinary-primary-source-transcript-held'.split(' '));
function createCachedAdaptiveObservation(observer){
 const history=[];let active=observer;
 const vectorCounts=phase=>{if(typeof phase!=='string')return false;const q=/^avm-(?:a((?:-(?:0|[1-9][0-9]{0,6})){7})|b((?:-(?:0|[1-9][0-9]{0,6})){5}))$/u.exec(phase);return !!q&&(q[1]??q[2]).slice(1).split('-').every(x=>Number(x)<=1440000);};
 const ownerRefusal=phase=>{if(typeof phase!=='string')return false;const match=/^asp-(?:l[1-5]|m[1-9]|s1|p[1-8]|r[1-9]|u[1-7]|n(?:0[1-9a-f]|[1-7][0-9a-f]))[go]-([1-9][0-9]{0,3})-[a-f0-9]{64}$/u.exec(phase);return !!match&&Number(match[1])<=6000;};
 const emit=phase=>{if((adaptiveReplayStages.has(phase)||vectorCounts(phase)||ownerRefusal(phase))&&history.at(-1)!==phase){if(history.length>=48)history.splice(8,1);history.push(phase);}try{active?.(phase);}catch{}};
 const rebind=(next,current)=>{const held=()=>{active=null;return false;};try{if(typeof current!=='function'||current()!==true)return held();
  active=next;for(const phase of history){if(current()!==true)return held();try{active?.(phase);}catch{}if(current()!==true)return held();}
  return current()===true||held();
 }catch{return held();}};
 return Object.freeze({emit,rebind});
}
// A no-figure-paint promotion is only visual figure evidence. It cannot
// silently credit a newly selected native adaptive owner absent from the
// existing body frame's actual current native placement.
function priorBodyAlreadyHasAdaptiveOwners(old,cover){
 try{
  if(!cover)return true;
  const pdf=old?.frame?.pdf,proof=Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent'),placements=pdf?.nativeRegion?.placements;
  if(!proof||!Object.hasOwn(proof,'value')||typeof proof.value!=='function'||!Array.isArray(placements)||!Array.isArray(cover.rows)||!currentDamagedPreviewCover(cover)||proof.value()!==true)return false;
  const good=cover.rows.every(r=>placements.filter(p=>p.rowId===r.ordinal&&p.source===r.source&&p.translation===r.target&&Array.isArray(p.boxes)&&p.boxes.length&&(!r.group||p.wholeNativeGroup===true&&Array.isArray(p.memberOrdinals)&&r.group.ordinals.length===p.memberOrdinals.length&&r.group.ordinals.every((n,i)=>n===p.memberOrdinals[i]))).length===1);
  return good&&Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent')?.value===proof.value&&proof.value()===true&&currentDamagedPreviewCover(cover);
 }catch{return false;}
}
// The two-frame cache may already hold a completed full visible page. An
// explicit selection would otherwise request the faster provisional base and
// replace the stronger still-current frame. Return only the exact old inputs;
// getPdfDirectPreview still rechecks the entire scope and render generation.
export function currentSettledFullPreviewInputs(job,page,{nativeScopedPreview=false,imageCurrent,figureRevision,uiCurrent,nativeOrdinaryVisualDraftOverlay=false}={}){
 try{
  if(savePreviewReservation||typeof uiCurrent!=='function'||uiCurrent()!==true||typeof job?.doc?.nativeNormalPreviewRevision!=='function')return null;
  const state=directFrames.get(job),old=state?.cache.get(page),scope=old?.scope;
  if(!old?.visible||old.pending!==false||old.visualDraftOverlay!==(nativeOrdinaryVisualDraftOverlay===true)||!scope||scope[9]!==true||scope[11]!==false||scope[12]!==null||scope[13]!==false)return null;
  const current=()=>{
   if(old.generation.current()!==true)return false;
   const figure=previewVisualFigureReader(job,page,figureRevision).figure(job,page);
   return directFrames.get(job)===state&&state.cache.get(page)===old&&uiCurrent()===true&&
    [job.doc,job.sections[page-1],figure,job.repairs,job.glossary,nativeScopedPreview,imageCurrent].every((v,i)=>scope[i]===v)&&
    scope[10]===job.doc.nativeNormalPreviewRevision(page)&&(!old.cover||currentDamagedPreviewCover(old.cover))&&
    (!old.adaptive||currentDamagedPreviewCover(old.adaptive))&&(!old.requestedAdaptive||old.requestedAdaptive===old.adaptive)&&old.generation.current()===true;
  };
  if(!current()||!current())return null;
  return Object.freeze({damaged:old.cover,adaptive:old.adaptive});
 }catch{return null;}
}
const completedNativePreviewFiles=new WeakMap();
// No native final artifact is created from a canvas or a caller-supplied
// byte object. The opaque host proof has already bound its native content
// and current visible pixels. Whole document reading/repair revision stays
// independent of the selected preview lifetime and its cancel signal.
function retainCompletedNativePreviewFile(job,pdf,fullGeneration,figureRevision){
 try{
  const doc=job.doc;
  if(!fullGeneration?.current()||fullGeneration.doc!==doc||doc.sections.length!==1)return false;
  if(pdf?.nativePreparedApprovedArtifact){const p=readProtectedNativePreparedArtifact(pdf.nativePreparedApprovedArtifact,doc);if(!p||!fullGeneration.current())return false;completedNativePreviewFiles.set(job,{doc,fullGeneration,prepared:true,token:pdf.nativePreparedApprovedArtifact});return true;}
  if(!pdf?.nativeFinalSingletonPreview)return false;
  const out=readReviewedSingletonFinalPreview(pdf.nativeFinalSingletonPreview,doc),body=job.sections[0],image=job.imageSections[0];
  if(!out||!body||!Array.isArray(body.result)||body.result.length!==body.lines?.length||!Array.isArray(body.unresolved)||body.unresolved.length!==body.result.length||body.unresolved.some(Boolean)||!Array.isArray(job.repairs)||job.repairs.length)return false;
  const inventory=doc.graphicInventoryAt?.(1),emptyFigure=(!image||Array.isArray(image.lines)&&image.lines.length===0)&&inventory?.needsQuickScan===false&&inventory.rasterCount===0&&inventory.annotation===false&&inventory.unboundRaster===false;
  if(!emptyFigure&&!(typeof figureRevision==='function'&&currentImageNoPaintDisposition(doc,1,image,figureRevision())==='verified-no-paint'))return false;
  const norm=v=>typeof v==='string'?v.normalize('NFC').replace(/\s+/gu,''):'',text=norm(out.searchText),counts=new Map();
  for(const target of body.result){const t=norm(target);if(!t)return false;counts.set(t,(counts.get(t)??0)+1);}
  for(const [target,count] of counts){let from=0;for(let i=0;i<count;i++){const at=text.indexOf(target,from);if(at<0)return false;from=at+target.length;}}
  if(!fullGeneration.current())return false;
  completedNativePreviewFiles.set(job,{doc,fullGeneration,token:pdf.nativeFinalSingletonPreview});return true;
 }catch{return false;}
}
// Current completed source artifact can satisfy background placement work
// only after the real current UI mounted it. Never suppress a changed
// body/figure revision, newly loaded page, unmounted or forged token.
export function noteMountedPreparedNativePreviewFile(job,token,digest,fullGeneration){
 const doc=job?.doc,p=readLogicalProtectedNativePreparedArtifact(token,doc);
 if(!p||p.digest!==digest||doc.sections.length!==1||fullGeneration?.doc!==doc||fullGeneration.current()!==true)return false;
 // Seal the actual post-mount document/figure revision, not a generation
 // captured before native layout and UI publication. The same immutable
 // artifact token remains the required physical proof.
 completedNativePreviewFiles.set(job,{doc,fullGeneration,prepared:true,token,mountedDigest:digest});return true;
}
export function currentMountedPreparedNativePreviewFile(job){
 try{const r=completedNativePreviewFiles.get(job),doc=job?.doc;if(!r?.prepared||r.doc!==doc||doc.sections.length!==1||!r.mountedDigest||!r.fullGeneration.current())return false;
 const p=readLogicalProtectedNativePreparedArtifact(r.token,doc);return !!p&&p.digest===r.mountedDigest;}catch{return false;}
}
export function readCompletedNativePreviewFile(job,generation){
 try{
  const r=completedNativePreviewFiles.get(job),doc=job.doc;
  if(!r||r.doc!==doc||generation?.doc!==doc||!generation.current()||!r.fullGeneration.current()){if(r)completedNativePreviewFiles.delete(job);return null;}
  if(r.prepared){const p=readProtectedNativePreparedArtifact(r.token,doc);return p&&generation.current()&&r.fullGeneration.current()?{blob:p.blob,layout:structuredClone(p.layout),overflow:[],laidOutPages:1,preparedNativeCurrent:true,preparedNativeSHA:p.digest,protectedSupplementRows:p.protectedSupplementRows}:null;}
  const out=readReviewedSingletonFinalPreview(r.token,doc);
  return out&&generation.current()&&r.fullGeneration.current()?{blob:out.blob,layout:structuredClone(out.layout),overflow:[],laidOutPages:1}:null;
 }catch{return null;}
}
export function getPdfDirectPreview(job,page,allocate,{shouldStop,allocateTarget,nativeScopedPreview=false,imageCurrent,background=false,nativeReviewedDamagedCover=null,nativeOrdinaryAdaptiveCover=null,nativeOrdinaryAdaptiveObserve=null,refreshNativeOrdinaryAdaptiveCover=null,nativeNormalPreviewReady=null,bodyOnly=false,priorBodyPreview=null,figureRevision=null,uiCurrent=null,uiPhase=null,prioritizeRecognition=false,nativeBasePreviewOnly=false,nativeOrdinaryVisualDraftOverlay=false,retainedOrdinaryBlocked=null,retainedOrdinaryTerms=null,retainedOrdinarySplitReadings=[]}={}){
 cancelBackgroundVerification();
 if(savePreviewReservation)return Promise.resolve(null);
 pdfPreviewSections(job.doc.sections??job.sections,page);
 let state=directFrames.get(job);
 if(!state){state={cache:new Map(),tail:Promise.resolve(),last:null};directFrames.set(job,state);}
 const observation=createCachedAdaptiveObservation(nativeOrdinaryAdaptiveObserve),note=observation.emit;
 const visualReader=previewVisualFigureReader(job,page,figureRevision),figure=bodyOnly?undefined:visualReader.figure(job,page);
 const cover=!nativeBasePreviewOnly&&currentDamagedPreviewCover(nativeReviewedDamagedCover)?nativeReviewedDamagedCover:null;
 const adaptive=!nativeBasePreviewOnly&&currentDamagedPreviewCover(nativeOrdinaryAdaptiveCover)?nativeOrdinaryAdaptiveCover:null;
 const managedNormal=typeof nativeNormalPreviewReady==='function'&&typeof allocateTarget!=='function'&&typeof job.doc.nativeNormalPreviewRevision==='function';
 if(bodyOnly&&(!managedNormal||imageCurrent!==undefined)||priorBodyPreview!==null&&(!managedNormal||bodyOnly||!readCurrentBodyOnlyPreview(priorBodyPreview,{doc:job.doc,page})))return Promise.reject(new StaleRenderGenerationError());
 if(uiCurrent!==null&&(typeof allocateTarget==='function'||typeof uiCurrent!=='function'||uiCurrent()!==true))return Promise.reject(new StaleRenderGenerationError());
 const normalRevision=managedNormal?job.doc.nativeNormalPreviewRevision(page):null;
 let completedUnknownGeneration=null;
 // A genuine completed image source with no paint instructions cannot
 // change the already verified body pixels. Rebind the same exact mounted
 // body artifact to the fresh full figure generation, never export again.
 if(priorBodyPreview&&managedNormal&&typeof figureRevision==='function'){
  const r=bodyOnlyCarryTokens.get(priorBodyPreview),old=r?.old;
  const disposition=()=>{try{const actual=figureFor(job,page),revision=figureRevision(),value=currentImageNoPaintDisposition(job.doc,page,actual,revision);return figureFor(job,page)===actual?value:null;}catch{return null;}};
  const decision=disposition();
  if(decision==='unknown-no-paint'&&r?.bodyCurrent()===true){
   // The exact OCR ledger is complete but visual meaning/ownership is
   // unknown. Never promote the old body as a verified no-paint frame.
   // Do complete the normal current preview with the held figure input;
   // its ordinary exporter preserves unresolved original artwork and
   // retains the independent unknown source/semantic/Save status.
   const heldDoc=job.doc,heldFigure=figureFor(job,page);
   const frozen=capturePdfPageRenderGeneration(job,page,imageCurrent,{bodyOnly:false,figureRevision,visualReader});
   const still=()=>{try{return frozen?.current()===true&&job.doc===heldDoc&&figureFor(job,page)===heldFigure&&visualReader.figure(job,page)===figure&&disposition()==='unknown-no-paint'&&frozen.current()===true;}catch{return false;}};
   if(!still())return Promise.reject(new StaleRenderGenerationError());
   note('body-only-figure-source-held');if(!still())return Promise.reject(new StaleRenderGenerationError());
   try{uiPhase?.('ui-body-figure-source-held');}catch{}
   if(!still())return Promise.reject(new StaleRenderGenerationError());
   completedUnknownGeneration=frozen;
  }
  if(decision==='verified-no-paint'&&old?.visualDraftOverlay===(nativeOrdinaryVisualDraftOverlay===true)&&old?.revision===normalRevision&&r.data.current()===true&&(!nativeOrdinaryAdaptiveCover||adaptive&&priorBodyAlreadyHasAdaptiveOwners(old,adaptive))){
   const generation=capturePdfPageRenderGeneration(job,page,imageCurrent,{bodyOnly:false,figureRevision,visualReader}),oldPhysical=old.frameGeneration,seal=old.regionSeal;let live=true;
   const adaptiveCurrent=()=>!nativeOrdinaryAdaptiveCover||!!adaptive&&priorBodyAlreadyHasAdaptiveOwners(old,adaptive);
   const current=()=>{try{return live=live&&adaptiveCurrent()&&generation?.current()===true&&disposition()==='verified-no-paint'&&seal.current()===true&&oldPhysical.current()===true&&seal.current()===true&&generation.current()===true&&adaptiveCurrent();}catch{return live=false;}};
   if(current()&&r.data.current()===true&&current()){
    const frame={pdf:old.frame.pdf,canvases:old.frame.canvases,generation:Object.freeze({current})};
    normalFrameMeta.set(frame,{job,doc:job.doc,page,revision:normalRevision,bodyOnly:false,visualDraftOverlay:nativeOrdinaryVisualDraftOverlay===true,inputGeneration:generation,regionSeal:seal});note('body-only-verified-no-figure-paint');try{uiPhase?.('ui-body-figure-no-paint-current');}catch{}
    if(!current()){normalFrameMeta.delete(frame);return Promise.resolve(null);}return Promise.resolve(frame);
   }
  }
 }
 const scope=[job.doc,job.sections[page-1],figure,job.repairs,job.glossary,nativeScopedPreview,imageCurrent,cover,adaptive,managedNormal,normalRevision,bodyOnly,priorBodyPreview,nativeBasePreviewOnly];
 const generation=completedUnknownGeneration??capturePdfPageRenderGeneration(job,page,imageCurrent,{bodyOnly,figureRevision,visualReader});
 const fullNativeGeneration=!background&&!bodyOnly&&!nativeBasePreviewOnly&&job.doc.sections?.length===1&&typeof figureRevision==='function'?captureDocumentRenderGeneration(job,()=>figureRevision()):null;
 requireCurrentRenderGeneration(generation);
 const old=state.cache.get(page);
 if(old&&old.visualDraftOverlay===(nativeOrdinaryVisualDraftOverlay===true)&&!!old.visible===(uiCurrent!==null)&&old.generation.current()&&(!old.cover||currentDamagedPreviewCover(old.cover))&&(!adaptive||currentDamagedPreviewCover(adaptive))&&scope.every((item,i)=>item===old.scope[i])&&(!nativeOrdinaryAdaptiveCover||nativeBasePreviewOnly||adaptive||old.requestedAdaptive===nativeOrdinaryAdaptiveCover)){
  if(background!==true)old.background=false;
  if(uiCurrent&&old.visible){old.uiCurrent=uiCurrent;old.uiPhase=uiPhase;old.refreshAdaptive=refreshNativeOrdinaryAdaptiveCover;old.prioritizeRecognition=nativeScopedPreview&&prioritizeRecognition===true;notifyRecognitionPriority();}
  state.cache.delete(page);state.cache.set(page,old);state.last=old;
  const exact=()=>directFrames.get(job)===state&&state.cache.get(page)===old&&old.generation.current()===true&&(!adaptive||currentDamagedPreviewCover(adaptive))&&scope.every((item,i)=>item===old.scope[i])&&(!uiCurrent||uiCurrent()===true);
  if(!old.observation.rebind(nativeOrdinaryAdaptiveObserve,exact))return Promise.reject(new StaleRenderGenerationError());
  old.observation.emit("direct-cache-hit");if(!exact())return Promise.reject(new StaleRenderGenerationError());return old.promise;
 }
 // Only the actual active holder may be retired. A newer queued
 // request cannot hide the still-running old selected page. Fallback
 // output and direct output share this same visible UI custody.
 const previousOrdinary=!nativeBasePreviewOnly&&!bodyOnly&&managedNormal&&old?.pending===false&&old.visualDraftOverlay===(nativeOrdinaryVisualDraftOverlay===true)&&old.scope.at(-1)===true&&old.scope.slice(0,5).every((x,i)=>x===scope[i])&&old.generation.current()===true?old:null;
 const value={scope,generation,cover,adaptive,visualDraftOverlay:nativeOrdinaryVisualDraftOverlay===true,deliveredAdaptiveSignature:null,requestedAdaptive:nativeBasePreviewOnly?null:nativeOrdinaryAdaptiveCover,observation,refreshAdaptive:refreshNativeOrdinaryAdaptiveCover,background:background===true,promise:null,uiCurrent,uiPhase,pending:true,visible:null,page,prioritizeRecognition:nativeScopedPreview&&prioritizeRecognition===true};
 const visible=value.visible=makeVisibleUiLease(job,page,value);visible?.observe('ui-direct-queued');retireStaleVisibleExports(visible);
 state.cache.delete(page);state.cache.set(page,value);state.last=value;
 const protectedPreparationPages=job.doc.nativePreviewPreparationPages?.()??[];
 // Existing ordinary working set does not evict a separately required
 // current strict source artifact before Save. No new page/zoom cap.
 let ordinaryKeys=[...state.cache.keys()].filter(p=>!protectedPreparationPages.includes(p));
 while(ordinaryKeys.length>2){state.cache.delete(ordinaryKeys.shift());}

 value.promise=state.tail.then(async()=>{
  if(savePreviewReservation||directFrames.get(job)!==state||state.last!==value)return null;
  visible?.observe('ui-direct-enter');requireCurrentRenderGeneration(generation);
  let priorOrdinaryBase=null;
  if(previousOrdinary){
   try{
    const prior=await previousOrdinary.promise,before=prior?.canvases?.[0],after=prior?.canvases?.[1],held=before&&mountedNormalFrames.get(before);
    const current=()=>{try{return held?.frame===prior&&held.job===job&&held.doc===job.doc&&held.page===page&&held.after===after&&mountedNormalFrames.get(before)===held&&prior.generation.current()===true&&generation.current()===true&&committedRenderFrameCurrent(before,held.generation)&&committedRenderFrameCurrent(after,held.generation);}catch{return false;}};
    if(current()){priorOrdinaryBase={result:prior.pdf,current};visible?.observe('ui-ordinary-prior-current');}
    else visible?.observe('ui-ordinary-prior-mount-held');
   }catch{visible?.observe('ui-ordinary-prior-mount-held');}
  }else if(!nativeBasePreviewOnly&&!bodyOnly&&managedNormal)visible?.observe('ui-ordinary-prior-input-held');
  const canvases=allocate();
  const localHost=typeof allocateTarget==='function';
  const stopped=()=>directFrames.get(job)!==state||localHost&&state.last!==value||value.pending&&value.uiCurrent&&value.uiCurrent()!==true||shouldStop?.();
  const notifyNormal=()=>{try{if(managedNormal&&directFrames.get(job)===state&&state.last===value&&job.doc===scope[0]&&generation.current()===true&&job.doc.nativeNormalPreviewRevision(page)!==normalRevision)nativeNormalPreviewReady();}catch{}};
  let deliveredAdaptive=null,selectedFinalAttempted=false,selectedFinal=null;
  const pdf=await runPdfPreviewExport(job,generation,stopped,()=>value.background,async (signal,uiCheckpoint)=>{
   visible?.observe('ui-direct-export-start');
   // Selection and work are separated by the actual wait/visible queue.
   // An independently held owner lease is not a new translation request.
   // Reacquire only once, from the same exact current selected page, before
   // any PDF carrier work begins. Never refresh a stale render generation.
   const selectedCurrent=()=>!signal.aborted&&!stopped()&&job.doc===scope[0]&&generation.current()===true;
   if(!selectedCurrent())throw new StaleRenderGenerationError();
   deliveredAdaptive=currentDamagedPreviewCover(value.adaptive)?value.adaptive:null;
   if(!deliveredAdaptive&&value.requestedAdaptive&&typeof value.refreshAdaptive==='function'){
    const fresh=value.refreshAdaptive(note);
    if(!selectedCurrent())throw new StaleRenderGenerationError();
    if(fresh?.page===page&&fresh.surface===value.requestedAdaptive?.surface&&currentDamagedPreviewCover(fresh)){
     deliveredAdaptive=fresh;value.adaptive=fresh;scope[8]=fresh;note('direct-adaptive-cover-rebound');
    }
   }
   if(deliveredAdaptive&&!currentDamagedPreviewCover(deliveredAdaptive))deliveredAdaptive=null;
   if(value.requestedAdaptive)note(deliveredAdaptive?'direct-adaptive-cover-delivered':'direct-adaptive-cover-current-held');
   const deliveredDamaged=currentDamagedPreviewCover(cover)?cover:null;
   if(!selectedCurrent())throw new StaleRenderGenerationError();
   if(deliveredAdaptive&&!currentDamagedPreviewCover(deliveredAdaptive)){
    deliveredAdaptive=null;note('direct-adaptive-cover-current-held');
    if(!selectedCurrent())throw new StaleRenderGenerationError();
   }
   value.deliveredAdaptiveSignature=deliveredAdaptiveOwnerSignature(deliveredAdaptive,page);
   const captureSelectedFinal=pdf=>{
    if(selectedFinalAttempted){visible?.observe('ui-direct-selected-capture-repeated-held');return false;}
    selectedFinalAttempted=true;
    if(!selectedCurrent()||!currentDamagedPreviewCover(deliveredAdaptive)){visible?.observe('ui-direct-selected-capture-input-held');return false;}
    selectedFinal=captureSelectedOrdinaryFrameProof(pdf,canvases,()=>job.doc===scope[0]&&generation.current()===true&&currentDamagedPreviewCover(deliveredAdaptive),phase=>visible?.observe(phase));
    return !!selectedFinal;
   };
   // Foreground and background consume the same live retained ordinary source
   // reading. Bind only this selected page to the current native generation,
   // before any owner measures target vacancy. No retained frame/paint authority.
   const retainedDoc=job.doc,retainedBody=job.sections,retainedPage=retainedBody[page-1],retainedSection=retainedDoc.sections?.[page-1],retainedUnits=retainedSection?.units;
   const retainedControl=value.visualDraftOverlay&&!nativeBasePreviewOnly&&typeof retainedOrdinaryBlocked==='function'&&retainedPage&&Array.isArray(retainedUnits)?{
    nativeRetainedOrdinaryBody:retainedBody,nativeRetainedOrdinaryTerms:retainedOrdinaryTerms,nativeRetainedOrdinarySplitReadings:retainedOrdinarySplitReadings,
    nativeRetainedOrdinaryBlocked:(p,i)=>{try{
     if(p!==page||!Number.isSafeInteger(i)||i<0||!selectedCurrent()||job.doc!==retainedDoc||job.sections!==retainedBody||retainedBody[p-1]!==retainedPage||retainedDoc.sections[p-1]!==retainedSection||retainedSection.units!==retainedUnits)return true;
     const unit=retainedUnits[i];return !unit||retainedOrdinaryBlocked(unit)!==false||!selectedCurrent()||retainedUnits[i]!==unit;
    }catch{return true;}}
   }:{};
   const output=await job.doc.export(bodyOnly?[]:previewImageNotes(job,page,figure),job.repairs,page,canvases,{signal,shouldStop:()=>signal.aborted||stopped(),allocateTarget,nativeScopedPreview,nativeReviewedCurrent:generation.current,nativePriorBodyPreview:priorBodyPreview,nativePriorOrdinaryBase:priorOrdinaryBase,nativeGraphicReuseGlossary:typeof job.glossary==='string'?job.glossary:null,nativeBodyOnlyPreview:bodyOnly,nativeBasePreviewOnly,nativeOrdinaryVisualDraftOverlay:value.visualDraftOverlay,...retainedControl,...(value.visualDraftOverlay&&!localHost&&deliveredAdaptive&&!deliveredDamaged?{nativeOrdinarySelectedFinalFrame:captureSelectedFinal}:{}),...(uiCheckpoint?{uiCheckpoint,uiLayoutPhase:visible.observe}:{}),nativeReviewedDamagedCover:deliveredDamaged,nativeOrdinaryAdaptiveCover:deliveredAdaptive,nativeOrdinaryAdaptiveObserve:note,...(managedNormal?{nativeNormalPreviewRevision:normalRevision,nativeNormalPreviewReady:notifyNormal}:{})});visible?.observe('ui-direct-export-end');return output;
  },null,visible).catch(e=>{for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw e;});
  if(!generation.current()){
   visible?.observe('ui-direct-generation-held');
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   requireCurrentRenderGeneration(generation);
  }
  if((localHost||visible)&&stopped()){
   for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;
   return null;
  }
  if(!pdf?.direct){note("direct-export-no-frame");return null;}
  if(fullNativeGeneration)retainCompletedNativePreviewFile(job,pdf,fullNativeGeneration,figureRevision);
  if(selectedFinalAttempted){
   if(selectedFinal?.pdf!==pdf||!selectedFinal.current()){if(selectedFinal&&selectedFinal.pdf!==pdf)visible?.observe('ui-direct-selected-result-held');visible?.observe('ui-direct-proof-adaptive-current-held');for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw new StaleRenderGenerationError();}
   selectedOrdinaryFrameProofs.set(pdf,selectedFinal);
  }
  // One sticky generation binds both independently proved native frame
  // receipts; neither can erase the other or be replaced after observation.
  const proofFields=[['nativeOrdinaryAdaptiveCurrent',deliveredAdaptive],['nativeReviewedDamagedCurrent',cover]];
  const proofs=proofFields.map(([key,lease])=>({key,lease,descriptor:Object.getOwnPropertyDescriptor(pdf,key)}));
  if(proofs.some(p=>p.descriptor)){
   let valid=true,initial=true;
   const sameProof=({key,descriptor:d})=>{const now=Object.getOwnPropertyDescriptor(pdf,key);return d===undefined?now===undefined:!!now&&Object.hasOwn(d,'value')&&Object.hasOwn(now,'value')&&typeof d.value==='function'&&now.value===d.value&&now.configurable===d.configurable&&now.enumerable===d.enumerable&&now.writable===d.writable;};
   const structural=()=>proofs.every(sameProof);
   const held=phase=>{if(initial)visible?.observe(phase);return valid=false;};
   const current=()=>{if(!valid)return false;try{
    if(!structural())return held('ui-direct-proof-descriptor-held');
    if(generation.current()!==true)return held('ui-direct-generation-held');
    if(!structural())return held('ui-direct-proof-descriptor-held');
    for(const p of proofs){if(!p.descriptor)continue;
     const adaptiveProof=p.key==='nativeOrdinaryAdaptiveCurrent',coverPhase=adaptiveProof?'ui-direct-proof-adaptive-cover-held':'ui-direct-proof-damaged-cover-held',proofPhase=adaptiveProof?'ui-direct-proof-adaptive-current-held':'ui-direct-proof-damaged-current-held';
     if(!structural())return held('ui-direct-proof-descriptor-held');
     if(!currentDamagedPreviewCover(p.lease))return held(coverPhase);
     if(!structural())return held('ui-direct-proof-descriptor-held');
     if(!(adaptiveProof&&selectedFinalAttempted?selectedOrdinaryFrameCurrent(pdf,canvases):p.descriptor.value()===true))return held(proofPhase);
     if(!structural())return held('ui-direct-proof-descriptor-held');
     if(!currentDamagedPreviewCover(p.lease))return held(coverPhase);
     if(!structural())return held('ui-direct-proof-descriptor-held');
    }
    if(generation.current()!==true)return held('ui-direct-generation-held');
    if(!structural())return held('ui-direct-proof-descriptor-held');
    return true;
   }catch{return held('ui-direct-proof-exception-held');}};
   if(!current()){for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw new StaleRenderGenerationError();}
   initial=false;value.generation=Object.freeze({current});
  }
  if(visible&&stopped()){for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;return null;}
  const regionSeal=managedNormal&&(bodyOnly||priorBodyPreview)?captureNativeBodyRegion(pdf):null;
  if(managedNormal&&(bodyOnly||priorBodyPreview)){
   if(!regionSeal?.current()){visible?.observe('ui-direct-region-held');for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw new StaleRenderGenerationError();}
   const earlier=value.generation;let live=true;
   value.generation=Object.freeze({current:()=>{try{return live=live&&regionSeal.current()===true&&earlier.current()===true&&regionSeal.current()===true;}catch{return live=false;}}});
   if(!value.generation.current()){visible?.observe('ui-direct-region-held');for(const canvas of canvases)if(canvas)canvas.width=canvas.height=1;throw new StaleRenderGenerationError();}
  }
  value.pending=false;
  const frame={pdf,canvases,generation:value.generation};value.draftRegionSeal=captureNativeBodyRegion(pdf);
  if(!bodyOnly&&visible&&!localHost)graphicFrameInputs.set(frame,{job,doc:scope[0],page,input:generation,state,cacheEntry:value,figure,placedDraft:capturePlacedGraphicDraft(pdf,figure,page),regionSeal:value.draftRegionSeal});
  if(managedNormal)normalFrameMeta.set(frame,{job,doc:scope[0],page,revision:normalRevision,bodyOnly,visualDraftOverlay:value.visualDraftOverlay,inputGeneration:generation,regionSeal});
  return frame;
 });
 state.tail=value.promise.then(frame=>{
  if(!frame&&state.cache.get(page)===value)state.cache.delete(page);
 },()=>{
  if(state.cache.get(page)===value)state.cache.delete(page);
 });
 return value.promise;
}
// Source/target search rows for the visual draft only. A genuine region
// contains exact current painted placements; original unplaced text is
// selectable only when its source pixels are unchanged in the mounted
// frame. Never duplicate the old English for any replaced owner/member.
export function collectVisualDraftSearchRows({region,section,edition,beforePixels,afterPixels,width,height}={}){
 try{
  if(!region||region.width!==width||region.height!==height||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
   !(beforePixels instanceof Uint8ClampedArray)||!(afterPixels instanceof Uint8ClampedArray)||beforePixels.length!==width*height*4||afterPixels.length!==beforePixels.length||
   !Array.isArray(region.rows)||!Array.isArray(region.placements)||!Array.isArray(section?.units))return null;
  const rect=q=>{
   if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite))return null;
   const r=[Math.max(0,Math.floor(q[0])),Math.max(0,Math.floor(q[1])),Math.min(width,Math.ceil(q[2])),Math.min(height,Math.ceil(q[3]))];
   return r[0]<r[2]&&r[1]<r[3]?Object.freeze(r):null;
  };
  const boxes=xs=>Array.isArray(xs)?xs.map(rect).filter(Boolean):[],sourceRows=new Map(),used=new Set(),placed=new Map(),result=[];
  // Source-only erasure is not placement. Likewise a geometrically present
  // but completely blank rectangle must never be indexed as retained text.
  // Inspect the already captured local pixels once; no font-shape equality,
  // additional page render, or English-position constraint is imposed.
  const visual=xs=>{let changed=false,ink=false;for(const [l,t,r,b] of xs){const lo=[255,255,255],hi=[0,0,0];for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=(y*width+x)*4;if(!changed)for(let c=0;c<4;c++)if(beforePixels[k+c]!==afterPixels[k+c]){changed=true;break;}if(afterPixels[k+3]===0)continue;for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],afterPixels[k+c]);hi[c]=Math.max(hi[c],afterPixels[k+c]);}}if(lo.some((v,i)=>hi[i]>v))ink=true;if(changed&&ink)break;}return {changed,ink};};
  for(const q of region.rows){
   if(!Number.isSafeInteger(q?.rowId)||q.rowId<0||sourceRows.has(q.rowId)||typeof q.source!=='string'||q.source!==section.units[q.rowId]?.orig)return null;
   sourceRows.set(q.rowId,{rowId:q.rowId,source:q.source,boxes:boxes(q.boxes)});
  }
  for(const p of region.placements){
   if(!Number.isSafeInteger(p?.rowId)||!sourceRows.has(p.rowId)||typeof p.source!=='string'||typeof p.translation!=='string'||!p.translation.trim())return null;
   const members=p.memberOrdinals??[p.rowId];
   if(!Array.isArray(members)||!members.length||!members.includes(p.rowId)||new Set(members).size!==members.length||members.some(i=>!sourceRows.has(i)))return null;
   if(members.length===1&&p.source!==sourceRows.get(p.rowId).source)return null;
   const target=boxes(p.boxes);if(!target.length)return null;
   for(const i of members)used.add(i);
   // Current renderer may return separate painted tiles of one row. Keep
   // only the same source/target/member identity, never invent line owners.
   const old=placed.get(p.rowId);
   if(old){if(old.source!==p.source||old.translation!==p.translation||JSON.stringify(old.memberOrdinals)!==JSON.stringify(members))return null;old.boxes.push(...target);}
   else placed.set(p.rowId,{rowId:p.rowId,source:p.source,translation:p.translation,memberOrdinals:[...members],boxes:[...target]});
  }
  for(const p of placed.values()){
   // A matching target string elsewhere does not translate this exact
   // native source occurrence. Refuse independently contradicted claims
   // at final row capture even when the optional repair lane was absent.
   if(p.source!==p.translation&&p.memberOrdinals.some(ordinal=>{const original=sourceRows.get(ordinal);return currentFo13SourceLabelStillVisible({edition,page:section.p,ordinal,unit:section.units[ordinal],view:section.view,sourceBox:original?.boxes?.[0],beforePixels,afterPixels,width,height});}))continue;
   const v=visual(p.boxes),original=sourceRows.get(p.rowId);
   // An explicit reserved unchanged native identifier already owns original
   // visible ink. The placement must match the complete original source
   // boxes, and its actual bytes must stay unchanged. Otherwise the old
   // used-set silently suppressed the genuine fallback source row.
   const sameSourceGeometry=p.source===p.translation&&p.memberOrdinals.length===1&&JSON.stringify(p.boxes)===JSON.stringify(original?.boxes);
   if(v.ink&&(sameSourceGeometry?!v.changed:v.changed))result.push(Object.freeze({...p,memberOrdinals:Object.freeze(p.memberOrdinals),boxes:Object.freeze(p.boxes)}));}
  for(const p of sourceRows.values())if(!used.has(p.rowId)&&p.source.trim()&&p.boxes.length){const v=visual(p.boxes);if(!v.changed&&v.ink)result.push(Object.freeze({...p,translation:p.source,boxes:Object.freeze(p.boxes)}));}
  return Object.freeze(result.sort((a,b)=>a.rowId-b.rowId));
 }catch{return null;}
}
// A preview-only/native-Save-held note is not missing visually placed
// content in this flattened draft. Retire an old failure note only when
// the actual selectable placed rows account for every matching source
// occurrence. Duplicate native source labels cannot erase each other's
// unresolved physical report.
const visualHiddenSourceRecords=new WeakMap();
// The layout caller reaches this only after its existing original-vs-text-
// free local source crop proves that an independently extracted native
// owner has no visible ink under the original image. It is not a paint
// receipt: preserve the reading and do not paint an invisible source.
export function bindVisualHiddenSourceRecord({record,section,unit,ordinal,current}={}){
 try{
  if(!record||record.state!=='not-visible'||record.page!==section?.p||record.rowId!==ordinal||!Number.isSafeInteger(ordinal)||ordinal<0||section.units?.[ordinal]!==unit||unit.orig!==record.source||unit.tr!==record.translation||typeof current!=='function'||current()!==true)return false;
  const {source,translation,page}=record;let valid=true;
  visualHiddenSourceRecords.set(record,{section,ordinal,unit,current:()=>{try{return valid=valid&&current()===true&&section.units[ordinal]===unit&&unit.orig===source&&unit.tr===translation&&record.source===source&&record.translation===translation&&record.page===page&&record.rowId===ordinal&&record.state==='not-visible';}catch{return valid=false;}}});return true;
 }catch{return false;}
}
function currentHiddenVisualSource(record,section,ordinal,body){
 const r=visualHiddenSourceRecords.get(record);return r?.section===section&&r.ordinal===ordinal&&r.unit===section.units[ordinal]&&body.unresolved?.[ordinal]!==true&&body.lines[ordinal]===record.source&&body.result[ordinal]===record.translation&&r.current()===true;
}
export function currentVisualDraftReport({section,body,rows,layout,overflow,page,retainedGroups=[]}={}){
 const sourceCounts=new Map(),targets=new Map();
 for(const u of section?.units??[])if(typeof u.orig==='string')sourceCounts.set(u.orig,(sourceCounts.get(u.orig)??0)+1);
 for(const r of rows??[])if(typeof r.source==='string'&&typeof r.translation==='string'&&r.source!==r.translation&&r.boxes?.length){
  const key=JSON.stringify([r.source,r.translation]);targets.set(key,(targets.get(key)??0)+1);
 }
 const aligned=Array.isArray(body?.lines)&&Array.isArray(body?.result)&&body.lines.length===section?.units?.length&&body.result.length===body.lines.length&&body.lines.every((s,i)=>s===section.units[i]?.orig);
 const coverage=aligned?ordinaryVisualBodyCoverage(rows,body,retainedGroups):null;
 const placed=r=>{
  if(r?.page!==page||typeof r.source!=='string'||typeof r.translation!=='string'||r.source===r.translation)return false;
  if(coverage){
   const exact=body.lines.flatMap((s,i)=>s===r.source&&body.result[i]===r.translation?[i]:[]);
   if(exact.length)return exact.every(i=>(body.unresolved?.[i]!==true||coverage.retained.has(i))&&coverage.matched.get(i));
   // A group-specific old hold can retire only by the same unique current
   // group placement, not by finding one matching phrase elsewhere.
   const grouped=[...new Set(coverage.matched.values())].filter(q=>q&&q.source===r.source&&q.translation===r.translation&&q.memberOrdinals?.length>1);
   return grouped.length===1&&grouped[0].memberOrdinals.every(i=>(body.unresolved?.[i]!==true||coverage.retained.has(i))&&coverage.matched.get(i)===grouped[0]);
  }
  return body==null&&sourceCounts.has(r.source)&&targets.get(JSON.stringify([r.source,r.translation]))===sourceCounts.get(r.source);
 };
 const held=r=>['unsupported-layout','image-overlap','style-unresolved','unresolved','output-reading-pending','search-pending'].includes(r?.state);
 const result={hiddenBodyOrdinals:[],layout:(layout??[]).filter(r=>!held(r)||!placed(r)),overflow:(overflow??[]).filter(r=>!placed(r))};
 // No silent owner gap: current exact body rows must have a real position
 // witness, not merely an absent old overflow. A group may account for its
 // members only when its joined source AND joined target are exact.
 if(aligned){
  const covered=new Set([...coverage.matched].filter(([,r])=>r).map(([i])=>i)),norm=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
  for(const [i,source] of body.lines.entries()){
   const translation=body.result[i];
   if(source!==section.units[i]?.orig||typeof translation!=='string'||! /\p{Script=Han}/u.test(translation)||norm(source)===norm(translation)||covered.has(i))continue;
   if(result.layout.some(r=>currentHiddenVisualSource(r,section,i,body))){result.hiddenBodyOrdinals.push(i);continue;}
   if(result.overflow.some(r=>r.page===page&&r.source===source&&r.translation===translation))continue;
   const visible=result.layout.some(r=>r.page===page&&r.source===source&&r.translation===translation&&r.state==='preview-only');
   const pending={page,source,translation,state:visible?'search-pending':'output-reading-pending',reason:visible?'原位可見中文已顯示，搜尋位置尚待核對。':'實際匯出頁面尚未確認此中文原位。',saveVerified:false};
   result.layout.push(pending);result.overflow.push(pending);
  }
 }
 return result;
}
// Only these real Save snapshots own a private byte seal. Generic callers retain
// the composer's original all-frame guard at each boundary.
const capturedVisualDraftFrames=new WeakSet();
function sealCapturedVisualDraftFrame(frame){const value=Object.freeze(frame);capturedVisualDraftFrames.add(value);return value;}
export const isCapturedVisualDraftFrame=frame=>capturedVisualDraftFrames.has(frame);
// A verified installed visual archive already owns the exact current source,
// target and pixels. Preserve its private receipt and expose the same
// immutable source-only frame to both mounted preview and Save collectors.
export function captureCurrentInstalledArchiveFrame(receipt,{page,body,image,current}={}){
 try{
  const proof=readVerifiedInstalledVisualArchive(receipt,{page,body,image}),v=receipt?.geometry?.viewBox;
  if(!proof?.current()||receipt.page!==page||receipt.sourceOnly!==true||receipt.paintAuthority!==false||receipt.saveAuthority!==false||receipt.saveVerified!==false||!Array.isArray(v)||v.length!==4||v[0]!==0||v[1]!==0||receipt.geometry.userUnit!==1||!Array.isArray(receipt.rows)||typeof current!=='function')return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&receipt.current()===true&&proof.current()===true;}catch{return valid=false;}};
  return live()?sealCapturedVisualDraftFrame({page,width:v[2]-v[0],height:v[3]-v[1],rotation:receipt.geometry.rotation,canvasWidth:receipt.width,canvasHeight:receipt.height,png:receipt.after,pngSHA:receipt.afterSHA,originalPNG:receipt.before,originalPNGSHA:receipt.beforeSHA,rows:receipt.rows,layout:receipt.layout,overflow:receipt.overflow,sourceSHA:receipt.edition,current:live,archiveReceipt:receipt,reusedArchive:true,reusedCurrentPreview:true,sourceOnly:true,paintAuthority:false,saveAuthority:false,saveVerified:false}):null;
 }catch{return null;}
}

// A current source-reading projection may narrow a genuine captured frame;
// it may not replace its byte/geometry/row identity or manufacture a private
// frame from a structural copy. The original frame remains authoritative.
export function narrowCapturedVisualDraftFrameCurrent(frame,restriction){
 try{
  if(!isCapturedVisualDraftFrame(frame)||typeof restriction!=='function'||!frame.current()||restriction()!==true)return null;
  let valid=true;const current=()=>{try{return valid=valid&&frame.current()===true&&restriction()===true;}catch{return valid=false;}};
  return current()?sealCapturedVisualDraftFrame({...frame,current}):null;
 }catch{return null;}
}

// Native export must not rebuild an ordinary page already physically and
// completely captured during the same private drained Save reservation.
// This token merely preserves the original page until the exact visual
// replacement is assembled. It never supplies native or search authority.
const ordinaryMixedNativeReuses=new WeakMap();
export function captureOrdinaryMixedNativeReuse({job,reservation,frames,protectedSourcePages,current}={}){
 try{
  const lease=draftSaveLeases.get(reservation),doc=job?.doc;
  if(!doc||!lease||lease.doc!==doc||lease.job!==job||savePreviewReservation!==lease.reservation||!lease.drained()||!lease.current()||activePreviewExports.size||typeof current!=='function'||!current()||!Array.isArray(frames)||!Array.isArray(protectedSourcePages)||protectedSourcePages.some(p=>!Number.isSafeInteger(p)||p<1||p>doc.sections.length))return null;
  const selected=[];
  for(const f of frames){const p=f?.page,body=job.sections[p-1],image=job.imageSections[p-1];if(!Number.isSafeInteger(p)||p<1||p>doc.sections.length||protectedSourcePages.includes(p)||!isCapturedVisualDraftFrame(f)||f.sourceSHA!==doc.fileDigest||f.saveVerified!==false||f.partial===true||!Array.isArray(f.overflow)||f.overflow.length)continue;
   const inspection=inspectOrdinaryVisualPage({page:p,frame:f,body,image,nativeSection:doc.sections[p-1],nativeDocumentRef:doc});if(!inspection.complete||!inspection.current())continue;
   if(selected.some(r=>r.page===p))return null;selected.push({page:p,frame:f,body,image,section:doc.sections[p-1],inspection});}
  if(!selected.length)return null;
  const pages=Object.freeze(selected.map(r=>r.page).sort((a,b)=>a-b)),edition=doc.fileDigest,token=Object.freeze({});let valid=true;
  const sharedCurrent=()=>{try{return valid=valid&&current()&&lease.current()&&lease.drained()&&savePreviewReservation===lease.reservation&&!activePreviewExports.size&&job.doc===doc&&doc.fileDigest===edition;}catch{return valid=false;}};
  const rowCurrent=r=>{try{return valid=valid&&doc.sections[r.page-1]===r.section&&job.sections[r.page-1]===r.body&&job.imageSections[r.page-1]===r.image&&r.inspection.current();}catch{return valid=false;}};
  const pageCurrent=page=>{const r=selected.find(x=>x.page===page);return !!r&&sharedCurrent()&&rowCurrent(r);};
  const live=()=>sharedCurrent()&&selected.every(rowCurrent);
  if(!sharedCurrent())return null;const value=Object.freeze({token,pages,current:live,pageCurrent});ordinaryMixedNativeReuses.set(token,{doc,value});return value;
 }catch{return null;}
}
export function readOrdinaryMixedNativeReuse(token,{doc}={}){try{const r=ordinaryMixedNativeReuses.get(token);return r?.doc===doc&&r.value.current()?r.value:null;}catch{return null;}}
const visualDraftDigest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const visualDraftBytesEqual=(a,b)=>equalReviewedFixedBytes(a,b,a instanceof Uint8ClampedArray,b instanceof Uint8ClampedArray);
async function snapshotCurrentVisualDraftFrame({frame,regionSeal,section,body,edition,page,live,reusedCurrentPreview,captureCurrent=()=>true,partial=false,supplementContext=null,ordinaryOriginal=null}){
 try{
  const [before,after]=frame.canvases,canvasWidth=before.width,canvasHeight=before.height,view=section.view,rotation=view.rotation??0;
  if(!regionSeal||before===after||canvasWidth!==after.width||canvasHeight!==after.height||!Number.isSafeInteger(canvasWidth)||!Number.isSafeInteger(canvasHeight)||!Number.isSafeInteger(canvasWidth*canvasHeight*4)||!canvasWidth||!canvasHeight||![0,90,180,270].includes(rotation))return null;
  const currentFrame=()=>live()&&captureCurrent()===true&&frame.generation.current()===true&&regionSeal.current()===true&&(!frame.pdf.nativeOrdinaryAdaptiveCurrent||selectedOrdinaryFrameCurrent(frame.pdf,frame.canvases)||frame.pdf.nativeOrdinaryAdaptiveCurrent()===true)&&(!frame.pdf.nativeReviewedDamagedCurrent||frame.pdf.nativeReviewedDamagedCurrent()===true);
  if(!currentFrame())return null;
  const read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,canvasWidth,canvasHeight).data,
    beforePixels=read(before),afterPixels=read(after),rows=collectVisualDraftSearchRows({region:regionSeal.value,section,edition,beforePixels,afterPixels,width:canvasWidth,height:canvasHeight});
  if(!rows||typeof after.toBlob!=='function'||typeof before.toBlob!=='function')return null;
  // The ordinary capture owns both canvases and cannot publish until its
  // exact boundary check. Same immutable original RGBA permits original PNG
  // reuse across progress/final; the translated frame is freshly encoded.
  const prior=ordinaryOriginal?.value,originalReuse=prior&&visualDraftBytesEqual(prior.pixels,beforePixels),priorAfter=ordinaryOriginal?.after,afterReuse=priorAfter&&visualDraftBytesEqual(priorAfter.pixels,afterPixels);
  const encode=c=>new Promise(resolve=>c.toBlob(resolve,'image/png'));
  if(!ordinaryOriginal&&!currentFrame())return null;
  const [blob,originalBlob]=await Promise.all([afterReuse?null:encode(after),originalReuse?null:encode(before)]);
  if(!afterReuse&&!blob||!originalReuse&&!originalBlob)return null;
  if(!ordinaryOriginal&&(!currentFrame()||!visualDraftBytesEqual(beforePixels,read(before))||!visualDraftBytesEqual(afterPixels,read(after))))return null;
  const png=afterReuse?priorAfter.png.slice():new Uint8Array(await blob.arrayBuffer()),originalPNG=originalReuse?prior.png.slice():new Uint8Array(await originalBlob.arrayBuffer());
  const [pngSHA,originalPNGSHA]=await Promise.all([afterReuse?priorAfter.sha:visualDraftDigest(png),originalReuse?prior.sha:visualDraftDigest(originalPNG)]);
  if(!currentFrame()||!visualDraftBytesEqual(afterPixels,read(after))||!visualDraftBytesEqual(beforePixels,read(before)))return null;
  if(ordinaryOriginal&&!originalReuse)ordinaryOriginal.value={pixels:new Uint8ClampedArray(beforePixels),png:originalPNG.slice(),sha:originalPNGSHA};
  if(ordinaryOriginal&&!afterReuse)ordinaryOriginal.after={pixels:new Uint8ClampedArray(afterPixels),png:png.slice(),sha:pngSHA};
  const box=view.viewBox,width=box[2]-box[0],height=box[3]-box[1];
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return null;
  const seal=png.slice(),originalSeal=originalPNG.slice(),metadata=captureVisualDraftLayoutMetadata;
  // The immutable PNG and row geometry are already captured from the real
  // current frame. Subsequent page work need not hold its large detached
  // canvas; the input generation and byte seal, not a disposed canvas,
  // supply ongoing draft custody.
  let valid=true;const current=()=>{try{return valid=valid&&live()&&visualDraftBytesEqual(seal,png)&&visualDraftBytesEqual(originalSeal,originalPNG);}catch{return valid=false;}};
  const projected=supplementContext?.terms instanceof Map&&captureOrdinarySupplementVisualBody({...supplementContext,section,body,rows,current:()=>true});
  const retire=r=>{if(!projected||r?.page!==page||!['unsupported-layout','output-reading-pending','unresolved','style-unresolved','search-pending'].includes(r.state))return false;const indices=body.lines.flatMap((v,i)=>v===r.source&&body.result[i]===r.translation?[i]:[]);return indices.length===1&&projected.groups.some(g=>g.ordinals.includes(indices[0]));};
  const retainedGroups=supplementContext?.retainedBody?readCurrentRetainedOrdinaryGroups({doc:supplementContext.doc,page,body:supplementContext.retainedBody,current:currentFrame,blocked:supplementContext.retainedBlocked??(()=>true)}):[];
  const report=currentVisualDraftReport({section,body:projected?.effective??body,rows,retainedGroups,layout:projected?frame.pdf.layout.filter(r=>!retire(r)):frame.pdf.layout,overflow:projected?frame.pdf.overflow.filter(r=>!retire(r)):frame.pdf.overflow,page});
  if(!current()||projected&&!projected.current())return null;
  const value={page,width,height,rotation,canvasWidth,canvasHeight,png,pngSHA,originalPNG,originalPNGSHA,rows,current,layout:metadata(report.layout),overflow:metadata(report.overflow),hiddenBodyOrdinals:Object.freeze(report.hiddenBodyOrdinals),sourceSHA:edition,sourceOnly:true,saveVerified:false,reusedCurrentPreview};
  return partial?Object.freeze({...value,partial:true}):sealCapturedVisualDraftFrame(value);
 }catch{return null;}
}
// A progress checkpoint may be followed by legitimate additions to the
// renderer's live nativeRegion. Never enter that mutable object into the
// final sticky region registry. Bind an exact, temporary own-data graph
// during the encode and let the immutable copy own the progress metadata.
function detachOrdinaryProgressRegion(pdf){
 try{
  const d=Object.getOwnPropertyDescriptor(pdf,'nativeRegion');if(!d||!Object.hasOwn(d,'value')||!d.value)return null;
  const refs=[],seen=new Map();
  const copy=v=>{
   if(v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='undefined'||typeof v==='number'&&Number.isFinite(v))return v;
   const array=Array.isArray(v),proto=Object.getPrototypeOf(v);if(typeof v!=='object'||proto!==(array?Array.prototype:Object.prototype))throw Error('ordinary region graph');
   if(seen.has(v))return seen.get(v);
   const out=array?[]:{},keys=Reflect.ownKeys(v),values=[];seen.set(v,out);
   for(const k of keys){const q=Object.getOwnPropertyDescriptor(v,k);if(typeof k!=='string'||!q||!Object.hasOwn(q,'value'))throw Error('ordinary region data');values.push(q.value);if(array&&k==='length')continue;Object.defineProperty(out,k,{value:copy(q.value),enumerable:q.enumerable,writable:true,configurable:true});}
   if(array)out.length=v.length;refs.push({v,proto,keys,values});return Object.freeze(out);
  };
  const value=copy(d.value);let live=true;const current=()=>{try{const own=Object.getOwnPropertyDescriptor(pdf,'nativeRegion');return live=live&&!!own&&Object.hasOwn(own,'value')&&own.value===d.value&&refs.every(r=>{const keys=Reflect.ownKeys(r.v);return Object.getPrototypeOf(r.v)===r.proto&&keys.length===r.keys.length&&r.keys.every((k,i)=>{const item=Object.getOwnPropertyDescriptor(r.v,k);return keys[i]===k&&!!item&&Object.hasOwn(item,'value')&&Object.is(item.value,r.values[i]);});});}catch{return live=false;}};
  return current()?Object.freeze({value,current}):null;
 }catch{return null;}
}
// Detached visual PNG custody is separate from the currently mounted pair
// and never supplies a native Save or physical claim. The worker current
// predicate is needed until both actual raster bytes have been captured;
// after close only the exact page generation and private byte seal survive.
const backgroundVisualPages=new WeakMap(),backgroundVisualBatches=new WeakMap();
async function retireBackgroundVisualBatch(r){
 if(r.closing)return r.done;r.closing=true;
 try{await Promise.allSettled(r.lanes.map(async lane=>{if(lane.worker)await lane.worker.close();lane.worker=null;}));}finally{r.signal?.removeEventListener('abort',r.abort);if(backgroundVisualPageWork===r)backgroundVisualPageWork=null;r.finish();}
 return r.done;
}
export function beginBackgroundPdfVisualBatch({job=null,jobCurrent=null,current,signal,maximumWorkers=1}={}){
 try{
  if((job?(!job.doc||!Array.isArray(job.doc.sections)||job.doc.sections.length<1):typeof jobCurrent!=='function')||typeof current!=='function'||current()!==true||signal?.aborted||backgroundVisualPageWork||backgroundVerification||activePreviewExports.size||savePreviewReservation||!Number.isSafeInteger(maximumWorkers)||maximumWorkers<1||(job&&maximumWorkers>job.doc.sections.length))return null;
  const token=Object.freeze({}),r={job,doc:job?.doc,jobCurrent,controller:new AbortController(),signal,lanes:Array.from({length:maximumWorkers},()=>({worker:null,page:null,job:null,doc:null,operation:null})),closing:false};
  r.done=new Promise(resolve=>{r.finish=resolve;});r.current=()=>{try{return backgroundVisualPageWork===r&&!r.closing&&!r.controller.signal.aborted&&!savePreviewReservation&&!activePreviewExports.size&&(!job||job.doc===r.doc)&&current()===true;}catch{return false;}};
  r.admits=j=>{try{return r.job?r.job===j&&j.doc===r.doc:jobCurrent(j)===true;}catch{return false;}};
  r.abort=(reason)=>{const origin=ordinaryPreviewAbortOrigin(signal)??(typeof reason==='string'?reason:'parent-abort');abortOrdinaryPreview(r.controller,origin);for(const lane of r.lanes)if(lane.operation)abortOrdinaryPreview(lane.operation.controller,origin);if(!r.lanes.some(l=>l.page!==null))void retireBackgroundVisualBatch(r);};signal?.addEventListener('abort',r.abort,{once:true});
  backgroundVisualBatches.set(token,r);backgroundVisualPageWork=r;if(signal?.aborted||!r.current()){r.abort();return null;}return token;
 }catch{return null;}
}
export function finishBackgroundPdfVisualBatch(token){const r=backgroundVisualBatches.get(token);if(!r)return null;backgroundVisualBatches.delete(token);if(r.lanes.some(l=>l.page!==null)){r.abort('batch-finish');return r.done;}return retireBackgroundVisualBatch(r);}
export function backgroundPdfVisualBatchCurrent(token){return backgroundVisualBatches.get(token)?.current()===true;}
export function cancelBackgroundPdfVisualPages(job=null,reason=job?'job-cancel':'global-cancel'){const r=backgroundVisualPageWork;if(!r)return null;if(!job||r.job===job){if(r.abort)r.abort(reason);else abortOrdinaryPreview(r.controller,reason);return r.done;}
 if(!r.job&&r.lanes){const operations=r.lanes.filter(l=>l.job===job&&l.operation).map(l=>l.operation);for(const o of operations)abortOrdinaryPreview(o.controller,reason);return operations.length?Promise.allSettled(operations.map(o=>o.done)):null;}return null;}
async function drainBackgroundVisualPages(){const draining=cancelBackgroundPdfVisualPages(null,'resource-drain');if(!draining)return true;let timer;try{return await Promise.race([draining.then(()=>true),new Promise(r=>{timer=setTimeout(()=>r(false),9000);})]);}finally{clearTimeout(timer);}}
export function forgetBackgroundPdfVisualPages(job){cancelBackgroundPdfVisualPages(job,'job-clear');backgroundVisualPages.delete(job);}
export function readBackgroundPdfVisualPage(job,page,{expectedCover=null,nativeOrdinaryVisualDraftOverlay=true}={}){
 try{
  const slots=backgroundVisualPages.get(job),slot=slots?.get(page);
  if(!slot)return null;
  if(!slot.frame.current()||slot.doc!==job.doc){slots.delete(page);return null;}
  if(nativeOrdinaryVisualDraftOverlay!==true||!deliveredAdaptiveOwnersCover(expectedCover,slot.signature,page))return null;
  return slot.frame;
 }catch{return null;}
}
// Both the background completion lane and ordinary Save must seal the same
// final page while its owning renderer is still current. A callback from a
// different/failed render is never eligible, and no native Save is granted.
function createOrdinaryFinalFrameCapture({canvases,generation,section,body,edition,page,live,captureCurrent=()=>true,terminal=live,ordinaryOriginal={},supplementContext=null}){
 let attempted=false,final=null;
 return Object.freeze({
  get attempted(){return attempted;},
  async capture(pdf){
   if(attempted||!terminal()||pdf?.direct!==true||pdf.blob!==null)return false;
   attempted=true;const region=captureNativeBodyRegion(pdf);if(!region?.current())return false;
   const captured=await snapshotCurrentVisualDraftFrame({frame:{pdf,canvases,generation},regionSeal:region,section,body,edition,page,live,captureCurrent,reusedCurrentPreview:false,ordinaryOriginal,supplementContext});
   if(!captured?.current()||!region.current()||!terminal())return false;
   final={pdf,region,captured};return true;
  },
  take(pdf){return final?.pdf===pdf&&final.region.current()&&final.captured.current()?final.captured:null;}
 });
}
export async function captureBackgroundPdfVisualPage({job,page,allocate,figureRevision,cover=null,expectedCover=cover,damagedCover=null,retainedOrdinaryBlocked=null,retainedOrdinaryTerms=null,retainedOrdinarySplitReadings=[],current,pageCurrent=()=>true,signal,workerObserve,onProgress,batchToken=null}={}){
 const publishStage=stage=>{try{workerObserve?.(Object.freeze({phase:'adaptive-stage',page:Number.isSafeInteger(page)&&page>0?page:null,stage}));}catch{}};
 const held=stage=>{publishStage(stage);return null;};
 const batch=batchToken?backgroundVisualBatches.get(batchToken):null,lane=batch?.lanes.find(l=>l.page===null&&l.job===job)??batch?.lanes.find(l=>l.page===null);
 if(batchToken&&(!batch||!batch.admits(job)||!lane||batch.lanes.some(l=>l.job===job&&l.page===page)||!batch.current())||backgroundVisualPageWork&&backgroundVisualPageWork!==batch||backgroundVerification||activePreviewExports.size||savePreviewReservation||signal?.aborted||typeof allocate!=='function'||typeof current!=='function'||typeof pageCurrent!=='function'||typeof figureRevision!=='function')return held('ordinary-entry-admission-held');
 let lease,finish,worker,laneOperation,owned=[],result=null,partialResult=null,signature,workerReusable=false;
 const abort=()=>{const origin=ordinaryPreviewAbortOrigin(signal)??'parent-abort',controller=laneOperation?.controller??lease?.controller;if(controller)abortOrdinaryPreview(controller,origin);};
 try{
  const doc=job?.doc,section=doc?.sections?.[page-1],body=job?.sections?.[page-1],edition=doc?.fileDigest;
  if(!doc||job.reviewedAtlas||!Number.isSafeInteger(page)||page<1||section?.p!==page||!section.view?.viewBox||!body||!(/^[a-f0-9]{64}$/u.test(edition??''))||current()!==true||pageCurrent()!==true)return held('ordinary-entry-input-held');
  const existing=readBackgroundPdfVisualPage(job,page,{expectedCover});if(existing){publishStage('ordinary-cache-background-current');return existing;}
  const reader=previewVisualFigureReader(job,page,figureRevision),figure=reader.figure(job,page),generation=capturePdfPageRenderGeneration(job,page,undefined,{figureRevision,visualReader:reader});
  let valid=true;const stable=()=>{try{return valid=valid&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&job.sections[page-1]===body&&generation?.current()===true&&pageCurrent()===true;}catch{return valid=false;}};
  if(!stable()||!current()||cover&&!currentDamagedPreviewCover(cover)||damagedCover&&!currentDamagedPreviewCover(damagedCover))return held('ordinary-entry-generation-held');
  if(batch){lease=batch;lane.page=page;
   const prior=lane.worker,changed=lane.job!==job||lane.doc!==doc;
   lane.job=job;lane.doc=doc;laneOperation={controller:new AbortController(),done:null,finish:null};laneOperation.done=new Promise(r=>{laneOperation.finish=r;});lane.operation=laneOperation;
   if(changed&&prior){lane.worker=null;await prior.close();}
  }else{lease={job,controller:new AbortController(),done:new Promise(r=>{finish=r;})};backgroundVisualPageWork=lease;}
  signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
  const cheap=()=>backgroundVisualPageWork===lease&&!lease.controller.signal.aborted&&!savePreviewReservation&&!activePreviewExports.size&&(!batch||!laneOperation.controller.signal.aborted)&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&job.sections[page-1]===body;
  const boundary=createOrdinaryVisualBoundaryCheck({cheap,exact:()=> (!batch||batch.current()&&batch.admits(job))&&current()===true&&stable()});
  const operating=boundary.current;
  if(!boundary.terminal())return held('ordinary-entry-boundary-held');
  const state=directFrames.get(job),cached=state?.cache.get(page);
  let frame=null,regionSeal=null,reused=false,captureCurrent=operating,finalCapture=null;const ordinaryOriginal={};
  if(cached&&!cached.pending&&cached.generation.current()===true&&cached.draftRegionSeal?.current()===true&&cached.scope[0]===doc&&cached.scope[1]===body&&cached.scope[2]===figure&&cached.scope[3]===job.repairs&&cached.scope[4]===job.glossary&&cached.scope[5]===true&&cached.scope[11]===false&&cached.scope[13]===false&&cached.visualDraftOverlay===true&&deliveredAdaptiveOwnersCover(expectedCover,cached.deliveredAdaptiveSignature,page)&&cachedForegroundSupplementalOwnersMounted({cover:expectedCover,page,nativeRegion:cached.draftRegionSeal.value,nativeSection:section,body})){
   const f=await cached.promise;
   if(f?.pdf?.direct===true&&f.pdf.blob===null&&operating()&&state.cache.get(page)===cached&&cached.generation.current()===true&&cached.draftRegionSeal.current()===true){
    const readRetainedGroups=()=>readCurrentRetainedOrdinaryGroups({doc,page,body:job.sections,current:operating,blocked:typeof retainedOrdinaryBlocked==='function'?(_p,i)=>retainedOrdinaryBlocked(section.units[i]):()=>true});
    if(cachedForegroundDeferredNativeOwnersMounted({frame:f,region:cached.draftRegionSeal.value,section,body,edition,page,readRetainedGroups})&&operating()&&state.cache.get(page)===cached&&cached.draftRegionSeal.current()===true){publishStage('ordinary-cache-foreground-current');frame=f;regionSeal=cached.draftRegionSeal;reused=true;signature=cached.deliveredAdaptiveSignature;captureCurrent=()=>operating()&&directFrames.get(job)===state&&state.cache.get(page)===cached&&cached.generation.current()===true&&regionSeal.current()===true;}
    else publishStage('ordinary-cache-foreground-deferred-source-held');
   }
  }
  if(!frame){
   signature=deliveredAdaptiveOwnerSignature(cover,page);
   if(signature===null||!deliveredAdaptiveOwnersCover(expectedCover,signature,page)||!operating()||typeof doc.openVisualDraftPageWorker!=='function')return held('ordinary-entry-signature-held');
   const laneCurrent=batch?createOrdinaryVisualBoundaryCheck({cheap:()=>!batch.controller.signal.aborted&&job.doc===doc,exact:()=>batch.current()&&batch.admits(job)}):null;
   worker=lane?.worker??await doc.openVisualDraftPageWorker({current:laneCurrent?.current??operating,page});if(lane)lane.worker=worker;
   if(!worker||typeof worker.exportPage!=='function'||typeof worker.close!=='function'||!operating())return held('ordinary-entry-worker-held');
   const canvases=allocate();if(!Array.isArray(canvases)||canvases.length!==2||!canvases[0]||!canvases[1]||canvases[0]===canvases[1]||canvases.some(c=>c.isConnected===true||committedBackgroundCanvas.has(c)))return held('ordinary-entry-canvas-held');
   owned=canvases.slice();owned.forEach(c=>committedBackgroundCanvas.add(c));
   const progress=async pdf=>{if(partialResult&&pdf?.nativeRegion?.placements?.length<=partialResult.rows.length||typeof onProgress!=='function'||!boundary.terminal()||pdf?.direct!==true||pdf.blob!==null)return false;
    const detached=detachOrdinaryProgressRegion(pdf);if(!detached?.current())return false;const checkpoint={...pdf,nativeRegion:detached.value},region=captureNativeBodyRegion(checkpoint);if(!region?.current())return false;
    const p=await snapshotCurrentVisualDraftFrame({frame:{pdf:checkpoint,canvases,generation},regionSeal:region,section,body,edition,page,live:stable,captureCurrent:()=>operating()&&detached.current(),reusedCurrentPreview:false,partial:true,ordinaryOriginal,supplementContext:{doc,terms:cover?.body===body?cover.terms:null,retainedBody:job.sections,retainedBlocked:typeof retainedOrdinaryBlocked==='function'?(_p,i)=>retainedOrdinaryBlocked(section.units[i]):()=>true}});
    if(!p?.current()||!p.rows.length||partialResult&&p.rows.length<=partialResult.rows.length||!boundary.terminal())return false;partialResult=p;await onProgress(p);return true;
   };
   // The original parser lease is intentionally retired by the source
   // session when composition returns. Seal the actual final visual frame
   // while the renderer still owns that lease, not by weakening its guard.
   finalCapture=createOrdinaryFinalFrameCapture({canvases,generation,section,body,edition,page,live:stable,captureCurrent:operating,terminal:boundary.terminal,ordinaryOriginal,supplementContext:{doc,terms:cover?.body===body?cover.terms:null,retainedBody:job.sections,retainedBlocked:typeof retainedOrdinaryBlocked==='function'?(_p,i)=>retainedOrdinaryBlocked(section.units[i]):()=>true}});
   const control={nativeOrdinaryProgressFrame:progress,nativeOrdinaryFinalFrame:finalCapture.capture,nativeRetainedOrdinaryBody:job.sections,nativeRetainedOrdinaryTerms:retainedOrdinaryTerms,nativeRetainedOrdinarySplitReadings:retainedOrdinarySplitReadings,nativeRetainedOrdinaryBlocked:typeof retainedOrdinaryBlocked==='function'?(page,ordinal)=>retainedOrdinaryBlocked(doc.sections[page-1].units[ordinal]):()=>true,signal:laneOperation?.controller.signal??lease.controller.signal,shouldStop:()=>!operating(),nativeScopedPreview:true,nativeReviewedCurrent:operating,nativeGraphicReuseGlossary:typeof job.glossary==='string'?job.glossary:null,nativeReviewedDamagedCover:damagedCover,nativeOrdinaryAdaptiveCover:cover,nativeOrdinaryVisualDraftOverlay:true,...(typeof workerObserve==='function'?{nativeVisualDraftObserve:workerObserve,nativeOrdinaryAdaptiveObserve:stage=>workerObserve(Object.freeze({phase:'adaptive-stage',page,stage}))}:{})};
   publishStage('ordinary-source-painter-dispatch');const pdf=await worker.exportPage(page,previewImageNotes(job,page,figure),job.repairs,canvases,control);publishStage('ordinary-source-painter-returned');
   const terminalCurrent=boundary.terminal();
   workerReusable=terminalCurrent&&pdf?.direct===true&&pdf.blob===null;
   if(!terminalCurrent||pdf?.direct!==true||pdf.blob!==null){publishStage(!terminalCurrent?'ordinary-final-worker-boundary-held':!pdf?'ordinary-final-worker-no-result-held':pdf.direct!==true?'ordinary-final-worker-nondirect-held':'ordinary-final-worker-unexpected-blob-held');publishStage('ordinary-final-worker-held');return partialResult?.current()?partialResult:null;}
   if(finalCapture.attempted){
    result=finalCapture.take(pdf);
   }else{
    regionSeal=captureNativeBodyRegion(pdf);if(!regionSeal?.current()){publishStage('ordinary-final-region-held');return partialResult?.current()?partialResult:null;}frame={pdf,canvases,generation};
   }
  }
  if(!finalCapture?.attempted)result=await snapshotCurrentVisualDraftFrame({frame,regionSeal,section,body,edition,page,live:stable,captureCurrent,reusedCurrentPreview:reused,ordinaryOriginal,supplementContext:{doc,terms:cover?.body===body?cover.terms:null,retainedBody:job.sections,retainedBlocked:typeof retainedOrdinaryBlocked==='function'?(_p,i)=>retainedOrdinaryBlocked(section.units[i]):()=>true}});
  if(!result?.current()||!boundary.terminal()){try{workerObserve?.(Object.freeze({phase:'adaptive-stage',page,stage:'ordinary-final-snapshot-held'}));}catch{}return partialResult?.current()?partialResult:null;}
  // A one-page worker closes here; a batch worker remains private for
  // its next page. Neither physical lease is used by the later snapshot.
  if(worker&&!batch){const w=worker;worker=null;await w.close();}
  if(!boundary.terminal()||!result.current())return null;
  let slots=backgroundVisualPages.get(job);if(!slots)backgroundVisualPages.set(job,slots=new Map());
  slots.set(page,{doc,frame:result,signature});return result;
 }catch{return partialResult?.current()?partialResult:null;}finally{
  // A failed source export can revoke the worker's sticky source lease.
  // Retire only this lane's worker before admitting another independent page.
  if(worker&&(!batch||!workerReusable)){if(lane?.worker===worker)lane.worker=null;try{await worker.close();}catch{}}
  for(const c of owned)try{c.width=c.height=1;}catch{}
  if(lease){signal?.removeEventListener('abort',abort);if(batch){lane.page=null;lane.operation=null;laneOperation?.finish();if(batch.controller.signal.aborted&&!batch.lanes.some(l=>l.page!==null))await retireBackgroundVisualBatch(batch);}else{if(backgroundVisualPageWork===lease)backgroundVisualPageWork=null;finish();}}
 }
}
// The ordinary Save route may use one genuinely mounted original-position
// graphic draft rather than independently re-running a strict native Save,
// which can reject the same preview-only paint. This is an immutable visual
// page snapshot for the existing collector, not a native Save receipt.
export async function captureMountedGraphicVisualDraftForSave({job,page,before,after,epoch,surface,current,reservation,figureRevision}={}){
 try{
  const lease=draftSaveLeases.get(reservation),old=mountedGraphicFrames.get(before),doc=job?.doc;
  if(!lease||lease.job!==job||lease.doc!==doc||!lease.drained()||savePreviewReservation!==lease.reservation||!lease.current()||activePreviewExports.size||typeof current!=='function'||typeof figureRevision!=='function'||!doc?.renderComparison||job.reviewedAtlas||job.lazyDraftPrior||job.bundledDraftRevision||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(epoch)||!['normal','mobile'].includes(surface)||!old?.placedDraft||!old.proof||old.job!==job||old.doc!==doc||old.page!==page||old.epoch!==epoch||old.surface!==surface||old.after!==after)return null;
  const frame=old.frame,section=doc.sections?.[page-1],cached=old.cacheEntry,state=old.state,regionSeal=old.regionSeal,edition=doc.fileDigest,figure=old.figure;
  if(!section||section.p!==page||!section.view?.viewBox||!/^[a-f0-9]{64}$/u.test(edition)||!cached||cached.pending||cached.scope[0]!==doc||cached.scope[5]!==true||cached.scope[11]!==false||!regionSeal?.current()||frame.pdf.direct!==true||frame.pdf.blob!==null||frame.canvases[0]!==before||frame.canvases[1]!==after)return null;
  const pageGen=capturePdfPageRenderGeneration(job,page,undefined,{figureRevision});
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=lease.current()&&lease.drained()&&savePreviewReservation===lease.reservation&&activePreviewExports.size===0&&current()===true&&job.doc===doc&&doc.fileDigest===edition&&doc.sections[page-1]===section&&pageGen?.current()===true&&old.input.current()===true&&figureFor(job,page)===figure&&job.imageSections?.[page-1]===figure&&old.placedDraft.current()&&current()===true&&lease.current();}catch{return valid=false;}};
  let captureValid=true;const captureCurrent=()=>{if(!captureValid)return false;try{return captureValid=live()&&directFrames.get(job)===state&&mountedGraphicFrames.get(before)===old&&(state.cache.get(page)===cached||old.retained?.displayOnly===true)&&!cached.pending&&cached.generation===frame.generation&&frame.generation.current()===true&&regionSeal.current()&&before.isConnected!==false&&after.isConnected!==false&&committedRenderFrameCurrent(before,old.generation)&&committedRenderFrameCurrent(after,old.generation)&&old.proof.currentPixels()&&live();}catch{return captureValid=false;}};
  if(!captureCurrent())return null;
  return await snapshotCurrentVisualDraftFrame({frame,regionSeal,section,body:job.sections[page-1],edition,page,live,reusedCurrentPreview:true,captureCurrent});
 }catch{return null;}
}
// A source-only visual snapshot may outlive unrelated lazy placeholders
// becoming real pages. This private token never revalidates or carries a
// superseded primary mark, physical painter, or native Save authority.
const lazyDraftHandoffs=new WeakMap(),claimedLazyDraftHandoffs=new WeakMap(),pendingLazyDraftHandoffs=new WeakSet();
function captureLazySelectedDraftContext(job,page,figureRevision){
 try{
  const doc=job.doc,section=doc.sections[page-1],body=job.sections[page-1],image=job.imageSections[page-1],figure=figureFor(job,page),repairs=job.repairs,glossary=job.glossary,file=job.file,prior=job.lazyDraftPrior,edition=doc.fileDigest,
    units=section.units,refs=units.slice(),unitTargets=refs.map(u=>[u.tr,renderUnitRevision(u)]),view=section.view,
    source=JSON.stringify(nativeSourceGraph(section)),revision=figureRevision(),bodySeal=captureDerivedFigure(body),imageSeal=captureDerivedFigure(image),figureSeal=captureDerivedFigure(figure),repairSeal=captureDerivedFigure(repairs);
  if(!prior||!body||!Array.isArray(repairs)||!Array.isArray(revision)||!/^[a-f0-9]{64}$/u.test(edition))return null;
  let valid=true;
  const current=()=>{try{const now=figureRevision();return valid=valid&&job.doc===doc&&doc.fileDigest===edition&&job.file===file&&job.lazyDraftPrior===prior&&doc.sections[page-1]===section&&section.view===view&&section.units===units&&units.length===refs.length&&
   refs.every((u,i)=>units[i]===u&&u.tr===unitTargets[i][0]&&renderUnitRevision(u)===unitTargets[i][1])&&JSON.stringify(nativeSourceGraph(section))===source&&job.sections[page-1]===body&&bodySeal()&&job.imageSections[page-1]===image&&imageSeal()&&
   figureFor(job,page)===figure&&figureSeal()&&job.repairs===repairs&&repairSeal()&&job.glossary===glossary&&Array.isArray(now)&&now.length===revision.length&&revision.every((v,i)=>Object.is(v,now[i]));}catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}
// Actual existing frame only. The click supplies a selection/current intent,
// but no Save authority is created until the normal later reservation.
export async function captureLazyVisualDraftHandoff(job,{figureRevision,writeCurrent}={}){
 if(!job?.lazyDraftPrior||job.reviewedPackCheck!=='draft'||!job.doc?.lazyNativeGeometry||typeof figureRevision!=='function'||typeof writeCurrent!=='function'||pendingLazyDraftHandoffs.has(job)||savePreviewReservation||activePreviewExports.size)return null;
 pendingLazyDraftHandoffs.add(job);
 try{
  const doc=job.doc,state=directFrames.get(job),slots=new Map(),live=()=>writeCurrent()===true&&job.doc===doc&&directFrames.get(job)===state&&!savePreviewReservation&&activePreviewExports.size===0;
  if(!state||!live())return null;
  for(const [page,cached] of state.cache){
   if(!live())return null;
   if(cached.pending||cached.generation.current()!==true||cached.draftRegionSeal?.current()!==true||cached.scope[0]!==doc||cached.scope[5]!==true||cached.scope[11]!==false||cached.scope[13]!==false)continue;
   const frame=await cached.promise,regionSeal=cached.draftRegionSeal,section=doc.sections[page-1],before=frame?.canvases?.[0],after=frame?.canvases?.[1],
    mounted=before&&committedRenderFrameGeneration(before),selected=captureLazySelectedDraftContext(job,page,figureRevision);
   // This must have been genuinely mounted (not an unshown queued output).
   const visualCurrent=()=>live()&&state.cache.get(page)===cached&&selected?.()===true&&mounted&&committedRenderFrameCurrent(before,mounted)&&committedRenderFrameCurrent(after,mounted)&&frame?.generation.current()===true&&regionSeal.current()===true;
   if(!frame?.pdf?.direct||!visualCurrent())continue;
   const captured=await snapshotCurrentVisualDraftFrame({frame,regionSeal,section,body:job.sections[page-1],edition:doc.fileDigest,page,live:visualCurrent,reusedCurrentPreview:true});
   if(captured?.current()&&visualCurrent())slots.set(page,{captured,selected,deliveredAdaptiveSignature:cached.deliveredAdaptiveSignature,visualDraftOverlay:cached.visualDraftOverlay,seal:captured.png.slice(),originalSeal:captured.originalPNG.slice()});
  }
  if(!slots.size||!live())return null;
  const token=Object.freeze({});lazyDraftHandoffs.set(token,{job,doc,writeCurrent,slots});return token;
 }catch{return null;}finally{pendingLazyDraftHandoffs.delete(job);}
}
export function claimLazyVisualDraftHandoff(token,job,reservation){
 const h=lazyDraftHandoffs.get(token),lease=draftSaveLeases.get(reservation);
 if(!h)return null;lazyDraftHandoffs.delete(token);
 try{
  if(h.job!==job||h.doc!==job.doc||!h.writeCurrent()||!lease||lease.job!==job||lease.doc!==h.doc||!lease.drained()||!lease.current()||savePreviewReservation!==lease.reservation)return null;
  const claim=Object.freeze({});claimedLazyDraftHandoffs.set(claim,{h,lease});return claim;
 }catch{return null;}
}
function consumeLazyVisualDraftPage(claim,page,job,reservation,workCurrent,expectedCover,visualDraftOverlay){
 try{
  const q=claimedLazyDraftHandoffs.get(claim),lease=draftSaveLeases.get(reservation),slot=q?.h.slots.get(page);
  if(!slot||q.lease!==lease||q.h.job!==job||q.h.doc!==job.doc)return null;
  q.h.slots.delete(page);
  if(!deliveredAdaptiveOwnersCover(expectedCover,slot.deliveredAdaptiveSignature,page)||visualDraftOverlay!==undefined&&slot.visualDraftOverlay!==visualDraftOverlay)return null;
  let valid=true;
  const current=()=>{try{return valid=valid&&workCurrent()===true&&q.h.writeCurrent()===true&&lease.current()&&lease.drained()&&savePreviewReservation===lease.reservation&&slot.selected()&&visualDraftBytesEqual(slot.seal,slot.captured.png)&&visualDraftBytesEqual(slot.originalSeal,slot.captured.originalPNG);}catch{return valid=false;}};
  // Current selected native source and reading are separately exact. The old
  // primary/renderer proof is not read or transferred after hydration.
  return current()?sealCapturedVisualDraftFrame({...slot.captured,current,sourceOnly:true,saveVerified:false,reusedCurrentPreview:true}):null;
 }catch{return null;}
}
// This operation is admitted solely by the real drained Save reservation;
// it never invokes the UI queue, changes selection, or grants native Save
// authority to the Preview route. One current existing page pair is reused
// where possible; otherwise invoke the same native direct painter once.
// Exact installed completed pixels can fill one ordinary Save slot after
// native geometry has been hydrated. This is not native or semantic proof;
// protected source pages and pages lacking complete searchable rows stay
// on their existing renderer/native route.
export async function captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision,workCurrent=()=>true,protectedSourcePages,readBodyForPage}={}){
 const lease=draftSaveLeases.get(reservation);
 try{
  const doc=job?.doc,prior=job?.bundledDraftPrior??job?.lazyDraftPrior,file=job?.file;
  if(!doc||!file||!prior||!lease||lease.job!==job||lease.doc!==doc||savePreviewReservation!==lease.reservation||!lease.drained()||activePreviewExports.size||!lease.current()||typeof figureRevision!=='function'||!Array.isArray(protectedSourcePages)||protectedSourcePages.includes(page)||!prior.completedFramePages?.includes(page)||job.reviewedPackCheck!=='draft'||job.bundledDraftRevision!==prior.revision||job.reviewedAtlas||job.repairs?.length)return null;
  const section=doc.sections?.[page-1],edition=doc.fileDigest,bytes=file.size,body=job.sections?.[page-1],image=job.imageSections?.[page-1],view=section?.view;
  const unprotected=()=>!job.reviewedAtlas&&!job.repairs?.length&&!protectedSourcePages.includes(page)&&!body?.nativeLabelReadings?.length&&!body?.nativeStepReadings?.length&&!image?.publicImageSourceReadings?.length&&!prior.body?.[page-1]?.nativeLabelReadings?.length&&!prior.body?.[page-1]?.nativeStepReadings?.length&&!prior.images?.[page-1]?.publicImageSourceReadings?.length;
  if(!Number.isSafeInteger(page)||page<1||section?.p!==page||!body||!image||!view?.viewBox||!(/^[a-f0-9]{64}$/u.test(edition??''))||!Number.isSafeInteger(bytes)||bytes<=0||!unprotected())return null;
  const geometry={viewBox:[...view.viewBox],rotation:view.rotation??0,userUnit:view.userUnit??1},stamp=JSON.stringify(geometry),pageGen=capturePdfPageRenderGeneration(job,page,undefined,{figureRevision});
  let valid=true,projected=null;const live=()=>{try{return valid=valid&&workCurrent()===true&&(!projected||projected.current()===true)&&lease.current()&&savePreviewReservation===lease.reservation&&lease.drained()&&!activePreviewExports.size&&job.doc===doc&&job.file===file&&file.size===bytes&&doc.fileDigest===edition&&(job.bundledDraftPrior??job.lazyDraftPrior)===prior&&job.bundledDraftRevision===prior.revision&&job.reviewedPackCheck==='draft'&&doc.sections[page-1]===section&&section.view===view&&job.sections[page-1]===body&&job.imageSections[page-1]===image&&JSON.stringify({viewBox:[...view.viewBox],rotation:view.rotation??0,userUnit:view.userUnit??1})===stamp&&unprotected()&&pageGen?.current()===true;}catch{return valid=false;}};
  if(!live())return null;
  // An exact approved singleton may retain its raw unresolved native row
  // while the ordinary visual archive contains its actual approved target.
  // Only the independent private live projection can bridge that reading;
  // never rewrite the raw body or infer a projected target from stored pixels.
  if(body.unresolved?.some(Boolean)){
   const token=typeof readBodyForPage==='function'?readBodyForPage(page,body):null;
   projected=token&&readOrdinaryArchiveBody(token,{doc,page,body});
   if(!projected||!live())return null;
  }
  const f=await readBundledCompletedVisualFrame(prior,page,{current:live,body:projected?.effective??body,image,geometry});
  const v=f?.geometry?.viewBox;
  if(!f?.current()||!live()||f.edition!==edition||f.rawBytes!==bytes||f.recipe!==prior.revision||f.sourceOnly!==true||f.paintAuthority!==false||f.saveAuthority!==false||!Array.isArray(f.rows)||!Array.isArray(v)||v[0]!==0||v[1]!==0||f.geometry.userUnit!==1)return null;
  const current=()=>valid=valid&&live()&&f.current()===true;
  return current()?sealCapturedVisualDraftFrame({page,width:v[2]-v[0],height:v[3]-v[1],rotation:f.geometry.rotation,canvasWidth:f.width,canvasHeight:f.height,png:f.after,pngSHA:f.afterSHA,originalPNG:f.before,originalPNGSHA:f.beforeSHA,rows:f.rows,current,layout:f.layout,overflow:f.overflow,sourceSHA:edition,sourceOnly:true,paintAuthority:false,saveAuthority:false,saveVerified:false,reusedCurrentPreview:true,reusedArchive:true,archiveReceipt:f}):null;
 }catch{return null;}
}
export async function capturePdfVisualDraftFrameForSave({job,page,reservation,allocate,figureRevision,cover=null,expectedCover=cover,damagedCover=null,reuseOnly=false,worker=null,workCurrent=()=>true,workerObserve=null,handoff=null,nativeOrdinaryVisualDraftOverlay,retainedOrdinaryBlocked=null,retainedOrdinaryTerms=null,retainedOrdinarySplitReadings=[]}={}){
 const lease=draftSaveLeases.get(reservation);let owned=null;
 try{
  if(!lease||lease.job!==job||lease.doc!==job.doc||savePreviewReservation!==lease.reservation||!lease.drained()||activePreviewExports.size||!lease.current()||typeof allocate!=='function'||typeof figureRevision!=='function')return null;
  if(reuseOnly&&handoff){const prior=consumeLazyVisualDraftPage(handoff,page,job,reservation,workCurrent,expectedCover,nativeOrdinaryVisualDraftOverlay);if(prior)return prior;}
  const doc=job.doc,section=doc.sections?.[page-1],edition=doc.fileDigest,visualReader=previewVisualFigureReader(job,page,figureRevision),figure=visualReader.figure(job,page),pageGen=capturePdfPageRenderGeneration(job,page,undefined,{figureRevision,visualReader});
  if(!section||section.p!==page||!pageGen?.current()||!section.view?.viewBox)return null;
  const live=()=>workCurrent()===true&&lease.current()&&savePreviewReservation===lease.reservation&&lease.drained()&&activePreviewExports.size===0&&job.doc===doc&&doc.sections[page-1]===section&&pageGen.current()===true;
  if(reuseOnly&&nativeOrdinaryVisualDraftOverlay===true){const prior=readBackgroundPdfVisualPage(job,page,{expectedCover});if(prior&&live()&&prior.current()){
   let valid=true;const current=()=>{try{return valid=valid&&live()&&prior.current()===true;}catch{return valid=false;}};
   return current()?sealCapturedVisualDraftFrame({...prior,current,reusedCurrentPreview:true}):null;
  }}
  const state=directFrames.get(job),cached=state?.cache.get(page);let frame=null,regionSeal=null,reusedCurrentPreview=false;
  const cacheRefusal=!cached?'cache-missing':cached.pending?'cache-pending':cached.generation.current()!==true?'cache-generation-held':cached.draftRegionSeal?.current()!==true?'cache-region-held':cached.scope[0]!==doc?'cache-doc-held':cached.scope[1]!==job.sections[page-1]?'cache-body-held':cached.scope[2]!==figure?'cache-figure-held':cached.scope[3]!==job.repairs?'cache-repairs-held':cached.scope[4]!==job.glossary?'cache-glossary-held':!deliveredAdaptiveOwnersCover(expectedCover,cached.deliveredAdaptiveSignature,page)?'cache-owner-cover-held':nativeOrdinaryVisualDraftOverlay!==undefined&&cached.visualDraftOverlay!==nativeOrdinaryVisualDraftOverlay?'cache-overlay-held':cached.scope[5]!==true||cached.scope[11]!==false||cached.scope[13]!==false?'cache-route-held':null;
  if(!cacheRefusal){
   const f=await cached.promise;
   if(f?.pdf?.direct===true&&f.generation.current()===true&&cached.draftRegionSeal.current()&&state.cache.get(page)===cached&&live()){frame=f;regionSeal=cached.draftRegionSeal;reusedCurrentPreview=true;}
  }
  if(!frame){
   if(reuseOnly){try{workerObserve?.(Object.freeze({phase:'cache-held',page,reason:cacheRefusal??'cache-frame-held'}));}catch{}return null;}
   if(cover&&!currentDamagedPreviewCover(cover)||damagedCover&&!currentDamagedPreviewCover(damagedCover)||!live())return null;
   const canvases=owned=allocate();
   if(!Array.isArray(canvases)||canvases.length!==2||canvases[0]===canvases[1])return null;
   const body=job.sections[page-1],supplementContext={doc,terms:cover?.body===body?cover.terms:null,retainedBody:job.sections,retainedBlocked:typeof retainedOrdinaryBlocked==='function'?(_p,i)=>retainedOrdinaryBlocked(section.units[i]):()=>true};
   const finalCapture=worker?createOrdinaryFinalFrameCapture({canvases,generation:pageGen,section,body,edition,page,live,supplementContext}):null;
   const notes=previewImageNotes(job,page,figure),control={shouldStop:()=>!live(),nativeScopedPreview:true,nativeReviewedCurrent:live,nativeGraphicReuseGlossary:typeof job.glossary==='string'?job.glossary:null,nativeReviewedDamagedCover:damagedCover,nativeOrdinaryAdaptiveCover:cover,nativeOrdinaryVisualDraftOverlay:true,...(finalCapture?{nativeOrdinaryFinalFrame:finalCapture.capture,nativeRetainedOrdinaryBody:job.sections,nativeRetainedOrdinaryTerms:retainedOrdinaryTerms,nativeRetainedOrdinarySplitReadings:retainedOrdinarySplitReadings,nativeRetainedOrdinaryBlocked:(p,i)=>typeof retainedOrdinaryBlocked==='function'?retainedOrdinaryBlocked(doc.sections[p-1]?.units[i]):true}:{}),...(typeof workerObserve==='function'?{nativeVisualDraftObserve:workerObserve,nativeOrdinaryAdaptiveObserve:stage=>workerObserve(Object.freeze({phase:'adaptive-stage',page,stage}))}:{})};
   const pdf=worker?await worker.exportPage(page,notes,job.repairs,canvases,control):await doc.export(notes,job.repairs,page,canvases,control);
   if(!live()||pdf?.direct!==true)return null;
   if(finalCapture?.attempted)return finalCapture.take(pdf);
   regionSeal=captureNativeBodyRegion(pdf);if(!regionSeal?.current())return null;frame={pdf,canvases,generation:pageGen};
  }
  try{workerObserve?.(Object.freeze({phase:'capture-start',page}));}catch{}
  try{return await snapshotCurrentVisualDraftFrame({frame,regionSeal,section,body:job.sections[page-1],edition,page,live,reusedCurrentPreview});}
  finally{try{workerObserve?.(Object.freeze({phase:'capture-end',page}));}catch{}}
 }catch{return null;}finally{if(owned)for(const c of owned)try{c.width=c.height=1;}catch{}}
}
// First capture every authentic current cached page, without any render.
// Only missing pages are dispatched, on bounded independent worker leases.
// This function is scheduling only; the authenticated collector and source
// renderer still validate each page, and no partial draft may be delivered.
export async function collectVisualDraftFramesInOrder({pageCount,reuse,render,openWorker,maximumWorkers=1,current,pages=null,allowPartial=false,onFrame,waitOnFrame=true,priorityPages=[],canRenderMissing=()=>true}={}){
 if(!Number.isSafeInteger(pageCount)||pageCount<1||!Number.isSafeInteger(maximumWorkers)||maximumWorkers<1||typeof reuse!=='function'||typeof render!=='function'||typeof current!=='function')return null;
 const selected=pages===null?Array.from({length:pageCount},(_,i)=>i+1):pages.slice();
 if(!selected.length||selected.some((p,i)=>!Number.isSafeInteger(p)||p<1||p>pageCount||(i>0&&p<=selected[i-1]))||allowPartial&&pages===null)return null;
 const frames=new Array(pageCount),missing=[],workers=[];let stopped=false,index=0,publication=Promise.resolve();
 const live=()=>{try{return !stopped&&current()===true;}catch{return false;}};
 // Optional local-history persistence is not part of actual frame validity
 // or Save. Queue in order, never duplicate IO for already archived frames,
 // and never allow a stale frame to publish. Other collectors can still
 // require durable publication before they report a page complete.
 const publish=f=>{if(typeof onFrame!=='function')return; if(waitOnFrame)return onFrame(f);publication=publication.then(()=>live()&&f.current()?onFrame(f):undefined).catch(()=>undefined);};
 const close=async()=>Promise.allSettled(workers.map(w=>Promise.resolve().then(()=>w.close())));
 try{
  for(const p of selected){
   if(!live())return null;const f=await reuse(p,live);
   if(f?.page===p&&f.current()===true){frames[p-1]=f;await publish(f);}else if(canRenderMissing(p,live)===true)missing.push(p);else if(!allowPartial)return null;
  }
  if(!live())return null;
  // Independent ordinary page candidates start together, before a
  // serialized special native proof can reserve the other lane. Output
  // still commits by original page ordinal, and source guards decide
  // actual concurrency, never this scheduling hint.
  if(!Array.isArray(priorityPages)||priorityPages.some(p=>!Number.isSafeInteger(p)||p<1||p>pageCount)||new Set(priorityPages).size!==priorityPages.length)return null;
  const preferred=new Set(priorityPages);missing.sort((a,b)=>Number(preferred.has(b))-Number(preferred.has(a))||a-b);
  const limit=Math.min(missing.length,maximumWorkers);
  if(limit&&typeof openWorker==='function'){
   for(let i=0;i<limit;i++){
    if(!live())return null;
    const w=await openWorker(live);
    if(!w||typeof w.exportPage!=='function'||typeof w.close!=='function'||workers.includes(w)){if(w&&!workers.includes(w)&&typeof w.close==='function')await Promise.resolve().then(()=>w.close()).catch(()=>{});await close();workers.length=0;break;}
    workers.push(w);
   }
  }
  const loop=async worker=>{
   while(live()&&index<missing.length){
    const p=missing[index++],f=await render(p,worker,live);
    if(!live()){stopped=true;return;}
    if(!f||f.page!==p||!f.current()){if(allowPartial)continue;stopped=true;return;}
    frames[p-1]=f;await publish(f);
   }
  };
  if(missing.length){const settled=await Promise.allSettled((workers.length?workers:[null]).map(worker=>loop(worker).catch(()=>{stopped=true;})));if(settled.some(s=>s.status!=='fulfilled'))stopped=true;}
  const captured=frames.filter(Boolean);
  return live()&&captured.length>0&&(allowPartial||captured.length===selected.length)&&captured.every(f=>f.current()===true)?{frames:captured,workers:missing.length?workers.length||1:0}:null;
 }catch{stopped=true;return null;}finally{await close();}
}

// Detached original-position verification, never part of the UI frame cache
// or a Save route. Only one incumbent renderer, one current approved cover
// and one bounded observation; explicit UI/Save cancels and drains it.
export async function verifyBackgroundPdfPage(job,page,allocate,{current,shouldContinue=()=>true,cover,begin,observe}={}){
 if(backgroundVerification||backgroundVisualPageWork||activePreviewExports.size||savePreviewReservation)return {state:'busy'};
 if(typeof allocate!=='function'||typeof current!=='function'||typeof begin!=='function'||typeof observe!=='function'||!currentDamagedPreviewCover(cover))return {state:'held'};
 let lease=null,finish,canvases,owned=[],started=false,valid=true;
 try{
  pdfPreviewSections(job.doc.sections??job.sections,page);const doc=job.doc,figure=figureFor(job,page),generation=capturePageRenderGeneration(job,page,figureFor);
  const inputCurrent=()=>{try{return valid=valid&&job.doc===doc&&generation?.current()===true&&current()===true&&currentDamagedPreviewCover(cover)&&generation.current()===true;}catch{return valid=false;}};
  if(!inputCurrent()||shouldContinue()!==true||activePreviewExports.size||savePreviewReservation||backgroundVerification)return {state:'held'};
  // Mark the exact attempt only after admission, never consume a busy slot.
  if(begin()!==true||!inputCurrent()||shouldContinue()!==true||activePreviewExports.size||savePreviewReservation||backgroundVerification)return {state:'held'};
  started=true;
  const controller=new AbortController();lease={job,controller,done:new Promise(r=>{finish=r;})};backgroundVerification=lease;
  const operating=()=>backgroundVerification===lease&&!controller.signal.aborted&&!savePreviewReservation&&shouldContinue()===true&&inputCurrent();
  if(!operating())return {state:'held',started};
  canvases=allocate();
  if(!Array.isArray(canvases)||canvases.length!==2||!canvases[0]||!canvases[1]||canvases[0]===canvases[1]||canvases.some(c=>c.isConnected!==false||committedBackgroundCanvas.has(c)))return {state:'held',started};
  owned=canvases.slice();for(const c of owned)committedBackgroundCanvas.add(c);
  const report=await runPdfPreviewExport(job,generation,()=>!operating(),()=>true,async signal=>{
   const pdf=await doc.export(previewImageNotes(job,page,figure),job.repairs,page,canvases,{signal,shouldStop:()=>signal.aborted||!operating(),nativeScopedPreview:true,nativeReviewedCurrent:inputCurrent,nativeOrdinaryAdaptiveCover:cover});
   if(!operating()||signal.aborted||pdf?.direct!==true||pdf.blob!==null||canvases.some(c=>c.isConnected!==false||!Number.isSafeInteger(c.width)||!Number.isSafeInteger(c.height)||c.width<1||c.height<1||!Number.isSafeInteger(c.width*c.height*4))||canvases[0].width!==canvases[1].width||canvases[0].height!==canvases[1].height)return null;
   const d=Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent');
   const physicalCurrent=()=>Object.hasOwn(d??{},'value')&&typeof d.value==='function'&&Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent')?.value===d.value&&d.value()===true&&Object.getOwnPropertyDescriptor(pdf,'nativeOrdinaryAdaptiveCurrent')?.value===d.value;
   if(!physicalCurrent()||!operating())return null;
   const value=observe({before:canvases[0],after:canvases[1],page,edition:doc.fileDigest,current:()=>operating()&&physicalCurrent()});
   if(!validBackgroundCompletion(value,page,doc.fileDigest)||!physicalCurrent()||!operating())return null;
   // Only bounded hash/status data from the passive observer; no canvas or
   // renderer reference survives. Its private source generation is distinct
   // from the disposed actual physical frame.
   const bytes=JSON.stringify(value);
   return JSON.parse(bytes);
  },controller.signal);
  if(!report||!operating())return {state:'held',started};
  return {state:'observed-current-input',started,report,current:inputCurrent};
 }catch{return {state:'held',started};}
 finally{if(lease){for(const c of owned)if(c.isConnected===false){c.width=c.height=0;}if(backgroundVerification===lease)backgroundVerification=null;finish();lease=null;canvases=null;owned=[];}}
}
const committedBackgroundCanvas=new WeakSet();
function validBackgroundCompletion(v,page,edition){
 const keys=(o,k)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===k.length&&k.every(n=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,n)??{},'value')),
  hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),states=['source-held','translation-held','association-held','placement-held','verified-preview','protected-literal'];
 return keys(v,['schema','edition','page','state','groups','graphicAcceptance','saveVerified','automaticPromotion'])&&v.schema==='current-native-page-completion-v1'&&v.edition===edition&&v.page===page&&hex(edition)&&
  (states.includes(v.state)||v.state==='native-reading-and-preview-proof-observed')&&v.graphicAcceptance==='unknown'&&v.saveVerified===false&&v.automaticPromotion===false&&Array.isArray(v.groups)&&v.groups.every(g=>
   keys(g,['kind','members','sourceSHA','targetSHA','readingState','associationState','placementState','state','nextAction'])&&['row','whole'].includes(g.kind)&&Array.isArray(g.members)&&g.members.length>0&&g.members.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n>g.members[i-1]))&&
   (hex(g.sourceSHA)||g.sourceSHA===null)&&(hex(g.targetSHA)||g.targetSHA===null)&&['held','protected-literal','reading-screen-clear','whole-reading-screened'].includes(g.readingState)&&['held','verified-current'].includes(g.associationState)&&['held','verified-preview'].includes(g.placementState)&&states.includes(g.state)&&['reprove-current-owner','whole-reading-required','reprove-current-association','await-current-placement-proof','none','preserve-original'].includes(g.nextAction));
}

// An explicit UI request can protect an already pending same-page cache
// before its own asynchronous preparation reaches getPdf*Preview.
// Only the exact still-current full selected task can be promoted in place.
// A changed page/source/figure or a provisional body/base job must follow
// its existing upgrade path; no arbitrary elapsed-time or size criterion.
export function promotePendingFullNativeUiTask(pending,job,page,ticket,surface){
 try{if(!pending||pending.job!==job||pending.doc!==job.doc||pending.page!==page||pending.ticket!==ticket||pending.superseded||pending.imagesReady!==true||pending.fullDirect!==true||pending.surface!==surface||typeof pending.current!=='function'||pending.current()!==true||!pending.done)return null;
  promotePdfPreview(job,page);pending.background=false;return pending.done;
 }catch{return null;}
}
// A source-authenticated required native page cannot publish its full
// physical artifact until its already-running current figures are settled.
// Automatic opening may wait for that real input; textual reading remains
// available, and an explicit request or terminal figure hold still opens.
export function deferAutomaticProtectedNativePreview(job,page,{automatic,background,imagesPending,explicitSop=false}={}){
 try{return automatic===true&&background===true&&!explicitSop&&imagesPending===true&&job?.doc&&!(job.imagePipelineFailure&&job.imagePipelineFailure.doc===job.doc)&&job.doc.requiresCurrentNativePreview?.(page)===true;}catch{return false;}
}
export function promotePdfPreview(job,page){
 cancelBackgroundVerification();
 if(!job||!Number.isSafeInteger(page)||page<1)return;
 const direct=directFrames.get(job)?.cache.get(page),fallback=job.pagePreview?.get(page);
 for(const slot of [direct,fallback])if(slot?.generation.current()===true)slot.background=false;
}
export function clearPdfDirectPreview(job){if(job){cancelBackgroundVerification(job);cancelBackgroundPdfVisualPages(job,'job-clear');directFrames.delete(job);settledDisplayPages.delete(job);}}

// A full-SOP source page can be shown before its translation is committed.
// Completion belongs to the selected page, not to unrelated later pages.
export function hasCommittedPdfPreviewPage(job,page,imageCurrent){
 if(!Number.isSafeInteger(page)||page<1||job?.doc?.sections?.[page-1]?.p!==page)return false;
 if(job.doc.hasEnglish!==false)return Boolean(job.sections?.[page-1]);
 // An image-only PDF has no native translation section. Its actual
 // current source-bound OCR receipt is its per-page readiness instead.
 try{return Boolean(job.imageSections?.[page-1])&&typeof imageCurrent==='function'&&imageCurrent(job,page)===true;}catch{return false;}
}
export function staleOriginalPdfPreview(job,page,stage,imageCurrent){
 return stage?.renderPath==='local-region-original'&&hasCommittedPdfPreviewPage(job,page,imageCurrent);
}
// Recheck after the original region renderer yields. A completed page must
// enter the translated preview route, and a stale job may not publish pixels.
export function originalPdfPreviewDisposition({job,sourceDoc,page,ticket,currentTicket,currentJob,imageCurrent}){
 if(ticket!==currentTicket||currentJob!==job||job?.doc!==sourceDoc)return 'discard';
 return hasCommittedPdfPreviewPage(job,page,imageCurrent)?'rerender':'original';
}
