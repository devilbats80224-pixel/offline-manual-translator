import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {captureReviewedCompleteGroupTransportSource,prepareReviewedCompleteGroupSourceWire,reviewedCompleteGroupSourceWire} from './native-paragraph-physical-source.mjs';
import {legacyPrimaryMultiWire,legacyPrimaryMultiProof} from './native-legacy-primary-multiline.mjs';
import {legacyPrimarySingleWire} from './native-legacy-primary-single.mjs';
import {reviewedSingletonWireRequest,reviewedSingletonWorkerReply} from './native-reviewed-singleton-wire.mjs';
import {disjointFitWireRequest,disjointFitWireProof,freezeDisjointFitProof} from './pdf-native-disjoint-fit-wire.mjs';
import {atomicPrimaryWireRequest,atomicPrimaryWireProof} from './pdf-native-atomic-primary-wire.mjs';
import {exactFo13NativeRequest,exactFo13NativeScopes,exactFo13Page4Request,exactFo13Page4Scopes,fo13NativeEdition,sealFo13Source,isFo13PixelRefusalStage,readFo13RasterAttribution} from './public-fo13-native-binding.mjs';
import {readMixedTrailingUrlPixelFailure} from './pdf-native-mixed-url-contract.mjs';
import {exactPublicTrailingUrlWireRows} from './public-trailing-url-host-intent.mjs';
import {exactFo17CompactRequest,exactFo17CompactReply,fo17CompactRequestRows} from './public-fo17-compact-descriptor.mjs';
import {dualBomScopedRequestShape,exactDualBomScopes} from './public-dual-bom-descriptor.mjs';
import {exactTelCompositeRequest,telCompositeBytes,telCompositeProtectedNeighbor,telCompositeScopes,telCompositeWireCandidate,exactTelCompositeFit} from './public-tel-composite.mjs';
import {contextualSlotBinding} from './private-contextual-reviewed-batch.mjs';
import {liveNativeReviewDeadline,matchesNativeReviewDeadline,claimNativeReviewProgress,reviewedNativeProgressStage} from './pdf-native-review-budget.mjs';
import {readScopedNativePlan} from './pdf-native-scoped-literals.mjs';
import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';

const scopedNoOpStages=new Set(['disjoint-fit-source','disjoint-fit-omission-raster','disjoint-fit-measured-fence-floor','disjoint-fit-measured-fence-not-vacant','disjoint-fit-visible','disjoint-fit-carrier','disjoint-fit-pixel-proof','fo17-compact-worker','worker-request','source-page','source-layout-bind','typed-reading','source-omission','omission-source-seal','omission-source-resource','omission-source-resource-scope','omission-raw-slot-budget','omission-bounded-bom-atom-selection','omission-native-transcript','omission-native-transcript-unavailable','omission-preexisting-render-mode','omission-scope-outside-page','omission-raw-native-slot-count','omission-source-glyph-group','omission-source-neighbor-in-scope','omission-search-source-offset','omission-raw-slot-probe','omission-raw-slot-probe-unbound','omission-numeric-omission','omission-native-readback-drift','omission-native-omission-proved','omission-raster','visible-paint','visible-source-font-probe','visible-fit-floor','visible-tel-fit-scope','visible-tel-resource-closure','search-tel-resource-closure','visible-tel-member-admission','visible-tel-output-size','visible-tel-painter-exception','visible-ink-boundary','visible-ink-density','visible-encoding','search-layer','independent-reopen','native-readback','pixel-proof']);
for(const stage of ['url-wire-source','trailing-url-source','trailing-url-omission-raster','trailing-url-visible','trailing-url-carrier','trailing-url-reopen','trailing-url-pixel-proof','mixed-source-bind','mixed-joint-omission','mixed-original-clean','mixed-joint-visible','mixed-joint-carrier','mixed-independent-reopen','mixed-joint-transcript','mixed-joint-pixels'])scopedNoOpStages.add(stage);
for(const stage of ['mixed-source','mixed-omission-raster','mixed-visible-fit','mixed-visible-foreground','mixed-search-carrier','mixed-visible-resource-projection','mixed-final-resource-projection','mixed-nonselected-pages','mixed-raw-carrier-occurrences','mixed-pixel-proof'])scopedNoOpStages.add(stage);
for(const stage of [...scopedNoOpStages])if(stage.startsWith('omission-'))scopedNoOpStages.add('mixed-'+stage);
const deepFreezeAtomicPrimary=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))deepFreezeAtomicPrimary(v);Object.freeze(x);}return x;};
const verifiedWorkerReplies=new WeakSet(),verifiedFractionalWires=new WeakMap(),workerProofOrigins=new WeakMap();
const completeGroupWorkerReceipts=new WeakMap(),dispatchedCompleteGroupEmphases=new WeakSet();
const exactGroup=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const groupAbortPrototype=globalThis.AbortSignal?.prototype;
const groupAborted=groupAbortPrototype&&Object.getOwnPropertyDescriptor(groupAbortPrototype,'aborted')?.get;
const groupAddAbort=globalThis.EventTarget?.prototype?.addEventListener;
const groupRemoveAbort=globalThis.EventTarget?.prototype?.removeEventListener;
function completeGroupSignalValid(signal){
 if(signal===undefined)return true;
 try{return !!signal&&Object.getPrototypeOf(signal)===groupAbortPrototype&&typeof groupAborted==='function'&&typeof groupAddAbort==='function'&&typeof groupRemoveAbort==='function'&&
  ['aborted','addEventListener','removeEventListener'].every(k=>!Object.hasOwn(signal,k))&&groupAborted.call(signal)===false;}catch{return false;}
}
export function readReviewedCompleteGroupWorkerReceipt(token){
 try{const r=completeGroupWorkerReceipts.get(token);return r?.current()===true?Object.freeze({wire:r.wire,current:r.current,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;}catch{return null;}
}
// The received structured-cloned recipe is independently reconstructed in
// the worker. This parser grants no authority by itself.
export function readReviewedCompleteGroupTransportReply(value,{wire,nonce,version}={}){
 try{
  const names=['kind','version','nonce','wire','sourceOnly','paintAuthority','physicalAcceptance'],fields={};
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==names.length)return null;
  for(const k of names){const d=Object.getOwnPropertyDescriptor(value,k);if(!d||!Object.hasOwn(d,'value'))return null;fields[k]=d.value;}
  const actual=reviewedCompleteGroupSourceWire(fields.wire),expected=reviewedCompleteGroupSourceWire(wire);
  if(fields.kind!=='reviewed-complete-group-source-proof'||fields.version!==version||typeof version!=='string'||!(/^[a-f0-9]{64}$/u.test(version))||fields.nonce!==nonce||typeof nonce!=='string'||!(/^[0-9a-f]{32}$/u.test(nonce))||fields.sourceOnly!==true||fields.paintAuthority!==false||fields.physicalAcceptance!=='held'||!actual||!expected||!exactGroup(actual,expected))return null;
  return actual;
 }catch{return null;}
}
export const nativeWorkerProofOrigin=receipt=>workerProofOrigins.get(receipt)??null;
export const isNativeWorkerReceipt=value=>verifiedWorkerReplies.has(value);
const maxSource=8*1024*1024,maxOutput=32*1024*1024;
const scales=[1,1.8,2.7,4,5];
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),a=>a.toString(16).padStart(2,'0')).join('');
const hash=v=>typeof v==='string'&&/^[0-9a-f]{64}$/u.test(v);
const finite=v=>Number.isFinite(v)&&Math.abs(v)<=16384;
const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const txt=(v,x)=>typeof v==='string'&&v.length>0&&v.length<=x;
const box=v=>Array.isArray(v)&&v.length===4&&v.every(finite)&&v[0]<v[2]&&v[1]<v[3];
const pdf=(b,max)=>b instanceof Uint8Array&&b.length>=14&&b.length<=max&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const nativeTypedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
const urlPdf=b=>b instanceof Uint8Array&&ArrayBuffer.isView(b)&&nativeTypedLength.call(b)>=14&&nativeTypedLength.call(b)<=maxSource&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const urlDataKeys=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value');});
const urlDense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const contained=(x,y,b)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
function boundUnit(u){
 if(!txt(u?.text,1200)||!Array.isArray(u.boxes)||u.boxes.length<1||u.boxes.length>24)return null;
 const boxes=[];
 for(const b of u.boxes){
  if(!b||!txt(b.text,1024)||![b.x,b.y,b.w,b.h].every(finite)||b.w<=0||b.h<=0)return null;
  boxes.push({text:b.text,x:b.x,y:b.y,w:b.w,h:b.h});
 }
 return {text:u.text,boxes};
}
export function boundedScopedSaveWorkerRequest({source,sourceSha,contextualOriginal,contextualEdition,trailingUrlOriginal,priorFo13Page,scopedPage,renderMode='standard',fractionalPreview=false}={},version){
 const joint=priorFo13Page!==undefined;
 const legacyRow=Object.getOwnPropertyDescriptor(scopedPage??{},'rows')?.value;
 if(Array.isArray(legacyRow)&&legacyRow.some(r=>Object.getOwnPropertyDescriptor(r??{},'kind')?.value==='legacy-primary-multiline')){
  if(joint||contextualOriginal!==undefined||contextualEdition!==undefined||trailingUrlOriginal!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!urlPdf(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype)return null;
  const bound=legacyPrimaryMultiWire(sourceSha,scopedPage);if(!bound)return null;
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,scopedPage:bound};
 }
 if(Array.isArray(legacyRow)&&legacyRow.some(r=>Object.getOwnPropertyDescriptor(r??{},'kind')?.value==='legacy-primary-single')){
  if(joint||contextualOriginal!==undefined||contextualEdition!==undefined||trailingUrlOriginal!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!urlPdf(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype)return null;
  const bound=legacyPrimarySingleWire(sourceSha,scopedPage);if(!bound)return null;
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,scopedPage:bound};
 }
 const singleton=Object.getOwnPropertyDescriptor(scopedPage??{},'nativeSingleton');
 if(singleton){
  if(!Object.hasOwn(singleton,'value')||joint||contextualOriginal!==undefined||contextualEdition!==undefined||trailingUrlOriginal!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!urlPdf(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype||
    ['length','buffer','byteLength','byteOffset','slice','constructor',Symbol.iterator].some(k=>Object.hasOwn(source,k))||Object.getPrototypeOf(source.buffer)!==ArrayBuffer.prototype||Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable').get.call(source.buffer)!==false)return null;
  const bound=reviewedSingletonWireRequest(sourceSha,scopedPage);if(!bound)return null;
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,scopedPage:bound};
 }
 const fit=Object.getOwnPropertyDescriptor(scopedPage??{},'nativeFit');
 if(fit){
  if(!Object.hasOwn(fit,'value')||joint||contextualOriginal!==undefined||contextualEdition!==undefined||trailingUrlOriginal!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!urlPdf(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype)return null;
  const bound=disjointFitWireRequest(sourceSha,scopedPage);if(!bound)return null;
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,scopedPage:bound};
 }
 const atomic=Object.getOwnPropertyDescriptor(scopedPage??{},'atomicPrimary');
 if(atomic){
  if(!Object.hasOwn(atomic,'value')||joint||contextualOriginal!==undefined||contextualEdition!==undefined||trailingUrlOriginal!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!urlPdf(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype)return null;
  const bound=atomicPrimaryWireRequest(sourceSha,scopedPage);if(!bound)return null;
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,scopedPage:{...bound.request,displayRotation:0,atomicPrimary:bound.atomicPrimary}};
 }
 if(joint&&!exactFo13NativeRequest(sourceSha,priorFo13Page))return null;
 const urlField=scopedPage&&Object.getOwnPropertyDescriptor(scopedPage,'trailingUrl');
 if(urlField){
  if(joint)return null;
  if(!Object.hasOwn(urlField,'value'))return null;
  const m=urlField.value;
  if(!urlDataKeys(scopedPage,['pageNumber','view','displayRotation','trailingUrl','rows'])||!urlDataKeys(m,['edition','layoutSHA','revision'])||contextualOriginal!==undefined||contextualEdition!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!hash(sourceSha)||!urlPdf(source)||
     scopedPage.pageNumber!==2||scopedPage.displayRotation!==0||!urlDense(scopedPage.view,4)||!box(scopedPage.view)||!hash(m?.edition)||!hash(m?.layoutSHA)||!integer(m?.revision,0,Number.MAX_SAFE_INTEGER)||
     (sourceSha===m.edition?trailingUrlOriginal!==undefined:!urlPdf(trailingUrlOriginal))||!exactPublicTrailingUrlWireRows(m.edition,scopedPage.rows))return null;
  const rows=scopedPage.rows.map(r=>({kind:r.kind,rowIndex:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,original:r.original,localized:r.localized,current:r.current,boxes:r.boxes.map(({x,y,w,h})=>({x,y,w,h}))}));
  return {source:new Uint8Array(source),sourceSha,version,renderMode,fractionalPreview,...(trailingUrlOriginal?{trailingUrlOriginal:new Uint8Array(trailingUrlOriginal)}:{}),
   scopedPage:{pageNumber:2,view:scopedPage.view.slice(),displayRotation:0,trailingUrl:{edition:m.edition,layoutSHA:m.layoutSHA,revision:m.revision},rows}};
 }
 if(trailingUrlOriginal!==undefined)return null;
 const fo13Rows=scopedPage&&Object.getOwnPropertyDescriptor(scopedPage,'rows')?.value;
 const fo13Row=Array.isArray(fo13Rows)&&Object.getOwnPropertyDescriptor(fo13Rows,'0')?.value;
 if(fo13Row&&Object.getOwnPropertyDescriptor(fo13Row,'kind')?.value==='fo13-page4'){
  if(sourceSha!==fo13NativeEdition||contextualOriginal!==undefined||contextualEdition!==fo13NativeEdition||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!exactFo13Page4Request(sourceSha,scopedPage,contextualEdition))return null;
  const sealed=sealFo13Source(source);if(!sealed)return null;
  const copyPage=p=>({pageNumber:p.pageNumber,view:p.view.slice(),displayRotation:0,rows:p.rows.map(r=>({kind:r.kind,rowIndex:r.rowIndex,original:r.original,localized:r.localized,current:r.current,boxes:r.boxes.map(({x,y,w,h})=>({x,y,w,h}))}))});
  return {source:sealed,sourceSha,version,renderMode,fractionalPreview,contextualEdition,...(joint?{priorFo13Page:copyPage(priorFo13Page)}:{}),scopedPage:copyPage(scopedPage)};
 }
 if(joint)return null;
 if(fo13Row&&Object.getOwnPropertyDescriptor(fo13Row,'kind')?.value==='fo13-two-line'){
  if(contextualOriginal!==undefined||contextualEdition!==undefined||renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!exactFo13NativeRequest(sourceSha,scopedPage))return null;
  const sealed=sealFo13Source(source);if(!sealed)return null;
  const r=scopedPage.rows[0];
  return {source:sealed,sourceSha,version,renderMode,fractionalPreview,scopedPage:{pageNumber:5,view:scopedPage.view.slice(),displayRotation:0,
   rows:[{kind:r.kind,rowIndex:r.rowIndex,original:r.original,localized:r.localized,current:r.current,boxes:r.boxes.map(({x,y,w,h})=>({x,y,w,h}))}]}};
 }
 const composite=exactTelCompositeRequest({source,sourceSha,scopedPage,contextualOriginal,contextualEdition});
 if(composite){
  if(renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!pdf(source,telCompositeBytes)||!box(scopedPage.view))return null;
  const row=telCompositeWireCandidate(scopedPage.rows[0]);if(!row)return null;
  return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,scopedPage:{pageNumber:1,view:scopedPage.view.slice(),displayRotation:0,rows:[row]}};
 }
 if(Array.isArray(scopedPage?.rows)&&scopedPage.rows.some(r=>r?.kind==='tel-composite'||r?.kind==='fo13-two-line'||r?.kind==='fo13-page4'))return null;
 if(renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!hash(sourceSha)||!pdf(source,maxSource)||
    !integer(scopedPage?.pageNumber,1,24)||!box(scopedPage?.view)||!Array.isArray(scopedPage?.rows)||
    !scopedPage.rows.length||scopedPage.rows.length>(scopedPage.displayRotation===undefined?4:192))return null;
 // The exact mixed-operator Fo17 pair is never a generic whole row.
 if(scopedPage.rows.some(r=>r?.kind==='fo17-compact')){
  if(contextualOriginal!==undefined||contextualEdition!==undefined||!exactFo17CompactRequest(sourceSha,scopedPage))return null;
  return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,scopedPage:{pageNumber:1,view:[0,0,612,792],displayRotation:0,rows:fo17CompactRequestRows()}};
 }
 // The only compact BOM route is a paired, exact original edition.
 if(scopedPage.rows.some(r=>r?.kind==='public-bom')){
  if(contextualOriginal!==undefined||contextualEdition!==undefined||!dualBomScopedRequestShape(sourceSha,scopedPage))return null;
  return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,scopedPage:{
   pageNumber:1,view:scopedPage.view.slice(),displayRotation:0,rows:scopedPage.rows.map(r=>({rowIndex:r.rowIndex,
    kind:r.kind,original:r.original,localized:r.localized,current:r.current,boxes:r.boxes.map(({x,y,w,h})=>({x,y,w,h}))}))}};
 }
 const display=scopedPage.displayRotation!==undefined;
 if(display&&![0,90,180,270].includes(scopedPage.displayRotation))return null;
 if(display&&scopedPage.displayRotation!==0&&scopedPage.rows.some(r=>r.kind!=='display'))return null;
 const contextual=scopedPage.rows.some(r=>r.kind==='contextual');
 if(contextual&&(!display||scopedPage.displayRotation!==0||!hash(contextualEdition)||sourceSha!==contextualEdition&&!pdf(contextualOriginal,maxSource)||sourceSha===contextualEdition&&contextualOriginal!==undefined)||!contextual&&(contextualOriginal!==undefined||contextualEdition!==undefined))return null;
 const rows=[];
 for(const t of scopedPage.rows){
  const contextualRow=t?.kind==='contextual',entry=contextualRow?t.contextualEntry:null,association=contextualRow?contextualSlotBinding(entry?.association,entry?.scope):null;
  if(contextualRow&&(!association||association.edition!==contextualEdition||association.page!==scopedPage.pageNumber||entry.source!==t.original||entry.translation!==t.localized||Object.keys(entry).sort().join()!=='association,scope,source,translation'))return null;
  if(!integer(t?.rowIndex,0,249)||rows.some(r=>r.rowIndex===t.rowIndex)||
    (display&&['display','contextual'].includes(t.kind)? !txt(t.original,240)||!txt(t.localized,96)||t.current!==t.localized||!/[\p{Script=Han}]/u.test(t.localized):
    !readScopedNativePlan({kind:t.kind,source:t.original,localized:t.localized})||
    !readScopedNativePlan({kind:t.kind,source:t.original,localized:t.current}))||
    !Array.isArray(t.boxes)||!t.boxes.length||t.boxes.length>(['display','contextual'].includes(t.kind)?1:6)||
    t.boxes.some(b=>![b?.x,b?.y,b?.w,b?.h].every(finite)||b.w<=0||b.h<=0))return null;
  rows.push({rowIndex:t.rowIndex,kind:t.kind,original:t.original,localized:t.localized,current:t.current,
   boxes:t.boxes.map(({x,y,w,h})=>({x,y,w,h})),...(contextualRow?{contextualEntry:{scope:entry.scope,source:entry.source,translation:entry.translation,association}}:{})});
 }
 return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,...(contextual?{contextualEdition,...(contextualOriginal?{contextualOriginal:contextualOriginal.slice()}:{})}:{}),
  scopedPage:{pageNumber:scopedPage.pageNumber,view:scopedPage.view.slice(),rows,...(display?{displayRotation:scopedPage.displayRotation}:{})}};
}

export function boundedNativeWorkerRequest({source,sourceSha,plan,allPageUnits,renderMode='standard',fractionalPreview=false}={},version){
 if(typeof fractionalPreview!=='boolean'||fractionalPreview&&renderMode!=='opaque'||!['standard','opaque'].includes(renderMode)||!hash(version)||!hash(sourceSha)||!pdf(source,maxSource)||!plan||!txt(plan.source,240)||!txt(plan.localized,96)||
    !integer(plan.pageNumber,1,24)||!integer(plan.pageCount,plan.pageNumber,24)||!integer(plan.markedPath,0,3599)||
    !box(plan.scope)||!Array.isArray(allPageUnits)||allPageUnits.length<1||allPageUnits.length>192||
    !Array.isArray(plan.segments)||plan.segments.length!==3||!/^HT\d{3,6}$/u.test(plan.code??''))return null;
 const {x,y,size}=plan.placement??{};
 if(![x,y,size].every(finite)||size<8||size>18||!contained(x,y,plan.scope)||
    plan.scope[2]-plan.scope[0]>640||plan.scope[3]-plan.scope[1]>95||
    !/^wipe(?:\s*-\s*|\s+)down the affected chamber area using /iu.test(plan.source)||
    readVerifiedCleaningClause(plan.source)!==plan.localized)return null;
 const segments=plan.segments.map((s,i)=>({text:s?.text,role:s?.role}));
 if(!segments.every((s,i)=>txt(s.text,96)&&s.role===(i===1?'markedSku':'body'))||segments[1].text!==plan.code||
    segments.map(p=>p.text).join('')!==plan.localized)return null;
 const unit=boundUnit(plan.unit),units=allPageUnits.map(boundUnit);
 if(!unit||unit.text!==plan.source||unit.boxes.length!==2||units.some(u=>!u)||
    !unit.boxes.every(b=>contained(b.x,b.y-b.h*.22,plan.scope)&&contained(b.x+b.w,b.y+b.h,plan.scope))||
    units.filter(u=>u.text===unit.text).length!==1)return null;
 const intent={pageNumber:plan.pageNumber,pageCount:plan.pageCount,source:plan.source,localized:plan.localized,
  code:plan.code,markedPath:plan.markedPath,scope:plan.scope.slice(),placement:{x,y,size},unit,segments};
 return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,plan:intent,allPageUnits:units};
}

function readFractionalReply(wire,request,finalSha){
 const view=wire?.view;
 if(!view||view.sourceSha!==request.sourceSha||view.finalSha!==finalSha||view.page!==request.plan.pageNumber||
    !integer(view.width,1,4096)||!integer(view.height,1,4096)||view.width*view.height>13_000_000||
    !box(view.scope)||!view.scope.every(Number.isSafeInteger)||view.scope[0]<0||view.scope[1]<0||
    view.scope[2]>view.width||view.scope[3]>view.height||!Array.isArray(view.transform)||view.transform.length!==6||
    view.transform.some(v=>!finite(v))||view.transform[0]<=0||view.transform[0]!==-view.transform[3]||
    view.transform[1]!==0||view.transform[2]!==0)return null;
 const pixels=(view.scope[2]-view.scope[0])*(view.scope[3]-view.scope[1]);
 if(!integer(pixels,1,200_000)||
    ![wire.host,wire.rgba].every(b=>b instanceof Uint8Array&&b.byteLength===pixels*4&&
    !(typeof SharedArrayBuffer!=='undefined'&&b.buffer instanceof SharedArrayBuffer)))return null;
 return {view:{sourceSha:view.sourceSha,finalSha:view.finalSha,page:view.page,width:view.width,height:view.height,scope:view.scope.slice(),transform:view.transform.slice()},
  host:wire.host.slice(),rgba:wire.rgba.slice()};
}
export function nativeWorkerFractionalWire(receipt){
 const wire=verifiedFractionalWires.get(receipt);
 return wire?readFractionalReply(wire,{sourceSha:receipt.sourceSha,plan:{pageNumber:receipt.pageNumber}},receipt.finalSha):null;
}

// Source geometry only; the private port and physical worker proof remain required.
export function exactPublicTrailingUrlReplyGeometry(p,rows,scopes){
 if(!urlDataKeys(p,['pageNumber','view','displayRotation','trailingUrl','rows'])||p.pageNumber!==2||p.displayRotation!==0||!urlDataKeys(p.trailingUrl,['edition','layoutSHA','revision'])||!exactPublicTrailingUrlWireRows(p.trailingUrl.edition,p.rows)||!urlDense(p.view,4)||!box(p.view)||!urlDense(rows,p.rows.length)||!urlDense(scopes,p.rows.length))return false;
 const [l,b,R,T]=p.view,close=(a,b)=>Math.abs(a-b)<=.1;
 const protectedRows=[];
 const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
 for(const [i,t] of p.rows.entries()){
  const q=rows[i],scope=scopes[i],{x,y,w,h}=t.boxes[0];
  if(!urlDataKeys(q,['kind','rowIndex','sourceSHA','targetSHA','scope',...(t.kind==='trailing-url-prefix'?['protectedScope']:[])])||!urlDense(q.scope,4)||!urlDense(scope,4)||['kind','rowIndex','sourceSHA','targetSHA'].some(k=>q[k]!==t[k])||!box(scope)||!box(q.scope)||JSON.stringify(q.scope)!==JSON.stringify(scope)||
     scope[0]<l||scope[1]<b||scope[2]>R||scope[3]>T)return false;
  if(t.kind==='trailing-url-prefix'){
   const v=q.protectedScope;if(!urlDense(v,4)||!box(v)||!close(v[0],x)||!close(v[1],y-h*.22)||!close(v[2],x+w)||!close(v[3],y+h*.88)||
    v[0]!==scope[0]||v[1]!==scope[1]||v[3]!==scope[3]||v[2]<=scope[2]||v[0]<l||v[1]<b||v[2]>R||v[3]>T)return false;
   protectedRows.push(v);
  }else{
   // NativeDisplayFrame independently requires baseline/width/height within
   // .2/.5/.24pt of the host native box. Its scale-2 frame has outward
   // rounding plus a two-pixel (1pt) halo, clipped only into blank gaps.
   // The reply must cover the original native glyph box within that same
   // input tolerance and cannot grow outside its maximal frame envelope.
   const native=[x,y-h*.22,x+w,y+h*.88],minTolerance=[.2,.26,.7,.42];
   const frame=[x-.2-1.5,y-h*.22-.26-1.5,x+w+.7+1.5,y+h+.44+1.5];
   if(q.protectedScope!==undefined||scope.some((v,j)=>j<2?v<frame[j]||v>native[j]+minTolerance[j]:v>frame[j]||v<native[j]-minTolerance[j]))return false;
   protectedRows.push(scope);
  }
 }
 if(protectedRows.some((r,i)=>protectedRows.some((s,j)=>i!==j&&overlap(r,s))))return false;
 for(const scale of [1,1.5]){
  // PDF.js upright viewport origin is the exact page view. Identical
  // outward rounding and one-pixel halo to the mixed physical worker.
  const masks=protectedRows.map(([L,B,r,t])=>[Math.floor((L-l)*scale)-1,Math.floor((T-t)*scale)-1,Math.ceil((r-l)*scale)+1,Math.ceil((T-B)*scale)+1]);
  if(masks.some((r,i)=>masks.some((s,j)=>i!==j&&overlap(r,s))))return false;
 }
 return true;
}
function exactUrlWorkerReply(data,request,nonce){
 const p=request.scopedPage,m=p.trailingUrl;
 if(!urlDataKeys(data,['kind','version','nonce','bytes','sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs','urlProof']))return false;
 const r=data.urlProof;
 if(!urlDataKeys(r,['edition','layoutSHA','revision','transactionCount','carrierCount','sourceOnly','hostAdmitted','paintAuthority','rows'])||data.kind!=='scoped-reviewed'||data.nonce!==nonce||data.version!==request.version||data.sourceSha!==request.sourceSha||data.pageNumber!==2||data.displayRotation!==0||
  !hash(data.finalSha)||data.finalSha===request.sourceSha||!pdf(data.bytes,maxOutput)||r.edition!==m.edition||r.layoutSHA!==m.layoutSHA||r.revision!==m.revision||
  r.transactionCount!==1||r.carrierCount!==p.rows.length||r.sourceOnly!==true||r.hostAdmitted!==false||r.paintAuthority!==false||
  data.composite!==undefined||data.fo17Compact!==undefined||data.protectedScope!==undefined||data.canonicalRows!==undefined||
  !urlDense(r.rows,p.rows.length)||!urlDense(data.scopes,p.rows.length))return false;
 if(!exactPublicTrailingUrlReplyGeometry(p,r.rows,data.scopes))return false;
 return urlDense(data.proofs,2)&&data.proofs.every((q,i)=>urlDataKeys(q,['scale','removed','written','finalDelta'])&&q.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>urlDense(q[k],p.rows.length)&&q[k].every(n=>integer(n,20,2_000_000))));
}
function fo13PriorProof(data,request){
 const proof=data?.fo13Prior;
 if(!request.priorFo13Page)return proof===undefined;
 return urlDataKeys(proof,['sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs'])&&proof.sourceSha===fo13NativeEdition&&hash(proof.finalSha)&&proof.finalSha!==proof.sourceSha&&proof.finalSha!==data.finalSha&&proof.pageNumber===5&&proof.displayRotation===0&&exactFo13NativeScopes(proof.scopes)&&urlDense(proof.proofs,2)&&proof.proofs.every((q,i)=>urlDataKeys(q,['scale','removed','written','finalDelta'])&&q.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>urlDense(q[k],2)&&q[k].every(n=>integer(n,20,2_000_000))));
}
function sameSingletonReply(data,request,nonce,version,proof){return JSON.stringify(reviewedSingletonWorkerReply(data,request,nonce,version))===JSON.stringify(proof);}
function matchReply(data,request,nonce){
 if(request.scopedPage?.nativeSingleton)return !!reviewedSingletonWorkerReply(data,request,nonce,request.version);
 if(!fo13PriorProof(data,request))return false;
 if(request.scopedPage?.nativeFit){
  const p=request.scopedPage;
  return urlDataKeys(data,['kind','version','nonce','bytes','sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs','nativeFitProof'])&&data.kind==='scoped-reviewed'&&data.nonce===nonce&&data.version===request.version&&data.sourceSha===request.sourceSha&&data.pageNumber===p.pageNumber&&data.displayRotation===0&&hash(data.finalSha)&&data.finalSha!==data.sourceSha&&pdf(data.bytes,maxOutput)&&!!disjointFitWireProof(p,request.sourceSha,data.scopes,data.proofs,data.nativeFitProof);
 }
 if(data?.nativeFitProof!==undefined)return false;
 if(request.scopedPage?.atomicPrimary){
  const p=request.scopedPage;
  return urlDataKeys(data,['kind','version','nonce','bytes','sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs','atomicPrimaryProof'])&&data.kind==='scoped-reviewed'&&data.nonce===nonce&&data.version===request.version&&data.sourceSha===request.sourceSha&&data.pageNumber===p.pageNumber&&data.displayRotation===0&&hash(data.finalSha)&&data.finalSha!==data.sourceSha&&pdf(data.bytes,maxOutput)&&!!atomicPrimaryWireProof(p,request.sourceSha,data.scopes,data.proofs,data.atomicPrimaryProof);
 }
 if(data?.atomicPrimaryProof!==undefined)return false;
 if(request.scopedPage?.rows?.[0]?.kind==='legacy-primary-multiline'){
  const p=request.scopedPage,r=p.rows[0],proof=legacyPrimaryMultiProof(p,request.sourceSha,data?.legacyPrimaryMultiProof);
  return !!proof&&urlDataKeys(data,['kind','version','nonce','bytes','sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs','legacyPrimaryMultiProof'])&&data.kind==='scoped-reviewed'&&data.nonce===nonce&&data.version===request.version&&data.sourceSha===request.sourceSha&&data.pageNumber===p.pageNumber&&data.displayRotation===0&&hash(data.finalSha)&&data.finalSha!==data.sourceSha&&pdf(data.bytes,maxOutput)&&JSON.stringify(data.scopes)===JSON.stringify(r.boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]))&&JSON.stringify(data.proofs)===JSON.stringify(proof.scales.map(q=>({scale:q.scale,removed:q.counts.map(c=>c.removed),written:q.counts.map(c=>c.written),finalDelta:q.counts.map(c=>c.changed)})));
 }
 if(data?.legacyPrimaryMultiProof!==undefined)return false;
 const primarySingle=request.scopedPage?.rows?.[0]?.kind==='legacy-primary-single';
 if(primarySingle){
  const row=request.scopedPage.rows[0],receipt=data?.legacyPrimaryProof;
  if(!urlDataKeys(data,['kind','version','nonce','bytes','sourceSha','finalSha','pageNumber','displayRotation','scopes','proofs','legacyPrimaryProof'])||!urlDataKeys(receipt,['group','revision','rowIndex','sourceSHA','targetSHA','sourceOnly','hostAdmitted','paintAuthority'])||receipt.group!==row.group||receipt.revision!==row.revision||receipt.rowIndex!==row.rowIndex||receipt.sourceSHA!==boundedSourceSHA256(row.original)||receipt.targetSHA!==boundedSourceSHA256(row.localized)||receipt.sourceOnly!==true||receipt.hostAdmitted!==false||receipt.paintAuthority!==false)return false;
 }else if(data?.legacyPrimaryProof!==undefined)return false;
 if(request.scopedPage?.trailingUrl)return exactUrlWorkerReply(data,request,nonce);
 if(data?.urlProof!==undefined)return false;
 if(request.scopedPage){
  const p=request.scopedPage,[x,y,X,Y]=p.view,composite=p.rows.length===1&&p.rows[0].kind==='tel-composite',fo13=p.rows.length===1&&p.rows[0].kind==='fo13-two-line',scopeCount=composite?6:fo13?2:p.rows.length,fo17=p.rows.some(r=>r.kind==='fo17-compact');
  if(fo17?!exactFo17CompactReply(data):data?.fo17Compact!==undefined||data?.canonicalRows!==undefined||data?.measuredPoints!==undefined||data?.sourceOmissionSHA!==undefined)return false;
  const dense=(a,n)=>Array.isArray(a)&&a.length===n&&Array.from({length:n},(_,i)=>i).every(i=>Object.hasOwn(a,i));
  if(fo13&&!exactFo13NativeScopes(data?.scopes)||p.rows[0]?.kind==='fo13-page4'&&!exactFo13Page4Scopes(data?.scopes))return false;
  if(composite&&!exactTelCompositeFit(data?.telFit)||!composite&&data?.telFit!==undefined)return false;
  if(composite&&(!dense(data?.scopes,6)||!dense(data?.protectedScope,4)||!dense(data?.proofs,2)||data.proofs.some(q=>!['removed','written','finalDelta'].every(k=>dense(q?.[k],6)))))return false;
  return data?.kind==='scoped-reviewed'&&data.nonce===nonce&&data.version===request.version&&
   data.sourceSha===request.sourceSha&&data.pageNumber===p.pageNumber&&data.displayRotation===p.displayRotation&&hash(data.finalSha)&&
   data.finalSha!==data.sourceSha&&pdf(data.bytes,maxOutput)&&Array.isArray(data.scopes)&&data.scopes.length===scopeCount&&data.composite=== (composite?true:undefined)&&
   (composite?box(data.protectedScope)&&data.protectedScope.every((v,i)=>v===telCompositeProtectedNeighbor[i]):data.protectedScope===undefined)&&
   data.scopes.every((s,i)=>box(s)&&s[0]>=x&&s[1]>=y&&s[2]<=X&&s[3]<=Y&&(!composite||s.every((n,j)=>n===telCompositeScopes[i][j])))&&(!p.rows.some(r=>r.kind==='public-bom')||exactDualBomScopes(data.scopes))&&Array.isArray(data.proofs)&&
   data.proofs.length===2&&data.proofs.every((q,i)=>q?.scale===[1,1.5][i]&&
     ['removed','written','finalDelta'].every(key=>Array.isArray(q[key])&&q[key].length===scopeCount&&q[key].every(n=>integer(n,20,2_000_000))));
 }
 return data?.kind==='reviewed'&&data.nonce===nonce&&data.version===request.version&&data.sourceSha===request.sourceSha&&
  data.pageNumber===request.plan.pageNumber&&data.renderMode===request.renderMode&&hash(data.finalSha)&&data.finalSha!==data.sourceSha&&pdf(data.bytes,maxOutput)&&
  Array.isArray(data.proofs)&&data.proofs.length===scales.length&&
  data.proofs.every((p,i)=>p?.scale===scales[i]&&integer(p.changed,1,13_000_000));
}

// Only a dedicated, caller-owned Worker object can reply. No Window events,
// BroadcastChannel, queued retry, network fallback, or arbitrary RPC methods.
export const nativePreviewWorkerStartFailed=Symbol("native preview worker start failed");

// Passive singleton diagnostics only. Every possible value is from this
// closed vocabulary (including the five existing outline scales). Nothing
// from source text, a thrown exception, arbitrary reply keys or pixels can
// reach the layout report. This is not a receipt or an admission gate.
const singletonSourceStages=['wire','native','source-proof','context','reading','reading-commit','physical-input','wire-reproof','wire-input-held','wire-current-held','wire-clean-sha','wire-style-sha','wire-raw-sha','wire-other'];
const singletonCarrierStages=['target-fit','visible','carrier','graph-visible','graph-carrier'];
const singletonOutlineStages=['native','pixels','native-shape','visible-native-changed','original-native-changed','carrier-row-shape','carrier-fragment-shape','carrier-text','carrier-fragment-position','carrier-fragment-advance','carrier-text-incomplete','carrier-owner','carrier-extra','carrier-exception',
 ...['frame-shape','scope-geometry','source-ink-identity','alpha','visible-carrier-delta','protected-delta','source-ink-mixture','source-clean-nonwhite','source-neutral-ink','unused-target-slot','target-ink-mixture','target-clean-nonwhite','target-neutral-ink','source-dark-count','source-changed-count','target-dark-count','target-changed-count','unused-target-delta','scope-scope','pixel-exception','exterior-source','exterior-target','exterior-carrier','exterior-multiple','exterior-delta'].map(s=>'pixel-'+s),
 ...['original','clean','visible','carrier'].flatMap(role=>[role,...['open','native-text','viewport','canvas','render','pixels','complete'].map(s=>role+'-'+s)])];
const singletonWorkerNoOpStages=new Set([...singletonSourceStages.map(s=>'singleton-source-'+s),...singletonCarrierStages.map(s=>'singleton-carrier-'+s),...['1','1-8','2-7','4','5'].flatMap(scale=>singletonOutlineStages.map(s=>'singleton-carrier-independent-outline-'+scale+'-'+s))]);
const singletonWorkerDiagnosticStages=new Set([...singletonWorkerNoOpStages,'request-admission','worker-busy','worker-aborted','worker-unavailable','worker-start-held','worker-channel-held','worker-transport-held','worker-message-held','worker-timeout','worker-reply-admission','worker-receipt-hash-held','worker-receipt-recheck-held','worker-receipt-exception-held','worker-receipt-verified','worker-intent-stale','worker-result-held']);
export const reviewedSingletonWorkerDiagnosticStage=stage=>typeof stage==='string'&&singletonWorkerDiagnosticStages.has(stage)?stage:null;
// Opt-in diagnostics on the very same private reply port. A trace cannot
// stand in for a reply or extend the existing timer. No original/target text.
export function reviewedSingletonPhaseRecipeSHA(wire){
 try{return wire?.nativeSingleton?boundedSourceSHA256(JSON.stringify({...wire,nativeSingleton:{...wire.nativeSingleton,revision:0}})):null;}catch{return null;}
}
const singletonTraceKeys=['kind','nonce','version','sourceSha','pageNumber','revision','recipeSHA','stage','elapsedMs'];
export function readReviewedSingletonPhaseTrace(value,expected){
 try{if(!urlDataKeys(value,singletonTraceKeys)||value.kind!=='singleton-phase-trace'||value.nonce!==expected.nonce||value.version!==expected.version||value.sourceSha!==expected.sourceSha||value.pageNumber!==expected.pageNumber||value.revision!==expected.revision||value.recipeSHA!==expected.recipeSHA||!singletonWorkerNoOpStages.has(value.stage)||!integer(value.elapsedMs,0,12_000))return null;
 return {stage:value.stage,workerElapsedMs:value.elapsedMs};}catch{return null;}
}
const singletonTraceHistory=[];
function beginSingletonPhaseObservation(safe,nonce,version){
 try{
  if(globalThis.__observeReviewedSingletonWorkerPhases!==true||!safe.scopedPage?.nativeSingleton)return null;
  const recipeSHA=reviewedSingletonPhaseRecipeSHA(safe.scopedPage);if(!recipeSHA)return null;
  const identity={nonce,version,sourceSha:safe.sourceSha,pageNumber:safe.scopedPage.pageNumber,revision:safe.scopedPage.nativeSingleton.revision,recipeSHA};
  const record={pageNumber:identity.pageNumber,revision:identity.revision,recipeSHA,phases:[]},seen=new Set(),start=performance.now();
  singletonTraceHistory.push(record);if(singletonTraceHistory.length>8)singletonTraceHistory.shift();
  if(!Object.hasOwn(globalThis,'__takeReviewedSingletonPhaseTrace'))Object.defineProperty(globalThis,'__takeReviewedSingletonPhaseTrace',{value:()=>globalThis.__observeReviewedSingletonWorkerPhases===true?singletonTraceHistory.splice(0).map(r=>({...r,phases:r.phases.map(p=>({...p}))})):[],configurable:false});
  return raw=>{try{const p=readReviewedSingletonPhaseTrace(raw,identity),dispatchRelativeMs=Math.round(performance.now()-start);
   if(!p||seen.has(p.stage)||seen.size>=256||!integer(dispatchRelativeMs,0,12_000)||p.workerElapsedMs<(record.phases.at(-1)?.workerElapsedMs??0))return;
   seen.add(p.stage);record.phases.push({...p,dispatchRelativeMs});}catch{}};
 }catch{return null;}
}
export function reportReviewedSingletonWorkerStage(input,stage){
 try{
  const scoped=Object.getOwnPropertyDescriptor(input??{},'scopedPage')?.value;
  if(!scoped||!Object.hasOwn(scoped,'nativeSingleton')||!reviewedSingletonWorkerDiagnosticStage(stage))return;
  if(typeof input.onStage==='function')input.onStage(stage);
 }catch{}
}


export function createNativePdfWorkerClient({version,start,newChannel=()=>new MessageChannel(),deadline=9000,prepareFor=0}={}){
 let busy=false,prepared=null;
 const discardPrepared=()=>{
  const slot=prepared;if(!slot)return;
  prepared=null;clearTimeout(slot.timer);
  slot.worker.onerror=slot.worker.onmessageerror=null;
  try{slot.worker.terminate();}catch{}
 };
 const prepare=(renew=false)=>{
  if(busy||!integer(prepareFor,1,30_000)||!hash(version)||!globalThis.crypto?.subtle||typeof start!=='function')return false;
  const body=renew==='active-body';
  if(renew!==false&&renew!==true&&!body)return false;
  const now=performance.now();
  if(prepared&&now<prepared.expires){
   const slot=prepared;
   // At most two additional byte-free refreshes while the exact first
   // body page remains in flight. Never start a sibling or extend an
   // idle slot beyond three original idle windows (absolute <=45 s).
   if(body?slot.bodyRenewals<2:renew===true&&!slot.renewed){
    const expires=Math.min(now+prepareFor,slot.created+Math.min(45_000,3*prepareFor));
    if(expires>slot.expires){
     if(body)slot.bodyRenewals++;else slot.renewed=true;
     clearTimeout(slot.timer);slot.expires=expires;
     slot.timer=setTimeout(()=>{if(prepared===slot)discardPrepared();},expires-now);
    }
   }
   return true;
  }
  discardPrepared();
  // Timed active-body refresh is for the existing selected slot only.
  // Ordinary selected/ready preparation remains the sole cold-start path.
  if(body)return false;
  let worker;
  try{worker=start(true);}catch{return false;}
  if(!worker||worker===nativePreviewWorkerStartFailed)return false;
  const created=performance.now(),slot={worker,created,expires:created+prepareFor,renewed:renew===true,bodyRenewals:0};
  prepared=slot;
  const drop=()=>{if(prepared===slot)discardPrepared();};
  worker.onerror=worker.onmessageerror=drop;
  slot.timer=setTimeout(drop,prepareFor);
  return true;
 };
 const take=()=>{
  if(!prepared)return start();
  if(performance.now()>=prepared.expires){discardPrepared();return start();}
  const slot=prepared;prepared=null;clearTimeout(slot.timer);return slot.worker;
 };
 const review=async input=>{
  const reportScoped=(code,detail)=>{if(input?.scopedPage&&typeof input.onStage==='function')try{input.onStage(code,detail);}catch{}};
  const signal=input?.signal,originRemaining=liveNativeReviewDeadline(signal);
  const reportSingleton=stage=>reportReviewedSingletonWorkerStage(input,stage);
  if(signal?.aborted||busy||typeof start!=='function'||!integer(deadline,1,12_000)||!globalThis.crypto?.subtle){reportSingleton(signal?.aborted?'worker-aborted':busy?'worker-busy':'worker-unavailable');return null;}
  let safe;try{safe=input?.scopedPage?boundedScopedSaveWorkerRequest(input,version):boundedNativeWorkerRequest(input,version);}catch{reportSingleton('request-admission');return null;}
  if(!safe){reportScoped('request-admission');return null;}
  // Keep the same-origin host renderer identity solely in the private client
  // closure; functions and deadlines are never posted to the Worker.
  const progress=!safe.scopedPage&&safe.renderMode==='standard'&&!safe.fractionalPreview?claimNativeReviewProgress(signal):null;
  const renderer=input.hostRenderer;
  const recipeKey=originRemaining&&safe.fractionalPreview&&typeof renderer==='function'?JSON.stringify([safe.plan,safe.allPageUnits]):null;
  busy=true;
  try{
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
   return await new Promise(resolve=>{
    let worker,receive,transfer,timer,phaseObservation=null,finished=false,seen=false,startupStage='worker-start-held';
    const finishSingleton=(stage,value=null)=>{if(finished)return;reportSingleton(stage);done(value);};
    const abort=()=>finishSingleton('worker-aborted');
    const done=value=>{
     if(finished)return;
     finished=true;clearTimeout(timer);progress?.close();
     signal?.removeEventListener('abort',abort);
     if(receive){receive.onmessage=receive.onmessageerror=null;try{receive.close();}catch{}}
     if(transfer)try{transfer.close();}catch{}
     if(worker){
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      try{worker.terminate();}catch{/* page route still proceeds old-safe */}
     }
     resolve(value);
    };
    const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>{reportScoped('worker-timeout');done(null);},progress?Math.min(deadline,progress.remaining()):deadline);};
    arm();
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){finishSingleton('worker-aborted');return;}
    try{
     worker=take();
     if(worker===nativePreviewWorkerStartFailed){worker=null;finishSingleton('worker-start-held',nativePreviewWorkerStartFailed);return;}
     if(!worker){finishSingleton('worker-start-held');return;}
     startupStage='worker-channel-held';const channel=newChannel();receive=channel.port1;transfer=channel.port2;
     if(!receive||!transfer||receive===transfer){finishSingleton('worker-channel-held');return;}
     // PDF.js may send its own boot traffic on the Worker's default channel.
     // It never participates in the private per-job decision or integrity test.
     worker.onerror=worker.onmessageerror=()=>finishSingleton('worker-message-held');
     receive.onmessageerror=()=>finishSingleton('worker-message-held');
     receive.onmessage=async({data})=>{
      if(finished||seen)return;
      if(phaseObservation&&data?.kind==='singleton-phase-trace'){phaseObservation(data);return;}
      if(progress&&data?.kind==='native-review-progress'){
       if(!progress.current()){done(null);return;}
       if(urlDataKeys(data,['kind','version','nonce','sourceSha','pageNumber','phase'])&&data.version===version&&data.nonce===nonce&&data.sourceSha===safe.sourceSha&&data.pageNumber===safe.plan.pageNumber&&reviewedNativeProgressStage(data.phase)&&progress.advance(data.phase))arm();
       return; // no milestone is a result or acceptance
      }
      if(progress&&!progress.current()){done(null);return;}
      seen=true;progress?.close();
      if(safe.scopedPage?.nativeSingleton){
       const proof=reviewedSingletonWorkerReply(data,safe,nonce,version);
       if(!proof){
        const stage=data?.kind==='scoped-no-op'&&data.nonce===nonce&&data.version===version&&data.sourceSha===safe.sourceSha&&data.pageNumber===safe.scopedPage.pageNumber&&singletonWorkerNoOpStages.has(data.stage)?data.stage:'worker-reply-admission';
        finishSingleton(stage);return;
       }
       try{
        const final=data.bytes.slice(),clean=data.clean.slice(),visible=data.visible.slice();
        if(await sha(final)!==proof.finalSha||await sha(clean)!==proof.cleanSha||await sha(visible)!==proof.visibleSHA){finishSingleton('worker-receipt-hash-held');return;}
        if(!sameSingletonReply(data,safe,nonce,version,proof)){finishSingleton('worker-receipt-recheck-held');return;}
        if(signal?.aborted){finishSingleton('worker-aborted');return;}
        const receipt=Object.freeze({sourceSha:safe.sourceSha,finalSha:proof.finalSha,pageNumber:safe.scopedPage.pageNumber,version,nativeSingleton:deepFreezeAtomicPrimary(proof),nativeSingletonIntent:deepFreezeAtomicPrimary(safe.scopedPage),read:()=>final.slice(),readSingletonLayers:()=>({clean:clean.slice(),visible:visible.slice()})});
        verifiedWorkerReplies.add(receipt);finishSingleton('worker-receipt-verified',receipt);
       }catch{finishSingleton('worker-receipt-exception-held');}return;
      }
      if(!matchReply(data,safe,nonce)){
       const boundNoOp=safe.scopedPage&&data?.kind==='scoped-no-op'&&data.version===version&&data.nonce===nonce&&
        data.sourceSha===safe.sourceSha&&data.pageNumber===safe.scopedPage.pageNumber&&(scopedNoOpStages.has(data.stage)||isFo13PixelRefusalStage(data.stage)&&safe.scopedPage.rows.length===1&&['fo13-two-line','fo13-page4'].includes(safe.scopedPage.rows[0]?.kind));
       const pixel=boundNoOp&&safe.scopedPage?.trailingUrl&&safe.scopedPage.rows.length>1&&data.stage==='mixed-joint-pixels'?readMixedTrailingUrlPixelFailure(data.urlPixelFailure,safe.scopedPage.rows.length):null;
       reportScoped(boundNoOp?data.stage:'worker-reply-admission',pixel);done(null);return;
      }
      const snapshot=data.bytes.slice(),finalSha=data.finalSha;
      const fractional=safe.fractionalPreview?readFractionalReply(data.fractional,safe,finalSha):null;
      if(safe.fractionalPreview?!fractional:data.fractional!==undefined){done(null);return;}
      const proofs=safe.scopedPage?data.proofs.map(p=>Object.freeze({scale:p.scale,removed:Object.freeze(p.removed.slice()),
       written:Object.freeze(p.written.slice()),finalDelta:Object.freeze(p.finalDelta.slice())})):
       data.proofs.map(p=>Object.freeze({scale:p.scale,changed:p.changed}));
      const scopes=safe.scopedPage?Object.freeze(data.scopes.map(s=>Object.freeze(s.slice()))):null;
      const urlReceipt=safe.scopedPage?.trailingUrl?Object.freeze({edition:data.urlProof.edition,layoutSHA:data.urlProof.layoutSHA,revision:data.urlProof.revision,transactionCount:1,
       rows:Object.freeze(data.urlProof.rows.map(r=>Object.freeze({kind:r.kind,rowIndex:r.rowIndex,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,scope:Object.freeze(r.scope.slice()),...(r.protectedScope?{protectedScope:Object.freeze(r.protectedScope.slice())}:{})})))}):null;
      const nativeFit=safe.scopedPage?.nativeFit?disjointFitWireProof(safe.scopedPage,safe.sourceSha,data.scopes,data.proofs,data.nativeFitProof):null;
      const primaryMulti=safe.scopedPage?.rows?.[0]?.kind==='legacy-primary-multiline'?legacyPrimaryMultiProof(safe.scopedPage,safe.sourceSha,data.legacyPrimaryMultiProof):null;
      const primarySingle=safe.scopedPage?.rows?.[0]?.kind==='legacy-primary-single'?Object.freeze({...data.legacyPrimaryProof}):null;
      const atomicPrimary=safe.scopedPage?.atomicPrimary?atomicPrimaryWireProof(safe.scopedPage,safe.sourceSha,data.scopes,data.proofs,data.atomicPrimaryProof):null;
      const priorFo13=safe.priorFo13Page?JSON.parse(JSON.stringify(data.fo13Prior)):null;
      const fo13RasterAttribution=(safe.priorFo13Page||safe.scopedPage?.rows[0]?.kind==='fo13-two-line')?readFo13RasterAttribution(Object.getOwnPropertyDescriptor(data,'fo13RasterAttribution')?.value):null;
      const fo17=safe.scopedPage?.rows.some(r=>r.kind==='fo17-compact');
      const fo17Meta=fo17?Object.freeze({fo17Compact:true,canonicalRows:Object.freeze(data.canonicalRows.map(r=>Object.freeze({...r}))),measuredPoints:Object.freeze(data.measuredPoints.slice()),sourceOmissionSHA:data.sourceOmissionSHA}):null;
      const protectedScope=safe.scopedPage?.rows[0]?.kind==='tel-composite'?Object.freeze(data.protectedScope.slice()):null;
      const telFit=protectedScope?Object.freeze(data.telFit.map(r=>Object.freeze({...r}))):null;
      try{
       if(await sha(snapshot)!==finalSha||progress&&!progress.current()||urlReceipt&&(!exactUrlWorkerReply(data,safe,nonce)||data.urlProof.rows.some((r,i)=>JSON.stringify(r.scope)!==JSON.stringify(urlReceipt.rows[i].scope)||JSON.stringify(r.protectedScope)!==JSON.stringify(urlReceipt.rows[i].protectedScope))||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       if(['fo13-two-line','fo13-page4'].includes(safe.scopedPage?.rows[0]?.kind)&&(!matchReply(data,safe,nonce)||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs)||priorFo13&&JSON.stringify(data.fo13Prior)!==JSON.stringify(priorFo13))){done(null);return;}
       if(fo17&&(!exactFo17CompactReply(data)||JSON.stringify(data.canonicalRows)!==JSON.stringify(fo17Meta.canonicalRows)||JSON.stringify(data.measuredPoints)!==JSON.stringify(fo17Meta.measuredPoints)||data.sourceOmissionSHA!==fo17Meta.sourceOmissionSHA||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       if(safe.scopedPage?.nativeFit&&(!nativeFit||!matchReply(data,safe,nonce)||JSON.stringify(data.nativeFitProof)!==JSON.stringify(nativeFit)||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       if(safe.scopedPage?.atomicPrimary&&(!atomicPrimary||!matchReply(data,safe,nonce)||JSON.stringify(data.atomicPrimaryProof)!==JSON.stringify(atomicPrimary)||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       if(safe.scopedPage?.rows?.[0]?.kind==='legacy-primary-multiline'&&(!primaryMulti||!matchReply(data,safe,nonce)||JSON.stringify(data.legacyPrimaryMultiProof)!==JSON.stringify(primaryMulti)||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       if(primarySingle&&(!matchReply(data,safe,nonce)||JSON.stringify(data.legacyPrimaryProof)!==JSON.stringify(primarySingle)||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       const currentRasterAttribution=fo13RasterAttribution&&JSON.stringify(readFo13RasterAttribution(Object.getOwnPropertyDescriptor(data,'fo13RasterAttribution')?.value))===JSON.stringify(fo13RasterAttribution)?fo13RasterAttribution:null;
       const receipt=Object.freeze({...(primaryMulti?{legacyPrimaryMultiProof:primaryMulti}:{}),...(primarySingle?{legacyPrimaryProof:primarySingle}:{}),...(nativeFit?{nativeFit:freezeDisjointFitProof(nativeFit)}:{}),...(atomicPrimary?{atomicPrimary:deepFreezeAtomicPrimary(atomicPrimary)}:{}),...(currentRasterAttribution?{fo13RasterAttribution:currentRasterAttribution}:{}),...(priorFo13?{fo13Prior:Object.freeze({ ...priorFo13,scopes:Object.freeze(priorFo13.scopes.map(r=>Object.freeze(r))),proofs:Object.freeze(priorFo13.proofs.map(q=>Object.freeze({scale:q.scale,removed:Object.freeze(q.removed),written:Object.freeze(q.written),finalDelta:Object.freeze(q.finalDelta)})))})}:{}),...(fo17Meta??{}),...(urlReceipt?{urlReceipt}:{}),sourceSha:safe.sourceSha,finalSha,pageNumber:safe.scopedPage?.pageNumber??safe.plan.pageNumber,version,...(scopes?{scopes}:{}),...(protectedScope?{composite:true,protectedScope,telFit}:{}),...(safe.scopedPage?.displayRotation!==undefined?{displayRotation:safe.scopedPage.displayRotation}:{}),
        proofs:Object.freeze(proofs),fractionalRequired:safe.fractionalPreview,read:()=>snapshot.slice()});
       verifiedWorkerReplies.add(receipt);
       if(fractional){
        verifiedFractionalWires.set(receipt,fractional);
        if(recipeKey&&matchesNativeReviewDeadline(signal,originRemaining))workerProofOrigins.set(receipt,
         Object.freeze({signal,remaining:originRemaining,renderer,version,recipeKey}));
       }
       done(receipt);
      }catch{done(null);}
     };
     receive.start();startupStage='worker-transport-held';
     phaseObservation=beginSingletonPhaseObservation(safe,nonce,version);
     worker.postMessage({...safe,kind:safe.scopedPage?'scoped-review':'review',nonce,replyPort:transfer,...(phaseObservation?{reviewedSingletonPhaseTrace:true}:{}),...(progress?{nativeReviewProgress:true}:{})},[transfer,safe.source.buffer,...(safe.contextualOriginal?[safe.contextualOriginal.buffer]:[]),...(safe.trailingUrlOriginal?[safe.trailingUrlOriginal.buffer]:[])]);
    }catch{finishSingleton(startupStage);}
   });
  }finally{busy=false;}
 };
 // Share the existing serialized worker slot, private channel and absolute
 // deadline. This is deliberately not a nativeWorkerReceipt / paint path.
 const rebindCompleteGroupSource=async(input,selectionCurrent=()=>true)=>{
  let signal,ownedBusy=false;
  try{
   if(busy||typeof start!=='function'||!integer(deadline,1,12_000)||!hash(version)||!globalThis.crypto?.subtle||typeof selectionCurrent!=='function')return null;
   const names=['source','wire','emphasis','revision','current'],fields={};
   if(!input||Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).some(k=>!names.includes(k)&&k!=='signal'))return null;
   for(const k of names){const d=Object.getOwnPropertyDescriptor(input,k);if(!d||!Object.hasOwn(d,'value'))return null;fields[k]=d.value;}
   const abortField=Object.getOwnPropertyDescriptor(input,'signal');if(abortField&&!Object.hasOwn(abortField,'value'))return null;signal=abortField?.value;
   const {source,emphasis,revision,current}=fields,wire=reviewedCompleteGroupSourceWire(fields.wire);
   if(!completeGroupSignalValid(signal)||typeof current!=='function'||!wire||wire.revision!==revision||dispatchedCompleteGroupEmphases.has(emphasis)||!exactGroup(prepareReviewedCompleteGroupSourceWire(emphasis,revision),wire))return null;
   const custody=captureReviewedCompleteGroupTransportSource(source);if(!custody)return null;
   let valid=true;const live=()=>{if(!valid)return false;try{
    const own=(k,v)=>{const d=Object.getOwnPropertyDescriptor(input,k);return d&&Object.hasOwn(d,'value')&&d.value===v;};
    return valid=completeGroupSignalValid(signal)&&selectionCurrent()===true&&current()===true&&Object.getPrototypeOf(input)===Object.prototype&&Reflect.ownKeys(input).length===names.length+(abortField?1:0)&&names.every(k=>own(k,fields[k]))&&(!abortField||own('signal',signal))&&custody.current()&&exactGroup(reviewedCompleteGroupSourceWire(fields.wire),wire)&&exactGroup(prepareReviewedCompleteGroupSourceWire(emphasis,revision),wire)&&completeGroupSignalValid(signal)&&valid;
   }catch{return valid=false;}};
   if(!live()||busy)return null;
   busy=true;ownedBusy=true;
   const sourceBytes=custody.read();if(!sourceBytes||await sha(sourceBytes)!==wire.edition||!live()||dispatchedCompleteGroupEmphases.has(emphasis))return null;
   dispatchedCompleteGroupEmphases.add(emphasis);
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
   return await new Promise(resolve=>{
    let worker,receive,transfer,timer,finished=false;
    const closeResources=()=>{
     const r=receive,t=transfer,w=worker;receive=transfer=worker=null;
     if(r){try{r.onmessage=null;}catch{}try{r.onmessageerror=null;}catch{}try{r.close();}catch{}}
     if(t&&t!==r)try{t.close();}catch{}
     if(w){try{w.onmessage=null;}catch{}try{w.onerror=null;}catch{}try{w.onmessageerror=null;}catch{}try{w.terminate();}catch{}}
    };
    const done=value=>{
     if(finished)return;finished=true;
     try{clearTimeout(timer);}catch{}
     if(signal!==undefined)try{groupRemoveAbort.call(signal,'abort',abort);}catch{}
     closeResources();resolve(value);
    };
    const abort=()=>{valid=false;done(null);};
    try{
     if(signal!==undefined)groupAddAbort.call(signal,'abort',abort,{once:true});
     if(!live()){abort();return;}
     timer=setTimeout(abort,deadline);
     worker=take();if(worker===nativePreviewWorkerStartFailed)worker=null;
     if(finished){closeResources();return;}if(!worker){abort();return;}
     const channel=newChannel();receive=channel.port1;transfer=channel.port2;
     if(finished){closeResources();return;}if(!receive||!transfer||receive===transfer){abort();return;}
     worker.onerror=worker.onmessageerror=receive.onmessageerror=abort;
     receive.onmessage=({data})=>{
      if(finished)return;
      const proof=readReviewedCompleteGroupTransportReply(data,{wire,nonce,version});
      if(!proof||!live()){abort();return;}
      const token=Object.freeze({});completeGroupWorkerReceipts.set(token,{wire:proof,current:live});
      done(readReviewedCompleteGroupWorkerReceipt(token)?token:null);
     };
     receive.start();if(!live()){abort();return;}
     worker.postMessage({kind:'reviewed-complete-group-source',version,nonce,source:sourceBytes,wire,replyPort:transfer},[sourceBytes.buffer,transfer]);
    }catch{abort();}
   });
  }catch{return null;}finally{if(ownedBusy)busy=false;}
 };
 return Object.assign(review,{prepare,discardPrepared,rebindCompleteGroupSource});
}
