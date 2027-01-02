import {assertCurrentFixedUploadWorkflow,startCurrentSopUpload} from './current-fixed-upload-workflow.mjs';
import {localFullSopByteBridge,sendExactPackageBody,packagedNativeWorker} from './local-sop-byte-bridge.mjs';
import {bindLocalReviewedProbe} from './local-reviewed-probe-blob.mjs';
// Hosted actual packaged worker channel + independent host renderer.
// The probe is a test-only browser bundle; it never replaces a worker reply,
// renderer, model, source text or normal app handler. It consumes the
// original same-mode committed source wire and checks the actual embedded
// worker script with the unchanged 9000 ms native client deadline.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

import {readGenericUiSaveReport} from './native-reviewed-generic-ui-proof.mjs';
import {openAdvanced} from './open-advanced.mjs';
import {installSingletonReceiptObserver,readSingletonReceiptPart,readSingletonSaveReceipt} from './native-reviewed-singleton-receipt-transfer.mjs';
import {reviewedSingletonWorkerDiagnosticStage,reviewedSingletonPhaseRecipeSHA} from '../src/pdf-native-worker-boundary.mjs';
import {reviewedSingletonReopenDiagnosticStage,reviewedSingletonReopenBoundDiagnostic,reviewedSingletonCompositionDiagnostic} from '../src/native-reviewed-singleton-carrier.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
// Passive observation of the actual mounted source/target reading. A main
// body projection may display the very same singleton without a duplicate
// aside. This only diagnoses the route; it does not satisfy physical Save.
// Read exactly the current visible source/target rows. Explicit line breaks
// within one approved owner are not extra source ordinals.
export function readVisibleNativeBodyRows(pre){
 try{
  if(!pre||typeof pre.textContent!=='string')return null;const text=pre.textContent;
  if(pre.dataset.nativeBodyProjectedResults!==undefined){
   const rows=JSON.parse(pre.dataset.nativeBodyProjectedResults);
   return Array.isArray(rows)&&rows.every(r=>typeof r==='string')&&rows.join('\n')===text?rows:null;
  }
  if(pre.dataset.nativeBodyRowLengths===undefined)return text.split('\n');
  const lengths=JSON.parse(pre.dataset.nativeBodyRowLengths);
  if(!Array.isArray(lengths)||!lengths.length||lengths.some(n=>!Number.isSafeInteger(n)||n<0||n>text.length))return null;
  let at=0;const rows=[];
  for(const [i,n] of lengths.entries()){
   if(at+n>text.length)return null;rows.push(text.slice(at,at+n));at+=n;
   if(i<lengths.length-1){if(text[at]!=='\n')return null;at++;}
  }
  return at===text.length&&rows.join('\n')===text?rows:null;
 }catch{return null;}
}
export async function singletonMountedReadingRoute(section,rows){
 try{
  if(!section||!Array.isArray(rows)||!rows.length)return 'source-reading-absent';
  const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),v=>v.toString(16).padStart(2,'0')).join('');
  const cards=[...section.querySelectorAll('[data-reviewed-native-singleton-reading=true]')].filter(x=>!x.hidden);
  if(cards.length===1){const source=cards[0].querySelector('[data-native-group-source=true]'),target=cards[0].querySelector('[data-native-group-translation=true]');
   if(source&&target){const [s,t]=[source.textContent.split('\n'),target.textContent.split('\n')];if(s.length===rows.length&&t.length===rows.length&&(await Promise.all(rows.map(async(r,i)=>r.sourceSHA===await digest(s[i])&&r.targetSHA===await digest(t[i])))).every(Boolean))return 'exact-singleton-aside';}
   return 'singleton-aside-not-exact';
  }
  const parts=[...section.querySelectorAll('[data-native-body-groups]')].filter(x=>!x.hidden);
  for(const part of parts){
   const groups=JSON.parse(part.dataset.nativeBodyGroups),projected=JSON.parse(part.dataset.nativeBodyProjectedResults);
   if(!Array.isArray(groups)||!Array.isArray(projected)||part.textContent!==projected.join('\n'))continue;
   if((await Promise.all(rows.map(async r=>{const matched=groups.filter(g=>g.sourceSHA===r.sourceSHA&&g.targetSHA===r.targetSHA&&g.members?.length===1&&g.members[0].ordinal===r.ordinal+1);return matched.length===1&&typeof projected[r.ordinal]==='string'&&await digest(projected[r.ordinal])===r.targetSHA;}))).every(Boolean))return 'exact-main-body';
  }
  return cards.length?'singleton-aside-not-exact':parts.length?'main-body-not-exact':'source-reading-absent';
 }catch{return 'source-reading-unobserved';}
}

// Only one exact expected recipe per observed phase. The native client has
// already matched its actual private port, nonce, edition and wire revision.
// Drop the transient identity from the final failure summary.
export function projectSingletonPhaseTrace(records,wire,revision=null){
 try{if(!Array.isArray(records)||records.length>8)return [];
 const recipeSHA=reviewedSingletonPhaseRecipeSHA(wire),matches=records.filter(r=>r?.recipeSHA===recipeSHA&&r.pageNumber===wire.pageNumber&&(revision===null||r.revision===revision));
 if(!recipeSHA||matches.length!==1)return [];
 const r=matches[0];if(Object.keys(r).sort().join(',')!=='pageNumber,phases,recipeSHA,revision'||!Number.isSafeInteger(r.revision)||r.revision<1||!Array.isArray(r.phases)||r.phases.length>256)return [];
 const seen=new Set();let prior=-1;const out=[];
 for(const p of r.phases){if(!p||Object.keys(p).sort().join(',')!=='dispatchRelativeMs,stage,workerElapsedMs'||!p.stage?.startsWith('singleton-')||!reviewedSingletonWorkerDiagnosticStage(p.stage)||seen.has(p.stage)||![p.workerElapsedMs,p.dispatchRelativeMs].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=12000)||p.workerElapsedMs<prior)return [];
  seen.add(p.stage);prior=p.workerElapsedMs;out.push({stage:p.stage,workerElapsedMs:p.workerElapsedMs,dispatchRelativeMs:p.dispatchRelativeMs});}
 return out;
 }catch{return [];}
}
const saveBoundaryStages=new Set(['intent-requested','intent-unavailable','intent-context-held','intent-generation-held','intent-source-held','intent-busy-held','intent-acquired','intent-queued','intent-batch-held','intent-handoff-source-held','intent-exception-held','preview-reservation-held','preview-reservation-acquired','preview-drain-wait','preview-drain-held','preview-drain-timeout-held','preview-drain-current-held','preview-drained','native-export-entered','generic-plan-entered','generic-vector-source','generic-document-bind','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held','generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held','generic-stamp-collector-stage-held','generic-stamp-owner-finish-held','generic-stamp-protected-overlap-held','generic-stamp-exception-held','generic-finalize-entered','generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered','native-export-fallback-entered','native-export-returned','native-export-null-held','native-export-null-atomic-current','native-export-null-bom-current','native-export-null-composite-current','native-export-null-display-current','native-export-null-fallback-empty','native-export-null-fallback-stale','native-export-null-fit-current','native-export-null-initial-current','native-export-null-kla-current','native-export-null-legacy-current','native-export-null-pending-current','native-export-null-pending-stale','native-export-null-retry-stale','native-export-null-scoped-current','native-export-null-tel-current','native-export-null-url-current','native-export-rejected-held','native-export-invalid-held','native-export-result-ready','native-output-receipt-entered','native-output-coverage-entered','native-output-layout-entered','native-download-entered','download-issued']);
export function projectUiSaveBoundary({stage,failure,pointerComplete,downloadObserved,domCurrent,trustedClicks,closedCause}={}){
 const phase=domCurrent===false?'dom-unavailable':domCurrent==='replaced'?'control-replaced':trustedClicks===2?'duplicate-trusted-click':saveBoundaryStages.has(stage)?stage:trustedClicks===0?'no-trusted-click':trustedClicks===1?'trusted-click-no-intent':'no-intent';
 const suffix=failure==='stale'||failure==='exception'?'-'+failure:closedCause==='page-crash'||closedCause==='page-closed'||closedCause==='frame-detached'||closedCause==='timeout'?'-'+closedCause:'';
 return 'save-'+(downloadObserved===true?'download-received':pointerComplete===true?'pointer-complete':'pointer-held')+'-'+phase+suffix;
}
export function projectUiSaveFallbackComposition(diagnostic){
 try{
  if(diagnostic?.domCurrent!==true||diagnostic.trustedClicks!==1||typeof diagnostic.composition!=='string'||diagnostic.composition.length>1024)return null;
  return reviewedSingletonCompositionDiagnostic('composition-held',JSON.parse(diagnostic.composition));
 }catch{return null;}
}
export async function createPackagedSingletonSplitProbe(mode,glyphMetrics){
 assert.ok(['ordinary','sop'].includes(mode));
 const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8'),packageSHA=H(html);assert.ok(manifest.split('\n').includes(packageSHA+'  維修手冊_離線翻譯.html'));
 const bytes=mode==='sop'?localFullSopByteBridge(html,{verifiedHostPreview:true}):html;
 const workerVersion=packagedNativeWorker(html).version;assert.ok(workerVersion);
 const compiled=(await build({bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href',__LITE__:'false'},target:'chrome138',minify:true,stdin:{resolveDir:process.cwd(),contents:
 `import {pdfjs} from './src/read.mjs';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
 import {pipePDF} from './src/layout.mjs';
 import {embeddedNativePdfWorker} from './src/pdf-native-browser-worker-client.mjs';
 import {prepareReviewedSingletonWorkerSource,prepareReviewedCompleteGroupWorkerSource,readReviewedCompleteGroupWorkerSource} from './src/native-reviewed-singleton-worker-source.mjs';
 import {prepareReviewedCompleteGroupTargetFlow,reviewedCompleteGroupTargetFlowCurrent} from './src/native-paragraph-physical-source.mjs';
 import {sfntGlyphAdvance} from './test/sfnt-glyph-advance.mjs';
 import {inspectNativeReviewedSerifAssets,acquireReviewedNativeSerifFonts} from './src/native-reviewed-serif-fonts.mjs';
 globalThis.__inspectReviewedSerifPackage=async()=>{
  const proof=await inspectNativeReviewedSerifAssets();if(!proof)return null;const n=document.querySelector('script[data-native-serif-font]');
  for(const [key,bad] of [['data-native-serif-alias','foreign'],['data-native-serif-weight','700'],['data-native-serif-font','Bold']]){const prior=n.getAttribute(key);try{n.setAttribute(key,bad);if(await inspectNativeReviewedSerifAssets())return null;}finally{n.setAttribute(key,prior);}}
  const child=n.firstChild,prior=child.data;try{child.data=prior.slice(0,100)+(prior[100]==='A'?'B':'A')+prior.slice(101);if(await inspectNativeReviewedSerifAssets())return null;}finally{child.data=prior;}
  if(await acquireReviewedNativeSerifFonts({emphases:[{}],current:()=>true}))return null;return proof;
 };
 import {prepareReviewedSingletonCarrierWire} from './src/native-paragraph-physical-runtime.mjs';
 import {beginReviewedSingletonHostDispatch,verifyReviewedSingletonHostCarrier,reviewedSingletonHostCurrent} from './src/native-reviewed-singleton-carrier.mjs';
 import {isNativeWorkerReceipt,readReviewedCompleteGroupWorkerReceipt} from './src/pdf-native-worker-boundary.mjs';
 import {readReviewedSingletonHostPageAtScale} from './src/pdf-native-display-replacement.mjs';
 import {verifyGenericUiVisible} from './test/native-reviewed-generic-ui-visible.mjs';
 globalThis.__reviewedGenericVisibleCheck=x=>verifyGenericUiVisible(x,pdfjs,pipePDF);
 globalThis.__reviewedSingletonVisibleCheck=async ({original,candidate,page,scopes})=>{
  try{
   globalThis.pdfjsWorker={WorkerMessageHandler};
   const createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),open=data=>pdfjs.getDocument({...pipePDF(),disableFontFace:false,fontExtraProperties:true,data});
   const [a,z]=await Promise.all([readReviewedSingletonHostPageAtScale(open,new Uint8Array(original),page,createCanvas,undefined,1),readReviewedSingletonHostPageAtScale(open,new Uint8Array(candidate),page,createCanvas,undefined,1)]),before=document.getElementById('pdf-compare-before'),after=document.getElementById('pdf-compare-after');
   if(!a||!z||!before||!after)return false;const [x]=a.renders,[y]=z.renders;
   if(before.width!==x.w||before.height!==x.h||after.width!==y.w||after.height!==y.h)return false;
   const b=before.getContext('2d').getImageData(0,0,x.w,x.h).data,c=after.getContext('2d').getImageData(0,0,y.w,y.h).data;
   if(!x.pixels.every((v,i)=>v===b[i]))return false;
   for(const q of scopes){const [l,t]=y.point(q[0],q[3]),[r,d]=y.point(q[2],q[1]);for(let row=Math.floor(t);row<Math.ceil(d);row++)for(let col=Math.floor(l);col<Math.ceil(r);col++){const at=(row*y.w+col)*4;if([0,1,2,3].some(k=>c[at+k]!==y.pixels[at+k]))return false;}}
   return true;
  }catch{return false;}
 };
 // Test-only exact projected Serif faces in this already existing
 // ordinary Chromium context: no URL/font fetch, no production hook.
 const groupFaces=new Map(),groupHash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
 globalThis.__clearReviewedCompleteGroupFonts=()=>{let ok=true;for(const r of groupFaces.values()){try{if(document.fonts.has(r.face))ok=document.fonts.delete(r.face)&&ok;}catch{ok=false;}}groupFaces.clear();return ok;};
 globalThis.__loadReviewedCompleteGroupFont=async ({style,faceSHA,base64,advances})=>{
  try{
   if(!['Regular','Bold'].includes(style)||groupFaces.has(style)||!(/^[a-f0-9]{64}$/u.test(faceSHA))||typeof base64!=='string'||base64.length>44739244||!Array.isArray(advances)||!advances.length||advances.length>3000)return false;
   const alias='ReviewedCompleteGroupSerif'+style;
   if([...document.fonts].some(f=>f.family===alias))return false;
   const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));if(bytes.length<12||bytes.length>32*1024*1024||await groupHash(bytes)!==faceSHA)return false;
   const actual=new Map();for(const row of advances){if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||[...row[0]].length!==1||actual.has(row[0])||!Number.isFinite(row[1])||row[1]<=0||sfntGlyphAdvance(bytes,row[0])!==row[1])return false;actual.set(row[0],row[1]);}
   const face=new FontFace(alias,bytes.buffer,{weight:style==='Bold'?'700':'400',style:'normal'});await face.load();if(face.status!=='loaded'||face.family!==alias)return false;
   groupFaces.set(style,{face,alias,faceSHA,advances:actual});document.fonts.add(face);return document.fonts.has(face);
  }catch{return false;}
 };
 globalThis.__reviewedCompleteGroupBrowserFit=async ({sourceBase64,wire})=>{
  let stage='font-custody',live=true,compact=null;const result={sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'},c=document.createElement('canvas');c.width=512;c.height=64;
  try{
   if(groupFaces.size!==2||!groupFaces.has('Regular')||!groupFaces.has('Bold')||[...groupFaces.values()].some(r=>!document.fonts.has(r.face)||r.face.status!=='loaded'))return {...result,stage};
   globalThis.pdfjsWorker={WorkerMessageHandler};const source=Uint8Array.from(atob(sourceBase64),c=>c.charCodeAt(0)),open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,...extra,data});
   stage='source-rebind';const token=await prepareReviewedCompleteGroupWorkerSource({source,wire,open,OPS:pdfjs.OPS,current:()=>live,onStage:s=>{stage='source-'+s;}}),bound=readReviewedCompleteGroupWorkerSource(token);
   if(!bound||JSON.stringify(bound.wire)!==JSON.stringify(wire))return {...result,stage};
   stage='packaged-source-worker';const version=document.querySelector('script[data-native-pdf-worker]')?.dataset.nativePdfWorker,native=embeddedNativePdfWorker(version);if(!native)return {...result,stage};
   const workerReceipt=await native.rebindCompleteGroupSource({source,emphasis:bound.emphasis,wire,revision:wire.revision,current:()=>live&&bound.current()});const workerProof=readReviewedCompleteGroupWorkerReceipt(workerReceipt);if(!workerProof?.current()||isNativeWorkerReceipt(workerReceipt)||JSON.stringify(workerProof.wire)!==JSON.stringify(wire))return {...result,stage};
   stage='compact-font-custody';const assetProof=await inspectNativeReviewedSerifAssets();if(!assetProof||assetProof.faces.some(row=>groupFaces.get(row.role)?.faceSHA!==row.originalSHA))return {...result,stage};compact=await acquireReviewedNativeSerifFonts({emphases:[bound.emphasis],current:()=>live&&bound.current()});if(!compact?.current()||compact.alias('foreign')!==null)return {...result,stage};
   stage='canvas-metrics';const ctx=c.getContext('2d');let calls=0;const font=(bold,size,family)=> (bold?'bold ':'')+size+'px '+family;
   const flow=prepareReviewedCompleteGroupTargetFlow({emphasis:bound.emphasis,current:()=>live&&bound.current(),measure:(text,size,traits)=>{
    calls++;if(traits.family!=='Noto Serif CJK TC'||traits.italic)return null;const face=groupFaces.get(traits.bold?'Bold':'Regular');
    const read=family=>{ctx.font=font(traits.bold,size,family);const m=ctx.measureText(text);return {metric:[m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent],advances:[...text].map(ch=>ctx.measureText(ch).width)};};
    const alias=compact.alias(traits.bold?'Bold':'Regular');if(!alias)return null;const actual=read('"Noto Serif CJK TC",serif'),explicit=read('"'+face.alias+'"'),subset=read('"'+alias+'"'),advances=[...text].map(ch=>face.advances.get(ch));
    if(JSON.stringify(actual)!==JSON.stringify(explicit)||JSON.stringify(actual)!==JSON.stringify(subset)||advances.some((a,i)=>!Number.isFinite(a)||Math.abs(a*size-actual.advances[i])>=.03))return null;
    const [width,left,right,ascent,descent]=actual.metric,carrier=advances.reduce((n,a)=>n+Math.round(a*1000),0)*size/1000;return {width,left,right,ascent,descent,carrier};
   }});
   if(!flow||!reviewedCompleteGroupTargetFlowCurrent(flow))return {...result,stage};
   stage='used-run-font-pixels';let runs=0;
   for(const r of flow.rows.flatMap(q=>q.runs)){
    const text=bound.target.slice(r.start,r.end),face=groupFaces.get(r.bold?'Bold':'Regular');
    const capture=family=>{ctx.clearRect(0,0,512,64);ctx.font=font(r.bold,r.size,family);ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';const m=ctx.measureText(text);if(8-m.actualBoundingBoxLeft<0||8+m.actualBoundingBoxRight>=512||36-m.actualBoundingBoxAscent<0||36+m.actualBoundingBoxDescent>=64)return null;ctx.fillText(text,8,36);return ctx.getImageData(0,0,512,64).data;};
    const alias=compact.alias(r.bold?'Bold':'Regular');if(!alias)return {...result,stage};const a=capture('"Noto Serif CJK TC",serif'),b=capture('"'+face.alias+'"'),z=capture('"'+alias+'"');if(!a||!b||!z||!a.every((v,i)=>v===b[i]&&v===z[i])||text.trim()&&!a.some((v,i)=>i%4===3&&v>0))return {...result,stage};runs++;
   }
   if(!bound.current()||!workerProof.current()||!reviewedCompleteGroupTargetFlowCurrent(flow)||!compact.current())return {...result,stage:'source-current-held'};
   const aliases=['Regular','Bold'].map(role=>compact.alias(role));live=false;if(compact.current()!==false||[...document.fonts].some(f=>aliases.includes(f.family)))return {...result,stage:'compact-font-cleanup-held'};
   return {...result,stage:'browser-signed-fit-proved',wire:bound.wire,workerSourceWire:workerProof.wire,rows:flow.rows,faceSHAs:[...groupFaces.values()].map(f=>f.faceSHA),calls,pixelRuns:runs,fontAuthority:false};
  }catch{return {...result,stage};}finally{live=false;compact?.release();c.width=c.height=1;}
 };
 globalThis.__observeReviewedSingletonWorkerPhases=true;
 globalThis.__reviewedSingletonSplitProbe=async ({sourceBytes,sourceSha,wire,version,metrics})=>{
  globalThis.__takeReviewedSingletonPhaseTrace?.();
  let stage='font',workerInvoked=false,hostInvoked=false;
  const result={workerInvoked:false,hostInvoked:false,hostVerified:false,physicalAcceptance:'held'};
  const source=new Uint8Array(sourceBytes),createCanvas=(w=8,h=8)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  try{
   const c=createCanvas(),ctx=c.getContext('2d');ctx.font='32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
   const exact=metrics.every(([ch,width])=>Number.isFinite(width)&&Math.abs(ctx.measureText(ch).width-32*width)<.03);c.width=c.height=1;
   result.signedMetricParity=exact;if(!exact)return {...result,stage};
   globalThis.pdfjsWorker={WorkerMessageHandler};
   const open=(data,extra={})=>pdfjs.getDocument({...pipePDF(),disableFontFace:true,...extra,data});
   stage='host-source';const input=await prepareReviewedSingletonWorkerSource({source,sourceSha,scopedPage:wire,open,OPS:pdfjs.OPS,onStage:s=>{stage='host-source-'+s;}});
   if(!input||JSON.stringify(prepareReviewedSingletonCarrierWire(input,source,wire.nativeSingleton.revision))!==JSON.stringify(wire))return {...result,stage};
   const stale=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision),dispatch=beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1);if(!stale||!dispatch||beginReviewedSingletonHostDispatch(input,source,wire.nativeSingleton.revision+1)!==null)return {...result,stage};
   stage='embedded-worker';const native=embeddedNativePdfWorker(version);if(!native)return {...result,stage};
   workerInvoked=true;result.workerInvoked=true;
   const receipt=await native({source,sourceSha,scopedPage:dispatch.wire,directPreview:false,onStage:s=>{stage=s;}});
   result.phaseTrace=globalThis.__takeReviewedSingletonPhaseTrace?.()??[];
   if(!isNativeWorkerReceipt(receipt)||receipt.nativeSingleton?.physicalAcceptance!=='held-until-host-default')return {...result,stage};
   result.workerOutline=receipt.nativeSingleton.proofs.map(p=>[p.mode,p.scale]);
   // Actual branded receipt cannot be borrowed by another current dispatch.
   let wrongCalls=0;const wrongResult=await verifyReviewedSingletonHostCarrier({dispatch:stale,input,source,receipt,open:()=>{wrongCalls++;return open(source);},createCanvas});
   if(wrongResult||wrongCalls)return {...result,stage:'stale-revision-admission'};
   result.staleRevisionRejected=true;stage='host-default';hostInvoked=true;result.hostInvoked=true;
   const host=await verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open,createCanvas,onStage:s=>{stage=s;}});
   if(!host||!reviewedSingletonHostCurrent(host))return {...result,stage};
   const replay=await verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open:()=>{wrongCalls++;return open(source);},createCanvas});
   if(replay||wrongCalls)return {...result,stage:'replay-admission'};
   result.replayRejected=true;result.hostVerified=true;result.hostDefault=host.binding.hostProofs.map(p=>[p.mode,p.scale]);
   result.binding=host.binding;result.bytes=Array.from(host.read());
   return {...result,stage:'host-default-proved'};
  }catch{return {...result,workerInvoked,hostInvoked,stage};}
 };
 `}})).outputFiles[0].contents;
 // The exact probe grows with the reviewed source pack. Stream bounded
 // test-only byte chunks to the real receiver as an allowed blob script.
 const script=Buffer.from(compiled.buffer,compiled.byteOffset,compiled.byteLength);
 const parent=Buffer.from('<!doctype html><meta charset="utf-8"><script>window.ready=false;addEventListener("message",e=>{const f=document.querySelector("iframe");if(e.origin===location.origin&&e.source===f?.contentWindow&&e.data?.type==="sop:full-ready:v1"&&/^[0-9a-f]{32}$/.test(e.data.nonce)){window.ready=true;window.readyNonce=e.data.nonce;}});</script><iframe src="/offline-manual-translator/sop-full.html"></iframe>');
 const parentPath=mode==='sop'?'/sop-browser/':'/';
 const server=createServer((q,r)=>{const b=q.method!=='GET'?null:q.url===parentPath?(mode==='ordinary'?html:parent):q.url==='/offline-manual-translator/sop-full.html'&&mode==='sop'?bytes:null;return b?sendExactPackageBody(r.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}),b):r.writeHead(404).end();});
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;let browser,context,outward=0,bootstrapStage='browser-launch';
 const expectedView=base+(mode==='sop'?'/offline-manual-translator/sop-full.html':parentPath);
 const loadProbe=async (view,install)=>{await view.waitForFunction(v=>document.querySelector('script[data-native-pdf-worker]')?.dataset.nativePdfWorker===v,workerVersion,{timeout:120000});await install(view);await view.waitForFunction(()=>typeof globalThis.__reviewedSingletonSplitProbe==='function',null,{timeout:120000});};
 try{
  browser=await chromium.launch();bootstrapStage='browser-context';context=await browser.newContext({serviceWorkers:'block'});const installProbe=await bindLocalReviewedProbe(context,script,expectedView);
  await context.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&u.origin===base&&q.isNavigationRequest()&&[parentPath,'/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
  await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
  bootstrapStage='parent-navigation';const page=await context.newPage();await page.goto(base+parentPath,{waitUntil:'commit',timeout:120000});
  let frame=page;
  if(mode==='sop'){bootstrapStage='sop-parent-ready';await page.waitForFunction(()=>window.ready===true,null,{timeout:120000});frame=page.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(frame);}
  bootstrapStage='packed-worker-ready';await loadProbe(frame,installProbe);
  bootstrapStage='reviewed-serif-package';const compactAssets=await frame.evaluate(()=>globalThis.__inspectReviewedSerifPackage());assert.ok(compactAssets&&compactAssets.faces.length===2&&compactAssets.paintAuthority===false);for(const face of compactAssets.faces){const bytes=await readFile('assets/native-reviewed-serif-'+face.role.toLowerCase()+'.otf');assert.equal(H(bytes),face.sha);assert.equal(bytes.length,face.bytes);}console.log(JSON.stringify({stage:'reviewed-serif-packaged-custody',mode,schema:compactAssets.schema,scopeSHA:compactAssets.scopeSHA,faces:compactAssets.faces,paintAuthority:false}));
  async function runUi({source,sourceSha,wire,pages,previewOnly=false,mobilePreview=false}){
   const ui=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',...(previewOnly===true&&mobilePreview===true?{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true}:{})});let outward=0,stage='upload',view=null,pointerComplete=false,downloadObserved=false,pageCrashed=false,pageClosed=false,frameDetached=false;const workerPhases={save:[],preview:[]};let fallbackComposition=null;
   const captureTrace=async phase=>{try{if(view)workerPhases[phase]=projectSingletonPhaseTrace(await view.evaluate(()=>globalThis.__takeReviewedSingletonPhaseTrace?.()??[]),wire);}catch{}};
   try{
    await ui.addInitScript(installSingletonReceiptObserver,sourceSha);const installUiProbe=await bindLocalReviewedProbe(ui,script,expectedView);
    await ui.route(/^https?:/u,r=>{const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&u.origin===base&&q.isNavigationRequest()&&[parentPath,'/offline-manual-translator/sop-full.html'].includes(u.pathname))return r.continue();outward++;return r.abort();});
    await ui.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
    const p=await ui.newPage();p.on('crash',()=>{pageCrashed=true;});p.on('close',()=>{pageClosed=true;});p.on('framedetached',frame=>{if(frame===view)frameDetached=true;});await p.goto(base+parentPath,{waitUntil:'commit',timeout:120000});view=p;
    if(mode==='ordinary'){
     stage='upload-worker-ready';await loadProbe(view,installUiProbe);stage='upload-fixed-workflow';await assertCurrentFixedUploadWorkflow(view,mode);stage='upload-file';await view.locator('#file').setInputFiles({name:'public-reviewed-singleton.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)});
    }else{
     stage='upload-parent-ready';await p.waitForFunction(()=>window.ready===true,null,{timeout:120000});
     view=p.frames().find(f=>f.url()===base+'/offline-manual-translator/sop-full.html');assert.ok(view);stage='upload-worker-ready';await loadProbe(view,installUiProbe);stage='upload-fixed-workflow';await assertCurrentFixedUploadWorkflow(view,mode);
     stage='upload-handoff';await p.evaluate(bytes=>{const f=document.querySelector('iframe'),c=new MessageChannel(),id='0123456789abcdef0123456789abcdef';window.qaTerminal=null;window.qaPort=c.port1;c.port1.onmessage=({data})=>{if(data?.id===id&&['sop:full-accepted:v1','sop:full-error:v1'].includes(data.type))window.qaTerminal=data.type;};c.port1.start();f.contentWindow.postMessage({type:'sop:full-open:v1',id,nonce:window.readyNonce,page:1,file:new File([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],'public-reviewed-singleton.pdf',{type:'application/pdf'})},location.origin,[c.port2]);},Buffer.from(source.buffer,source.byteOffset,source.byteLength).toString('base64'));
     await p.waitForFunction(()=>window.qaTerminal!==null,null,{timeout:120000});assert.equal(await p.evaluate(()=>window.qaTerminal),'sop:full-accepted:v1');stage='upload-sop-start';await startCurrentSopUpload(view,pages);
    }
    stage='translation';await view.waitForFunction(n=>document.getElementById('status')?.dataset.bad==='true'||document.getElementById('save')?.disabled===false&&document.querySelectorAll('#results > section').length===n,pages,{timeout:240000});assert.equal(await view.locator('#status').evaluate(e=>e.dataset.bad==='true'),false);
    const sourceReading=view.locator('#results > section').nth(wire.pageNumber-1).locator('[data-reviewed-native-singleton-reading=true]');
    const sourceReadingPresent=await sourceReading.count()===1;
    const readingRoute=await view.locator('#results > section').nth(wire.pageNumber-1).evaluate(singletonMountedReadingRoute,wire.nativeSingleton.rows);
    console.log(JSON.stringify({stage:'singleton-current-mounted-reading',mode,readingRoute}));
    const logReceipt=(phase,metadata,parts)=>console.log(JSON.stringify({stage:'singleton-receipt-readback',mode,phase,observedCount:metadata?.count??0,observedBytes:metadata?.observedBytes??0,peakRetainedBytes:metadata?.peakRetainedBytes??0,retainedBytes:metadata?.retainedBytes??0,verifiedTransferBytes:parts.reduce((n,r)=>n+(r?.transferredBytes??0),0),verifiedChunks:parts.reduce((n,r)=>n+(r?.chunks??0),0),largestVerifiedChunk:Math.max(0,...parts.map(r=>r?.largestChunk??0))}));
    const provePreview=async(save=null)=>{
    // Clear a prior progressive preview through the real disclosure and
    // close control; the following click must build a fresh current frame.
    if(await view.locator('#pdf-compare').isVisible())await (await openAdvanced(view,'pdf-compare-close',{timeout:15000})).click({timeout:15000});
    await view.waitForFunction(()=>document.getElementById('pdf-compare')?.hidden===true,null,{timeout:15000});
    stage='preview';await view.evaluate(()=>{globalThis.__takeReviewedSingletonPhaseTrace?.();window.__singletonObservePhase('preview');});await view.locator('#pdf-compare-open').click({timeout:15000});
    const select=view.locator('#pdf-compare-page');if(await select.inputValue()!==String(wire.pageNumber))await select.selectOption(String(wire.pageNumber),{timeout:15000});
    await view.waitForFunction(page=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true';},wire.pageNumber,{timeout:120000});
    const visual=await view.locator('#pdf-compare-stage').evaluate(e=>JSON.parse(e.dataset.reviewedSingletonStage??'null')),preview=await view.evaluate(()=>{window.__singletonObservePhase('');return window.__singletonObserved('preview');});await captureTrace('preview');
    if(visual?.stage!=='preview-proved'||visual.placed!==wire.nativeSingleton.rows.length||preview?.count!==1){logReceipt('preview',preview,[]);return {stage:visual?.stage??'preview-no-admission',composition:reviewedSingletonCompositionDiagnostic(visual?.stage,visual?.composition),workerStage:reviewedSingletonWorkerDiagnosticStage(visual?.workerStage),workerPage:Number.isSafeInteger(visual?.workerPage)&&visual.workerPage===wire.pageNumber?visual.workerPage:null,saveVerified:save!==null,previewVerified:false,workerPhases};}
    const b=preview;
    if(b.binding?.sourceSha!==sourceSha||save&&(save.binding.finalSha!==b.binding?.finalSha||save.binding.cleanSha!==b.binding?.cleanSha)){logReceipt('preview',b,[]);return {stage:'same-carrier-held',saveVerified:save!==null,previewVerified:false,workerPhases};}
    // Independently stream-hash actual Preview final bytes; no complete
    // Preview PDF retained in Node. Same private browser snapshot supplies
    // the independently rendered visual pixel proof.
    const previewBytes=await readSingletonReceiptPart(view,'preview','bytes',b.bytesLength,b.binding.finalSha),previewClean=save===null?await readSingletonReceiptPart(view,'preview','clean',b.cleanLength,b.binding.cleanSha):null;
    logReceipt('preview',b,[previewBytes,previewClean]);
    if(!previewBytes||save===null&&!previewClean)return {stage:'same-carrier-held',saveVerified:save!==null,previewVerified:false,workerPhases};
    const actualVisible=await view.evaluate(x=>window.__singletonVisiblePreview(x),{original:Buffer.from(source.buffer,source.byteOffset,source.byteLength).toString('base64'),expectedSHA:b.binding.finalSha,page:wire.pageNumber,scopes:b.binding.scopes});
    if(!actualVisible||outward!==0||!await view.evaluate(()=>window.__singletonRelease('preview')))return {stage:'visible-independent-held',saveVerified:save!==null,previewVerified:false,workerPhases};
    return {stage:save===null?'actual-ui-preview-only':'actual-ui-preview-proved',saveVerified:save!==null,previewVerified:true,binding:b.binding,workerPhases,select};
    };
    // Explicit diagnostic lane only. Same actual package/source/phase trace,
    // independent final/clean byte digests and real visible pixel proof. It
    // returns before Save, report download, and reopened-output acceptance.
    if(previewOnly===true){
     const {select,...outcome}=await provePreview();
     return {...outcome,saveVerified:false,scope:'selected-page-visible-only',wholeDocumentSemanticAcceptance:false,viewportMode:mobilePreview===true?'mobile-chromium-emulation':'desktop-chromium'};
    }
    stage='save';await view.evaluate(()=>{
     globalThis.__takeReviewedSingletonPhaseTrace?.();window.__singletonObservePhase('save');
     const control=document.getElementById('save');let clicks=0;
     if(!control)throw Error('Save control unavailable');
     document.addEventListener('click',e=>{if(e.isTrusted&&e.composedPath().includes(control))clicks=Math.min(clicks+1,2);},true);
     Object.defineProperty(globalThis,'__singletonSaveDispatchState',{value:()=>({domCurrent:document.getElementById('save')===control?true:'replaced',trustedClicks:clicks,stage:control.dataset.exportStage,failure:control.dataset.exportFailure,composition:control.dataset.exportComposition})});
    });
    const [down]=await Promise.all([p.waitForEvent('download',{timeout:120000}).then(d=>{downloadObserved=true;return d;}),view.locator('#save').click({timeout:15000}).then(()=>{pointerComplete=true;})]);let output;
    try{output=new Uint8Array(await readFile(await down.path()));}finally{await down.delete();}
    const save=await view.evaluate(()=>{window.__singletonObservePhase('');return window.__singletonObserved('save');});await captureTrace('save');
    stage='save-report';const [reportFile]=await Promise.all([p.waitForEvent('download',{timeout:30000}),(await openAdvanced(view,'layout-report',{timeout:15000})).click({timeout:15000})]);let report;
    try{report=JSON.parse(await readFile(await reportFile.path(),'utf8'));}finally{await reportFile.delete();}
    const saveStage=report.find(r=>r.kind==='native-reviewed-singleton-boundary'&&r.page===wire.pageNumber),rows=report.filter(r=>r.kind==='native-searchable-reviewed-singleton'&&r.page===wire.pageNumber);
    if(saveStage?.stage!=='save-reopen-proved'||saveStage.placed!==wire.nativeSingleton.rows.length||rows.length!==wire.nativeSingleton.rows.length||save?.count!==1){logReceipt('save',save,[]);return {stage:saveStage?.stage??(sourceReadingPresent?(await sourceReading.count()===1?'save-reading-unregistered':'save-reading-revoked'):'save-reading-not-current'),composition:reviewedSingletonCompositionDiagnostic(saveStage?.stage,saveStage?.composition),reopenStage:saveStage?.stage==='save-reopen-held'?reviewedSingletonReopenDiagnosticStage(saveStage.reopenStage):null,reopenBound:saveStage?.stage==='save-reopen-held'&&saveStage?.reopenStage==='graph-bound'?reviewedSingletonReopenBoundDiagnostic(saveStage.reopenBound):null,workerStage:reviewedSingletonWorkerDiagnosticStage(saveStage?.workerStage),workerPage:Number.isSafeInteger(saveStage?.workerPage)&&saveStage.workerPage>0&&saveStage.workerPage<=pages?saveStage.workerPage:null,saveVerified:false,workerPhases};}
    stage='save-receipt-readback';
    const receipt=await readSingletonSaveReceipt(view,save,sourceSha),{saveBytes,saveClean}=receipt;
    logReceipt('save',save,[saveBytes,saveClean]);
    if(!receipt.saveVerified)return {stage:'same-carrier-held',saveVerified:false,previewVerified:false,workerPhases};
    stage='generic-save-receipt';const genericReceipt=readGenericUiSaveReport(report,H(output),wire.pageNumber,pages);
    const genericBodies=genericReceipt?await view.locator('#results > section').evaluateAll((xs,selectedPages)=>{
     const out={};for(const section of xs){const label=section.querySelector('h3')?.textContent?.match(/^PDF 第 (\d+) 頁$/u),page=Number(label?.[1]);if(!selectedPages.includes(page))continue;
      if(Object.hasOwn(out,page))return null;
      const current=side=>{const pre=section.querySelector(':scope > pre[data-side='+side+']');return pre?{textContent:pre.textContent,dataset:{nativeBodyProjectedResults:pre.dataset.nativeBodyProjectedResults,nativeBodyRowLengths:pre.dataset.nativeBodyRowLengths}}:null;};
      out[page]={source:current('source'),target:current('translation')};
     }return out;
    },genericReceipt.pages.map(p=>p.page)).then(rows=>rows&&Object.fromEntries(Object.entries(rows).map(([page,row])=>[page,{source:readVisibleNativeBodyRows(row.source),target:readVisibleNativeBodyRows(row.target)}]))):null;
    if(genericReceipt&&(!genericBodies||genericReceipt.pages.some(p=>!Array.isArray(genericBodies[p.page]?.source)||!Array.isArray(genericBodies[p.page]?.target))))return {stage:'generic-body-held',saveVerified:false,previewVerified:false,workerPhases};
    const previewResult=await provePreview(save);
    const {select,...previewOutcome}=previewResult;
    if(!previewOutcome.previewVerified)return previewOutcome;
    const a=save;
    if(genericReceipt){
     stage='generic-preview';
     for(const r of genericReceipt.pages){
      if(await select.inputValue()!==String(r.page))await select.selectOption(String(r.page),{timeout:15000});
      await view.waitForFunction(page=>{const s=document.getElementById('pdf-compare-stage')?.dataset;return s?.page===String(page)&&s.ready==='true'&&s.imagesReady==='true'&&s.updating!=='true';},r.page,{timeout:120000});
      const actualGeneric=await view.evaluate(x=>window.__reviewedGenericVisibleCheck(x),{original:Buffer.from(source).toString('base64'),output:Buffer.from(output).toString('base64'),page:r.page,reported:r,body:genericBodies[r.page]});
      if(!actualGeneric||outward!==0)return {stage:'generic-visible-independent-held',saveVerified:true,previewVerified:false,workerPhases};
     }
    }
    return {stage:'actual-ui-preview-save',saveVerified:true,previewVerified:true,binding:a.binding,bytes:saveBytes.bytes,clean:saveClean.bytes,output,workerPhases,...(genericReceipt?{genericReceipt,genericBodies}: {})};
   }catch(error){if(stage==='save'||stage==='preview')await captureTrace(stage);
    if(stage==='save'){
     let diagnostic={domCurrent:false};try{diagnostic=await view.evaluate(()=>globalThis.__singletonSaveDispatchState?.()??{domCurrent:false});}catch{}
     const closedCause=pageCrashed?'page-crash':pageClosed?'page-closed':frameDetached?'frame-detached':error?.name==='TimeoutError'?'timeout':null;
     stage=projectUiSaveBoundary({...diagnostic,pointerComplete,downloadObserved,closedCause});
     fallbackComposition=projectUiSaveFallbackComposition(diagnostic);
    }
    return {stage,saveVerified:false,previewVerified:false,workerPhases,...(fallbackComposition?{fallbackComposition}: {})};}finally{await ui.close();}
  }
  return {packageSHA,workerVersion,runUi,runPreview:args=>runUi({...args,previewOnly:true}),async runCompleteGroupFit({source,wire,faces}){
   assert.equal(mode,'ordinary');assert.deepEqual(faces.map(f=>f.style),['Regular','Bold']);let cleared=false;
   try{
    for(const f of faces){const bytes=await readFile(f.fontPath);assert.equal(H(bytes),f.faceSHA);assert.ok(await frame.evaluate(x=>globalThis.__loadReviewedCompleteGroupFont(x),{style:f.style,faceSHA:f.faceSHA,base64:bytes.toString('base64'),advances:f.advances}),'actual Chromium signed Serif face load held');}
    const result=await frame.evaluate(x=>globalThis.__reviewedCompleteGroupBrowserFit(x),{sourceBase64:Buffer.from(source).toString('base64'),wire});assert.equal(outward,0);return result;
   }finally{cleared=await frame.evaluate(()=>globalThis.__clearReviewedCompleteGroupFonts());assert.equal(cleared,true);assert.equal(outward,0);}
  },async run({source,sourceSha,wire}){
   const result=await frame.evaluate(async({sourceBytes,sourceSha,wire,version,metrics})=>globalThis.__reviewedSingletonSplitProbe({sourceBytes,sourceSha,wire,version,metrics}),{sourceBytes:Array.from(source),sourceSha,wire,version:workerVersion,metrics:glyphMetrics});
   assert.equal(outward,0);const {phaseTrace,...safeResult}=result;return {...safeResult,workerPhases:projectSingletonPhaseTrace(phaseTrace,wire,wire.nativeSingleton.revision+1),...(result.bytes?{bytes:new Uint8Array(result.bytes)}:{})};
  },async close(){try{assert.equal(outward,0);}finally{await context.close();await browser.close();await new Promise(r=>server.close(r));}}};
 }catch(e){console.error(JSON.stringify({stage:'reviewed-singleton-bootstrap',mode,firstFailure:bootstrapStage}));try{await context?.close();await browser?.close();await new Promise(r=>server.close(r));}finally{throw e;}}
}
