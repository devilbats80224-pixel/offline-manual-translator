// Local native multiline preview. Exact original SHOW paint only; the
// candidate is cropped to the selected owner and never constitutes PDF Save.
import {captureBoundedNativeLogicalOmissionTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {bindRecoveredNativeDisplayShows} from './native-recovered-display-binding.mjs';
import {bindAdaptiveGroupedAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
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
export function mergeMountedNativeMultilinePixels({mounted,localOriginal,clean,host,width:w,height:h,supports,minInk=12}={}){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||![mounted,localOriginal,clean,host].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||!Array.isArray(supports)||!supports.length||supports.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[2]<=q[0]||q[3]<=q[1]))return null;
 const samePixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
 const neutral=(p,k)=>p[k+3]===255&&Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2])<=12;
 const counts=supports.map(()=>({local:0,mounted:0,dark:0})),pixels=host.slice();let changed=0,x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=(y*w+x)*4,found=supports.flatMap((q,i)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]?[i]:[]),localDelta=!samePixel(localOriginal,clean,k);
  if(localDelta){if(found.length!==1||!white(clean,k)||!neutral(localOriginal,k))return null;counts[found[0]].local++;}
  if(!found.length||white(mounted,k))continue;
  if(found.length!==1||!white(clean,k)||!neutral(mounted,k)||!samePixel(mounted,host,k))return null;
  const c=counts[found[0]];c.mounted++;if(Math.max(mounted[k],mounted[k+1],mounted[k+2])<128)c.dark++;
  pixels.set([255,255,255,255],k);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
 }
 return counts.every(c=>c.local>=minInk&&c.mounted>=minInk&&c.dark>=Math.min(4,minInk))?{pixels,changed,box:[x0,y0,x1,y1]}:null;
}
// Current BODY reading only, not a source/paint/Save proof. This captures
// the exact row even if carry/primary bookkeeping left unit.tr unset.
export function captureCurrentLocalMultilineReadings({section,body,current,blocked=()=>false,readPrimary=()=>null}={}){
 if(!section?.units||!Array.isArray(body?.lines)||!Array.isArray(body?.result)||typeof current!=='function'||!current())return [];
 const units=section.units,lines=body.lines,results=body.result,unresolved=body.unresolved,rows=[];
 for(const [ordinal,unit] of units.entries()){
  const source=unit.orig,target=results[ordinal],nativeTarget=unit.tr;
  if(!Array.isArray(unit.boxes)||unit.boxes.length<2||typeof source!=='string'||unit.text!==source||lines[ordinal]!==source||typeof target!=='string'||target===source||!/\p{Script=Han}/u.test(target)||unresolved?.[ordinal]===true||nativeTarget!=null&&nativeTarget!==target||!/\b(?:safety|PPE|ensure|caution)\b/iu.test(source)||blocked(unit))continue;
  // The current primary-only reading records source/target identity rather
  // than native paint authority. A complete nonliteral source-only marker
  // may enter this verified preview list without mutating unit.tr. Other
  // markers (native-only, literal, changed target, unresolved) stay held.
  const marker=readPrimary(unit);
  if(marker&&(nativeTarget!==null||marker.primaryOnly!==true||marker.nativeOnly===true||marker.literal!==false||marker.sourceOnly!==true||marker.review!==true||marker.paintAuthority!==false||marker.ownerApproved!==false||marker.text!==target||marker.sourceSHA!==boundedSourceSHA256(source)||marker.targetSHA!==boundedSourceSHA256(target)))continue;
  let active=true;const live=()=>{try{return active=active&&current()&&section.units===units&&units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===nativeTarget&&body.lines===lines&&body.result===results&&body.unresolved===unresolved&&lines[ordinal]===source&&results[ordinal]===target&&unresolved?.[ordinal]!==true&&readPrimary(unit)===marker&&!blocked(unit);}catch{return active=false;}};
  if(live())rows.push(Object.freeze({ordinal,unit,source,target,current:live,...(marker?{primaryReading:marker}:{})}));
 }
 return Object.freeze(rows);
}
export async function prepareNativeLocalMultilinePreview({unit,committedTarget=unit?.tr,source,edition,page,list,OPS,before,target,viewport,current,createCanvas,onStage,context={maintenanceContext:true}}={}){
 const made=[],note=p=>{try{onStage?.("local-multiline-"+p);}catch{}},hold=p=>{note(p+"-held");return null;};try{
  note("begin");
  const orig=unit?.orig,translated=committedTarget,boxes=unit?.boxes;
  if(!current()||page.rotate!==0||!source||!/^[a-f0-9]{64}$/u.test(edition)||typeof orig!=='string'||typeof translated!=='string'||orig===translated||!/[\p{Script=Han}]/u.test(translated)||!Array.isArray(boxes)||boxes.length<2||boxes.length>6||boxes.some(b=>b.noOverlay||!b.text||b.h<6||b.h>20)||boxes.map(b=>b.text).join(' ')!==orig||!printedNumericInvariant(orig,translated).exact||translationIssues(orig,translated,context.maintenanceContext).length||!admitsDomainSentence(orig,translated,context)||!conditionScreen(orig,translated)||!exactBrandOrder(orig,translated)||!acceptsApprovedEtchText(orig,translated)||!acceptsApprovedBrandText(orig,translated,context))return hold("semantic");
  // Ordinary all-black prose safety/operational wording, not heading, table,
  // diagram, overlapping original glyphs or arbitrary colored authored art.
  if(!/\b(?:safety|PPE|ensure|caution)\b/iu.test(orig)||before===target.canvas||before.width!==target.canvas.width||before.height!==target.canvas.height||viewport.scale>1.8||viewport.rotation!==0)return hold("viewport");
  const raw=await page.getTextContent(),items=raw.items,trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!trace||trace.modes.length||!current())return hold("trace");
  const scopes=boxes.map(scope),groups=[],selectedRaw=[],allShows=[];
  for(const [i,b] of boxes.entries()){
   const found=items.flatMap((v,n)=>v.str?.trim()===b.text.trim()&&v.transform?.length===6&&Math.abs(v.transform[4]-b.x)<.05&&Math.abs(v.transform[5]-b.y)<.05&&Math.abs(v.width-b.w)<.05&&Math.abs(v.height-b.h)<.05?[n]:[]);
   if(found.length!==1||selectedRaw.includes(found[0]))return hold("raw-line");
   const match=matchBoundedNativeLineShows(trace.out,scopes[i],b.text,{microIdentity:true});if(match?.length!==1)return hold("show-match");
   const shows=match[0].map(n=>trace.out[n]);if(shows.some(s=>!s.eligible)||shows.map(s=>s.text).join('').trim()!==b.text.trim())return hold("show-identity");
   groups.push(shows.map(s=>s.i));allShows.push(...shows);selectedRaw.push(found[0]);
  }
  const ids=groups.flat();if(ids.some((v,i)=>i&&v<=ids[i-1]))return null;
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:ids,view:viewport.viewBox});if(!marks||marks.length)return hold("marks");
  const annotations=await page.getAnnotations(),links=capturePassivePreviewLinkScopes(annotations,viewport.viewBox);
  const native=atomicSourceProtectedGeometry(raw,new Set(selectedRaw),list,viewport.viewBox,OPS,{fillGeometry:true,records:true,retainOrthogonalVectorText:true}),raster=rasterBounds(list,OPS);
  const area=[Math.min(...scopes.map(q=>q[0]))-2,Math.min(...scopes.map(q=>q[1]))-2,Math.max(...scopes.map(q=>q[2]))+2,Math.max(...scopes.map(q=>q[3]))+2];
  if(!native||!links?.current()||!links.disjoint([area])||[...native.map(q=>q.scope),...raster].some(q=>overlap(q,area))||!current())return hold("foreign-geometry");
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:page.pageNumber,page,list,OPS,indices:ids,adaptiveDecorationResources:raster.length>0,current});
  if(!authored||authored.roles.length!==ids.length||authored.roles.some((r,i)=>r.index!==ids[i]||r.ink!=='#000000'||r.bold||r.italic)||!current())return hold('authored-roles');
  for(const [i,g] of groups.entries())if(g.some(n=>authored.roles.find(r=>r.index===n)?.renderedFont!==items[selectedRaw[i]].fontName))return hold('authored-alias');
  const [l0,t0]=viewport.convertToViewportPoint(area[0],area[3]),[r0,b0]=viewport.convertToViewportPoint(area[2],area[1]),L=Math.floor(l0),T=Math.floor(t0),R=Math.ceil(r0),B=Math.ceil(b0),w=R-L,h=B-T;
  if(L<0||T<0||R>before.width||B>before.height||w<20||h<12||w*h>90000||h>160||allShows.some(s=>s.bounds[0]<area[0]||s.bounds[1]<area[1]||s.bounds[2]>area[2]||s.bounds[3]>area[3]))return hold("crop-geometry");
  const make=()=>{const c=createCanvas(w,h);if(!c||c===before||c===target.canvas||c.width!==w||c.height!==h)throw Error('canvas');made.push(c);return c;};
  const read=ctx=>ctx.getImageData(L,T,w,h),originalCtx=before.getContext('2d'),snapshot=read(originalCtx),attrs=originalCtx.getContextAttributes?.(),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);
  if(!hashes)return null;
  const plane=async omit=>{
   const c=make(),g=c.getContext('2d',{alpha:attrs?.alpha??true,colorSpace:attrs?.colorSpace??'srgb',willReadFrequently:true});let binding=null,alpha=null,valid=true;
   const filter=(i,actual)=>{if(!binding){binding=bindRecoveredNativeDisplayShows({sourceList:list,displayList:actual,ops:OPS,groups,hashes});alpha=binding&&bindAdaptiveGroupedAlphaPaintFilter(binding.groups,binding.count,OPS.showText,g);}if(!binding?.sameList(actual)||!alpha){valid=false;return false;}return alpha.filter(i,actual);};
   try{await page.render({canvas:c,viewport,transform:[1,0,0,1,-L,-T],background:'white',...(omit?{operationsFilter:filter}:{})}).promise;}finally{alpha?.restore();}
   if(!current()||omit&&(!valid||!binding?.current()||!alpha?.complete()))return null;return g.getImageData(0,0,w,h).data;
  };
  const old=await plane(false);if(!old||!current())return hold('local-original');
  const clean=await plane(true);if(!clean||!current()||!eq(read(originalCtx).data,snapshot.data))return hold('local-clean');
  const supports=scopes.map(q=>{const [x,y]=viewport.convertToViewportPoint(q[0],q[3]),[X,Y]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.max(1,Math.floor(x)-L-1),Math.max(1,Math.floor(y)-T-1),Math.min(w-1,Math.ceil(X)-L+1),Math.min(h-1,Math.ceil(Y)-T+1)];});
  // If one-pixel quantization halos touch between adjacent lines, split only
  // the shared blank gap at its midpoint. Both original rows remain owned.
  for(let i=1;i<supports.length;i++)if(supports[i-1][3]>supports[i][1]){const y=Math.floor((supports[i-1][3]+supports[i][1])/2);supports[i-1][3]=supports[i][1]=y;}
  const host=read(target),merged=mergeMountedNativeMultilinePixels({mounted:snapshot.data,localOriginal:old,clean,host:host.data,width:w,height:h,supports});if(!merged||merged.changed<30)return hold('mounted-source');
  note(eq(old,snapshot.data)?'source-exact':'mounted-source-current');
  const c=make(),g=c.getContext('2d');const font=size=>size+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  let size=0,lines=null;
  for(const q of [1,.95,.9,.85,.8]){size=Math.min(...boxes.map(b=>b.h))*viewport.scale*q;g.font=font(size);lines=fitNativeLocalLines(translated,boxes.map(b=>b.w*viewport.scale-2),x=>g.measureText(x).width);if(lines)break;}
  if(!lines||!current())return hold('target-fit');
  g.font=font(size);g.fillStyle='#000';g.textAlign='left';g.textBaseline='alphabetic';
  for(const [i,line] of lines.entries()){const [x,y]=viewport.convertToViewportPoint(boxes[i].x,boxes[i].y);g.fillText(line,x-L,y-T);}
  const glyphs=g.getImageData(0,0,w,h).data,rendered=merged.pixels.slice();let ink=0,x0=w,y0=h,x1=0,y1=0;
  for(let k=0;k<rendered.length;k+=4){const a=glyphs[k+3];if(!a)continue;const x=(k/4)%w,y=Math.floor(k/4/w);if(x<1||y<1||x>=w-1||y>=h-1||glyphs[k]||glyphs[k+1]||glyphs[k+2]||!white(clean,k)||!white(merged.pixels,k))return hold('target-backing');rendered[k]=rendered[k+1]=rendered[k+2]=255-a;ink++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);}
  if(ink<30||!current()||!eq(read(target).data,host.data))return hold('host-current');
  const imageData=target.createImageData(w,h);imageData.data.set(rendered);
  const boxesOut=[merged.box,[x0,y0,x1,y1]].map(q=>[L+q[0],T+q[1],L+q[2],T+q[3]]),bounds=boxesOut.map(q=>{const [x,y]=viewport.convertToPdfPoint(q[0],q[3]),[X,Y]=viewport.convertToPdfPoint(q[2],q[1]);return [x,y,X,Y];});
  note('prepared');return {imageData,x:L,y:T,boxes:boxesOut,bounds,current,sourceLines:boxes.length,targetLines:lines.length};
 }catch{return hold('exception');}finally{for(const c of made)c.width=c.height=0;}
}
