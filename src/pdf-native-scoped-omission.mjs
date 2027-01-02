import {readProtectedNativeApprovedSourceReceipt} from './protected-native-source-custody.mjs';
import {readAcceptedNativeBodyOccurrence} from './reviewed-accepted-page-associations.mjs';
import {readCurrentApprovedNativeWholeGroups} from './approved-native-group-source.mjs';
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {readOrdinaryDraftNativeOwner} from './ordinary-native-draft-owner.mjs';
import {readAdaptiveRecoveredAuthoredColorRoles} from './native-adaptive-authored-font.mjs';
import {matchRecoveredPhysicalLineShows,matchBoundedNativeLineShows,matchOwnedShiftedNativeLineShows} from './native-recovered-line-matching.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from './native-run-in-celsius-source.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from './native-rect-vector-source.mjs';
import {nativeSemanticGroupCurrent,reviewedNativeCompleteGroupTarget,currentApprovedCommittedParagraphReading} from './source-semantic-group.mjs';
import {nativeItemOwnershipForDocument,nativeOwnedPrimaryLineIndicesForDocument,nativeLineSourceProjection} from './native-item-ownership.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {samePreservedRasterResourceClosure} from './pdf-preserved-raster-resource-closure.mjs';
import {fo13NativeScopes,fo13LineHashes,fo13OperatorGroups,fo13Page4Source,fo13Page4Scope,fo13Page4Operators,sealFo13Source,sameFo13Source} from './public-fo13-native-binding.mjs';
import {verifiedFo13Page5Bytes} from './pdf-native-display-replacement.mjs';
export {fo13NativeScopes};
// Preparatory, default-off adapter. An omission receipt is not a final save:
// no bytes may be shown or saved until Chinese paint, native text, and
// independent original/outside-region visual comparisons are all proved.
import {PDFArray,PDFDocument,PDFName,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {pdfVectorMarks,pdfFontTraits} from './pdf-style.mjs';
import {boundedSourceSHA256,exactSourceSHA256} from './bounded-source-sha.mjs';
import {telCompositeEdition,telCompositeBytes,telCompositeScopes,telCompositeProtectedNeighbor} from './public-tel-composite.mjs';
import {readNativePageResourceWitness,sameTelResourceClosure,sameFo13ResourceClosure,sameAtomicPrimaryNonselectedPages,fo13NativeEdition} from './pdf-native-resource-witness.mjs';
import {quotedShowOps,tokenize} from './pdf-native-row-span-pilot.mjs';
import {admitsExactDualBomBudget,exactDualBomSelection} from './reconstructed-bom-omission-budget.mjs';
const N=PDFName.of;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const raw=b=>Array.from(b,c=>String.fromCharCode(c)).join('');
const bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

// Closed first failure of the existing slot marker roundtrip, no source text,
// geometry bytes or paint authority. Called only when the real guard failed.
export function nativeRawSlotProbeReason({before,probe,attested,selected,completeChunks}={}){
 try{
  if(!probe)return 'probe-unavailable';
  if(!attested)return 'reopen-unavailable';
  if(!same(before.items,attested.items)){
   if(before.items.length!==attested.items.length)return 'item-count';
   const i=before.items.findIndex((r,j)=>!same(r,attested.items[j]));
   const k=['text','transform','width','height'].findIndex((_,j)=>!same(before.items[i][j],attested.items[i][j]));
   return 'item-'+(['text','transform','width','height'][k]??'shape')+'-'+i;
  }
  if(!same(before.view,attested.view))return 'view';
  if(before.pages!==attested.pages)return 'pages';
  if(before.out.length!==attested.out.length)return 'run-count';
  for(let i=0;i<before.out.length;i++){
   const {i:a,...expected}=before.out[i],{i:b,...actual}=attested.out[i];
   if(!same(expected,actual)){
    for(const k of ['text','eligible','units','bounds','style'])if(!same(expected[k],actual[k]))return 'run-'+k+'-'+i;
    return 'run-shape-'+i;
   }
  }
  if(completeChunks)for(const chunk of completeChunks)for(const [i] of chunk){
   const a=attested.out[i]?.i;if(!Number.isSafeInteger(a)||i&&a<=attested.out[i-1].i)return 'run-order-'+i;
  }
  const modes=selected.flatMap(i=>[[attested.out[i].i-2,3],[attested.out[i].i-1,0]]);
  if(!same(attested.modes,modes)){
   if(attested.modes.length!==modes.length)return 'mode-count';
   const i=modes.findIndex((v,j)=>!same(v,attested.modes[j]));
   return 'mode-'+i;
  }
  return 'other';
 }catch{return 'comparison-unavailable';}
}

// Passive exact first difference: no raw source/target strings leave the
// omission comparator, no fallback or acceptance change.
export function nativeOmissionReadbackDifference(before,after,expectedText,expectedRuns){
 try{
  const report=(field,expected,actual,run=null)=>Object.freeze({field,run,expected,actual});
  const fingerprint=v=>({length:typeof v==='string'?v.length:null,sha:boundedSourceSHA256(JSON.stringify(v)??'undefined')});
  if(!after)return report('readback-unavailable',true,false);
  for(const key of ['pages','view','rotation'])if(!same(before[key],after[key]))return report(key,before[key],after[key]);
  const actualText=normal(after.items.map(v=>v[0]).join(''));
  if(actualText!==expectedText)return report('normalized-text',fingerprint(expectedText),fingerprint(actualText));
  const actual=after.out.filter(r=>r.text).map(({i,...r})=>r);
  if(actual.length!==expectedRuns.length)return report('run-count',expectedRuns.length,actual.length);
  for(let i=0;i<actual.length;i++){
   const e=expectedRuns[i],v=actual[i];
   if(same(e,v))continue;
   for(const key of ['text','eligible','style','units','bounds']){
    if(same(e[key],v[key]))continue;
    if(key==='text')return report('run-text',fingerprint(e.text),fingerprint(v.text),i);
    if(key==='style'){
     for(const k of ['ink','font','bold','italic']){
      if(same(e.style?.[k],v.style?.[k]))continue;
      return report('run-style-'+k,k==='font'?fingerprint(e.style?.[k]):e.style?.[k]??null,k==='font'?fingerprint(v.style?.[k]):v.style?.[k]??null,i);
     }
     return report('run-style-shape',fingerprint(e.style),fingerprint(v.style),i);
    }
    return report('run-'+key,e[key],v[key],i);
   }
   return report('run-shape',fingerprint(e),fingerprint(v),i);
  }
  return null;
 }catch{return Object.freeze({field:'comparison-unavailable',run:null,expected:null,actual:null});}
}
const bounded=n=>Number.isFinite(n)&&Math.abs(n)<100000;
const box=r=>Array.isArray(r)&&r.length===4&&r.every(bounded)&&r[2]>r[0]&&r[3]>r[1];
const finiteScope=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[2]>r[0]&&r[3]>r[1];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;

// Renderer matrix identity is still mandatory. The false-by-default
// exceptional input comes exclusively from the exact typed raw page witness
// and a single actual rendered font ID; it does not authorize omission.
// The packaged renderer enables system fonts. Pinned PDF.js gives its
// exact standard Helvetica substitution a separate same-document sf ID,
// rather than naming the font object after the setFont operator ID.
// This is not authority for another raw font or an explicit matrix.
function pinnedSystemHelvetica(font,fontId){
 const id=/^(g_d\d+)_f\d+$/u.exec(fontId),sub=font.systemFontInfo,generated=/^(g_d\d+)_sf\d+$/u.exec(sub?.loadedName??'');
 return !!id&&!!generated&&id[1]===generated[1]&&font.loadedName==='Helvetica'&&font.missingFile===true&&
  font.disableFontFace===true&&font.mimetype===null&&font.fallbackName==='sans-serif'&&sub.baseFontName==='Helvetica'&&
  sub.css==='"Helvetica",'+sub.loadedName+',sans-serif'&&sub.style?.style==='normal'&&sub.style?.weight==='normal';
}
export function nativeOmissionUsesIdentityMatrix(font,fontId,exactSingleHelvetica=false){
 return font?.vertical===false&&font.isType3Font===false&&(same(Array.from(font.fontMatrix??[]),[.001,0,0,.001,0,0])||
  exactSingleHelvetica===true&&font.fontMatrix===undefined&&typeof fontId==='string'&&(font.loadedName===fontId&&font.systemFontInfo==null||pinnedSystemHelvetica(font,fontId)));
}
// PDF TJ may advance the pen backwards after a positively painted glyph.
 // A leased ordinary visual source can use the actual nonblank glyph span;
 // strict native omission/Save retains the original positive-advance test.
export function ordinaryVisualForwardGlyphSpan(visualDirection,advance,paintStart,paintEnd){
 return visualDirection===true&&Number.isFinite(advance)&&Number.isFinite(paintStart)&&Number.isFinite(paintEnd)&&paintEnd>paintStart;
}
function capture(page,list,OPS,displayRotation,allowHelveticaDefault=false,styleProof=false,glyphGeometry=false,ordinaryRotated=false,genericOwned=false,ordinarySignedAdvance=false,onRefusal=()=>{}){
 const refuse=reason=>{try{onRefusal(reason);}catch{}return null;};
 const out=[],modes=[],foreignPaint=[],stack=[];
 // The exact already-owned ordinary source transcript needs per-glyph
 // geometry only for an actual mixed SHOW ending in a candidate authored
 // SKU rectangle. No extra page pass and no geometry on unrelated text.
 const ordinarySuffixShows=genericOwned?new Set(pdfVectorMarks(list,OPS).filter(m=>m.ordinarySkuShow?.suffix).map(m=>m.ordinarySkuShow.show)):null;
 const display=displayRotation===undefined?null:page.getViewport({scale:1});
 const fontIds=allowHelveticaDefault&&new Set(list.fnArray.flatMap((op,i)=>op===OPS.setFont?[list.argsArray[i]?.[0]]:[]));
 const singleRenderedFont=fontIds&&fontIds.size===1&&typeof [...fontIds][0]==='string';
 let s={ctm:[1,0,0,1,0,0],tm:[1,0,0,1,0,0],cx:0,lx:0,ly:0,leading:0,spacing:0,word:0,scale:100,rise:0,mode:0,lineWidth:1,miterLimit:10,ink:'#000000'};
 for(const [i,op] of list.fnArray.entries()){
  const a=list.argsArray[i];
  if(op===OPS.save)stack.push({...s});
  if(op===OPS.restore){if(!stack.length)return refuse("restore-without-save");s=stack.pop();}
  if(op===OPS.transform){
   const A=s.ctm,[x,u,v,y,p,q]=a;
   s.ctm=[A[0]*x+A[2]*u,A[1]*x+A[3]*u,A[0]*v+A[2]*y,A[1]*v+A[3]*y,A[0]*p+A[2]*q+A[4],A[1]*p+A[3]*q+A[5]];
  }
  if(op===OPS.beginText){s.tm=[1,0,0,1,0,0];s.cx=s.lx=s.ly=0;}
  if(op===OPS.setTextMatrix){s.tm=Array.from(a[0]);s.cx=s.lx=s.ly=0;}
  if(op===OPS.moveText||op===OPS.setLeadingMoveText){s.lx+=a[0];s.ly+=a[1];s.cx=s.lx;if(op===OPS.setLeadingMoveText)s.leading=-a[1];}
  if(op===OPS.setLeading)s.leading=a[0];
  if(op===OPS.nextLine){s.ly-=s.leading;s.cx=s.lx;}
  if(op===OPS.setFont){s.font=page.commonObjs.get(a[0]);s.fontId=a[0];s.size=a[1];}
  if(styleProof){if(op===OPS.setFillRGBColor||op===OPS.setFillGray)s.ink=/^#[0-9a-f]{6}$/iu.test(a?.[0])?a[0].toLowerCase():null;
   else if([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace,OPS.setFillCMYKColor].filter(Number.isInteger).includes(op))s.ink=null;}
  if(op===OPS.setCharSpacing)s.spacing=a[0];
  if(op===OPS.setWordSpacing)s.word=a[0];
  if(op===OPS.setHScale)s.scale=a[0];
  if(op===OPS.setTextRise)s.rise=a[0];
  if(Number.isInteger(OPS.setLineWidth)&&op===OPS.setLineWidth)s.lineWidth=a[0];
  if(Number.isInteger(OPS.setMiterLimit)&&op===OPS.setMiterLimit)s.miterLimit=a[0];
  if(op===OPS.setTextRenderingMode){s.mode=a[0];if(!ordinarySignedAdvance||s.mode!==0)modes.push([i,s.mode]);}
  if(op!==OPS.showText)continue;
  const glyph=a?.[0];
  if(!Array.isArray(glyph)||!genericOwned&&glyph.length>256||glyph.some(v=>typeof v==='number'?!(genericOwned?Number.isFinite(v):bounded(v)):!v||!(genericOwned?Number.isFinite(v.width):bounded(v.width))))return refuse("show-operands");
  const text=glyph.flatMap(v=>typeof v==='number'?[]:[v.unicode??'']).join('');
  const units=glyph.reduce((sum,v)=>sum+(typeof v==='number'?-v:v.width+(s.spacing+(v.isSpace?s.word:0))*1000/s.size),0);
  const advance=units*s.size*s.scale/100000;
  const [a0,b0,c0,d0,tx,ty]=s.tm,[a1,b1,c1,d1,x1,y1]=s.ctm;
  const x=tx+s.cx*a0+s.ly*c0,y=ty+s.cx*b0+s.ly*d0+s.rise;
  let bounds=[x*a1+y*c1+x1,y*d1+x*b1+y1-s.size*d0*d1*.22,
    (x+advance*a0)*a1+y*c1+x1,y*d1+x*b1+y1+s.size*d0*d1*.88];
  let rotatedGlyphs,ordinaryAffine;let visualDirection=false,orientation=b0===0&&c0===0&&b1===0&&c1===0&&a0>0&&d0>0&&a1>0&&d1>0;
  if(display){
   // Use the original native text-space line and actual page viewport.
   // The normal PDF axis-aligned branch remains unchanged.
   const point=(u,v)=>{
    const X=tx+(s.cx+u)*a0+(s.ly+v)*c0,Y=ty+(s.cx+u)*b0+(s.ly+v)*d0;
    return [X*a1+Y*c1+x1,Y*d1+X*b1+y1];
   };
   // Searchable native items trim trailing blank glyphs, but the raw
   // numeric omission must preserve their full advance for the next row.
   // Select using the nonblank glyph extent only. Any actually visible ink
   // outside this scope still vetoes the subsequent independent pixel proof.
   let cursor=0,paintStart=null,paintEnd=null;
   for(const g of glyph){
    if(typeof g==='number'){cursor-=g;continue;}
    if(/\S/u.test(g.unicode??'')){
     if(paintStart===null)paintStart=cursor;
     paintEnd=cursor+g.width;
    }
    cursor+=g.width+(s.spacing+(g.isSpace?s.word:0))*1000/s.size;
   }
   const factor=s.size*s.scale/100000;
   const start=paintStart===null?0:paintStart*factor,end=paintEnd===null?advance:paintEnd*factor;
   const corners=[point(start,-s.size*.22),point(end,-s.size*.22),point(start,s.size*.88),point(end,s.size*.88)];
   const xs=corners.map(r=>r[0]),ys=corners.map(r=>r[1]);bounds=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
   const [p,u,v]=[point(0,0),point(1,0),point(0,1)].map(q=>display.convertToViewportPoint(...q));
   visualDirection=s.rise===0&&u[0]>p[0]&&v[1]<p[1]&&Math.abs(u[1]-p[1])<.0001&&Math.abs(v[0]-p[0])<.0001;orientation=visualDirection&&(advance>0||ordinarySignedAdvance&&ordinaryVisualForwardGlyphSpan(visualDirection,advance,paintStart,paintEnd));
   // Only expose factual non-axis-aligned source geometry from the private
   // ordinary trace. It remains ineligible to every strict native omission
   // and ordinary owner unless an exact independently owned raw line binds it.
   const affineDirection=s.rise===0&&u[0]>p[0]&&v[1]<p[1]&&Math.abs(u[1]-p[1])<.0001&&Math.abs(v[0]-p[0])>=.0001;
   if(genericOwned&&ordinarySignedAdvance&&styleProof&&affineDirection&&s.mode===0&&paintStart!==null&&paintEnd>paintStart&&s.size>0&&s.scale>0&&nativeOmissionUsesIdentityMatrix(s.font,s.fontId,singleRenderedFont===true)){
    const o=point(start,0),e=point(end,0),axis=point(s.size,0),up=point(0,s.size),base=point(0,0);
    ordinaryAffine={origin:o,end:e,textTransform:[axis[0]-base[0],axis[1]-base[1],up[0]-base[0],up[1]-base[1],o[0],o[1]]};
   }
   if(ordinaryRotated&&glyphGeometry&&visualDirection){
    rotatedGlyphs=[];let cursor=0;
    for(const g of glyph){
     if(typeof g==='number'){cursor-=g;continue;}
     const [left,base]=display.convertToViewportPoint(...point(cursor*factor,0)),[right]=display.convertToViewportPoint(...point((cursor+g.width)*factor,0));
     const [,top]=display.convertToViewportPoint(...point(cursor*factor,s.size*.88)),[,bottom]=display.convertToViewportPoint(...point(cursor*factor,-s.size*.22));
     if(/\S/u.test(g.unicode??''))rotatedGlyphs.push({text:g.unicode,code:g.fontChar,left,right,base,top,bottom});
     cursor+=g.width+(s.spacing+(g.isSpace?s.word:0))*1000/s.size;
    }
   }

  }
  const eligible=(genericOwned?Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)&&bounds[2]>bounds[0]&&bounds[3]>bounds[1]:box(bounds))&&orientation&&
    s.mode===0&&Number.isFinite(s.size)&&s.size>0&&Number.isFinite(s.scale)&&s.scale>0&&(genericOwned?Number.isFinite(units):bounded(units))&&
    nativeOmissionUsesIdentityMatrix(s.font,s.fontId,singleRenderedFont===true);
  const style=styleProof&&s.ink&&typeof s.font?.name==='string'&&s.font.name&&s.font.missingFile===false?{ink:s.ink,font:s.font.name,...pdfFontTraits(s.font)}:null;
  let glyphs;
  if((glyphGeometry||ordinarySuffixShows?.has(i))&&eligible&&orientation&&b0===0&&c0===0&&b1===0&&c1===0){const factor=s.size*s.scale/100000;let cursor=0;glyphs=[];
   for(const g of glyph){if(typeof g==='number'){cursor-=g;continue;}const origin=x*a1+y*c1+x1,left=origin+cursor*factor*a0*a1,right=origin+(cursor+g.width)*factor*a0*a1;
    glyphs.push({text:g.unicode??'',left,right});cursor+=g.width+(s.spacing+(g.isSpace?s.word:0))*1000/s.size;}}
  // A different painted foreign SHOW can carry a stroke beyond its
  // advance rectangle. Track an expansion from its actual PDF graphics
  // state, not a guessed pixel padding. Independent source/clean/host
  // continuity still protects the actual full neighboring glyph pixels.
  if([1,2].includes(s.mode)&&/\S/u.test(text)){
   const radius=s.lineWidth*s.miterLimit*Math.max(Math.hypot(a1,b1),Math.hypot(c1,d1))/2;
   const scope=Number.isFinite(radius)&&radius>=0&&finiteScope(bounds)?[bounds[0]-radius,bounds[1]-radius,bounds[2]+radius,bounds[3]+radius]:null;
   foreignPaint.push({i,mode:s.mode,scope});
  }
  out.push({i,text,eligible,units,bounds,...(ordinaryRotated?{ordinaryVisualEligible:box(bounds)&&visualDirection&&s.mode===0&&Number.isFinite(s.size)&&s.size>0&&Number.isFinite(s.scale)&&s.scale>0&&bounded(units)&&!!style&&nativeOmissionUsesIdentityMatrix(s.font,s.fontId,singleRenderedFont===true)}:{}),...(styleProof?{style}:{}),...(ordinaryAffine?{ordinaryAffine}:{}),...(glyphs?{glyphs}:{}),...(rotatedGlyphs?{rotatedGlyphs}:{})});
  s.cx+=advance;
 }
 return !stack.length?{out,modes,...(foreignPaint.length?{foreignPaint}: {})}:refuse("unclosed-save");
}
// Ordinary visual selected-SHOW omission may encounter authored foreign
// fill/stroke text elsewhere on the same page. Mode 3 is neither paint nor
// clipping; a genuine current ordinary trace may retain unrelated invisible
// SHOWs untouched. Modes 4–7 alter clipping, and remain inadmissible. The
// authenticated scene still owns the complete operator list, and EVERY
// selected SHOW must pass its existing mode-zero eligible/current owner
// check before actual source/clean/host protected pixels can be compared.
// No permission is conveyed to a native Save or strict omission producer.
export function ordinaryVisualTracePaintModesAllowed(trace,authenticatedOrdinary=false){
 const scene=ordinaryPrivateTranscripts.get(trace);
 const invisible=authenticatedOrdinary===true&&Array.isArray(trace?.modes)&&trace.modes.some(m=>m?.[1]===3)&&!!currentOrdinaryVisualOperatorScene(scene,{page:scene?.page,list:scene?.list});
 return !!trace&&Array.isArray(trace.modes)&&(trace.modes.length===0||authenticatedOrdinary===true&&trace.modes.every(m=>Array.isArray(m)&&m.length===2&&Number.isSafeInteger(m[0])&&m[0]>=0&&([0,1,2].includes(m[1])||m[1]===3&&invisible))&&(trace.foreignPaint??[]).every(r=>Number.isSafeInteger(r.i)&&[1,2].includes(r.mode)&&finiteScope(r.scope)));
}
// This capability binds a sheared native visual SHOW to one independently
// owned original raw line. The strict trace still reports eligible:false.
const ordinaryAffineSourceProofs=new WeakMap();
export function readOrdinaryAffineVisualSource(proof,{trace,scene,raw}={}){
 const r=ordinaryAffineSourceProofs.get(proof);
 return r&&(trace===undefined||trace===r.trace)&&(scene===undefined||scene===r.scene)&&(raw===undefined||raw===r.raw)&&proof.current()?proof:null;
}
export function matchOrdinaryAffineVisualSource({trace,scene,box,indices,ordinal,current}={}){
 try{
  if(ordinaryPrivateTranscripts.get(trace)!==scene||!currentOrdinaryVisualOperatorScene(scene,{page:scene?.page,list:scene?.list})||current?.()!==true||!Array.isArray(indices)||indices.length!==1)return null;
  const index=indices[0],raw=scene.raw.items,item=raw[index],t=item?.transform,text=box?.text,owner=scene.proofRows?.[ordinal],native=scene.independent?.units?.[ordinal];
  if(!Number.isSafeInteger(ordinal)||ordinal<0||!owner?.indices?.includes(index)||!native?.boxes?.some(b=>['text','orig','x','y','w','h','noOverlay'].every(k=>Object.is(b[k],box?.[k]))))return null;
  const projected=nativeLineSourceProjection([item]);if(projected.text!==text||['x','y','w','h'].some(k=>!Object.is(projected[k],box[k])))return null;
  const normal=x=>typeof x==='string'?x.normalize('NFC').replace(/\s/gu,''):'',near=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return false;if(Math.fround(a)===Math.fround(b))return true;const magnitude=Math.max(Math.abs(a),Math.abs(b));return magnitude>0&&Math.abs(a-b)<=Math.pow(2,Math.floor(Math.log2(magnitude))-23);}; // One PDF.js Float32 representable coordinate step, not a physical placement tolerance.
  if(!Number.isSafeInteger(index)||!normal(text)||normal(item?.str)!==normal(text)||item.dir!=='ltr'||!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[3]<=0||!near(t[1],0)||near(t[2],0)||!Number.isFinite(item.width)||item.width<=0)return null;
  const rows=trace.out.flatMap((r,i)=>!r.eligible&&r.ordinaryAffine&&normal(r.text)===normal(text)&&t.every((n,j)=>near(n,r.ordinaryAffine.textTransform[j]))&&near(item.width,r.ordinaryAffine.end[0]-r.ordinaryAffine.origin[0])?[{r,i}]:[]);
  if(rows.length!==1)return null;
  const {r,i}=rows[0],scope=Object.freeze(r.bounds.slice()),stamp=JSON.stringify([item.str,item.transform,item.width,item.height]),boxStamp=JSON.stringify([box.text,box.x,box.y,box.w,box.h]);
  let valid=true;const live=()=>{try{return valid=Boolean(valid&&current()===true&&currentOrdinaryVisualOperatorScene(scene,{page:scene.page,list:scene.list})&&scene.raw.items===raw&&raw[index]===item&&trace.out[i]===r&&JSON.stringify([item.str,item.transform,item.width,item.height])===stamp&&JSON.stringify([box.text,box.x,box.y,box.w,box.h])===boxStamp);}catch{return valid=false;}};
  const proof=Object.freeze({index,ordinal,show:r.i,rowIndex:i,scope,current:live,sourceOnly:true,visualDraftOnly:true,paintAuthority:false,saveAuthority:false});
  if(!live())return null;ordinaryAffineSourceProofs.set(proof,{trace,scene,raw});return proof;
 }catch{return null;}
}
export function ordinaryVisualSelectedModeZeroShowsDisjoint(trace,ids,affineSources=[]){
 try{
  if(!Array.isArray(ids)||!ids.length||!Array.isArray(trace?.out))return false;
  if(!Array.isArray(affineSources)||affineSources.some(p=>!readOrdinaryAffineVisualSource(p,{trace})||!ids.includes(p.show)))return false;
  const proved=new Set(affineSources.map(p=>p.show)),owners=ids.map(i=>trace.out.find(r=>r.i===i));
  if(owners.some(r=>(!r?.eligible&&!proved.has(r?.i))||!finiteScope(r.bounds)))return false;
  const foreign=trace.foreignPaint??[];
  return foreign.every(f=>finiteScope(f.scope)&&owners.every(r=>!(r.bounds[0]<f.scope[2]&&f.scope[0]<r.bounds[2]&&r.bounds[1]<f.scope[3]&&f.scope[1]<r.bounds[3])));
 }catch{return false;}
}
// Reuse exactly the existing renderer transcript and font eligibility, with
// no graphics exception or paint grant. A separate source-only caller must
// independently bind raw content slots and preserved original resources.
export function captureBoundedNativeLogicalOmissionTranscript(page,list,OPS,{glyphGeometry=false}={}){
 try{return page?.rotate===0&&Array.isArray(list?.fnArray)?capture(page,list,OPS,0,false,false,glyphGeometry):null;}
 catch{return null;}
}
// The ordinary visual source scene is already completely leased from the
// genuine uploaded parser (including large scenes verified in bounded
// chunks). Read that native source transcript once for coordinate/ink
// layout only. Strict omission/Save still uses its existing bound.
const ordinaryVisualTranscripts=new WeakMap(),ordinaryPrivateTranscripts=new WeakMap();
export function captureOrdinaryVisualLogicalSourceTranscript(page,list,OPS,scene,{onRefusal=()=>{}}={}){
 const refuse=reason=>{try{onRefusal(reason);}catch{}return null;};
 try{
  if(page?.rotate!==0||!currentOrdinaryVisualOperatorScene(scene,{page,list}))return refuse("source-scene");
  const prior=ordinaryVisualTranscripts.get(scene);if(prior)return prior.OPS===OPS?prior.transcript:refuse("operator-identity");
  // Only a privately leased complete exact original scene reaches this call.
  // Its dense source graph already owns every actual SHOW; no arbitrary
  // per-SHOW length/advance threshold can veto unrelated valid source.
  const transcript=capture(page,list,OPS,0,false,true,false,false,true,true,onRefusal);if(!transcript)return null;
  if(!currentOrdinaryVisualOperatorScene(scene,{page,list}))return refuse("source-current");
  const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};freeze(transcript);
  ordinaryVisualTranscripts.set(scene,{OPS,transcript});ordinaryPrivateTranscripts.set(transcript,scene);return transcript;
 }catch{return refuse("source-exception");}
}
// Rotated ordinary preview reads the same parsed logical transcript in its
// actual display orientation. No strict omission or native Save grant.
export function captureRotatedOrdinaryLogicalSourceTranscript(page,list,OPS,{distinctGlyphGeometry=false}={}){
 try{return [90,180,270].includes(page?.rotate)&&Array.isArray(list?.fnArray)&&list.fnArray.length<=6000?capture(page,list,OPS,page.rotate,false,true,distinctGlyphGeometry===true,true):null;}catch{return null;}
}
export function captureBoundedNativeLogicalStyleTranscript(page,list,OPS){
 try{return page?.rotate===0&&Array.isArray(list?.fnArray)?capture(page,list,OPS,0,false,true):null;}
 catch{return null;}
}
// The independently decoded source/probe carry the exact selected show
// operands (Unicode, fontChar, width, whitespace flags, accent, etc.).
// Font handles are intentionally excluded: PDF.js task-local IDs differ.
// Exact selected operands of a genuine shared ordinary scene. Never
// rebuild a full strict proof graph for each already-owned local row.
export function ordinarySelectedShowHashes(scene,{page,list,OPS,groups}={}){
 try{
  if(!currentOrdinaryVisualOperatorScene(scene,{page,list})||!Array.isArray(groups)||!groups.length||new Set(groups.flat()).size!==groups.flat().length)return null;
  const result=[];
  for(const group of groups){if(!Array.isArray(group)||!group.length)return null;const row=[];
   for(const i of group){if(!Number.isSafeInteger(i)||i<0||list.fnArray[i]!==OPS.showText)return null;
    const snap=adjacentOperatorSnapshot({fnArray:[list.fnArray[i]],argsArray:[list.argsArray[i]]}),hash=snap&&boundedSourceSHA256(snap.seal);if(!hash)return null;row.push(hash);}
   result.push(row);
  }
  return currentOrdinaryVisualOperatorScene(scene,{page,list})?result:null;
 }catch{return null;}
}
export function reviewedSingletonSelectedRawSHAs(list,OPS,groups,genericOwned=false){return reviewedSingletonSelectedRawSnapshot(list,OPS,groups,false,genericOwned)?.hashes??null;}
// Same raw selected hashes plus the independently captured exact original
// operator-list seal; no new source or omission authority.
export function reviewedSingletonSelectedRawSnapshot(list,OPS,groups,retainCurrent=false,genericOwned=false){
 try{
  const validated=retainCurrent===true?adjacentOperatorSnapshot(list,{retainCurrent:true,genericOwned}):adjacentOperatorSnapshot(list,{genericOwned});if(!validated||!Array.isArray(groups)||!groups.length)return null;
  const raw=validated.list,result=[];
  for(const g of groups){
   if(!Array.isArray(g)||!g.length)return null;
   const row=[];
   for(const i of g){
    if(!Number.isSafeInteger(i)||i<0||raw.fnArray[i]!==OPS.showText)return null;
    const snap=adjacentOperatorSnapshot({fnArray:[raw.fnArray[i]],argsArray:[raw.argsArray[i]]},{genericOwned}),digest=snap&&(genericOwned?exactSourceSHA256:boundedSourceSHA256)(snap.seal);
    if(!digest)return null;row.push(digest);
   }
   result.push(row);
  }
  const current=retainCurrent===true?captureAdjacentOperatorCurrent(list,validated):null;if(retainCurrent===true&&!current)return null;
  return {hashes:result,seal:validated.seal,...(current?{current}:{})};
 }catch{return null;}
}
async function read(open,OPS,buffer,pageNumber,displayRotation,allowHelveticaDefault=false,seventh=false,styleProof=false,sealRaw=false,genericOwned=false){
 let task;
 try{
  // Exact reviewed singleton raw hashes include the PDF.js originalCharCode
  // field, exposed only with fontExtraProperties. The independently opened
  // style proof already requests it. Bind both original/probe reads to that
  // same metadata contract; ordinary/native default renderer unchanged.
  task=open(new Uint8Array(buffer),...(styleProof||sealRaw?[{fontExtraProperties:true}]:[]));const doc=await task.promise,page=await doc.getPage(pageNumber);
  if((displayRotation===undefined?Boolean(page.rotate):page.rotate!==displayRotation)||!genericOwned&&doc.numPages>24)return null;
  const list=await page.getOperatorList();
  const rawSnapshot=sealRaw?adjacentOperatorSnapshot(list,{genericOwned}):null;if(sealRaw&&!rawSnapshot)return null;
  const readingList=sealRaw?rawSnapshot.list:list;if(!genericOwned&&readingList.fnArray.length>6000)return null;
  const transcript=capture(page,readingList,OPS,displayRotation,allowHelveticaDefault,styleProof,false,false,genericOwned);if(!transcript)return null;
  const items=(await page.getTextContent()).items.filter(v=>typeof v.str==='string').map(v=>[v.str,v.transform,v.width,v.height]);
  if(seventh){
   const white=pdfVectorMarks(list,OPS).filter(m=>m.pathIndex===3);
   if(white.length!==1||white[0].ink!=='#ffffff'||!same(white[0].box,[0,0,612,792])||list.fnArray[3]!==OPS.constructPath||
      await hash(new TextEncoder().encode(JSON.stringify(list.argsArray[3])))!=='134672a201451110470f040ce68b734228d1410688e981707e6bce2ee299a0e6')return null;
  }
  if(sealRaw&&adjacentOperatorSnapshot(list,{genericOwned})?.seal!==rawSnapshot.seal)return null;
  return {...transcript,items,view:page.view,rotation:page.rotate,pages:doc.numPages,...(sealRaw?{rawOperatorList:rawSnapshot.list}:{})};
 }finally{if(task)await task.destroy().catch(()=>{});}
}
async function stage(source,p,expected,edits,scopedOriginalSha,seventh=false,preservedDigest=null,modeOnlyClosure=null,adaptiveOriginalRefs=null,adaptiveDecorationClosure=null,foreignPreservedSymbolic=false,genericOwned=false,current=()=>true){
 // Existing ordinary adaptive original witness has independently proved the
 // total graph contains 513–1024 refs. This changes parser yielding only,
 // not the byte, owner, graph, native readback or serialized result gates.
 const adaptive=adaptiveOriginalRefs!==null;if(typeof foreignPreservedSymbolic!=='boolean'||foreignPreservedSymbolic&&!modeOnlyClosure)return null;
 if(adaptive&&(!Number.isSafeInteger(adaptiveOriginalRefs)||adaptiveOriginalRefs<=512||adaptiveOriginalRefs>1024))return null;
 const doc=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true,...(adaptive?{parseSpeed:1024}:{})});
 if(adaptive&&doc.context.enumerateIndirectObjects().length!==adaptiveOriginalRefs)return null;
 const page=doc.getPage(p-1);
 const witness=await readNativePageResourceWitness({document:doc,pageNumber:p,expectedDecodedSha:expected,ordered:true,scopedOriginalSha,preservedRasterResources:preservedDigest!==null,soleOverprintModeResources:modeOnlyClosure!==null,adaptiveDecorationResources:adaptiveDecorationClosure!==null,preservedSymbolicFonts:foreignPreservedSymbolic,genericOwned,current});
 if(!witness||adaptiveDecorationClosure!==null&&witness.adaptiveDecorationResourceClosure!==adaptiveDecorationClosure||preservedDigest!==null&&witness.preservedRasterResourceClosure!==preservedDigest||!same(witness.soleOverprintModeResourceClosure??null,modeOnlyClosure)||Boolean(witness.foreignPreservedSymbolicFonts)!==foreignPreservedSymbolic)return null;
 const content=page.node.get(N('Contents')),refs=content instanceof PDFArray?content.asArray():[content],changed=new Map();
 const expectedStreams=seventh?[]:null;
 // The independently reopened structural transaction keeps every byte
 // outside the selected lexical edits, including the original white path.
 const otherPages=seventh?telOtherPageContents(doc):null;
 for(const {offset,length,value} of edits){
  const owned=witness.ownerOf(offset,length);
  if(owned){
   const prior=changed.get(owned.ref)??[];
   prior.push({offset:owned.offset,length,value});changed.set(owned.ref,prior);
   continue;
  }
  // One full lexical Tj/TJ can cross exactly two contiguous page-content
  // references. Each byte has the same independently decoded owner and the
  // associated probe must reproduce the complete original PDF.js readback.
  const pieces=witness.streams.flatMap(part=>{
   const start=Math.max(part.offset,offset),end=Math.min(part.offset+part.length,offset+length);
   return end>start?[{ref:part.ref,offset:start-part.offset,length:end-start}]:[];
  });
  if(pieces.length!==2||pieces[0].length+pieces[1].length!==length)return null;
  for(const [index,piece] of pieces.entries()){
   const prior=changed.get(piece.ref)??[];
   prior.push({offset:piece.offset,length:piece.length,value:index===0?value:''});changed.set(piece.ref,prior);
  }
 }
 for(const [i,ref] of refs.entries()){
  const es=changed.get(String(ref)),entry=witness.streams[i];
  if(!es){if(seventh)expectedStreams.push(raw(witness.decodedBytes.subarray(entry.offset,entry.offset+entry.length)));continue;}
  let text=raw(witness.decodedBytes.subarray(entry.offset,entry.offset+entry.length));
  let next=text.length;
  for(const e of es.sort((a,b)=>b.offset-a.offset)){
   if(e.offset+e.length>next)return null;
   text=text.slice(0,e.offset)+e.value+text.slice(e.offset+e.length);next=e.offset;
  }
  if(seventh)expectedStreams.push(text);
  refs[i]=doc.context.register(doc.context.flateStream(bytes(text)));
 }
 page.node.set(N('Contents'),content instanceof PDFArray?doc.context.obj(refs):refs[0]);
 const staged=await doc.save({useObjectStreams:false});
 if(seventh){
  const reopened=await PDFDocument.load(staged,{updateMetadata:false,throwOnInvalidObject:true});
  const content=reopened.getPage(0).node.get(N('Contents')),refs=content instanceof PDFArray?content.asArray():[content];
  if(!otherPages||!same(telOtherPageContents(reopened),otherPages)||refs.length!==expectedStreams.length)return null;
  for(const [i,ref] of refs.entries()){
   const stream=reopened.context.lookup(ref);
   if(!(stream instanceof PDFRawStream)||raw(decodePDFRawStream(stream).decode())!==expectedStreams[i])return null;
  }
 }
 if(witness.exactTelResourceClosure&&
   !await sameTelResourceClosure(await PDFDocument.load(staged,{updateMetadata:false,throwOnInvalidObject:true}),p))return null;
 if(witness.exactFo13ResourceClosure&&
   !await sameFo13ResourceClosure(await PDFDocument.load(staged,{updateMetadata:false,throwOnInvalidObject:true}),p))return null;
 if(preservedDigest!==null&&!await samePreservedRasterResourceClosure(await PDFDocument.load(staged,{updateMetadata:false,throwOnInvalidObject:true}),p,preservedDigest))return null;
 if(modeOnlyClosure){const reopened=await PDFDocument.load(staged,{updateMetadata:false,throwOnInvalidObject:true});const proof=await readNativePageResourceWitness({document:reopened,pageNumber:p,ordered:true,scopedOriginalSha,soleOverprintModeResources:true,preservedSymbolicFonts:foreignPreservedSymbolic});if(!proof||Boolean(proof.foreignPreservedSymbolicFonts)!==foreignPreservedSymbolic||!same(proof.soleOverprintModeResourceClosure,modeOnlyClosure))return null;}
 return {bytes:staged,changedStreams:changed.size};
}
// The exceptional source scope is leased to the same six caller-owned
// target objects and coordinate arrays for the whole asynchronous proof.
// Own data reads avoid invoking accessors. Selection and the returned
// binding use only detached immutable values, never live target geometry.
function exactTargetFence(input,count){
 const data=(object,key)=>{
  const d=object&&Object.getOwnPropertyDescriptor(object,key);
  return d&&Object.hasOwn(d,'value')?d.value:undefined;
 };
 try{
  if(!Array.isArray(input)||input.length!==count)return null;
  const slots=[],snapshot=[],rows=new Set(),scopes=new Set();
  for(let i=0;i<count;i++){
   const row=data(input,i),scope=data(row,'scope'),original=data(row,'original');
   if(!row||typeof row!=='object'||rows.has(row)||!Array.isArray(scope)||scope.length!==4||scopes.has(scope)||typeof original!=='string')return null;
   const coords=Array.from({length:4},(_,j)=>data(scope,j));
   if(!box(coords))return null;
   const detached=Object.freeze(coords);
   rows.add(row);scopes.add(scope);slots.push({row,scope,original,coords:detached});snapshot.push(Object.freeze({original,scope:detached}));
  }
  const current=()=>{
   try{return input.length===count&&slots.every(({row,scope,original,coords},i)=>data(input,i)===row&&data(row,'scope')===scope&&
    data(row,'original')===original&&scope.length===4&&coords.every((n,j)=>Object.is(data(scope,j),n)));}
   catch{return false;}
  };
  return {snapshot:Object.freeze(snapshot),current};
 }catch{return null;}
}
// Exact rendered nonblank glyph bounds derived from the two native raw
// lines (outward only to .001pt); the adjacent marked paragraph prefix and
// all standalone space operations are excluded from selection.
export function exactFo13OperatorGroups(groups){
 return same(groups,fo13OperatorGroups);
}
export function exactTelOperatorGroups(groups){
 return Array.isArray(groups)&&groups.length===6&&same(groups.slice().sort((a,b)=>a?.[0]-b?.[0]),[[391],[393,394,396],[398],[400],[402],[404,405,407]]);
}
const telSeventhMode=Symbol('exact TEL seventh source-only transaction');
const telSeventhSourceHashes=Object.freeze([
 '8aa8e57db3e22dad84cb1f086b9343d7460e0a0d1b81e40224506a78a95adde7','b136104fed03118fcf150a55195de387b7e840dcdd1838999a61ccd5adfe386f',
 '791aaee5020091c954e673c10597fbcd1b88853430f5d4f73ff55415a3f2cfef','fcf6cc3ec596acb9a0743289f22e593b0a53d526afc6cc075b4ba1bd1c520e5e',
 'e71488a749c2fae2edd95b66664ff63e484f97a273f0cc4b845707f06ccee4a5','e3c8223feef1f7a2290fa73cca3bd83ca27556122f7b7b867b8dacefa7f807a5',
 '05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13']);
const telSeventhTargetHash='7b494f9b0023807580a83ef87aaacd4a666bc18b882cbff91698393f1bec0fdc';
const telSeventhGroups=Object.freeze([[391],[393,394,396],[398],[400],[402],[404,405,407],[409,411,413]].map(Object.freeze));
function telOtherPageContents(doc){
 return doc.getPages().slice(1).map(p=>{
  const content=p.node.get(N('Contents')),refs=content instanceof PDFArray?content.asArray():[content];
  return [p.node.toString(),refs.map(ref=>{
   const stream=doc.context.lookup(ref);if(!(stream instanceof PDFRawStream))throw Error('unexpected TEL page content');
   return [String(ref),stream.dict.toString(),raw(stream.getContents())];
  })];
 });
}
function ownTel(o,k){return o&&Object.getOwnPropertyDescriptor(o,k)?.value;}
function exactTelSeventhTargets(targets){
 if(!Array.isArray(targets)||Object.getPrototypeOf(targets)!==Array.prototype||targets.length!==7||Reflect.ownKeys(targets).length!==8)return false;
 const scopes=[...telCompositeScopes,telCompositeProtectedNeighbor];
 for(let i=0;i<7;i++){
  const row=ownTel(targets,String(i)),scope=ownTel(row,'scope'),original=ownTel(row,'original');
  if(!row||Object.getPrototypeOf(row)!==Object.prototype||Reflect.ownKeys(row).length!==2||typeof original!=='string'||boundedSourceSHA256(original)!==telSeventhSourceHashes[i]||
     !Array.isArray(scope)||Object.getPrototypeOf(scope)!==Array.prototype||scope.length!==4||Reflect.ownKeys(scope).length!==5||
     !scopes[i].every((v,j)=>ownTel(scope,String(j))===v))return false;
 }
 return true;
}
// Separate source-only opt-in. Ordinary six-owner request and worker
// acceptance never acquire the seventh text owner's authority. A future
// dedicated paint path needs its own six+seven/exterior/visible proof.
export async function prepareTelSeventhOwnerOmission(input){
 try{
  const source=ownTel(input,'source'),sourceSha=ownTel(input,'sourceSha'),targets=ownTel(input,'targets'),seventhTarget=ownTel(input,'seventhTarget'),
   pageNumber=ownTel(input,'pageNumber'),displayRotation=ownTel(input,'displayRotation'),open=ownTel(input,'open'),OPS=ownTel(input,'OPS'),onStage=ownTel(input,'onStage');
  if(!source||Object.getPrototypeOf(source)!==Uint8Array.prototype||source.length!==telCompositeBytes||sourceSha!==telCompositeEdition||
     pageNumber!==1||displayRotation!==0||typeof seventhTarget!=='string'||boundedSourceSHA256(seventhTarget)!==telSeventhTargetHash||!exactTelSeventhTargets(targets))return null;
  const current=()=>ownTel(input,'source')===source&&ownTel(input,'sourceSha')===sourceSha&&ownTel(input,'targets')===targets&&
   ownTel(input,'seventhTarget')===seventhTarget&&ownTel(input,'pageNumber')===pageNumber&&ownTel(input,'displayRotation')===displayRotation&&
   ownTel(input,'open')===open&&ownTel(input,'OPS')===OPS&&ownTel(input,'onStage')===onStage;
  return await prepareSourceBoundPageOmission({source,sourceSha,targets,pageNumber,displayRotation,open,OPS,onStage,[telSeventhMode]:current});
 }catch{return null;}
}
export function prepareSourceBoundTextOmission({scope,original,...args}={}){
 return prepareSourceBoundPageOmission({...args,targets:[{scope,original}]});
}
export async function prepareDisplayBoundPageOmission({displayRotation,...args}={}){
 if(![0,90,180,270].includes(displayRotation))return null;
 return prepareSourceBoundPageOmission({...args,displayRotation});
}
// Only the selected ordinary adaptive route uses the private original parser
// witness; existing omission, worker and Save paths are untouched.
const adaptiveChunkedGraphMode=Symbol("adaptive exact original witness");
const adaptiveDecorationMode=Symbol("adaptive exact source underline");
const adaptiveOrdinaryAdvanceMode=Symbol("ordinary adaptive exact original numeric advance");
const adaptiveMicroUnitMode=Symbol("adaptive exact numeric micro unit identity");
const adaptiveChunkedOmissions=new WeakMap(),adaptiveChunkedHostCurrents=new WeakMap();
export async function prepareAdaptiveChunkedDisplayBoundPageOmission({source,sourceSha,pageNumber,displayRotation,targets,open,OPS,current,onStage}={}){
 try{
  if(displayRotation!==0||typeof current!=="function"||!reviewedFixedBytes(source)||source.length<1||source.length>8*1024*1024||!Array.isArray(targets)||targets.length<1||targets.length>192)return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  let valid=true;const stable=()=>equalReviewedFixedBytes(source,sealed)&&fence.current();
  const live=()=>{try{return valid=valid&&stable()&&current()===true&&stable();}catch{return valid=false;}};
  if(!live())return null;
  adaptiveChunkedHostCurrents.set(live,current);
  return await prepareSourceBoundPageOmission({source,sourceSha,pageNumber,displayRotation,targets:fence.snapshot,open,OPS,onStage,[adaptiveChunkedGraphMode]:live});
 }catch{return null;}
}
// Source-only lexical decoration transaction. The caller's requested marks
// are re-derived from the independent original operator list and exact
// selected text-show membership; original graphics and fonts are preserved.
export async function prepareAdaptiveUnderlinedDisplayBoundPageOmission({source,sourceSha,pageNumber,displayRotation,targets,marks,open,OPS,current,onStage,authoredOriginal,[adaptiveOrdinaryAdvanceMode]:ordinaryAdvance=false}={}){
 try{
  if(displayRotation!==0||typeof current!=='function'||!reviewedFixedBytes(source)||source.length<1||source.length>8*1024*1024||!Array.isArray(targets)||!targets.length||targets.length>24||!Array.isArray(marks)||marks.length>24||ordinaryAdvance&&(marks.length!==0||authoredOriginal===undefined))return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length),snapshot=structuredClone(marks);if(!fence||!Array.isArray(snapshot))return null;
  const stamp=JSON.stringify(snapshot);let valid=true;const stable=()=>equalReviewedFixedBytes(source,sealed)&&fence.current()&&JSON.stringify(marks)===stamp;
  const live=()=>{try{return valid=valid&&stable()&&current()===true&&stable();}catch{return valid=false;}};
  if(!live())return null;
  return await prepareSourceBoundPageOmission({source:sealed,sourceSha,pageNumber,displayRotation,targets:fence.snapshot,open,OPS,onStage,authoredOriginal,[adaptiveDecorationMode]:{current:live,marks:snapshot},...(ordinaryAdvance?{[adaptiveOrdinaryAdvanceMode]:live}:{})});

 }catch{return null;}
}
// An actual ordinary adaptive source with an independent authored
// disjoint-raster witness (and no selected decoration) may use the same
// exact decimal retry. Keep the real decorated resource transaction and
// its source/witness/marks guards; this is never a Save or paint permit.
export async function prepareAdaptiveOrdinaryDisjointRasterExactAdvanceOmission(args={}){
 return prepareAdaptiveUnderlinedDisplayBoundPageOmission({...args,[adaptiveOrdinaryAdvanceMode]:true});
}
// Numeric μm reference only; retain independently sealed raw show identity,
// exact source byte/target fence and ordinary graph limits.
export async function prepareAdaptiveMicroUnitSourceOmission({source,sourceSha,pageNumber,displayRotation,targets,open,OPS,current,onStage,authoredOriginal}={}){
 try{
  if(displayRotation!==0||typeof current!=='function'||!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||!Array.isArray(targets)||!targets.length||targets.length>24)return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length);if(!fence||!fence.snapshot.some(t=>compileNativeMicroUnitIdentity(t.original)?.unitCount>0))return null;
  let valid=true;const stable=()=>equalReviewedFixedBytes(source,sealed)&&fence.current(),live=()=>{try{return valid=valid&&stable()&&current()===true&&stable();}catch{return valid=false;}};
  if(!live())return null;
  const result=await prepareSourceBoundPageOmission({source:sealed,sourceSha,pageNumber,displayRotation,targets:fence.snapshot,open,OPS,onStage,authoredOriginal,[adaptiveMicroUnitMode]:live});
  return result&&live()&&result.binding.microUnitIdentityCount>0?result:null;
 }catch{return null;}
}
export async function proveAdaptiveChunkedOmissionGraph({omission,source,sourceSha,selectedPage,current,onRefusal}={}){
 try{
  const proof=adaptiveChunkedOmissions.get(omission);if(!proof||proof.sourceSha!==sourceSha||proof.pageNumber!==selectedPage||proof.bytes!==omission.bytes||omission.binding?.sha!==proof.finalSha||typeof current!=="function"||!proof.current())return null;
  adaptiveChunkedOmissions.delete(omission);
  const {proveChunkedNativeOriginalResourcePreservation}=await import("./native-original-resource-preservation.mjs");
  // Only the exact originally captured host callback can select the
  // witness's own source+target fence as its graph current policy.
  // A different caller callback remains separately checked by the graph.
  const graphCurrent=proof.hostCurrent===current?proof.current:current;
  const graph=await proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate:proof.bytes,selectedPage,current:graphCurrent,onRefusal,originalWitness:proof.token});
  return graph?.candidateSHA===proof.finalSha&&proof.current()?graph:null;
 }catch{return null;}
}

// Encode the exact finite JS advance as a PDF decimal, never an exponent,
// and independently require the encoded value to round-trip without loss.
// This does not grant a numerical tolerance or change any source scope.
export function exactNativeAdvanceDecimal(value){
 try{
  if(!bounded(value))return null;
  const text=String(value),m=/^(-?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/u.exec(text);
  let result=text;
  if(m){const [,sign,whole,fraction='',exponent]=m,point=whole.length+Number(exponent),digits=whole+fraction;
   if(!Number.isSafeInteger(point)||Math.abs(point)>64)return null;
   result=sign+(point<=0?'0.'+'0'.repeat(-point)+digits:point>=digits.length?digits+'0'.repeat(point-digits.length):digits.slice(0,point)+'.'+digits.slice(point));
  }
  return result.length<=80&&/^-?\d+(?:\.\d+)?$/u.test(result)&&Number(result)===value?result:null;
 }catch{return null;}
}
// Exact previously approved protected owner advance is available before
// staging the edited PDF. Other source routes retain their prior policy.
export function protectedNativeInitialAdvanceDecimals(values,fixed,protectedExact){
 const precise=protectedExact?values.map(exactNativeAdvanceDecimal):null,exact=!!precise?.every(Boolean)&&precise.some((v,i)=>v!==fixed[i]);
 return {decimals:exact?precise:fixed,exact};
}
// An exact retry is permitted only when all nonselected run fields except
// their measured geometry are bit-for-bit identical. Encoding the original
// numeric advance again is not tolerance: the terminal readback remains
// exact, so even a small real position/style/text change still holds.
export function nativeOmissionExactAdvanceRetry({actual,expected,values,fixed}){
 try{
  if(!Array.isArray(actual)||!Array.isArray(expected)||actual.length!==expected.length||
     !Array.isArray(values)||!Array.isArray(fixed)||values.length!==fixed.length)return null;
  const withoutBounds=r=>{const {bounds,...other}=r;return other;};
  const onlyBounds=actual.every((r,i)=>Array.isArray(r.bounds)&&r.bounds.length===4&&r.bounds.every(Number.isFinite)&&same(withoutBounds(r),withoutBounds(expected[i])));
  if(!onlyBounds||same(actual,expected))return null;
  const precise=values.map(exactNativeAdvanceDecimal);
  return precise.every(Boolean)&&precise.some((v,i)=>v!==fixed[i])?precise:null;
 }catch{return null;}
}
const exactLegacyAdvanceMode=Symbol('legacy-primary-multiline-exact-advance-source-only');
// Same stock source proof, with one causal exact-decimal reserialization
// only when the existing readback identifies solely numerical bounds drift.
// The result is still source-only and requires all existing exact checks.
export async function prepareLegacyPrimaryMultilineOmission({current,displayRotation,targets,...args}={}){
 try{
  if(typeof current!=='function'||current()!==true||displayRotation!==0||!Array.isArray(targets)||targets.length<1||targets.length>4)return null;
  const fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  const live=()=>current()===true&&fence.current();
  return live()?await prepareSourceBoundPageOmission({...args,targets:fence.snapshot,displayRotation,[exactLegacyAdvanceMode]:live}):null;
 }catch{return null;}
}

// Ordinary adaptive preview may retry a bounds-only numeric readback with
// exact original decimal advances. This is a distinct source-only adapter;
// the direct/Save entry point and all terminal exact comparisons stay intact.
export async function prepareAdaptiveOrdinaryExactAdvanceOmission({source,sourceSha,current,displayRotation,targets,...args}={}){
 try{
  if(typeof current!=='function'||current()!==true||displayRotation!==0||!reviewedFixedBytes(source)||!Array.isArray(targets)||targets.length<1||targets.length>192)return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  let valid=true;const stable=()=>equalReviewedFixedBytes(source,sealed)&&fence.current();
  const live=()=>{try{return valid=valid&&stable()&&current()===true&&stable();}catch{return valid=false;}};
  return live()?await prepareSourceBoundPageOmission({...args,source:sealed,sourceSha,targets:fence.snapshot,displayRotation,[adaptiveOrdinaryAdvanceMode]:live}):null;
 }catch{return null;}
}

// Source-only experimental structural proof. No caller may treat the
// resulting receipt as paint, layout or Save authority.
const preservedRasterMode=Symbol('preserved-raster-resource-source-only');
export async function preparePreservedRasterSourceOmission(args={}){
 try{
  const required=['source','sourceSha','open','OPS','pageNumber','displayRotation','targets'],allowed=[...required,'onStage'];
  if(Object.getPrototypeOf(args)!==Object.prototype||Reflect.ownKeys(args).some(k=>!allowed.includes(k)))return null;
  const data=k=>{const d=Object.getOwnPropertyDescriptor(args,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
  if(required.some(k=>data(k)===undefined)||Object.hasOwn(args,'onStage')&&typeof data('onStage')!=='function')return null;
  const snapshot=Object.fromEntries(allowed.map(k=>[k,data(k)])),{source,sourceSha,targets,displayRotation}=snapshot;
  if(displayRotation!==0||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||
    Object.getPrototypeOf(source)!==Uint8Array.prototype||!ArrayBuffer.isView(source)||
    ['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(source,k))||source.length<1||source.length>8*1024*1024||
    !Array.isArray(targets)||targets.length!==1)return null;
  const fence=exactTargetFence(targets,1);if(!fence)return null;
  const current=()=>Reflect.ownKeys(args).every(k=>allowed.includes(k))&&allowed.every(k=>data(k)===snapshot[k])&&fence.current();
  const result=await prepareSourceBoundPageOmission({...snapshot,targets:fence.snapshot,[preservedRasterMode]:current});
  return result&&current()?result:null;
 }catch{return null;}
}
// A separate source-only route; no existing generic worker acquires this
// graph or blank-next-line admission through a caller-provided flag.
const atomicPrimarySourceMode=Symbol('atomic primary source-only omission');
const atomicSourceVisibilityLeases=new WeakMap();
const genericSourceVisibilityMode=Symbol('exact pure native selected glyph visibility');
const genericSourceVisibilityLeases=new WeakMap();
export async function prepareAtomicPrimarySourceOmission({source,sourceSha,open,OPS,pageNumber,targets,displayRotation}={}){
 if(displayRotation!==0||!Array.isArray(targets)||targets.length<2||targets.length>12)return null;
 const fence=exactTargetFence(targets,targets.length);if(!fence)return null;
 const result=await prepareSourceBoundPageOmission({source,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,[atomicPrimarySourceMode]:true});
 return fence.current()&&result?.binding.sourceOnly===true&&result.binding.paintAuthority===false?result:null;
}
// Source-only reviewed native singleton route: PDF.js searchable text
// expands the actual U+FB01 glyph to 'fi'. Compare that one exact
// presentation ligature only for source/search matching, never rewrite
// raw slots, change geometry, or admit a different font/render mode.
// Private, exact reviewed whole-group source lane. Larger original transcript
// remains lossless and bounded by the existing exceptional total (332), with
// each chunk at most the ordinary 192 raw slots. This is not paint authority.
const reviewedCompleteGroupMode=Symbol('reviewed-complete-group-source-only');
const ordinaryDraftGroupMode=Symbol('ordinary-draft-group-source-only');
const recoveredCompleteRawMode=Symbol('exact recovered complete current native source');
const protectedSupplementMode=Symbol('protected native supplement exact local source');
const recoveredRawPlans=new WeakMap();
// Private source-only capability. The original actual independently
// extracted physical group, exact current committed target fence, full
// operator state and raster inventory must all be genuine before the
// existing complete 332-slot kernel can be selected. No raw bytes escape.
export function captureAdaptiveRecoveredCompleteRawPlan({doc,section,physical,source,sourceSha,page,raw,list,OPS,annotations,sourceShowGroups,sourceShowHashes,current,authoredColorProof=null}={}){
 try{
  if(!physical?.current()||readNativeRunInCelsiusPhysicalGroup(section,physical.ordinal)!==physical||physical.role!=='native-run-in-celsius-complete-source'||physical.members.length!==2||physical.sourceOnly!==true||physical.paintAuthority!==false||doc?.sections?.[section.p-1]!==section||doc.fileDigest!==sourceSha||page?.pageNumber!==section.p||page.rotate!==0||!reviewedFixedBytes(source)||!Array.isArray(annotations)||annotations.length||typeof current!=='function')return null;
  const sourceBytes=copyReviewedFixedBytes(source),targets=Object.freeze(physical.rows.map(r=>Object.freeze({original:r.text,scope:Object.freeze(r.scope.slice())})));
  if(!Array.isArray(sourceShowGroups)||sourceShowGroups.length!==targets.length||!Array.isArray(sourceShowHashes)||!same(reviewedSingletonSelectedRawSHAs(list,OPS,sourceShowGroups),sourceShowHashes))return null;
  const groups=Object.freeze(sourceShowGroups.map(g=>Object.freeze(g.slice()))),hashes=Object.freeze(sourceShowHashes.map(g=>Object.freeze(g.slice())));
  if(groups.flat().some((n,i,a)=>!Number.isSafeInteger(n)||i&&n<=a[i-1])||new Set(groups.flat()).size!==groups.flat().length)return null;
  const snap=adjacentOperatorSnapshot(list,{retainCurrent:true}),operatorCurrent=snap&&captureAdjacentOperatorCurrent(list,snap);if(!operatorCurrent)return null;
  const paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length);
  if(inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||raster.some(q=>!box(q)||targets.some(t=>Math.max(q[0],t.scope[0])<Math.min(q[2],t.scope[2])&&Math.max(q[1],t.scope[1])<Math.min(q[3],t.scope[3]))))return null;
  const trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!trace||trace.out.length<=192||trace.out.length>332||targets.some((t,i)=>{const matched=matchRecoveredPhysicalLineShows(trace.out,t.scope,t.original);return matched?.length!==1||!same(matched[0].map(n=>trace.out[n].i),groups[i]);}))return null;
  const refUnits=physical.members.map(n=>section.units[n]),committed=refUnits.map(u=>u.tr);
  if(committed.some(t=>typeof t!=='string'||!t))return null;
  const authoredColors=authoredColorProof?readAdaptiveRecoveredAuthoredColorRoles(authoredColorProof,physical,committed):null;if(authoredColorProof&&!authoredColors)return null;
  let valid=true;const fixed=()=>equalReviewedFixedBytes(source,sourceBytes)&&doc.fileDigest===sourceSha&&doc.sections[section.p-1]===section&&physical.current()&&physical.members.every((n,i)=>section.units[n]===refUnits[i]&&refUnits[i].orig===physical.sources[i]&&refUnits[i].text===physical.sources[i]&&refUnits[i].tr===committed[i])&&(!authoredColors||readAdaptiveRecoveredAuthoredColorRoles(authoredColorProof,physical,committed)===authoredColors)&&operatorCurrent();
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live())return null;const token=Object.freeze({});recoveredRawPlans.set(token,{sourceBytes,sourceSha,page:section.p,targets,groups,hashes,slotCount:trace.out.length,decorated:raster.length>0,authoredColors,live});return token;
 }catch{return null;}
}
export async function prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan,source,sourceSha,pageNumber,displayRotation,targets,isolatedIndex,current:hostCurrent,open,OPS,marks,onStage,authoredOriginal}={}){
 try{
  const p=recoveredRawPlans.get(plan),isolated=isolatedIndex!==undefined;if(!p||!p.live()||sourceSha!==p.sourceSha||pageNumber!==p.page||displayRotation!==0||!reviewedFixedBytes(source)||!equalReviewedFixedBytes(source,p.sourceBytes)||typeof hostCurrent!=='function'||!Array.isArray(marks)||marks.length||!Array.isArray(targets)||isolated&&(!Number.isSafeInteger(isolatedIndex)||isolatedIndex<0||isolatedIndex>=p.targets.length))return null;
  const expected=isolated?[p.targets[isolatedIndex]]:p.targets,fence=exactTargetFence(targets,expected.length);
  if(!fence||!same(fence.snapshot,expected))return null;
  let valid=true;const fixed=()=>fence.current()&&marks.length===0&&equalReviewedFixedBytes(source,p.sourceBytes)&&p.live();
  const current=()=>{try{return valid=valid&&fixed()&&hostCurrent()===true&&fixed();}catch{return valid=false;}};
  if(!current())return null;
  const selected=Object.freeze({groups:isolated?[p.groups[isolatedIndex]]:p.groups,hashes:isolated?[p.hashes[isolatedIndex]]:p.hashes,slotCount:p.slotCount,authoredColors:p.authoredColors?(isolated?[p.authoredColors[isolatedIndex]]:p.authoredColors):null,current});
  const result=await prepareSourceBoundPageOmission({source:p.sourceBytes,sourceSha,pageNumber,displayRotation,targets:fence.snapshot,open,OPS,onStage,authoredOriginal,[reviewedCompleteGroupMode]:current,[recoveredCompleteRawMode]:selected,...(p.decorated?{[adaptiveDecorationMode]:{current,marks:[]}}:{})});
  return result&&current()&&result.binding.reviewedCompleteGroup===true&&result.binding.rawSlotCount===p.slotCount?result:null;
 }catch{return null;}
}
export function reviewedCompleteRawSlotChunks(slots,decodedLength,slotCount){return completeRawSlotChunks(slots,decodedLength,slotCount,332);}
function completeRawSlotChunks(slots,decodedLength,slotCount,bound){
 try{
  if(!Array.isArray(slots)||Object.getPrototypeOf(slots)!==Array.prototype||!Number.isSafeInteger(decodedLength)||decodedLength<1||!Number.isSafeInteger(slotCount)||slotCount!==slots.length||slotCount<1||slotCount>bound||Reflect.ownKeys(slots).length!==slotCount+1)return null;
  const chunks=[];let end=0;
  for(let i=0;i<slotCount;i++){
   const row=Object.getOwnPropertyDescriptor(slots,String(i))?.value,from=Object.getOwnPropertyDescriptor(row??{},'from')?.value,to=Object.getOwnPropertyDescriptor(row??{},'to')?.value,k=Object.getOwnPropertyDescriptor(row??{},'k')?.value;
   if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from<end||to<=from||to>decodedLength||!['Tj','TJ'].includes(k))return null;
   if(i%192===0)chunks.push([]);
   chunks.at(-1).push(Object.freeze([i,from,to,k]));end=to;
  }
  return Object.freeze(chunks.map(chunk=>Object.freeze(chunk)));
 }catch{return null;}
}
export async function prepareReviewedCompleteGroupSourceOmission({source,sourceSha,doc,group,open,OPS,pageNumber,targets,displayRotation,onStage}={}){
 try{
  const prior=reviewedNativeCompleteGroupTarget(group,doc),members=group?.members,section=doc?.sections?.[pageNumber-1];
  if(!prior?.current()||group.role!=='native-reviewed-complete-reading'||group.sourceProvenance!=='native-item-bound'||sourceSha!==doc.fileDigest||displayRotation!==0||section?.p!==pageNumber||!Array.isArray(members)||members.length<2||members.length>4||members.some((m,i)=>m.page!==pageNumber||i&&m.ordinal!==members[i-1].ordinal+1))return null;
  const units=members.map(m=>section.units[m.ordinal]),owners=nativeItemOwnershipForDocument(doc,pageNumber)?.rows,indices=members.flatMap(m=>owners?.[m.ordinal]?.indices??[]);
  if(units.some((u,i)=>!u||u.tr!==null||u.text!==u.orig||owners?.[members[i].ordinal]?.role!=='native-extraction-source-items-only'||owners[members[i].ordinal].sourceSHA!==boundedSourceSHA256(u.text)||!owners[members[i].ordinal].indices.length)||units.map(u=>u.text).join(' ')!==group.source||indices.some((n,i)=>i&&n<=indices[i-1]))return null;
  const expected=()=>units.flatMap(u=>u.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})));
  const fence=exactTargetFence(targets,units.reduce((n,u)=>n+u.boxes.length,0));if(!fence||targets.length<2||targets.length>24)return null;
  const graph=JSON.stringify(members.map(m=>owners[m.ordinal]));let valid=true;
  const current=()=>{if(!valid)return false;try{return valid=doc.fileDigest===sourceSha&&doc.sections[pageNumber-1]===section&&nativeSemanticGroupCurrent(group,doc)&&prior.current()&&members.every((m,i)=>section.units[m.ordinal]===units[i]&&units[i].tr===null)&&graph===JSON.stringify(members.map(m=>nativeItemOwnershipForDocument(doc,pageNumber)?.rows[m.ordinal]))&&fence.current()&&same(fence.snapshot,expected());}catch{return valid=false;}};
  if(!current())return null;
  return await prepareSourceBoundPageOmission({source,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,onStage,[reviewedCompleteGroupMode]:current});
 }catch{return null;}
}

// Adaptive isolated rows are not separate translations. Only the same
// genuinely reviewed complete group can submit its full exact line cover
// or one exact original line for the independent removal pixel witness.
export async function prepareAdaptiveReviewedCompleteGroupSourceOmission({source,sourceSha,doc,group,reading,marks,open,OPS,pageNumber,targets,displayRotation,isolatedIndex,current:hostCurrent,onStage,authoredOriginal}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof hostCurrent!=='function'||displayRotation!==0||!Array.isArray(targets)||!targets.length||targets.length>24)return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  let valid=true;const bytesCurrent=()=>equalReviewedFixedBytes(source,sealed)&&fence.current();
  if(!bytesCurrent())return null;
  const pinned=reading!==undefined;
  const markSnapshot=pinned&&Array.isArray(marks)&&marks.length<=24?structuredClone(marks):null,markStamp=markSnapshot?JSON.stringify(markSnapshot):null;
  if(pinned&&!markSnapshot||!pinned&&marks!==undefined)return null;
  const prior=pinned?currentApprovedCommittedParagraphReading(reading,doc,pageNumber):reviewedNativeCompleteGroupTarget(group,doc),members=group?.members,section=doc?.sections?.[pageNumber-1];
  if(pinned&&(reading?.group!==group||prior?.priorReviewedParagraphRole!=='reviewed-native-paragraph-v1'||prior.source!==group.source||prior.text!==reading.text||!same(prior.ordinals,members?.map(m=>m.ordinal))))return null;
  if(!bytesCurrent()||!prior?.current()||!bytesCurrent()||group.role!==(pinned?'native-continued-paragraph':'native-reviewed-complete-reading')||group.sourceProvenance!=='native-item-bound'||sourceSha!==doc.fileDigest||section?.p!==pageNumber||!Array.isArray(members)||members.length<1||members.length===1&&(pinned||prior.singleMemberMainRole!=='closed-paragraph-v1')||members.length>4||members.some((m,i)=>m.page!==pageNumber||i&&m.ordinal!==members[i-1].ordinal+1))return null;
  const units=members.map(m=>section.units[m.ordinal]),owners=nativeItemOwnershipForDocument(doc,pageNumber)?.rows,indices=members.flatMap(m=>owners?.[m.ordinal]?.indices??[]);
  if(!bytesCurrent()||units.some((u,i)=>!u||u.tr!==null||u.text!==u.orig||owners?.[members[i].ordinal]?.role!=='native-extraction-source-items-only'||owners[members[i].ordinal].sourceSHA!==boundedSourceSHA256(u.text)||!owners[members[i].ordinal].indices.length)||units.map(u=>u.text).join(' ')!==group.source||indices.some((n,i)=>i&&n<=indices[i-1]))return null;
  const expected=()=>units.flatMap(u=>u.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})));
  const full=expected(),graph=JSON.stringify(members.map(m=>owners[m.ordinal])),lineStamp=JSON.stringify(full),isolated=isolatedIndex!==undefined;
  if(full.length<2||full.length>24||isolated&&(!Number.isSafeInteger(isolatedIndex)||isolatedIndex<0||isolatedIndex>=full.length)||!same(fence.snapshot,isolated?[full[isolatedIndex]]:full))return null;
  const structural=()=>bytesCurrent()&&(!pinned||reading.group===group&&reading.source===prior.source&&reading.text===prior.text&&JSON.stringify(marks)===markStamp)&&doc.fileDigest===sourceSha&&doc.sections[pageNumber-1]===section&&members.every((m,i)=>section.units[m.ordinal]===units[i]&&units[i].tr===null)&&graph===JSON.stringify(members.map(m=>nativeItemOwnershipForDocument(doc,pageNumber)?.rows[m.ordinal]))&&JSON.stringify(expected())===lineStamp&&bytesCurrent();
  const current=()=>{try{return valid=valid&&structural()&&hostCurrent()===true&&structural()&&nativeSemanticGroupCurrent(group,doc)&&structural()&&prior.current()===true&&structural();}catch{return valid=false;}};
  if(!current())return null;
  const result=await prepareSourceBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,onStage,authoredOriginal,[reviewedCompleteGroupMode]:current,...(pinned?{[adaptiveDecorationMode]:{current,marks:markSnapshot}}:{})});
  return result&&current()&&result.binding.reviewedCompleteGroup===true?result:null;
 }catch{return null;}
}
// Same bounded, lossless raw transcript kernel for an independently current
// committed exact ordinary reviewed pair, never a partial source/model row.
export async function prepareAdaptiveReviewedCompletePairSourceOmission({source,sourceSha,doc,unit,receipt,terms,open,OPS,pageNumber,targets,displayRotation,isolatedIndex,current:hostCurrent,onStage,marks,authoredOriginal}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof hostCurrent!=='function'||displayRotation!==0||!Array.isArray(targets)||!targets.length||targets.length>20||!Array.isArray(marks)||marks.length!==0)return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  const section=doc?.sections?.[pageNumber-1],ordinal=section?.units?.indexOf(unit),original=unit?.orig,target=unit?.tr,owner=nativeItemOwnershipForDocument(doc,pageNumber)?.rows?.[ordinal];
  if(section?.p!==pageNumber||doc.fileDigest!==sourceSha||!Number.isSafeInteger(ordinal)||ordinal<0||typeof target!=='string'||unit.text!==original||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==boundedSourceSHA256(original)||unit.boxes.length<2||unit.boxes.length>20||owner.lineItemSHAs.length!==unit.boxes.length)return null;
  const expected=()=>unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})),full=expected(),lineStamp=JSON.stringify(full),ownerStamp=JSON.stringify(owner),isolated=isolatedIndex!==undefined,boxRefs=unit.boxes.slice();
  if(isolated&&(!Number.isSafeInteger(isolatedIndex)||isolatedIndex<0||isolatedIndex>=full.length)||!same(fence.snapshot,isolated?[full[isolatedIndex]]:full))return null;
  let valid=true,prior=null;
  const structural=()=>equalReviewedFixedBytes(source,sealed)&&fence.current()&&marks.length===0&&doc.fileDigest===sourceSha&&doc.sections[pageNumber-1]===section&&section.units[ordinal]===unit&&unit.orig===original&&unit.text===original&&unit.tr===target&&unit.boxes.length===boxRefs.length&&boxRefs.every((b,i)=>b===unit.boxes[i])&&JSON.stringify(expected())===lineStamp&&JSON.stringify(nativeItemOwnershipForDocument(doc,pageNumber)?.rows?.[ordinal])===ownerStamp;
  const current=()=>{try{return valid=valid&&structural()&&hostCurrent()===true&&structural()&&(!prior||prior.current()===true)&&structural();}catch{return valid=false;}};
  if(!current())return null;
  const {matchesBundledApprovedCompleteNativeProse,readCurrentReviewedPairPhysicalCandidate}=await import('./reviewed-pair-bundled.mjs');if(!current()||!matchesBundledApprovedCompleteNativeProse({edition:sourceSha,page:pageNumber,ordinal,source:original,target}))return null;
  prior=await readCurrentReviewedPairPhysicalCandidate(receipt,{doc,unit,target,terms});
  if(!prior||prior.sourceOnly!==true||prior.paintAuthority!==false||prior.doc!==doc||prior.unit!==unit||prior.page!==pageNumber||prior.ordinal!==ordinal||prior.sourceSHA!==owner.sourceSHA||prior.targetSHA!==boundedSourceSHA256(target)||!current())return null;
  const result=await prepareSourceBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,onStage,authoredOriginal,[reviewedCompleteGroupMode]:current});
  return result&&current()&&result.binding.reviewedCompleteGroup===true?result:null;
 }catch{return null;}
}
// Same bounded exact physical transcript, not a reviewed semantic pair.
const shiftedOrdinaryDraftMode=Symbol('exact shifted ordinary draft numeric advance');
export async function prepareAdaptiveOrdinaryDraftSourceOmission({source,sourceSha,doc,section,ordinal,ordinaryDraftOwner,committedTarget,terms,context,sourceSession,open,OPS,pageNumber,targets,displayRotation,isolatedIndex,current:hostCurrent,onStage,marks=[],authoredOriginal,authoredSoleOverprint,preserveDisjointRaster=false}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof hostCurrent!=='function'||displayRotation!==0||!Array.isArray(targets)||!targets.length||!Array.isArray(marks)||marks.length>24||typeof preserveDisjointRaster!=='boolean')return null;
  const sealed=copyReviewedFixedBytes(source),fence=exactTargetFence(targets,targets.length),markSnapshot=structuredClone(marks);if(!fence||!Array.isArray(markSnapshot))return null;
  const input={doc,section,ordinal,target:committedTarget,terms,context},owner=readOrdinaryDraftNativeOwner(ordinaryDraftOwner,input);
  if(!owner||owner.page!==pageNumber||doc.fileDigest!==sourceSha||owner.semanticApproved!==false||owner.paintAuthority!==false||owner.saveVerified!==false)return null;
  const unit=owner.unit,full=unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})),isolated=isolatedIndex!==undefined;
  if(isolated&&(!Number.isSafeInteger(isolatedIndex)||isolatedIndex<0||isolatedIndex>=full.length))return null;
  let shifted=null;
  if(!same(fence.snapshot,isolated?[full[isolatedIndex]]:full)){
   // Only a true single-line source lease may re-bind a shifted raw
   // glyph envelope. The existing independent parser owns the original
   // source bytes, raw items and exact native owner indices; arbitrary
   // caller-provided geometry never becomes source authority.
   if(!sourceSession||owner.singleNativeLine!==true||full.length!==1||fence.snapshot.length!==1||fence.snapshot[0].original!==full[0].original)return null;
   const artifact=await acquireAdaptivePreviewSourcePage(sourceSession,{source:sealed,page:pageNumber,edition:sourceSha,doc});
   const other=artifact?.independent?.units?.[ordinal],proof=artifact?.proofRows?.[ordinal],line=owner.membership.lines[0],trace=artifact&&captureBoundedNativeLogicalOmissionTranscript(artifact.page,artifact.list,OPS);
   if(!artifact?.current()||!other||!proof||proof.sourceSHA!==owner.owner.sourceSHA||proof.geometrySHA!==owner.owner.geometrySHA||!same(proof.indices,owner.owner.indices)||!same(line.indices,proof.indices)||other.boxes.length!==1||!same([other.boxes[0].x,other.boxes[0].y-other.boxes[0].h*.22,other.boxes[0].x+other.boxes[0].w,other.boxes[0].y+other.boxes[0].h*.88],full[0].scope)||!trace)return null;
   const found=matchOwnedShiftedNativeLineShows(trace.out,full[0].scope,other.boxes[0],artifact.raw.items,proof.indices);
   if(!found||!same(fence.snapshot[0].scope,found.scope)||!inside(found.scope,artifact.view.viewBox)||!artifact.current())return null;
   shifted=artifact;try{onStage?.('shifted-owner-exact-current');}catch{}
  }
  const markStamp=JSON.stringify(markSnapshot);let valid=true;
  const fixed=()=> (!shifted||shifted.current())&&equalReviewedFixedBytes(source,sealed)&&fence.current()&&JSON.stringify(marks)===markStamp&&readOrdinaryDraftNativeOwner(ordinaryDraftOwner,input)===owner&&doc.fileDigest===sourceSha&&same(unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})),full);
  const current=()=>{try{return valid=valid&&fixed()&&hostCurrent()===true&&fixed();}catch{return valid=false;}};
  if(!current())return null;
  const result=await prepareSourceBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,onStage,authoredOriginal,authoredSoleOverprint,[ordinaryDraftGroupMode]:current,...(shifted?{[shiftedOrdinaryDraftMode]:current}:{}),...(marks.length||preserveDisjointRaster?{[adaptiveDecorationMode]:{current,marks:markSnapshot}}:{})});
  return result&&current()&&result.binding.ordinaryDraftGroup===true&&!result.binding.reviewedCompleteGroup?result:null;
 }catch{return null;}
}
const reviewedSingletonLigatureMode=Symbol('reviewed-native-singleton-ligature-source-only');
export async function prepareReviewedNativeSingletonSourceOmission({group,...args}={}){
 return prepareReviewedSingletonOmission({...args,groups:[group]});
}
// Multiple independently current reviewed singleton owners on one original
// page use one raw-slot transaction. This is not assembly of separate
// whole-document derivatives and does not grant a new paint authority.
export async function prepareReviewedNativeSingletonJointSourceOmission({groups,...args}={}){
 if(!Array.isArray(groups)||groups.length<2||groups.length>4)return null;
 return prepareReviewedSingletonOmission({...args,groups});
}
async function prepareReviewedSingletonOmission({source,sourceSha,doc,groups,open,OPS,pageNumber,targets,displayRotation,onStage}={}){
 try{
  if(!Array.isArray(groups)||Object.getPrototypeOf(groups)!==Array.prototype||!groups.length||groups.length>4||Reflect.ownKeys(groups).length!==groups.length+1||
    Array.from({length:groups.length},(_,i)=>Object.getOwnPropertyDescriptor(groups,String(i))).some(d=>!d||!Object.hasOwn(d,'value'))||
    sourceSha!==doc?.fileDigest||displayRotation!==0)return null;
  const selected=groups.slice(),section=doc.sections[pageNumber-1],ordinals=selected.map(g=>g?.members?.[0]?.ordinal);
  if(selected.some((g,i)=>g?.role!=='native-reviewed-singleton'||g.members.length!==1||g.members[0].page!==pageNumber||!nativeSemanticGroupCurrent(g,doc)||i>0&&ordinals[i]<=ordinals[i-1]))return null;
  const units=ordinals.map(i=>section.units[i]),fence=exactTargetFence(targets,units.reduce((n,u)=>n+u.boxes.length,0));if(!fence)return null;
  const expected=()=>units.flatMap(unit=>unit.boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]})));
  let valid=true;const current=()=>{if(!valid)return false;try{valid=groups.length===selected.length&&selected.every((g,i)=>Object.getOwnPropertyDescriptor(groups,String(i))?.value===g&&section.units[ordinals[i]]===units[i]&&nativeSemanticGroupCurrent(g,doc))&&doc.fileDigest===sourceSha&&doc.sections[pageNumber-1]===section&&fence.current()&&same(fence.snapshot,expected());}catch{valid=false;}return valid;};
  if(!current())return null;
  return await prepareSourceBoundPageOmission({source,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation,onStage,[reviewedSingletonLigatureMode]:current});
 }catch{return null;}
}
// A duplicate searchable line can still be attributed to its unique raw
// geometry-owned occurrence when an unrelated, exact standard U+FB01
// presentation glyph is expanded by PDF.js in the searchable transcript.
// This is only an ordered search offset, never source repair or paint.
// No other ligature/character substitution or selected ligature is allowed.
export function genericUnselectedFiSearchOffset(before,OPS,group,string,needle){
 try{
  const out=before?.out,raw=adjacentOperatorSnapshot(before?.rawOperatorList,{genericOwned:true})?.list;
  if(!raw||!Array.isArray(out)||!Array.isArray(group)||!group.length||typeof string!=='string'||typeof needle!=='string'||!needle||string.split(needle).length<=2||
     group.some((i,j)=>!Number.isSafeInteger(i)||i<0||i>=out.length||j&&i<=group[j-1]))return -1;
  const shows=raw.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]);
  if(shows.length!==out.length)return -1;
  let count=0,ligatures=new Set();
  for(const [i,row] of out.entries()){
   if(row.i!==shows[i])return -1;const glyphs=raw.argsArray[row.i]?.[0];
   if(!Array.isArray(glyphs)||glyphs.some(g=>typeof g!=='number'&&typeof g?.unicode!=='string')||glyphs.map(g=>typeof g==='number'?'':g.unicode).join('')!==row.text)return -1;
   for(const g of glyphs)if(g?.unicode?.includes('\uFB01')){
    if(g.unicode!=='\uFB01'||!Number.isSafeInteger(g.originalCharCode)||g.originalCharCode<0||typeof g.fontChar!=='string'||g.fontChar.length!==1||!Number.isFinite(g.width)||g.width<=0||g.accent!==null||g.isSpace!==false||g.isInFont!==true||g.isRotated!==false)return -1;
    count++;ligatures.add(i);
   }
  }
  if(!count||group.some(i=>ligatures.has(i))||normal(out.map(r=>r.text).join('')).replace(/\uFB01/gu,'fi')!==string||normal(out.map(r=>r.text).join(''))===string)return -1;
  const selected=normal(group.map(i=>out[i].text).join('')),from=group[0],to=group.at(-1);
  if(selected!==needle||normal(out.slice(from,to+1).map(r=>r.text).join(''))!==needle)return -1;
  const offset=normal(out.slice(0,from).map(r=>r.text).join('')).replace(/\uFB01/gu,'fi').length;
  return string.slice(offset,offset+needle.length)===needle?offset:-1;
 }catch{return -1;}
}
// The protected native supplement has a genuine current approved source
// group and the exact source SHOW memberships previously read for its
// mounted physical preview. The separate native sibling is not selected.
export async function prepareProtectedSupplementOriginalOmission({source,sourceSha,receipt,open,OPS,current,onStage}={}){
 try{
  const doc=receipt?.doc,pageNumber=receipt?.page,targets=receipt?.targets;
  if(!current?.()||!receipt?.current()||doc?.fileDigest!==sourceSha||!Array.isArray(targets)||!targets.length||targets.some(r=>!Array.isArray(r.shows)||!r.shows.length))return null;
  const groups=readCurrentApprovedNativeWholeGroups(doc,pageNumber),section=doc.sections?.[pageNumber-1];
  let ownerCurrent,recoveredLineOrdinals=null,partialNativeOwners=[];
  if(Array.isArray(receipt.owners)){
   const owners=receipt.owners,ordinals=owners.flatMap(o=>o?.ordinals??[]);
   if(!owners.length||!section||!same(ordinals,receipt.ordinals)||new Set(ordinals).size!==ordinals.length||owners.some(o=>!Array.isArray(o.ordinals)||!o.ordinals.length||typeof o.current!=='function'||o.current()!==true)||receipt.target!==owners.map(o=>o.target).join(''))return null;
   const issued=owners.map(o=>{
    if(o.ordinals.length>1)return groups.find(g=>g.current()&&same(g.ordinals,o.ordinals)&&g.source===o.source&&g.expectedTarget===o.target);
    const r=readAcceptedNativeBodyOccurrence(o.authority,{doc,section});
    return r&&r.ordinal===o.ordinals[0]&&r.unit===section.units[r.ordinal]&&r.source===o.source&&r.target===o.target?r:null;
   });
   if(issued.some(x=>!x))return null;
   const allSelected=new Set(targets.flatMap(t=>t.shows));
   for(const [i,o] of owners.entries())if(o.partialSource||o.paintTarget!==undefined){
    const a=issued[i],p=o.partialSource,pair=o.source.match(/^([A-Z]{2,}[0-9][A-Z0-9-]*) and ([A-Z]{2,}[0-9][A-Z0-9-]*)$/u),target=targets.filter(t=>t.ordinal===o.ordinals[0]);
    if(a.closedSourceRelation!=='publisher-part-conjunction'||!pair||o.ordinals.length!==1||o.target!==pair[1]+' 及 '+pair[2]||o.paintTarget!=='及'||!box(p?.full?.scope)||normal(p.full.original)!==normal(o.source)||!Array.isArray(p.retained)||p.retained.length!==2||!box(p.replace?.bounds)||normal(p.retained[0].text)!==pair[1]||normal(p.retained[1].text)!==pair[2]||normal(p.replace.text)!=='and'||!same(p.full.shows,[p.retained[0].index,p.replace.index,p.retained[1].index])||p.retained.some(r=>!box(r.bounds)||allSelected.has(r.index))||target.length!==1||target[0].partialNative!==true||!same(target[0].scope,p.replace.bounds)||normal(target[0].original)!=='and'||!same(target[0].shows,[p.replace.index]))return null;
    partialNativeOwners.push({ordinal:o.ordinals[0],full:p.full,retained:p.retained,replace:p.replace});
   }
   if(partialNativeOwners.length&&receipt.renderedTarget!==owners.map(o=>o.paintTarget??o.target).join(''))return null;
   // Bind every physical target line to its actual native occurrence. An
   // identical source string elsewhere cannot substitute another ordinal,
   // even where the page-scoped approved translation is the same.
   const memberships=ordinals.map(n=>{const ownerIndex=owners.findIndex(o=>o.ordinals.includes(n)),physical=issued[ownerIndex]?.nativePhysical;
    if(physical){if(physical.ordinal!==n||physical.members.length!==1||!physical.current()||physical.source!==section.units[n].orig)return null;return {physical,current:physical.current};}
    const normal=nativeOwnedPrimaryLineIndicesForDocument(doc,pageNumber,n);return normal?.current()?{lines:normal.lines,current:normal.current}:null;
   });
   if(memberships.some((m,i)=>!m?.current()||!m.physical&&m.lines.length!==section.units[ordinals[i]]?.boxes?.length))return null;
   const lines=ordinals.flatMap((n,i)=>memberships[i].physical?memberships[i].physical.rows.map((r,k)=>({ordinal:n,index:k,source:r.text,scope:r.scope,recovered:true,membership:r.indices})):section.units[n].boxes.map((b,k)=>({ordinal:n,index:k,source:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],membership:memberships[i].lines[k]})));
   if(lines.length!==targets.length||targets.some(t=>!Number.isSafeInteger(t.ordinal)||!ordinals.includes(t.ordinal)||!box(t.scope))||new Set(targets.flatMap(t=>t.shows)).size!==targets.flatMap(t=>t.shows).length)return null;
   const overlap=(a,b)=>box(a)&&box(b)&&a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
   const hits=new Set();recoveredLineOrdinals=new Set();for(const [i,t] of targets.entries()){const partial=partialNativeOwners.find(p=>p.ordinal===t.ordinal),candidates=lines.filter(l=>l.ordinal===t.ordinal&&(partial?t.partialNative===true&&!l.recovered&&normal(l.source)===normal(partial.full.original)&&overlap(l.scope,partial.full.scope):normal(l.source)===normal(t.original)&&(l.recovered?same(l.scope,t.scope):overlap(l.scope,t.scope))));if(candidates.length!==1)return null;const l=candidates[0];if(hits.has(l)||lines.some(r=>r!==l&&r.ordinal!==l.ordinal&&normal(r.source)===normal(l.source)&&overlap(r.scope,t.scope)))return null;hits.add(l);if(l.recovered)recoveredLineOrdinals.add(i);}
   if(hits.size!==lines.length)return null;
   const stamp=JSON.stringify(owners.map(o=>[o.ordinals,o.source,o.target,o.paintTarget,o.partialSource])),refs=owners.slice();
   ownerCurrent=()=>receipt.owners===owners&&owners.length===refs.length&&refs.every((o,i)=>owners[i]===o&&o.current()===true&&issued[i].current()===true)&&memberships.every(m=>m.current())&&JSON.stringify(owners.map(o=>[o.ordinals,o.source,o.target,o.paintTarget,o.partialSource]))===stamp;
  }else{
   const g=groups.find(x=>x.current()&&same(x.ordinals,receipt.ordinals)&&x.source===receipt.source&&x.expectedTarget===receipt.target);if(!g)return null;ownerCurrent=g.current;
  }
  const prepared=readProtectedNativeApprovedSourceReceipt(receipt),sourceTargetStamp=JSON.stringify(targets),exact=()=>current()===true&&receipt.current()===true&&ownerCurrent()===true&&receipt.targets===targets&&JSON.stringify(targets)===sourceTargetStamp;
  // Exact issued immutable owner/target receipt is fully authenticated at
  // both transaction boundaries. The nested parser/SHOW checks still run;
  // repeated checks of unchanged owner geometry do not recapture raw items.
  if(prepared&&!exact())return null;
  const live=prepared?()=>current()===true&&prepared.logicalCurrent()===true:exact;
  const result=await prepareSourceBoundPageOmission({source,sourceSha,pageNumber,targets,displayRotation:0,open,OPS,onStage,[protectedSupplementMode]:{current:live,groups:targets.map(r=>r.shows),recoveredLineOrdinals,partialNativeOwners}});
  return prepared&&!exact()?null:result;
 }catch{return null;}
}
export async function prepareSourceBoundPageOmission({source,sourceSha,open,OPS,pageNumber,targets,displayRotation,contextualFontDefaults=false,fo13Page4Original,fo13PriorPage5,onStage,authoredOriginal,authoredSoleOverprint,[telSeventhMode]:seventhCurrent=null,[preservedRasterMode]:preservedCurrent=null,[atomicPrimarySourceMode]:atomicPrimary=false,[reviewedSingletonLigatureMode]:singletonCurrent=null,[genericSourceVisibilityMode]:genericCurrent=null,[reviewedCompleteGroupMode]:completeGroupCurrent=null,[ordinaryDraftGroupMode]:ordinaryDraftCurrent=null,[exactLegacyAdvanceMode]:exactLegacyCurrent=null,[adaptiveChunkedGraphMode]:adaptiveChunkedCurrent=null,[adaptiveDecorationMode]:decoration=null,[adaptiveMicroUnitMode]:microCurrent=null,[recoveredCompleteRawMode]:recovered=null,[adaptiveOrdinaryAdvanceMode]:ordinaryAdvanceCurrent=null,[shiftedOrdinaryDraftMode]:shiftedCurrent=null,[protectedSupplementMode]:protectedSupplement=null}={}){
 const shiftedExact=typeof shiftedCurrent==='function',protectedExact=typeof protectedSupplement?.current==='function';
 const draftComplete=typeof ordinaryDraftCurrent==='function',reviewedComplete=typeof completeGroupCurrent==='function',completeGroup=draftComplete||reviewedComplete,exactLegacy=typeof exactLegacyCurrent==='function',exactOrdinaryAdvance=typeof ordinaryAdvanceCurrent==='function';
 const adaptiveChunked=typeof adaptiveChunkedCurrent==="function",decorated=!!decoration&&typeof decoration.current==="function",microUnit=typeof microCurrent==="function";
 const generic=typeof genericCurrent==='function';
 const singleton=typeof singletonCurrent==='function';
 const seventh=typeof seventhCurrent==='function',preserved=typeof preservedCurrent==='function';
 const exactOversize=source instanceof Uint8Array&&source.length===14783623&&sourceSha==='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03'&&pageNumber===1&&displayRotation===0&&Array.isArray(targets)&&targets.length===(seventh?7:6);
 if(seventh&&(!exactOversize||!exactTelSeventhTargets(targets)))return null;
 const derivativeFo13=pageNumber===4&&displayRotation===0&&sourceSha!==fo13NativeEdition&&fo13Page4Original!==undefined;
 const originalFo13=derivativeFo13?sealFo13Source(fo13Page4Original):null;
 if(fo13Page4Original!==undefined&&(!derivativeFo13||!originalFo13||!verifiedFo13Page5Bytes(fo13PriorPage5,source,sourceSha))||fo13PriorPage5!==undefined&&!derivativeFo13)return null;
 const exactFo13=(sourceSha===fo13NativeEdition&&[4,5].includes(pageNumber)||derivativeFo13)&&displayRotation===0;
 const fence=exactOversize?exactTargetFence(targets,seventh?7:6):exactFo13?exactTargetFence(targets,pageNumber===4?1:2):null;
 if((exactOversize||exactFo13)&&!fence)return null;
 if(fence)targets=fence.snapshot;
 if(!(source instanceof Uint8Array)||source.length>8*1024*1024&&!exactOversize&&!generic||!Array.isArray(targets)||!targets.length||!generic&&targets.length>(displayRotation===undefined?4:192)||
   targets.some(t=>!box(t?.scope)||typeof t.original!=='string'||!generic&&t.original.length>300||normal(t.original).length<2)||
   typeof open!=='function'||!OPS||!Number.isSafeInteger(pageNumber)||pageNumber<1||!generic&&pageNumber>24||
   displayRotation!==undefined&&![0,90,180,270].includes(displayRotation)||typeof contextualFontDefaults!=='boolean'||contextualFontDefaults&&displayRotation!==0)return null;
 if(exactLegacy&&(displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||completeGroup||contextualFontDefaults))return null;
 if(exactOrdinaryAdvance&&(decorated&&(decoration.marks.length!==0||authoredOriginal===undefined)||displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||completeGroup||contextualFontDefaults||exactLegacy||adaptiveChunked||microUnit))return null;
 if(adaptiveChunked&&(displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||completeGroup||contextualFontDefaults||exactLegacy))return null;
 if(decorated&&(displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||contextualFontDefaults||exactLegacy||adaptiveChunked))return null;
 if(microUnit&&(displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||completeGroup||contextualFontDefaults||exactLegacy||adaptiveChunked||decorated))return null;
 if(shiftedExact&&(!draftComplete||shiftedCurrent!==ordinaryDraftCurrent)||draftComplete&&reviewedComplete||recovered&&(!reviewedComplete||typeof recovered.current!=='function'))return null;
 let soleProofCurrent=null;const check=()=>{if(protectedExact&&!protectedSupplement.current()||soleProofCurrent&&!soleProofCurrent()||exactOrdinaryAdvance&&!ordinaryAdvanceCurrent()||recovered&&!recovered.current()||microUnit&&!microCurrent()||decorated&&!decoration.current()||adaptiveChunked&&!adaptiveChunkedCurrent()||exactLegacy&&!exactLegacyCurrent()||reviewedComplete&&!completeGroupCurrent()||draftComplete&&!ordinaryDraftCurrent()||generic&&!genericCurrent()||singleton&&!singletonCurrent()||preserved&&!preservedCurrent()||seventh&&!seventhCurrent()||fence&&!fence.current()||derivativeFo13&&(!sameFo13Source(fo13Page4Original,originalFo13)||!verifiedFo13Page5Bytes(fo13PriorPage5,source,sourceSha)))throw Error('stale-exact-source-target');};
 const note=(stage,detail)=>{check();try{onStage?.(stage,detail);}catch{}check();};
 const fail=stage=>{note(stage);return null;};
 try{
  note('source-seal');
  const sealed=new Uint8Array(source),sealedSha=await hash(sealed);check();
  if(sourceSha&&sealedSha!==sourceSha)return null;
  if(derivativeFo13&&await hash(originalFo13)!==fo13NativeEdition)return null;check();
  if(exactFo13){
   const scopes=pageNumber===4?[fo13Page4Scope]:fo13NativeScopes,hashes=pageNumber===4?[fo13Page4Source]:fo13LineHashes;
   for(let i=0;i<scopes.length;i++){if(!same(targets[i].scope,scopes[i])||await hash(new TextEncoder().encode(targets[i].original))!==hashes[i])return fail('source-resource-scope');check();}
  }
  const scopedOriginalSha=displayRotation===0?(derivativeFo13?fo13NativeEdition:sealedSha):undefined;
  let originalWitness=null,witness,soleScope=null;
  if(authoredSoleOverprint!==undefined){
   if(!(exactOrdinaryAdvance||draftComplete)||authoredOriginal!==undefined||displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||decorated||microUnit||adaptiveChunked||exactLegacy||contextualFontDefaults)return fail('source-resource');
   const {readAdaptiveAuthoredSoleOverprintScope}=await import('./native-adaptive-authored-font.mjs');check();
   const readScope=()=>readAdaptiveAuthoredSoleOverprintScope(authoredSoleOverprint,{source:sealed,sourceSha:sealedSha,pageNumber,targets,current:exactOrdinaryAdvance?ordinaryAdvanceCurrent:ordinaryDraftCurrent});
   soleScope=readScope();if(!soleScope)return fail('source-resource');soleProofCurrent=()=>readScope()===soleScope;check();
  }
  if(adaptiveChunked){
   const {prepareChunkedNativeOriginalWitness}=await import("./native-original-resource-preservation.mjs");check();
   originalWitness=await prepareChunkedNativeOriginalWitness({source:sealed,sourceSha:sealedSha,pageNumber,current:adaptiveChunkedCurrent});check();
   if(!Number.isSafeInteger(originalWitness?.originalRefs)||originalWitness.originalRefs<=512||originalWitness.originalRefs>1024)return fail("adaptive-original-ref-count");
   witness=originalWitness.witness;
  }else if(authoredOriginal!==undefined){
   if(displayRotation!==0||exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||exactLegacy||contextualFontDefaults)return fail('source-resource');
   const {takeAdaptiveAuthoredOriginalWitness}=await import('./native-adaptive-authored-font.mjs');check();
   witness=takeAdaptiveAuthoredOriginalWitness(authoredOriginal,{source:sealed,sourceSha:sealedSha,pageNumber,mode:decorated,targets,current:()=>{check();return true;}});check();
   if(!witness)return fail('source-resource');
  }else{const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});check();
   witness=await readNativePageResourceWitness({document:pdf,pageNumber,ordered:true,scopedOriginalSha,preservedRasterResources:preserved,soleOverprintModeResources:atomicPrimary||!!soleScope,adaptiveDecorationResources:decorated,preservedSymbolicFonts:soleScope?.foreignPreservedSymbolicFonts===true,genericOwned:generic,current:generic?genericCurrent:()=>true});check();}
  if(!witness||soleScope&&(!same(witness.soleOverprintModeResourceClosure,soleScope.closure)||Boolean(witness.foreignPreservedSymbolicFonts)!==soleScope.foreignPreservedSymbolicFonts)||decorated&&!witness.adaptiveDecorationResourceClosure||exactOversize&&!witness.exactTelResourceClosure||exactFo13!==Boolean(witness.exactFo13ResourceClosure)||witness.soleOverprintModeResourceClosure&&displayRotation!==0)return fail('source-resource');
  if(generic&&(exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||displayRotation!==0||Object.keys(witness.graphics.images).length||Object.keys(witness.graphics.extStates).length))return fail('generic-source-visibility-resource');
  if(completeGroup&&(exactOversize||exactFo13||seventh||preserved||atomicPrimary||singleton||generic||displayRotation!==0||!decorated&&(Object.keys(witness.graphics.images).length||!soleScope&&Object.keys(witness.graphics.extStates).length)))return fail('reviewed-group-source-resource');
  const styleProof=!!witness.soleOverprintModeResourceClosure;
  // PDF.js CanvasGraphics.setFont uses the pinned identity matrix only
  // when a font omits its matrix. For contextual rows only, a single exact
  // standard Helvetica raw Type1 reference (all aliases same ref) may
  // independently substantiate that default. No custom/embedded font or
  // explicit invalid rendered matrix can borrow this proof.
  const fonts=Object.values(witness.fonts),allowHelveticaDefault=contextualFontDefaults&&fonts.length>0&&fonts.every(f=>f.standardHelveticaDefaultMatrix===true&&f.ref===fonts[0].ref);
  const text=raw(witness.decodedBytes),tokens=tokenize(text,{genericOwned:generic}),slots=tokens&&quotedShowOps(tokens);
  if(!slots?.length||tokens.some(x=>['"','Tr'].includes(x.word)))return null;
  // Preserve an exact blank next-line show in raw/native ordering. It is
  // never editable: the actual PDF.js run must be exactly one space, its
  // advance and next-line effect survive the full nonselected transcript.
  for(const [i,t] of tokens.entries())if(t.word==="'"){
   const operand=tokens[i-1];if(!styleProof||operand?.kind!=='literal'||text.slice(operand.from,operand.to)!=='( )')return null;
   slots.push({from:operand.from,to:t.to,k:'blank-next-line'});
  }
  slots.sort((a,b)=>a.from-b.from);
  // Only the separately witnessed dual descriptor page may exceed the
  // ordinary 192-atom limit. Never slice/truncate the native transcript.
  const completeChunks=completeGroup?(draftComplete?completeRawSlotChunks(slots,witness.decodedBytes.length,slots.length,6000):reviewedCompleteRawSlotChunks(slots,witness.decodedBytes.length,slots.length)):null;
  if(completeGroup&&(!completeChunks||recovered&&slots.length!==recovered.slotCount))return fail('raw-slot-budget');
  const enlarged=slots.length>192&&!completeGroup&&!generic&&!protectedExact;
  if(enlarged){
   const pairedTargets=Object.freeze(targets.map(t=>Object.freeze({original:t.original,scope:Object.freeze(t.scope.slice())})));
   const atomHashes=slots.length===332?await Promise.all([298,304].map(i=>hash(witness.decodedBytes.subarray(slots[i].from,slots[i].to)))):[];
   if(!admitsExactDualBomBudget({edition:sealedSha,decodedSha:witness.decodedSha,pageNumber,rotation:displayRotation,slotCount:slots.length,targets:pairedTargets,atomHashes}))return fail('raw-slot-budget');
   targets=pairedTargets;
  }
  note('native-transcript');
  const before=await read(open,OPS,sealed,pageNumber,displayRotation,allowHelveticaDefault,seventh,styleProof,singleton||generic||completeGroup||decorated||microUnit||protectedExact,generic);check();
  if(!before)return fail('native-transcript-unavailable');
  if(before.modes.length)return fail('preexisting-render-mode');
  if(targets.some(t=>!inside(t.scope,before.view)))return fail('scope-outside-page');
  if(before.out.length!==slots.length||completeGroup&&(!completeChunks.every(chunk=>chunk.every(([i,from,to,k])=>slots[i].from===from&&slots[i].to===to&&slots[i].k===k&&Number.isSafeInteger(before.out[i]?.i)&&(!i||before.out[i].i>before.out[i-1].i))))||slots.some((r,i)=>r.k==='blank-next-line'&&before.out[i].text!==' '))return fail('raw-native-slot-count');
  const string=normal(before.items.map(v=>v[0]).join('')),runText=normal(before.out.map(r=>r.text).join(''));
  const selected=[],ranges=[],operatorGroups=[];let microChanges=0;
  if(protectedExact)for(const p of protectedSupplement.partialNativeOwners??[]){
   const full=matchBoundedNativeLineShows(before.out,p.full.scope,p.full.original,{microIdentity:false}),actual=full?.length===1?full[0].map(i=>before.out[i]):null;
   if(!actual||!same(actual.map(r=>r.i),p.full.shows)||actual.length!==3||
      !same(actual.map(r=>normal(r.text)),[normal(p.retained[0].text),'and',normal(p.retained[1].text)])||
      !same(actual[1].bounds,p.replace.bounds)||!same(actual[0].bounds,p.retained[0].bounds)||!same(actual[2].bounds,p.retained[1].bounds))return fail('protected-supplement-part-conjunction-held');
  }
  for(const [targetIndex,{scope,original}] of targets.entries()){
   const needle=normal(original),matches=[],identity=microUnit?compileNativeMicroUnitIdentity(original):null;if(microUnit&&!identity)return fail('source-glyph-group');
   const exact=recovered||protectedExact&&protectedSupplement.recoveredLineOrdinals?.has(targetIndex)?matchRecoveredPhysicalLineShows(before.out,scope,original):matchBoundedNativeLineShows(before.out,scope,original,{microIdentity:microUnit,ligatureFi:singleton,genericOwned:generic});
   if(!exact)return fail('source-glyph-group');matches.push(...exact);
   if(matches.length!==1)return fail('source-glyph-group');
   const [group]=matches;
   if(group.some(i=>selected.includes(i))||
      before.out.some((r,i)=>!group.includes(i)&&normal(r.text)&&box(r.bounds)&&inside(r.bounds,scope,.25)))return fail('source-neighbor-in-scope');
   const scopedOffset=normal(before.out.slice(0,group[0]).map(r=>r.text).join('')).length;
   // A repeated line may be edited only when actual searchable and paint
   // order agree, so the exact original occurrence is bound.
   const offset=runText===string&&string.slice(scopedOffset,scopedOffset+needle.length)===needle
    ?scopedOffset:string.split(needle).length===2?string.indexOf(needle):generic?genericUnselectedFiSearchOffset(before,OPS,group,string,needle):-1;
   if(offset<0)return fail('search-source-offset');
   if(identity){const diff=identity.differences(group.map(i=>before.out[i].text).join(''));if(diff===null||diff>0&&(offset!==scopedOffset||string.slice(scopedOffset,scopedOffset+needle.length)!==needle))return fail('search-source-offset');microChanges+=diff;}
   ranges.push([offset,offset+needle.length]);
   selected.push(...group);operatorGroups.push(group.map(i=>before.out[i].i));
  }
  // Non-neutral resources are admitted only for these six complete, disjoint
  // original source groups. The neighboring operator 409 is never selected.
  // All existing source-scope, slot-probe, native readback and independent
  // downstream pixel proof requirements remain in force.
  if(witness.exactTelResourceClosure&&!(seventh?same(operatorGroups,telSeventhGroups):exactTelOperatorGroups(operatorGroups)))return fail('source-resource-scope');
  if(witness.exactFo13ResourceClosure&&!(pageNumber===4?same(operatorGroups,[fo13Page4Operators]):exactFo13OperatorGroups(operatorGroups)))return fail('source-resource-scope');
  if(microUnit&&!microChanges)return fail('source-glyph-group');
  const selectedRawSHAs=singleton||generic||completeGroup||decorated||microUnit||protectedExact?reviewedSingletonSelectedRawSHAs(before.rawOperatorList,OPS,operatorGroups,generic):null;
  if((singleton||generic||completeGroup||decorated||microUnit||protectedExact)&&!selectedRawSHAs)return fail('selected-raw-source');
  if(recovered&&(!same(operatorGroups,recovered.groups)||!same(selectedRawSHAs,recovered.hashes)))return fail('selected-raw-source');
  selected.sort((a,b)=>a-b);
  if(completeGroup&&(new Set(selected).size!==selected.length||selected.some(i=>!Number.isSafeInteger(i)||i<0||i>=slots.length)))return fail('source-glyph-group');
  if(selected.some(i=>slots[i].k==='blank-next-line'))return fail('source-glyph-group');
  if(styleProof){
   if(recovered?.authoredColors){const authored=recovered.authoredColors.flat();if(authored.length!==selected.length||selected.some((i,j)=>{const r=before.out[i],q=authored[j],st=r.style;return !st||r.text!==q.text||st.ink!==q.ink||st.bold!==q.bold||st.italic!==q.italic;}))return fail('source-style-held');}
   else if(selected.some(i=>!before.out[i].style||before.out[i].style.ink!=='#000000'))return fail('source-style-held');
  }
  if(protectedExact&&!same(operatorGroups,protectedSupplement.groups))return fail('protected-supplement-owner-groups');
  if(enlarged&&!exactDualBomSelection({selected,operatorIndices:selected.map(i=>before.out[i].i),renderedCount:before.out.length}))return fail('bounded-bom-atom-selection');
  ranges.sort((a,b)=>a[0]-b[0]);
  if(ranges.some((r,i)=>i&&r[0]<ranges[i-1][1]))return null;
  let expectedText=string;
  for(const [a,b] of ranges.toReversed())expectedText=expectedText.slice(0,a)+expectedText.slice(b);
  const edits=selected.map(i=>({...slots[i],offset:slots[i].from,length:slots[i].to-slots[i].from}));
  let vectorEdits=[];
  if(decorated){
   const actual=proveAtomicSelectedUnderlineMarks({list:before.rawOperatorList,OPS,trace:before,selectedShows:operatorGroups.flat(),view:before.view});
   if(!actual||!same(actual,decoration.marks))return fail('adaptive-owned-underline-source-held');
   if(actual.length){
    vectorEdits=atomicUnderlineRawFillSlots(witness.decodedBytes,actual);if(!vectorEdits)return fail('adaptive-owned-underline-raw-held');
    note('adaptive-owned-underline-raw-current');
    const vectorProbe=await stage(sealed,pageNumber,witness.decodedSha,vectorEdits,scopedOriginalSha,false,null,null,null,witness.adaptiveDecorationResourceClosure);check();
    const vectorRead=vectorProbe&&await read(open,OPS,vectorProbe.bytes,pageNumber,displayRotation,allowHelveticaDefault,false,false,true);check();
    if(!vectorRead||!same(before.items,vectorRead.items)||!same(before.out,vectorRead.out)||!verifyAtomicUnderlineOperatorDelta(before.rawOperatorList,vectorRead.rawOperatorList,OPS,actual))return fail('adaptive-owned-underline-probe-held');
    note('adaptive-owned-underline-probe-current');
   }
  }
  note('raw-slot-probe');
  const probe=await stage(sealed,pageNumber,witness.decodedSha,edits.map(e=>({...e,length:1,value:' 3 Tr 0 Tr '+text[e.from]})),scopedOriginalSha,seventh,witness.preservedRasterResourceClosure??null,witness.soleOverprintModeResourceClosure??null,adaptiveChunked?originalWitness.originalRefs:null,decorated?witness.adaptiveDecorationResourceClosure:null,soleScope?.foreignPreservedSymbolicFonts===true,generic,generic?genericCurrent:()=>true);check();
  const attested=probe&&await read(open,OPS,probe.bytes,pageNumber,displayRotation,allowHelveticaDefault,seventh,styleProof,singleton||generic||completeGroup||decorated||microUnit||protectedExact,generic);check();
  if(!attested||!same(before.items,attested.items)||!same(before.view,attested.view)||attested.pages!==before.pages||
    !same(attested.out.map(({i,...r})=>r),before.out.map(({i,...r})=>r))||
    completeGroup&&!completeChunks.every(chunk=>chunk.every(([i])=>{const {i:a,...x}=attested.out[i],{i:b,...y}=before.out[i];return same(x,y)&&Number.isSafeInteger(a)&&(!i||a>attested.out[i-1].i);}))||
    !same(attested.modes,selected.flatMap(i=>[[attested.out[i].i-2,3],[attested.out[i].i-1,0]]))){note('asp-probe-'+nativeRawSlotProbeReason({before,probe,attested,selected,completeChunks:completeGroup?completeChunks:null}));return fail('raw-slot-probe-unbound');}
  if(singleton||generic||completeGroup||decorated||microUnit||protectedExact){const probeGroups=operatorGroups.map(g=>g.map(op=>attested.out[before.out.findIndex(r=>r.i===op)]?.i));if(!same(reviewedSingletonSelectedRawSHAs(attested.rawOperatorList,OPS,probeGroups,generic),selectedRawSHAs))return fail('selected-raw-probe');}
  note('numeric-omission');
  const values=selected.map(i=>-before.out[i].units),fixed=values.map(v=>v.toFixed(9));
  const numeric=async decimals=>{const result=await stage(sealed,pageNumber,witness.decodedSha,[...edits.map((e,j)=>({...e,value:'['+decimals[j]+'] TJ'})),...vectorEdits],scopedOriginalSha,seventh,witness.preservedRasterResourceClosure??null,witness.soleOverprintModeResourceClosure??null,adaptiveChunked?originalWitness.originalRefs:null,decorated?witness.adaptiveDecorationResourceClosure:null,soleScope?.foreignPreservedSymbolicFonts===true,generic,generic?genericCurrent:()=>true);check();
   const readback=result&&await read(open,OPS,result.bytes,pageNumber,displayRotation,allowHelveticaDefault,seventh,styleProof,decorated,generic);check();return {result,readback};};
  // The exact current protected approved owner source already supplies each
  // original advance. Encode its lossless native decimal first instead of
  // creating a rounded intermediate that must reopen and then be repaired.
  // Terminal independent searchable/geometry readback below is unchanged.
  const initialAdvance=protectedNativeInitialAdvanceDecimals(values,fixed,protectedExact),protectedFirst=initialAdvance.exact;
  let exactAdvance=protectedFirst,appliedDecimals=initialAdvance.decimals;
  if(protectedFirst)note('numeric-omission-exact-advance-first');
  let {result:omission,readback:after}=await numeric(appliedDecimals);
  const expectedRuns=before.out.filter((r,i)=>r.text&&!selected.includes(i)).map(({i,...r})=>r);
  const runs=q=>q?.out.filter(r=>r.text).map(({i,...r})=>r);
  const baseExact=q=>q&&q.pages===before.pages&&same(q.view,before.view)&&q.rotation===before.rotation&&normal(q.items.map(v=>v[0]).join(''))===expectedText;
  if(!protectedFirst&&(exactLegacy||exactOrdinaryAdvance||recovered||shiftedExact||protectedExact)&&baseExact(after)&&!same(runs(after),expectedRuns)){
   const precise=nativeOmissionExactAdvanceRetry({actual:runs(after),expected:expectedRuns,values,fixed});
   if(precise){
    note('numeric-omission-exact-advance');({result:omission,readback:after}=await numeric(precise));exactAdvance=true;appliedDecimals=precise;
   }
  }
  if(!baseExact(after)||!same(runs(after),expectedRuns)){note('native-readback-drift',nativeOmissionReadbackDifference(before,after,expectedText,expectedRuns));return null;}
  if(decorated&&!verifyAtomicUnderlineVectorReadback(before.rawOperatorList,after.rawOperatorList,OPS,decoration.marks))return fail('adaptive-owned-underline-readback-held');
  note('native-omission-proved');
  const finalSha=await hash(omission.bytes);check();
  if((seventh||preserved||singleton||completeGroup)&&(source.length!==sealed.length||!Uint8Array.prototype.every.call(sealed,(v,i)=>source[i]===v)))return null;
  const protectedSearchRows=q=>Object.freeze(q.items.filter(r=>r[0].trim()).map(r=>Object.freeze([r[0],Object.freeze(r[1].slice()),r[2],r[3]])));
  const result={bytes:omission.bytes,binding:{sourceSha:sealedSha,pageNumber,sha:finalSha,scopes:targets.map(t=>t.scope.slice()),...(targets.length===1?{scope:targets[0].scope.slice()}:{}),
   ...(displayRotation!==undefined?{displayRotation}:{}),operators:edits.length,changedStreams:omission.changedStreams,...(protectedExact?{protectedSupplementEdits:edits.map((e,j)=>({offset:e.offset,length:e.length,value:'['+appliedDecimals[j]+'] TJ'})),protectedSupplementSearchRanges:ranges.map(q=>q.slice()),protectedSupplementSearchDelta:Object.freeze({normalization:'pdfjs-default',original:protectedSearchRows(before),omitted:protectedSearchRows(after)})}:{}),...(microUnit?{sourceOnly:true,paintAuthority:false,microUnitIdentityCount:microChanges,selectedOperatorGroups:operatorGroups.map(g=>g.slice()),selectedRawSHAs}:{}),...(decorated?{sourceOnly:true,paintAuthority:false,ownedUnderlineCount:vectorEdits.length,ownedUnderlineSHA:boundedSourceSHA256(JSON.stringify(decoration.marks)),adaptiveDecorationResourceClosure:witness.adaptiveDecorationResourceClosure}:{}),...((exactLegacy||exactOrdinaryAdvance||recovered||shiftedExact)&&exactAdvance?{exactAdvance:true}:{}),...(styleProof?{sourceOnly:true,paintAuthority:false,sourceStyles:operatorGroups.map(g=>g.map(op=>{const r=before.out.find(x=>x.i===op);return {operatorIndex:op,sourceSHA:boundedSourceSHA256(r.text.trim()),style:r.style};})),soleOverprintModeResourceClosure:witness.soleOverprintModeResourceClosure}:{}),...(preserved?{sourceOnly:true,paintAuthority:false,preservedRasterResourceClosure:witness.preservedRasterResourceClosure}:{}),...(seventh?{sourceOnly:true,paintAuthority:false,seventhTargetSHA:telSeventhTargetHash}: {}),...(singleton?{sourceOnly:true,paintAuthority:false,reviewedSingletonLigature:true,selectedOperatorGroups:operatorGroups.map(g=>g.slice()),selectedRawSHAs}:{}),...(completeGroup?{sourceOnly:true,paintAuthority:false,...(draftComplete?{ordinaryDraftGroup:true,semanticApproved:false}:{reviewedCompleteGroup:true}),rawSlotCount:slots.length,rawSlotChunkCounts:completeChunks.map(c=>c.length),rawSlotTranscriptSHA:boundedSourceSHA256(JSON.stringify([witness.decodedSha,completeChunks])),selectedOperatorGroups:operatorGroups.map(g=>g.slice()),selectedRawSHAs}:{})}};
  if(adaptiveChunked){
   if(!originalWitness?.token||!adaptiveChunkedCurrent())return null;
   adaptiveChunkedOmissions.set(result,{token:originalWitness.token,sourceSha:sealedSha,pageNumber,bytes:omission.bytes,finalSha,current:adaptiveChunkedCurrent,hostCurrent:adaptiveChunkedHostCurrents.get(adaptiveChunkedCurrent)});
  }
  if(generic){
   const groups=operatorGroups.map(g=>g.map(op=>before.out.findIndex(r=>r.i===op)));
   if(!groups.every(g=>g.length&&g.every(i=>i>=0&&slots[i].k!=='blank-next-line')))return null;
   genericSourceVisibilityLeases.set(result,{sealed,sourceSha:sealedSha,pageNumber,decodedSha:witness.decodedSha,rawText:text,slots:slots.map(r=>({...r})),groups,before,allowHelveticaDefault,selectedRawSHAs,finalSha});
  }
  if(atomicPrimary&&styleProof&&witness.streams.length===1){
   const groups=operatorGroups.map(g=>g.map(op=>before.out.findIndex(r=>r.i===op)));
   if(groups.every(g=>g.length&&g.every(i=>i>=0&&slots[i].k!=='blank-next-line'))){
    atomicSourceVisibilityLeases.set(result,{sealed,sourceSha:sealedSha,pageNumber,decodedSha:witness.decodedSha,rawText:text,slots:slots.map(r=>({...r})),groups,before,closure:witness.soleOverprintModeResourceClosure,finalSha});
   }
  }
  return result;
 }catch{return null;}
}

// Source-only one-use derivation from an exact already-attested atomic
// omission, not a request for more arbitrary text modes or a paint mask.
// Original source mode was proven absent; only each selected original
// show is made invisible and restored to the witnessed default zero.
export async function prepareAtomicPrimaryVisibilityVariants(omitted,{open,OPS,signal,current}={}){
 const r=atomicSourceVisibilityLeases.get(omitted);
 if(!r||typeof current!=='function'||typeof open!=='function'||!OPS)return null;
 atomicSourceVisibilityLeases.delete(omitted);
 const live=()=>!signal?.aborted&&current()===true&&omitted?.binding?.sourceOnly===true&&omitted.binding.paintAuthority===false&&omitted.binding.sha===r.finalSha;
 try{
  if(!live()||await hash(omitted.bytes)!==r.finalSha||await hash(r.sealed)!==r.sourceSha||!live()||r.before.modes.length!==0)return null;
  const original=await PDFDocument.load(r.sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
  const variants=[];
  for(const indices of r.groups){
   if(!live()||indices.some(i=>!r.before.out[i].eligible||r.before.out[i].style?.ink!=='#000000'))return null;
   const edits=indices.map(i=>{const e=r.slots[i];return {offset:e.from,length:e.to-e.from,value:'3 Tr '+r.rawText.slice(e.from,e.to)+' 0 Tr'};});
   let expected=r.rawText;
   for(const e of edits.slice().sort((a,b)=>b.offset-a.offset))expected=expected.slice(0,e.offset)+e.value+expected.slice(e.offset+e.length);
   const v=await stage(r.sealed,r.pageNumber,r.decodedSha,edits,r.sourceSha,false,null,r.closure);
   if(!v||!live()||v.changedStreams!==1)return null;
   const reopened=await PDFDocument.load(v.bytes,{updateMetadata:false,throwOnInvalidObject:true}),w=await readNativePageResourceWitness({document:reopened,pageNumber:r.pageNumber,ordered:true,scopedOriginalSha:r.sourceSha,soleOverprintModeResources:true});
   if(!live()||!w||w.streams.length!==1||!same(w.soleOverprintModeResourceClosure,r.closure)||raw(w.decodedBytes)!==expected||!await sameAtomicPrimaryNonselectedPages(original,reopened,r.pageNumber)||!live())return null;
   const visible=await read(open,OPS,v.bytes,r.pageNumber,0,false,false,true);if(!visible||!live()||visible.pages!==r.before.pages||!same(visible.view,r.before.view)||visible.rotation!==r.before.rotation||!same(visible.items,r.before.items)||visible.out.length!==r.before.out.length)return null;
   const expectedRuns=r.before.out.map(({i,...row},index)=>indices.includes(index)?{...row,eligible:false}:row);
   if(!same(visible.out.map(({i,...row})=>row),expectedRuns)||!same(visible.modes,indices.flatMap(i=>[[visible.out[i].i-1,3],[visible.out[i].i+1,0]])))return null;
   const sha=await hash(v.bytes);if(!live())return null;
   variants.push({bytes:v.bytes,sha,showCount:indices.length});
  }
  if(!live()||await hash(omitted.bytes)!==r.finalSha||await hash(r.sealed)!==r.sourceSha||!live())return null;
  return {sourceSha:r.sourceSha,omissionSHA:r.finalSha,pageNumber:r.pageNumber,variants,sourceOnly:true,paintAuthority:false};
 }catch{return null;}
}

// Separate pure-native source-only visibility witness. No existing atomic
// overprint exception is generalized. The outer source owner route must
// independently rebind native geometry and protect target/worker scopes.
const pureNativeOwnerVisibilityProofs=new WeakMap();
// Exact source-only selected single-line owner proof. This brand carries no
// paint or placement authority; a copied result/callback cannot supply it.
export function reviewedPureNativeOwnerVisibilityMatches(proof,owner){
 try{
  const r=pureNativeOwnerVisibilityProofs.get(proof);
  return !!r&&proof.current()===true&&owner.edition===r.edition&&owner.page===r.page&&r.rows.some(q=>q.ordinal===owner.ordinal&&q.tile===owner.tile&&q.sourceSHA===owner.sourceSHA&&q.geometrySHA===owner.geometrySHA&&same(q.scope,owner.scope));
 }catch{return false;}
}
export async function preparePureNativeOwnerVisibility(args={}){return prepareNativeOwnerVisibility(args,false);}
// Separate exact nontext rectangle lane. No change to pure-native admission,
// no graphics recognition/completeness or paint grant.
export async function prepareRectVectorOwnerVisibility(args={}){return prepareNativeOwnerVisibility(args,true);}
async function prepareNativeOwnerVisibility({source,sourceSha,pageNumber,targets,open,OPS,current=()=>false}={},vectorOnly=false){
 let task;
 try{
  if(typeof current!=='function'||current()!==true||typeof open!=='function'||!OPS||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||!(source.buffer instanceof ArrayBuffer)||source.buffer.resizable===true||['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(source,k))||source.length<1||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||!Array.isArray(targets)||Object.getPrototypeOf(targets)!==Array.prototype||targets.length<1||Reflect.ownKeys(targets).length!==targets.length+1)return null;
  const sourceSeal=source.slice(),fence=exactTargetFence(targets,targets.length);if(!fence)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&fence.current()&&source.length===sourceSeal.length&&equalReviewedFixedBytes(sourceSeal,source);}catch{return valid=false;}};
  if(!live()||await hash(sourceSeal)!==sourceSha||!live())return null;
  const {extractNativePdfPageText}=await import('./native-page-text.mjs'),{nativeItemOwnershipForPage}=await import('./native-item-ownership.mjs'),{sourceGraphicInventory}=await import('./source-graphic-inventory.mjs'),{rasterBounds}=await import('./pdf-image-bounds.mjs'),{proveNativeGenericOmissionPreservation}=await import('./native-original-resource-preservation.mjs');
  task=open(sourceSeal.slice(),{disableFontFace:true});const pdf=await task.promise,pg=await pdf.getPage(pageNumber),rawItems=await pg.getTextContent(),list=await pg.getOperatorList(),{section}=await extractNativePdfPageText({pg,raw:rawItems,view:pg.getViewport({scale:1}),p:pageNumber,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)}),annotations=await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,receipts,Array.isArray(annotations)?annotations.length:null),owners=nativeItemOwnershipForPage(section);
  const vector=vectorOnly&&exactRectVectorSourceWitness({list,OPS,view:pg.view,annotationCount:Array.isArray(annotations)?annotations.length:null});
  if(!live()||pg.rotate!==0||inventory.vector!==vectorOnly||vectorOnly&&(!vector||!rectVectorDisjointFromScopes(vector,fence.snapshot.map(t=>t.scope)))||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.annotationCount!==0||inventory.rasterCount!==0||inventory.unboundRaster!==false||inventory.needsQuickScan!==vectorOnly||owners?.unboundNonblankItemCount!==0||owners.rows.some(r=>r?.role!=='native-extraction-source-items-only'))return null;
  // A complete native text owner may span multiple independently extracted
  // source lines. Match each exact original line/geometry once, in original
  // order, then require *all* lines of every selected owner. No partial row
  // or coincident same-text neighboring owner can borrow the source mask.
  const matched=new Map(),singleOwners=[];let previous=-1;
  for(const t of fence.snapshot){
   const matches=section.units.flatMap((u,i)=>u.boxes.flatMap((b,j)=>{const original=u.boxes.length===1?u.orig:b.text;return original===t.original&&same([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],t.scope)?[{ordinal:i,tile:j,b}]:[];}));
   if(matches.length!==1)return null;const {ordinal,tile,b}=matches[0],u=section.units[ordinal],owner=owners.rows[ordinal];
   if(b.noOverlay===true||owner?.lineItemSHAs?.length!==u.boxes.length||u.orig!==u.text||u.boxes.length>1&&u.boxes.map(b=>b.text).join(' ')!==u.orig||ordinal<previous)return null;
   const count=matched.get(ordinal)??0;if(tile!==count)return null;matched.set(ordinal,count+1);previous=ordinal;
   if(!vectorOnly&&u.boxes.length===1&&tile===0&&owner.sourceSHA===boundedSourceSHA256(t.original))singleOwners.push(Object.freeze({ordinal,tile,sourceSHA:owner.sourceSHA,geometrySHA:owner.geometrySHA,scope:Object.freeze(t.scope.slice())}));
  }
  if([...matched].some(([i,n])=>n!==section.units[i].boxes.length))return null;
  await task.destroy();task=null;if(!live())return null;
  const omission=await prepareSourceBoundPageOmission({source:sourceSeal,sourceSha,open,OPS,pageNumber,targets:fence.snapshot,displayRotation:0,contextualFontDefaults:true,[genericSourceVisibilityMode]:live}),r=genericSourceVisibilityLeases.get(omission);if(!r||!live())return null;
  genericSourceVisibilityLeases.delete(omission);
  const indices=r.groups.flat().sort((a,b)=>a-b),edits=indices.map(i=>{const e=r.slots[i];return {offset:e.from,length:e.to-e.from,value:'3 Tr '+r.rawText.slice(e.from,e.to)+' 0 Tr'};});
  if(new Set(indices).size!==indices.length||r.before.modes.length!==0||indices.some(i=>!r.before.out[i].eligible))return null;
  let expected=r.rawText;for(const e of edits.slice().sort((a,b)=>b.offset-a.offset))expected=expected.slice(0,e.offset)+e.value+expected.slice(e.offset+e.length);
  const v=await stage(r.sealed,r.pageNumber,r.decodedSha,edits,r.sourceSha,false,null,null,null,null,false,true,live);if(!v||!live())return null;
  const reopened=await PDFDocument.load(v.bytes,{updateMetadata:false,throwOnInvalidObject:true}),w=await readNativePageResourceWitness({document:reopened,pageNumber:r.pageNumber,ordered:true,scopedOriginalSha:r.sourceSha,genericOwned:true,current:live});
  if(!live()||!w||raw(w.decodedBytes)!==expected)return null;
  const hidden=await read(open,OPS,v.bytes,r.pageNumber,0,r.allowHelveticaDefault,false,false,true,true);if(!hidden||!live()||hidden.pages!==r.before.pages||!same(hidden.view,r.before.view)||hidden.rotation!==r.before.rotation||!same(hidden.items,r.before.items)||hidden.out.length!==r.before.out.length)return null;
  const expectedRuns=r.before.out.map(({i,...row},index)=>indices.includes(index)?{...row,eligible:false}:row),selectedGroups=r.groups.map(g=>g.map(i=>hidden.out[i].i));
  if(!same(hidden.out.map(({i,...row})=>row),expectedRuns)||!same(hidden.modes,indices.flatMap(i=>[[hidden.out[i].i-1,3],[hidden.out[i].i+1,0]]))||!same(reviewedSingletonSelectedRawSHAs(hidden.rawOperatorList,OPS,selectedGroups,true),r.selectedRawSHAs))return null;
  const hiddenSHA=await hash(v.bytes);
  if(vectorOnly){
   // Reopen both actual derivatives and prove the full ordered original
   // vector transcript, including geometry, paint order, ink and states.
   // Invisible selected native glyphs may use only the exact 3/0 mode
   // already independently proven above, never a clipping text mode.
   for(const [bytes,allowInvisibleText] of [[omission.bytes,false],[v.bytes,true]]){
    task=open(bytes.slice(),{disableFontFace:true});const d=await task.promise,page=await d.getPage(pageNumber),l=await page.getOperatorList(),a=await page.getAnnotations({intent:'any'}),b=exactRectVectorSourceWitness({list:l,OPS,view:page.view,annotationCount:Array.isArray(a)?a.length:null,allowInvisibleText});
    if(!live()||page.rotate!==0||!exactRectVectorSourcesEqual(vector,b))return null;
    await task.destroy();task=null;if(!live())return null;
   }
  }
  for(const [candidate,digest] of [[omission.bytes,r.finalSha],[v.bytes,hiddenSHA]])if((await proveNativeGenericOmissionPreservation({source:sourceSeal,sourceSha,candidate,selectedPage:pageNumber,current:live}))?.candidateSHA!==digest)return null;
  if(!live())return null;
  const omitted=omission.bytes.slice(),visibility=v.bytes.slice(),proof=Object.freeze({sourceSHA:sourceSha,pageNumber,omissionSHA:r.finalSha,visibilitySHA:hiddenSHA,selectedOrdinals:Object.freeze([...matched.keys()]),selectedOperatorGroups:Object.freeze(r.groups.map(g=>Object.freeze(g.map(i=>r.before.out[i].i)))),selectedRawSHAs:Object.freeze(r.selectedRawSHAs.map(g=>Object.freeze(g.slice()))),...(vectorOnly?{protectedVectorScopes:vector.rects,vectorCount:vector.vectorCount,vectorWitness:vector}:{}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',readOmission:()=>live()?omitted.slice():null,readVisibility:()=>live()?visibility.slice():null,current:live});if(!vectorOnly)pureNativeOwnerVisibilityProofs.set(proof,{edition:sourceSha,page:pageNumber,rows:Object.freeze(singleOwners)});return proof;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// A raw rectangle fill terminal is independently matched to a previously
// verified selected show decoration by the four exact Float32 PDF.js bounds.
// Unique path, current source and independent original/probe readback must
// still be established; no caller may request arbitrary raw byte edits.
export function atomicUnderlineRawFillSlots(decoded,marks){
 try{
  if(!reviewedFixedBytes(decoded)||decoded.length>65536||!Array.isArray(marks)||!marks.length||marks.length>24)return null;
  const text=raw(decoded),tokens=tokenize(text);if(!tokens)return null;const used=new Set(),result=[];
  for(const mark of marks){
   if(mark?.sourceOnly!==true||mark.paintAuthority!==false||mark.ink!=='#000000'||!box(mark.bounds)||!Number.isSafeInteger(mark.pathIndex)||!Number.isSafeInteger(mark.showIndex)||!/^[a-f0-9]{64}$/u.test(mark.sourceSpanSHA??''))return null;
   const candidates=tokens.flatMap((q,i)=>{
    if(q.word!=='f'||q.to-q.from!==1||tokens[i-1]?.word!=='re'||i<6)return [];
    const nums=tokens.slice(i-5,i-1),preceding=tokens[i-6];if(nums.length!==4||nums.some(n=>n.kind!=='number')||!['ET','f'].includes(preceding?.word))return [];
    const [x,y,w,h]=nums.map(n=>Number(n.word)),r=[x,y,x+w,y+h].map(Math.fround);
    return w>0&&h>0&&same(r,mark.bounds)?[{offset:q.from,length:1,value:'n',pathIndex:mark.pathIndex,showIndex:mark.showIndex,sourceSpanSHA:mark.sourceSpanSHA}]:[];
   });
   if(candidates.length!==1||used.has(candidates[0].offset))return null;used.add(candidates[0].offset);result.push(Object.freeze(candidates[0]));
  }
  return Object.freeze(result);
 }catch{return null;}
}

// Normalize only task-local PDF.js font identifiers at their explicitly
// typed dependency/setFont sites, not arbitrary string operands or source
// glyph text. A kind or argument drift elsewhere rejects.
function underlineOperatorSeal(k,a,OPS){
 const args=(k===OPS.dependency||k===OPS.setFont)&&Array.isArray(a)?a.map(x=>typeof x==='string'?x.replace(/^g_d\d+_(f\d+)$/u,'$1'):x):a;
 return adjacentOperatorSnapshot({fnArray:[k],argsArray:[args]})?.seal??null;
}
export function verifyAtomicUnderlineOperatorDelta(before,after,OPS,marks){
 try{
  const a=adjacentOperatorSnapshot(before)?.list,b=adjacentOperatorSnapshot(after)?.list,selected=new Set(marks.map(m=>m.pathIndex));
  if(!a||!b||selected.size!==marks.length||!same(a.fnArray,b.fnArray)||marks.some(m=>a.fnArray[m.pathIndex]!==OPS.constructPath||a.argsArray[m.pathIndex]?.[0]!==OPS.fill))return false;
  return a.fnArray.every((k,i)=>{const expected=selected.has(i)?[OPS.endPath,...a.argsArray[i].slice(1)]:a.argsArray[i],x=underlineOperatorSeal(k,expected,OPS);return x!==null&&x===underlineOperatorSeal(k,b.argsArray[i],OPS);});
 }catch{return false;}
}
export function verifyAtomicUnderlineVectorReadback(before,after,OPS,marks){
 try{
  const a=adjacentOperatorSnapshot(before)?.list,b=adjacentOperatorSnapshot(after)?.list,selected=new Set(marks.map(m=>m.pathIndex));
  if(!a||!b||selected.size!==marks.length||marks.some(m=>a.fnArray[m.pathIndex]!==OPS.constructPath))return false;
  const v=(l,edit)=>l.fnArray.flatMap((k,i)=>k===OPS.constructPath?[underlineOperatorSeal(k,edit&&selected.has(i)?[OPS.endPath,...l.argsArray[i].slice(1)]:l.argsArray[i],OPS)]:[]);
  const expected=v(a,true),actual=v(b,false);return expected.every(Boolean)&&same(expected,actual);
 }catch{return false;}
}
