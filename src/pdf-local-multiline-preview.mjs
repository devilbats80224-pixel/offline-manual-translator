import {acquireAdaptivePreviewSourcePage} from './adaptive-preview-source-session.mjs';
// Local native multiline preview. Exact original SHOW paint only; the
// candidate is cropped to the selected owner and never constitutes PDF Save.
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {compileNativeMicroUnitIdentity} from './native-micro-unit-identity.mjs';
import {bindRecoveredNativeDisplayShows,readAdaptiveRecordedOriginalFrame} from './native-recovered-display-binding.mjs';
import {bindAdaptiveAlphaPaintFilter,bindAdaptiveGroupedAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {nativeOwnedOrdinaryLineIndicesForDocument,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {reconcileOrdinaryLocalOwnerInk,mergeOrdinaryLocalOwnerHost} from './ordinary-rendered-page-preview.mjs';
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
export function fitNativeLocalLines(text,widths,measure){
 if(typeof text!=='string'||!text||!Array.isArray(widths)||!widths.length||widths.some(w=>!Number.isFinite(w)||w<=0)||typeof measure!=='function')return null;
 // Keep Latin/number/brand runs indivisible; allow natural CJK character
 // wrapping without introducing/removing an original space or punctuation.
 const tokens=text.match(/[A-Za-z0-9][A-Za-z0-9®™+._/-]*|[\s\S]/gu)??[],rows=[];let row='',i=0;
 for(const token of tokens){
  if(measure(row+token)<=widths[i]){row+=token;continue;}
  if(!row||++i>=widths.length||measure(token)>widths[i])return null;
  rows.push(row);row=token;
 }
 if(row)rows.push(row);return rows.join('')===text?rows:null;
}
// The mounted source pixels themselves are authoritative. Local renderer
// subpixel/hinting can differ; only the independently bound SHOW/line support
// with opaque white clean backing can remove dark neutral actual ink. Host
// equality is required at every removed pixel; unrelated pixels remain exact.
export function mergeMountedNativeMultilinePixels({mounted,localOriginal,clean,host,width:w,height:h,supports,minInk=12,ink=[0,0,0],blocked=()=>false,retainedVector=()=>false}={}){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,localOriginal,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[2]<=q[0]||q[3]<=q[1]))return null;
 const samePixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
 if(!Array.isArray(ink)||ink.length!==3||!ink.every(v=>v===0||v===255)||ink.every(v=>v===255)||typeof blocked!=='function'||typeof retainedVector!=='function')return null;
 const authoredInk=(p,k)=>{const low=ink.flatMap((v,i)=>v===0?[p[k+i]]:[]);return p[k+3]===255&&Math.max(...low)-Math.min(...low)<=12&&ink.every((v,i)=>v===0||p[k+i]>=243);};
 const counts=supports.map(()=>({local:0,mounted:0,dark:0})),pixels=host.slice();let changed=0,x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*4,found=supports.flatMap((q,i)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]?[i]:[]),localDelta=!samePixel(localOriginal,clean,k);
  if(localDelta){if(found.length!==1||blocked(x,y)||!white(clean,k)||!authoredInk(localOriginal,k))return null;counts[found[0]].local++;}
  if(!found.length||white(mounted,k))continue;
  // A vector envelope is conservative geometry, not a mask of actual ink.
  // The exact independently omitted backing must retain the source mark
  // unchanged on all four planes. Never remove or redraw that mark.
  if(!localDelta&&!white(clean,k)&&retainedVector(x,y)&&!blocked(x,y)&&samePixel(mounted,clean,k)&&samePixel(mounted,host,k))continue;
  if(found.length!==1||blocked(x,y)||!white(clean,k)||!authoredInk(mounted,k)||!samePixel(mounted,host,k))return null;
  const c=counts[found[0]];c.mounted++;if(Math.min(mounted[k],mounted[k+1],mounted[k+2])<128)c.dark++;
  pixels.set([255,255,255,255],k);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
 }
 return counts.every(c=>c.local>=minInk&&c.mounted>=minInk&&c.dark>=Math.min(4,minInk))?{pixels,changed,box:[x0,y0,x1,y1]}:null;
}
// The original source reconciling proof and the actual host delta are
// separate: neighboring committed owners need not equal the original crop.
// No selected source change may overwrite prior host pixels.
export function reconcileRetainedVectorLocalHost({mounted,localOriginal,clean,host,width:w,height:h,palette,allowMismatch=false,sourceAllowed,extraAllowed}={}){
 const exact=reconcileOrdinaryLocalOwnerInk({localOriginal,localClean:clean,mounted,w,h,palette,allowMismatch,sourceAllowed,extraAllowed});
 if(!exact)return null;
 const joined=mergeOrdinaryLocalOwnerHost({original:mounted,rendered:exact.pixels,host});
 return joined?{pixels:joined.pixels,changed:joined.changedPixels,box:exact.bounds,priorPixels:joined.priorPixels}:null;
}
// Exact selected SHOW source delta only: restore its genuine clean
// backing, including a neighboring glyph edge, without a drift tolerance.
export function mergeExactNativeMultilineBacking({mounted,localOriginal,clean,host,width:w,height:h,supports,palette,minInk=12}={}){
 if(![mounted,localOriginal,clean,host].every(v=>v instanceof Uint8ClampedArray&&v.length===w*h*4)||!Array.isArray(supports)||!supports.length||!eq(localOriginal,mounted))return null;
 const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],counts=supports.map(()=>0),sourceAllowed=(x,y)=>supports.filter(q=>contains(q,x,y)).length===1;
 for(let k=0;k<localOriginal.length;k+=4)if(!eq(localOriginal.subarray(k,k+4),clean.subarray(k,k+4))){
  const x=(k/4)%w,y=Math.floor(k/(4*w)),which=supports.flatMap((q,i)=>contains(q,x,y)?[i]:[]);
  if(which.length!==1)return null;counts[which[0]]++;
 }
 if(!counts.every(n=>n>=minInk))return null;
 const exact=reconcileOrdinaryLocalOwnerInk({mounted,localOriginal,localClean:clean,w,h,palette,allowMismatch:false,sourceAllowed,extraAllowed:sourceAllowed});
 const joined=exact&&mergeOrdinaryLocalOwnerHost({original:mounted,rendered:exact.pixels,host});
 return joined?{pixels:joined.pixels,changed:joined.changedPixels,box:exact.bounds}:null;
}
// A current independently reviewed special native owner was purposely
// left out of the normal ordinary phase. In an explicitly visual draft
// only, defer its one independent local transaction until adjacent
// ordinary owners have settled. Never defer a competing/ambiguous source.
export function deferredOrdinaryLocalOwner({ordinaryVisual,section,reading,layout,placements}={}){
 try{
  const {ordinal,unit,source}=reading??{};
  if(ordinaryVisual!==true||!Number.isSafeInteger(ordinal)||section?.units?.[ordinal]!==unit||unit.orig!==source||unit.boxes?.length<2||section.units.filter(u=>u.orig===source).length!==1||typeof reading.current!=='function'||!reading.current()||!Array.isArray(placements)||placements.some(p=>p.rowId===ordinal)||!Array.isArray(layout))return null;
  const pending=layout.filter(r=>r.page===section.p&&r.source===source&&['unsupported-layout','unresolved'].includes(r.state)&&['fo13-native-proof-pending','native-contextual-proof-pending','native-display-proof-pending'].includes(r.kind));
  return pending.length===1?pending[0]:null;
 }catch{return null;}
}
// Current BODY reading only, not a source/paint/Save proof. This captures
// the exact row even if carry/primary bookkeeping left unit.tr unset.
export function captureCurrentLocalMultilineReadings({section,body,current,blocked=()=>false,readPrimary=()=>null,approvedReadings=[]}={}){
 if(!section?.units||!Array.isArray(body?.lines)||!Array.isArray(body?.result)||typeof current!=='function'||!current())return [];
 const units=section.units,lines=body.lines,results=body.result,unresolved=body.unresolved,rows=[];
 for(const [ordinal,unit] of units.entries()){
  const source=unit.orig,nativeTarget=unit.tr,sourceReading=results[ordinal],wasUnresolved=unresolved?.[ordinal]===true;
  // Reviewed single-member group custody deliberately stores the raw
  // original in the body. Its already committed exact target must still
  // be available to the independent ordinary local glyph painter.
  const exact=approvedReadings.filter(r=>r?.ordinals?.length===1&&r.ordinals[0]===ordinal&&r.source===source&&typeof r.text==='string'&&r.current()===true);
  const reviewed=wasUnresolved&&nativeTarget===null&&sourceReading===source&&exact.length===1?exact[0]:null,target=reviewed?.text??sourceReading;
  if(!Array.isArray(unit.boxes)||unit.boxes.length<1||typeof source!=='string'||unit.text!==source||lines[ordinal]!==source||typeof target!=='string'||target===source||!/\p{Script=Han}/u.test(target)||wasUnresolved&&!reviewed||nativeTarget!=null&&nativeTarget!==target||blocked(unit))continue;
  // The current primary-only reading records source/target identity rather
  // than native paint authority. A complete nonliteral source-only marker
  // may enter this verified preview list without mutating unit.tr. Other
  // markers (native-only, literal, changed target, unresolved) stay held.
  const marker=readPrimary(unit);
  if(reviewed&&marker)continue;
  if(marker&&(nativeTarget!==null||marker.primaryOnly!==true||marker.nativeOnly===true||marker.literal!==false||marker.sourceOnly!==true||marker.review!==true||marker.paintAuthority!==false||marker.ownerApproved!==false||marker.text!==target||marker.sourceSHA!==boundedSourceSHA256(source)||marker.targetSHA!==boundedSourceSHA256(target)))continue;
  let active=true;const live=()=>{try{return active=active&&current()&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===nativeTarget&&body.lines===lines&&body.result===results&&body.unresolved===unresolved&&lines[ordinal]===source&&results[ordinal]===sourceReading&&(reviewed?unresolved?.[ordinal]===true&&reviewed.current()===true&&reviewed.text===target:unresolved?.[ordinal]!==true)&&readPrimary(unit)===marker&&!blocked(unit);}catch{return active=false;}};
  if(live())rows.push(Object.freeze({ordinal,unit,source,target,current:live,...(marker?{primaryReading:marker}:{}),...(reviewed?{reviewedGroupReading:reviewed}:{})}));
 }
 return Object.freeze(rows);
}
// The local display line may contain multiple native raw PDF items.
// Reuse the same private original source membership as the standard
// ordinary writer, and rehash the independent current raw source lines.
// No source text similarity, geometric guessing, or neighboring item
// selection can substitute for this exact ordered membership.
export function resolveLocalNativeLineMembership({doc,section,ordinal,unit,raw}={}){
 try{
  const page=section?.p,boxes=unit?.boxes,items=raw?.items;
  if(!Number.isSafeInteger(page)||doc?.sections?.[page-1]!==section||section.units?.[ordinal]!==unit||!Array.isArray(boxes)||!Array.isArray(items))return null;
  const receipt=nativeOwnedOrdinaryLineIndicesForDocument(doc,page,ordinal),proof=receipt&&readNativeOwnedMultilineLineIndicesAndOwner(receipt,{doc,page,ordinal});
  if(!proof||receipt.lines.length!==boxes.length)return null;
  const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
  const stable=(b,line,i)=>boundedSourceSHA256(JSON.stringify(['native-line-source-v1',page,ordinal,i,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),line.indices,line.indices.map(n=>['str','dir','transform','width','height','hasEOL'].map(k=>own(items[n],k)))]));
  const matches=()=>raw.items===items&&unit.boxes===boxes&&section.units[ordinal]===unit&&receipt.lines.every((line,i)=>line.indices.length>0&&line.indices.every(n=>Number.isSafeInteger(n)&&n>=0&&n<items.length&&typeof items[n]?.fontName==='string'&&items[n]?.str?.trim())&&stable(boxes[i],line,i)===line.stableLineSHA);
  let active=true;const current=()=>{try{return active=active&&receipt.current()===true&&matches();}catch{return active=false;}};
  const lines=receipt.lines.map(line=>Object.freeze(line.indices.slice()));
  const flat=lines.flat();if(new Set(flat).size!==flat.length||!current())return null;
  return Object.freeze({lines:Object.freeze(lines),current});
 }catch{return null;}
}
export async function prepareNativeLocalMultilinePreview({unit,committedTarget=unit?.tr,source,sourceSession=null,sourceDocument=null,sourceSection=null,sourceOrdinal=null,edition,page,list,OPS,before,target,viewport,current,createCanvas,onStage,context={maintenanceContext:true}}={}){
 const made=[],note=p=>{try{onStage?.("local-multiline-"+p);}catch{}},hold=p=>{note(p+"-held");return null;};try{
  note("begin");
  const orig=unit?.orig,translated=committedTarget,boxes=unit?.boxes;
  if(!current()||page.rotate!==0||!source||!/^[a-f0-9]{64}$/u.test(edition)||typeof orig!=='string'||typeof translated!=='string'||orig===translated||!/[\p{Script=Han}]/u.test(translated)||!Array.isArray(boxes)||boxes.length<1||boxes.length>6||boxes.some(b=>b.noOverlay||!b.text||b.h<6||b.h>20)||boxes.map(b=>b.text).join(' ')!==orig||!printedNumericInvariant(orig,translated).exact||translationIssues(orig,translated,context.maintenanceContext).length||!admitsDomainSentence(orig,translated,context)||!conditionScreen(orig,translated)||!exactBrandOrder(orig,translated)||!acceptsApprovedEtchText(orig,translated)||!acceptsApprovedBrandText(orig,translated,context))return hold("semantic");
  // Ordinary complete uniform authored-color text, not heading, table,
  // diagram, overlapping original glyphs or arbitrary colored authored art.
  if(before===target.canvas||before.width!==target.canvas.width||before.height!==target.canvas.height||viewport.scale>1.8||viewport.rotation!==0)return hold("viewport");
  const shared=sourceSession?await acquireAdaptivePreviewSourcePage(sourceSession,{source,page:page.pageNumber,edition}):null;
  const retainedSource=!!shared&&shared.page===page&&shared.list===list&&shared.current();
  const raw=retainedSource?shared.raw:await page.getTextContent(),items=raw.items,trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!trace||trace.modes.length||!current())return hold("trace");
  const membership=sourceDocument?.fileDigest===edition?resolveLocalNativeLineMembership({doc:sourceDocument,section:sourceSection,ordinal:sourceOrdinal,unit,raw}):null;
  if(membership){const callerCurrent=current;current=()=>callerCurrent()&&membership.current();}
  const scopes=boxes.map(scope),groups=[],selectedRaw=[],rawLines=[],allShows=[];
  for(const [i,b] of boxes.entries()){
   const found=membership?.lines[i]??items.flatMap((v,n)=>v.str?.trim()===b.text.trim()&&v.transform?.length===6&&Math.abs(v.transform[4]-b.x)<.05&&Math.abs(v.transform[5]-b.y)<.05&&Math.abs(v.width-b.w)<.05&&Math.abs(v.height-b.h)<.05?[n]:[]);
   if(!found.length||!membership&&found.length!==1||found.some(n=>selectedRaw.includes(n)))return hold("raw-line");
   const match=matchBoundedNativeLineShows(trace.out,scopes[i],b.text,{microIdentity:true});if(match?.length!==1)return hold("show-match");
   const shows=match[0].map(n=>trace.out[n]),identity=compileNativeMicroUnitIdentity(b.text);if(shows.some(s=>!s.eligible)||identity?.differences(shows.map(s=>s.text).join(''))!==0)return hold("show-identity");
   groups.push(shows.map(s=>s.i));allShows.push(...shows);rawLines.push(found);selectedRaw.push(...found);
  }
  const ids=groups.flat();if(ids.some((v,i)=>i&&v<=ids[i-1]))return null;
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:viewport.viewBox});if(!marks)return hold("marks");
  const annotations=retainedSource?shared.annotations:await page.getAnnotations(),links=capturePassivePreviewLinkScopes(annotations,viewport.viewBox);
  const native=atomicSourceProtectedGeometry(raw,new Set(selectedRaw),list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),raster=rasterBounds(list,OPS);
  const area=[Math.min(...scopes.map(q=>q[0]))-2,Math.min(...scopes.map(q=>q[1]))-2,Math.max(...scopes.map(q=>q[2]))+2,Math.max(...scopes.map(q=>q[3]))+2];
  // Keep unrelated native glyphs, raster images and links hard blocked.
  // Vector paths are not removed: their actual independently rendered
  // backing is preserved exactly, including genuine underline pixels.
  const foreign=[...(native??[]).filter(q=>q.kind!=='vector').map(q=>q.scope),...raster];
  const vectors=(native??[]).filter(q=>q.kind==='vector').map(q=>q.scope);
  if(!native||!links?.current()||!links.disjoint([area])||!current())return hold("foreign-geometry");
  const overlappingBacking=foreign.some(q=>scopes.some(s=>overlap(q,s)));
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page.pageNumber,page,list,OPS,indices:ids,adaptiveDecorationResources:raster.length>0,sourceSession:retainedSource?sourceSession:null,current});
  const role=authored?.roles?.[0];
  if(!role||!['#000000','#ff0000','#0000ff'].includes(role.ink)||authored.roles.length!==ids.length||authored.roles.some((r,i)=>r.index!==ids[i]||r.ink!==role.ink||r.bold!==role.bold||r.italic!==role.italic)||!current())return hold('authored-roles');
  const rgb=role.ink.slice(1).match(/../g).map(v=>parseInt(v,16));
  for(const [i,g] of groups.entries()){
   const rawAliases=new Set(rawLines[i].map(n=>items[n].fontName)),showAliases=new Set(g.map(n=>authored.roles.find(r=>r.index===n)?.renderedFont));
   if(rawAliases.size!==showAliases.size||[...rawAliases].some(f=>!showAliases.has(f)))return hold('authored-alias');
  }
  const [l0,t0]=viewport.convertToViewportPoint(area[0],area[3]),[r0,b0]=viewport.convertToViewportPoint(area[2],area[1]),L=Math.floor(l0),T=Math.floor(t0),R=Math.ceil(r0),B=Math.ceil(b0),w=R-L,h=B-T;
  if(L<0||T<0||R>before.width||B>before.height||w<20||h<12||w*h>90000||h>160||allShows.some(s=>s.bounds[0]<area[0]||s.bounds[1]<area[1]||s.bounds[2]>area[2]||s.bounds[3]>area[3]))return hold("crop-geometry");
  const pixelRegions=regions=>regions.filter(q=>overlap(q,area)).map(q=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0])-L,Math.floor(a[1])-T,Math.ceil(b[0])-L,Math.ceil(b[1])-T];});
  const protectedPixels=pixelRegions(foreign),vectorPixels=pixelRegions(vectors);
  const contains=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
  const blocked=(x,y)=>protectedPixels.some(q=>contains(q,x,y)),retainedVector=(x,y)=>vectorPixels.some(q=>contains(q,x,y));
  const make=()=>{const c=createCanvas(w,h);if(!c||c===before||c===target.canvas||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const read=ctx=>ctx.getImageData(L,T,w,h),originalCtx=before.getContext('2d'),snapshot=read(originalCtx),attrs=originalCtx.getContextAttributes?.(),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!hashes)return null;
  const plane=async omit=>{
   const c=make(),g=c.getContext('2d',{alpha:attrs?.alpha??true,colorSpace:attrs?.colorSpace??'srgb',willReadFrequently:true});let binding=null,alpha=null,valid=true;
   const filter=(i,actual)=>{if(!binding){binding=bindRecoveredNativeDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups,hashes});alpha=binding&&(binding.groups.length===1?bindAdaptiveAlphaPaintFilter(binding.groups[0],binding.count,OPS.showText,g):bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g));}if(!binding?.sameList(actual)||!alpha){valid=false;return false;}return alpha.filter(i,actual);};
   try{await page.render({canvas:c,viewport,transform:[1,0,0,1,-L,-T],background:'white',...(omit?{operationsFilter:filter}:{})}).promise;}finally{alpha?.restore();}
   if(!current()||omit&&(!valid||!binding?.current()||!alpha?.complete()))return null;return g.getImageData(0,0,w,h).data;
  };
  const old=await plane(false);if(!old||!current())return hold('local-original');
  const clean=await plane(true);if(!clean||!current()||!eq(read(originalCtx).data,snapshot.data))return hold('local-clean');
  const supports=scopes.map(q=>{const [x,y]=viewport.convertToViewportPoint(q[0],q[3]),[X,Y]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.max(1,Math.floor(x)-L-1),Math.max(1,Math.floor(y)-T-1),Math.min(w-1,Math.ceil(X)-L+1),Math.min(h-1,Math.ceil(Y)-T+1)];});
  // If one-pixel quantization halos touch between adjacent lines, split only
  // the shared blank gap at its midpoint. Both original rows remain owned.
  for(let i=1;i<supports.length;i++)if(supports[i-1][3]>supports[i][1]){const y=Math.floor((supports[i-1][3]+supports[i][1])/2);supports[i-1][3]=supports[i][1]=y;}
  const host=read(target);let merged=mergeMountedNativeMultilinePixels({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports,ink:rgb,blocked,retainedVector});
  // When actual glyph anti-alias touches a retained underline, use the
  // existing exact selected-SHOW local backing reconciler (not white
  // restoration). A different crop raster kernel needs the real mounted
  // original recording with the exact selected SHOW binding, never a
  // caller-chosen tolerance. Only the independently measured source delta
  // is applied to the host; unrelated prior owners remain byte-identical.
  if(!merged&&scopes.length===1&&vectorPixels.length){
   let recordedCurrent=()=>false,recordedEnvelope=[];
   if(!eq(old,snapshot.data)){
    const recorded=readAdaptiveRecordedOriginalFrame({page,canvas:before,viewport});
    const bound=recorded&&bindRecoveredNativeDisplayShows({sourceList:list,displayList:recorded.proof.display,ops:OPS,groups,hashes});
    if(recorded?.proof.current()&&bound?.current()){
     const rec=recorded.proof.record;
     for(const id of bound.groups[0]){
      const q=[Math.floor(rec.minX(id)*before.width)-L,Math.floor(rec.minY(id)*before.height)-T,Math.ceil(rec.maxX(id)*before.width)-L,Math.ceil(rec.maxY(id)*before.height)-T];
      if(rec.isEmpty(id)||!q.every(Number.isFinite)||q[2]<=q[0]||q[3]<=q[1]||!overlap(q,supports[0])){recordedEnvelope=[];break;}
      recordedEnvelope.push(q);
     }
     if(recordedEnvelope.length===bound.groups[0].length)recordedCurrent=()=>recorded.proof.current()&&bound.current();
    }
   }
   const allowMismatch=recordedCurrent();
   const sourceAllowed=(x,y)=>contains(supports[0],x,y)&&!blocked(x,y)&&(white(clean,(y*w+x)*4)||retainedVector(x,y))&&(!allowMismatch||recordedEnvelope.some(q=>contains(q,x,y)));
   if(eq(old,snapshot.data)||allowMismatch){
    merged=reconcileRetainedVectorLocalHost({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,palette:[role.ink],allowMismatch,sourceAllowed,extraAllowed:sourceAllowed});
    if(allowMismatch&&!recordedCurrent())return hold('recorded-source-current');
    if(merged?.priorPixels)note('source-neighbor-preserved');
   }
  }
  // For a nominal foreign envelope crossing the exact selected SHOW,
  // restore independently measured original backing, including an actual
  // neighboring glyph edge. This is removal only: new target ink remains
  // forbidden anywhere in the foreign protected boxes below. No drift
  // tolerance and no changes to any non-selected original pixel.
  if(!merged&&overlappingBacking){
   merged=mergeExactNativeMultilineBacking({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports,palette:[role.ink]});
   if(merged)note('selected-source-backing-current');
  }
  if(!merged||merged.changed<30)return hold('mounted-source');
  note(eq(old,snapshot.data)?'source-exact':'mounted-source-current');
  const c=make(),g=c.getContext('2d');const font=size=>(role.italic?'italic ':'')+(role.bold?'bold ':'')+size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  let size=0,lines=null,glyphs=null;
  const fits=pixels=>{let count=0;for(let k=0;k<pixels.length;k+=4){if(!pixels[k+3])continue;const x=(k/4)%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||blocked(x,y)||!white(clean,k)||!white(merged.pixels,k))return false;count++;}return count>=30;};
  // Like the ordinary local owner lane, keep one font size and permit
  // only a tiny baseline move inside the same bounded source crop.
  for(const q of [1,.95,.9,.85,.8]){
   size=Math.min(...boxes.map(b=>b.h))*viewport.scale*q;g.font=font(size);lines=fitNativeLocalLines(translated,boxes.map(b=>b.w*viewport.scale-2),x=>g.measureText(x).width);if(!lines)continue;
   for(const dy of vectorPixels.length||overlappingBacking?[0,-1,-2,1,2]:[0]){
    g.clearRect(0,0,w,h);g.font=font(size);g.fillStyle=role.ink;g.textAlign='left';g.textBaseline='alphabetic';
    for(const [i,line] of lines.entries()){const [x,y]=viewport.convertToViewportPoint(boxes[i].x,boxes[i].y);g.fillText(line,x-L,y-T+dy);}
    const trial=g.getImageData(0,0,w,h).data;if(fits(trial)){glyphs=trial;break;}
   }
   if(glyphs)break;
  }
  if(!glyphs||!lines)return hold('target-fit');if(!current())return hold('target-current');
  const rendered=merged.pixels.slice();let ink=0,x0=w,y0=h,x1=0,y1=0;
  for(let k=0;k<rendered.length;k+=4){const a=glyphs[k+3];if(!a)continue;const x=(k/4)%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||blocked(x,y)||rgb.some((v,i)=>glyphs[k+i]!==v)||!white(clean,k)||!white(merged.pixels,k))return hold('target-backing');for(let i=0;i<3;i++)rendered[k+i]=Math.round((rgb[i]*a+255*(255-a))/255);ink++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
  if(ink<30||!current()||!eq(read(target).data,host.data))return hold('host-current');
  const imageData=target.createImageData(w,h);imageData.data.set(rendered);
  const boxesOut=[merged.box,[x0,y0,x1,y1]].map(q=>[L+q[0],T+q[1],L+q[2],T+q[3]]),bounds=boxesOut.map(q=>{const [x,y]=viewport.convertToPdfPoint(q[0],q[3]),[X,Y]=viewport.convertToPdfPoint(q[2],q[1]);return [x,y,X,Y];});
  note('prepared');return {imageData,x:L,y:T,boxes:boxesOut,bounds,current,sourceLines:boxes.length,targetLines:lines.length};
 }catch{return hold('exception');}finally{for(const c of made)c.width=c.height=0;}
}


// An independently prepared local owner may follow a sealed strict native
// page only if its *actual full-frame delta* is also accepted by the same
// existing protected-owner ledger. No raster/source mask is changed. On
// refusal restore the prior exact host; the caller must reseal before mount.
export function commitProtectedLocalMultilinePreview({prepared,host,ledger,current,verify}={}){
 let backup,changed=false;
 try{
  if(!prepared?.imageData||typeof prepared.current!=='function'||typeof ledger?.accept!=='function'||typeof current!=='function'||typeof verify!=='function'||current()!==true||prepared.current()!==true||verify()!==true)return false;
  const {width,height}=host.canvas,{x,y,boxes,imageData}=prepared;
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width*height>2e6||!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<0||y<0||imageData.width<1||imageData.height<1||x+imageData.width>width||y+imageData.height>height||!Array.isArray(boxes)||!boxes.length)return false;
  backup=host.getImageData(0,0,width,height);
  if(current()!==true||prepared.current()!==true||verify()!==true)return false;
  changed=true;host.putImageData(imageData,x,y);
  if(current()!==true||!verify()||!ledger.accept(backup.data,host.getImageData(0,0,width,height).data,boxes))return false;
  changed=false;return true;
 }catch{return false;}finally{if(changed&&backup)try{host.putImageData(backup,0,0);}catch{/* final strict ledger seal will refuse the frame */}}
}
