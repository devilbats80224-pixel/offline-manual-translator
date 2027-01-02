import {bindAdaptiveTransparentTargetClip} from './pdf-native-display-replacement.mjs';
import {prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent,captureNativeVectorHostDelta,observeNativeVectorHostMismatch} from './native-vector-optical-protection.mjs';
import {readRecoveredAuthoredInkPolicy,readRecoveredAuthoredInkPolicyAtContinuation,recoveredAuthoredTargetRunsCurrent} from './pdf-adaptive-paragraph-style.mjs';
import {prepareNativeProtectedNeighborSupport,readNativeProtectedNeighborInkScopes,readNativeProtectedNeighborEnvelopeScopes,nativeProtectedNeighborTargetCurrent,nativeProtectedNeighborHostDeltaCurrent} from './native-protected-neighbor-optical.mjs';
import {proveRecoveredOverlappingSourceRows} from './native-recovered-overlap-optical.mjs';
import {readStableBodyCarryData} from './pdf-preview-scope.mjs';
// A distinct adaptive ordinary-primary physical candidate. Source-only
// receipt must come from the exact owner adapter; the result remains held
// until the normal worker/host Preview and Save receipt checks admit it.
import {planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy,prepareAdaptiveParagraphPixelOccupancy,prepareAdaptiveClippedPixelOccupancy,proveAdaptiveParagraphFramesStreaming,deriveAdaptiveParagraphBackdrop,clipAdaptivePreviewFrame,deriveAdaptiveRecordedSourceScopes,deriveAdaptiveMeasuredSourceScopes,deriveRecoveredRecordedSourceScopes} from './pdf-paragraph-reflow.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers,appendNativeLogicalRoleImageOperators,scopedCjkGlyphCoverage} from './pdf-native-chinese-carrier.mjs';
import {encodeNativeUniformPalettePng} from './native-uniform-palette-png.mjs';
import {captureOrdinaryAdaptiveSourceBytes,readAdaptiveParagraphSource,recoveredCarrierIssuedSourceCurrent} from './native-ordinary-primary-adaptive-source.mjs';
import {bindRecoveredAuthoredCurrentContinuation} from './native-adaptive-authored-font.mjs';
import {PDFDocument} from 'pdf-lib';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale,readReviewedVisiblePreviewPageAtScale,readReviewedVisiblePreviewFrameGeometry,readAdaptiveAuthoredSourcePageAtScale,readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveAuthoredSourceFilterSession,prepareAdaptiveOpticalTargetImageSession,prepareAdaptiveDirectGlyphLayerRenderSession,prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {mergeReviewedDamagedPreviewPixels} from './native-reviewed-damaged-host.mjs';
import {prepareReviewedDirectGlyphLayerPdf} from './native-authored-color-witness.mjs';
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
// Pure row rasterization: no full source or derivative PDF is opened.
// The optional alpha plane is a visual sample only, never paint authority.
const adaptiveRasterCanvasCustody=new WeakMap(),recoveredCarrierCurrentContinuations=new WeakSet();
export async function rasterizeAdaptiveStyledRows({rows,createCanvas,current,encodePNG=true,captureAlpha=false,authoredInkPolicy=null,authoredTargetPlan=null}){
 try{
  if(!Array.isArray(rows)||!rows.length||rows.length>24||!scopedCjkGlyphCoverage(createCanvas)||!current())return null;
  const policy=authoredInkPolicy?readRecoveredAuthoredInkPolicy(authoredInkPolicy,rows.map(r=>r.localized).join('')):null;if(authoredInkPolicy&&!policy||policy&&captureAlpha)return null;
  if(policy){
   if(!authoredTargetPlan?.complete||!Object.isFrozen(authoredTargetPlan)||!Object.isFrozen(authoredTargetPlan.lines)||authoredTargetPlan.lines.length!==rows.length||authoredTargetPlan.lines.some((l,i)=>!same([l.scope,l.text,{x:l.x,y:l.y,size:l.size},l.runs],[rows[i].box,rows[i].localized,rows[i].placement,rows[i].runs]))||authoredTargetPlan.lines.map(r=>r.text).join('')!==policy.target||!recoveredAuthoredTargetRunsCurrent(authoredInkPolicy,policy.target,authoredTargetPlan.lines.flatMap(r=>r.runs)))return null;
   const ownerCurrent=current;rows=authoredTargetPlan.lines.map(l=>Object.freeze({box:l.scope,localized:l.text,placement:Object.freeze({x:l.x,y:l.y,size:l.size}),runs:l.runs}));current=()=>{
    if(recoveredCarrierCurrentContinuations.has(ownerCurrent)){
     const next=readRecoveredAuthoredInkPolicyAtContinuation(authoredInkPolicy,policy.target,ownerCurrent);
     if(next!==undefined)return next===policy;
    }
    return !!readRecoveredAuthoredInkPolicy(authoredInkPolicy,policy.target)&&ownerCurrent()===true&&!!readRecoveredAuthoredInkPolicy(authoredInkPolicy,policy.target);
   };
  }
  const allowed=ink=>policy?policy.palette.includes(ink):ink==='#000000';
  const out=[],selectableRows=[],opticalTiles=[],actualTiles=[],pngs=[],used=new WeakSet();let selectablePossible=true;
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
    if(![l,b,r,t,x,y,size].every(Number.isFinite)||size<=0||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!Array.isArray(row.runs)||!row.runs.length||row.runs.map(v=>v.text).join('')!==row.localized||row.runs.some(v=>!allowed(v.ink))||!current())return null;
    canvas=createCanvas(w,h);if(!canvas||used.has(canvas))return null;used.add(canvas);const g=canvas.getContext('2d',{willReadFrequently:true}),at=(x-l)*4,baseline=h-(y-b)*4;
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
     if(policy&&/[^\s]/u.test(part.text)){
      let sample;try{
       sample=createCanvas(w,h);if(!sample||sample===canvas||used.has(sample))return null;used.add(sample);
       const sg=sample.getContext('2d',{willReadFrequently:true});sg.textAlign='left';sg.textBaseline='alphabetic';sg.font=fontFor(part,size);sg.fillStyle=part.ink;sg.fillText(part.text,start,baseline);
       const ink=part.ink.slice(1).match(/../gu).map(x=>parseInt(x,16)),sp=sg.getImageData(0,0,w,h).data;if(!reviewedFixedBytes(sp,true))return null;let drawn=false;
       for(let k=0;k<sp.length;k+=4)if(sp[k+3]){drawn=true;if(ink.some((v,j)=>Math.abs(v-sp[k+j])>Math.ceil(255/sp[k+3])))return null;}
       if(!drawn||!current())return null;
      }finally{if(sample)sample.width=sample.height=1;}
     }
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
    if(policy?count<1:count<12||count>w*h*.55)return null;
    if(captureAlpha){const alpha=new Uint8Array(w*h);for(let k=0;k<alpha.length;k++){const p=k*4,a=pixels[p+3];if(a&&(pixels[p]!==0||pixels[p+1]!==0||pixels[p+2]!==0))return null;alpha[k]=a;}actualTiles.push(Object.freeze({x:l,y:b,drawWidth:w/4,drawHeight:h/4,width:w,height:h,ink:'#000000',alpha}));}
    if(encodePNG){
     if(policy?.styleProjection==='authored-uniform-owner'&&policy.palette.length===1){
      const encoded=encodeNativeUniformPalettePng({pixels,width:w,height:h,ink:policy.palette[0],current});
      if(!encoded||!reviewedFixedBytes(encoded)||!current())return null;pngs.push(encoded);
     }else{if(typeof canvas.toBlob!=='function')return null;const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png||png.size>4*1024*1024||!current())return null;const encoded=new Uint8Array(await png.arrayBuffer());if(!reviewedFixedBytes(encoded)||!encoded.length||encoded.length!==png.size||!current())return null;pngs.push(encoded);}
    }
    opticalTiles.push({box:[l,b,l+w/4,b+h/4],width:w,height:h});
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
  if(!current())return null;const result={rows:out,opticalTiles,actualTiles,pngs,selectableRows:selectablePossible&&selectableRows.length&&selectableRows.length<=192?selectableRows:null};adaptiveRasterCanvasCustody.set(result,used);return result;
 }catch{return null;}
}
// Independently draw the same exact previously measured row layout.
 // The first actual draw already verified font glyph availability, each
 // authored role, actual advances and underline bounds. A second fresh
 // Canvas need not redo those measurements/probes; its actual independent
 // alpha must match the first byte-for-byte, so missing/fallback/different
 // glyphs or a changed font cannot pass.
export function redrawAdaptiveStyledAlphaTiles({rows,first,createCanvas,current}){
 try{
  const prior=adaptiveRasterCanvasCustody.get(first);if(!prior||!Array.isArray(rows)||rows.length!==first.actualTiles.length||typeof current!=='function')return null;
  const stamp=()=>JSON.stringify(rows.map(r=>[r.box,r.localized,r.placement,r.runs])),before=stamp(),refs=first.actualTiles.slice(),alphas=refs.map(t=>copyReviewedFixedBytes(t.alpha)),actualTiles=[],used=new WeakSet();
  const fixed=()=>stamp()===before&&first.actualTiles.length===refs.length&&refs.every((t,i)=>first.actualTiles[i]===t&&equalReviewedFixedBytes(t.alpha,alphas[i]));
  for(const [i,row] of rows.entries()){
   let c;try{
    if(!fixed()||current()!==true||!fixed())return null;const t=refs[i],[l,b,r,top]=row.box,{x,y,size}=row.placement,w=Math.floor((r-l)*4),h=Math.floor((top-b)*4),baseline=h-(y-b)*4,at=(x-l)*4;
    if(w!==t.width||h!==t.height||l!==t.x||b!==t.y||w/4!==t.drawWidth||h/4!==t.drawHeight||t.ink!=='#000000')return null;
    c=createCanvas(w,h);if(!c||prior.has(c)||used.has(c))return null;used.add(c);const g=c.getContext('2d',{willReadFrequently:true});g.textAlign='left';g.textBaseline='alphabetic';
    for(const part of row.runs){const start=at+part.advance*4;g.font=(part.italic?'italic ':'')+(part.bold?'bold ':'')+(size*4)+'px '+font;g.fillStyle=part.ink;g.fillText(part.text,start,baseline);
     if(part.underlineOffset!==undefined)g.fillRect(start,baseline+size*4*part.underlineOffset,part.width*4,size*4*part.underlineThickness);}
    const rgba=g.getImageData(0,0,w,h).data;if(!reviewedFixedBytes(rgba,true)||rgba.length!==w*h*4)return null;const alpha=new Uint8Array(w*h);for(let k=0;k<alpha.length;k++){const p=k*4,a=rgba[p+3];if(a&&(rgba[p]!==0||rgba[p+1]!==0||rgba[p+2]!==0))return null;alpha[k]=a;}
    if(!equalReviewedFixedBytes(alpha,alphas[i])||!fixed()||current()!==true||!fixed())return null;actualTiles.push(Object.freeze({...t,alpha}));
   }finally{if(c)c.width=c.height=1;}
  }
  return fixed()&&current()===true&&fixed()?{rows:first.rows.slice(),opticalTiles:first.opticalTiles.slice(),actualTiles,pngs:[],selectableRows:null}:null;
 }catch{return null;}
}
// Legacy optical PDF path still assembles the same independently painted
// row PNGs. Save can later assemble a previously sealed identical layout
// without translating, measuring, or drawing the glyphs again.
export async function assembleAdaptiveStyledRows({cleanBytes,pageNumber,raster,current,cleanRefCount=null}){
 try{
  if(!raster||!Array.isArray(raster.pngs)||raster.pngs.length!==raster.rows.length||raster.opticalTiles.length!==raster.rows.length||!current())return null;
  if(cleanRefCount!==null&&(!Number.isSafeInteger(cleanRefCount)||cleanRefCount<1||cleanRefCount>1024))return null;
  const doc=await PDFDocument.load(cleanBytes,{updateMetadata:false,throwOnInvalidObject:true,...(cleanRefCount!==null?{parseSpeed:1024}:{})}),page=doc.getPage(pageNumber-1),images=[];
  if(cleanRefCount!==null&&doc.context.enumerateIndirectObjects().length!==cleanRefCount||page.getRotation().angle!==0||!current())return null;
  for(const [i,t] of raster.opticalTiles.entries()){const png=raster.pngs[i];if(!reviewedFixedBytes(png)||!current())return null;const image=await doc.embedPng(copyReviewedFixedBytes(png));if(!current())return null;images.push({image,x:t.box[0],y:t.box[1],width:t.width/4,height:t.height/4});}
  if(!appendNativeLogicalRoleImageOperators(doc,page,images)||!current())return null;
  if(cleanRefCount!==null&&doc.context.enumerateIndirectObjects().length>cleanRefCount+2*raster.rows.length+2)return null;
  const visiblePdf=await doc.save({useObjectStreams:false,...(cleanRefCount!==null?{objectsPerTick:1024}:{})});return current()?{visiblePdf,rows:raster.rows,opticalTiles:raster.opticalTiles,selectableRows:raster.selectableRows}:null;
 }catch{return null;}
}
export async function paintAdaptiveStyledRows({cleanBytes,pageNumber,rows,createCanvas,current,cleanRefCount=null,authoredInkPolicy=null,authoredTargetPlan=null}){
 const raster=await rasterizeAdaptiveStyledRows({rows,createCanvas,current,authoredInkPolicy,authoredTargetPlan});return raster&&current()?assembleAdaptiveStyledRows({cleanBytes,pageNumber,raster,current,cleanRefCount}):null;
}
// A visual wrap owns all original target characters, even the separator
// preceding a natural line break. The separator retains its measured
// advance and exact run text; no trim, normalization or character loss.
// Only ordinary ASCII boundary spaces are admitted here; Save still needs
// exact native selectable evidence and is not inferred from optical paint.
export function matchesAdaptivePreviewLineContract(lines,target,authoredInkPolicy=null){
 try{
  if(typeof target!=='string'||!target||target.trim()!==target||!Array.isArray(lines)||!lines.length)return false;const policy=authoredInkPolicy?readRecoveredAuthoredInkPolicy(authoredInkPolicy,target):null;if(authoredInkPolicy&&!policy)return false;
  let at=0;
  for(const [i,l] of lines.entries()){
   if(!l||typeof l.text!=='string'||!l.text.trim()||!Number.isFinite(l.size)||l.size<=0||l.start!==at||l.end!==at+l.text.length||target.slice(at,l.end)!==l.text||
    /^\s/u.test(l.text)||(/[\s]$/u.test(l.text)&&(i===lines.length-1||!l.text.endsWith(' ')||l.text.replace(/ +$/u,'').trim()!==l.text.replace(/ +$/u,'')))||
    !Array.isArray(l.runs)||!l.runs.length)return false;
   let runAt=at;
   for(const r of l.runs){if(!r||typeof r.text!=='string'||!r.text||r.start!==runAt||r.end!==runAt+r.text.length||r.end>l.end||target.slice(runAt,r.end)!==r.text||(policy?!policy.palette.includes(r.ink):r.ink!=='#000000'))return false;runAt=r.end;}
   if(runAt!==l.end)return false;at=l.end;
  }
  return at===target.length&&(!policy||recoveredAuthoredTargetRunsCurrent(authoredInkPolicy,target,lines.flatMap(l=>l.runs)));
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
  const ownerCurrent=ownData(sourceProof,'current'),cleanPdf=ownData(sourceProof,'cleanPdf'),cleanGraphWitness=ownData(sourceProof,'cleanGraphWitness');
  if(typeof ownerCurrent!=='function'||!bytes(cleanPdf))return null;
  const keys=['sourceSha','sourceRowSha','sourceOrdinal','sourceAnchorSha','draftOnly','semanticApproved','previewMeasuredOverlap','recoveredSourceRole','recoveredGroupAnchorSha','ownerRole','sourceGroupSha','members','cleanSha','cleanRefCount','targetSha','target','page','sourceScopes','protectedScopes','selectedItems','sourceShowGroups','sourceShowHashes','sourceOperatorCount','sourceShowOpCode','sourceMicroUnitRows','sourceUnderlineGroups','sourceUnderlineHashes','sourceUnderlineOpCode','sourceRasterCount','sourceRasterOps','sourceDisplayDependencyOpCode','baseStyle','styles','area','nominalSize','authoredBackground'];
  // The actual private source view recursively freezes its metadata.
  // Prove every relevant own data value immutable once; no getters, exotic
  // object/prototype, cycles, functions, mutable buffers or nonfinite data.
  // Mutable legacy/synthetic inputs retain the original full shape fence.
  const seen=new Set(),active=new Set();let visited=0;
  const frozenMetadata=(value,depth=0)=>{
   if(value===null||value===undefined||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return true;
   if(typeof value!=='object'||depth>16||++visited>32768||active.has(value))return false;
   if(seen.has(value))return true;
   const array=Array.isArray(value),proto=Object.getPrototypeOf(value);
   if(!Object.isFrozen(value)||proto!==(array?Array.prototype:Object.prototype))return false;
   active.add(value);
   const ks=Reflect.ownKeys(value);
   if(array&&(ks.length!==value.length+1||ks.some((k,i)=>k!==(i===value.length?'length':String(i)))))return false;
   for(const k of ks){const d=Object.getOwnPropertyDescriptor(value,k);if(typeof k!=='string'||!d||!Object.hasOwn(d,'value')||!frozenMetadata(d.value,depth+1))return false;}
   active.delete(value);seen.add(value);return true;
  };
  const immutable=keys.every(k=>{const d=Object.getOwnPropertyDescriptor(sourceProof,k);return !d||Object.hasOwn(d,'value')&&frozenMetadata(d.value);});
  const shape=()=>JSON.stringify(keys.map(k=>ownData(sourceProof,k))),stamp=immutable?null:shape();
  const fixed=()=>sourceLease.current()===true&&equalReviewedFixedBytes(source,originalBytes)&&ownData(sourceProof,'cleanPdf')===cleanPdf&&ownData(sourceProof,'cleanGraphWitness')===cleanGraphWitness&&equalReviewedFixedBytes(cleanPdf,cleanBytes)&&ownData(sourceProof,'current')===ownerCurrent&&(immutable||shape()===stamp);
  const issuedCurrent=immutable?recoveredCarrierIssuedSourceCurrent(sourceProof):null;
  if(issuedCurrent){
   const continuation=bindRecoveredAuthoredCurrentContinuation(issuedCurrent,()=>!signal?.aborted&&recoveredCarrierIssuedSourceCurrent(sourceProof)===issuedCurrent&&fixed());
   if(continuation){recoveredCarrierCurrentContinuations.add(continuation);return continuation;}
  }
  let valid=true;return ()=>{try{return valid=valid&&!signal?.aborted&&fixed()&&ownerCurrent()===true&&!signal?.aborted&&fixed();}catch{return valid=false;}};
 }catch{return null;}
}

// Actual PDF.js target-only black layer on white: it must not erase or
// recolor a nonwhite clean pixel. Preserve the entire clean frame outside
// the real layer, and leave the exact row/exterior proof to the existing
// streaming comparator (no rectangle-based synthetic target authority).
const adaptivePixelBytes=p=>reviewedFixedBytes(p,true)?new Uint8Array(bufferGet.call(p),get('byteOffset').call(p),lengthGet.call(p)):reviewedFixedBytes(p)?p:null;
const sameAdaptivePixelBytes=(a,b)=>equalReviewedFixedBytes(adaptivePixelBytes(a),adaptivePixelBytes(b));
export function composeAdaptiveWhiteGlyphLayer(clean,layer){
 try{
  const w=ownData(clean,'w'),h=ownData(clean,'h'),a=ownData(clean,'pixels'),b=ownData(layer,'pixels'),point=ownData(clean,'point');
  const transform=ownData(clean,'viewportTransform');if(!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite))return null;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||ownData(layer,'w')!==w||ownData(layer,'h')!==h||!reviewedFixedBytes(a,true)||!reviewedFixedBytes(b,true)||a.length!==w*h*4||b.length!==a.length||a.buffer===b.buffer||typeof point!=='function'||!same(ownData(clean,'viewportTransform'),ownData(layer,'viewportTransform')))return null;
  const original=copyReviewedFixedBytes(a,true),target=copyReviewedFixedBytes(b,true),out=new Uint8ClampedArray(original);let changed=0;
  for(let k=0;k<target.length;k+=4){
   if(target[k+3]!==255||target[k]!==target[k+1]||target[k]!==target[k+2])return null;
   if(target[k]===255)continue;
   if(original[k+3]!==255||original[k]!==255||original[k+1]!==255||original[k+2]!==255)return null;
   out[k]=out[k+1]=out[k+2]=target[k];changed++;
  }
  if(!changed||!sameAdaptivePixelBytes(a,original)||!sameAdaptivePixelBytes(b,target)||ownData(clean,'pixels')!==a||ownData(layer,'pixels')!==b)return null;
  return {w,h,pixels:out,point,viewportTransform:ownData(clean,'viewportTransform')};
 }catch{return null;}
}
// Direct layout bytes are private and bounded; a frozen outer record alone
// cannot bless mutable alpha/PNG. Record exact per-plane data and metadata
// without binding old lexical current into the body carry artifact.
function sealAdaptiveDirectRaster(first,second,layer){
 try{
  const lists=[first.actualTiles,second.actualTiles,first.pngs],fields=[first.rows,second.rows,first.opticalTiles,second.opticalTiles,first.selectableRows],fieldRefs=fields.map(q=>q?.slice()??null),measureRefs=[first.rows,second.rows,first.selectableRows??[]].map(q=>q.map(r=>r.measure)),refs=lists.map(q=>q.slice()),data=lists.map((q,j)=>q.map(t=>copyReviewedFixedBytes(j===2?t:t.alpha))),stamp=JSON.stringify([first.opticalTiles,second.opticalTiles,first.rows.map(r=>[r.box,r.localized,r.placement]),second.rows.map(r=>[r.box,r.localized,r.placement]),first.selectableRows?.map(r=>[r.box,r.localized,r.placement])??null,lists.slice(0,2).map(q=>q.map(({alpha,...t})=>t))]),bytes=layer.bytes,sealed=copyReviewedFixedBytes(bytes);
  let valid=true;const fixed=()=>{try{return valid=valid&&layer.bytes===bytes&&equalReviewedFixedBytes(bytes,sealed)&&first.actualTiles===lists[0]&&second.actualTiles===lists[1]&&first.pngs===lists[2]&&first.rows===fields[0]&&second.rows===fields[1]&&first.opticalTiles===fields[2]&&second.opticalTiles===fields[3]&&first.selectableRows===fields[4]&&fields.every((q,j)=>q===null?fieldRefs[j]===null:Array.isArray(q)&&q.length===fieldRefs[j].length&&q.every((r,k)=>r===fieldRefs[j][k]))&&[first.rows,second.rows,first.selectableRows??[]].every((q,j)=>q.every((r,k)=>r.measure===measureRefs[j][k]))&&JSON.stringify([first.opticalTiles,second.opticalTiles,first.rows.map(r=>[r.box,r.localized,r.placement]),second.rows.map(r=>[r.box,r.localized,r.placement]),first.selectableRows?.map(r=>[r.box,r.localized,r.placement])??null,lists.slice(0,2).map(q=>q.map(({alpha,...t})=>t))])===stamp&&lists.every((q,j)=>q.length===refs[j].length&&q.every((t,k)=>t===refs[j][k]&&equalReviewedFixedBytes(j===2?t:t.alpha,data[j][k])));}catch{return valid=false;}};
  if(!fixed())return null;return Object.freeze({first,layer,fixed,layoutStamp:stamp});
 }catch{return null;}
}
// Same current source and true actual original/clean already proved by the
// caller. The glyph layer contains no original resource or foreign page.
// Both retained controls are independently bound to the same exact original
// and clean frames. Never replace another owner, even on a later host merge.
function recoveredProtectedCurrent({neighborSupport,vectorSupport},pixels,current){
 try{
  if(!neighborSupport&&!vectorSupport)return true;
  const data=reviewedFixedBytes(pixels,true)?copyReviewedFixedBytes(pixels,true):reviewedFixedBytes(pixels)?copyReviewedFixedBytes(pixels):null;
  if(!data||typeof current!=='function'||current()!==true)return false;
  return (!neighborSupport||nativeProtectedNeighborTargetCurrent(neighborSupport,{target:data,current}))&&(!vectorSupport||nativeProtectedVectorTargetCurrent(vectorSupport,{target:data,current}))&&current()===true&&equalReviewedFixedBytes(data,reviewedFixedBytes(pixels,true)?new Uint8Array(pixels.buffer,pixels.byteOffset,pixels.byteLength):pixels);
 }catch{return false;}
}
async function prepareAdaptiveDirectParagraphPreview({source,originalBytes,cleanBytes,sourceProof,plan,rows,original,clean,cleanClip,sourceScopes,authoredBackground,open,createCanvas,signal,previewScale,current,stage,attempt,recoveredRows=null,neighborSupport=null,vectorSupport=null,ordinaryDraftSourceToken=null}){
 let targetSession,sourceFilter;
 try{
  if(!same(authoredBackground,[255,255,255,255])||!stage('adaptive-preview-direct-glyph-rows'))return null;
  const first=await rasterizeAdaptiveStyledRows({rows,createCanvas,current,captureAlpha:true}),second=first&&redrawAdaptiveStyledAlphaTiles({rows,first,createCanvas,current});
  if(!first||!second||!same(first.rows.map(r=>[r.box,r.localized,r.placement]),second.rows.map(r=>[r.box,r.localized,r.placement]))||!same(first.opticalTiles,second.opticalTiles)||!current())return null;
  const authored=original.renders[0],cleanRaw=clean.renders[0],transform=authored.viewportTransform;
  if(!Array.isArray(transform)||transform.length!==6||!same(transform,cleanRaw.viewportTransform)||!stage('adaptive-preview-direct-glyph-layer'))return null;
  const layer=await prepareReviewedDirectGlyphLayerPdf({actualTiles:first.actualTiles,independentTiles:second.actualTiles,view:original.view,current,signal,isolatedRows:true});
  const sealed=layer&&sealAdaptiveDirectRaster(first,second,layer);
  if(!sealed||!layer.current())return null;
  targetSession=await prepareAdaptiveDirectGlyphLayerRenderSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),layer,createCanvas,signal,scale:previewScale,rows:rows.length,view:original.view,transform,current:sealed.fixed});
  if(!targetSession||!stage('adaptive-preview-direct-glyph-layer-current'))return null;
  const [a,b,black]=targetSession.combined;
  if(!sameAdaptivePixelBytes(a.pixels,b.pixels)||!sameAdaptivePixelBytes(a.pixels,black.pixels)||!targetSession.current())return null;
  const visibleRaw=composeAdaptiveWhiteGlyphLayer(cleanRaw,a),independent=composeAdaptiveWhiteGlyphLayer(cleanRaw,b);
  if(!visibleRaw||!independent||!sameAdaptivePixelBytes(visibleRaw.pixels,independent.pixels)||!recoveredProtectedCurrent({neighborSupport,vectorSupport},visibleRaw.pixels,current))return null;
  const visibleClip=clipAdaptivePreviewFrame({original:cleanClip.frame,derived:visibleRaw,scopes:plan.targetScopes,protectedScopes:sourceProof.protectedScopes,expectedExterior:cleanRaw});
  if(!visibleClip||!stage('adaptive-preview-direct-physical'))return null;
  // Keep exactly the full frame samples admitted to the streaming proof,
  // rather than snapshotting a later restored frame after external stages.
  const beforeRef=authored.pixels,cleanRef=cleanRaw.pixels,rawRef=visibleRaw.pixels,provedRef=visibleClip.frame.pixels;
  const beforePixels=copyReviewedFixedBytes(beforeRef,true),cleanPixels=copyReviewedFixedBytes(cleanRef,true),rawPixels=copyReviewedFixedBytes(rawRef,true),provedPixels=copyReviewedFixedBytes(provedRef,true),viewport=Object.freeze(transform.slice());
  let frameValid=true;const exactFrames=()=>{try{return frameValid=frameValid&&authored.pixels===beforeRef&&cleanRaw.pixels===cleanRef&&visibleRaw.pixels===rawRef&&visibleClip.frame.pixels===provedRef&&sameAdaptivePixelBytes(beforeRef,beforePixels)&&sameAdaptivePixelBytes(cleanRef,cleanPixels)&&sameAdaptivePixelBytes(rawRef,rawPixels)&&sameAdaptivePixelBytes(provedRef,provedPixels)&&same(transform,viewport);}catch{return frameValid=false;}};
  const clipped=(base,derived,scopes,expectedExterior)=>derived&&clipAdaptivePreviewFrame({original:base,derived,scopes,protectedScopes:sourceProof.protectedScopes,expectedExterior})?.frame;
  const proof=await proveAdaptiveParagraphFramesStreaming({plan,original:authored,clean:cleanClip.frame,visible:visibleClip.frame,
   readIsolatedClean:async i=>{if(!stage('adaptive-preview-isolated-source'))return null;if(recoveredRows)return recoveredRows.read(i);if(!sourceFilter)attempt.sourceClaimed=true;sourceFilter??=await prepareAdaptiveAuthoredSourceFilterSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),source:originalBytes,pageNumber:sourceProof.page,createCanvas,signal,scale:previewScale,proof:sourceProof,expected:original,expectedClean:cleanRaw,sourceScopes:plan.sourceScopes,current,onStage:x=>stage('adaptive-'+x)});if(!sourceFilter)return null;const frame=clipped(authored,await sourceFilter.read(i),[plan.sourceScopes[i]],null);if(i===plan.sourceScopes.length-1){await sourceFilter.close();sourceFilter=null;}return frame;},
   readIsolatedVisible:async i=>{if(!stage('adaptive-preview-isolated-target'))return null;const layerRow=await targetSession.readIsolated(i),raw=layerRow&&composeAdaptiveWhiteGlyphLayer(cleanRaw,layerRow);return clipped(cleanClip.frame,raw,[plan.targetScopes[i]],cleanRaw);},
   previewOnly:true,protectedScopes:sourceProof.protectedScopes,authoredBackground,current,authoredInkPolicy:sourceProof.authoredInkPolicy??null,recoveredSourceRows:ordinaryDraftSourceToken?recoveredRows:null,ordinaryDraftSourceToken,onRefusal:r=>{if(r&&typeof r.phase==='string'&&typeof r.reason==='string'&&/^[a-z-]{1,30}$/u.test(r.phase)&&/^[a-z-]{1,40}$/u.test(r.reason))stage('adp-'+r.phase+'-'+r.reason);}});
  // The streaming comparator already owns sticky exact original/clean/
  // visible pixels before and after every callback. The extra raw layer
  // snapshots are verified at this logical boundary, not re-copied or
  // rescanned at every source owner callback. Each actual target read has
  // its own independently retained layer-session current fences.
  if(!proof||!exactFrames()||!targetSession.current()||!sealed.fixed()||!current()||!exactFrames())return null;
  const want=Object.freeze({w:authored.w,h:authored.h,originalSHA:await hashPrivate(beforePixels),candidateSHA:await hashPrivate(provedPixels),rawCandidateSHA:await hashPrivate(rawPixels)});
  const layoutSHA=boundedSourceSHA256(sealed.layoutStamp);
  if(!hash(layoutSHA)||!exactFrames()||!targetSession.current()||!sealed.fixed()||!current()||!exactFrames())return null;
  const candidate=Object.freeze({bytes:null,binding:Object.freeze({sourceSha:sourceProof.sourceSha,sha:want.candidateSHA,layoutSHA,directCanvas:true,pageNumber:sourceProof.page,sourceScopes:plan.sourceScopes,targetScopes:plan.targetScopes,targetSha:sourceProof.targetSha,...(sourceProof.draftOnly===true?{draftOnly:true,semanticApproved:false}:{}),...(sourceProof.ownerRole?{ownerRole:sourceProof.ownerRole,sourceGroupSha:sourceProof.sourceGroupSha,members:sourceProof.members}:{}),sourceLineCount:plan.sourceLineCount,targetLineCount:plan.targetLineCount,proof:Object.freeze([Object.freeze({mode:'default',scale:previewScale,...proof})]),stage:'preview'}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'preview-candidate-held',saveVerified:false});
  candidates.set(candidate,{stage:'preview',neighborSupport,vectorSupport,direct:sealed,previewClipped:cleanClip.discarded>0||visibleClip.discarded>0||!same(sourceScopes,sourceProof.sourceScopes),source,originalBytes,bytes:null,cleanBytes,selectableRows:first.selectableRows,opticalTiles:first.opticalTiles,sourceProof,plan,view:original.view.slice(),authoredBackground,current,expectedHost:new Map([[previewScale,want]]),hostFrames:new Map([[previewScale,Object.freeze({want,transform:viewport,originalPixels:beforePixels,rawPixels,provedPixels})]]),cleanItems:JSON.stringify(clean.items),target:sourceProof.target,valid:true,preview:false,previewSurfaces:new Set(),composedSurfaces:new Set(),save:false});
  if(!stage('adaptive-preview-direct-current')||!sealed.fixed()||!current()||!exactFrames()){candidates.delete(candidate);return null;}return candidate;
 }catch{return null;}finally{await sourceFilter?.close();await targetSession?.close();}
}
// Input selection and omission are deliberately separate from reflow:
// sourceProof must supply exact isolated clean variants and the selected
// nonblank native item ordinals from actual original readback. No fallback
// to whole page raw text, no caller-written target/member inference.
export async function prepareAdaptiveParagraphPreviewCandidate({source,sourceToken,open,createCanvas,signal,onStage,previewScale=1}={}){
 let measuring,sourceFilter,targetFilter,retainedOriginal,guard=()=>false;
 const observe=s=>{try{onStage?.(s);}catch{}};
 const stage=s=>{if(!guard())return false;observe(s);return guard();};
 try{
  if(!bytes(source)||typeof previewScale!=='number'||!Number.isFinite(previewScale)||previewScale<=0||previewScale>1.8)return null;
  const sourceLease=captureOrdinaryAdaptiveSourceBytes(source),originalBytes=sourceLease?.read();if(!originalBytes||!sourceLease.current())return null;guard=sourceLease.current;
  // The token accessor invokes the original document current callback.
  // Bind exact caller bytes before that callback can restore/replace them.
  let sourceProof=readAdaptiveParagraphSource(sourceToken);if(!sourceLease.current()||!sourceProof)return null;
  if(!sourceLease.current()||!sourceProof||signal?.aborted||typeof open!=='function'||typeof createCanvas!=='function'||typeof sourceProof.current!=='function'||
     !hash(sourceProof.sourceSha)||!hash(sourceProof.targetSha)||!hash(sourceProof.cleanSha)||!bytes(sourceProof.cleanPdf)||
     !Array.isArray(sourceProof.sourceScopes)||sourceProof.sourceScopes.length<1||sourceProof.sourceScopes.length>24||
     sourceProof.isolatedCount!==sourceProof.sourceScopes.length||typeof sourceProof.readIsolatedClean!=='function'||!Array.isArray(sourceProof.selectedItems)||!sourceProof.selectedItems.length||
     typeof sourceProof.target!=='string'||boundedSourceSHA256(sourceProof.target)!==sourceProof.targetSha||
     !sourceProof.baseStyle||sourceProof.baseStyle.ink!=='#000000'&&!readRecoveredAuthoredInkPolicy(sourceProof.authoredInkPolicy,sourceProof.target)||!Number.isSafeInteger(sourceProof.page)||sourceProof.page<1||sourceProof.page>24)return null;
  if(!sourceLease.current())return null;
  if(lengthGet.call(originalBytes)+lengthGet.call(sourceProof.cleanPdf)>16*1024*1024)return null;
  const cleanBytes=copyReviewedFixedBytes(sourceProof.cleanPdf);
  const current=bindAdaptiveCarrierSourceCurrent({source,sourceLease,sourceProof,originalBytes,cleanBytes,signal});if(!current?.())return null;guard=current;
  // Values absent from the source proof become null in its immutable
  // JSON stamp. No mutable array or proof may change during this attempt.
  if(await digest(originalBytes)!==sourceProof.sourceSha||await digest(cleanBytes)!==sourceProof.cleanSha||!current())return null;
  if(!stage('adaptive-source-readback'))return null;
  const readAt=(bytes,mode,scale)=>{const outline=mode==='outline',opener=b=>open(b,{disableFontFace:outline,fontExtraProperties:true});return (outline?readReviewedSingletonPageAtScale:readReviewedVisiblePreviewPageAtScale)(opener,bytes,sourceProof.page,createCanvas,signal,scale);};
  const read=b=>readAt(b,'default',previewScale);
  if(!stage('adaptive-read-original'))return null;const original=retainedOriginal=await readRetainedAdaptiveAuthoredSourcePageAtScale(b=>open(b,{disableFontFace:false,fontExtraProperties:true}),originalBytes,sourceProof.page,createCanvas,signal,previewScale,sourceProof,current,x=>observe('adaptive-'+x),sourceProof.sourceSession??null);
  if(!original||!stage('adaptive-read-clean'))return null;const clean=await read(cleanBytes);
  if(!original||!clean||original.rotation!==0||!same(original.view,clean.view)||original.pages!==clean.pages||!current())return null;
  const selected=sourceProof.selectedItems;
  if(selected.some((r,i)=>!Number.isSafeInteger(r.index)||r.index<0||r.index>=original.items.length||i&&r.index<=selected[i-1].index||!same(r.item,original.items[r.index])))return null;
  const remove=new Set(selected.map(r=>r.index)),remaining=original.items.filter((_,i)=>!remove.has(i));
  if(!same(remaining,clean.items))return null;
  if(!stage('adaptive-preview-source-clip'))return null;
  let recoveredRows=null,neighborSupport=null,vectorSupport=null,sourceScopes=null,measured=null;
  if(sourceProof.ownerRole==='native-run-in-celsius-complete-source'||sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true){
   const exactProof=sourceProof,coarse=exactProof.protectedScopes;
   let effective=coarse;
   if(exactProof.recoveredNeighborPlan){
    observe('adaptive-preview-source-neighbor-start');
    const originalEnvelopes=readNativeProtectedNeighborEnvelopeScopes(exactProof.recoveredNeighborPlan);
    neighborSupport=originalEnvelopes&&await prepareNativeProtectedNeighborSupport({plan:exactProof.recoveredNeighborPlan,source:originalBytes,cleanPdf:cleanBytes,sourceSha:exactProof.sourceSha,cleanSha:exactProof.cleanSha,pageNumber:exactProof.page,expectedOriginal:original,expectedClean:clean,open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),createCanvas,scale:previewScale,current,signal,onStage:x=>{if(x==='original-baseline-reused')observe('adaptive-preview-source-neighbor-original-reused');}});
    observe('adaptive-preview-source-neighbor-end');
    const ink=neighborSupport&&readNativeProtectedNeighborInkScopes(neighborSupport);
    if(!ink||ink.length!==originalEnvelopes.length||originalEnvelopes.some(q=>coarse.filter(r=>same(r,q)).length!==1))return null;
    effective=Object.freeze([...coarse.filter(q=>!originalEnvelopes.some(r=>same(q,r))),...ink]);
   }
   if(exactProof.recoveredVectorPlan){
    observe('adaptive-preview-source-vector-start');
    const envelopes=exactProof.recoveredVectorEnvelopes;
    if(!Array.isArray(envelopes)||!envelopes.length||envelopes.some(q=>coarse.filter(r=>same(r,q)).length!==1||effective.filter(r=>same(r,q)).length!==1))return null;
    vectorSupport=await prepareNativeVectorRenderedSupport({plan:exactProof.recoveredVectorPlan,source:originalBytes,cleanPdf:cleanBytes,sourceSha:exactProof.sourceSha,cleanSha:exactProof.cleanSha,pageNumber:exactProof.page,expectedOriginal:original,expectedClean:clean,open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),createCanvas,scale:previewScale,current,signal,onStage:x=>{if(x==='original-baseline-reused')observe('adaptive-preview-source-vector-original-reused');}});
    observe('adaptive-preview-source-vector-end');
    if(!vectorSupport||!recoveredProtectedCurrent({neighborSupport,vectorSupport},clean.renders[0].pixels,current))return null;
    // Vector mask is mandatory throughout actual source, target and host
    // proof. Every other original rectangle and exact native ink stays.
    effective=Object.freeze(effective.filter(q=>!envelopes.some(r=>same(r,q))));
   }
   // The same exact completed display list independently records the
   // selected original glyph footprints. Native metrics alone can
   // underbound real glyph ink on a different renderer. This union grants
   // no pixels: per-row independent actual full delta and measured
   // foreign mask must still establish every selected pixel.
   observe('adaptive-preview-source-recorded-envelope-start');
   const recordedScopes=deriveRecoveredRecordedSourceScopes({sourceScopes:exactProof.sourceScopes,sourcePaintSupport:original.renders[0].sourcePaintSupport,sourceShowGroups:exactProof.sourceShowGroups,protectedScopes:[],page:original.view});
   if(!recordedScopes)return null;observe('adaptive-preview-source-recorded-envelope-end');const sourceEnvelope=Object.freeze(recordedScopes.map(q=>Object.freeze(q)));
   observe('adaptive-preview-source-filter-start');
   sourceFilter=await prepareAdaptiveAuthoredSourceFilterSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),source:originalBytes,pageNumber:exactProof.page,createCanvas,signal,scale:previewScale,proof:exactProof,expected:original,expectedClean:clean.renders[0],sourceScopes:sourceEnvelope,current,onStage:x=>stage('adaptive-'+x)});
   if(!sourceFilter)return null;observe('adaptive-preview-source-filter-end');
   recoveredRows=await proveRecoveredOverlappingSourceRows({original:original.renders[0],clean:clean.renders[0],sourceScopes:sourceEnvelope,protectedScopes:effective,read:i=>sourceFilter.read(i),current,ordinaryDraftSourceToken:(exactProof.draftOnly===true||exactProof.previewMeasuredOverlap===true)?sourceToken:null,ordinaryDraftTarget:(exactProof.draftOnly===true||exactProof.previewMeasuredOverlap===true)?exactProof.target:null});
   await sourceFilter.close();sourceFilter=null;
   if(!recoveredRows?.current()||!recoveredProtectedCurrent({neighborSupport,vectorSupport},clean.renders[0].pixels,current))return null;
   sourceScopes=recoveredRows.scopes;
   // Exact original identity remains the private current fence; effective
   // protection is now measured same-scale ink plus every unmodified
   // foreign scope. No alternate scale or Save can reuse this geometry.
   sourceProof=Object.freeze({...exactProof,protectedScopes:effective,recoveredMeasured:true});
  }else{
  const supportArgs={sourceScopes:sourceProof.sourceScopes,sourcePaintSupport:original.renders[0].sourcePaintSupport,protectedScopes:sourceProof.protectedScopes,page:original.view};
  observe('adaptive-preview-source-recorded-envelope-start');
  sourceScopes=deriveAdaptiveRecordedSourceScopes(supportArgs);
  observe('adaptive-preview-source-recorded-envelope-end');
  if(!sourceScopes){
   observe('adaptive-preview-source-measured-start');
   measured=deriveAdaptiveMeasuredSourceScopes({...supportArgs,original:original.renders[0],clean:clean.renders[0],current});
   observe('adaptive-preview-source-measured-end');
   if(measured?.current()){
    stage('asp-'+measured.geometrySha);stage('asp-delta-'+measured.changedPixels+'-'+measured.protectedChanges+'-'+measured.ambiguous+'-'+measured.exterior);
    if(!stage('adaptive-preview-source-paint-measured-'+measured.reason)||!measured.current())return null;
    sourceScopes=measured.scopes;
   }
  }
  }
  if(!sourceScopes){stage('adaptive-preview-source-paint-support-held');return null;}
  if(!stage('adaptive-preview-source-paint-support-current')||measured&&!measured.current())return null;measured=null;
  const clipSource=(base,derived,scopes,expectedExterior)=>clipAdaptivePreviewFrame({original:base,derived,scopes,protectedScopes:sourceProof.protectedScopes,expectedExterior});
  const cleanClip=clipAdaptivePreviewFrame({original:original.renders[0],derived:clean.renders[0],scopes:sourceScopes,protectedScopes:sourceProof.protectedScopes,retainVacancy:!!recoveredRows});
  if(!cleanClip||!stage('adaptive-preview-source-clip-current'))return null;
  const vacancyFrames=[{before:original.renders[0],clean:cleanClip.frame}];
  const authoredBackground=deriveAdaptiveParagraphBackdrop({before:vacancyFrames[0].before,clean:vacancyFrames[0].clean,sourceScopes,recoveredSourceRows:sourceProof.authoredInkPolicy?recoveredRows:null,ordinaryDraftSourceToken:sourceProof.authoredInkPolicy&&recoveredRows&&(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)?sourceToken:null});
  if(!authoredBackground||sourceProof.authoredBackground&&!same(sourceProof.authoredBackground,authoredBackground)||!current())return null;
  let vacancy=prepareAdaptiveParagraphVacancy(vacancyFrames,authoredBackground);if(!vacancy?.current()||!current())return null;
  let occupancy=null;if(recoveredRows){
   const before=original.renders[0],after=clean.renders[0],beforeGeometry=readReviewedVisiblePreviewFrameGeometry(before),cleanGeometry=readReviewedVisiblePreviewFrameGeometry(after);
   // The clipped clean pixels retain original exterior. A genuine private
   // clip permits one bounded indexed plane on those exact pixels while
   // the final independent exact vacancy check remains mandatory.
   occupancy=prepareAdaptiveClippedPixelOccupancy({clip:cleanClip,beforeGeometry,cleanGeometry,background:authoredBackground});
   if(!occupancy&&cleanClip.discarded===0&&equalReviewedFixedBytes(cleanClip.frame.pixels,after.pixels,true))occupancy=prepareAdaptiveParagraphPixelOccupancy({before,clean:after,beforeGeometry,cleanGeometry,background:authoredBackground});
   if(occupancy&&(!occupancy.current()||!current()))return null;
  }
  measuring=createCanvas(8,8);const context=measuring.getContext('2d');
  const measure=(text,size,style)=>{
   context.font=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;
   const m=context.measureText(text),carrier=Array.from(text).reduce((n,ch)=>n+Math.round(context.measureText(ch).width/(size*4)*1000),0)*size/1000;
   return {width:Math.max(m.width/4,carrier),left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};
  };
  if(!stage('adaptive-target-fit'))return null;
  const plan=planAdaptivePdfParagraph({target:sourceProof.target,sourceScopes,page:original.view,protectedScopes:sourceProof.protectedScopes,
   area:sourceProof.area,nominalSize:sourceProof.nominalSize,measure,baseStyle:sourceProof.baseStyle,styles:sourceProof.styles??[],
   isVacant:q=>(occupancy??vacancy).isVacant(q),verifyVacancy:occupancy?q=>vacancy.isVacant(q):null,current,memoizedMeasurement:true,authoredInkPolicy:sourceProof.authoredInkPolicy??null});
  if(!plan||occupancy&&!occupancy.current()||!vacancy.current()||!current()){stage('adaptive-target-fit-held');return null;}vacancy=null;occupancy=null;
  if(!stage('adaptive-target-fit-current'))return null;
  // First Preview is an optical target proof. Selectable text admission
  // is a later Save concern; it never delays the visible fit evaluation.
  const rows=plan.lines.map(l=>({box:l.scope,localized:l.text,placement:{x:l.x,y:l.y,size:l.size},
   ink:l.runs[0].ink,traits:{bold:l.runs[0].bold,italic:l.runs[0].italic},runs:l.runs,createCanvas}));
  if(!matchesAdaptivePreviewLineContract(plan.lines,sourceProof.target,sourceProof.authoredInkPolicy??null)){stage('adaptive-target-line-contract-held');return null;}
  const directAttempt={sourceClaimed:false},direct=sourceProof?.authoredInkPolicy?null:await prepareAdaptiveDirectParagraphPreview({source,originalBytes,cleanBytes,sourceProof,plan,rows,original,clean,cleanClip,sourceScopes,authoredBackground,open,createCanvas,signal,previewScale,current,stage,attempt:directAttempt,recoveredRows,neighborSupport,vectorSupport,ordinaryDraftSourceToken:(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)&&recoveredRows?sourceToken:null});
  if(direct)return direct;
  if(directAttempt.sourceClaimed||!current()){stage('adaptive-preview-direct-source-claimed-held');return null;}
  // Unsupported direct sampling remains on the previous independently
  // verified full-PDF optical route. No proof relaxation or partial result.
  const paint=rows=>paintAdaptiveStyledRows({cleanBytes,pageNumber:sourceProof.page,rows,createCanvas,current,cleanRefCount:sourceProof.cleanRefCount??null,authoredInkPolicy:sourceProof.authoredInkPolicy??null,authoredTargetPlan:sourceProof.authoredInkPolicy?plan:null});
  if(!stage('adaptive-target-visible'))return null;
  const visible=await paint(rows);if(!visible||!current()||visible.rows.length!==rows.length||visible.rows.some((r,i)=>!same(r.placement,rows[i].placement)||r.localized!==rows[i].localized||!same(r.box,rows[i].box)))return null;
  if(!stage('adaptive-preview-optical-graph'))return null;
  const candidateSha=await digest(visible.visiblePdf),graph=await proveAdaptiveOpticalCarrierPreservation({clean:cleanBytes,cleanSha:sourceProof.cleanSha,candidate:visible.visiblePdf,selectedPage:sourceProof.page,opticalRows:rows.length,cleanRefCount:sourceProof.cleanRefCount??null,cleanGraphWitness:sourceProof.cleanGraphWitness??null,current,captureImageCopies:true,onRefusal:r=>{const phases=['input','source-digest','document-load','inventory','content-closure','resource-closure','optical-closure','original-objects','fresh-objects','trailer','final-manifest'];if(phases.includes(r.phase)&&['held','deadline'].includes(r.reason))stage('adaptive-preview-optical-graph-'+r.phase+'-'+r.reason);}});
  if(!graph||graph.candidateSHA!==candidateSha||!current()||!stage('adaptive-preview-optical-graph-current'))return null;
  // Immediately extract exact isolated optical image resources from
  // the independently parsed graph while it is current, then release
  // its full parsed documents before actual source-row rendering.
  if(!stage('adaptive-preview-optical-image-copy'))return null;
  const imageToken=await prepareAdaptiveOpticalGraphImageCopies({graph,clean:cleanBytes,visible:visible.visiblePdf,cleanSha:sourceProof.cleanSha,visibleSha:candidateSha,pageNumber:sourceProof.page,tiles:visible.opticalTiles,view:original.view,current});
  if(!imageToken||!stage('adaptive-preview-optical-image-copy-current'))return null;
  if(!stage('adaptive-preview-reopen'))return null;
  const visibleRead=await read(visible.visiblePdf);
  if(!visibleRead||!same(visibleRead.items,clean.items)||!same(visibleRead.view,original.view)||!current())return null;
  // Independently isolate each actual optical target row for immediate
  // source/target/outside pixel evidence at the actual Preview scale.
  // Materialize one exact isolated full PDF at a time, immediately read
  // its pixels and release the bytes. Do not keep N complete document
  // copies across the first interactive Preview just to prepare Save.
  const targetVariants=createAdaptiveIsolatedVariantReader({count:rows.length,current,produce:async i=>{
   const item=await paint([rows[i]]);return item&&bytes(item.visiblePdf)&&current()?item.visiblePdf:null;
  }});if(!targetVariants)return null;
  const readIsolatedTarget=i=>targetVariants.read(i);
  if(!stage('adaptive-preview-physical'))return null;
  if(!recoveredProtectedCurrent({neighborSupport,vectorSupport},visibleRead.renders[0].pixels,current))return null;
  const visibleClip=clipAdaptivePreviewFrame({original:cleanClip.frame,derived:visibleRead.renders[0],scopes:plan.targetScopes,protectedScopes:sourceProof.protectedScopes,expectedExterior:clean.renders[0]});
  if(!visibleClip)return null;
  const clipped=(base,derived,scopes,expectedExterior)=>{const result=derived&&clipSource(base,derived,scopes,expectedExterior);if(result&&expectedExterior===null)stage('adaptive-source-filter-exterior-retained');return result?.frame;};
  const proof=await proveAdaptiveParagraphFramesStreaming({plan,original:original.renders[0],clean:cleanClip.frame,visible:visibleClip.frame,
    readIsolatedClean:async i=>{if(!stage('adaptive-preview-isolated-source'))return null;if(recoveredRows)return recoveredRows.read(i);sourceFilter??=await prepareAdaptiveAuthoredSourceFilterSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),source:originalBytes,pageNumber:sourceProof.page,createCanvas,signal,scale:previewScale,proof:sourceProof,expected:original,expectedClean:clean.renders[0],sourceScopes:plan.sourceScopes,current,onStage:x=>stage('adaptive-'+x)});if(!sourceFilter)return null;const frame=clipped(original.renders[0],await sourceFilter.read(i),[plan.sourceScopes[i]],null);if(i===plan.sourceScopes.length-1){await sourceFilter.close();sourceFilter=null;}return frame;},
    readIsolatedVisible:async i=>{if(!stage('adaptive-preview-isolated-target'))return null;targetFilter??=await prepareAdaptiveOpticalTargetImageSession({open:b=>open(b,{disableFontFace:false,fontExtraProperties:true}),clean:cleanBytes,cleanSha:sourceProof.cleanSha,visible:visible.visiblePdf,visibleSha:candidateSha,pageNumber:sourceProof.page,createCanvas,signal,scale:previewScale,expected:visibleRead,expectedClean:clean,authoredBackground,opticalTiles:visible.opticalTiles,targetScopes:plan.targetScopes,sourceRasterCount:sourceProof.sourceRasterCount,OPS:sourceProof.sourceRasterOps,current,onStage:x=>stage('adaptive-'+x),imageToken,authoredInkPolicy:sourceProof.authoredInkPolicy??null,authoredTarget:sourceProof.target,ordinarySourceToken:(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)&&recoveredRows?sourceToken:null});if(!targetFilter)return null;const raw=await targetFilter.read(i),frame=clipped(cleanClip.frame,raw,[plan.targetScopes[i]],clean.renders[0]);if(frame&&bindAdaptiveTransparentTargetClip({raw,frame,baseline:cleanClip.frame,scope:plan.targetScopes[i]}))stage('adaptive-preview-target-alpha-clip-current');return frame;},previewOnly:true,protectedScopes:sourceProof.protectedScopes,authoredBackground,current,authoredInkPolicy:sourceProof.authoredInkPolicy??null,recoveredSourceRows:sourceProof.authoredInkPolicy||sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true?recoveredRows:null,ordinaryDraftSourceToken:(sourceProof.draftOnly===true||sourceProof.previewMeasuredOverlap===true)&&recoveredRows?sourceToken:null});
  if(proof?.target?.some(r=>r.rendererAlpha===true)&&!stage('adaptive-preview-target-alpha-consumed-current'))return null;
  await sourceFilter?.close();sourceFilter=null;await targetFilter?.close();targetFilter=null;
  if(!proof||!current()||!stage('adaptive-preview-resource-current')||await digest(visible.visiblePdf)!==candidateSha||!current())return null;
  // Keep only the exact independently rendered optical frame and its
  // proved clipped result for one same-scale host composition. These
  // private copies are never exposed as paint or downloadable bytes.
  const authoredFrame=original.renders[0],rawFrame=visibleRead.renders[0],clippedFrame=visibleClip.frame;
  if(!Array.isArray(authoredFrame.viewportTransform)||authoredFrame.viewportTransform.length!==6||!authoredFrame.viewportTransform.every(Number.isFinite))return null;
  const rawPixels=copyReviewedFixedBytes(rawFrame.pixels,true),provedPixels=copyReviewedFixedBytes(clippedFrame.pixels,true),transform=Object.freeze(authoredFrame.viewportTransform.slice());
  const exactFrame=()=>reviewedFixedBytes(rawFrame.pixels,true)&&reviewedFixedBytes(clippedFrame.pixels,true)&&equalReviewedFixedBytes(new Uint8Array(rawFrame.pixels.buffer,rawFrame.pixels.byteOffset,rawFrame.pixels.byteLength),rawPixels)&&equalReviewedFixedBytes(new Uint8Array(clippedFrame.pixels.buffer,clippedFrame.pixels.byteOffset,clippedFrame.pixels.byteLength),provedPixels)&&same(authoredFrame.viewportTransform,transform);
  if(!exactFrame()||!current()||!exactFrame())return null;
  const want=Object.freeze({w:authoredFrame.w,h:authoredFrame.h,originalSHA:await pixelSHA(authoredFrame),candidateSHA:await hashPrivate(provedPixels),rawCandidateSHA:await hashPrivate(rawPixels)});
  if(!exactFrame()||!current()||!exactFrame())return null;
  const expectedHost=new Map([[previewScale,want]]),hostFrames=new Map([[previewScale,{want,transform,rawPixels,provedPixels, ...(sourceProof.authoredInkPolicy&&readRecoveredAuthoredInkPolicy(sourceProof.authoredInkPolicy,sourceProof.target)?.styleProjection==='authored-exact-literal-owner'?{literalClean:copyReviewedFixedBytes(cleanClip.frame.pixels,true)}:{})}]]);

  const candidate=Object.freeze({bytes:visible.visiblePdf,binding:Object.freeze({sourceSha:sourceProof.sourceSha,sha:candidateSha,pageNumber:sourceProof.page,sourceScopes:plan.sourceScopes,targetScopes:plan.targetScopes,targetSha:sourceProof.targetSha,...(sourceProof.draftOnly===true?{draftOnly:true,semanticApproved:false}:{}),...(sourceProof.ownerRole?{ownerRole:sourceProof.ownerRole,sourceGroupSha:sourceProof.sourceGroupSha,members:sourceProof.members}:{}),sourceLineCount:plan.sourceLineCount,targetLineCount:plan.targetLineCount,proof:Object.freeze([Object.freeze({mode:'default',scale:previewScale,...proof})]),stage:'preview'}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'preview-candidate-held',saveVerified:false});
  // The bounded private host frame is consumed once. Save still reuses
  // only exact visible bytes, authored line plan and omission variants.
  candidates.set(candidate,{stage:'preview',neighborSupport,vectorSupport,previewClipped:cleanClip.discarded>0||visibleClip.discarded>0||!same(sourceScopes,sourceProof.sourceScopes),source,originalBytes,bytes:copyReviewedFixedBytes(visible.visiblePdf),cleanBytes,readIsolatedTarget,selectableRows:visible.selectableRows,opticalTiles:visible.opticalTiles,sourceProof,plan,view:original.view.slice(),authoredBackground,current,expectedHost,hostFrames,cleanItems:JSON.stringify(clean.items),target:sourceProof.target,valid:true,preview:false,previewSurfaces:new Set(),composedSurfaces:new Set(),save:false});return candidate;
 }catch{return null;}finally{await sourceFilter?.close();await targetFilter?.close();await releaseRetainedAdaptiveAuthoredReadback(retainedOriginal);if(measuring)measuring.width=measuring.height=1;}
}
// Compatibility name for the existing source assay: it now evaluates
// Preview first and never creates a Save candidate.
export const prepareAdaptiveParagraphCarrier=prepareAdaptiveParagraphPreviewCandidate;
const eqBytes=equalReviewedFixedBytes;
const exactCarrierBytes=(candidate,record)=>record.direct?candidate.bytes===null&&candidate.binding.directCanvas===true&&record.bytes===null&&record.direct.fixed()===true:eqBytes(candidate.bytes,record.bytes);
function currentRecord(candidate,source){
 try{const r=candidates.get(candidate);if(!r||r.source!==source||!r.valid)return null;const a=r.bodyCarryArtifact,bytes=()=>eqBytes(source,r.originalBytes)&&exactCarrierBytes(candidate,r);
 if(!bytes()){if(a)a.valid=false;r.valid=false;return null;}
 r.valid=Boolean(r.current()&&bytes());
 // The old whole lexical cover may retire while the exact body source
 // remains. An observed actual body or byte drift still revokes the artifact.
 if(a&&!r.valid&&(!bytes()||a.inputCurrent()!==true||!bytes()))a.valid=false;
 return r.valid?r:null;}catch{return null;}
}
// Later, explicit Save regression: reuse the already verified actual web
// Preview optical bytes and line plan. No translation, reflow, or repaint
// occurs here. Only the selectable text carrier and exact all-scale
// equality/graph proof are added to the accepted Preview.
export async function prepareAdaptiveParagraphSaveCandidate({previewCandidate,source,open,createCanvas,signal,onStage}={}){
 try{
  const p=currentRecord(previewCandidate,source),required=['normal','sop','mobile'];
  if(!p||p.stage!=='preview'||p.sourceProof?.ownerRole||p.sourceProof?.draftOnly===true||p.sourceProof?.previewMeasuredOverlap===true||p.previewClipped||!required.every(mode=>p.composedSurfaces.has(mode))||!Array.isArray(p.selectableRows)||!p.selectableRows.length||
     typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return null;
  let valid=true;const current=()=>{try{return valid=valid&&!signal?.aborted&&currentRecord(previewCandidate,source)===p&&required.every(mode=>p.composedSurfaces.has(mode));}catch{return valid=false;}};
  const stage=s=>{if(!current())return false;try{onStage?.(s);}catch{}return current();};
  const {sourceProof,plan,originalBytes,cleanBytes,authoredBackground}=p;
  let visiblePdf=p.bytes,visibleSha=previewCandidate.binding.sha,readIsolatedTarget=p.readIsolatedTarget;
  if(p.direct){
   if(!stage('adaptive-save-selectable-carrier')||!p.direct.fixed())return null;
   const opts={cleanBytes,pageNumber:sourceProof.page,current,cleanRefCount:sourceProof.cleanRefCount??null},raster=p.direct.first,material=await assembleAdaptiveStyledRows({...opts,raster});if(!material||!current())return null;
   visiblePdf=material.visiblePdf;visibleSha=await digest(visiblePdf);
   const graph=await proveAdaptiveOpticalCarrierPreservation({clean:cleanBytes,cleanSha:sourceProof.cleanSha,candidate:visiblePdf,selectedPage:sourceProof.page,opticalRows:raster.rows.length,cleanRefCount:sourceProof.cleanRefCount??null,current});
   if(!graph||graph.candidateSHA!==visibleSha||!current())return null;
   const isolated=createAdaptiveIsolatedVariantReader({count:raster.rows.length,current,produce:async i=>{const item=await assembleAdaptiveStyledRows({...opts,raster:{rows:[raster.rows[i]],pngs:[raster.pngs[i]],opticalTiles:[raster.opticalTiles[i]],selectableRows:null}});return item?.visiblePdf??null;}});if(!isolated)return null;readIsolatedTarget=i=>isolated.read(i);
  }
  if(!stage('adaptive-save-selectable-carrier'))return null;
  const final=await appendDisplayScopedPageCarriers({visiblePdf,visibleSha,pageNumber:sourceProof.page,displayRotation:0,rows:p.selectableRows,signal});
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
   const a=await readAt(originalBytes,mode,scale),c=await readAt(cleanBytes,mode,scale),v=await readAt(visiblePdf,mode,scale);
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
  const candidate=Object.freeze({bytes:final,binding:Object.freeze({...previewCandidate.binding,sha:candidateSha,proof:Object.freeze(proof),directCanvas:false,stage:'save'}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'save-candidate-held'});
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
  if(p.direct||p.sourceProof.recoveredMeasured)return false;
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
  const aa=copyReviewedFixedBytes(a,true),bb=copyReviewedFixedBytes(b,true);if(currentRecord(candidate,source)!==r||!equalReviewedFixedBytes(read(before),aa,true,false)||!equalReviewedFixedBytes(read(after),bb,true,false))return held('frame-current');
  const sa=await hashPrivate(aa),sb=await hashPrivate(bb);if(sa!==want.originalSHA)return held('original-sha');if(sb!==(rawScratch?want.rawCandidateSHA:want.candidateSHA))return held('candidate-sha');if(!currentRecord(candidate,source))return held('frame-current');
  if(await hashPrivate(copyReviewedFixedBytes(read(before),true))!==sa||await hashPrivate(copyReviewedFixedBytes(read(after),true))!==sb||currentRecord(candidate,source)!==r)return held('frame-current');
  return equalReviewedFixedBytes(read(before),aa,true,false)&&equalReviewedFixedBytes(read(after),bb,true,false)||held('frame-current');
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
  if(!reviewedFixedBytes(original)||!reviewedFixedBytes(expected)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||lengthGet.call(original)!==width*height*4||lengthGet.call(expected)!==lengthGet.call(original)||!Array.isArray(scopes)||!scopes.length||scopes.length>40||!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite)||transform[0]<=0||transform[1]!==0||transform[2]!==0||transform[3]>=0||typeof readBefore!=='function'||typeof readAfter!=='function'||typeof current!=='function')return null;
  const [a,,,d,e,f]=transform,rects=scopes.map(q=>{if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3])throw Error('scope');return [Math.max(0,Math.floor(a*q[0]+e)),Math.max(0,Math.floor(d*q[3]+f)),Math.min(width,Math.ceil(a*q[2]+e)),Math.min(height,Math.ceil(d*q[1]+f))];});
  if(rects.some(q=>q[0]>=q[2]||q[1]>=q[3]))return null;
  const inside=(x,y)=>rects.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  // Only changed owner pixels may differ from the known prior ordinary
  // frame in the actual merge. Caller additionally supplies prior base.
  const cut=(image,q)=>{const out=new Uint8Array((q[2]-q[0])*(q[3]-q[1])*4);let k=0;for(let y=q[1];y<q[3];y++){const start=(y*width+q[0])*4,end=(y*width+q[2])*4;Uint8Array.prototype.set.call(out,Uint8Array.prototype.subarray.call(image,start,end),k);k+=end-start;}return out;};
  const samples=rects.map(q=>({q,before:cut(original,q),after:cut(expected,q)}));
  // Pixel custody has a distinct sticky latch: retiring an old lexical
  // cover never resurrects actual owner pixels observed changed.
  let valid=true,pixelValid=true;const pixels=()=>{if(!pixelValid)return false;try{return pixelValid=samples.every(({q,before,after})=>equalReviewedFixedBytes(readBefore(q),before)&&equalReviewedFixedBytes(readAfter(q),after));}catch{return pixelValid=false;}};
  const live=()=>{if(!valid)return false;try{if(!pixels())return valid=false;const source=current()===true;const after=pixels();return valid=source&&after;}catch{pixels();return valid=false;}};
  const hashes=async()=>{const sides=await Promise.all(samples.map(async q=>[q.q,await hashPrivate(q.before),await hashPrivate(q.after)]));return Object.freeze({beforeRegionSha:boundedSourceSHA256(JSON.stringify(sides.map(q=>[q[0],q[1]]))),afterRegionSha:boundedSourceSHA256(JSON.stringify(sides.map(q=>[q[0],q[2]])))});};
  return live()?Object.freeze({current:live,pixelsCurrent:pixels,contains:inside,rects:Object.freeze(rects.map(q=>Object.freeze(q))),hashes}):null;
 }catch{return null;}
}
// Validate the independently reopened raw optical and clipped frames again
// against the fresh actual host original. No source canvas or returned
// candidate byte array can supply this private one-use proof.
async function rebindRetainedAdaptiveHostFrame(frame,want,original,width,height,transform,current,direct=false){
 try{
  if(!frame||frame.want!==want||width!==want.w||height!==want.h||!same(frame.transform,transform)||!reviewedFixedBytes(original)||!reviewedFixedBytes(frame.rawPixels)||!reviewedFixedBytes(frame.provedPixels)||original.length!==width*height*4||frame.rawPixels.length!==original.length||frame.provedPixels.length!==original.length||!current())return null;
  // A direct retained frame is made only inside the private candidate
  // after all three actual samples were copied and hashed; neither those
  // owned arrays nor the frozen frame is exposed before its one-use claim.
  // Compare the independently read actual host original exactly to that
  // already-proven snapshot. Older retained frames still rehash each plane.
  if(direct){
   if(!Object.isFrozen(frame)||!reviewedFixedBytes(frame.originalPixels)||frame.originalPixels.length!==original.length||!equalReviewedFixedBytes(original,frame.originalPixels)||!current()||!equalReviewedFixedBytes(original,frame.originalPixels))return null;
  }else if(await hashPrivate(original)!==want.originalSHA||!current()||await hashPrivate(frame.rawPixels)!==want.rawCandidateSHA||!current()||await hashPrivate(frame.provedPixels)!==want.candidateSHA||!current())return null;
  const [a,b,c,d,e,f]=transform,point=(x,y)=>[a*x+c*y+e,b*x+d*y+f];
  return {raw:frame.rawPixels,proved:frame.provedPixels,point,literalClean:frame.literalClean};
 }catch{return null;}
}
// Apply only this independently proved optical owner delta to the actual
// ordinary direct-preview page. The exact existing owner merge rejects
// ordinary changed pixels and protected foreign owner boxes. Neither
// source nor ordinary translations outside the delta are repainted.
export async function mergeAdaptiveParagraphHostPreview({candidate,source,before,after,viewport,protectedBoxes,priorVectorOwners=[],priorDiagnosticScopes=[],open,createCanvas,signal,surface='normal',current=()=>false,postCommit=()=>false,onStage,retainBodyPatch=false}={}){
 let scratch=null,task=null,page=null,rollback=null,frameCurrent=null,scopePixelsCurrent=null,hardDrift=false,observerReady=false;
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
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))return held('adaptive-host-input-held');
  const read=c=>copyReviewedFixedBytes(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data,true),original=read(before),base=read(after);
  const beforeRef=before,afterRef=after,transform=viewport?.transform?.slice();let valid=true,expectedAfter=base;
  const structural=()=>before===beforeRef&&after===afterRef&&before.width===width&&before.height===height&&after.width===width&&after.height===height&&viewport.scale===scale&&same(viewport.transform,transform)&&protectedBoxes.length===refs.length&&refs.every((q,i)=>own(protectedBoxes,i)===q&&boxes[i].every((v,j)=>own(q,j)===v));
  frameCurrent=()=>{try{const ok=structural()&&equalReviewedFixedBytes(read(before),original)&&equalReviewedFixedBytes(read(after),expectedAfter);if(!ok){hardDrift=true;scopePixelsCurrent?.();}return ok;}catch{hardDrift=true;scopePixelsCurrent?.();return false;}};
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
  // proof, but never substitute another frame or accept opaque pixels.
  const originalAttrs=before.getContext('2d',{willReadFrequently:true})?.getContextAttributes?.();
  if(originalAttrs?.alpha!==true||originalAttrs.colorSpace!=='srgb')return held('adaptive-host-context-held');
  if(!live()||!await ensureAdaptiveParagraphPreviewScale({candidate,source,scale,open,createCanvas,signal})||!live())return held('adaptive-host-scale-held');
  r.previewSurfaces.delete(surface);r.composedSurfaces.delete(surface);r.preview=r.previewSurfaces.size>0;
  let derivedPixels,point,retainedProof=null;
  const retainedFrame=r.hostFrames?.get(scale);
  if(retainedFrame){
   // A retained frame is one-use even if a later current or host check
   // refuses. The normal independent scratch path remains for new scales
   // and subsequent attempts; no fallback is tried on a stale receipt.
   r.hostFrames.delete(scale);
   retainedProof=await rebindRetainedAdaptiveHostFrame(retainedFrame,r.expectedHost.get(scale),original,width,height,transform,live,!!r.direct);
   if(!retainedProof||!live())return held('adaptive-host-frame-proof-held');
   derivedPixels=retainedProof.raw;point=retainedProof.point;note('adaptive-host-retained-frame-current');
   if(!live())return held('adaptive-host-current-held');
  }else{
   if(r.direct)return held('adaptive-host-frame-proof-held');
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
  if(!clip||await pixelSHA(clip.frame)!==r.expectedHost.get(scale)?.candidateSHA||retainedProof&&!equalReviewedFixedBytes(clip.frame.pixels,retainedProof.proved,true,false)||!live())return held('adaptive-host-clip-held');
  const isolated=copyReviewedFixedBytes(clip.frame.pixels,true);let deltaReason=null;
  const literal=readRecoveredAuthoredInkPolicy(r.sourceProof.authoredInkPolicy,r.sourceProof.target)?.styleProjection==='authored-exact-literal-owner';
  let mergeOptions={allowIdenticalPrior:true};
  if(literal){
   const clean=retainedProof?.literalClean;
   if(!reviewedFixedBytes(clean)||clean.length!==original.length||!live())return held('adaptive-host-literal-clean-held');
   const invert=(x,y)=>viewport.convertToPdfPoint(x,y),inside=(p,q)=>p[0]>=q[0]&&p[0]<=q[2]&&p[1]>=q[1]&&p[1]<=q[3];
   const sourceAt=(x,y)=>candidate.binding.sourceScopes.some(q=>inside(invert(x+.5,y+.5),q));
   const leftEdge=Math.min(...candidate.binding.sourceScopes.map(q=>q[0]));
   // True mounted host must still have the contiguous left extension
   // white, not merely independently vacant original/omission planes.
   for(const q of candidate.binding.targetScopes)if(q[0]<leftEdge){
    const corners=[point(q[0],q[1]),point(leftEdge,q[3])],l=Math.floor(Math.min(...corners.map(p=>p[0]))),rr=Math.ceil(Math.max(...corners.map(p=>p[0]))),t=Math.floor(Math.min(...corners.map(p=>p[1]))),b=Math.ceil(Math.max(...corners.map(p=>p[1])));
    if(l<0||rr>width||t<0||b>height)return held('adaptive-host-literal-vacancy-held');
    for(let y=t;y<b;y++)for(let x=l;x<rr;x++){if(sourceAt(x,y))continue;const i=(y*width+x)*4;if(boxes.some(q=>x+1>q[0]&&x<q[2]&&y+1>q[1]&&y<q[3])||[0,1,2,3].some(c=>original[i+c]!==255||clean[i+c]!==255||base[i+c]!==255))return held('adaptive-host-literal-vacancy-held');}
   }
   // Only exact selected source restoration is an idempotent no-op.
   // Prior target pixels, even identical, continue to refuse.
   mergeOptions={identicalSourceClean:clean,sourceDeletionAt:sourceAt};
  }
  const delta=mergeReviewedDamagedPreviewPixels(original,base,isolated,width,height,boxes,reason=>{deltaReason=reason;},mergeOptions);
  if(!delta){return held(deltaReason==='base-delta'?'adaptive-host-prior-base-delta-held':deltaReason==='protected-delta'?'adaptive-host-prior-protected-delta-held':deltaReason==='empty-delta'?'adaptive-host-prior-empty-delta-held':'adaptive-host-prior-delta-held');}
  if(!live())return held('adaptive-host-current-held');
  // The isolated target was checked against pristine source and the
  // mounted prior plate is independently current. Preserve actual prior
  // neighbor ink in this transaction, even when that owner was translated.
  // The isolated owner still proves pristine vector/artwork. Only exact
  // earlier committed owner overlays may differ on the actual host.
  if(r.neighborSupport&&!nativeProtectedNeighborHostDeltaCurrent(r.neighborSupport,{isolated,base,merged:delta.merged,current:live}))return held('adaptive-host-neighbor-delta-held');
  const vectorHost=r.vectorSupport?captureNativeVectorHostDelta({token:r.vectorSupport,isolated,base,merged:delta.merged,before,after,priorOwners:priorVectorOwners,current:live}):null;
  if(r.vectorSupport&&!vectorHost){
   const d=observeNativeVectorHostMismatch({token:r.vectorSupport,isolated,base,merged:delta.merged,before,after,priorOwners:priorVectorOwners,scopes:priorDiagnosticScopes,current:live});
   if(d&&live()){note('avm-a-'+[d.support,d.isolatedDelta,d.baseDelta,d.mergedDelta,d.tokens,d.matched,d.ambiguous].join('-'));if(!live())return held('adaptive-host-current-held');note('avm-b-'+[d.unmatched,d.native,d.protectedPaint,d.stamp,d.unlocated].join('-'));if(!live())return held('adaptive-host-current-held');}
   return held('adaptive-host-vector-delta-held');
  }
  const ctx=after.getContext('2d'),write=p=>{const img=ctx.createImageData(width,height);Uint8ClampedArray.prototype.set.call(img.data,p);ctx.putImageData(img,0,0);};
  rollback=()=>{write(base);expectedAfter=base;if(!equalReviewedFixedBytes(read(after),base))throw Error('adaptive-preview-rollback');};
  write(delta.merged);expectedAfter=delta.merged;
  if(!live()||!equalReviewedFixedBytes(read(after),delta.merged)||!equalReviewedFixedBytes(read(before),original)){rollback();rollback=null;return held('adaptive-host-write-held');}
  // The same prior-owner physical verifier used by the existing retained
  // route runs against this actual merged plate. Rejection rolls back only
  // this owner before any receipt can be published.
  const priorProtected=postCommit();if(!frameCurrent()||priorProtected!==true){rollback();rollback=null;return held('adaptive-host-prior-protected-held');}
  if(page){page.cleanup();page=null;}if(task){await task.destroy();task=null;}if(scratch){scratch.width=scratch.height=1;scratch=null;}
  if(!live()||!equalReviewedFixedBytes(read(after),delta.merged)||!equalReviewedFixedBytes(read(before),original)){rollback();rollback=null;return held('adaptive-host-cleanup-held');}
  // Before relinquishing full-frame custody, seal exactly the independent
  // source and target geometry and prove every changed pixel belongs to it.
  // Subsequent owner merges must protect these rectangles as prior owners.
  const readRect=(canvas,q)=>copyReviewedFixedBytes(canvas.getContext('2d',{willReadFrequently:true}).getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data,true);
  const scoped=captureAdaptiveOwnerPixelScope({original,expected:delta.merged,width,height,scopes:[...candidate.binding.sourceScopes,...candidate.binding.targetScopes],transform,readBefore:q=>readRect(before,q),readAfter:q=>readRect(after,q),current:()=>!signal?.aborted&&structural()&&currentRecord(candidate,source)===r&&current()===true&&currentRecord(candidate,source)===r});
  if(!scoped||!live()){rollback();rollback=null;return held('adaptive-host-scope-held');}
  // Optional sparse carry for a later genuine figure-only generation.
  // Cache only actual changed original→owner pixels, never the combined
  // page or another owner's pixels. The cache cap affects reuse only.
  const offsets=retainBodyPatch===true&&delta.changed<=300000?new Uint32Array(delta.changed):null,edited=offsets?new Uint8Array(delta.changed*4):null;let patchCount=0,patchValid=true;
  for(let i=0;i<base.length;i+=4){if(base[i]===delta.merged[i]&&base[i+1]===delta.merged[i+1]&&base[i+2]===delta.merged[i+2]&&base[i+3]===delta.merged[i+3])continue;const index=i/4;if(!scoped.contains(index%width,Math.floor(index/width))){rollback();rollback=null;return held('adaptive-host-outside-owner-held');}
   if(offsets&&patchCount<offsets.length&&[0,1,2,3].every(k=>base[i+k]===original[i+k])){offsets[patchCount]=index;edited.set(delta.merged.subarray(i,i+4),patchCount*4);patchCount++;}else patchValid=false;
  }
  scopePixelsCurrent=scoped.pixelsCurrent;const carryPatch=patchValid&&offsets&&patchCount===delta.changed?{offsets,edited,width,height,transform:transform.slice(),scale,pixelsCurrent:scopePixelsCurrent}:null;
  if(!live()||!scoped.current()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  let masksValid=true;
  const scopeCurrent=()=>{try{
   if(!masksValid||!scoped.current())return masksValid=false;
   if(!r.neighborSupport&&!r.vectorSupport)return true;
   const actual=read(after);
   // Subsequent independently verified adjacent owners may legitimately
   // alter their own old source ink outside our exact retained rectangles.
   // Our scope remains immutable; keep the neighbor source proof current,
   // while actual vector support preserves the exact proven mounted pixels.
   if(r.neighborSupport&&!readNativeProtectedNeighborInkScopes(r.neighborSupport))return masksValid=false;
   return masksValid=(!vectorHost||vectorHost.current(actual,scoped.current))&&equalReviewedFixedBytes(actual,read(after));
  }catch{return masksValid=false;}};
  if(!scopeCurrent()||!live()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  const result=Object.freeze({current:live,scopeCurrent,pixelScopes:scoped.rects,changed:delta.changed,previewOnly:true,wholePageComposed:true});
  const identity=r.sourceProof,eligible=!identity.ownerRole&&hash(identity.sourceSha)&&hash(identity.sourceRowSha)&&hash(identity.sourceAnchorSha)&&hash(identity.targetSha),
   groupEligible=(['reviewed-native-paragraph-v1','native-reviewed-complete-reading'].includes(identity.ownerRole)||identity.ownerRole==='native-run-in-celsius-complete-source'&&identity.members?.length===2&&hash(identity.recoveredGroupAnchorSha))&&hash(identity.sourceSha)&&hash(identity.sourceGroupSha)&&hash(identity.targetSha)&&Array.isArray(identity.members)&&identity.members.length>=2&&identity.members.length<=4&&identity.members.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n===identity.members[i-1]+1))&&candidate.binding.ownerRole===identity.ownerRole&&candidate.binding.sourceGroupSha===identity.sourceGroupSha&&same(candidate.binding.members,identity.members),
   region=eligible||groupEligible?await scoped.hashes().catch(()=>null):null;
  if(!live()||!scopeCurrent()){rollback();rollback=null;return held('adaptive-host-terminal-held');}
  if(region&&eligible&&Number.isSafeInteger(identity.sourceOrdinal)&&identity.sourceOrdinal>=0&&identity.page===candidate.binding.pageNumber&&identity.sourceSha===candidate.binding.sourceSha&&identity.targetSha===candidate.binding.targetSha&&hash(region.beforeRegionSha)&&hash(region.afterRegionSha)&&region.beforeRegionSha!==region.afterRegionSha){
   const geometrySha=boundedSourceSHA256(JSON.stringify([candidate.binding.sourceScopes,candidate.binding.targetScopes,scoped.rects,transform,boxes]));
   if(hash(geometrySha))adaptivePlacementProofs.set(result,{before,after,source,record:r,candidate,surface,carryPatch,row:Object.freeze({ordinal:identity.sourceOrdinal,sourceSha:identity.sourceRowSha,targetSha:identity.targetSha,anchorSha:identity.sourceAnchorSha,...(identity.recoveredSourceRole?{sourceRole:identity.recoveredSourceRole}:{}),geometrySha,beforeRegionSha:region.beforeRegionSha,afterRegionSha:region.afterRegionSha,changedPixels:delta.changed,sourceLines:candidate.binding.sourceScopes.length,targetLines:candidate.binding.targetScopes.length,kind:'adaptive-owner-region',...(identity.draftOnly===true?{draftOnly:true,semanticApproved:false}:{}),previewOnly:true,saveVerified:false})});
  }
  if(region&&groupEligible&&identity.page===candidate.binding.pageNumber&&identity.sourceSha===candidate.binding.sourceSha&&identity.targetSha===candidate.binding.targetSha&&hash(region.beforeRegionSha)&&hash(region.afterRegionSha)&&region.beforeRegionSha!==region.afterRegionSha){
   const geometrySha=boundedSourceSHA256(JSON.stringify([candidate.binding.sourceScopes,candidate.binding.targetScopes,scoped.rects,transform,boxes]));
   if(hash(geometrySha))adaptiveGroupPlacementProofs.set(result,{before,after,source,record:r,candidate,surface,carryPatch,group:Object.freeze({role:identity.ownerRole,members:Object.freeze(identity.members.slice()),sourceSHA:identity.sourceGroupSha,targetSHA:identity.targetSha,...(identity.recoveredGroupAnchorSha?{anchorSha:identity.recoveredGroupAnchorSha}:{}),geometrySha,beforeRegionSha:region.beforeRegionSha,afterRegionSha:region.afterRegionSha,changedPixels:delta.changed,sourceLines:candidate.binding.sourceScopes.length,targetLines:candidate.binding.targetScopes.length,kind:'adaptive-reviewed-paragraph-region',previewOnly:true,saveVerified:false})});
  }
  rollback=null;r.previewSurfaces.add(surface);r.composedSurfaces.add(surface);r.preview=true;
  return result;
 }catch(e){frameCurrent?.();if(rollback){rollback();rollback=null;}if(hardDrift)throw Error('adaptive-preview-prior-frame-drift');return held('adaptive-host-exception-held');}finally{if(rollback)rollback();page?.cleanup();await task?.destroy();if(scratch)scratch.width=scratch.height=1;if(hardDrift)throw Error('adaptive-preview-prior-frame-drift');}
}
// Only the completed layout path registers genuine host merge receipts.
// An observer cannot mint them from layout text, a candidate or a canvas.
function bindAdaptiveBodyArtifactInput(entries,inputCurrent){
 if(typeof inputCurrent!=='function')return;
 try{
  if(inputCurrent()!==true)return;
  for(const {held} of entries)if(held.carryPatch&&held.record&&!held.record.bodyCarryArtifact)held.record.bodyCarryArtifact={inputCurrent,valid:true};
  if(inputCurrent()!==true)for(const {held} of entries)if(held.record.bodyCarryArtifact?.inputCurrent===inputCurrent)held.record.bodyCarryArtifact.valid=false;
 }catch{for(const {held} of entries)if(held.record.bodyCarryArtifact?.inputCurrent===inputCurrent)held.record.bodyCarryArtifact.valid=false;}
}
export function bindAdaptivePlacementObservation({before,after,edition,page,proofs,terminal,bodyInputCurrent}={}){
 try{
  if(!before||!after||before===after||adaptivePlacementFrames.has(after)||!hash(edition)||!Number.isSafeInteger(page)||page<1||!Array.isArray(proofs)||proofs.length<1||proofs.length>before.width*before.height)return false;
  const entries=proofs.map(p=>({proof:p,held:adaptivePlacementProofs.get(p)})),last=terminal??proofs.at(-1);
  const terminalRecord=()=>adaptivePlacementProofs.get(last)??adaptiveGroupPlacementProofs.get(last),terminalHeld=terminalRecord();
  const exact=h=>h&&h.before===before&&h.after===after&&h.candidate.binding.sourceSha===edition&&h.candidate.binding.pageNumber===page;
  if(!exact(terminalHeld)||entries.some(({held})=>!exact(held))||new Set(entries.map(x=>x.held.row.ordinal)).size!==entries.length||proofs.length>4&&(!entries.some(x=>x.held.row.draftOnly===true)||entries.reduce((n,x)=>n+x.held.row.changedPixels,0)>before.width*before.height))return false;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const terminalCurrent=()=>terminalRecord()===terminalHeld&&currentRecord(terminalHeld.candidate,terminalHeld.source)===terminalHeld.record&&terminalHeld.record.composedSurfaces.has(terminalHeld.surface)&&last.current()===true;
   return valid=terminalCurrent()&&entries.every(({proof,held})=>adaptivePlacementProofs.get(proof)===held&&currentRecord(held.candidate,held.source)===held.record&&held.record.composedSurfaces.has(held.surface)&&proof.scopeCurrent()===true)&&terminalCurrent();
  }catch{return valid=false;}};
  if(!live())return false;bindAdaptiveBodyArtifactInput(entries,bodyInputCurrent);if(!live())return false;adaptivePlacementFrames.set(after,{before,edition,page,live,entries:Object.freeze(entries),rows:Object.freeze(entries.map(x=>x.held.row))});return true;
 }catch{return false;}
}
export function readAdaptivePlacementObservation({before,after,edition,page}={}){
 try{const record=after&&adaptivePlacementFrames.get(after);if(!record||record.before!==before||record.edition!==edition||record.page!==page||record.live()!==true)return null;const rows=record.rows;if(record.live()!==true)return null;return Object.freeze({schema:'adaptive-owner-preview-placement-v1',edition,page,rows});}catch{return null;}
}

// Only a genuine completed whole-group host merge can identify physical
// group placement. Multiple members are one approved target and one pixel
// owner; no per-member translation/Save/semantic grant is inferred.
export function bindAdaptiveGroupPlacementObservation({before,after,edition,page,proofs,terminal,bodyInputCurrent}={}){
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
  if(!live())return false;bindAdaptiveBodyArtifactInput(entries,bodyInputCurrent);if(!live())return false;adaptiveGroupPlacementFrames.set(after,{before,edition,page,live,entries:Object.freeze(entries),groups:Object.freeze(entries.map(x=>x.held.group))});return true;
 }catch{return false;}
}
export function readAdaptiveGroupPlacementObservation({before,after,edition,page}={}){
 try{const r=after&&adaptiveGroupPlacementFrames.get(after);if(!r||r.before!==before||r.edition!==edition||r.page!==page||r.live()!==true)return null;const groups=r.groups;if(r.live()!==true)return null;return Object.freeze({schema:'adaptive-reviewed-paragraph-preview-placement-v1',edition,page,groups});}catch{return null;}
}

// Transfer an already independently proved current adaptive owner into
// a new real figure-ready Preview. The previous Canvas private frame is
// used only to admit the transfer; the newly sealed source/target/pixels
// and current host own the resulting independent placement proof.
export async function carryAdaptiveBodyPreviewOwner({prior,before,after,edition,page,owner,viewport,protectedBoxes,surface,current,postCommit,signal,onStage}={}){
 let rollback=null,checkNewPixels=null,hardDrift=false;
 const refuse=reason=>{try{onStage?.('adaptive-owner-body-carry-'+reason+'-held');}catch{}return null;};
 try{
  const stable=readStableBodyCarryData(prior),priorBefore=ownData(prior,'before'),priorAfter=ownData(prior,'after'),priorLive=ownData(prior,'current');
  if(!priorBefore||!priorAfter||priorBefore===before||priorAfter===after||priorBefore===priorAfter||before===after||!hash(edition)||!Number.isSafeInteger(page)||page<1||typeof priorLive!=='function'||typeof current!=='function'||typeof postCommit!=='function'||!owner||signal?.aborted)return null;
  const own=(x,k)=>Object.getOwnPropertyDescriptor(x,k)?.value,dense=q=>Array.isArray(q)&&Object.getPrototypeOf(q)===Array.prototype&&Reflect.ownKeys(q).length===q.length+1&&Array.from({length:q.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(q,String(i))??{},'value')).every(Boolean);
  const ownerSource=ownData(owner,'source'),ownerTarget=ownData(owner,'target'),ordinal=ownData(owner,'ordinal'),group=ownData(owner,'group'),role=group&&ownData(group,'role'),membersRef=group&&ownData(group,'ordinals'),members=group&&dense(membersRef)?membersRef.slice():null;
  if(typeof ownerSource!=='string'||typeof ownerTarget!=='string'||!Number.isSafeInteger(ordinal)||group&&!members)return null;
  const ownerStable=()=>ownData(owner,'source')===ownerSource&&ownData(owner,'target')===ownerTarget&&ownData(owner,'ordinal')===ordinal&&ownData(owner,'group')===group&&(!group||ownData(group,'role')===role&&ownData(group,'ordinals')===membersRef&&dense(membersRef)&&membersRef.length===members.length&&members.every((v,i)=>own(membersRef,i)===v));
  const oldFrame=(group?adaptiveGroupPlacementFrames:adaptivePlacementFrames).get(priorAfter);
  if(!oldFrame||oldFrame.before!==priorBefore||oldFrame.edition!==edition||oldFrame.page!==page)return refuse('prior-frame');
  const sourceSHA=boundedSourceSHA256(ownerSource),targetSHA=boundedSourceSHA256(ownerTarget);
  const matches=oldFrame.entries.filter(({held})=>held.surface===surface&&(group?held.group.role===role&&same(held.group.members,members)&&held.group.sourceSHA===sourceSHA&&held.group.targetSHA===targetSHA:held.row.ordinal===ordinal&&held.row.sourceSha===sourceSHA&&held.row.targetSha===targetSHA));
  if(matches.length!==1)return refuse('owner');
  const {proof:oldProof,held}=matches[0],patch=held.carryPatch,row=group?held.group:held.row,candidate=held.candidate,source=held.source,record=held.record;
  if(!patch||record.target!==ownerTarget||!record.composedSurfaces.has(surface))return refuse('artifact');
  const width=before.width,height=before.height,transformRef=ownData(viewport,'transform'),transform=dense(transformRef)?transformRef.slice():null,scale=ownData(viewport,'scale');
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width!==patch.width||height!==patch.height||after.width!==width||after.height!==height||priorBefore.width!==width||priorBefore.height!==height||priorAfter.width!==width||priorAfter.height!==height||scale!==patch.scale||!transform||!same(transform,patch.transform)||!dense(protectedBoxes)||protectedBoxes.length>2048)return null;
  const refs=protectedBoxes.map((_,i)=>own(protectedBoxes,i)),boxes=refs.map(q=>{if(!dense(q)||q.length!==4||!q.every(Number.isFinite)||q[0]>=q[2]||q[1]>=q[3])throw Error('protected');return q.slice();});
  const structures=()=>!signal?.aborted&&ownerStable()&&before.width===width&&after.width===width&&before.height===height&&after.height===height&&ownData(viewport,'scale')===scale&&ownData(viewport,'transform')===transformRef&&dense(transformRef)&&transformRef.length===transform.length&&transform.every((v,i)=>own(transformRef,i)===v)&&dense(protectedBoxes)&&protectedBoxes.length===refs.length&&refs.every((q,i)=>own(protectedBoxes,i)===q&&dense(q)&&q.length===4&&boxes[i].every((v,k)=>own(q,k)===v));
  const priorStable=()=>ownData(prior,'before')===priorBefore&&ownData(prior,'after')===priorAfter&&ownData(prior,'current')===priorLive&&priorBefore.width===width&&priorAfter.width===width&&priorBefore.height===height&&priorAfter.height===height;
  const read=(c,q=[0,0,width,height])=>{const ctx=c.getContext('2d',{willReadFrequently:true}),attrs=ctx?.getContextAttributes?.();if(attrs?.alpha!==true||attrs.colorSpace!=='srgb')throw Error('context');return copyReviewedFixedBytes(ctx.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data,true);};
  // Snapshot real hosts and caller geometry before invoking any source or
  // old-frame callback. Subsequent callbacks cannot adopt a new baseline.
  const original=read(before),base=read(after),oldOriginal=read(priorBefore),oldAfter=read(priorAfter);
  if(!structures()||!priorStable()||!equalReviewedFixedBytes(original,oldOriginal)||patch.offsets.length!==row.changedPixels||patch.edited.length!==patch.offsets.length*4)return null;
  let valid=true,want=base;
  const artifact=record.bodyCarryArtifact;
  const artifactBytes=()=>candidates.get(candidate)===record&&record.source===source&&equalReviewedFixedBytes(source,record.originalBytes)&&exactCarrierBytes(candidate,record)&&record.composedSurfaces.has(surface);
  let priorCommitted=false;const stableArtifactCurrent=()=>{try{
   if(!artifact?.valid||!artifactBytes()||!priorCommitted&&patch.pixelsCurrent?.()!==true)return artifact?(artifact.valid=false):false;
   if(artifact.inputCurrent()!==true||!artifactBytes()||!priorCommitted&&patch.pixelsCurrent()!==true)return artifact.valid=false;
   return true;
  }catch{if(artifact)artifact.valid=false;return false;}};
  const recordCurrent=()=>stable?stableArtifactCurrent():currentRecord(candidate,source)===record&&record.composedSurfaces.has(surface);
  const sourceCurrent=()=>{try{
   if(!valid||!structures())return valid=false;
   if(!recordCurrent()||!structures())return valid=false;
   if(current()!==true||!structures())return valid=false;
   return valid=recordCurrent()&&structures();
  }catch{return valid=false;}};
  checkNewPixels=()=>{try{const ok=equalReviewedFixedBytes(read(before),original)&&equalReviewedFixedBytes(read(after),want);if(!ok)hardDrift=true;return ok;}catch{hardDrift=true;return false;}};
  const framePixels=()=>checkNewPixels()&&structures();
  const frameCurrent=()=>{try{return valid=valid&&framePixels()&&sourceCurrent()&&framePixels();}catch{return valid=false;}};
  const priorPixels=()=>priorStable()&&equalReviewedFixedBytes(read(priorBefore),oldOriginal)&&equalReviewedFixedBytes(read(priorAfter),oldAfter)&&priorStable()&&structures();
  const priorCurrent=()=>{try{
   if(stable){
    const actualFrame=()=> (group?adaptiveGroupPlacementFrames:adaptivePlacementFrames).get(priorAfter)===oldFrame&&
     (group?adaptiveGroupPlacementProofs:adaptivePlacementProofs).get(oldProof)===held;
    return valid=valid&&priorPixels()&&stable.bodyCurrent()===true&&priorStable()&&structures()&&actualFrame()&&stableArtifactCurrent()&&actualFrame()&&priorStable()&&structures()&&stable.bodyCurrent()===true&&priorPixels();
   }
   return valid=valid&&priorPixels()&&priorLive()===true&&priorStable()&&structures()&&oldFrame.live()===true&&priorStable()&&structures()&&oldProof.scopeCurrent()===true&&priorStable()&&structures()&&priorLive()===true&&priorPixels();
  }catch{return valid=false;}};
  if(!framePixels()||!priorCurrent()||!frameCurrent())return refuse('source-current');
  const visible=copyReviewedFixedBytes(original);let previous=-1;
  for(let n=0;n<patch.offsets.length;n++){const index=patch.offsets[n],at=index*4;if(index<=previous||index>=width*height||![0,1,2,3].every(k=>oldAfter[at+k]===patch.edited[n*4+k])||[0,1,2,3].every(k=>original[at+k]===patch.edited[n*4+k]))return null;previous=index;visible.set(patch.edited.subarray(n*4,n*4+4),at);}
  const delta=mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,boxes);if(!delta||delta.changed!==row.changedPixels||!priorCurrent()||!frameCurrent()||!recoveredProtectedCurrent(record,delta.merged,frameCurrent))return refuse('protected-delta');
  const ctx=after.getContext('2d'),write=p=>{const img=ctx.createImageData(width,height);Uint8ClampedArray.prototype.set.call(img.data,p);ctx.putImageData(img,0,0);};
  rollback=()=>{write(base);want=base;if(!equalReviewedFixedBytes(read(after),base))throw Error('adaptive-preview-carry-rollback');};
  write(delta.merged);want=delta.merged;
  if(!framePixels()||!priorCurrent()||!frameCurrent()||postCommit()!==true||!frameCurrent())return null;
  const scoped=captureAdaptiveOwnerPixelScope({original,expected:delta.merged,width,height,scopes:[...candidate.binding.sourceScopes,...candidate.binding.targetScopes],transform,readBefore:q=>read(before,q),readAfter:q=>read(after,q),current:sourceCurrent});
  if(!scoped||!same(scoped.rects,oldProof.pixelScopes)||!priorCurrent()||!scoped.current()||!frameCurrent())return null;
  const region=await scoped.hashes();if(!region||region.beforeRegionSha!==row.beforeRegionSha||region.afterRegionSha!==row.afterRegionSha||!priorCurrent()||!scoped.current()||!frameCurrent())return refuse('region');
  const geometrySha=boundedSourceSHA256(JSON.stringify([candidate.binding.sourceScopes,candidate.binding.targetScopes,scoped.rects,transform,boxes]));
  if(!hash(geometrySha))return null;
  let maskCurrent=true;
  const scopeCurrent=()=>{try{if(!maskCurrent||!scoped.current())return maskCurrent=false;if(!record.neighborSupport&&!record.vectorSupport)return true;const actual=read(after);return maskCurrent=recoveredProtectedCurrent(record,actual,scoped.current)&&equalReviewedFixedBytes(actual,read(after));}catch{return maskCurrent=false;}};
  if(!scopeCurrent()||!frameCurrent())return null;
  const proof=Object.freeze({current:frameCurrent,scopeCurrent,pixelScopes:scoped.rects,changed:delta.changed,previewOnly:true,wholePageComposed:true});
  const transferred=Object.freeze({...row,geometrySha,beforeRegionSha:region.beforeRegionSha,afterRegionSha:region.afterRegionSha});
  // Fresh physical preview generation uses the fresh exact owner cover;
  // immutable prior source bytes/region stay the artifact input.
  let freshCandidate=candidate,freshRecord=record;
  if(stable){
   freshCandidate=Object.freeze({...candidate});
   freshRecord={...record,current:sourceCurrent,valid:true,preview:true,save:false,previewSurfaces:new Set([surface]),composedSurfaces:new Set([surface]),hostFrames:new Map(),bodyCarryArtifact:undefined};
   candidates.set(freshCandidate,freshRecord);
  }
  const value={before,after,candidate:freshCandidate,source,record:freshRecord,surface,carryPatch:{...patch,pixelsCurrent:scoped.pixelsCurrent},...(group?{group:transferred}:{row:transferred})};
  (group?adaptiveGroupPlacementProofs:adaptivePlacementProofs).set(proof,value);
  const receipt=readAdaptiveParagraphPreviewReceipt(freshCandidate,source,surface);
  if(!receipt?.wholePageComposed||receipt.target!==ownerTarget||!priorCurrent()||!scopeCurrent()||!frameCurrent())return null;
  // All external callbacks have ended; exact new actual pixels and opaque
  // caller owner/protection structure are the final gate.
  if(!priorPixels()||!framePixels())return null;
  priorCommitted=true;rollback=null;return {proof,receipt};
 }catch{return null;}finally{if(checkNewPixels)checkNewPixels();if(rollback)rollback();if(hardDrift)throw Error('adaptive-preview-prior-frame-drift');}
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
 const r=currentRecord(candidate,source);return r?.stage==='preview'&&r.previewSurfaces.has(surface)?Object.freeze({binding:candidate.binding,target:r.target,previewVerified:true,verifiedSurfaces:Object.freeze([...r.previewSurfaces]),wholePageComposed:r.composedSurfaces.has(surface),composedSurfaces:Object.freeze([...r.composedSurfaces]),saveVerified:false,read:()=>{const p=currentRecord(candidate,source);return p&&!p.direct&&!p.previewClipped&&p.previewSurfaces.has(surface)?copyReviewedFixedBytes(p.bytes):null;},current:()=>Boolean(currentRecord(candidate,source)?.previewSurfaces.has(surface)),physicalAcceptance:'verified-preview-only'}):null;
}
