// A distinct adaptive ordinary-primary physical candidate. Source-only
// receipt must come from the exact owner adapter; the result remains held
// until the normal worker/host Preview and Save receipt checks admit it.
import {planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy,proveAdaptiveParagraphFramesStreaming,deriveAdaptiveParagraphBackdrop,clipAdaptivePreviewFrame,deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes} from './pdf-paragraph-reflow.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers,appendNativeLogicalRoleImageOperators,scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {captureOrdinaryAdaptiveSourceBytes,readAdaptiveParagraphSource} from './native-ordinary-primary-adaptive-source.mjs';
import {PDFDocument} from 'pdf-lib';
import {nativeProtectedVectorTargetCurrent,captureNativeVectorHostScopeCurrent,nativeProtectedVectorHostCoveredBoxes,nativeProtectedVectorProposedHostRetains} from './native-vector-optical-protection.mjs';
import {displayProtectedRect} from './rotated-native-frame.mjs';
import {readNativeRasterLabelAdaptiveSource} from './native-reviewed-raster-label-omission.mjs';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale,readReviewedVisiblePreviewPageAtScale,readAdaptiveAuthoredSourcePageAtScale,readRetainedAdaptiveAuthoredSourcePageAtScale,borrowRetainedAdaptiveVectorBaseline,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveAuthoredSourceFilterSession,prepareAdaptiveOpticalTargetImageSession,prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {mergeReviewedDamagedPreviewPixels} from './native-reviewed-damaged-host.mjs';
import {proveNativeOriginalResourcePreservation,proveAdaptiveOpticalCarrierPreservation,prepareAdaptiveOpticalGraphImageCopies} from './native-original-resource-preservation.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {createAdaptiveIsolatedVariantReader} from './adaptive-isolated-variant-reader.mjs';
const typed=Object.getPrototypeOf(Uint8Array.prototype),get=k=>Object.getOwnPropertyDescriptor(typed,k).get;
const bufferGet=get('buffer'),lengthGet=get('length');
const ownData=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const hashPrivate=async b=>{if(!reviewedFixedBytes(b))throw Error('fixed-hash');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');};
const digest=b=>hashPrivate(copyReviewedFixedBytes(b));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/u.test(s);
const bytes=b=>reviewedFixedBytes(b)&&lengthGet.call(b)>=14&&lengthGet.call(b)<=8*1024*1024;
const candidates=new WeakMap(),adaptivePlacementProofs=new WeakMap(),adaptivePlacementFrames=new WeakMap(),adaptiveGroupPlacementProofs=new WeakMap(),adaptiveGroupPlacementFrames=new WeakMap();
const pixelSHA=async frame=>hashPrivate(copyReviewedFixedBytes(ownData(frame,'pixels'),true));
const font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
// Exact source-relative optical painter for small authored fonts and
// genuinely mixed authored styles. Source semantic run authority is sealed
// by the ordinary source token. Each run retains measured face and position;
// selectable carrier rows may differ from both source and optical row count.
export async function paintAdaptiveStyledRows({cleanBytes,pageNumber,rows,createCanvas,current,cleanRefCount=null}){
 try{
  if(!scopedCjkGlyphCoverage(createCanvas)||!current())return null;
  // The source-only omission graph supplies its independently checked
  // exact ref count. Scheduler batching changes no parser/object limit
  // or output bytes. Unbound callers retain the existing defaults.
  if(cleanRefCount!==null&&(!Number.isSafeInteger(cleanRefCount)||cleanRefCount<1||cleanRefCount>1024))return null;
  const doc=await PDFDocument.load(cleanBytes,{updateMetadata:false,throwOnInvalidObject:true,...(cleanRefCount!==null?{parseSpeed:1024}:{})}),page=doc.getPage(pageNumber-1),images=[],out=[],selectableRows=[],opticalTiles=[];let selectablePossible=true;
  if(cleanRefCount!==null&&doc.context.enumerateIndirectObjects().length!==cleanRefCount||page.getRotation().angle!==0||!current())return null;
  const fontFor=(style,size)=>(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;
  // Verify actual requested visual face is present (not silently mapped
  // to base face). The same run in the corresponding normal face must
  // visibly differ on its transparent glyph mask.
  function roleVisible(text,style,size,width,height,baseline){
   if(!style.bold&&!style.italic)return true;let probe;
   try{
    probe=createCanvas(Math.ceil(width+16),height);const p=probe.getContext('2d',{willReadFrequently:true});p.textAlign='left';p.textBaseline='alphabetic';p.fillStyle=style.ink;
    p.font=fontFor(style,size);p.fillText(text,8,baseline);const a=copyReviewedFixedBytes(p.getImageData(0,0,probe.width,probe.height).data,true);
    for(const plain of [...(style.bold?[{...style,bold:false}]:[]),...(style.italic?[{...style,italic:false}]:[])]){
     p.clearRect(0,0,probe.width,probe.height);p.font=fontFor(plain,size);p.fillText(text,8,baseline);const b=copyReviewedFixedBytes(p.getImageData(0,0,probe.width,probe.height).data,true);
     if(!Uint8Array.prototype.some.call(a,(v,i)=>i%4===3&&v>0)||!Uint8Array.prototype.some.call(b,(v,i)=>i%4===3&&v>0)||equalReviewedFixedBytes(a,b))return false;
    }
    return current();
   }catch{return false;}finally{if(probe)probe.width=probe.height=1;}
  }
  for(const row of rows){
   let canvas;try{
    const [l,b,r,t]=row.box,{x,y,size}=row.placement,w=Math.floor((r-l)*4),h=Math.floor((t-b)*4);
    if(size<5||size>18||w<12||h<12||w*h>300000||!Array.isArray(row.runs)||!row.runs.length||row.runs.map(v=>v.text).join('')!==row.localized||row.runs.some(v=>v.ink!=='#000000')||!current())return null;
    canvas=createCanvas(w,h);const g=canvas.getContext('2d',{willReadFrequently:true}),at=(x-l)*4,baseline=h-(y-b)*4;
    g.textAlign='left';g.textBaseline='alphabetic';
    const combined=new Map(),segments=[],underlines=[];let conflicting=false,pen=0;
    for(const part of row.runs){
     if(!part.text||!Number.isFinite(part.advance)||Math.abs(part.advance-pen)>1e-7||!current())return null;
     g.font=fontFor(part,size);g.fillStyle=part.ink;
     const m=g.measureText(part.text),metrics=new Map(Array.from(new Set(part.text)).map(ch=>[ch,g.measureText(ch).width/(size*4)])),advance=Array.from(part.text).reduce((n,ch)=>n+Math.round(metrics.get(ch)*1000),0)*size/1000;
     const width=Math.max(m.width/4,advance),start=at+part.advance*4;
     if([m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].some(v=>!Number.isFinite(v))||[...metrics.values()].some(v=>!Number.isFinite(v)||v<.11||v>1.8)||Math.abs(width-part.width)>1e-7||
      start-m.actualBoundingBoxLeft<2||start+Math.max(m.width,m.actualBoundingBoxRight,advance*4)>w-2||baseline-m.actualBoundingBoxAscent<2||baseline+m.actualBoundingBoxDescent>h-2||x+part.advance+advance>r||y-size*.2<b||y+size*.9>t||
      !roleVisible(part.text,part,size,Math.max(m.width,m.actualBoundingBoxRight),h,baseline))return null;
     g.font=fontFor(part,size);g.fillStyle=part.ink;g.fillText(part.text,start,baseline);
     if(part.underlineOffset!==undefined){
      const l=start,t=baseline+size*4*part.underlineOffset,w0=width*4,h0=size*4*part.underlineThickness;
      if(![l,t,w0,h0].every(Number.isFinite)||part.underlineOffset<.06||part.underlineThickness<=0||part.underlineThickness>.14||part.underlineOffset+part.underlineThickness>.31||l<2||l+w0>w-2||t<2||t+h0>h-2||w0<=0||h0<=0)return null;
      g.fillRect(l,t,w0,h0);underlines.push([l,t,w0,h0]);
     }
     for(const [ch,m] of metrics){if(combined.has(ch)&&combined.get(ch)!==m)conflicting=true;combined.set(ch,m);}
     segments.push({box:row.box,localized:part.text,placement:{x:x+part.advance,y,size},measure:ch=>metrics.get(ch)});
     pen+=width;
    }
    const pixels=copyReviewedFixedBytes(g.getImageData(0,0,w,h).data,true);let count=0;
    for(const [l,t,w0,h0] of underlines){
     for(let x=Math.ceil(l);x<Math.floor(l+w0);x++){let dark=false;for(let y=Math.floor(t);y<Math.ceil(t+h0);y++){const k=(y*w+x)*4;if(pixels[k+3]>0&&pixels[k]===0&&pixels[k+1]===0&&pixels[k+2]===0)dark=true;}if(!dark)return null;}
    }
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]){const xx=(i-3)/4%w,yy=Math.floor((i-3)/4/w);if(xx<2||xx>=w-2||yy<2||yy>=h-2)return null;count++;}
    if(count<12||count>w*h*.55||typeof canvas.toBlob!=='function')return null;
    const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png||png.size>4*1024*1024||!current())return null;
    const image=await doc.embedPng(await png.arrayBuffer());if(!current())return null;
    images.push({image,x:l,y:b,width:w/4,height:h/4});opticalTiles.push({box:[l,b,l+w/4,b+h/4],width:w,height:h});
    const lineRow={box:row.box,localized:row.localized,placement:row.placement,measure:ch=>combined.get(ch)};
    out.push(lineRow);
    // Prefer one exact text carrier when glyph advances agree; otherwise
    // exact measured style segments have independent searchable placement.
    // This stock carrier requires each segment to include real Han and
    // cannot trim whitespace or invent punctuation to force admission.
    if(row.localized!==row.localized.trim())selectablePossible=false;
    else if(conflicting){if(segments.some(z=>z.localized!==z.localized.trim()||!/\p{Script=Han}/u.test(z.localized)))selectablePossible=false;else selectableRows.push(...segments);}
    else selectableRows.push(lineRow);
   }finally{if(canvas)canvas.width=canvas.height=1;}
  }
  if(!appendNativeLogicalRoleImageOperators(doc,page,images)||!current())return null;
  if(cleanRefCount!==null&&doc.context.enumerateIndirectObjects().length>cleanRefCount+2*rows.length+2)return null;
  const visiblePdf=await doc.save({useObjectStreams:false,...(cleanRefCount!==null?{objectsPerTick:1024}:{})});return current()?{visiblePdf,rows:out,opticalTiles,selectableRows:selectablePossible&&selectableRows.length&&selectableRows.length<=192?selectableRows:null}:null;
 }catch{return null;}
}
// A visual wrap owns all original target characters, even the separator
// preceding a natural line break. The separator retains its measured
// advance and exact run text; no trim, normalization or character loss.
// Only ordinary ASCII boundary spaces are admitted here; Save still needs
// exact native selectable evidence and is not inferred from optical paint.
export function matchesAdaptivePreviewLineContract(lines,target){
 try{
  if(typeof target!=='string'||!target||target.trim()!==target||!Array.isArray(lines)||!lines.length)return false;
  let at=0;
  for(const [i,l] of lines.entries()){
   if(!l||typeof l.text!=='string'||!l.text.trim()||!Number.isFinite(l.size)||l.size<5||l.start!==at||l.end!==at+l.text.length||target.slice(at,l.end)!==l.text||
    /^\s/u.test(l.text)||(/[\s]$/u.test(l.text)&&(i===lines.length-1||!l.text.endsWith(' ')||l.text.replace(/ +$/u,'').trim()!==l.text.replace(/ +$/u,'')))||
    !Array.isArray(l.runs)||!l.runs.length)return false;
   let runAt=at;
   for(const r of l.runs){if(!r||typeof r.text!=='string'||!r.text||r.start!==runAt||r.end!==runAt+r.text.length||r.end>l.end||target.slice(runAt,r.end)!==r.text||r.ink!=='#000000')return false;runAt=r.end;}
   if(runAt!==l.end)return false;at=l.end;
  }
  return at===target.length;
 }catch{return false;}
}
// Readback may split an authored line into individually positioned font
// runs. Require the exact whole target and its independently planned line
// geometry; no item-count coupling and no omitted or inserted text.
export function matchesAdaptiveTargetReadback(additions,lines,target){
 try{
  if(!Array.isArray(additions)||!Array.isArray(lines)||!additions.length||!lines.length||typeof target!=='string'||additions.some(r=>!Array.isArray(r)||typeof r[0]!=='string'||!r[0]))return false;
  if(additions.map(r=>r[0]).join('')!==target||lines.map(l=>l.text).join('')!==target)return false;
  let lineAt=0,part='',priorRight=-Infinity;
  for(const item of additions){const line=lines[lineAt],m=item[1];if(!line||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||!Number.isFinite(item[2])||item[2]<=0||!Number.isFinite(item[3])||item[3]<=0||
    Math.abs(m[5]-line.y)>.02||m[4]<line.scope[0]-.02||m[4]+item[2]>line.scope[2]+.02||m[4]<priorRight-.02)return false;
   part+=item[0];priorRight=m[4]+item[2];if(!line.text.startsWith(part))return false;
   if(part===line.text){lineAt++;part='';priorRight=-Infinity;}
  }
  return lineAt===lines.length&&!part;
 }catch{return false;}
}
// A carrier source view is produced exclusively by the private ordinary
// source token reader. Its frozen current function calls the same owner
// token lease as the direct lookup, not a second independent authority.
// Bind its current function once per synchronous boundary, while keeping
// exact byte/geometry checks on both sides and sticky observed revocation.
// This helper itself conveys no source/paint/Save authority.
export function bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof,originalBytes,cleanBytes,signal}={}){
 try{
  if(!Object.isFrozen(sourceProof)||!bytes(source)||!bytes(originalBytes)||!bytes(cleanBytes)||typeof sourceLease?.current!=='function')return null;
  const ownerCurrent=ownData(sourceProof,'current'),cleanPdf=ownData(sourceProof,'cleanPdf'),readVectorSupport=ownData(sourceProof,'readVectorSupport');
  if(typeof ownerCurrent!=='function'||!bytes(cleanPdf))return null;
  const keys=['sourceSha','sourceRowSha','sourceOrdinal','sourceAnchorSha','ownerRole','typedLabelRole','canonicalTarget','canonicalTargetSha','graphicGraphSHA','rasterScopes','vectorCount','allVectorScopes','sourceGroupSha','members','cleanSha','cleanRefCount','targetSha','target','page','sourceScopes','protectedScopes','selectedItems','sourceShowGroups','sourceShowHashes','sourceOperatorCount','sourceShowOpCode','sourceDisplayDependencyOpCode','sourceMicroUnitRows','sourceUnderlineGroups','sourceUnderlineHashes','sourceUnderlineOpCode','sourceRasterCount','sourceRasterOps','baseStyle','styles','area','nominalSize','authoredBackground'];
  const shape=()=>JSON.stringify(keys.map(k=>ownData(sourceProof,k))),stamp=shape();
  const fixed=()=>sourceLease.current()===true&&equalReviewedFixedBytes(source,originalBytes)&&ownData(sourceProof,'cleanPdf')===cleanPdf&&equalReviewedFixedBytes(cleanPdf,cleanBytes)&&ownData(sourceProof,'current')===ownerCurrent&&ownData(sourceProof,'readVectorSupport')===readVectorSupport&&shape()===stamp;
  let valid=true;return ()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&ownerCurrent()===true&&!signal?.aborted&&fixed();}catch{return valid=false;}};
 }catch{return null;}
}

// Input selection and omission are deliberately separate from reflow:
// sourceProof must supply exact isolated clean variants and the selected
// nonblank native item ordinals from actual original readback. No fallback
// to whole page raw text, no caller-written target/member inference.
export async function prepareAdaptiveParagraphPreviewCandidate(args={}){
 return prepareAdaptivePreviewFromPrivateSource(args,()=>readAdaptiveParagraphSource(args.sourceToken));
}
// Distinct privately bound source role. The branch can only reach the
// optical Preview comparator, never the ordinary searchable Save route.
export async function prepareNativeRasterLabelPreviewCandidate(args={}){
 return prepareAdaptivePreviewFromPrivateSource(args,()=>readNativeRasterLabelAdaptiveSource(args.sourceToken,{doc:args.doc,unit:args.unit}),true);
}
const rasterLabelCarrierReasons=new Set(["entry-held","source-lease-held","source-token-held","source-role-held","vector-role-held","source-descriptor-held","source-current-held","source-digest-held","original-readback-held","clean-readback-held","source-selected-transcript-held","clean-foreign-transcript-held","vector-control-held","source-support-held","source-support-entry-current-held","source-support-measured-null-held","source-support-measured-current-held","source-support-measured-stage-held","source-support-measured-protected-delta-held","source-support-measured-ambiguous-delta-held","source-support-measured-empty-delta-held","source-support-measured-protected-geometry-held","source-support-measured-geometry-held","source-support-measured-refused-held","source-support-terminal-held","source-support-exception-held","source-exterior-held","backdrop-held","vacancy-held","target-fit-held","target-line-held","target-visible-held","target-graph-held","target-image-held","target-readback-held","target-variants-held","source-filter-held","target-exterior-or-vector-held","isolated-physical-held","terminal-frame-held","vector-entry-held","vector-frame-held","vector-hash-current-held","vector-original-readback-held","vector-clean-readback-held","vector-original-baseline-held","vector-clean-baseline-held","vector-original-path-held","vector-clean-path-held","vector-original-filter-held","vector-clean-filter-held","vector-original-filter-list-held","vector-clean-filter-list-held","vector-support-current-held","vector-support-custody-held","vector-support-exception-held","vector-support-exterior-held","vector-support-opacity-held","vector-support-protected-delta-held","vector-original-path-entry-held","vector-original-path-state-held","vector-original-path-unique-held","vector-original-path-current-held","vector-original-path-exception-held","vector-clean-path-entry-held","vector-clean-path-state-held","vector-clean-path-unique-held","vector-clean-path-current-held","vector-clean-path-exception-held","prepare-held","host-compose-held","host-context-original-attrs-held","host-context-retained-frame-held","host-context-original-opacity-held","host-context-base-opacity-held","host-context-source-bytes-held","host-context-target-attrs-held","host-context-current-held","host-prior-delta-input-held","host-prior-base-delta-held","host-prior-protected-delta-held","host-prior-empty-delta-held","host-prior-delta-exception-held","host-prior-delta-opacity-held","host-prior-delta-vector-held","host-prior-vector-proposal-held","host-prior-delta-current-held"]);
export function nativeRasterLabelOwnerRefusalStage(ordinal,reason){return Number.isSafeInteger(ordinal)&&ordinal>=0&&ordinal<2048&&rasterLabelCarrierReasons.has(reason)?'native-raster-label-owner-'+ordinal+'-'+reason:null;}
// Source-only reusable support gate. The original/clean raster and source
// descriptor leases remain mandatory; a failed observer/current callback never
// grants a scope. Typed labels emit no raw geometry or pixel counts.
export function resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage,label=false,onRefusal}={}){
 const held=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  if(typeof current!=='function'||typeof stage!=='function'||!current()||!stage('adaptive-preview-source-clip'))return held('source-support-entry-current-held');
  const supportArgs={sourceScopes:sourceProof.sourceScopes,sourcePaintSupport:original.renders[0].sourcePaintSupport,protectedScopes:sourceProof.protectedScopes,page:original.view};
  let scopes=deriveAdaptiveRecordedSourceScopes(supportArgs),measured=null;
  if(!scopes){
   measured=deriveAdaptiveMeasuredSourceScopes({...supportArgs,original:original.renders[0],clean:clean.renders[0],current});
   if(!measured){stage('adaptive-preview-source-paint-support-held');return held('source-support-measured-null-held');}
   if(!measured.current())return held('source-support-measured-current-held');
   if(!label){stage('asp-'+measured.geometrySha);stage('asp-delta-'+measured.changedPixels+'-'+measured.protectedChanges+'-'+measured.ambiguous+'-'+measured.exterior);}
   if(!stage('adaptive-preview-source-paint-measured-'+measured.reason)||!measured.current())return held('source-support-measured-stage-held');
   scopes=measured.scopes;
   if(!scopes){stage('adaptive-preview-source-paint-support-held');return held(['protected-delta-held','ambiguous-delta-held','empty-delta-held','protected-geometry-held','geometry-held'].includes(measured.reason)?'source-support-measured-'+measured.reason:'source-support-measured-refused-held');}
  }
  if(!stage('adaptive-preview-source-paint-support-current')||!current()||measured&&!measured.current())return held('source-support-terminal-held');
  return Object.freeze({scopes,reason:measured?'measured-current':'recorded-current',sourceOnly:true,paintAuthority:false});
 }catch{return held('source-support-exception-held');}
}
async function prepareAdaptivePreviewFromPrivateSource({source,open,createCanvas,signal,onStage,previewScale=1}={},readSource,label=false){
 let measuring,sourceFilter,targetFilter,retainedOriginal,guard=()=>false,refusal='entry-held',completed=false;
 const stage=s=>{if(!guard())return false;try{onStage?.(s);}catch{}return guard();};
 try{
  if(!bytes(source)||typeof previewScale!=='number'||!Number.isFinite(previewScale)||previewScale<=0||previewScale>1.8)return null;
  refusal='source-lease-held';const sourceLease=captureOrdinaryAdaptiveSourceBytes(source),originalBytes=sourceLease?.read();if(!originalBytes||!sourceLease.current())return null;guard=sourceLease.current;
  // The token accessor invokes the original document current callback.
  // Bind exact caller bytes before that callback can restore/replace them.
  refusal='source-token-held';const sourceProof=readSource();if(!sourceLease.current()||!sourceProof)return null;
  refusal='source-role-held';if(label!== (sourceProof.ownerRole==='reviewed-native-raster-label-v1'))return null;
  if(label&&(!['short-label','navigation-control-label','wafer-workpiece-noun','vacuum-chamber-noun'].includes(sourceProof.typedLabelRole)||!hash(sourceProof.canonicalTargetSha)||boundedSourceSHA256(sourceProof.canonicalTarget)!==sourceProof.canonicalTargetSha||!hash(sourceProof.graphicGraphSHA)||!Array.isArray(sourceProof.rasterScopes)||!sourceProof.rasterScopes.length||!Array.isArray(sourceProof.sourceScopes)||sourceProof.sourceScopes.length!==1||!sourceProof.rasterScopes.some(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&Math.min(q[2],sourceProof.sourceScopes[0][2])>Math.max(q[0],sourceProof.sourceScopes[0][0])&&Math.min(q[3],sourceProof.sourceScopes[0][3])>Math.max(q[1],sourceProof.sourceScopes[0][1]))))return null;
  refusal='vector-role-held';if(label&&(!Number.isSafeInteger(sourceProof.vectorCount)||sourceProof.vectorCount<0||sourceProof.vectorCount>4||!Array.isArray(sourceProof.allVectorScopes)||(sourceProof.vectorCount>0)!==(typeof sourceProof.readVectorSupport==='function')))return null;
  refusal='source-descriptor-held';if(!sourceLease.current()||!sourceProof||signal?.aborted||typeof open!=='function'||typeof createCanvas!=='function'||typeof sourceProof.current!=='function'||
     !hash(sourceProof.sourceSha)||!hash(sourceProof.targetSha)||!hash(sourceProof.cleanSha)||!bytes(sourceProof.cleanPdf)||
     !Array.isArray(sourceProof.sourceScopes)||sourceProof.sourceScopes.length<1||sourceProof.sourceScopes.length>24||
     sourceProof.isolatedCount!==sourceProof.sourceScopes.length||typeof sourceProof.readIsolatedClean!=='function'||!Array.isArray(sourceProof.selectedItems)||!sourceProof.selectedItems.length||
     typeof sourceProof.target!=='string'||boundedSourceSHA256(sourceProof.target)!==sourceProof.targetSha||
     !sourceProof.baseStyle||sourceProof.baseStyle.ink!=='#000000'||!Number.isSafeInteger(sourceProof.page)||sourceProof.page<1||sourceProof.page>24)return null;
  if(!sourceLease.current())return null;
  if(lengthGet.call(originalBytes)+lengthGet.call(sourceProof.cleanPdf)>16*1024*1024)return null;
  const cleanBytes=copyReviewedFixedBytes(sourceProof.cleanPdf);
  refusal='source-current-held';const current=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof,originalBytes,cleanBytes,signal});if(!current?.())return null;guard=current;
  // Values absent from the source proof become null in its immutable
  // JSON stamp. No mutable array or proof may change during this attempt.
  refusal='source-digest-held';if(await digest(originalBytes)!==sourceProof.sourceSha||await digest(cleanBytes)!==sourceProof.cleanSha||!current())return null;
  if(!stage('adaptive-source-readback'))return null;
  const readAt=(bytes,mode,scale)=>{const outline=mode==='outline',opener=b=>open(b,{disableFontFace:outline,fontExtraProperties:true});return (outline?readReviewedSingletonPageAtScale:readReviewedVisiblePreviewPageAtScale)(opener,bytes,sourceProof.page,createCanvas,signal,scale);};
  const read=b=>readAt(b,'default',previewScale);
  refusal='original-readback-held';if(!stage('adaptive-read-original'))return null;const original=retainedOriginal=await readRetainedAdaptiveAuthoredSourcePageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),originalBytes,sourceProof.page,createCanvas,signal,previewScale,sourceProof,current,x=>stage('adaptive-'+x));
  if(!original)return null;refusal='clean-readback-held';if(!stage('adaptive-read-clean'))return null;const clean=await read(cleanBytes);
  if(!original||!clean||original.rotation!==0||!same(original.view,clean.view)||original.pages!==clean.pages||!current())return null;
  refusal='source-selected-transcript-held';const selected=sourceProof.selectedItems;
  if(selected.some((r,i)=>!Number.isSafeInteger(r.index)||r.index<0||r.index>=original.items.length||i&&r.index<=selected[i-1].index||!same(r.item,original.items[r.index])))return null;
  const remove=new Set(selected.map(r=>r.index)),remaining=original.items.filter((_,i)=>!remove.has(i));
  refusal='clean-foreign-transcript-held';if(!same(remaining,clean.items))return null;
  refusal='vector-control-held';const vectorControl=sourceProof.vectorCount?await sourceProof.readVectorSupport({expectedOriginal:original,expectedClean:clean,open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),createCanvas,scale:previewScale,current,signal,...(label?{borrowSource:originalBytes,borrowOriginal:()=>borrowRetainedAdaptiveVectorBaseline({readback:original,source:originalBytes,sourceSha:sourceProof.sourceSha,pageNumber:sourceProof.page,scale:previewScale,current})}:{}),onRefusal:r=>{if(label&&rasterLabelCarrierReasons.has('vector-'+r))refusal='vector-'+r;}}):null;
  if(sourceProof.vectorCount&&!vectorControl||!current())return null;
  refusal='source-support-held';const support=resolveAdaptivePreviewSourceSupport({sourceProof,original,clean,current,stage,label,onRefusal:r=>{if(label&&rasterLabelCarrierReasons.has(r))refusal=r;}});if(!support)return null;const sourceScopes=support.scopes;
  const clipSource=(base,derived,scopes,expectedExterior)=>clipAdaptivePreviewFrame({original:base,derived,scopes,protectedScopes:sourceProof.protectedScopes,expectedExterior});
  refusal='source-exterior-held';const cleanClip=clipSource(original.renders[0],clean.renders[0],sourceScopes,null);
  if(!cleanClip||!stage('adaptive-preview-source-clip-current'))return null;
  const vacancyFrames=[{before:original.renders[0],clean:cleanClip.frame}];
  refusal='backdrop-held';const authoredBackground=deriveAdaptiveParagraphBackdrop({before:vacancyFrames[0].before,clean:vacancyFrames[0].clean,sourceScopes});
  if(!authoredBackground||sourceProof.authoredBackground&&!same(sourceProof.authoredBackground,authoredBackground)||!current())return null;
  refusal='vacancy-held';let vacancy=prepareAdaptiveParagraphVacancy(vacancyFrames,authoredBackground);if(!vacancy?.current()||!current())return null;
  measuring=createCanvas(8,8);const context=measuring.getContext('2d');
  const measure=(text,size,style)=>{
   context.font=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;
   const m=context.measureText(text),carrier=Array.from(text).reduce((n,ch)=>n+Math.round(context.measureText(ch).width/(size*4)*1000),0)*size/1000;
   return {width:Math.max(m.width/4,carrier),left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};
  };
  refusal='target-fit-held';if(!stage('adaptive-target-fit'))return null;
  const plan=planAdaptivePdfParagraph({target:sourceProof.target,sourceScopes,page:original.view,protectedScopes:sourceProof.protectedScopes,
   area:sourceProof.area,nominalSize:sourceProof.nominalSize,measure,baseStyle:sourceProof.baseStyle,styles:sourceProof.styles??[],
   isVacant:q=>vacancy.isVacant(q),current});
  if(!plan||!vacancy.current()||!current()){stage('adaptive-target-fit-held');return null;}vacancy=null;
  if(!stage('adaptive-target-fit-current'))return null;
  // First Preview is an optical target proof. Selectable text admission
  // is a later Save concern; it never delays the visible fit evaluation.
  const rows=plan.lines.map(l=>({box:l.scope,localized:l.text,placement:{x:l.x,y:l.y,size:l.size},
   ink:l.runs[0].ink,traits:{bold:l.runs[0].bold,italic:l.runs[0].italic},runs:l.runs,createCanvas}));
  refusal='target-line-held';if(!matchesAdaptivePreviewLineContract(plan.lines,sourceProof.target)){stage('adaptive-target-line-contract-held');return null;}
  const paint=rows=>paintAdaptiveStyledRows({cleanBytes,pageNumber:sourceProof.page,rows,createCanvas,current,cleanRefCount:sourceProof.cleanRefCount??null});
  refusal='target-visible-held';if(!stage('adaptive-target-visible'))return null;
  const visible=await paint(rows);if(!visible||!current()||visible.rows.length!==rows.length||visible.rows.some((r,i)=>!same(r.placement,rows[i].placement)||r.localized!==rows[i].localized||!same(r.box,rows[i].box)))return null;
  refusal='target-graph-held';if(!stage('adaptive-preview-optical-graph'))return null;
  const candidateSha=await digest(visible.visiblePdf),graph=await proveAdaptiveOpticalCarrierPreservation({clean:cleanBytes,cleanSha:sourceProof.cleanSha,candidate:visible.visiblePdf,selectedPage:sourceProof.page,opticalRows:rows.length,current,captureImageCopies:true});
  if(!graph||graph.candidateSHA!==candidateSha||!current()||!stage('adaptive-preview-optical-graph-current'))return null;
  // Immediately extract exact isolated optical image resources from
  // the independently parsed graph while it is current, then release
  // its full parsed documents before actual source-row rendering.
  refusal='target-image-held';if(!stage('adaptive-preview-optical-image-copy'))return null;
  const imageToken=await prepareAdaptiveOpticalGraphImageCopies({graph,clean:cleanBytes,visible:visible.visiblePdf,cleanSha:sourceProof.cleanSha,visibleSha:candidateSha,pageNumber:sourceProof.page,tiles:visible.opticalTiles,view:original.view,current});
  if(!imageToken||!stage('adaptive-preview-optical-image-copy-current'))return null;
  refusal='target-readback-held';if(!stage('adaptive-preview-reopen'))return null;
  const visibleRead=await read(visible.visiblePdf);
  if(!visibleRead||!same(visibleRead.items,clean.items)||!same(visibleRead.view,original.view)||!current())return null;
  // Independently isolate each actual optical target row for immediate
  // source/target/outside pixel evidence at the actual Preview scale.
  // Materialize one exact isolated full PDF at a time, immediately read
  // its pixels and release the bytes. Do not keep N complete document
  // copies across the first interactive Preview just to prepare Save.
  refusal='target-variants-held';const targetVariants=createAdaptiveIsolatedVariantReader({count:rows.length,current,produce:async i=>{
   const item=await paint([rows[i]]);return item&&bytes(item.visiblePdf)&&current()?item.visiblePdf:null;
  }});if(!targetVariants)return null;
  const readIsolatedTarget=i=>targetVariants.read(i);
  refusal='source-filter-held';if(!stage('adaptive-preview-physical'))return null;
  sourceFilter=await prepareAdaptiveAuthoredSourceFilterSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),source:originalBytes,pageNumber:sourceProof.page,createCanvas,signal,scale:previewScale,proof:sourceProof,expected:original,sourceScopes:plan.sourceScopes,current,onStage:x=>stage('adaptive-'+x)});
  if(!sourceFilter)return null;
  refusal='target-exterior-or-vector-held';const visibleClip=clipAdaptivePreviewFrame({original:cleanClip.frame,derived:visibleRead.renders[0],scopes:plan.targetScopes,protectedScopes:sourceProof.protectedScopes,expectedExterior:clean.renders[0]});
  if(!visibleClip||vectorControl&&(!nativeProtectedVectorTargetCurrent(vectorControl,{target:copyReviewedFixedBytes(visibleRead.renders[0].pixels,true),current})||!nativeProtectedVectorTargetCurrent(vectorControl,{target:copyReviewedFixedBytes(visibleClip.frame.pixels,true),current})))return null;
  const clipped=(base,derived,scopes,expectedExterior)=>{const result=derived&&clipSource(base,derived,scopes,expectedExterior);if(result&&expectedExterior===null)stage('adaptive-source-filter-exterior-retained');return result?.frame;};
  refusal='isolated-physical-held';const proof=await proveAdaptiveParagraphFramesStreaming({plan,original:original.renders[0],clean:cleanClip.frame,visible:visibleClip.frame,
    readIsolatedClean:async i=>{if(!stage('adaptive-preview-isolated-source')||!sourceFilter)return null;const frame=clipped(original.renders[0],await sourceFilter.read(i),[plan.sourceScopes[i]],null);if(i===plan.sourceScopes.length-1){await sourceFilter.close();sourceFilter=null;}return frame;},
    readIsolatedVisible:async i=>{if(!stage('adaptive-preview-isolated-target'))return null;targetFilter??=await prepareAdaptiveOpticalTargetImageSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),clean:cleanBytes,cleanSha:sourceProof.cleanSha,visible:visible.visiblePdf,visibleSha:candidateSha,pageNumber:sourceProof.page,createCanvas,signal,scale:previewScale,expected:visibleRead,expectedClean:clean,authoredBackground,opticalTiles:visible.opticalTiles,targetScopes:plan.targetScopes,sourceRasterCount:sourceProof.sourceRasterCount,OPS:sourceProof.sourceRasterOps,current,onStage:x=>stage('adaptive-'+x),imageToken});return targetFilter?clipped(cleanClip.frame,await targetFilter.read(i),[plan.targetScopes[i]],clean.renders[0]):null;},previewOnly:true,protectedScopes:sourceProof.protectedScopes,authoredBackground,current});
  await sourceFilter?.close();sourceFilter=null;await targetFilter?.close();targetFilter=null;
  if(!proof||!current()||!stage('adaptive-preview-resource-current')||await digest(visible.visiblePdf)!==candidateSha||!current())return null;
  // Keep only the exact independently rendered optical frame and its
  // proved clipped result for one same-scale host composition. These
  // private copies are never exposed as paint or downloadable bytes.
  refusal='terminal-frame-held';const authoredFrame=original.renders[0],rawFrame=visibleRead.renders[0],clippedFrame=visibleClip.frame;
  if(!Array.isArray(authoredFrame.viewportTransform)||authoredFrame.viewportTransform.length!==6||!authoredFrame.viewportTransform.every(Number.isFinite))return null;
  const sourceFramePixels=authoredFrame.pixels,sourcePixels=copyReviewedFixedBytes(sourceFramePixels,true),rawPixels=copyReviewedFixedBytes(rawFrame.pixels,true),provedPixels=copyReviewedFixedBytes(clippedFrame.pixels,true),transform=Object.freeze(authoredFrame.viewportTransform.slice());
  const exactFrame=()=>authoredFrame.pixels===sourceFramePixels&&reviewedFixedBytes(sourceFramePixels,true)&&equalReviewedFixedBytes(new Uint8Array(sourceFramePixels.buffer,sourceFramePixels.byteOffset,sourceFramePixels.byteLength),sourcePixels)&&reviewedFixedBytes(rawFrame.pixels,true)&&reviewedFixedBytes(clippedFrame.pixels,true)&&equalReviewedFixedBytes(new Uint8Array(rawFrame.pixels.buffer,rawFrame.pixels.byteOffset,rawFrame.pixels.byteLength),rawPixels)&&equalReviewedFixedBytes(new Uint8Array(clippedFrame.pixels.buffer,clippedFrame.pixels.byteOffset,clippedFrame.pixels.byteLength),provedPixels)&&same(authoredFrame.viewportTransform,transform);
  if(!exactFrame()||!current()||!exactFrame())return null;
  const want=Object.freeze({w:authoredFrame.w,h:authoredFrame.h,originalSHA:await pixelSHA(authoredFrame),candidateSHA:await hashPrivate(provedPixels),rawCandidateSHA:await hashPrivate(rawPixels)});
  if(!exactFrame()||!current()||!exactFrame()||vectorControl&&!nativeProtectedVectorTargetCurrent(vectorControl,{target:provedPixels,current}))return null;
  const expectedHost=new Map([[previewScale,want]]),hostFrames=new Map([[previewScale,{want,transform,sourcePixels,rawPixels,provedPixels}]]);

  const candidate=Object.freeze({bytes:visible.visiblePdf,binding:Object.freeze({sourceSha:sourceProof.sourceSha,sha:candidateSha,pageNumber:sourceProof.page,sourceScopes:plan.sourceScopes,targetScopes:plan.targetScopes,targetSha:sourceProof.targetSha,...(label?{ownerRole:sourceProof.ownerRole,typedLabelRole:sourceProof.typedLabelRole,canonicalTargetSHA:sourceProof.canonicalTargetSha,sourceRowSHA:sourceProof.sourceRowSha,sourceAnchorSHA:sourceProof.sourceAnchorSha,graphicGraphSHA:sourceProof.graphicGraphSHA}:sourceProof.ownerRole?{ownerRole:sourceProof.ownerRole,sourceGroupSha:sourceProof.sourceGroupSha,members:sourceProof.members}:{}),sourceLineCount:plan.sourceLineCount,targetLineCount:plan.targetLineCount,proof:Object.freeze([Object.freeze({mode:'default',scale:previewScale,...proof})]),stage:'preview'}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'preview-candidate-held',saveVerified:false});
  // The bounded private host frame is consumed once. Save still reuses
  // only exact visible bytes, authored line plan and omission variants.
  candidates.set(candidate,{stage:'preview',previewClipped:cleanClip.discarded>0||visibleClip.discarded>0||!same(sourceScopes,sourceProof.sourceScopes),source,originalBytes,bytes:copyReviewedFixedBytes(visible.visiblePdf),cleanBytes,readIsolatedTarget,selectableRows:visible.selectableRows,opticalTiles:visible.opticalTiles,sourceProof,plan,view:original.view.slice(),authoredBackground,current,expectedHost,hostFrames,vectorControls:new Map(vectorControl?[[previewScale,vectorControl]]:[]),cleanItems:JSON.stringify(clean.items),target:sourceProof.target,valid:true,preview:false,previewSurfaces:new Set(),composedSurfaces:new Set(),save:false});completed=true;return candidate;
 }catch{return null;}finally{await sourceFilter?.close();await targetFilter?.close();await releaseRetainedAdaptiveAuthoredReadback(retainedOriginal);if(measuring)measuring.width=measuring.height=1;if(label&&!completed)try{onStage?.('native-raster-label-carrier-reason:'+refusal);}catch{}}
}
// Compatibility name for the existing source assay: it now evaluates
// Preview first and never creates a Save candidate.
export const prepareAdaptiveParagraphCarrier=prepareAdaptiveParagraphPreviewCandidate;
const eqBytes=equalReviewedFixedBytes;
function currentRecord(candidate,source){
 try{const r=candidates.get(candidate);if(!r||r.source!==source||!r.valid)return null;r.valid=Boolean(r.current()&&eqBytes(source,r.originalBytes)&&eqBytes(candidate.bytes,r.bytes));return r.valid?r:null;}catch{return null;}
}
// Later, explicit Save regression: reuse the already verified actual web
// Preview optical bytes and line plan. No translation, reflow, or repaint
// occurs here. Only the selectable text carrier and exact all-scale
// equality/graph proof are added to the accepted Preview.
export async function prepareAdaptiveParagraphSaveCandidate({previewCandidate,source,open,createCanvas,signal,onStage}={}){
 try{
  const p=currentRecord(previewCandidate,source),required=['normal','sop','mobile'];
  if(!p||p.stage!=='preview'||p.sourceProof?.ownerRole||p.previewClipped||!required.every(mode=>p.composedSurfaces.has(mode))||!Array.isArray(p.selectableRows)||!p.selectableRows.length||
     typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return null;
  let valid=true;const current=()=>{try{return valid=valid&&!signal?.aborted&&currentRecord(previewCandidate,source)===p&&required.every(mode=>p.composedSurfaces.has(mode));}catch{return valid=false;}};
  const stage=s=>{if(!current())return false;try{onStage?.(s);}catch{}return current();};
  const {sourceProof,plan,originalBytes,cleanBytes,readIsolatedTarget,authoredBackground}=p;
  if(!stage('adaptive-save-selectable-carrier'))return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf:p.bytes,visibleSha:previewCandidate.binding.sha,pageNumber:sourceProof.page,displayRotation:0,rows:p.selectableRows,signal});
  if(!final||!current())return null;
  const readAt=(bytes,mode,scale)=>{const outline=mode==='outline',opener=b=>open(b,{disableFontFace:outline,fontExtraProperties:true}),fixed=[1,1.8,2.7,4,5].includes(scale);return (outline?readReviewedSingletonPageAtScale:fixed?readReviewedSingletonHostPageAtScale:readReviewedVisiblePreviewPageAtScale)(opener,bytes,sourceProof.page,createCanvas,signal,scale);};
  if(!stage('adaptive-save-selectable-readback'))return null;
  const finalRead=await readAt(final,'default',1),cleanItems=JSON.parse(p.cleanItems);
  if(!finalRead||!same(finalRead.view,p.view)||!current())return null;
  const additions=[];let at=0;for(const item of finalRead.items){if(at<cleanItems.length&&same(item,cleanItems[at]))at++;else additions.push(item);}
  if(at!==cleanItems.length||!matchesAdaptiveTargetReadback(additions,plan.lines,p.target))return null;
  const proof=[],expectedHost=new Map();
  for(const mode of ['default','outline'])for(const scale of mode==='outline'?[1,1.8,2.7,4,5]:[...new Set([1,1.8,2.7,4,5,...p.expectedHost.keys()])]){
   if(!stage('adaptive-save-physical-'+mode+'-'+scale))return null;
   const a=await readAt(originalBytes,mode,scale),c=await readAt(cleanBytes,mode,scale),v=await readAt(p.bytes,mode,scale);
   if(!a||!c||!v||![a,c,v].every(f=>same(f.view,p.view)&&f.renders.length===1)||!same(c.items,v.items)||!same(c.items,cleanItems)||!current())return null;
   const take=async b=>{if(!bytes(b)||!current())return null;const f=await readAt(b,mode,scale);return f&&same(f.view,p.view)&&f.renders.length===1&&current()?f.renders[0]:null;};
   let finalAt;
   const readFinal=async()=>{finalAt=mode==='default'&&scale===1?finalRead.renders[0]:await take(final);return finalAt;};
   const r=await proveAdaptiveParagraphFramesStreaming({plan,original:a.renders[0],clean:c.renders[0],visible:v.renders[0],readIsolatedClean:async i=>take(await sourceProof.readIsolatedClean(i)),readIsolatedVisible:async i=>take(await readIsolatedTarget(i)),readFinal,protectedScopes:sourceProof.protectedScopes,authoredBackground,current});
   if(!r||!finalAt||!current())return null;proof.push(Object.freeze({mode,scale,...r}));
   if(mode==='default'){
    const want=Object.freeze({w:a.renders[0].w,h:a.renders[0].h,originalSHA:await pixelSHA(a.renders[0]),candidateSHA:await pixelSHA(finalAt)}),preview=p.expectedHost.get(scale);
    if(preview&&(preview.w!==want.w||preview.h!==want.h||preview.originalSHA!==want.originalSHA||preview.candidateSHA!==want.candidateSHA))return null;expectedHost.set(scale,want);
   }
   finalAt=null;
  }
  if(!stage('adaptive-save-resource-proof'))return null;
  const candidateSha=await digest(final),graph=await proveNativeOriginalResourcePreservation({source:originalBytes,sourceSha:sourceProof.sourceSha,candidate:final,selectedPage:sourceProof.page,current});
  if(!graph||graph.candidateSHA!==candidateSha||!current())return null;
  const candidate=Object.freeze({bytes:final,binding:Object.freeze({...previewCandidate.binding,sha:candidateSha,proof:Object.freeze(proof),stage:'save'}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'save-candidate-held'});
  candidates.set(candidate,{stage:'save',source,originalBytes,bytes:copyReviewedFixedBytes(final),current,expectedHost,items:JSON.stringify(finalRead.items),target:p.target,valid:true,preview:true,previewSurfaces:new Set(p.previewSurfaces),composedSurfaces:new Set(p.composedSurfaces),save:false});return candidate;
 }catch{return null;}
}

// Responsive host surfaces may use a different independently rendered
// Preview scale. Reuse exactly the same accepted optical bytes and source
// variants; never regenerate translation, typesetting, or a Save candidate.
export async function ensureAdaptiveParagraphPreviewScale({candidate,source,scale,open,createCanvas,signal}={}){
 let sourceFilter,targetFilter;try{
  const p=currentRecord(candidate,source);if(!p||p.stage!=='preview'||typeof scale!=='number'||!Number.isFinite(scale)||scale<=0||scale>1.8||typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return false;
  if(p.expectedHost.has(scale))return true;
  // Vector-backed labels require a fresh independently prepared same-scale
  // actual owner candidate, never reuse a proof from another viewport.
  if(p.sourceProof.vectorCount)return false;
  const current=()=>!signal?.aborted&&currentRecord(candidate,source)===p;
  const read=bytes=>readReviewedVisiblePreviewPageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),bytes,candidate.binding.pageNumber,createCanvas,signal,scale);
  const original=await readAdaptiveAuthoredSourcePageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),p.originalBytes,candidate.binding.pageNumber,createCanvas,signal,scale,p.sourceProof),clean=await read(p.cleanBytes),visible=await read(p.bytes);
  if(!original||!clean||!visible||![original,clean,visible].every(f=>same(f.view,p.view)&&f.renders.length===1)||JSON.stringify(clean.items)!==p.cleanItems||!same(clean.items,visible.items)||!current())return false;
  const supportArgs={sourceScopes:p.sourceProof.sourceScopes,sourcePaintSupport:original.renders[0].sourcePaintSupport,protectedScopes:p.sourceProof.protectedScopes,page:original.view};
  let support=deriveAdaptiveRecordedSourceScopes(supportArgs),measured=null;
  if(!support){measured=deriveAdaptiveMeasuredSourceScopes({...supportArgs,original:original.renders[0],clean:clean.renders[0],current});if(measured?.current())support=measured.scopes;}
  if(!support||support.some((q,i)=>q.some((x,j)=>j<2?x<p.plan.sourceScopes[i][j]:x>p.plan.sourceScopes[i][j]))||!current()||measured&&!measured.current())return false;measured=null;
  const clipped=(base,derived,scopes,expectedExterior)=>derived&&clipAdaptivePreviewFrame({original:base,derived,scopes,protectedScopes:p.sourceProof.protectedScopes,expectedExterior});
  const cleanClip=clipped(original.renders[0],clean.renders[0],p.plan.sourceScopes,null),visibleClip=cleanClip&&clipped(cleanClip.frame,visible.renders[0],p.plan.targetScopes,clean.renders[0]);
  if(!cleanClip||!visibleClip)return false;
  sourceFilter=await prepareAdaptiveAuthoredSourceFilterSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),source:p.originalBytes,pageNumber:candidate.binding.pageNumber,createCanvas,signal,scale,proof:p.sourceProof,expected:original,sourceScopes:p.plan.sourceScopes,current});
  if(!sourceFilter)return false;
  const proof=await proveAdaptiveParagraphFramesStreaming({plan:p.plan,original:original.renders[0],clean:cleanClip.frame,visible:visibleClip.frame,readIsolatedClean:async i=>{if(!sourceFilter)return null;const frame=clipped(original.renders[0],await sourceFilter.read(i),[p.plan.sourceScopes[i]],null)?.frame;if(i===p.plan.sourceScopes.length-1){await sourceFilter.close();sourceFilter=null;}return frame;},readIsolatedVisible:async i=>{targetFilter??=await prepareAdaptiveOpticalTargetImageSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),clean:p.cleanBytes,cleanSha:p.sourceProof.cleanSha,visible:p.bytes,visibleSha:candidate.binding.sha,pageNumber:candidate.binding.pageNumber,createCanvas,signal,scale,expected:visible,expectedClean:clean,authoredBackground:p.authoredBackground,opticalTiles:p.opticalTiles,targetScopes:p.plan.targetScopes,sourceRasterCount:p.sourceProof.sourceRasterCount,OPS:p.sourceProof.sourceRasterOps,current});return targetFilter?clipped(cleanClip.frame,await targetFilter.read(i),[p.plan.targetScopes[i]],clean.renders[0])?.frame:null;},previewOnly:true,protectedScopes:p.sourceProof.protectedScopes,authoredBackground:p.authoredBackground,current});
  await sourceFilter?.close();sourceFilter=null;await targetFilter?.close();targetFilter=null;
  if(!proof||!current())return false;
  if(cleanClip.discarded||visibleClip.discarded)p.previewClipped=true;
  const want=Object.freeze({w:original.renders[0].w,h:original.renders[0].h,originalSHA:await pixelSHA(original.renders[0]),candidateSHA:await pixelSHA(visibleClip.frame),rawCandidateSHA:await pixelSHA(visible.renders[0])});
  if(!current())return false;p.expectedHost.set(scale,want);return true;
 }catch{return false;}finally{await sourceFilter?.close();await targetFilter?.close();}
}
// Actual ordinary Preview host can verify its own independently rendered
// before/after canvases against the immutable source and expected candidate.
// No other translated row or page receives authority from this scoped receipt.
async function matchesIsolatedAdaptivePreview(candidate,source,before,after,scale,rawScratch=false,diagnostic=null){
 const held=reason=>{if(diagnostic)diagnostic.reason=reason;return false;};
 try{
  const r=candidates.get(candidate),want=r?.expectedHost.get(scale);if(!want||r.stage!=='preview'||before===after||!before||!after||before.width!==want.w||before.height!==want.h||after.width!==want.w||after.height!==want.h)return held('frame-geometry');
  const read=canvas=>{const ctx=canvas.getContext('2d',{willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();if(attrs?.alpha!==true||attrs.colorSpace!=='srgb')throw Error('host-context');return ctx.getImageData(0,0,want.w,want.h).data;};
  const a=read(before),b=read(after);if(!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||bufferGet.call(a)===bufferGet.call(b)||lengthGet.call(a)!==want.w*want.h*4||lengthGet.call(b)!==lengthGet.call(a))return held('frame-bytes');
  const aa=copyReviewedFixedBytes(a,true),bb=copyReviewedFixedBytes(b,true);if(currentRecord(candidate,source)!==r||!equalReviewedFixedBytes(copyReviewedFixedBytes(read(before),true),aa)||!equalReviewedFixedBytes(copyReviewedFixedBytes(read(after),true),bb))return held('frame-current');
  const sa=await hashPrivate(aa),sb=await hashPrivate(bb);if(sa!==want.originalSHA)return held('original-sha');if(sb!==(rawScratch?want.rawCandidateSHA:want.candidateSHA))return held('candidate-sha');if(!currentRecord(candidate,source))return held('frame-current');
  if(await hashPrivate(copyReviewedFixedBytes(read(before),true))!==sa||await hashPrivate(copyReviewedFixedBytes(read(after),true))!==sb||currentRecord(candidate,source)!==r)return held('frame-current');
  return equalReviewedFixedBytes(copyReviewedFixedBytes(read(before),true),aa)&&equalReviewedFixedBytes(copyReviewedFixedBytes(read(after),true),bb)||held('frame-current');
 }catch(e){return held(e?.message==='host-context'?'context':'frame-exception');}
}
export async function verifyAdaptiveParagraphHostPreview({candidate,source,before,after,scale=1,surface='normal'}={}){
 try{
  const r=candidates.get(candidate);if(!r||r.stage!=='preview'||!['normal','sop','mobile'].includes(surface))return false;
  r.previewSurfaces.delete(surface);r.composedSurfaces.delete(surface);r.preview=r.previewSurfaces.size>0;
  if(!await matchesIsolatedAdaptivePreview(candidate,source,before,after,scale)||!currentRecord(candidate,source))return false;
  r.previewSurfaces.add(surface);return r.preview=true;
 }catch{return false;}
}
// Each accepted owner has exact before/after scope pixels, including
// unchanged pixels in that owner's source and target rectangles. Later
// sequential owners may modify only disjoint scope; terminal page receipt
// remains the last whole-frame proof, not a collection of partial claims.
export function captureAdaptiveOwnerPixelScope({original,expected,width,height,scopes,transform,readBefore,readAfter,current}={}){
 try{
  if(!reviewedFixedBytes(original)||!reviewedFixedBytes(expected)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000||lengthGet.call(original)!==width*height*4||lengthGet.call(expected)!==lengthGet.call(original)||!Array.isArray(scopes)||!scopes.length||scopes.length>40||!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite)||transform[0]<=0||transform[1]!==0||transform[2]!==0||transform[3]>=0||typeof readBefore!=='function'||typeof readAfter!=='function'||typeof current!=='function')return null;
  const [a,,,d,e,f]=transform,rects=scopes.map(q=>{if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3])throw Error('scope');return [Math.max(0,Math.floor(a*q[0]+e)),Math.max(0,Math.floor(d*q[3]+f)),Math.min(width,Math.ceil(a*q[2]+e)),Math.min(height,Math.ceil(d*q[1]+f))];});
  if(rects.some(q=>q[0]>=q[2]||q[1]>=q[3]))return null;
  const inside=(x,y)=>rects.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  // Only changed owner pixels may differ from the known prior ordinary
  // frame in the actual merge. Caller additionally supplies prior base.
  const cut=(image,q)=>{const out=new Uint8Array((q[2]-q[0])*(q[3]-q[1])*4);let k=0;for(let y=q[1];y<q[3];y++){const start=(y*width+q[0])*4,end=(y*width+q[2])*4;Uint8Array.prototype.set.call(out,Uint8Array.prototype.subarray.call(image,start,end),k);k+=end-start;}return out;};
  const samples=rects.map(q=>({q,before:cut(original,q),after:cut(expected,q)}));
  let valid=true;const pixels=()=>{try{return samples.every(({q,before,after})=>equalReviewedFixedBytes(readBefore(q),before)&&equalReviewedFixedBytes(readAfter(q),after));}catch{return false;}};
  const live=()=>{if(!valid)return false;try{return valid=pixels()&&current()===true&&pixels();}catch{return valid=false;}};
  const hashes=async()=>{const sides=await Promise.all(samples.map(async q=>[q.q,await hashPrivate(q.before),await hashPrivate(q.after)]));return Object.freeze({beforeRegionSha:boundedSourceSHA256(JSON.stringify(sides.map(q=>[q[0],q[1]]))),afterRegionSha:boundedSourceSHA256(JSON.stringify(sides.map(q=>[q[0],q[2]])))});};
  return live()?Object.freeze({current:live,contains:inside,rects:Object.freeze(rects.map(q=>Object.freeze(q))),hashes}):null;
 }catch{return null;}
}
// Validate the independently reopened raw optical and clipped frames again
// against the fresh actual host original. No source canvas or returned
// candidate byte array can supply this private one-use proof.
async function rebindRetainedAdaptiveHostFrame(frame,want,original,width,height,transform,current){
 try{
  if(!frame||frame.want!==want||width!==want.w||height!==want.h||!same(frame.transform,transform)||!reviewedFixedBytes(original)||!reviewedFixedBytes(frame.rawPixels)||!reviewedFixedBytes(frame.provedPixels)||original.length!==width*height*4||frame.rawPixels.length!==original.length||frame.provedPixels.length!==original.length||!current())return null;
  if(await hashPrivate(original)!==want.originalSHA||!current()||await hashPrivate(frame.rawPixels)!==want.rawCandidateSHA||!current()||await hashPrivate(frame.provedPixels)!==want.candidateSHA||!current())return null;
  const [a,b,c,d,e,f]=transform,point=(x,y)=>[a*x+c*y+e,b*x+d*y+f];
  return {raw:frame.rawPixels,proved:frame.provedPixels,point};
 }catch{return null;}
}
// Exact opaque-host bridge: existing independently verified native owners
// may require the original displayed canvas to remain opaque. Do not alter
// its context or rebuild/replace it. Only the retained same-scale genuine
// alpha-source frame may prove byte-for-byte equivalence; scratch/unknown
// contexts and any nonopaque or different pixel are refused.
function exactOpaqueHostBytes(p){
 if(!reviewedFixedBytes(p)||p.length%4)return false;
 for(let i=3;i<p.length;i+=4)if(p[i]!==255)return false;
 return true;
}
function bindAdaptiveOpaqueRetainedHostSource({before,after,original,base,frame,want,width,height,transform,onRefusal}={}){
 const refuse=reason=>{onRefusal?.(reason);return null;};
 try{
  if(!frame||frame.want!==want||want?.w!==width||want?.h!==height||!same(frame.transform,transform)||!reviewedFixedBytes(frame.sourcePixels)||frame.sourcePixels.length!==width*height*4)return refuse('host-context-retained-frame-held');
  if(!exactOpaqueHostBytes(original))return refuse('host-context-original-opacity-held');
  if(!exactOpaqueHostBytes(base))return refuse('host-context-base-opacity-held');
  if(!equalReviewedFixedBytes(frame.sourcePixels,original))return refuse('host-context-source-bytes-held');
  const sourcePixels=frame.sourcePixels,a=before.getContext('2d',{willReadFrequently:true}),b=after.getContext('2d',{willReadFrequently:true}),aa=a?.getContextAttributes?.(),ba=b?.getContextAttributes?.();
  if(!a||aa?.alpha!==false||aa.colorSpace!=='srgb')return refuse('host-context-original-attrs-held');
  if(!b||a===b||typeof ba?.alpha!=='boolean'||ba.colorSpace!=='srgb')return refuse('host-context-target-attrs-held');
  const targetAlpha=ba.alpha;let valid=true;
  return Object.freeze({current:()=>{try{const x=a.getContextAttributes(),y=b.getContextAttributes();return valid=valid&&before.getContext('2d')===a&&after.getContext('2d')===b&&x?.alpha===false&&x.colorSpace==='srgb'&&y?.alpha===targetAlpha&&y.colorSpace==='srgb'&&frame.sourcePixels===sourcePixels&&frame.want===want&&same(frame.transform,transform)&&equalReviewedFixedBytes(sourcePixels,original);}catch{return valid=false;}}});
 }catch{return null;}
}
// Existing genuine adaptive prior proof can identify only its own coarse
// vector boxes. Other native/figure/halo/placement boxes remain hard even
// when their coordinates happen to be identical.
function prepareAdaptivePriorVectorHostBoxes({priorProofs,refs,boxes,record,source,before,after,viewport,original,surface,current,vectorControl}={}){
 try{
  const densePrior=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
  if(!vectorControl||record.sourceProof.ownerRole!=='reviewed-native-raster-label-v1'||!hash(record.sourceProof.graphicGraphSHA)||!densePrior(priorProofs)||!priorProofs.length||priorProofs.length>3||new Set(priorProofs).size!==priorProofs.length)return null;
  const priorRefs=priorProofs.slice(),entries=[];
  for(const proof of priorRefs){
   const held=adaptivePlacementProofs.get(proof);if(!held||held.before!==before||held.after!==after||held.surface!==surface||held.row.role!=='reviewed-native-raster-label-v1'||held.row.graphicGraphSHA!==record.sourceProof.graphicGraphSHA||held.candidate.binding.sourceSha!==record.sourceProof.sourceSha||held.candidate.binding.pageNumber!==record.sourceProof.page||held.row.ordinal===record.sourceProof.sourceOrdinal||!same(held.record.sourceProof.allVectorScopes,record.sourceProof.allVectorScopes)||!Array.isArray(proof.protectedVectorBoxes)||!proof.protectedVectorBoxes.length)continue;
   const control=held.record.vectorControls?.get(viewport.scale);if(!control)continue;
   const coarse=proof.protectedVectorBoxes;if(!densePrior(coarse)||!coarse.every(q=>densePrior(q)&&q.length===4&&q.every(Number.isFinite)))continue;
   entries.push({proof,held,control,coarse,coarseRefs:coarse.slice(),coarseValues:coarse.map(q=>q.slice())});
  }
  if(!entries.length)return null;
  let valid=true;const structural=()=>densePrior(priorProofs)&&priorProofs.length===priorRefs.length&&priorRefs.every((p,i)=>ownData(priorProofs,String(i))===p)&&entries.every(e=>adaptivePlacementProofs.get(e.proof)===e.held&&e.proof.protectedVectorBoxes===e.coarse&&densePrior(e.coarse)&&e.coarse.length===e.coarseRefs.length&&e.coarseRefs.every((q,i)=>ownData(e.coarse,String(i))===q&&densePrior(q)&&q.length===4&&e.coarseValues[i].every((n,j)=>ownData(q,String(j))===n))&&e.held.record.vectorControls?.get(viewport.scale)===e.control&&e.held.record.composedSurfaces.has(surface));
  const priorCurrent=()=>{try{return valid=valid&&structural()&&current()===true&&structural()&&entries.every(e=>structural()&&currentRecord(e.held.candidate,e.held.source)===e.held.record&&structural()&&e.proof.scopeCurrent()===true&&structural())&&current()===true&&structural();}catch{return valid=false;}};
  if(!priorCurrent())return null;
  const eligible=entries.flatMap(e=>e.coarse.filter(q=>refs.filter(r=>r===q).length===1&&entries.filter(x=>x.coarse.includes(q)).length===1));
  const covered=nativeProtectedVectorHostCoveredBoxes(vectorControl,{original,viewport,boxes:eligible,current:priorCurrent});if(!covered?.length||!priorCurrent())return null;
  const indices=new Set(refs.flatMap((q,i)=>covered.includes(q)?[i]:[]));if(indices.size!==covered.length)return null;
  const remaining=boxes.filter((_,i)=>!indices.has(i));
  const prospective=target=>priorCurrent()&&entries.every(e=>nativeProtectedVectorProposedHostRetains(e.control,{target,current:priorCurrent}))&&priorCurrent();
  return Object.freeze({remaining:Object.freeze(remaining),prospective,priorCurrent});
 }catch{return null;}
}
// Apply only this independently proved optical owner delta to the actual
// ordinary direct-preview page. The exact existing owner merge rejects
// ordinary changed pixels and protected foreign owner boxes. Neither
// source nor ordinary translations outside the delta are repainted.
export async function mergeAdaptiveParagraphHostPreview({candidate,source,before,after,viewport,protectedBoxes,priorAdaptiveProofs=[],open,createCanvas,signal,surface='normal',current=()=>false,postCommit=()=>false,onStage}={}){
 let scratch=null,task=null,page=null,rollback=null,frameCurrent=null,hardDrift=false,observerReady=false,opaqueHost=null;
 // The host observer is inert until the branded candidate and actual
 // source/ordinary frame snapshots exist. An unbound caller cannot use
 // diagnostic refusal as a callback or touch a foreign host canvas.
 const note=phase=>{if(observerReady)try{onStage?.(phase);}catch{}};
 const held=phase=>{note(phase);if(frameCurrent&&!frameCurrent())throw Error('adaptive-preview-prior-frame-drift');return null;};
 try{
  const r=candidates.get(candidate),scale=viewport?.scale;
  if(!r||r.stage!=='preview'||r.source!==source||!r.valid||!['normal','sop','mobile'].includes(surface)||before===after||before?.width!==after?.width||before?.height!==after?.height||
   !Array.isArray(protectedBoxes)||protectedBoxes.length>2048||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||typeof postCommit!=='function'||signal?.aborted)return held('adaptive-host-input-held');
  const width=before.width,height=before.height,own=(a,i)=>Object.getOwnPropertyDescriptor(a,String(i))?.value,refs=Array.from({length:protectedBoxes.length},(_,i)=>own(protectedBoxes,i)),boxes=refs.map(q=>{if(!Array.isArray(q)||q.length!==4)throw Error('protected');const b=Array.from({length:4},(_,i)=>own(q,i));if(!b.every(Number.isFinite)||b[0]>=b[2]||b[1]>=b[3])throw Error('protected');return b;});
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000)return held('adaptive-host-input-held');
  const read=c=>copyReviewedFixedBytes(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data,true),original=read(before),base=read(after);
  const beforeRef=before,afterRef=after,transform=viewport?.transform?.slice();let valid=true,expectedAfter=base;
  const structural=()=>before===beforeRef&&after===afterRef&&before.width===width&&before.height===height&&after.width===width&&after.height===height&&viewport.scale===scale&&Array.isArray(viewport.transform)&&viewport.transform.length===6&&same(viewport.transform,transform)&&protectedBoxes.length===refs.length&&refs.every((q,i)=>own(protectedBoxes,i)===q&&q.length===4&&boxes[i].every((v,j)=>own(q,j)===v));
  frameCurrent=()=>{try{const ok=structural()&&(!opaqueHost||opaqueHost.current())&&equalReviewedFixedBytes(read(before),original)&&equalReviewedFixedBytes(read(after),expectedAfter)&&structural();if(!ok)hardDrift=true;return ok;}catch{hardDrift=true;return false;}};
  observerReady=true;
  const live=()=>{if(!valid||signal?.aborted)return valid=false;try{
   if(!frameCurrent())return valid=false;
   const owner=currentRecord(candidate,source);if(!frameCurrent()||owner!==r)return valid=false;
   const caller=current();if(!frameCurrent()||caller!==true)return valid=false;
   const still=currentRecord(candidate,source);if(!frameCurrent()||still!==r)return valid=false;
   return true;
  }catch{frameCurrent();return valid=false;}};
  if(!live())return held('adaptive-host-current-held');
  // Diagnose an incompatible original host before the expensive scratch
  // proof; opaque contexts require the exact retained same-scale source.
  const originalAttrs=before.getContext('2d',{willReadFrequently:true})?.getContextAttributes?.();
  if(originalAttrs?.alpha!==true||originalAttrs.colorSpace!=='srgb'){
   const contextHeld=reason=>{if(r.sourceProof.ownerRole==='reviewed-native-raster-label-v1')note('native-raster-label-carrier-reason:'+reason);return held('adaptive-host-context-held');};
   if(originalAttrs?.alpha!==false||originalAttrs.colorSpace!=='srgb')return contextHeld('host-context-original-attrs-held');
   let contextRefusal='host-context-retained-frame-held';
   opaqueHost=bindAdaptiveOpaqueRetainedHostSource({before,after,original,base,frame:r.hostFrames?.get(scale),want:r.expectedHost.get(scale),width,height,transform,onRefusal:reason=>{contextRefusal=reason;}});
   if(!opaqueHost)return contextHeld(contextRefusal);
   if(!opaqueHost.current()||!live())return contextHeld('host-context-current-held');
  }
  if(!live()||!await ensureAdaptiveParagraphPreviewScale({candidate,source,scale,open,createCanvas,signal})||!live())return held('adaptive-host-scale-held');
  r.previewSurfaces.delete(surface);r.composedSurfaces.delete(surface);r.preview=r.previewSurfaces.size>0;
  let derivedPixels,point,retainedProof=null;
  const retainedFrame=r.hostFrames?.get(scale);
  if(opaqueHost&&!retainedFrame)return held('adaptive-host-context-held');
  if(retainedFrame){
   // A retained frame is one-use even if a later current or host check
   // refuses. The normal independent scratch path remains for new scales
   // and subsequent attempts; no fallback is tried on a stale receipt.
   r.hostFrames.delete(scale);
   retainedProof=await rebindRetainedAdaptiveHostFrame(retainedFrame,r.expectedHost.get(scale),original,width,height,transform,live);
   if(!retainedProof||!live())return held('adaptive-host-frame-proof-held');
   if(opaqueHost){note('adaptive-host-opaque-source-equivalent-current');if(!live())return held('adaptive-host-current-held');}
   derivedPixels=retainedProof.raw;point=retainedProof.point;note('adaptive-host-retained-frame-current');
   if(!live())return held('adaptive-host-current-held');
  }else{
   scratch=createCanvas(width,height);if(scratch===before||scratch===after||!prepareReviewedSingletonHostRasterContext(scratch)||!live())return held('adaptive-host-scratch-held');
   task=open(copyReviewedFixedBytes(r.bytes),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;page=await pdf.getPage(candidate.binding.pageNumber);
   const v=page.getViewport({scale});if(page.rotate!==0||Math.ceil(v.width)!==width||Math.ceil(v.height)!==height||!same(v.transform,transform)||!live())return held('adaptive-host-viewport-held');
   await page.render({canvas:scratch,viewport:v,background:'white'}).promise;
   if(!live())return held('adaptive-host-current-held');
   const diagnostic={};
   if(!await matchesIsolatedAdaptivePreview(candidate,source,before,scratch,scale,true,diagnostic))return held('adaptive-host-'+(diagnostic.reason??'frame-proof')+'-held');
   derivedPixels=read(scratch);point=(x,y)=>v.convertToViewportPoint(x,y);
  }
  if(!live()||!equalReviewedFixedBytes(read(before),original)||!equalReviewedFixedBytes(read(after),base))return held('adaptive-host-current-held');
  const clip=clipAdaptivePreviewFrame({original:{w:width,h:height,pixels:new Uint8ClampedArray(original),point},derived:{w:width,h:height,pixels:new Uint8ClampedArray(derivedPixels),point},scopes:[...candidate.binding.sourceScopes,...candidate.binding.targetScopes],protectedScopes:r.sourceProof.protectedScopes});
  if(!clip||await pixelSHA(clip.frame)!==r.expectedHost.get(scale)?.candidateSHA||retainedProof&&!equalReviewedFixedBytes(copyReviewedFixedBytes(clip.frame.pixels,true),retainedProof.proved)||!live())return held('adaptive-host-clip-held');
  const vectorControl=r.vectorControls?.get(scale),priorVector=prepareAdaptivePriorVectorHostBoxes({priorProofs:priorAdaptiveProofs,refs,boxes,record:r,source,before,after,viewport,original,surface,current:live,vectorControl});
  if(priorVector){note('adaptive-host-prior-vector-exact-current');if(!live()||!priorVector.priorCurrent())return held('adaptive-host-prior-delta-held');}
  let deltaReason='host-prior-delta-input-held';
  const reasonMap={'input':'host-prior-delta-input-held','base-delta':'host-prior-base-delta-held','protected-delta':'host-prior-protected-delta-held','empty-delta':'host-prior-empty-delta-held','exception':'host-prior-delta-exception-held'};
  const delta=mergeReviewedDamagedPreviewPixels(original,base,copyReviewedFixedBytes(clip.frame.pixels,true),width,height,priorVector?.remaining??boxes,reason=>{deltaReason=reasonMap[reason]??'host-prior-delta-input-held';});
  const deltaHeld=reason=>{if(r.sourceProof.ownerRole==='reviewed-native-raster-label-v1')note('native-raster-label-carrier-reason:'+reason);return held('adaptive-host-prior-delta-held');};
  if(!delta)return deltaHeld(deltaReason);
  if(opaqueHost&&!exactOpaqueHostBytes(delta.merged))return deltaHeld('host-prior-delta-opacity-held');
  if(r.sourceProof.vectorCount&&!vectorControl||vectorControl&&!nativeProtectedVectorTargetCurrent(vectorControl,{target:delta.merged,current:live}))return deltaHeld('host-prior-delta-vector-held');
  if(priorVector&&!priorVector.prospective(delta.merged))return deltaHeld('host-prior-vector-proposal-held');
  if(!live())return deltaHeld('host-prior-delta-current-held');
  const ctx=after.getContext('2d'),write=p=>{const img=ctx.createImageData(width,height);Uint8ClampedArray.prototype.set.call(img.data,p);ctx.putImageData(img,0,0);};
  rollback=()=>{write(base);expectedAfter=base;if(!equalReviewedFixedBytes(read(after),base))throw Error('adaptive-preview-rollback');};
  write(delta.merged);expectedAfter=delta.merged;
  if(!live()||!equalReviewedFixedBytes(read(after),delta.merged)||!equalReviewedFixedBytes(read(before),original)){rollback();rollback=null;return held('adaptive-host-write-held');}
  // The same prior-owner physical verifier used by the existing retained
  // route runs against this actual merged plate. Rejection rolls back only
  // this owner before any receipt can be published.
  const priorProtected=postCommit();if(!frameCurrent()||priorProtected!==true||priorVector&&(!priorVector.priorCurrent()||!frameCurrent())){rollback();rollback=null;return held('adaptive-host-prior-protected-held');}
  if(page){page.cleanup();page=null;}if(task){await task.destroy();task=null;}if(scratch){scratch.width=scratch.height=1;scratch=null;}
  if(!live()||!equalReviewedFixedBytes(read(after),delta.merged)||!equalReviewedFixedBytes(read(before),original)){rollback();rollback=null;return held('adaptive-host-cleanup-held');}
  // Before relinquishing full-frame custody, seal exactly the independent
  // source and target geometry and prove every changed pixel belongs to it.
  // Subsequent owner merges must protect these rectangles as prior owners.
  const readRect=(canvas,q)=>copyReviewedFixedBytes(canvas.getContext('2d',{willReadFrequently:true}).getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data,true);
  const scoped=captureAdaptiveOwnerPixelScope({original,expected:delta.merged,width,height,scopes:[...candidate.binding.sourceScopes,...candidate.binding.targetScopes],transform,readBefore:q=>readRect(before,q),readAfter:q=>readRect(after,q),current:()=>!signal?.aborted&&structural()&&currentRecord(candidate,source)===r&&current()===true&&currentRecord(candidate,source)===r&&(!opaqueHost||opaqueHost.current())});
  if(!scoped||!live()){rollback();rollback=null;return held('adaptive-host-scope-held');}
  for(let i=0;i<base.length;i+=4){if(base[i]===delta.merged[i]&&base[i+1]===delta.merged[i+1]&&base[i+2]===delta.merged[i+2]&&base[i+3]===delta.merged[i+3])continue;const index=i/4;if(!scoped.contains(index%width,Math.floor(index/width))){rollback();rollback=null;return held('adaptive-host-outside-owner-held');}}
  if(!live()||!scoped.current()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  const protectedVectorBoxes=vectorControl?r.sourceProof.allVectorScopes.map(q=>displayProtectedRect(q,viewport)):[];if(protectedVectorBoxes.some(q=>!q)||!live()||vectorControl&&!nativeProtectedVectorTargetCurrent(vectorControl,{target:read(after),current:live})||!live()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  const ownerScopeCurrent=opaqueHost?()=>opaqueHost.current()&&scoped.current()&&opaqueHost.current():scoped.current;
  const scopeCurrent=vectorControl?captureNativeVectorHostScopeCurrent({token:vectorControl,scopeCurrent:ownerScopeCurrent,readActual:()=>read(after)}):ownerScopeCurrent;
  const terminalCurrent=vectorControl?()=>live()&&scopeCurrent()&&frameCurrent():live;
  const result=Object.freeze({current:terminalCurrent,scopeCurrent,pixelScopes:scoped.rects,protectedVectorBoxes:Object.freeze(protectedVectorBoxes.map(q=>Object.freeze(q))),changed:delta.changed,previewOnly:true,wholePageComposed:true});
  const identity=r.sourceProof,labelEligible=identity.ownerRole==='reviewed-native-raster-label-v1'&&candidate.binding.ownerRole===identity.ownerRole&&candidate.binding.typedLabelRole===identity.typedLabelRole&&candidate.binding.canonicalTargetSHA===identity.canonicalTargetSha&&hash(identity.canonicalTargetSha)&&candidate.binding.sourceRowSHA===identity.sourceRowSha&&candidate.binding.sourceAnchorSHA===identity.sourceAnchorSha&&candidate.binding.graphicGraphSHA===identity.graphicGraphSHA&&hash(identity.graphicGraphSHA),eligible=(!identity.ownerRole||labelEligible)&&hash(identity.sourceSha)&&hash(identity.sourceRowSha)&&hash(identity.sourceAnchorSha)&&hash(identity.targetSha),
   groupEligible=['reviewed-native-paragraph-v1','native-reviewed-complete-reading'].includes(identity.ownerRole)&&hash(identity.sourceSha)&&hash(identity.sourceGroupSha)&&hash(identity.targetSha)&&Array.isArray(identity.members)&&identity.members.length>=2&&identity.members.length<=4&&identity.members.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n===identity.members[i-1]+1))&&candidate.binding.ownerRole===identity.ownerRole&&candidate.binding.sourceGroupSha===identity.sourceGroupSha&&same(candidate.binding.members,identity.members),
   region=eligible||groupEligible?await scoped.hashes().catch(()=>null):null;
  if(!scopeCurrent()||!terminalCurrent()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  if(region&&eligible&&Number.isSafeInteger(identity.sourceOrdinal)&&identity.sourceOrdinal>=0&&identity.page===candidate.binding.pageNumber&&identity.sourceSha===candidate.binding.sourceSha&&identity.targetSha===candidate.binding.targetSha&&hash(region.beforeRegionSha)&&hash(region.afterRegionSha)&&region.beforeRegionSha!==region.afterRegionSha){
   const geometrySha=boundedSourceSHA256(JSON.stringify([candidate.binding.sourceScopes,candidate.binding.targetScopes,scoped.rects,transform,boxes]));
   if(hash(geometrySha))adaptivePlacementProofs.set(result,{before,after,source,record:r,candidate,surface,row:Object.freeze({ordinal:identity.sourceOrdinal,sourceSha:identity.sourceRowSha,targetSha:labelEligible?identity.canonicalTargetSha:identity.targetSha,...(labelEligible?{role:identity.ownerRole,typedLabelRole:identity.typedLabelRole,displayTargetSha:identity.targetSha,graphicGraphSHA:identity.graphicGraphSHA}:{}),anchorSha:identity.sourceAnchorSha,geometrySha,beforeRegionSha:region.beforeRegionSha,afterRegionSha:region.afterRegionSha,changedPixels:delta.changed,sourceLines:candidate.binding.sourceScopes.length,targetLines:candidate.binding.targetScopes.length,kind:'adaptive-owner-region',previewOnly:true,saveVerified:false})});
  }
  if(region&&groupEligible&&identity.page===candidate.binding.pageNumber&&identity.sourceSha===candidate.binding.sourceSha&&identity.targetSha===candidate.binding.targetSha&&hash(region.beforeRegionSha)&&hash(region.afterRegionSha)&&region.beforeRegionSha!==region.afterRegionSha){
   const geometrySha=boundedSourceSHA256(JSON.stringify([candidate.binding.sourceScopes,candidate.binding.targetScopes,scoped.rects,transform,boxes]));
   if(hash(geometrySha))adaptiveGroupPlacementProofs.set(result,{before,after,source,record:r,candidate,surface,group:Object.freeze({role:identity.ownerRole,members:Object.freeze(identity.members.slice()),sourceSHA:identity.sourceGroupSha,targetSHA:identity.targetSha,geometrySha,beforeRegionSha:region.beforeRegionSha,afterRegionSha:region.afterRegionSha,changedPixels:delta.changed,sourceLines:candidate.binding.sourceScopes.length,targetLines:candidate.binding.targetScopes.length,kind:'adaptive-reviewed-paragraph-region',previewOnly:true,saveVerified:false})});
  }
  rollback=null;r.previewSurfaces.add(surface);r.composedSurfaces.add(surface);r.preview=true;
  return result;
 }catch(e){frameCurrent?.();if(rollback){rollback();rollback=null;}if(hardDrift)throw Error('adaptive-preview-prior-frame-drift');return held('adaptive-host-exception-held');}finally{if(rollback)rollback();page?.cleanup();await task?.destroy();if(scratch)scratch.width=scratch.height=1;if(hardDrift)throw Error('adaptive-preview-prior-frame-drift');}
}
// Only the completed layout path registers genuine host merge receipts.
// An observer cannot mint them from layout text, a candidate or a canvas.
export function bindAdaptivePlacementObservation({before,after,edition,page,proofs,terminal}={}){
 try{
  if(!before||!after||before===after||adaptivePlacementFrames.has(after)||!hash(edition)||!Number.isSafeInteger(page)||page<1||!Array.isArray(proofs)||proofs.length<1||proofs.length>4)return false;
  const entries=proofs.map(p=>({proof:p,held:adaptivePlacementProofs.get(p)})),last=terminal??proofs.at(-1);
  const terminalRecord=()=>adaptivePlacementProofs.get(last)??adaptiveGroupPlacementProofs.get(last),terminalHeld=terminalRecord();
  const exact=h=>h&&h.before===before&&h.after===after&&h.candidate.binding.sourceSha===edition&&h.candidate.binding.pageNumber===page;
  if(!exact(terminalHeld)||entries.some(({held})=>!exact(held))||new Set(entries.map(x=>x.held.row.ordinal)).size!==entries.length)return false;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const terminalCurrent=()=>terminalRecord()===terminalHeld&&currentRecord(terminalHeld.candidate,terminalHeld.source)===terminalHeld.record&&terminalHeld.record.composedSurfaces.has(terminalHeld.surface)&&last.current()===true;
   return valid=terminalCurrent()&&entries.every(({proof,held})=>adaptivePlacementProofs.get(proof)===held&&currentRecord(held.candidate,held.source)===held.record&&held.record.composedSurfaces.has(held.surface)&&proof.scopeCurrent()===true)&&terminalCurrent();
  }catch{return valid=false;}};
  if(!live())return false;adaptivePlacementFrames.set(after,{before,edition,page,live,rows:Object.freeze(entries.map(x=>x.held.row))});return true;
 }catch{return false;}
}
export function readAdaptivePlacementObservation({before,after,edition,page}={}){
 try{const record=after&&adaptivePlacementFrames.get(after);if(!record||record.before!==before||record.edition!==edition||record.page!==page||record.live()!==true)return null;const rows=record.rows;if(record.live()!==true)return null;return Object.freeze({schema:'adaptive-owner-preview-placement-v1',edition,page,rows});}catch{return null;}
}

// Only a genuine completed whole-group host merge can identify physical
// group placement. Multiple members are one approved target and one pixel
// owner; no per-member translation/Save/semantic grant is inferred.
export function bindAdaptiveGroupPlacementObservation({before,after,edition,page,proofs,terminal}={}){
 try{
  if(!before||!after||before===after||adaptiveGroupPlacementFrames.has(after)||!hash(edition)||!Number.isSafeInteger(page)||page<1||!Array.isArray(proofs)||proofs.length<1||proofs.length>4)return false;
  const entries=proofs.map(proof=>({proof,held:adaptiveGroupPlacementProofs.get(proof)})),terminalHeld=adaptiveGroupPlacementProofs.get(terminal)??adaptivePlacementProofs.get(terminal);
  const exact=h=>h&&h.before===before&&h.after===after&&h.candidate.binding.sourceSha===edition&&h.candidate.binding.pageNumber===page;
  if(!exact(terminalHeld)||entries.some(({held})=>!exact(held)))return false;
  const members=entries.flatMap(({held})=>held.group.members);
  if(new Set(members).size!==members.length||new Set(proofs).size!==proofs.length)return false;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const terminalCurrent=()=> (adaptiveGroupPlacementProofs.get(terminal)??adaptivePlacementProofs.get(terminal))===terminalHeld&&currentRecord(terminalHeld.candidate,terminalHeld.source)===terminalHeld.record&&terminalHeld.record.composedSurfaces.has(terminalHeld.surface)&&terminal.current()===true;
   return valid=terminalCurrent()&&entries.every(({proof,held})=>adaptiveGroupPlacementProofs.get(proof)===held&&currentRecord(held.candidate,held.source)===held.record&&held.record.composedSurfaces.has(held.surface)&&proof.scopeCurrent()===true)&&terminalCurrent();
  }catch{return valid=false;}};
  if(!live())return false;adaptiveGroupPlacementFrames.set(after,{before,edition,page,live,groups:Object.freeze(entries.map(x=>x.held.group))});return true;
 }catch{return false;}
}
export function readAdaptiveGroupPlacementObservation({before,after,edition,page}={}){
 try{const r=after&&adaptiveGroupPlacementFrames.get(after);if(!r||r.before!==before||r.edition!==edition||r.page!==page||r.live()!==true)return null;const groups=r.groups;if(r.live()!==true)return null;return Object.freeze({schema:'adaptive-reviewed-paragraph-preview-placement-v1',edition,page,groups});}catch{return null;}
}

// A progressive display is a distinct copy of an actually accepted host
// frame. Working canvases remain private: a later asynchronous owner may
// fail/rollback, so it cannot expose its uncommitted pixels to the UI.
const adaptiveProgressiveDisplays=new WeakMap(),adaptiveProgressiveDisplayCanvases=new WeakSet();
export function readAdaptiveProgressiveDisplay(token){
 try{const r=adaptiveProgressiveDisplays.get(token);return r?.live()===true?Object.freeze({schema:'adaptive-owner-progressive-preview-v1',edition:r.edition,page:r.page,before:r.display[0],after:r.display[1],rows:r.rows,previewOnly:true,complete:false,saveVerified:false}):null;}catch{return null;}
}
export function advanceAdaptiveProgressiveDisplay({prior=null,before,after,edition,page,proofs,current,createCanvas,publish}={}){
 let old,display,rollback=null,undo=null,pending=null;
 try{
  if(!before||!after||before===after||!hash(edition)||!Number.isSafeInteger(page)||page<1||!Array.isArray(proofs)||proofs.length<1||proofs.length>4||typeof current!=='function'||typeof createCanvas!=='function'||typeof publish!=='function')return null;
  const accepted=proofs.slice(),entries=accepted.map(proof=>({proof,held:adaptivePlacementProofs.get(proof)})),terminal=accepted.at(-1),width=before.width,height=before.height;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>1440000||after.width!==width||after.height!==height||
    entries.some(({held})=>!held||held.before!==before||held.after!==after||held.candidate.binding.sourceSha!==edition||held.candidate.binding.pageNumber!==page)||new Set(entries.map(x=>x.held.row.ordinal)).size!==entries.length)return null;
  const context=c=>{const x=c.getContext('2d',{willReadFrequently:true});if(!x||x.getContextAttributes?.().colorSpace!=='srgb')throw Error('progressive-canvas');return x;};
  const read=c=>copyReviewedFixedBytes(context(c).getImageData(0,0,width,height).data,true);
  const writeCanvas=(c,pixels)=>{const x=context(c),data=x.createImageData(width,height);data.data.set(pixels);x.putImageData(data,0,0);};
  const equal=(a,b)=>equalReviewedFixedBytes(a,b),original=read(before),expected=read(after);
  if(original.length!==width*height*4||expected.length!==original.length)return null;
  old=prior===null?null:adaptiveProgressiveDisplays.get(prior);
  if(prior!==null&&(!old||old.before!==before||old.after!==after||old.edition!==edition||old.page!==page||old.proofs.length+1!==accepted.length||!old.proofs.every((proof,i)=>proof===accepted[i])||!old.live()||!equal(original,old.original)))return null;
  if(!old&&accepted.length!==1)return null;
  let valid=true,retired=false,transitioning=false;
  const structural=()=>before.width===width&&before.height===height&&after.width===width&&after.height===height&&proofs.length===accepted.length&&accepted.every((proof,i)=>proofs[i]===proof&&adaptivePlacementProofs.get(proof)===entries[i].held);
  const sources=()=>{if(!valid||retired)return false;try{
   if(!structural()||current()!==true||!structural())return valid=false;
   for(const {proof,held} of entries){if(!structural()||currentRecord(held.candidate,held.source)!==held.record||!held.record.composedSurfaces.has(held.surface)||!structural()||proof.scopeCurrent()!==true||!structural())return valid=false;}
   return valid=current()===true&&structural();
  }catch{return valid=false;}};
  const working=()=>sources()&&terminal.current()===true&&structural()&&equal(read(before),original)&&equal(read(after),expected);
  if(!working())return null;
  display=old?old.display:Object.freeze([createCanvas(width,height),createCanvas(width,height)]);
  if(!display.every(c=>c&&c!==before&&c!==after&&c.width===width&&c.height===height)||display[0]===display[1]||!working())return null;
  if(!old){
   if(!display.every(c=>c.isConnected===false&&!adaptiveProgressiveDisplayCanvases.has(c)&&!c.id&&read(c).every(v=>v===0))||!working())return null;
   for(const c of display)adaptiveProgressiveDisplayCanvases.add(c);
   writeCanvas(display[0],original);writeCanvas(display[1],expected);
  }else{if(!old.beginTransition())return null;rollback=()=>{try{writeCanvas(display[1],old.expected);}finally{old.endTransition();}};writeCanvas(display[1],expected);}
  const displayFixed=()=>display.every(c=>c.width===width&&c.height===height)&&equal(read(display[0]),original)&&equal(read(display[1]),expected);
  if(!displayFixed()||!working()||!displayFixed())throw Error('progressive-readback');
  const live=()=>{if(!valid||retired)return false;try{if(transitioning){sources();return false;}return valid=displayFixed()&&sources()&&displayFixed();}catch{return valid=false;}};
  if(!live())throw Error('progressive-current');
  const token=Object.freeze({previewOnly:true,complete:false,saveVerified:false}),rows=Object.freeze(entries.map(x=>x.held.row));
  pending={before,after,edition,page,proofs:Object.freeze(accepted),original,expected,display,rows,live,beginTransition:()=>{if(transitioning||!live())return false;transitioning=true;return true;},endTransition:()=>{transitioning=false;return live();},retire:()=>{retired=true;}};
  adaptiveProgressiveDisplays.set(token,pending);
  // App registers its undo before touching DOM; synchronous publication
  // may observe only this candidate, never grant full-frame authority.
  const registerUndo=fn=>{if(undo||typeof fn!=='function')return false;undo=fn;return true;};
  if(publish(token,registerUndo)!==true||!undo||!live()||!working()||!displayFixed())throw Error('progressive-publish-held');
  old?.retire();rollback=null;undo=null;return token;
 }catch{pending?.retire();try{rollback?.();}catch{}try{undo?.();}catch{}return null;}
}
// Actual Save host must reopen its own final bytes and independently verify
// all current native host scales and exact text items. The generic two-
// rectangle paint/fit checker alone cannot authorize this new geometry.
export async function verifyAdaptiveParagraphHostSave({candidate,source,output,open,createCanvas,signal}={}){
 try{
  const r=currentRecord(candidate,source);if(!r||r.stage!=='save'||!r.preview)return false;r.save=false;if(!eqBytes(output,r.bytes)||typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return false;
  if(await digest(output)!==candidate.binding.sha||!currentRecord(candidate,source))return false;
  for(const [scale,want] of r.expectedHost){
   if(signal?.aborted||!currentRecord(candidate,source))return false;
   const readAt=[1,1.8,2.7,4,5].includes(scale)?readReviewedSingletonHostPageAtScale:readReviewedVisiblePreviewPageAtScale;const page=await readAt(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),output,candidate.binding.pageNumber,createCanvas,signal,scale);
   if(!page||page.renders.length!==1||JSON.stringify(page.items)!==r.items||page.renders[0].w!==want.w||page.renders[0].h!==want.h||await pixelSHA(page.renders[0])!==want.candidateSHA||!currentRecord(candidate,source))return false;
  }
  if(await digest(output)!==candidate.binding.sha||!currentRecord(candidate,source))return false;
  return r.save=true;
 }catch{return false;}
}
export function readAdaptiveParagraphHostReceipt(candidate,source){
 const r=currentRecord(candidate,source);return r?.stage==='save'&&r.preview===true&&r.save===true?Object.freeze({binding:candidate.binding,target:r.target,read:()=>{const p=currentRecord(candidate,source);return p?copyReviewedFixedBytes(p.bytes):null;},current:()=>Boolean(currentRecord(candidate,source)),physicalAcceptance:'verified-preview-save'}):null;
}

// Immediate web Preview receipt is available per independently verified
// actual surface and never masquerades as a saved/downloadable file.
export function readAdaptiveParagraphPreviewReceipt(candidate,source,surface='normal'){
 const r=currentRecord(candidate,source);return r?.stage==='preview'&&r.previewSurfaces.has(surface)?Object.freeze({binding:candidate.binding,target:r.target,...(r.sourceProof?.ownerRole==='reviewed-native-raster-label-v1'?{canonicalTarget:r.sourceProof.canonicalTarget,canonicalTargetSHA:r.sourceProof.canonicalTargetSha}:{}),previewVerified:true,verifiedSurfaces:Object.freeze([...r.previewSurfaces]),wholePageComposed:r.composedSurfaces.has(surface),composedSurfaces:Object.freeze([...r.composedSurfaces]),saveVerified:false,read:()=>{const p=currentRecord(candidate,source);return p&&p.sourceProof?.ownerRole!=='reviewed-native-raster-label-v1'&&!p.previewClipped&&p.previewSurfaces.has(surface)?copyReviewedFixedBytes(p.bytes):null;},current:()=>Boolean(currentRecord(candidate,source)?.previewSurfaces.has(surface)),physicalAcceptance:'verified-preview-only'}):null;
}
