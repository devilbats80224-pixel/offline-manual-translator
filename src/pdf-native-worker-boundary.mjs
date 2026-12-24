import {exactFo17CompactRequest,exactFo17CompactReply,fo17CompactRequestRows} from './public-fo17-compact-descriptor.mjs';
import {exactDualBomScopedRequest,exactDualBomScopes} from './public-dual-bom-descriptor.mjs';
import {exactTelCompositeRequest,telCompositeBytes,telCompositeProtectedNeighbor,telCompositeScopes,telCompositeWireCandidate,exactTelCompositeFit} from './public-tel-composite.mjs';
import {contextualSlotBinding} from './private-contextual-reviewed-batch.mjs';
import {liveNativeReviewDeadline,matchesNativeReviewDeadline} from './pdf-native-review-budget.mjs';
import {readScopedNativePlan} from './pdf-native-scoped-literals.mjs';
import {readVerifiedCleaningClause} from './verified-maintenance-phrases.mjs';

const scopedNoOpStages=new Set(['fo17-compact-worker','worker-request','source-page','source-layout-bind','typed-reading','source-omission','omission-source-seal','omission-source-resource','omission-source-resource-scope','omission-raw-slot-budget','omission-bounded-bom-atom-selection','omission-native-transcript','omission-native-transcript-unavailable','omission-preexisting-render-mode','omission-scope-outside-page','omission-raw-native-slot-count','omission-source-glyph-group','omission-source-neighbor-in-scope','omission-search-source-offset','omission-raw-slot-probe','omission-raw-slot-probe-unbound','omission-numeric-omission','omission-native-readback-drift','omission-native-omission-proved','omission-raster','visible-paint','visible-source-font-probe','visible-fit-floor','visible-tel-fit-scope','visible-tel-resource-closure','search-tel-resource-closure','visible-tel-member-admission','visible-tel-output-size','visible-tel-painter-exception','visible-ink-boundary','visible-ink-density','visible-encoding','search-layer','independent-reopen','native-readback','pixel-proof']);
const verifiedWorkerReplies=new WeakSet(),verifiedFractionalWires=new WeakMap(),workerProofOrigins=new WeakMap();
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
export function boundedScopedSaveWorkerRequest({source,sourceSha,contextualOriginal,contextualEdition,scopedPage,renderMode='standard',fractionalPreview=false}={},version){
 const composite=exactTelCompositeRequest({source,sourceSha,scopedPage,contextualOriginal,contextualEdition});
 if(composite){
  if(renderMode!=='standard'||fractionalPreview!==false||!hash(version)||!pdf(source,telCompositeBytes)||!box(scopedPage.view))return null;
  const row=telCompositeWireCandidate(scopedPage.rows[0]);if(!row)return null;
  return {source:source.slice(),sourceSha,version,renderMode,fractionalPreview,scopedPage:{pageNumber:1,view:scopedPage.view.slice(),displayRotation:0,rows:[row]}};
 }
 if(Array.isArray(scopedPage?.rows)&&scopedPage.rows.some(r=>r?.kind==='tel-composite'))return null;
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
  if(contextualOriginal!==undefined||contextualEdition!==undefined||!exactDualBomScopedRequest(sourceSha,scopedPage))return null;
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

function matchReply(data,request,nonce){
 if(request.scopedPage){
  const p=request.scopedPage,[x,y,X,Y]=p.view,composite=p.rows.length===1&&p.rows[0].kind==='tel-composite',scopeCount=composite?6:p.rows.length,fo17=p.rows.some(r=>r.kind==='fo17-compact');
  if(fo17?!exactFo17CompactReply(data):data?.fo17Compact!==undefined||data?.canonicalRows!==undefined||data?.measuredPoints!==undefined||data?.sourceOmissionSHA!==undefined)return false;
  const dense=(a,n)=>Array.isArray(a)&&a.length===n&&Array.from({length:n},(_,i)=>i).every(i=>Object.hasOwn(a,i));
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
  if(prepared&&performance.now()<prepared.expires){
   if(renew===true&&!prepared.renewed){
    prepared.renewed=true;clearTimeout(prepared.timer);
    const slot=prepared;slot.expires=performance.now()+prepareFor;
    slot.timer=setTimeout(()=>{if(prepared===slot)discardPrepared();},prepareFor);
   }
   return true;
  }
  discardPrepared();
  let worker;
  try{worker=start(true);}catch{return false;}
  if(!worker||worker===nativePreviewWorkerStartFailed)return false;
  const slot={worker,expires:performance.now()+prepareFor,renewed:renew===true};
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
  const reportScoped=code=>{if(input?.scopedPage&&typeof input.onStage==='function')try{input.onStage(code);}catch{}};
  const signal=input?.signal,originRemaining=liveNativeReviewDeadline(signal);
  if(signal?.aborted||busy||typeof start!=='function'||!integer(deadline,1,12_000)||!globalThis.crypto?.subtle)return null;
  let safe;try{safe=input?.scopedPage?boundedScopedSaveWorkerRequest(input,version):boundedNativeWorkerRequest(input,version);}catch{return null;}
  if(!safe){reportScoped('request-admission');return null;}
  // Keep the same-origin host renderer identity solely in the private client
  // closure; functions and deadlines are never posted to the Worker.
  const renderer=input.hostRenderer;
  const recipeKey=originRemaining&&safe.fractionalPreview&&typeof renderer==='function'?JSON.stringify([safe.plan,safe.allPageUnits]):null;
  busy=true;
  try{
   const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
   return await new Promise(resolve=>{
    let worker,receive,transfer,timer,finished=false,seen=false;
    const abort=()=>done(null);
    const done=value=>{
     if(finished)return;
     finished=true;clearTimeout(timer);
     signal?.removeEventListener('abort',abort);
     if(receive){receive.onmessage=receive.onmessageerror=null;try{receive.close();}catch{}}
     if(transfer)try{transfer.close();}catch{}
     if(worker){
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      try{worker.terminate();}catch{/* page route still proceeds old-safe */}
     }
     resolve(value);
    };
    timer=setTimeout(()=>{reportScoped('worker-timeout');done(null);},deadline);
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){done(null);return;}
    try{
     worker=take();
     if(worker===nativePreviewWorkerStartFailed){worker=null;done(nativePreviewWorkerStartFailed);return;}
     if(!worker){done(null);return;}
     const channel=newChannel();receive=channel.port1;transfer=channel.port2;
     if(!receive||!transfer||receive===transfer){done(null);return;}
     // PDF.js may send its own boot traffic on the Worker's default channel.
     // It never participates in the private per-job decision or integrity test.
     worker.onerror=worker.onmessageerror=()=>done(null);
     receive.onmessageerror=()=>done(null);
     receive.onmessage=async({data})=>{
      if(finished||seen)return;
      seen=true;
      if(!matchReply(data,safe,nonce)){
       const boundNoOp=safe.scopedPage&&data?.kind==='scoped-no-op'&&data.version===version&&data.nonce===nonce&&
        data.sourceSha===safe.sourceSha&&data.pageNumber===safe.scopedPage.pageNumber&&scopedNoOpStages.has(data.stage);
       reportScoped(boundNoOp?data.stage:'worker-reply-admission');done(null);return;
      }
      const snapshot=data.bytes.slice(),finalSha=data.finalSha;
      const fractional=safe.fractionalPreview?readFractionalReply(data.fractional,safe,finalSha):null;
      if(safe.fractionalPreview?!fractional:data.fractional!==undefined){done(null);return;}
      const proofs=safe.scopedPage?data.proofs.map(p=>Object.freeze({scale:p.scale,removed:Object.freeze(p.removed.slice()),
       written:Object.freeze(p.written.slice()),finalDelta:Object.freeze(p.finalDelta.slice())})):
       data.proofs.map(p=>Object.freeze({scale:p.scale,changed:p.changed}));
      const scopes=safe.scopedPage?Object.freeze(data.scopes.map(s=>Object.freeze(s.slice()))):null;
      const fo17=safe.scopedPage?.rows.some(r=>r.kind==='fo17-compact');
      const fo17Meta=fo17?Object.freeze({fo17Compact:true,canonicalRows:Object.freeze(data.canonicalRows.map(r=>Object.freeze({...r}))),measuredPoints:Object.freeze(data.measuredPoints.slice()),sourceOmissionSHA:data.sourceOmissionSHA}):null;
      const protectedScope=safe.scopedPage?.rows[0]?.kind==='tel-composite'?Object.freeze(data.protectedScope.slice()):null;
      const telFit=protectedScope?Object.freeze(data.telFit.map(r=>Object.freeze({...r}))):null;
      try{
       if(await sha(snapshot)!==finalSha){done(null);return;}
       if(fo17&&(!exactFo17CompactReply(data)||JSON.stringify(data.canonicalRows)!==JSON.stringify(fo17Meta.canonicalRows)||JSON.stringify(data.measuredPoints)!==JSON.stringify(fo17Meta.measuredPoints)||data.sourceOmissionSHA!==fo17Meta.sourceOmissionSHA||JSON.stringify(data.scopes)!==JSON.stringify(scopes)||JSON.stringify(data.proofs)!==JSON.stringify(proofs))){done(null);return;}
       const receipt=Object.freeze({...(fo17Meta??{}),sourceSha:safe.sourceSha,finalSha,pageNumber:safe.scopedPage?.pageNumber??safe.plan.pageNumber,version,...(scopes?{scopes}:{}),...(protectedScope?{composite:true,protectedScope,telFit}:{}),...(safe.scopedPage?.displayRotation!==undefined?{displayRotation:safe.scopedPage.displayRotation}:{}),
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
     receive.start();
     worker.postMessage({...safe,kind:safe.scopedPage?'scoped-review':'review',nonce,replyPort:transfer},[transfer,safe.source.buffer,...(safe.contextualOriginal?[safe.contextualOriginal.buffer]:[])]);
    }catch{done(null);}
   });
  }finally{busy=false;}
 };
 return Object.assign(review,{prepare,discardPrepared});
}
