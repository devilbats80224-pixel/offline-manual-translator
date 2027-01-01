import {reviewedGenericTileRefusalReason,reviewedGenericTileDrawStateCategory,reviewedGenericGroupBindingRefusalReasons} from './native-generic-target-tile.mjs';
// Candidate only. Exact reviewed committed reading, source omission and
// effective source style are prerequisites, not native placement permission.
// Existing strict uniform role and normal blue-SKU routes remain separate.
import {reviewedSingletonCarrierInputCurrent,reviewedSingletonJointCarrierInputCurrent,reviewedSingletonCarrierSource,reviewedSingletonCarrierDocument,prepareReviewedSingletonCarrierWire,proveReviewedSingletonRenderScale,independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
import {planReviewedRoleTargetFlow,proveNativeLogicalRoleCarrierSequence} from './native-logical-role-physical-candidate.mjs';
import {paintAppendOnlyNativeLogicalRoleCandidate,appendDisplayScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleCarrierPreservation,proveNativeMultiPageCarrierPreservation,proveNativeMultiPageOmissionPreservation,equalNativeOmittedPageContent,joinNativeMultiPageCarrierLayers} from './native-original-resource-preservation.mjs';
import {isNativeWorkerReceipt} from './pdf-native-worker-boundary.mjs';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from './pdf-native-display-replacement.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scales=Object.freeze([1,1.8,2.7,4,5]),candidates=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
export function reviewedSingletonNativeCarrierCurrent(candidate){
 const r=candidates.get(candidate);if(!r||!r.valid)return false;
 try{return r.valid=r.live()&&candidate.bytes instanceof Uint8Array&&Object.getPrototypeOf(candidate.bytes)===Uint8Array.prototype&&!['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(candidate.bytes,k))&&candidate.bytes.length===r.sealed.length&&Uint8Array.prototype.every.call(r.sealed,(v,i)=>candidate.bytes[i]===v);}
 catch{return r.valid=false;}
}
// This is only the exact candidate bytes and held proof; not a normal host
// worker receipt, ordinary translation or a permission to paint/Save.
export function readReviewedSingletonNativeCarrier(candidate){
 if(!reviewedSingletonNativeCarrierCurrent(candidate))return null;
 return {bytes:candidate.bytes.slice(),binding:candidate.binding};
}
export async function prepareReviewedSingletonNativeCarrier(options={}){
 return prepareCarrier(options,false);
}
// Worker proves all five outline scales. This cannot be accepted or
// painted without the separate host default proof of the same bytes.
export async function prepareReviewedSingletonWorkerCarrier(options={}){
 return prepareCarrier(options,true);
}
async function prepareCarrier({input,source,open,createCanvas,signal,onStage,prepareDefaultFonts}={},workerOnly){
 source??=reviewedSingletonCarrierSource(input);
 const stage=s=>{try{onStage?.(s);}catch{}},single=reviewedSingletonCarrierInputCurrent(input,source),joint=!single&&reviewedSingletonJointCarrierInputCurrent(input,source),live=()=>!signal?.aborted&&(single?reviewedSingletonCarrierInputCurrent(input,source):joint&&reviewedSingletonJointCarrierInputCurrent(input,source));
 try{
  if(typeof open!=='function'||typeof createCanvas!=='function'||!workerOnly&&typeof prepareDefaultFonts!=='function'||!live())return null;
  const plan=single?input.plan:input,groups=single?[{ordinal:plan.members[0],target:input.target,lines:plan.lines,scopes:plan.scopes,style:input.style}]:input.groups;
  if(single&&(input.style.sourcePlanSHA!==plan.omitted.binding.sha||plan.members.length!==1||plan.protectedConflicts.length)||groups.some(g=>g.style.effectiveStyle!=='regular-sans-black'||g.style.completeGlyphIdentity!==false||g.style.paintAuthority!==false))return null;
  const pageNumber=plan.page,clean=plan.omitted.bytes,sourceSha=plan.edition,cleanSha=plan.omitted.binding.sha;
  if(await hash(source)!==sourceSha||await hash(clean)!==cleanSha||!live())return null;
  stage('target-fit');let c,flow;
  try{
   c=createCanvas(8,8);const ctx=c.getContext('2d');
   const rows=groups.map(g=>({ordinal:g.ordinal,target:g.target,lines:g.lines.map((l,i)=>({scope:g.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))}));
   flow=planReviewedRoleTargetFlow(rows,(text,size,traits)=>{
    if(traits.bold||traits.italic)return null;
    ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(c)c.width=c.height=1;}
  if(!flow||groups.some(g=>flow.rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)||!live())return null;
  stage('visible');const visible=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:cleanSha,pageNumber,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});
  if(!visible||visible.rows.length!==flow.rows.length||!live())return null;
  stage('carrier');const visibleSHA=await hash(visible.visiblePdf);if(!live())return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:visible.visiblePdf,visibleSha:visibleSHA,pageNumber,displayRotation:0,rows:visible.rows,signal});
  if(!final||!live())return null;
  stage('graph-visible');const visibleGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:visible.visiblePdf,selectedPage:pageNumber,current:live});
  if(!visibleGraph||visibleGraph.candidateSHA!==visibleSHA||!live())return null;
  stage('graph-carrier');const finalGraph=await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate:final,selectedPage:pageNumber,current:live});
  if(!finalGraph||!live())return null;
  const finalSha=await hash(final),targetSHAs=await Promise.all(groups.map(g=>hash(new TextEncoder().encode(g.target))));
  if(finalGraph.candidateSHA!==finalSha||new Set([sourceSha,cleanSha,visibleSHA,finalSha]).size!==4||!live())return null;
  // Full independent role comparison one scale at a time, not reused
  // mutable pixels; legacy default/outline comparison remains mandatory.
  const proofs=[],frames=new WeakSet(),buffers=new WeakSet();
  for(const [mode,disableFontFace] of workerOnly?[['outline',true]]:[['default',false],['outline',true]]){
   for(const scale of scales){
    if(!live())return null;
    const prefix='independent-'+mode+'-'+String(scale).replace('.','-');
    const opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
    const read=async(data,role)=>{
     stage(prefix+'-'+role);
     const prep=disableFontFace?undefined:async page=>prepareDefaultFonts(page,reason=>stage(prefix+'-'+role+'-'+reason));
     const observed=await readReviewedSingletonPageAtScale(opener,data,pageNumber,createCanvas,signal,scale,s=>stage(prefix+'-'+role+'-'+s),prep);
     return live()?observed:null;
    };
    const a=await read(source,'original');if(!a)return null;
    const b=await read(clean,'clean');if(!b)return null;
    const v=await read(visible.visiblePdf,'visible');if(!v)return null;
    const f=await read(final,'carrier');if(!f)return null;
    stage(prefix+'-native');
    if(a.rotation!==0||[b,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||!proveNativeLogicalRoleCarrierSequence(b,v,f,visible.rows,r=>stage(prefix+'-'+r)))return null;
    const all=[a,b,v,f].flatMap(r=>r.renders);if(all.length!==4||!independentNativeParagraphFrames(all))return null;
    for(const frame of all){if(frames.has(frame)||buffers.has(frame.pixels.buffer))return null;frames.add(frame);buffers.add(frame.pixels.buffer);}
    stage(prefix+'-pixels');const proof=proveReviewedSingletonRenderScale({original:all[0],clean:all[1],expected:all[2],candidate:all[3],scopes:flow.slots.map(s=>s.scope),used:flow.slots.map(s=>s.used),protectedSource:plan.protectedSource},scale,reason=>stage(prefix+'-pixel-'+reason));
    if(!proof||!live())return null;
    proofs.push({mode,scale,...proof});
   }
  }
  if(proofs.length!==(workerOnly?5:10)||await hash(final)!==finalSha||!live())return null;
  // Held until a separate normal host/Save proof has consumed the exact
  // candidate; no automatic learning, ordinary row put or export here.
  if(workerOnly)return {bytes:final,clean:clean.slice(),visible:visible.visiblePdf.slice(),binding:freeze({sourceSha,cleanSha,visibleSHA,finalSha,...(single?{targetSHA:targetSHAs[0],ordinal:groups[0].ordinal}:{targetSHAs,ordinals:groups.map(g=>g.ordinal)}),pageNumber,scopes:flow.slots.map(s=>s.scope.slice()),used:flow.slots.map(s=>s.used),proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-default'})};
  const candidate=freeze({bytes:final,binding:{sourceSha,cleanSha,visibleSHA,finalSha,...(single?{targetSHA:targetSHAs[0],ordinal:groups[0].ordinal}:{targetSHAs,ordinals:groups.map(g=>g.ordinal)}),pageNumber,scopes:flow.slots.map(s=>s.scope.slice()),used:flow.slots.map(s=>s.used),proofs,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held-until-host-save'}});
  candidates.set(candidate,{sealed:final.slice(),live,valid:true});return reviewedSingletonNativeCarrierCurrent(candidate)?candidate:null;
 }catch{return null;}
}

const hostProofs=new WeakMap(),hostDispatches=new WeakMap(),latestHostDispatches=new WeakMap(),consumedWorkerReceipts=new WeakSet();
export function beginReviewedSingletonHostDispatch(input,source,revision,current=()=>true){
 try{
  if(typeof current!=='function'||current()!==true)return null;
  const wire=prepareReviewedSingletonCarrierWire(input,source,revision);if(!wire)return null;
  const previous=latestHostDispatches.get(input),prior=previous&&hostDispatches.get(previous);
  if(prior&&revision<=prior.wire.nativeSingleton.revision)return null;
  const token=Object.freeze({wire,sourceOnly:true,paintAuthority:false});
  if(current()!==true)return null;hostDispatches.set(token,{input,source,wire,used:false,current});latestHostDispatches.set(input,token);return token;
 }catch{return null;}
}
export function reviewedSingletonHostCurrent(result){
 const r=hostProofs.get(result);if(!r||!r.valid)return false;
 try{return r.valid=r.live();}catch{return r.valid=false;}
}
// The host independently makes expected target ink from its own current
// exact approved reading and font measurement, then checks the same worker
// clean/visible/final bytes at all five normal default-renderer scales.
// No worker proof alone grants this role.
export async function verifyReviewedSingletonHostCarrier({dispatch,input,source,receipt,open,createCanvas,signal,onStage,retainLayers=false}={}){
 const stage=s=>{try{onStage?.(s);}catch{}},single=reviewedSingletonCarrierInputCurrent(input,source),joint=!single&&reviewedSingletonJointCarrierInputCurrent(input,source),live=()=>!signal?.aborted&&latestHostDispatches.get(input)===dispatch&&hostDispatches.get(dispatch)?.current()===true&&(single?reviewedSingletonCarrierInputCurrent(input,source):joint&&reviewedSingletonJointCarrierInputCurrent(input,source));
 try{
  const bound=hostDispatches.get(dispatch);
  if(!bound||bound.used||bound.input!==input||bound.source!==source||!live()||typeof open!=='function'||typeof createCanvas!=='function'||!isNativeWorkerReceipt(receipt)||!receipt.nativeSingleton||!receipt.nativeSingletonIntent||typeof receipt.readSingletonLayers!=='function'||consumedWorkerReceipts.has(receipt))return null;
  const intent=prepareReviewedSingletonCarrierWire(input,source,bound.wire.nativeSingleton.revision),b=receipt.nativeSingleton;
  if(!intent||!same(intent,bound.wire)||!same(intent,receipt.nativeSingletonIntent)||b.physicalAcceptance!=='held-until-host-default'||b.paintAuthority!==false)return null;
  // One exact dispatch/receipt, consumed before any host renderer await;
  // a failed or stale proof cannot be replayed into another generation.
  bound.used=true;consumedWorkerReceipts.add(receipt);
  const plan=single?input.plan:input,groups=single?[{ordinal:plan.members[0],target:input.target,lines:plan.lines,scopes:plan.scopes}]:input.groups;
  const {clean,visible}=receipt.readSingletonLayers(),final=receipt.read(),pageNumber=plan.page;
  if(await hash(source)!==plan.edition||await hash(clean)!==plan.omitted.binding.sha||await hash(visible)!==b.visibleSHA||await hash(final)!==receipt.finalSha||!live())return null;
  stage('host-target-fit');let c,flow;
  try{
   c=createCanvas(8,8);const ctx=c.getContext('2d');
   flow=planReviewedRoleTargetFlow(groups.map(g=>({ordinal:g.ordinal,target:g.target,lines:g.lines.map((l,i)=>({scope:g.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))})),(text,size,traits)=>{
    if(traits.bold||traits.italic)return null;ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;
    return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};
   });
  }finally{if(c)c.width=c.height=1;}
  if(!flow||!same(flow.slots.map(s=>s.scope),b.scopes)||!same(flow.slots.map(s=>s.used),b.used)||groups.some(g=>flow.rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)||!live())return null;
  stage('host-expected-visible');
  const expected=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:plan.omitted.bytes,omissionSha:b.cleanSha,pageNumber,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});if(!expected||!live())return null;
  for(const [role,bytes,sha] of [['visible',visible,b.visibleSHA],['final',final,b.finalSha]]){
   stage('host-graph-'+role);
   const graph=await proveNativeLogicalRoleCarrierPreservation({clean:plan.omitted.bytes,cleanSha:b.cleanSha,candidate:bytes,selectedPage:pageNumber,current:live});
   if(!graph||graph.candidateSHA!==sha||!live())return null;
  }
  let preview=null;const proofs=[],seen=new WeakSet(),buffers=new WeakSet(),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  for(const scale of scales){
   if(!live())return null;const prefix='host-default-'+String(scale).replace('.','-');
   const read=async(data,role)=>{stage(prefix+'-'+role);const result=await readReviewedSingletonHostPageAtScale(opener,data,pageNumber,createCanvas,signal,scale,s=>stage(prefix+'-'+role+'-'+s));return live()?result:null;};
   const a=await read(source,'original');if(!a)return null;const cl=await read(clean,'clean');if(!cl)return null;
   const e=await read(expected.visiblePdf,'expected');if(!e)return null;const v=await read(visible,'visible');if(!v)return null;const f=await read(final,'final');if(!f)return null;
   if(a.rotation!==0||[cl,e,v,f].some(x=>x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||!proveNativeLogicalRoleCarrierSequence(cl,v,f,expected.rows,r=>stage(prefix+'-'+r)))return null;
   const all=[a,cl,e,v,f].flatMap(x=>x.renders);if(all.length!==5||!independentNativeParagraphFrames(all))return null;
   for(const frame of all){if(seen.has(frame)||buffers.has(frame.pixels.buffer))return null;seen.add(frame);buffers.add(frame.pixels.buffer);}
   // Worker visible cannot hide a different intermediate from the final.
   if(all[3].w!==all[4].w||all[3].h!==all[4].h||all[3].pixels.some((x,i)=>x!==all[4].pixels[i]))return null;
   const proof=proveReviewedSingletonRenderScale({original:all[0],clean:all[1],expected:all[2],candidate:all[4],scopes:b.scopes,used:b.used,protectedSource:plan.protectedSource},scale,r=>stage(prefix+'-pixel-'+r));if(!proof||!live())return null;
   if(scale===1){preview={pages:a.pages,searchText:f.rawItems.map(item=>item[0]).join(''),w:all[0].w,h:all[0].h,original:await hash(all[0].pixels),final:await hash(all[4].pixels)};if(!live())return null;}
   proofs.push({mode:'default',scale,...proof});
  }
  if(proofs.length!==5||!preview||await hash(final)!==receipt.finalSha||!live())return null;
  const sealed=final.slice(),result=Object.freeze({binding:freeze({...b,hostProofs:proofs,physicalAcceptance:'host-default-proved'}),read:()=>sealed.slice(),rows:freeze(groups.flatMap(g=>g.scopes.map((scope,line)=>({ordinal:g.ordinal,line,scope:scope.slice(),translation:g.target}))))});
  hostProofs.set(result,{live,valid:true,preview,doc:reviewedSingletonCarrierDocument(input,source),...(retainLayers===true?{source,input,clean:clean.slice(),visible:visible.slice()}: {})});return reviewedSingletonHostCurrent(result)?result:null;
 }catch{return null;}
}

// The actual visible scale-one canvases must be the exact previously
// independently rendered default frames; source-only omitted slots do not
// borrow a target-paint claim from adjacent filled slots.
export async function reviewedSingletonHostPreviewMatches(host,before,after){
 try{
  const r=hostProofs.get(host),p=r?.preview;if(!p||!reviewedSingletonHostCurrent(host)||before===after||before.width!==p.w||after.width!==p.w||before.height!==p.h||after.height!==p.h)return false;
  const read=c=>{const ctx=c.getContext('2d',{willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();if(attrs?.alpha!==true||attrs.colorSpace!=='srgb')throw Error('host-preview-raster-context');return ctx.getImageData(0,0,p.w,p.h).data;};
  const a=read(before),b=read(after);
  if(a.length!==p.w*p.h*4||b.length!==a.length||a.buffer===b.buffer)return false;
  return await hash(a)===p.original&&await hash(b)===p.final&&reviewedSingletonHostCurrent(host)&&await hash(read(before))===p.original&&await hash(read(after))===p.final&&reviewedSingletonHostCurrent(host);
 }catch{return false;}
}

// Final native artifact, not a visual-only draft. The host has already
// independently reopened these exact output bytes, checked the complete
// native target carrier sequence, original resource graph and five default
// render scales. No raster stamp or changed source may inherit this proof.
const finalSingletonPreviews=new WeakMap();
export async function sealReviewedSingletonFinalPreview({host,doc,before,after,layout,current}={}){
 try{
  const r=hostProofs.get(host),b=host?.binding;
  if(!r||r.doc!==doc||doc?.sections?.length!==1||doc.sections[0]?.p!==1||r.preview?.pages!==1||doc.fileDigest!==b?.sourceSha||b.pageNumber!==1||b.physicalAcceptance!=='host-default-proved'||!reviewedSingletonHostCurrent(host)||typeof current!=='function'||!current()||
    !Array.isArray(layout)||!layout.some(x=>x.state==='adjusted'&&x.kind==='native-searchable-reviewed-singleton')||layout.some(x=>x.state!=='diagnostic'&&(x.state!=='adjusted'||x.kind!=='native-searchable-reviewed-singleton'||x.previewOnly===true||x.saveVerified===false)))return null;
  const bytes=host.read();
  if(await hash(bytes)!==b.finalSha||!current()||!await reviewedSingletonHostPreviewMatches(host,before,after)||!current()||!reviewedSingletonHostCurrent(host))return null;
  const exported=structuredClone(layout).map(x=>x.kind==='native-reviewed-singleton-boundary'?{...x,stage:'save-reopen-proved',reusedExactPreviewArtifact:true}:x);
  const token=Object.freeze({});finalSingletonPreviews.set(token,{doc,sourceSHA:b.sourceSha,finalSHA:b.finalSha,blob:new Blob([bytes],{type:'application/pdf'}),searchText:r.preview.searchText,layout:freeze(exported)});
  return token;
 }catch{return null;}
}
// Read only through the exact source document; the caller must additionally
// keep the independent full document generation current through Save.
export function readReviewedSingletonFinalPreview(token,doc){
 const r=finalSingletonPreviews.get(token);
 if(!r||r.doc!==doc||doc.fileDigest!==r.sourceSHA||doc.sections?.length!==1)return null;
 return Object.freeze({blob:r.blob,sourceSHA:r.sourceSHA,finalSHA:r.finalSHA,searchText:r.searchText,layout:r.layout,overflow:Object.freeze([]),laidOutPages:1});
}

// Re-open the actual output, not just the prior worker carrier. If another
// page was changed or an append is not structurally proved, this transaction
// stays held and normal independent output is retained. Generic stamped
// regions never grant permission to touch any selected source scope.
// A closed first-refusal report is observation only. It cannot admit an
// output, disclose PDF object IDs/geometry, or trigger another proof pass.
// Passive diagnosis of the original reviewed composition attempt only.
// Normal fallback, a second attempt, and arbitrary data cannot overwrite it.
const singletonCompositionPlans=new Set(['generic-not-applicable','generic-worker-join-held','generic-artwork-held','generic-mode-held','generic-source-held','generic-vector-held','generic-plan-ready','generic-current-held','generic-preview-held','generic-document-bind-held']);
const singletonCompositionStages=new Set(['composition-entered','generic-plan-entered','generic-vector-source','generic-document-bind','generic-document-bind-held','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held','generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held','generic-stamp-collector-stage-held','generic-stamp-owner-finish-held','generic-stamp-protected-overlap-held','generic-stamp-exception-held','generic-finalize-entered','generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered','composition-legacy-document','composition-legacy-page','composition-output']);
// Closed hash-only identity for the first actual rejected tile. No raw PDF
// text/geometry or arbitrary callback values enter the transport.
function reviewedGenericTilePixelDiagnosticValue(value){
 try{
  const names=['backingPixels','targetPixels','alphaPixels','outsideExpectedInk','maxChannelDelta','first'],drawState=!!value&&Object.hasOwn(value,'drawState');
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Reflect.ownKeys(value).length!==names.length+(drawState?1:0))return null;
  const d=Object.fromEntries(names.map(k=>[k,Object.getOwnPropertyDescriptor(value,k)?.value]));
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  if(!(d.backingPixels===null||count(d.backingPixels))||!count(d.targetPixels)||d.targetPixels===0||!count(d.alphaPixels)||d.alphaPixels>d.targetPixels||!count(d.outsideExpectedInk)||d.outsideExpectedInk>d.targetPixels||!Number.isSafeInteger(d.maxChannelDelta)||d.maxChannelDelta<1||d.maxChannelDelta>255)return null;
  const first=d.backingPixels===null?'backing-unobserved':d.backingPixels?'backing':'target-glyph-or-state';
  if(d.first!==first)return null;
  if(drawState){const state=reviewedGenericTileDrawStateCategory(Object.getOwnPropertyDescriptor(value,'drawState')?.value);if(!state||first!=='target-glyph-or-state')return null;d.drawState=state;}
  return Object.freeze(d);
 }catch{return null;}
}
function reviewedGenericTileDiagnostic(detail){
 try{
  const names=['page','ordinal','tile','sourceSHA','targetSHA','reason'],keys=detail&&Reflect.ownKeys(detail),pixel=keys?.includes('pixelDiagnostic');
  if(!detail||Object.getPrototypeOf(detail)!==Object.prototype||keys.length!==names.length+(pixel?1:0))return null;
  const d=Object.fromEntries(names.map(k=>[k,Object.getOwnPropertyDescriptor(detail,k)?.value]));
  if(!(Number.isSafeInteger(d.page)&&d.page>0&&d.page<=10000&&Number.isSafeInteger(d.ordinal)&&d.ordinal>=0&&d.ordinal<=1023&&Number.isSafeInteger(d.tile)&&d.tile>=0&&d.tile<24&&[d.sourceSHA,d.targetSHA].every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/u.test(h))&&reviewedGenericTileRefusalReason(d.reason)))return null;
  if(!pixel)return Object.freeze(d);
  const pixelDiagnostic=d.reason==='target-pixels'&&reviewedGenericTilePixelDiagnosticValue(Object.getOwnPropertyDescriptor(detail,'pixelDiagnostic')?.value);
  return pixelDiagnostic?Object.freeze({...d,pixelDiagnostic}):null;
 }catch{return null;}
}
const genericGroupRefusalReasons=new Set(['vector-source','compact-target','expanded-target','emphasis-owner','draw-owner-count','binding-unproved',...reviewedGenericGroupBindingRefusalReasons]);
export function reviewedGenericGroupRefusalReason(value){return genericGroupRefusalReasons.has(value)?value:null;}
export function reviewedSingletonCompositionDiagnostic(stage,detail){
 try{
  if(stage!=='composition-held'||!detail||Object.getPrototypeOf(detail)!==Object.prototype||![2,3].includes(Reflect.ownKeys(detail).length))return null;
  const plan=Object.getOwnPropertyDescriptor(detail,'plan')?.value,last=Object.getOwnPropertyDescriptor(detail,'stage')?.value;
  if(!(plan===null||singletonCompositionPlans.has(plan))||!singletonCompositionStages.has(last))return null;
  if(Reflect.ownKeys(detail).length===2)return Object.freeze({plan,stage:last});
  const groupReason=last==='generic-stamp-group-held'&&plan==='generic-plan-ready'&&reviewedGenericGroupRefusalReason(Object.getOwnPropertyDescriptor(detail,'groupReason')?.value);
  if(groupReason)return Object.freeze({plan,stage:last,groupReason});
  const tile=last==='generic-stamp-tile-proof-held'&&plan==='generic-plan-ready'&&reviewedGenericTileDiagnostic(Object.getOwnPropertyDescriptor(detail,'tile')?.value);
  return tile?Object.freeze({plan,stage:last,tile}):null;
 }catch{return null;}
}
export function createReviewedSingletonCompositionTrace(){
 let started=false,sealed=false,plan=null,stage=null,tile=null,groupReason=null;
 return Object.freeze({begin(){if(started||sealed)return null;started=true;stage='composition-entered';return Object.freeze({plan(value){if(!sealed&&singletonCompositionPlans.has(value))plan=value;},stage(value,detail){if(!sealed&&singletonCompositionStages.has(value)&&!(stage?.startsWith('generic-stamp-')&&stage.endsWith('-held'))){stage=value;groupReason=value==='generic-stamp-group-held'&&plan==='generic-plan-ready'?reviewedGenericGroupRefusalReason(detail):null;tile=value==='generic-stamp-tile-proof-held'&&plan==='generic-plan-ready'?reviewedGenericTileDiagnostic(detail):null;}}});},seal(){sealed=true;},read(boundary){return started&&sealed?reviewedSingletonCompositionDiagnostic(boundary,{plan,stage,...(tile&&plan==='generic-plan-ready'?{tile}: {}),...(groupReason&&plan==='generic-plan-ready'?{groupReason}:{})}):null;}});
}
const reopenStages=new Set(['source-current','input-bound','candidate-digest','graph-source-current','graph-nonselected-page','graph-selected-page','graph-original-object','graph-page-tree','graph-resource','graph-content-prefix','graph-closure','graph-bound','graph-exception','graph-readback','stamp-geometry','stamp-overlap','reopen-read','reopen-geometry','reopen-native','reopen-frames','pixel-shape','pixel-geometry','pixel-alpha','pixel-protected','pixel-exterior','final-current','exception']);
export const reviewedSingletonReopenDiagnosticStage=stage=>reopenStages.has(stage)?stage:null;
const reopenBoundReasons=new Set(['input-bound','object-inventory','preservation-bound','append-bound','stream-bound','missing-ref','unknown-object-type','direct-cycle']);
const reopenInventoryKinds=new Set(['source','output'].flatMap(side=>['page-or-encryption-bound','object-count-or-budget','duplicate-page-ref','selected-content-bound','other-content-bound','shared-content-ref','shared-content-container'].map(kind=>side+'-'+kind)));
export function reviewedSingletonReopenBoundDiagnostic(detail){
 try{
  const names=['reason','candidateBytes','outputBytes','stampCount'];
  if(!detail)return null;
  if(Object.hasOwn(detail,'inventoryKind'))names.push('inventoryKind');
  if(Reflect.ownKeys(detail).length!==names.length)return null;
  const values=Object.fromEntries(names.map(k=>[k,Object.getOwnPropertyDescriptor(detail,k)?.value]));
  if(!reopenBoundReasons.has(values.reason)||!['candidateBytes','outputBytes'].every(k=>Number.isSafeInteger(values[k])&&values[k]>=0&&values[k]<=250_000_000)||!Number.isSafeInteger(values.stampCount)||values.stampCount<0||values.stampCount>512)return null;
  if(names.includes('inventoryKind')&&(values.reason!=='object-inventory'||!reopenInventoryKinds.has(values.inventoryKind)))return null;
  return Object.freeze(values);
 }catch{return null;}
}

export function reviewedSingletonReopenGraphStage(reason,kind){
 if(reason==='source-current')return 'graph-source-current';
 if(reason==='selected-page-metadata')return 'graph-selected-page';
 if(reason==='original-object-changed')return kind==='nonselected-page'?'graph-nonselected-page':'graph-original-object';
 if(reason==='page-tree-or-trailer')return 'graph-page-tree';
 if(reason==='content-prefix')return 'graph-content-prefix';
 if(['resource-dictionary','old-resource-missing','old-resource-changed','foreign-resource','resource-not-fresh'].includes(reason))return 'graph-resource';
 if(reason==='unreachable-append')return 'graph-closure';
 if(reopenBoundReasons.has(reason))return 'graph-bound';
 return 'graph-exception';
}
export async function verifyReviewedSingletonComposedSave({host,output,stampedScopes,open,createCanvas,signal,current=()=>false,onRefusal}={}){
 const hold=(s,bound)=>{try{onRefusal?.(reviewedSingletonReopenDiagnosticStage(s),s==='graph-bound'?reviewedSingletonReopenBoundDiagnostic(bound):null);}catch{}return false;};
 try{
  const live=()=>!signal?.aborted&&current()===true&&reviewedSingletonHostCurrent(host);
  if(!live())return hold('source-current');
  if(!(output instanceof Uint8Array)||!Array.isArray(stampedScopes)||stampedScopes.length>512||typeof open!=='function'||typeof createCanvas!=='function')return hold('input-bound');
  const candidate=host.read(),b=host.binding,page=b.pageNumber,sha=await hash(output);
  if(!live())return hold('source-current');
  if(await hash(candidate)!==b.finalSha)return hold('candidate-digest');
  if(sha!==b.finalSha){
   let reason='graph-exception',bound=null;
   const graph=await proveNativeLogicalRoleCarrierPreservation({clean:candidate,cleanSha:b.finalSha,candidate:output,selectedPage:page,current:live,onRefusal:(s,kind)=>{reason=reviewedSingletonReopenGraphStage(s,kind);if(reason==='graph-bound')bound={reason:s,candidateBytes:candidate.length,outputBytes:output.length,stampCount:stampedScopes.length,...(s==='object-inventory'&&typeof kind==='string'?{inventoryKind:kind}:{})};}});
   if(!graph)return hold(reason,bound);
   if(graph.candidateSHA!==sha)return hold('graph-readback');
   if(!live())return hold('source-current');
  }
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,z)=>a[0]<z[2]&&a[2]>z[0]&&a[1]<z[3]&&a[3]>z[1];
  const stamps=stampedScopes.map(q=>q.slice()),protectedScopes=b.scopes;
  if(!stamps.every(valid))return hold('stamp-geometry');
  if(stamps.some(q=>protectedScopes.some(s=>overlap(q,s))))return hold('stamp-overlap');
  const opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  for(const scale of scales){
   const a=await readReviewedSingletonHostPageAtScale(opener,candidate,page,createCanvas,signal,scale),z=await readReviewedSingletonHostPageAtScale(opener,output,page,createCanvas,signal,scale);
   if(!live())return hold('source-current');
   if(!a||!z)return hold('reopen-read');
   if(a.pages!==z.pages||a.rotation!==0||z.rotation!==0||!same(a.view,z.view))return hold('reopen-geometry');
   if(!same(a.nativeItems,z.nativeItems)||!same(a.rawItems,z.rawItems))return hold('reopen-native');
   const frames=[...a.renders,...z.renders];if(frames.length!==2||!independentNativeParagraphFrames(frames))return hold('reopen-frames');
   let reason='pixel-shape';if(!reviewedSingletonComposedPixels(frames[0],frames[1],protectedScopes,stamps,s=>{reason=s;}))return hold(reason);
  }
  return live()&&same(stamps,stampedScopes)&&await hash(output)===sha&&live()||hold('final-current');
 }catch{return hold('exception');}
}


// A separately reusable final-output pixel predicate. The caller must have
// branded source/candidate, current geometry and committed owner stamps; no
// supplied synthetic frames alone can admit a PDF.
export function reviewedSingletonComposedPixels(x,y,protectedScopes,stamps,onRefusal){
 const hold=s=>{try{onRefusal?.(s);}catch{}return false;};
 try{
  if(!independentNativeParagraphFrames([x,y])||!Number.isSafeInteger(x.w)||!Number.isSafeInteger(x.h)||x.w<1||x.h<1||!Number.isSafeInteger(x.w*x.h*4)||x.w!==y.w||x.h!==y.h||x.pixels.length!==x.w*x.h*4||x.pixels.length!==y.pixels.length)return hold('pixel-shape');
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
  if(!Array.isArray(protectedScopes)||!protectedScopes.length||!protectedScopes.every(valid)||!Array.isArray(stamps)||stamps.length>512||!stamps.every(valid))return hold('pixel-geometry');
  const project=(q,halo=0)=>{const [l,t]=x.point(q[0],q[3]),[r,d]=x.point(q[2],q[1]);return [Math.floor(l)-halo,Math.floor(t)-halo,Math.ceil(r)+halo,Math.ceil(d)+halo];};
  const protectedPixels=protectedScopes.map(q=>project(q,1)),allowed=stamps.map(q=>project(q)),inside=(q,i,j)=>q[0]<=i&&i<q[2]&&q[1]<=j&&j<q[3];
  if(!protectedPixels.every(valid)||allowed.some(q=>!valid(q)||q[0]<0||q[1]<0||q[2]>x.w||q[3]>x.h))return hold('pixel-geometry');
  for(let i=0;i<x.pixels.length;i+=4){
   if(x.pixels[i+3]!==255||y.pixels[i+3]!==255)return hold('pixel-alpha');
   if(x.pixels[i]===y.pixels[i]&&x.pixels[i+1]===y.pixels[i+1]&&x.pixels[i+2]===y.pixels[i+2])continue;
   const cx=i/4%x.w,cy=Math.floor(i/4/x.w);
   if(protectedPixels.some(q=>inside(q,cx,cy)))return hold('pixel-protected');
   if(!allowed.some(q=>inside(q,cx,cy)))return hold('pixel-exterior');
  }
  return true;
 }catch{return hold('pixel-shape');}
}

// Whole-document diagnostic: exact private committed per-page singleton/joint
// proofs, exact clean omission content per page, then independent expected ink
// and all original five scales in both rendering modes. This is not a worker
// receipt or a host grant; ordinary Save remains unchanged.
export async function proveReviewedMultiPageCarrier({inputs,source,clean,visible,final,open,createCanvas,prepareDefaultFonts,signal}={}){
 try{
  if(!Array.isArray(inputs)||Object.getPrototypeOf(inputs)!==Array.prototype||inputs.length<2||inputs.length>24||Reflect.ownKeys(inputs).length!==inputs.length+1||typeof open!=='function'||typeof createCanvas!=='function'||typeof prepareDefaultFonts!=='function')return null;
  const readInputs=()=>Array.from({length:inputs.length},(_,i)=>Object.getOwnPropertyDescriptor(inputs,String(i))?.value),records=readInputs();
  if(records.some(x=>!x||reviewedSingletonCarrierSource(x)!==source))return null;
  const plans=records.map(input=>{const single=reviewedSingletonCarrierInputCurrent(input,source),plan=single?input.plan:input,groups=single?[{ordinal:plan.members[0],target:input.target,lines:plan.lines,scopes:plan.scopes,style:input.style}]:input.groups;return {input,plan,groups};});
  const pages=plans.map(x=>x.plan.page),sourceSha=plans[0].plan.edition;
  if(pages.some((p,i)=>i&&p<=pages[i-1])||plans.some(x=>x.plan.edition!==sourceSha||x.groups.some(g=>g.style.effectiveStyle!=='regular-sans-black'||g.style.completeGlyphIdentity!==false||g.style.paintAuthority!==false)))return null;
  const bytes=[source,clean,visible,final];if(bytes.some(b=>!(b instanceof Uint8Array)||Object.getPrototypeOf(b)!==Uint8Array.prototype||!(b.buffer instanceof ArrayBuffer)||b.buffer.resizable===true||['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(b,k)))||new Set(bytes.map(b=>b.buffer)).size!==4)return null;
  const seals=bytes.map(b=>b.slice());let valid=true;
  const live=()=>{try{return valid=valid&&!signal?.aborted&&Reflect.ownKeys(inputs).length===records.length+1&&readInputs().every((x,i)=>x===records[i])&&inputs.length===records.length&&records.every(x=>reviewedSingletonCarrierSource(x)===source)&&bytes.every((b,i)=>b.length===seals[i].length&&Uint8Array.prototype.every.call(seals[i],(v,j)=>b[j]===v));}catch{return valid=false;}};
  if(!live()||await hash(source)!==sourceSha||!live())return null;
  const cleanSha=await hash(clean),visibleSHA=await hash(visible),finalSha=await hash(final);
  if(new Set([sourceSha,cleanSha,visibleSHA,finalSha]).size!==4||!live())return null;
  const omission=await proveNativeMultiPageOmissionPreservation({source,sourceSha,candidate:clean,selectedPages:pages,current:live});if(omission?.candidateSHA!==cleanSha)return null;
  for(const [candidate,sha] of [[visible,visibleSHA],[final,finalSha]]){const graph=await proveNativeMultiPageCarrierPreservation({clean,cleanSha,candidate,selectedPages:pages,current:live});if(graph?.candidateSHA!==sha)return null;}
  const proofs=[],frames=new WeakSet(),buffers=new WeakSet();
  for(const {plan,groups} of plans){
   const page=plan.page;
   if(!await equalNativeOmittedPageContent({joint:clean,single:plan.omitted.bytes,page,current:live})||!live())return null;
   let flow,c;try{c=createCanvas(8,8);const ctx=c.getContext('2d');flow=planReviewedRoleTargetFlow(groups.map(g=>({ordinal:g.ordinal,target:g.target,lines:g.lines.map((l,i)=>({scope:g.scopes[i],placement:{x:l.x,y:l.y,size:l.h},ink:'#000000',traits:{bold:false,italic:false}}))})),(text,size,traits)=>{if(traits.bold||traits.italic)return null;ctx.font=size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';const m=ctx.measureText(text),carrier=[...text].reduce((n,ch)=>n+Math.round(ctx.measureText(ch).width/size*1000),0)*size/1000;return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,carrier};});}finally{if(c)c.width=c.height=1;}
   if(!flow||groups.some(g=>flow.rows.filter(r=>r.ordinal===g.ordinal).map(r=>r.localized).join('')!==g.target)||!live())return null;
   const expected=await paintAppendOnlyNativeLogicalRoleCandidate({omissionPdf:clean,omissionSha:cleanSha,pageNumber:page,displayRotation:0,rows:flow.rows.map(r=>({...r,createCanvas})),signal});if(!expected||!live())return null;
   for(const mode of ['default','outline'])for(const scale of scales){
    const disableFontFace=mode==='outline',opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
    const read=async data=>{if(!live())return null;const result=await readReviewedSingletonPageAtScale(opener,data,page,createCanvas,signal,scale,undefined,disableFontFace?undefined:prepareDefaultFonts);return live()?result:null;};
    const a=await read(source),cl=await read(clean),e=await read(expected.visiblePdf),v=await read(visible),f=await read(final);
    if(!a||[cl,e,v,f].some(x=>!x||x.rotation!==0||x.pages!==a.pages||!same(x.view,a.view))||a.rotation!==0||!proveNativeLogicalRoleCarrierSequence(cl,v,f,expected.rows))return null;
    const all=[a,cl,e,v,f].flatMap(x=>x.renders);if(all.length!==5||!independentNativeParagraphFrames(all))return null;
    for(const frame of all){if(frames.has(frame)||buffers.has(frame.pixels.buffer))return null;frames.add(frame);buffers.add(frame.pixels.buffer);}
    if(all[3].w!==all[4].w||all[3].h!==all[4].h||all[3].pixels.some((x,i)=>x!==all[4].pixels[i]))return null;
    const proof=proveReviewedSingletonRenderScale({original:all[0],clean:all[1],expected:all[2],candidate:all[4],scopes:flow.slots.map(s=>s.scope),used:flow.slots.map(s=>s.used),protectedSource:plan.protectedSource},scale);if(!proof||!live())return null;
    proofs.push(Object.freeze({page,mode,scale,...proof}));
   }
  }
  if(!live()||proofs.length!==pages.length*10)return null;
  return Object.freeze({sourceSha,cleanSha,visibleSHA,finalSha,pages:Object.freeze(pages),proofs:Object.freeze(proofs),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

const multiHostProofs=new WeakMap();
export function reviewedMultiPageHostCurrent(result){const r=multiHostProofs.get(result);try{return !!r&&(r.valid=r.valid&&r.live());}catch{if(r)r.valid=false;return false;}}
// Read only the exact original worker page layers from the existing
// private host proof. This is composition material, not a new host grant.
export function readReviewedWorkerJoinParts(host,source){
 try{
  const multi=reviewedMultiPageHostCurrent(host),records=multi?host.hosts:reviewedSingletonHostCurrent(host)?[host]:null;
  if(!records?.length||records.length>4)return null;
  const states=records.map(h=>hostProofs.get(h));if(states.some(r=>!r||r.source!==source||!r.clean||!r.visible))return null;
  let valid=true;const current=()=>{try{return valid=valid&&(multi?reviewedMultiPageHostCurrent(host):reviewedSingletonHostCurrent(host))&&records.every((h,i)=>reviewedSingletonHostCurrent(h)&&hostProofs.get(h)===states[i]&&states[i].source===source);}catch{return valid=false;}};
  if(!current())return null;
  const pages=Object.freeze(records.map(h=>h.binding.pageNumber)),sourceSHA=records[0].binding.sourceSha;if(records.some(h=>h.binding.sourceSha!==sourceSHA))return null;
  return Object.freeze({sourceSHA,pages,current,readParts:()=>current()?records.map((h,i)=>({page:pages[i],clean:states[i].clean.slice(),visible:states[i].visible.slice(),final:h.read()})):null});
 }catch{return null;}
}
// Same-page continuation can only use the real retained worker-clean and
// final layers plus the selected original raw operator identity. A generic
// stamp declaration cannot mint this worker authority.
export function readReviewedWorkerSamePageLayers(host,source,page){
 try{
  if(!reviewedSingletonHostCurrent(host)||host.binding.pageNumber!==page)return null;
  const r=hostProofs.get(host),plan=r?.input?.plan??r?.input,groups=plan?.omitted?.binding?.selectedOperatorGroups,raw=plan?.omitted?.binding?.selectedRawSHAs;
  if(r?.source!==source||!r.clean||!r.visible||plan?.page!==page||plan?.edition!==host.binding.sourceSha||plan.omitted.binding.sha!==host.binding.cleanSha||!Array.isArray(groups)||!groups.length||!Array.isArray(raw)||raw.length!==groups.length||groups.some((g,i)=>!g.length||raw[i].length!==g.length||g.some(n=>!Number.isSafeInteger(n)||n<0)))return null;
  const selected=groups.flat(),rawSHAs=raw.flat();if(new Set(selected).size!==selected.length||rawSHAs.some(x=>typeof x!=='string'||!/^[a-f0-9]{64}$/u.test(x)))return null;
  let valid=true;const current=()=>{try{return valid=valid&&reviewedSingletonHostCurrent(host)&&hostProofs.get(host)===r&&r.source===source;}catch{return valid=false;}};
  if(!current())return null;
  return Object.freeze({page,sourceSHA:host.binding.sourceSha,cleanSHA:host.binding.cleanSha,finalSHA:host.binding.finalSha,scopes:host.binding.scopes,selectedOperators:Object.freeze(selected.slice()),selectedRawSHAs:Object.freeze(rawSHAs.slice()),readClean:()=>current()?r.clean.slice():null,readFinal:()=>current()?host.read():null,current});
 }catch{return null;}
}
// Exact separately proved hosts, no caller-supplied pixels or translated
// target. Compose once and independently compare every selected page of the
// joined file with its own actual accepted carrier at all existing scales.
export async function composeReviewedSingletonHosts({hosts,source,open,createCanvas,signal,current=()=>false}={}){
 try{
  if(!Array.isArray(hosts)||Object.getPrototypeOf(hosts)!==Array.prototype||hosts.length<2||hosts.length>4||Reflect.ownKeys(hosts).length!==hosts.length+1||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function')return null;
  const records=Array.from({length:hosts.length},(_,i)=>Object.getOwnPropertyDescriptor(hosts,String(i))?.value),states=records.map(h=>hostProofs.get(h));
  if(states.some(r=>!r||r.source!==source||!r.clean||!r.visible)||records.some((h,i)=>i&&h.binding.pageNumber<=records[i-1].binding.pageNumber))return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&!signal?.aborted&&hosts.length===records.length&&Reflect.ownKeys(hosts).length===records.length+1&&records.every((h,i)=>Object.getOwnPropertyDescriptor(hosts,String(i))?.value===h&&reviewedSingletonHostCurrent(h));}catch{return valid=false;}};
  if(!live())return null;const sourceSha=records[0].binding.sourceSha;if(records.some(h=>h.binding.sourceSha!==sourceSha))return null;
  const parts=records.map((h,i)=>({page:h.binding.pageNumber,clean:states[i].clean,visible:states[i].visible,final:h.read()}));
  const joined=await joinNativeMultiPageCarrierLayers({source,sourceSha,parts,current:live});if(!joined||!live())return null;
  const seen=new WeakSet(),buffers=new WeakSet();
  for(const p of parts)for(const mode of ['default','outline'])for(const scale of scales){
   if(!live())return null;const disableFontFace=mode==='outline',opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
   const read=disableFontFace?readReviewedSingletonPageAtScale:readReviewedSingletonHostPageAtScale;
   const a=await read(opener,p.final,p.page,createCanvas,signal,scale),b=await read(opener,joined.final,p.page,createCanvas,signal,scale);
   if(!live()||!a||!b||a.pages!==b.pages||a.rotation!==0||b.rotation!==0||!same(a.view,b.view)||!same(a.nativeItems,b.nativeItems)||!same(a.rawItems,b.rawItems))return null;
   const all=[...a.renders,...b.renders];if(all.length!==2||!independentNativeParagraphFrames(all))return null;
   for(const f of all){if(seen.has(f)||buffers.has(f.pixels.buffer))return null;seen.add(f);buffers.add(f.pixels.buffer);}
   if(all[0].w!==all[1].w||all[0].h!==all[1].h||all[0].pixels.length!==all[1].pixels.length||all[0].pixels.some((v,i)=>v!==all[1].pixels[i]||i%4===3&&v!==255))return null;
  }
  if(!live()||await hash(joined.final)!==joined.finalSha||!live())return null;
  const sealed=joined.final.slice(),result=Object.freeze({binding:freeze({sourceSha,finalSha:joined.finalSha,pages:joined.pages.slice(),physicalAcceptance:'host-default-proved'}),read:()=>sealed.slice(),hosts:Object.freeze(records.slice())});
  multiHostProofs.set(result,{live,valid:true});return reviewedMultiPageHostCurrent(result)?result:null;
 }catch{return null;}
}

// Final output may contain independently scoped ordinary stamps only on the
// exact committed singleton pages. Any other changed page still holds this
// candidate; fallback retains the independently normal output path.
export async function verifyReviewedMultiPageComposedSave({host,output,stampedPages,open,createCanvas,signal,current=()=>false}={}){
 try{
  const live=()=>!signal?.aborted&&current()===true&&reviewedMultiPageHostCurrent(host);
  if(!live()||!(output instanceof Uint8Array)||!Array.isArray(stampedPages)||stampedPages.length!==host.hosts.length||typeof open!=='function'||typeof createCanvas!=='function')return false;
  const stamps=stampedPages.map(x=>({page:x.page,scopes:x.scopes.map(q=>q.slice())})),pages=host.binding.pages,candidate=host.read(),sha=await hash(output);
  if(!live()||await hash(candidate)!==host.binding.finalSha||stamps.some((x,i)=>x.page!==pages[i]))return false;
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,z)=>a[0]<z[2]&&a[2]>z[0]&&a[1]<z[3]&&a[3]>z[1];
  if(stamps.some((x,i)=>x.scopes.length>512||!x.scopes.every(valid)||x.scopes.some(q=>host.hosts[i].binding.scopes.some(s=>overlap(q,s)))))return false;
  if(sha!==host.binding.finalSha){
   const changed=stamps.filter(x=>x.scopes.length).map(x=>x.page);if(!changed.length)return false;
   const graph=changed.length===1?await proveNativeLogicalRoleCarrierPreservation({clean:candidate,cleanSha:host.binding.finalSha,candidate:output,selectedPage:changed[0],current:live}):await proveNativeMultiPageCarrierPreservation({clean:candidate,cleanSha:host.binding.finalSha,candidate:output,selectedPages:changed,current:live});
   if(graph?.candidateSHA!==sha||!live())return false;
  }
  const seen=new WeakSet(),buffers=new WeakSet(),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  for(const [i,page] of pages.entries())for(const scale of scales){
   const a=await readReviewedSingletonHostPageAtScale(opener,candidate,page,createCanvas,signal,scale),z=await readReviewedSingletonHostPageAtScale(opener,output,page,createCanvas,signal,scale);
   if(!live()||!a||!z||a.pages!==z.pages||a.rotation!==0||z.rotation!==0||!same(a.view,z.view)||!same(a.nativeItems,z.nativeItems)||!same(a.rawItems,z.rawItems))return false;
   const frames=[...a.renders,...z.renders];if(frames.length!==2||!independentNativeParagraphFrames(frames))return false;
   for(const f of frames){if(seen.has(f)||buffers.has(f.pixels.buffer))return false;seen.add(f);buffers.add(f.pixels.buffer);}
   if(!reviewedSingletonComposedPixels(frames[0],frames[1],host.hosts[i].binding.scopes,stamps[i].scopes))return false;
  }
  return live()&&same(stamps,stampedPages)&&await hash(output)===sha&&live();
 }catch{return false;}
}
