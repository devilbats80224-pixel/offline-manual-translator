import {readOCRFailure} from './ocr-first-failure.mjs';
// Content-free terminal accounting and explicit local capture of a selected,
// authenticated public edition. Neither is approval, native paint or Save.
// A caller never receives an arbitrary normal upload or unverified page.
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const persistStages=new Set(['pending','disabled','installed-archive','history-reused','saved','reused-archive','frame-held','physical-held','input-held','record-held','store-missing-document','store-deleted','store-changed','store-capacity','store-source','store-reading','store-frame','store-digest','store-held','exception','not-written']);
const publisherStages=new Set(['pending','persisted','held']);
const publisherRefusalStages=new Set(['source-plan','source-geometry','source-body-identity','queue-generation','source-edition','queue-frame-membership','frame-authority','frame-png-custody','frame-layout','inspection-proof','inspection-evidence','queue-evidence','eligible-mode','eligible-job','eligible-memory-pending','eligible-online-draft-memory','eligible-profile','eligible-corrections','eligible-automatic-memory','eligible-job-overrides','eligible-glossary','eligible-selection','eligible-private-source','lease-source-current','lease-page-current','lease-queue-current','lease-proof-current','lease-read-unavailable','callback-rejected','callback-exception','source-exception']);
const notePublisherRefusal=(queue,page,reason)=>{if(queue&&Number.isSafeInteger(page)&&publisherRefusalStages.has(reason)){queue.publisherRefusal??=new Map();if(!queue.publisherRefusal.has(page))queue.publisherRefusal.set(page,reason);}return false;};
// A local observation is not an automatic reading. Only exact rows issued
// by the current explicitly authorized fresh QA run can be classified as
// unrelated, and only outside the selected edition + page occurrence. Normal
// production and persisted/imported/manual or online-reusable rows stay held.
export function freshQaUnrelatedDrafts(rows,{edition,page,issued,authorized}={}){
 try{return authorized===true&&hex(edition)&&Number.isSafeInteger(page)&&Array.isArray(rows)&&rows.every(r=>r?.kind==='local-observed-v1'&&r.status==='draft'&&r.sourceOnly===true&&r.origin==='model'&&hex(r.edition)&&Number.isSafeInteger(r.occurrence?.page)&&issued?.has(r)===true&&(r.edition!==edition||r.occurrence.page!==page));}catch{return false;}
}
// Map.set on an existing partial key does not move it to the last published
// position. Observers must see the actual final update rather than another
// page's prior evidence; never create a frame or completion here.
export function noteOrdinaryVisualPageEvidence(queue,page,evidence){
 queue.pageEvidence.delete(page);queue.pageEvidence.set(page,evidence);return evidence;
}

const readingFields=['label','lines','result','review','caution','imageAnchor','unresolved','labelBoxes','imageReview','publicImageSourceReadings','publicImageOcrObservations','nativeLabelReadings','nativeStepReadings','retainedReadingAlignment'];
const readingCopy=value=>structuredClone(Object.fromEntries(readingFields.filter(k=>Object.hasOwn(value,k)).map(k=>[k,value[k]])));
const ids=(job,q)=>job?.retainedPreviewPlan?.pages??Array.from({length:q?.doc?.sections?.length??0},(_,i)=>i+1);
// A drained per-document body failure is a terminal *hold*, not a
// completed visual page or a silently pending task. Keep the typed first
// failing stage on the exact current document; no source/target/error body.
const bodyFailures=new WeakMap();
const bodyStages=new Set(['body-start','relation-preflight','page-prepare','page-draft','owner-resolve','owner-style','owner-compare','page-commit','body-aftercare']);
const errorKinds=new Map([['AbortError','abort-error'],['TypeError','type-error'],['ReferenceError','reference-error'],['RangeError','range-error'],['Error','error']]);
export function recordOrdinaryBodyFailure(job,{stage,page,ordinal,error,expectedDoc=job?.doc}={}){
 try{
  const doc=job?.doc;if(!doc||doc!==expectedDoc||!Array.isArray(doc.sections)||!bodyStages.has(stage))return null;
  const old=bodyFailures.get(job);if(old?.doc===doc)return old.receipt;
  const kind=errorKinds.get(error?.name)??'unknown-error',message=typeof error?.message==='string'?error.message:'',reason=error?.code==='MOZILLA_EMPTY_TARGET'?'model-empty-target':error?.code==='MOZILLA_VECTOR_ITEM_HELD'?'model-owner-held':error?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'model-native-source-held':
    message==='trained native result unavailable'?'native-result-unavailable':
    message==='trained native source reference mismatch'?'native-source-reference-mismatch':
    message==='trained native scoped owner missing'?'native-source-owner-missing':
    message==='trained native scoped owner mismatch'?'native-source-owner-mismatch':
    message==='trained native recovered source owner mismatch'?'native-recovered-owner-mismatch':
    message==='trained native canonical action mismatch'?'native-canonical-action-mismatch':
    message==='查證資料在翻譯中更新，請繼續以套用最新詞庫'?'relation-revision-changed':
    message==='譯文關聯來源或詞庫已變動，請重新處理此頁。'?'association-revision-changed':
    message==='原始頁面或詞庫已變更，請重新翻譯。'?'source-revision-changed':
    message==='原始段落來源或用語已變更，請重新翻譯。'?'paragraph-revision-changed':null;
  const field=kind==='reference-error'?message.match(/^([A-Za-z_$][A-Za-z0-9_$]{0,63}) is not defined$/u)?.[1]:kind==='type-error'?message.match(/^Cannot read properties of (?:undefined|null) \(reading '([A-Za-z_$][A-Za-z0-9_$]{0,63})'\)$/u)?.[1]:null;
  const revisionFields=reason==='relation-revision-changed'&&Array.isArray(error?.revisionFields)?[...new Set(error.revisionFields)].filter(x=>['glossary','catalogue','reviewed-terms','corrections','memory-scope','chamber-scope','revision-shape','automatic-hit-current'].includes(x)):[];
  const receipt=Object.freeze({stage,...(Number.isSafeInteger(page)&&page>=1&&page<=doc.sections.length?{page}:{}),...(Number.isSafeInteger(ordinal)&&ordinal>=0?{ordinal}:{}),kind,...(reason?{reason}:{}),...(field?{field}:{}),...(revisionFields.length?{revisionFields}: {})});
  bodyFailures.set(job,{doc,receipt});return receipt;
 }catch{return null;}
}
export function clearOrdinaryBodyFailure(job){bodyFailures.delete(job);}
export function ordinaryBodyFailureReceipt(job){const r=bodyFailures.get(job);return job?.translationError&&r?.doc===job.doc?r.receipt:null;}
export function ordinaryBodyFailureHold(job){const receipt=ordinaryBodyFailureReceipt(job),doc=job?.doc;if(!receipt||!Array.isArray(doc?.sections))return null;
 const pages=ids(job,{doc});return {complete:[],held:pages.slice(),pending:[],persistence:Object.fromEntries(pages.map(p=>[p,'not-written'])),publisher:{},checkpointPublisher:{}};
}

// An OCR terminal failure does not erase already committed figure pages.
const figureFailures=new WeakMap();
export function recordOrdinaryFigureFailure(job,error,expectedDoc=job?.doc){
 const doc=job?.doc,receipt=readOCRFailure(error);if(!doc||doc!==expectedDoc||!receipt)return null;
 const prior=figureFailures.get(job);if(prior?.doc===doc)return prior.receipt;
 figureFailures.set(job,{doc,receipt,error});return receipt;
}
export function clearOrdinaryFigureFailure(job){figureFailures.delete(job);}
export function ordinaryFigureFailureReceipt(job){const q=figureFailures.get(job);return q&&q.doc===job?.doc?q.receipt:null;}
export function ordinaryFigureFailureError(job){const q=figureFailures.get(job);return q&&q.doc===job?.doc?q.error:null;}
export function ordinaryFigureFailureHold(job){
 const receipt=ordinaryFigureFailureReceipt(job),doc=job?.doc;if(!receipt||!Array.isArray(doc?.sections)||job.sections?.length!==doc.sections.length)return null;
 const pages=ids(job,{doc}),held=pages.filter(p=>p>(job.imageSections?.length??0));
 return {complete:[],held,pending:pages.filter(p=>!held.includes(p)),persistence:Object.fromEntries(held.map(p=>[p,'not-written'])),publisher:{},checkpointPublisher:{}};
}
export function ordinaryVisualTerminalSummary(job,q){
 const pages=ids(job,q),failed=ordinaryBodyFailureReceipt(job),figureFailed=ordinaryFigureFailureHold(job),complete=[],held=[],pending=[],persistence={},publisher={},checkpointPublisher={};
 for(const p of pages){if(q.complete.has(p)&&q.frames.has(p)&&q.frames.get(p).partial!==true)complete.push(p);else if(q.attempted.has(p))held.push(p);else if(failed&&p>job.sections.length||figureFailed&&p>(job.imageSections?.length??0)){held.push(p);persistence[p]='not-written';}else pending.push(p);
  const s=q.persistence?.get(p),c=q.publisher?.get(p);if(persistStages.has(s))persistence[p]=s;if(publisherStages.has(c))publisher[p]=c;const k=q.checkpointPublisher?.get(p);if(publisherStages.has(k))checkpointPublisher[p]=k;}
 const publisherRefusal=Object.fromEntries([...q.publisherRefusal??[]].filter(([p,r])=>publisher[p]==='held'&&publisherRefusalStages.has(r)));
 return {complete,held,pending,persistence,publisher,...(q.checkpointPublisher?{checkpointPublisher}:{}),...(Object.keys(publisherRefusal).length?{publisherRefusal}:{})};
}
// Exact early reading may survive an unsuccessful source materialization.
// Surface the selected work as held (not as rendered or complete), and
// recheck at most once on the same still-open parser only after an actual
// source revision fence changed. No fallback source parse or image replay.
const earlySourceHolds=new Set(['source-current','source-revision-changed','special-source','body-override','figure-override','plan-current','image-current','primary-source','reviewed-group-current','edition-or-recipe','source-open-held']);
export const earlyArchiveSourceHoldReason=reason=>earlySourceHolds.has(reason)?reason:'source-open-held';
export function ordinaryEarlyMaterializationHold(job){
 try{const entry=job?.earlyDraft,plan=job?.retainedPreviewPlan;if(job?.doc||!entry?.backgroundHeld||entry.current()!==true||!earlySourceHolds.has(entry.materializationHold)||!Array.isArray(plan?.pages)||!plan.pages.length||plan.documentPages!==entry.prior.body.length)return null;
  const pages=plan.pages.slice();return {complete:[],held:pages,pending:[],persistence:Object.fromEntries(pages.map(p=>[p,'not-written'])),publisher:{},checkpointPublisher:{}};
 }catch{return null;}
}
export async function restoreEarlyArchiveOnCurrentParser({job,prior,entry,restore}={}){
 if(!prior||typeof restore!=='function')return false;
 const doc=job?.doc,eligible=()=>{try{return !!entry&&job.earlyDraft===entry&&job.doc===doc&&entry.current()===true;}catch{return false;}};
 if(eligible())job.bundledDraftCheck=null;
 if(await restore(job,prior))return true;
 if(!eligible()||job.bundledDraftCheck!=='source-revision-changed')return false;
 job.bundledDraftCheck=null;return !!await restore(job,prior);
}
export function createCanonicalPublisherCapture({verifyOrigin,eligible,eligibilityReason}={}){
 const registered=new WeakMap(),scheduled=new WeakMap(),checkpointRegistered=new WeakMap(),checkpointScheduled=new WeakMap();
 const canonical=plan=>!!plan&&hex(plan.sha)&&Number.isSafeInteger(plan.bytes)&&plan.bytes>0&&Number.isSafeInteger(plan.documentPages)&&plan.documentPages>0&&Array.isArray(plan.pages)&&typeof verifyOrigin==='function'&&!!verifyOrigin(plan.sha,plan.bytes,plan.documentPages);
 function register(plan,callback){try{if(!canonical(plan)||typeof callback!=='function'||registered.has(plan))return false;registered.set(plan,callback);return true;}catch{return false;}}
 function registerCheckpoint(plan,callback){try{if(!canonical(plan)||typeof callback!=='function'||checkpointRegistered.has(plan))return false;checkpointRegistered.set(plan,callback);return true;}catch{return false;}}
 function schedule({job,queue,page,frame,body,image,rawBody,proof,recipe,installed=false,queueCurrent,notify}={},checkpoint=false){
  try{
   const plan=job?.retainedPreviewPlan,callback=(checkpoint?checkpointRegistered:registered).get(plan),doc=job?.doc,section=doc?.sections?.[page-1],file=job?.file,view=section?.view;
   const sourceReviewPending=checkpoint&&proof?.complete===true&&job?.publicTechnicalImagePending?.has(page)===true;
   const refuse=reason=>notePublisherRefusal(queue,page,reason);
   if(!callback||!canonical(plan)||!Number.isSafeInteger(page)||!plan.pages.includes(page)||!hex(recipe))return refuse('source-plan');
   if(!section||!view||!Array.isArray(view.viewBox)||view.viewBox.length!==4||!view.viewBox.every(Number.isFinite)||view.viewBox[0]>=view.viewBox[2]||view.viewBox[1]>=view.viewBox[3]||![0,90,180,270].includes(view.rotation??0)||!Number.isFinite(view.userUnit??1)||(view.userUnit??1)<=0)return refuse('source-geometry');
   if(!body||!image||!Array.isArray(section.units)||!Array.isArray(body.lines)||section.units.length!==body.lines.length||section.units.some((u,i)=>u.orig!==body.lines[i]||u.text!==body.lines[i]))return refuse('source-body-identity');
   if(typeof queueCurrent!=='function'||queueCurrent()!==true||!queue?.generation?.current()||queue.doc!==doc)return refuse('queue-generation');
   if(doc.fileDigest!==plan.sha||doc.sections.length!==plan.documentPages||file.size!==plan.bytes)return refuse('source-edition');
   if(queue.frames.get(page)!==frame||queue.complete.has(page)===checkpoint||!queue.attempted.has(page))return refuse('queue-frame-membership');
   if(frame?.page!==page||frame.partial===true||frame.sourceOnly!==true||frame.saveVerified!==false||(frame.sourceSHA??frame.archiveReceipt?.edition)!==plan.sha)return refuse('frame-authority');
   if(!hex(frame.pngSHA)||!hex(frame.originalPNGSHA)||!(frame.png instanceof Uint8Array)||!(frame.originalPNG instanceof Uint8Array)||!frame.png.length||!frame.originalPNG.length)return refuse('frame-png-custody');
   if(!Array.isArray(frame.rows)||!Array.isArray(frame.layout)||!Array.isArray(frame.overflow))return refuse('frame-layout');
   if(typeof proof?.current!=='function'||(checkpoint?installed||proof.complete!==false&&!sourceReviewPending||proof.evidence!==queue.pageEvidence.get(page)||proof.evidence?.rendered!==true||frame.current?.()!==true:installed?proof.evidence?.archiveCurrent!==true||proof.edition!==plan.sha:proof.complete!==true))return refuse('inspection-proof');
   if(proof.evidence?.page!==page||proof.evidence.partial!==false||proof.evidence.pngSHA!==frame.pngSHA||proof.evidence.originalPNGSHA!==frame.originalPNGSHA)return refuse('inspection-evidence');
   const geometry={viewBox:view.viewBox.slice(),rotation:view.rotation??0,userUnit:view.userUnit??1},evidence=queue.pageEvidence.get(page);
   if(!evidence||evidence.partial!==false||evidence.pngSHA!==frame.pngSHA||evidence.originalPNGSHA!==frame.originalPNGSHA)return refuse('queue-evidence');
   let live=true;const current=()=>{try{
    if(!live)return false;
    if(eligible?.(job,page)!==true)return live=refuse(eligibilityReason?.(job,page)??'eligible-private-source');
    if(job.retainedPreviewPlan!==plan||job.doc!==doc||job.file!==file||doc.fileDigest!==plan.sha||doc.sections[page-1]!==section)return live=refuse('lease-source-current');
    if(job.sections[page-1]!==rawBody||job.imageSections[page-1]!==image||sourceReviewPending&&job.publicTechnicalImagePending?.has(page)!==true)return live=refuse('lease-page-current');
    if(queueCurrent()!==true||queue.generation.current()!==true||queue.frames.get(page)!==frame||queue.complete.has(page)===checkpoint||queue.pageEvidence.get(page)!==evidence)return live=refuse('lease-queue-current');
    if(checkpoint&&frame.current?.()!==true||proof.current()!==true)return live=refuse('lease-proof-current');
    return true;
   }catch{return live=refuse('source-exception');}};
   if(!current())return false;
   const scheduleMap=checkpoint?checkpointScheduled:scheduled;let slots=scheduleMap.get(queue);if(!slots){slots=new Map();scheduleMap.set(queue,slots);}
   if(checkpoint?slots.has(page):slots.get(page)?.frame===frame)return false;
   const slot={frame};slots.set(page,slot);
   const status=s=>{if(slots.get(page)!==slot)return;const field=checkpoint?'checkpointPublisher':'publisher';queue[field]??=new Map();queue[field].set(page,s);try{notify?.();}catch{}};
   queue.publisherRefusal?.delete(page);status('pending');
   let read=false;const lease=Object.freeze({current,read:()=>{
    if(read||!current())return null;read=true;
    // One necessary independent copy for the explicitly supplied local
    // consumer; it cannot mutate the product's current frame or readings.
    // No PNG encoding, hashing, source scan or page assessment is repeated.
    return {schema:checkpoint?'canonical-local-provisional-visual-checkpoint-v1':'canonical-local-visual-page-capture-v1',...(checkpoint?{accepted:false,complete:false,...(sourceReviewPending?{sourceReviewPending:true}:{})}:{}),edition:plan.sha,rawBytes:plan.bytes,documentPages:plan.documentPages,page,recipe,sourceOnly:true,localCapture:true,automaticStore:false,paintAuthority:false,saveAuthority:false,captureKind:checkpoint?'current-ordinary-provisional-visual':installed?'installed-archive':'current-ordinary-visual',geometry:structuredClone(geometry),sourceUnits:section.units.map(u=>({orig:u.orig,text:u.text})),body:readingCopy(body),image:readingCopy(image),beforeSHA:frame.originalPNGSHA,afterSHA:frame.pngSHA,width:frame.canvasWidth,height:frame.canvasHeight,beforePNG:frame.originalPNG.slice(),afterPNG:frame.png.slice(),rows:structuredClone(frame.rows),layout:structuredClone(frame.layout),overflow:structuredClone(frame.overflow),evidence:structuredClone(evidence)};
   }});
   queue.publisherWrites=(queue.publisherWrites??Promise.resolve()).then(async()=>{try{if(!current()){status('held');return;}const saved=await callback(lease);if(read&&saved===true&&current()){queue.publisherRefusal?.delete(page);status('persisted');}else{refuse(!read?'lease-read-unavailable':'callback-rejected');status('held');}}catch{refuse('callback-exception');status('held');}});
   return true;
  }catch{return false;}
 }
 return Object.freeze({register,schedule:input=>schedule(input,false),requested:plan=>registered.has(plan),registerCheckpoint,scheduleCheckpoint:input=>schedule(input,true),checkpointRequested:plan=>checkpointRegistered.has(plan)});
}
