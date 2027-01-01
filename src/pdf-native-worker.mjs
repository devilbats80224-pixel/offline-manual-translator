import {prepareLegacyPrimaryMultiCandidate} from './native-legacy-primary-multiline.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {prepareReviewedSingletonWorkerSource,proveReviewedCompleteGroupSourceRequest} from './native-reviewed-singleton-worker-source.mjs';
import {prepareReviewedSingletonWorkerCarrier} from './native-reviewed-singleton-carrier.mjs';
import {readMixedTrailingUrlPixelFailure} from './pdf-native-mixed-url-contract.mjs';
import {prepareFo17CompactNativeCandidate} from './pdf-native-fo17-compact-candidate.mjs';
import {verifyTelCompositeWorker} from './public-tel-composite.mjs';
import {readCanonicalReviewedImageOwnerBatch} from './reviewed-image-owner-canonical.mjs';
import {readCanonicalReviewedCompositedBatch} from './public-composited-source-reader.mjs';
import {verifyNativeContextualWorkerTargets} from './native-contextual-worker-proof.mjs';
import {createNativeOwnershipChild,serveNativeOwnershipChild} from './pdf-native-ownership-parallel.mjs';
import {provePdfInkScalePartition} from './pdf-native-paint-oracle.mjs';
import {normalSaveScaleTag,readNormalSaveScaleTiming,recordNormalSavePhases,verifyNormalNativeRequestSource} from './pdf-native-normal-witness.mjs';
import {wireFractionalNativeRegion} from './pdf-native-fractional-region.mjs';
import {reviewedNativeProgressStage} from './pdf-native-review-budget.mjs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {EmbeddedPdfBinaryData} from './pdf-local-codecs.mjs';
import {produceLocalNativeReplacement} from './pdf-native-local-provider.mjs';
import {prepareLegacyPrimarySingleNativeCandidate,prepareAtomicPrimaryNativeCandidate,prepareNativeFitDisjointReplacement,prepareDisplayNativePageReplacement,prepareFo13TwoLineNativeCandidate,prepareFo13Page4NativeCandidate,prepareTrailingUrlNativeReplacement,prepareMixedTrailingUrlNativeReplacement} from './pdf-native-display-replacement.mjs';
import {verifyPublicTrailingUrlWireText} from './public-trailing-url-host-intent.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {prepareScopedNativePageReplacement} from './pdf-native-scoped-replacement.mjs';
import {bindScopedSavePage} from './pdf-native-scoped-layout.mjs';
import {boundedNativeWorkerRequest} from './pdf-native-ordinary-worker-request.mjs';
import {boundedScopedSaveWorkerRequest,reviewedSingletonPhaseRecipeSHA,reviewedSingletonWorkerDiagnosticStage} from './pdf-native-worker-boundary.mjs';
import {boundedNativeCanvasFactory,nativeCanvasFits} from './pdf-native-worker-canvas.mjs';

globalThis.pdfjsWorker={WorkerMessageHandler};
// The worker receives bytes, not URLs. Browser page CSP allows unrelated
// optional lookups; this isolated renderer must never inherit that behavior.
const offline=()=>{throw Error('native PDF worker has no network access');};
for(const k of ['fetch','XMLHttpRequest','WebSocket','EventSource','WebTransport','importScripts']){
 if(k in globalThis)Object.defineProperty(globalThis,k,{value:offline,writable:false,configurable:false});
}
const build=__NATIVE_PDF_WORKER_VERSION__;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
function makeCanvas(width,height){
 if(!nativeCanvasFits(width,height))throw Error('native PDF canvas limit');
 const c=new OffscreenCanvas(width,height);
 c.toBlob=(fn,type)=>{void c.convertToBlob({type}).then(fn,()=>fn(null));};
 return c;
}
const CanvasFactory=boundedNativeCanvasFactory(makeCanvas);
const opts={isEvalSupported:false,useWasm:true,useWorkerFetch:false,disableFontFace:true,useSystemFonts:true,
 isOffscreenCanvasSupported:true,stopAtErrors:true,maxImageSize:16_000_000,BinaryDataFactory:EmbeddedPdfBinaryData,CanvasFactory};
const bundleReady=performance.timeOrigin+performance.now();
const open=(data,extra={})=>pdfjs.getDocument({...opts,...extra,data});
let accepted=false;
self.onmessage=async({data,ports})=>{
 if(!Array.isArray(ports))return;
 if(data?.kind==='reviewed-complete-group-source'){
  if(ports.length!==1||!(data.replyPort instanceof MessagePort)||data.replyPort!==ports[0])return;
  const channel=ports[0];if(accepted){channel.close();return;}accepted=true;
  try{const proof=await proveReviewedCompleteGroupSourceRequest(data,{version:build,replyPort:channel,open,OPS:pdfjs.OPS});channel.postMessage(proof);}catch{}finally{channel.close();}
  return;
 }
 if(data?.kind==='reviewed-source-owner'&&data.version===build&&ports.length===1&&
    data.replyPort instanceof MessagePort&&data.replyPort===ports[0]){
  const channel=ports[0];if(accepted){channel.close();return;}accepted=true;
  const nonce=typeof data.nonce==='string'&&/^[0-9a-f]{32}$/u.test(data.nonce)?data.nonce:null;
  let proved=[];
  try{if(nonce)proved=await readCanonicalReviewedImageOwnerBatch({source:data.source,edition:data.edition,open,OPS:pdfjs.OPS});}catch{/* no opaque source authority on failure */}
  try{if(nonce&&typeof OffscreenCanvas==='function')proved.push(...await readCanonicalReviewedCompositedBatch({source:data.source,edition:data.edition,open,OPS:pdfjs.OPS,createCanvas:makeCanvas}));}catch{/* distinct composite reading proof unavailable */}
  try{channel.postMessage({kind:'reviewed-source-owner-proof',version:build,nonce,edition:data.edition,proved});}finally{channel.close();}
  return;
 }
 if(data?.kind==='native-omission-child-channel'&&data.version===build&&ports.length===1&&
    data.port instanceof MessagePort&&data.port===ports[0]){
  if(accepted){ports[0].close();return;}
  accepted=true;
  if(serveNativeOwnershipChild(ports[0],build,(args,note)=>provePdfInkScalePartition({...args,open,createCanvas:makeCanvas},'child',note)))
   self.postMessage({kind:'native-omission-child-ready',version:build});
  return;
 }
 const hasChild=data?.kind==='review'&&data.renderMode==='standard'&&ports.length===2&&
  data.ownershipPort instanceof MessagePort&&data.ownershipPort===ports[1]&&ports[0]!==ports[1];
 if(!['review','scoped-review'].includes(data?.kind)||!(hasChild||ports.length===1&&data.ownershipPort===undefined)||
    !(data.replyPort instanceof MessagePort)||data.replyPort!==ports[0])return;
 const channel=ports[0];
 if(accepted){for(const p of ports)p.close();return;}
 accepted=true;
 let phaseTime=bundleReady;
 const record=data.kind==='review'&&data.normalSaveSyntheticPhaseTrace===true?
  recordNormalSavePhases({clock:()=>phaseTime,emit:(...parts)=>console.info(...parts)}):undefined;
 record?.('bundle-ready');
 let progress=null;
 const note=record||data.nativeReviewProgress===true?phase=>{if(record){phaseTime=performance.timeOrigin+performance.now();record(phase);}progress?.(phase);}:undefined;
 const timing=record?value=>{try{const row=readNormalSaveScaleTiming({phase:value.phase,scale:value.scale,...value.timing});if(row)console.info(normalSaveScaleTag,JSON.stringify(row));}catch{}}:undefined;
 note?.('request-delivered');
 const nonce=typeof data?.nonce==='string'&&/^[0-9a-f]{32}$/u.test(data.nonce)?data.nonce:null;
 const reply=(value,transfer=[])=>{
  try{channel.postMessage(value,transfer);}finally{channel.close();}
 };
 let scopedStage='worker-request',scopedIdentity,ownershipChild,urlPixelFailure;
 const miss=()=>{note?.('no-op');return reply(scopedIdentity?{kind:'scoped-no-op',version:build,nonce,stage:scopedStage,...scopedIdentity,...(scopedStage==='mixed-joint-pixels'&&urlPixelFailure?{urlPixelFailure}:{})}:
  {kind:'no-op',version:build,nonce});};
 try{
  if(!nonce||data.version!==build||typeof OffscreenCanvas!=='function')return miss();
  if(data.kind==='scoped-review'){
   const safe=boundedScopedSaveWorkerRequest(data,build);
   if(!safe||await hash(safe.source)!==safe.sourceSha)return miss();
   scopedIdentity={sourceSha:safe.sourceSha,pageNumber:safe.scopedPage.pageNumber};
   scopedStage='source-page';
   const open=(bytes,extra={})=>pdfjs.getDocument({...opts,...extra,data:bytes});
   const intent=safe.scopedPage;
   if(intent.nativeSingleton){
    const trace=data.reviewedSingletonPhaseTrace===true?reviewedSingletonPhaseRecipeSHA(intent):null,traceStart=performance.now(),traceSeen=new Set();
    const report=stage=>{scopedStage=stage;if(!trace||!reviewedSingletonWorkerDiagnosticStage(stage)||traceSeen.has(stage)||traceSeen.size>=256)return;
     const elapsedMs=Math.round(performance.now()-traceStart);if(!Number.isSafeInteger(elapsedMs)||elapsedMs<0||elapsedMs>12000)return;
     traceSeen.add(stage);try{channel.postMessage({kind:'singleton-phase-trace',nonce,version:build,sourceSha:safe.sourceSha,pageNumber:intent.pageNumber,revision:intent.nativeSingleton.revision,recipeSHA:trace,stage,elapsedMs});}catch{}
    };
    report('singleton-source-wire');
    const input=await prepareReviewedSingletonWorkerSource({source:safe.source,sourceSha:safe.sourceSha,scopedPage:intent,open,OPS:pdfjs.OPS,onStage:s=>report('singleton-source-'+s)});
    if(!input)return miss();
    report('singleton-carrier-target-fit');
    const result=await prepareReviewedSingletonWorkerCarrier({input,source:safe.source,open,createCanvas:makeCanvas,onStage:s=>report('singleton-carrier-'+s)});
    if(!result||result.binding.sourceSha!==safe.sourceSha||result.binding.cleanSha!==intent.nativeSingleton.cleanSHA||await hash(result.bytes)!==result.binding.finalSha)return miss();
    return reply({kind:'singleton-scoped-reviewed',version:build,nonce,sourceSha:safe.sourceSha,pageNumber:intent.pageNumber,bytes:result.bytes,clean:result.clean,visible:result.visible,binding:result.binding},[result.bytes.buffer,result.clean.buffer,result.visible.buffer]);
   }
   if(intent.nativeFit){
    const r=intent.rows[0];
    const result=await prepareNativeFitDisjointReplacement({source:safe.source,sourceSha:safe.sourceSha,pageNumber:intent.pageNumber,rowIndex:r.rowIndex,original:r.original,target:r.localized,expectedBox:r.boxes[0],open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:s=>{scopedStage=s;}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    const b=result.binding;
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:intent.pageNumber,displayRotation:0,scopes:b.scopes,proofs:b.changes,
      nativeFitProof:{revision:intent.nativeFit.revision,rowIndex:r.rowIndex,sourceSHA:b.sourceSHA,targetSHA:b.targetSHA,sourceScope:b.sourceScope,placementScope:b.scopes[0],placement:b.placement,advances:b.advances,requiredPx:b.requiredPx,measuredFenceUsed:b.measuredFenceUsed,sourceOnly:true,hostAdmitted:false,paintAuthority:false}},[result.bytes.buffer]);
   }
   if(intent.rows?.[0]?.kind==='legacy-primary-multiline'){
    scopedStage='source-layout-bind';
    const result=await prepareLegacyPrimaryMultiCandidate({source:safe.source,sourceSha:safe.sourceSha,request:intent,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    const b=result.binding,proof=b.proof;
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:intent.pageNumber,displayRotation:0,scopes:b.scopes,proofs:proof.scales.map(q=>({scale:q.scale,removed:q.counts.map(c=>c.removed),written:q.counts.map(c=>c.written),finalDelta:q.counts.map(c=>c.changed)})),legacyPrimaryMultiProof:proof},[result.bytes.buffer]);
   }
   if(intent.rows?.[0]?.kind==='legacy-primary-single'){
    const r=intent.rows[0];scopedStage='source-layout-bind';
    const result=await prepareLegacyPrimarySingleNativeCandidate({source:safe.source,sourceSha:safe.sourceSha,request:intent,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:result.binding.sha,pageNumber:intent.pageNumber,displayRotation:0,scopes:result.binding.scopes,proofs:result.binding.changes,legacyPrimaryProof:{group:r.group,revision:r.revision,rowIndex:r.rowIndex,sourceSHA:boundedSourceSHA256(r.original),targetSHA:boundedSourceSHA256(r.localized),sourceOnly:true,hostAdmitted:false,paintAuthority:false}},[result.bytes.buffer]);
   }
   if(intent.atomicPrimary){
    const request={pageNumber:intent.pageNumber,view:intent.view,rows:intent.rows};
    const result=await prepareAtomicPrimaryNativeCandidate({source:safe.source,sourceSha:safe.sourceSha,request,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:s=>{scopedStage=s;}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    const b=result.binding;
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:intent.pageNumber,displayRotation:0,scopes:b.scopes,proofs:b.changes,
      atomicPrimaryProof:{...intent.atomicPrimary,members:b.members,lines:b.lineReceipts,sourceOnly:true,hostAdmitted:false,paintAuthority:false}},[result.bytes.buffer]);
   }
   if(intent.trailingUrl){
    const m=intent.trailingUrl;scopedStage='url-wire-source';
    if(!await verifyPublicTrailingUrlWireText(m.edition,intent.rows))return miss();
    if(safe.trailingUrlOriginal&&await hash(safe.trailingUrlOriginal)!==m.edition||!safe.trailingUrlOriginal&&safe.sourceSha!==m.edition)return miss();
    const read=async bytes=>{
     const task=open(bytes.slice());
     try{
      const doc=await task.promise,page=await doc.getPage(2);
      if(page.rotate!==0||JSON.stringify(page.view)!==JSON.stringify(intent.view))return null;
      const raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:2,OPS:pdfjs.OPS});
      if(intent.rows.some(r=>{const u=section.units[r.rowIndex],b=u?.boxes?.[0];return !u||u.orig!==r.original||u.text!==r.original||u.boxes.length!==1||!b||['x','y','w','h'].some(k=>b[k]!==r.boxes[0][k]);}))return null;
      return JSON.stringify([doc.numPages,page.view,raw.items.map(i=>[i.str,i.dir,i.transform,i.width,i.height,i.hasEOL]),section.units.map(u=>[u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay])])]);
     }finally{await task.destroy();}
    };
    const current=await read(safe.source);
    if(!current||safe.trailingUrlOriginal&&current!==await read(safe.trailingUrlOriginal))return miss();
    const opts={source:safe.source,sourceSha:safe.sourceSha,pageNumber:2,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}};
    const requested=intent.rows.map(r=>({kind:r.kind,rowIndex:r.rowIndex,original:r.original,target:r.localized,box:r.boxes[0]}));
    const result=requested.length===1?await prepareTrailingUrlNativeReplacement({...opts,original:requested[0].original,target:requested[0].target}):await prepareMixedTrailingUrlNativeReplacement({...opts,targets:requested,onPixelFailure:value=>{urlPixelFailure=readMixedTrailingUrlPixelFailure(value,requested.length);}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    const b=result.binding,expected=intent.rows;
    const replyRows=expected.map((r,i)=>({kind:r.kind,rowIndex:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,scope:b.scopes[i],
     ...(r.kind==='trailing-url-prefix'?{protectedScope:requested.length===1?b.protectedScope:b.rows[i].protectedScope}:{})}));
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:b.sha,pageNumber:2,displayRotation:0,
     scopes:b.scopes,proofs:requested.length===1?b.changes:b.proofs,urlProof:{edition:m.edition,layoutSHA:m.layoutSHA,revision:m.revision,transactionCount:1,carrierCount:requested.length,
      sourceOnly:true,hostAdmitted:false,paintAuthority:false,rows:replyRows}},[result.bytes.buffer]);
   }
   if(intent.rows.length===1&&intent.rows[0].kind==='fo13-page4'){
    const opts={open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}};
    const prior=safe.priorFo13Page?await prepareFo13TwoLineNativeCandidate({...opts,source:safe.source,sourceSha:safe.sourceSha,request:safe.priorFo13Page}):null;
    if(safe.priorFo13Page&&!prior)return miss();
    const result=await prepareFo13Page4NativeCandidate({...opts,source:prior?.bytes??safe.source,sourceSha:prior?.binding.sha??safe.sourceSha,...(prior?{original:safe.source,priorPage5:prior}:{}),request:intent});
    if(!result||result.binding.sourceSha!==(prior?.binding.sha??safe.sourceSha)||await hash(result.bytes)!==result.binding.sha)return miss();
    const b=prior?.binding;
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:result.binding.sha,pageNumber:4,displayRotation:0,scopes:result.binding.scopes,proofs:result.binding.changes,...(b?{fo13RasterAttribution:prior.rasterAttribution,fo13Prior:{sourceSha:b.sourceSha,finalSha:b.sha,pageNumber:5,displayRotation:0,scopes:b.scopes,proofs:b.changes}}:{fo13Clean:{bytes:result.cleanBytes,sha:result.cleanSha}})},[result.bytes.buffer,...(b?[]:[result.cleanBytes.buffer])]);
   }
   if(intent.rows.length===1&&intent.rows[0].kind==='fo13-two-line'){
    const result=await prepareFo13TwoLineNativeCandidate({source:safe.source,sourceSha:safe.sourceSha,request:intent,
      open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}});
    if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
    return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,finalSha:result.binding.sha,pageNumber:5,
      displayRotation:0,scopes:result.binding.scopes,proofs:result.binding.changes,fo13RasterAttribution:result.rasterAttribution},[result.bytes.buffer]);
   }
   const task=open(safe.source.slice());
   let targets;
   try{
    const page=await (await task.promise).getPage(intent.pageNumber);
    if(page.rotate!==(intent.displayRotation??0)||JSON.stringify(page.view)!==JSON.stringify(intent.view))return miss();
    scopedStage='source-layout-bind';
    const items=(await page.getTextContent()).items;
    if(intent.rows.some(r=>r.kind==='fo17-compact'))targets=intent.rows.map(r=>({index:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}));
    else if(intent.rows.some(r=>r.kind==='public-bom'))targets=intent.rows;
    else if(intent.rows.length===1&&intent.rows[0].kind==='tel-composite'){
     const composite=await verifyTelCompositeWorker({source:safe.source,sourceSha:safe.sourceSha,scopedPage:intent,page,OPS:pdfjs.OPS});
     if(!composite)return miss();targets=[composite];
    }else if(intent.displayRotation===undefined)targets=bindScopedSavePage(intent,items);
    else{
     const scoped=intent.rows.filter(r=>!['display','contextual'].includes(r.kind)),bound=scoped.length?bindScopedSavePage({...intent,rows:scoped},items):[];
     if(!bound)return miss();let index=0,ci=0;const contextual=intent.rows.filter(r=>r.kind==='contextual');
     const proved=contextual.length?await verifyNativeContextualWorkerTargets({source:safe.source,sourceSha:safe.sourceSha,original:safe.contextualOriginal,edition:safe.contextualEdition,pageNumber:intent.pageNumber,rows:contextual,open,OPS:pdfjs.OPS}):[];if(!proved)return miss();
     targets=intent.rows.map(r=>r.kind==='display'?{kind:'display',original:r.original,localized:r.localized,box:r.boxes[0]}:r.kind==='contextual'?proved[ci++]:bound[index++]);
    }
   }finally{await task.destroy();}
   if(!targets)return miss();
   const fo17=intent.rows.some(r=>r.kind==='fo17-compact');
   if(fo17)scopedStage='fo17-compact-worker';
   const prepare=fo17?prepareFo17CompactNativeCandidate:intent.displayRotation===undefined?prepareScopedNativePageReplacement:prepareDisplayNativePageReplacement;
   const result=await prepare({source:safe.source,sourceSha:safe.sourceSha,displayRotation:intent.displayRotation,
    pageNumber:intent.pageNumber,targets,open,OPS:pdfjs.OPS,createCanvas:makeCanvas,onStage:stage=>{scopedStage=stage;}});
   if(!result||result.binding.sourceSha!==safe.sourceSha||await hash(result.bytes)!==result.binding.sha)return miss();
   return reply({kind:'scoped-reviewed',version:build,nonce,bytes:result.bytes,sourceSha:safe.sourceSha,
    finalSha:result.binding.sha,pageNumber:intent.pageNumber,...(fo17?{fo17Compact:true,canonicalRows:result.binding.canonicalRows,measuredPoints:result.binding.measuredPoints,sourceOmissionSHA:result.binding.sourceOmissionSHA}:{}),...(intent.rows[0]?.kind==='tel-composite'?{composite:true,protectedScope:targets[0].protectedScope,telFit:result.binding.telFit}:{}),...(intent.displayRotation!==undefined?{displayRotation:intent.displayRotation}:{}),scopes:result.binding.scopes,proofs:result.binding.changes},[result.bytes.buffer]);
  }
  const safe=boundedNativeWorkerRequest(data,build);
  if(!await verifyNormalNativeRequestSource({safe,hash,allowOpaque:__NATIVE_PDF_OPAQUE_REVIEW__,note}))return miss();
  note?.('request-admitted');
  if(data.nativeReviewProgress===true&&safe.renderMode==='standard'&&!safe.fractionalPreview){
   const seen=new Set();progress=phase=>{
    if(!reviewedNativeProgressStage(phase)||seen.has(phase))return;seen.add(phase);
    try{channel.postMessage({kind:'native-review-progress',version:build,nonce,sourceSha:safe.sourceSha,pageNumber:safe.plan.pageNumber,phase});}catch{}
   };
  }
  let fractional;
  if(hasChild)ownershipChild=createNativeOwnershipChild(ports[1],build,{onPhase:note});
  const review=await produceLocalNativeReplacement({...safe,onFractional:r=>{fractional=wireFractionalNativeRegion(r.receipt,r.view);},open:(data,extra={})=>pdfjs.getDocument({...opts,...extra,data}),
   OPS:pdfjs.OPS,createCanvas:makeCanvas,onPhase:note,onMemory:timing,ownershipChild,opaquePaperReview:safe.renderMode==='opaque'});
  if(!review||review.status!=='isolated-replacement-review-only'||review.binding.sourceSha!==safe.sourceSha||
     review.binding.pageNumber!==safe.plan.pageNumber)return miss();
  const bytes=review.read('export');
  if(await hash(bytes)!==review.binding.finalSha)return miss();
  if(safe.fractionalPreview&&!fractional)return miss();
  note?.('reply-attempt');
  reply({kind:'reviewed',version:build,nonce,bytes,sourceSha:safe.sourceSha,finalSha:review.binding.finalSha,
   pageNumber:safe.plan.pageNumber,renderMode:safe.renderMode,proofs:review.proofs,...(fractional?{fractional}:{})},
   [bytes.buffer,...(fractional?[fractional.host.buffer,fractional.rgba.buffer]:[])]);
  note?.('reply-enqueued');
 }catch{return miss();}
 finally{if(hasChild){ownershipChild?.close();ports[1].close();}}
};
