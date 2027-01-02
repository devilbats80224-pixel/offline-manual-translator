import {boundedSourceSHA256,exactSourceSHA256} from './bounded-source-sha.mjs';
import {captureOrdinaryUnpaintedLinkSource,capturePassivePreviewLinkScopes} from './passive-preview-link-scope.mjs';
import {currentGraphicContextCropMembers,takeNativeOverlapProjection,currentNativeOverlapProjection} from './ocr-coverage.mjs';
// This is a source census, not a claim that vector paint is text, or that OCR
// returning zero/only one label proves visual source completeness.
const vectorPaintNames=['fill','eoFill','stroke','closeStroke','fillStroke','eoFillStroke','closeFillStroke','closeEOFillStroke','shadingFill','paintSolidColorImageMask'];
const rasterPaintNames=['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'];
const boxOK=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
// Native source graph excludes mutable translated output; includes grouped
// runs/boxes, page geometry, source-only recovery markers, and physical order.
// Array methods skip holes; sparse or accessor-backed data is not a source
// graph. Only dense own data elements are accepted.
export function denseOwnDataArray(value){
 if(!Array.isArray(value))return false;
 for(let i=0;i<value.length;i++){
  const d=Object.getOwnPropertyDescriptor(value,String(i));if(!d||!Object.hasOwn(d,'value'))return false;
 }
 return true;
}
const ownString=(value,key)=>{const d=value&&Object.getOwnPropertyDescriptor(value,key);return !!d&&Object.hasOwn(d,'value')&&typeof d.value==='string'&&!!d.value.trim();};
export const validNativeSource=(native,requireOriginal=false)=>denseOwnDataArray(native?.units)&&native.units.every(u=>ownString(u,'text')&&(!requireOriginal||ownString(u,'orig')&&u.orig===u.text)&&
 (u.boxes===undefined||denseOwnDataArray(u.boxes))&&(u.styleRuns===undefined||denseOwnDataArray(u.styleRuns)));
const sourceUnit=u=>[u.text,u.orig,u.x,u.y,u.w,u.h,u.noOverlay,u.styleRuns,u.proof,u.recoveredBom,u.recoveredSupply,u.exactBathPlacement,
 Array.isArray(u.boxes)?u.boxes.map(b=>[b.text,b.orig,b.x,b.y,b.w,b.h,b.noOverlay,b.styleRuns,b.proof]):null];
export function nativeSourceGraph(native){
 const v=native?.view;
 return [native?.p,native?.label,v?[v.width,v.height,v.rotation,v.transform,v.viewBox]:null,native?.units?.map(sourceUnit)];
}
export function graphicSourceBinding(section,inventory){
 if(!validNativeSource(section,true))return null;
 return Object.freeze({section,units:Object.freeze(section.units.slice()),graph:JSON.stringify(nativeSourceGraph(section)),inventory});
}
export function currentGraphicInventory(binding,section){
 try{return binding?.section===section&&validNativeSource(section,true)&&section.units.length===binding.units.length&&binding.units.every((u,i)=>section.units[i]===u)&&
  JSON.stringify(nativeSourceGraph(section))===binding.graph?binding.inventory:undefined;}catch{return undefined;}
}
// A direct PDF may paint native text underlines as vector fills. Treating
// every such fill as an independent graphic forces whole-page OCR over
// already extracted native text. Only an exact simple direct text stream
// plus uniquely associated horizontal rectangle decorations can avoid that
// scan. The original vector paint is still present in the source inventory.
// No source text, geometry, translation or physical-paint grant is emitted.
function nativeUnderlineOnlyCount(list,ops,nativePage){
 try{
  const {items,viewBox,rotation}=nativePage??{};
  if(rotation!==0||!boxOK(viewBox)||!denseOwnDataArray(items)||!items.length||
     !denseOwnDataArray(list?.fnArray)||!denseOwnDataArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||
     list.fnArray.length>100000||items.length>10000||![ops.beginText,ops.endText,ops.showText,ops.constructPath,ops.fill,ops.eoFill].every(Number.isInteger))return 0;
  const data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
  const simple=new Set(['beginText','endText','showText','setFont','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','moveText','setLeadingMoveText','setLeading','nextLine','setHScale','setTextRise','beginMarkedContent','beginMarkedContentProps','endMarkedContent','dependency','constructPath'].map(k=>ops[k]).filter(Number.isInteger));
  const bad=s=>[...s].some(c=>!(/\s/u.test(c))&&/[\uFFFD\p{Co}\p{Cc}\p{Cf}\p{Cs}]/u.test(c)),normalized=s=>s.replace(/\s/gu,'');
  const native=[],text=[];
  for(const item of items){
   const str=data(item,'str');if(typeof str!=='string'||bad(str))return 0;text.push(str);if(!str.trim())continue;
   const m=data(item,'transform'),w=data(item,'width'),h=data(item,'height');
   if(data(item,'dir')!=='ltr'||!denseOwnDataArray(m)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[1]!==0||m[2]!==0||m[3]<=0||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return 0;
   const envelope=[m[4],m[5]-h*.23,m[4]+w,m[5]+h];if(!boxOK(envelope)||envelope[0]<viewBox[0]||envelope[1]<viewBox[1]||envelope[2]>viewBox[2]||envelope[3]>viewBox[3])return 0;
   native.push({x:m[4],y:m[5],w,h});
  }
  const typed=a=>a instanceof Float32Array&&Object.getPrototypeOf(a)===Float32Array.prototype&&a.buffer instanceof ArrayBuffer&&a.buffer.resizable!==true&&!['buffer','byteOffset','byteLength','length','constructor','slice'].some(k=>Object.hasOwn(a,k));
  const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
  const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
  const stream=[],marks=[];let inText=false,glyphs=0,markedDepth=0;
  for(const [i,op] of list.fnArray.entries()){
   if(!simple.has(op))return 0;
   if(op===ops.beginText){if(inText)return 0;inText=true;continue;}
   if(op===ops.endText){if(!inText)return 0;inText=false;continue;}
   if(op===ops.beginMarkedContent||op===ops.beginMarkedContentProps){markedDepth++;continue;}
   if(op===ops.endMarkedContent){if(markedDepth<1)return 0;markedDepth--;continue;}
   const args=list.argsArray[i];
   // PDF.js normalizes authored fill colour to one exact RGB literal. A
   // colour switch changes the existing native ink style, not its geometry
   // or source ownership. All subsequent SHOW/rectangle checks still apply.
   if(op===ops.setFillRGBColor){if(!denseOwnDataArray(args)||args.length!==1||typeof args[0]!=='string'||!/^#[0-9a-f]{6}$/iu.test(args[0]))return 0;continue;}
   if(op===ops.showText){
    if(!inText||!denseOwnDataArray(args)||args.length!==1||!denseOwnDataArray(args[0]))return 0;
    for(const glyph of args[0]){
     if(typeof glyph==='number'){if(!Number.isFinite(glyph))return 0;continue;}
     const unicode=data(glyph,'unicode');if(typeof unicode!=='string'||!unicode||bad(unicode)||++glyphs>100000)return 0;
     stream.push(unicode);
    }continue;
   }
   if(op!==ops.constructPath)continue;
   if(inText||!denseOwnDataArray(args)||args.length!==3||![ops.fill,ops.eoFill].includes(args[0])||
      !denseOwnDataArray(args[1])||args[1].length!==1||!typed(args[1][0])||args[1][0].length!==13||!typed(args[2])||args[2].length!==4)return 0;
   const path=Array.from(args[1][0]),r=Array.from(args[2]);
   if(!path.every(Number.isFinite)||path[0]!==0||path[3]!==1||path[6]!==1||path[9]!==1||path[12]!==4||!boxOK(r)||
      r[0]<viewBox[0]||r[1]<viewBox[1]||r[2]>viewBox[2]||r[3]>viewBox[3])return 0;
   const points=[[path[1],path[2]],[path[4],path[5]],[path[7],path[8]],[path[10],path[11]]],corners=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];
   if(!corners.some((_,start)=>[1,-1].some(dir=>points.every((q,k)=>same(q,corners[(start+dir*k+4)%4])))))return 0;
   const wide=r[2]-r[0],thin=r[3]-r[1];if(wide<10*thin||marks.some(q=>overlap(q,r)))return 0;
   // The authored rectangle is entirely within the horizontal span of
   // one real native run, below its baseline, well inside the typography
   // band. A separate outlined glyph/bar/foreign vector stays on OCR.
   const hits=native.filter(u=>overlap(r,[u.x,u.y-u.h*.23,u.x+u.w,u.y+u.h]));
   const own=hits.filter(u=>{const eps=Math.min(.25,u.h*.02);return r[0]>=u.x-eps&&r[2]<=u.x+u.w+eps&&r[3]<=u.y-u.h*.03&&r[1]>=u.y-u.h*.23&&thin<=u.h*.15;});
   if(hits.length!==1||own.length!==1)return 0;marks.push(r);
  }
  if(inText||markedDepth!==0||!marks.length||!native.length||!glyphs)return 0;
  const source=normalized(stream.join('')),extracted=normalized(text.join(''));
  return source&&source===extracted?marks.length:0;
 }catch{return 0;}
}
// An ordinary report can have every word in native SHOWs and only
// rectangular table rules/clip paths in its vector layer. Recognize only
// complete exact native text plus a connected axis-aligned grid, never
// arbitrary vector silhouettes (including outlined glyphs).
function nativeRectilinearTableCount(list,ops,nativePage){
 try{
  const {items,viewBox,rotation}=nativePage??{};if(rotation!==0||!boxOK(viewBox)||!denseOwnDataArray(items)||!items.length||!denseOwnDataArray(list.fnArray)||!denseOwnDataArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>100000)return 0;
  const data=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;},bad=s=>[...s].some(c=>!(/\s/u.test(c))&&/[\uFFFD\p{Co}\p{Cc}\p{Cf}\p{Cs}]/u.test(c)),norm=s=>s.replace(/\s/gu,'');
  const text=[],native=[];for(const it of items){const str=data(it,'str');if(typeof str!=='string'||bad(str))return 0;text.push(str);if(!str.trim())continue;const m=data(it,'transform'),w=data(it,'width'),h=data(it,'height');if(!denseOwnDataArray(m)||m.length!==6||!m.every(Number.isFinite)||m[0]<=0||m[3]<=0||m[1]!==0||m[2]!==0||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return 0;native.push({x:m[4],y:m[5],w,h});}
  if(native.length<4)return 0;const sizes=native.map(x=>x.h).sort((a,b)=>a-b),typical=sizes[Math.floor(sizes.length/2)];
  const simple=new Set(['save','restore','transform','setFillRGBColor','setStrokeRGBColor','setLineWidth','setMiterLimit','setLineCap','setLineJoin','clip','eoClip','beginText','endText','showText','setFont','setTextMatrix','setCharSpacing','setWordSpacing','moveText','setLeadingMoveText','setLeading','nextLine','setHScale','setTextRise','beginMarkedContent','beginMarkedContentProps','endMarkedContent','dependency','constructPath'].map(k=>ops[k]).filter(Number.isInteger));
  const typed=a=>a instanceof Float32Array&&Object.getPrototypeOf(a)===Float32Array.prototype&&a.buffer instanceof ArrayBuffer&&a.buffer.resizable!==true;
  const eq=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];let matrix=[1,1,0,0],lineWidth=1,inText=false,marked=0,implicitFill=false;const stack=[],stream=[],fills=[],frames=[],dividers=[];
  for(const [i,op]of list.fnArray.entries()){
   if(!simple.has(op))return 0;const args=list.argsArray[i];
   if(op===ops.save){stack.push({matrix:matrix.slice(),lineWidth});continue;}if(op===ops.restore){if(!stack.length)return 0;const state=stack.pop();matrix=state.matrix;lineWidth=state.lineWidth;continue;}
   if(op===ops.setLineWidth){if(!denseOwnDataArray(args)||args.length!==1||!Number.isFinite(args[0])||args[0]<0)return 0;lineWidth=args[0];continue;}
   if(op===ops.transform){if(!denseOwnDataArray(args)||args.length!==6||!args.every(Number.isFinite)||args[0]<=0||args[3]<=0||args[1]!==0||args[2]!==0)return 0;matrix=[matrix[0]*args[0],matrix[1]*args[3],matrix[2]+matrix[0]*args[4],matrix[3]+matrix[1]*args[5]];continue;}
   if(op===ops.beginText){if(inText)return 0;inText=true;continue;}if(op===ops.endText){if(!inText)return 0;inText=false;continue;}
   if(op===ops.beginMarkedContent||op===ops.beginMarkedContentProps){marked++;continue;}if(op===ops.endMarkedContent){if(marked<1)return 0;marked--;continue;}
   if(op===ops.showText){if(!inText||!denseOwnDataArray(args)||args.length!==1||!denseOwnDataArray(args[0]))return 0;for(const g of args[0]){if(typeof g==='number'){if(!Number.isFinite(g))return 0;continue;}const v=data(g,'unicode');if(!v||typeof v!=='string'||bad(v))return 0;stream.push(v);}continue;}
   if(op!==ops.constructPath)continue;
   if(inText||!denseOwnDataArray(args)||args.length!==3||![ops.fill,ops.eoFill,ops.stroke,ops.closeStroke,ops.endPath].includes(args[0])||!denseOwnDataArray(args[1])||args[1].length!==1||!typed(args[1][0])||!typed(args[2])||args[2].length!==4)return 0;
   const v=Array.from(args[1][0]),r=Array.from(args[2]);if(!v.every(Number.isFinite)||!r.every(Number.isFinite))return 0;
   // A true thin horizontal page rule is a two-point native stroke, not a
   // glyph outline. Admit only the exact straight path and matching bbox;
   // its transformed footprint must be separate from all native text.
   if(args[0]===ops.stroke&&v.length===6){
    if(v[0]!==0||v[3]!==1||v[1]>=v[4]||v[2]!==v[5]||!eq(r,[v[1],v[2],v[4],v[5]]))return 0;
    const half=lineWidth*matrix[1]/2,x0=v[1]*matrix[0]+matrix[2],x1=v[4]*matrix[0]+matrix[2],y=v[2]*matrix[1]+matrix[3];
    const q=[x0,y-half,x1,y+half];if(half<=0||half*2>typical*.25||x1-x0<(viewBox[2]-viewBox[0])*.55||!boxOK(q)||q[0]<viewBox[0]||q[1]<viewBox[1]||q[2]>viewBox[2]||q[3]>viewBox[3]||native.some(u=>overlap(q,[u.x,u.y-u.h*.23,u.x+u.w,u.y+u.h])))return 0;dividers.push(q);continue;
   }
   // PDF fill implicitly closes a four-corner rectangle. Only the mixed
   // underline/divider route below may use that representation.
   const implicit=v.length===12&&[ops.fill,ops.eoFill].includes(args[0]);if(implicit)implicitFill=true;
   if(!(implicit||v.length===13&&v[12]===4)||v[0]!==0||v[3]!==1||v[6]!==1||v[9]!==1||!boxOK(r))return 0;
   const pts=[[v[1],v[2]],[v[4],v[5]],[v[7],v[8]],[v[10],v[11]]],corners=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];if(!corners.some((_,j)=>[1,-1].some(dir=>pts.every((q,k)=>eq(q,corners[(j+dir*k+4)%4])))))return 0;
   if(args[0]===ops.endPath)continue;
   const q=[matrix[0]*r[0]+matrix[2],matrix[1]*r[1]+matrix[3],matrix[0]*r[2]+matrix[2],matrix[1]*r[3]+matrix[3]];if(!boxOK(q)||q[0]<viewBox[0]-.001||q[1]<viewBox[1]-.001||q[2]>viewBox[2]+.001||q[3]>viewBox[3]+.001)return 0;
   const w=q[2]-q[0],h=q[3]-q[1];
   if(args[0]===ops.stroke||args[0]===ops.closeStroke){if(w<typical*4||h<typical||!native.some(u=>u.x>=q[0]&&u.x+u.w<=q[2]+.5&&u.y>=q[1]&&u.y+u.h<=q[3]+.5))return 0;frames.push(q);continue;}
   if(Math.min(w,h)>typical*.5)return 0;fills.push(q);
  }
  if(stack.length||inText||marked||!norm(stream.join(''))||norm(stream.join(''))!==norm(text.join(''))||!fills.length)return 0;
  if(dividers.length){
   // Mixed rules/underlines: every fill must be a native text underline,
   // and all long rules stay separate. No grids, arbitrary graphic shapes,
   // diagonal strokes or unbound native text can enter this branch.
   if(frames.length||dividers.length<2||dividers.length>8||fills.length>64||dividers.some((q,i)=>dividers.slice(i+1).some(r=>Math.abs((q[1]+q[3])-(r[1]+r[3]))/2<typical)))return 0;
   for(const q of fills){const thin=q[3]-q[1],hits=native.filter(u=>overlap(q,[u.x,u.y-u.h*.23,u.x+u.w,u.y+u.h]));const owned=hits.filter(u=>{const eps=Math.min(.25,u.h*.02);return q[0]>=u.x-eps&&q[2]<=u.x+u.w+eps&&q[3]<=u.y-u.h*.03&&q[1]>=u.y-u.h*.23&&thin<=u.h*.15;});if(q[2]-q[0]<10*thin||owned.length!==1||hits.some(u=>u!==owned[0]&&!(u.y<owned[0].y&&q[1]>=u.y+u.h*.9&&q[3]<=u.y+u.h+.001)))return 0;}
   return fills.length+dividers.length;
  }
  if(implicitFill)return 0;
  // A directly authored hairline divider can be assembled from the long
  // background rectangle plus several seam/corner fills. It is one visual
  // rule, not independently readable glyphs. Require all actual vector
  // fills inside a single very thin full-width envelope with a long base.
  const envelope=[Math.min(...fills.map(q=>q[0])),Math.min(...fills.map(q=>q[1])),Math.max(...fills.map(q=>q[2])),Math.max(...fills.map(q=>q[3]))],wide=envelope[2]-envelope[0],tall=envelope[3]-envelope[1];
  if(!frames.length&&wide>=(viewBox[2]-viewBox[0])*.55&&tall<=typical*.35&&fills.some(q=>q.every((v,i)=>Math.abs(v-envelope[i])<.001))&&fills.filter(q=>q[2]-q[0]>=wide*.95&&q[3]-q[1]<=typical*.25).length>=2)return fills.length;
  if(fills.length<6)return 0;
  const touch=(a,b)=>a[0]<=b[2]+.001&&b[0]<=a[2]+.001&&a[1]<=b[3]+.001&&b[1]<=a[3]+.001;
  const pending=new Set(fills.map((_,i)=>i));while(pending.size){const start=pending.values().next().value,pool=[start];pending.delete(start);for(let i=0;i<pool.length;i++)for(const j of [...pending])if(touch(fills[pool[i]],fills[j])){pending.delete(j);pool.push(j);}
   const group=pool.map(i=>fills[i]),horizontal=group.filter(q=>q[2]-q[0]>=typical*3&&q[2]-q[0]>=10*(q[3]-q[1])),vertical=group.filter(q=>q[3]-q[1]>=typical&&q[3]-q[1]>=4*(q[2]-q[0]));
   if(horizontal.length<2||vertical.length<2)return 0;
  }
  return fills.length+frames.length;
 }catch{return 0;}
}
// Compact actual operator/source fingerprint only for zero-raster source
// candidates. A copied inventory cannot supply this independent provenance.
// Actual ordinary source-only annotation census, independent of whether
// the page also contains a raster. Only non-painted passive navigation is
// covered; a comment, form, appearance or unknown action cannot be treated
// as no independent graphic text. The actual upload already supplies the
// raw items, operator list and annotations, so there is no second read.
const ordinaryGraphicLinkSources=new WeakMap();
// Independently reviewed original F4 URI links; exact original object,
// destination digest and geometry only. No text owner or native Save grant.
const reviewedPassiveOriginalLinks=new Map([['8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869:5',[["23R",[199.26,495.876,247.218,510.768],"ca5996f419714104cd1c3c68271de36535ca49a1571aacdf2a2ec3edc40039eb"],["24R",[204.72,109.236,252.753,124.128],"ca5996f419714104cd1c3c68271de36535ca49a1571aacdf2a2ec3edc40039eb"],["25R",[491.04,321.806,537.005,333.9],"ca5996f419714104cd1c3c68271de36535ca49a1571aacdf2a2ec3edc40039eb"],["26R",[389.04,187.745,442.861,204.306],"2ee81ca9e785cad07a1650bbe1dd4855a4597ab4d0005f661da5b50035fe77e1"],["27R",[153.0,171.965,232.836,188.526],"2ee81ca9e785cad07a1650bbe1dd4855a4597ab4d0005f661da5b50035fe77e1"],["28R",[264.72,171.965,451.395,188.526],"0583330d8f7e0dd6b2fa2938645e6bb8f543f24bb3a656be08b595f9d0a611fc"]]]]);
// Current independently read Fo13 p3 original passive header link.
reviewedPassiveOriginalLinks.set('fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899:3',[['78R',[38.25,760.201,169.371,774],'d994fdbfa5a098beb4ecc326a98dfa2a236e190d2f25a0081722603849a8bf5d',0]]);
const originalAnnotationCandidates=new WeakMap();
export function matchReviewedOriginalPassiveLinks(annotations,page,expected){
 try{
  if(!Array.isArray(annotations)||!Array.isArray(expected)||annotations.length!==expected.length||!expected.length||!boxOK(page))return null;
  const near=(a,b)=>boxOK(a)&&a.every((x,i)=>x===b[i]||Math.fround(x)===Math.fround(b[i]));
  const project=()=>{const seen=new Set(),rows=[];for(const a of annotations){
   const pin=expected.find(r=>r[0]===a?.id);if(!pin||seen.has(a.id)||a.annotationFlags!==(pin[3]??4)||a.annotationType!==2||a.subtype!=='Link'||a.hasAppearance!==false||a.hasOwnCanvas!==false||a.isEditable!==false||a.rotation!==0||a.oc!==undefined||a.action!==undefined||a.actions!==undefined||a.dest!==undefined||a.contentsObj?.str||a.titleObj?.str||a.borderStyle?.width!==0||!near(a.rect,pin[1])||a.rect[0]<page[0]||a.rect[1]<page[1]||a.rect[2]>page[2]||a.rect[3]>page[3]||typeof a.url!=='string'||typeof a.unsafeUrl!=='string'||boundedSourceSHA256(a.unsafeUrl)!==pin[2])return null;
   const u=new URL(a.url),raw=new URL(a.unsafeUrl);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname||u.href!==raw.href)return null;
   seen.add(a.id);rows.push([a.id,a.rect.slice(),a.url,a.unsafeUrl]);
  }return JSON.stringify(rows);};
  const refs=annotations.slice(),stamp=project();if(!stamp)return null;
  let valid=true;const current=()=>{try{return valid=valid&&refs.every((a,i)=>annotations[i]===a)&&annotations.length===refs.length&&project()===stamp;}catch{return valid=false;}};
  return current()?Object.freeze({linkCount:refs.length,current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
export function readExactReviewedOriginalPassiveLinkSource(inventory,edition,page){
 const source=originalAnnotationCandidates.get(inventory),pin=reviewedPassiveOriginalLinks.get(edition+':'+page);if(!pin||!source?.current())return null;
 const proof=matchReviewedOriginalPassiveLinks(source.annotations,source.page,pin);if(!proof)return null;
 return Object.freeze({...proof,current:()=>source.current()&&proof.current()});
}
export function readOrdinaryGraphicLinkSource(inventory,edition,page){
 const p=ordinaryGraphicLinkSources.get(inventory);if(p?.current())return p;
 return readExactReviewedOriginalPassiveLinkSource(inventory,edition,page);
}
function bindOrdinaryGraphicLinkSource(inventory,list,ops,nativePage){
 try{
  const annotations=nativePage?.annotations,page=nativePage?.viewBox;
  if(inventory.annotation!==true||inventory.annotationUnknown||inventory.unboundRaster||nativePage?.rotation!==0||!Array.isArray(annotations)||annotations.length!==inventory.annotationCount||!annotations.length||list.fnArray.includes(ops.beginAnnotation))return null;
  const sourceRefs=annotations.slice();let sourceValid=true;
  originalAnnotationCandidates.set(inventory,{annotations,page,current:()=>{try{return sourceValid=sourceValid&&nativePage.annotations===annotations&&nativePage.viewBox===page&&annotations.length===sourceRefs.length&&sourceRefs.every((a,i)=>annotations[i]===a);}catch{return sourceValid=false;}}});
  const refs=annotations.slice(),plain=refs.filter(a=>a?.annotationFlags===0),printed=refs.filter(a=>a?.annotationFlags===4);
  const passiveDestination=a=>{
   if(a?.contentsObj?.str||a?.titleObj?.str||a?.action!==undefined||a?.actions!==undefined)return false;
   if(typeof a.url==='string'&&a.dest===undefined&&(a.unsafeUrl===undefined||a.unsafeUrl===a.url)){try{const u=new URL(a.url);return ['http:','https:'].includes(u.protocol)&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}}
   if(a.url!==undefined||a.unsafeUrl!==undefined)return false;
   if(typeof a.dest==='string')return a.dest.trim()===a.dest&&!!a.dest&&!/[\u0000-\u001f\u007f]/u.test(a.dest);
   return Array.isArray(a.dest)&&a.dest.length>=2&&Number.isSafeInteger(a.dest[0]?.num)&&a.dest[0].num>0&&Number.isSafeInteger(a.dest[0]?.gen)&&a.dest[0].gen>=0&&typeof a.dest[1]?.name==='string'&&['XYZ','Fit','FitH','FitV','FitR','FitB','FitBH','FitBV'].includes(a.dest[1].name)&&a.dest.slice(2).every(v=>v===null||Number.isFinite(v));
  };
  if(plain.length+printed.length!==refs.length||plain.some(a=>!passiveDestination(a)))return null;
  const passive=plain.length?capturePassivePreviewLinkScopes(plain,page):null,links=printed.length?captureOrdinaryUnpaintedLinkSource(printed,page,nativePage.items):null;
  if(plain.length&&!passive||printed.length&&!links)return null;
  let valid=true;const current=()=>{try{return valid=valid&&nativePage.annotations===annotations&&annotations.length===refs.length&&refs.every((a,i)=>annotations[i]===a)&&(!passive||passive.current())&&(!links||links.current());}catch{return valid=false;}};
  const p=Object.freeze({linkCount:refs.length,current,sourceOnly:true,paintAuthority:false,saveAuthority:false,...(!plain.length&&links?{linkSHA:links.linkSHA}:{})});if(!current())return null;ordinaryGraphicLinkSources.set(inventory,p);return p;
 }catch{return null;}
}
const zeroRasterVectorFingerprints=new WeakMap();
export function readZeroRasterVectorFingerprint(inventory){const p=zeroRasterVectorFingerprints.get(inventory);return p&&(!p.links||p.links.current())?p:null;}
function bindZeroRasterVectorFingerprint(inventory,list,ops,nativePage,sourceLinks){
 try{
  if(inventory.rasterCount!==0||inventory.annotationUnknown||inventory.unboundRaster||nativePage?.rotation!==0||!Array.isArray(nativePage.items)||!Array.isArray(list.argsArray)||list.fnArray.length!==list.argsArray.length)return;
  const links=inventory.annotation&&sourceLinks?.linkSHA?sourceLinks:null;
  if(inventory.annotation&&!links)return;
  const externalPaint=new Set(vectorPaintNames.map(n=>ops[n]).filter(Number.isInteger));
  if(list.fnArray.some(n=>externalPaint.has(n)))return;
  const paths=list.fnArray.flatMap((op,i)=>op===ops.constructPath?[{paint:list.argsArray[i]?.[0]??null,coords:Array.from(list.argsArray[i]?.[1]??[],x=>Array.from(x??[])),bounds:Array.from(list.argsArray[i]?.[2]??[])}]:[]);
  if(!paths.length||paths.some(p=>!Number.isSafeInteger(p.paint)||p.bounds.length!==4||!p.bounds.every(Number.isFinite)||!p.coords.length||p.coords.some(c=>!c.length||!c.every(Number.isFinite))))return;
  const raw=nativePage.items.filter(r=>typeof r.str==='string'&&r.str.trim()).map(r=>({text:r.str,transform:r.transform,width:r.width,height:r.height}));
  if(!raw.length||raw.some(r=>!Array.isArray(r.transform)||r.transform.length!==6||!r.transform.every(Number.isFinite)||!Number.isFinite(r.width)||!Number.isFinite(r.height)))return;
  const pathText=JSON.stringify(paths),pathSHA=boundedSourceSHA256(pathText),rawSourceSHA=boundedSourceSHA256(JSON.stringify(raw));
  // The existing bounded synchronous hash remains unchanged. Large exact
  // clip/path graphs can use an ordered, length-bound digest of chunks,
  // only alongside an independently reviewed catalogue entry for that graph.
  let pathChunkSHA=null;
  if(!pathSHA&&pathText.length<=32*65536){const chunks=[];for(let i=0;i<pathText.length;i+=65536){const chunk=pathText.slice(i,i+65536),sha=boundedSourceSHA256(chunk);if(!sha)return;chunks.push([chunk.length,sha]);}pathChunkSHA=boundedSourceSHA256(JSON.stringify(['ordered-vector-path-chunks-v1',pathText.length,chunks]));}
  if((pathSHA||pathChunkSHA)&&rawSourceSHA)zeroRasterVectorFingerprints.set(inventory,Object.freeze({pathSHA,...(pathChunkSHA?{pathChunkSHA}:{}),pathCount:paths.length,rawSourceSHA,...(links?{links}: {})}));
 }catch{/* Exact proof unavailable: retain original graphic review. */}
}
const nativeDecorationInventories=new WeakSet();
export function isNativeDecorationOnlyInventory(inventory){return nativeDecorationInventories.has(inventory);}
// Exact source-only mixed photo/vector closure, limited to independently
// inspected original p3/p4. Compute once during the existing PDF.js source
// extraction, not a second PDF parse or render. Opaque old frame bytes are
// neither required nor imported to the public product.
const reviewedMixedFo25Edition='b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3';
const mixedPhotoPathPins=new Map([[reviewedMixedFo25Edition+':3',[21,'d5ad509ec8ff2438f4e12fc4d7031406d186f03b91af47f20fae9383ace29bc2',4]],[reviewedMixedFo25Edition+':4',[24,'f156813057137af78d4dd2b3a8338934a3e6fc79eb1c1c4cbe154309b0529559',4]],[reviewedMixedFo25Edition+':6',[41,'bb392d9a627102f9ba3e83c3343ac44144d0654669f2bc726d1c861be6ad2dc0',3]],[reviewedMixedFo25Edition+':7',[27,'b914f7262cc75673ec430fdc3b2bd6b1f5d1312031861001446720e1feb31b62',4]],['9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784:5',[24,'0b7bc12576283a94e36d64551a0b798a2d3601f138e0501ce2658e7fcc58cfd7',4]]]);
const reviewedMixedPhotoPaths=new WeakMap();
export function readReviewedMixedPhotoPathFingerprint(inventory,edition,page){const p=reviewedMixedPhotoPaths.get(inventory);return p?.edition===edition&&p.page===page?p:null;}
function bindReviewedMixedPhotoPathFingerprint(inventory,list,ops,nativePage){
 try{
  const key=nativePage?.edition+':'+nativePage?.page;
  if(!mixedPhotoPathPins.has(key)||nativePage.rotation!==0||inventory.rasterCount!==mixedPhotoPathPins.get(key)?.[2]||!inventory.vector||inventory.annotation!==false||inventory.annotationCount!==0||inventory.annotationUnknown||inventory.unboundRaster)return;
  const names=Object.fromEntries(Object.entries(ops).map(([k,n])=>[n,k])),rows=[];let fill=null,stroke=null;
  for(const [i,n] of list.fnArray.entries()){const key=names[n],a=list.argsArray[i];if(key==='setFillRGBColor')fill=a;if(key==='setStrokeRGBColor')stroke=a;if(key==='constructPath'||vectorPaintNames.includes(key))rows.push({i,key,a,fill,stroke});}
  const [count,expected]=mixedPhotoPathPins.get(key),pathSHA=exactSourceSHA256(JSON.stringify(rows));
  if(rows.length!==count||pathSHA!==expected||rows.some(r=>r.key!=='constructPath'))return;
  reviewedMixedPhotoPaths.set(inventory,Object.freeze({edition:nativePage.edition,page:nativePage.page,pathCount:count,pathSHA,sourceOnly:true,paintAuthority:false,saveAuthority:false}));
 }catch{/* Incomplete source proof remains a normal graphic scan. */}
}
export function sourceGraphicInventory(operatorList,ops,raster,paintReceipts=[],annotationCount=null,nativePage=null){
 if(!Array.isArray(operatorList?.fnArray)||!Array.isArray(raster)||!raster.every(boxOK))throw new RangeError('Source graphic inventory not readable');
 const ids=new Set(vectorPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const vector=operatorList.fnArray.some((n,i)=>ids.has(n)||n===ops.constructPath&&ids.has(operatorList.argsArray?.[i]?.[0]));
 const annotationPaint=Number.isInteger(ops.beginAnnotation)&&operatorList.fnArray.includes(ops.beginAnnotation);
 const annotationUnknown=!Number.isSafeInteger(annotationCount)||annotationCount<0;
 const annotation=annotationPaint||!annotationUnknown&&annotationCount>0;
 const rasterIDs=new Set(rasterPaintNames.map(n=>ops[n]).filter(Number.isInteger));
 const indexes=operatorList.fnArray.flatMap((n,i)=>rasterIDs.has(n)?[i]:[]);
 const unique=new Map();for(const row of paintReceipts){if(unique.has(row.operatorIndex))throw new RangeError('Duplicate source paint receipt');unique.set(row.operatorIndex,row);}
 const unboundRaster=indexes.some(i=>{const p=unique.get(i);return !p||p.malformed!==false||!Number.isInteger(p.expected)||p.expected<1||p.expected!==p.bound;})||
 indexes.length!==unique.size||[...unique.values()].reduce((n,p)=>n+p.bound,0)!==raster.length;
 const tiny=raster.filter(([l,b,r,t])=>r-l<12||t-b<12).length;
 const nativeDecorationCount=vector&&!annotation&&!annotationUnknown&&!unboundRaster&&raster.length===0?(nativeUnderlineOnlyCount(operatorList,ops,nativePage)||nativeRectilinearTableCount(operatorList,ops,nativePage)):0;
 const inventory=Object.freeze({vector,annotation,annotationCount:annotationUnknown?null:annotationCount,annotationUnknown,rasterCount:raster.length,tiny,unboundRaster,...(nativeDecorationCount?{nativeDecorationCount}:{}),needsQuickScan:vector&&!nativeDecorationCount||annotation||annotationUnknown||unboundRaster||raster.length>0});
 if(nativeDecorationCount)nativeDecorationInventories.add(inventory);const sourceLinks=bindOrdinaryGraphicLinkSource(inventory,operatorList,ops,nativePage);bindZeroRasterVectorFingerprint(inventory,operatorList,ops,nativePage,sourceLinks);bindReviewedMixedPhotoPathFingerprint(inventory,operatorList,ops,nativePage);return inventory;
}
// Record the actual scan work and owner binding, not just recognized count.
// This is page-local metadata; exact named photo/wordmark closure is the
// existing separately verified reviewedFigurePlan route, never a caller's
// assertion that an OCR engine happened to return zero.
const intersects=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
const sourceWorkReceipts=new WeakMap();
export function sourceCoverageCensus(inventory,{regions,plans,completed,actualCompletedPlans,quickDone,labels,uncertainRows=0,groupContext=null,ownerContinuation,nativeOverlap=null}){
 if(![regions,plans,labels].every(Array.isArray)||!Number.isInteger(completed)||completed<0||completed>plans.length||typeof quickDone!=='boolean')throw new RangeError('Source scan receipt invalid');
 const made=actualCompletedPlans??plans.slice(0,completed);
 if(!Array.isArray(made)||made.length!==completed||new Set(made).size!==made.length||made.some(p=>!plans.includes(p)))throw new RangeError('Source scan completion receipt invalid');
 const contextCovered=quickDone?currentGraphicContextCropMembers(made,groupContext,regions,inventory):new Set();
 const contains=(p,r)=>p.x<=r.x&&p.y<=r.y&&p.x+p.w>=r.x+r.w&&p.y+p.h>=r.y+r.h;
 const rows=regions.map((r,index)=>{
  const touches=p=>p.fragmentGeometry===true?p.members?.some(m=>m.index===index):intersects(p,r);
  const planned=plans.filter(touches).length,done=made.filter(touches).length,fullyCropped=made.some(p=>p.fragmentGeometry!==true&&p.maskedOwnerGap!==true&&contains(p,r)),groupContextCropCompleted=made.some(p=>p.fragmentGeometry===true&&touches(p)&&contains(p,r));
  const partial=plans.filter(p=>p.partialOwner===true&&['x','y','w','h'].every(k=>p.ownerBounds?.[k]===r[k]));
  const residual=partial.length===1?{planned:true,completed:made.includes(partial[0]),unscannedBands:partial[0].unscannedResidualBounds.length,ownerRemainderHeld:true}:null;
  const observed=labels.filter(x=>x.rect&&intersects(x.rect,r)),mapped=observed.filter(x=>Array.isArray(x.box)&&Array.isArray(x.figure)&&Array.isArray(r.ownerFigure)&&x.figure.length===r.ownerFigure.length&&x.figure.every((v,i)=>v===r.ownerFigure[i])).length;
  const sourceWork=quickDone&&made.some(p=>p.fragmentGeometry!==true&&p.readingOnly!==true&&contains(p,r))?'individual-crop-completed':contextCovered.has(index)?'context-scanned-classification-held':'uncovered-source-crop-pending';
  return {index,planned,completed:done,fullyCropped,groupContextCropCompleted,sourceWork,...(residual?{partialResidual:residual}:{}),observed:observed.length,mapped,
   state:!quickDone||done!==planned?'scan-incomplete':!observed.length?(fullyCropped?'negative-unverified':groupContextCropCompleted?'group-context-negative-unverified':'quick-only-unverified'):mapped!==observed.length?'observed-unmapped':'positive-unverified'};
 });
 const unowned=labels.filter(x=>!Array.isArray(x.box)||!Array.isArray(x.figure)).length;
 const receipt={quickDone,planned:plans.length,completed,regions:rows,observed:labels.length,unowned,uncertainRows,
  vector:inventory.vector,annotation:inventory.annotation,annotationCount:inventory.annotationCount,annotationUnknown:inventory.annotationUnknown,tiny:inventory.tiny,unboundRaster:inventory.unboundRaster,
  // Every generic positive/negative census needs independent source owner
  // closure. Existing exact reviewed photo/wordmark receipts bypass this
  // generic path only after document-wide proof and geometry match.
  held:inventory.needsQuickScan?1:0};
 if(ownerContinuation!==undefined){
  const {candidates,scheduled,completed:done,remaining,reason}=ownerContinuation??{};
  const extra=plans.filter(p=>p.sourceOwnerContinuation===true),completedExtra=made.filter(p=>p.sourceOwnerContinuation===true),ids=new Set(extra.map(p=>p.sourceOwnerIndex));
  if([candidates,scheduled,done,remaining].every(x=>Number.isSafeInteger(x)&&x>=0)&&done<=scheduled&&scheduled<=candidates&&candidates<=regions.length&&remaining===candidates-done&&
    scheduled===extra.length&&done===completedExtra.length&&ids.size===extra.length&&extra.every(p=>Number.isSafeInteger(p.sourceOwnerIndex)&&p.sourceOwnerIndex>=0&&p.sourceOwnerIndex<regions.length&&contains(p,regions[p.sourceOwnerIndex]))&&
    ['complete','stale','ocr-held','observed-owner-held'].includes(reason)&&(reason!=='complete'||remaining===0))receipt.ownerContinuation=Object.freeze({candidates,scheduled,completed:done,remaining,reason});
 }
 const observation=takeNativeOverlapProjection(nativeOverlap,inventory,regions);
 sourceWorkReceipts.set(receipt,{inventory,regions,made,groupContext,observation,overlapSeal:observation?readingObservationSeal(currentNativeOverlapProjection(observation),labels):null,labels,ownerContinuation:receipt.ownerContinuation,graph:JSON.stringify(regions),planGraph:JSON.stringify(made),quickDone,planned:plans.length,completed,regionRows:rows,sourceWork:rows.map(r=>r.sourceWork)});
 return receipt;
}
// Only a current real census may supply the new per-region work count.
// Legacy or copied receipts can still expose old diagnostic states, not a
// completed source context.
export function readGraphicSourceWork(receipt,inventory){
 try{
  const r=sourceWorkReceipts.get(receipt);
  if(!r||r.inventory!==inventory||r.regionRows!==receipt.regions||JSON.stringify(r.regions)!==r.graph||JSON.stringify(r.made)!==r.planGraph||
    receipt.quickDone!==r.quickDone||receipt.planned!==r.planned||receipt.completed!==r.completed||receipt.ownerContinuation!==r.ownerContinuation||
    r.sourceWork.length!==receipt.regions.length||r.sourceWork.some((s,i)=>receipt.regions[i].index!==i||receipt.regions[i].sourceWork!==s))return null;
  const covered=currentGraphicContextCropMembers(r.made,r.groupContext,r.regions,inventory);
  if(r.sourceWork.some((s,i)=>s==='context-scanned-classification-held'&&!covered.has(i)))return null;
  return r.sourceWork.slice();
 }catch{return null;}
}

// Exact reviewed result packs use the same source scope as a normal upload.
// Lite has no OCR engine and retains its existing native-raster contract.
// On a full upload an unreadable current inventory is not a "none" claim:
// a partial reviewed pack may skip only its already-known changed page.
export function reviewedGraphicScope(doc,full){
 const figures=new Set(doc?.publicFigurePages??[]),sourceUnknownPages=[];
 if(full)for(const [i,section] of (doc?.sections??[]).entries()){
  const p=i+1,inventory=section.p===p?doc.graphicInventoryAt?.(p):null;
  if(!inventory||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||typeof inventory.needsQuickScan!=='boolean')sourceUnknownPages.push(p);
  if(inventory?.needsQuickScan===true)figures.add(p);
 }
 return {illustratedPages:[...figures].sort((a,b)=>a-b),sourceUnknownPages};
}

// The OCR text-layer reject path records only already observed lines. Its
// private receipt is useful for duplicate-reading classification, not owner
// completeness, unrecognized text, semantic approval, or visual placement.
const ownValue=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const readingBox=b=>denseOwnDataArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>b[0]&&b[3]>b[1];
const readingRect=r=>r&&['x','y','w','h'].every(k=>Number.isFinite(ownValue(r,k)))&&r.w>0&&r.h>0;
function readingObservationSeal(overlap,labels){
 try{
  if(!denseOwnDataArray(overlap)||!denseOwnDataArray(labels)||overlap.length>1000||labels.length>1000)return null;
  const read=(row,strict)=>{const t=ownValue(row,'text'),c=ownValue(row,'confidence'),r=ownValue(row,'rect'),b=ownValue(row,'box');
   if(typeof t!=='string'||!t.trim()||t.length>4096||!readingRect(r)||strict&&(!Number.isFinite(c)||!readingBox(b)))throw Error('source observation');
   return [t,c,[r.x,r.y,r.w,r.h],readingBox(b)?b.slice():null,ownValue(row,'nativeMatch')];};
  return JSON.stringify([overlap.map(r=>read(r,true)),labels.map(r=>read(r,false))]);
 }catch{return null;}
}
export function bindGraphicNativeOverlap(receipt,inventory,doc,page,image,revision){
 try{
  const r=sourceWorkReceipts.get(receipt),source=r?.observation?.nativeContext;
  if(!r?.overlapSeal||r.readingContext||!source||source.edition!==doc?.fileDigest||source.section!==doc?.sections?.[page-1]||source.section?.p!==page||
    currentGraphicInventory(source.binding,source.section)!==inventory||!denseOwnDataArray(revision)||source.revision.length!==revision.length||source.revision.some((v,i)=>v!==revision[i])||!image)return false;
  r.readingContext={doc,page,image,revision:revision.slice()};return true;
 }catch{return false;}
}
export function readGraphicNativeOverlap(receipt,inventory,doc,page,image,revision){
 try{
  const r=sourceWorkReceipts.get(receipt);
  const overlap=currentNativeOverlapProjection(r?.observation),source=r?.observation?.nativeContext,binding=r?.readingContext;
  if(!binding||binding.doc!==doc||binding.page!==page||binding.image!==image||!denseOwnDataArray(revision)||binding.revision.length!==revision.length||binding.revision.some((v,i)=>v!==revision[i])||!r?.overlapSeal||!overlap?.length||r.overlapSeal!==readingObservationSeal(overlap,r.labels)||!readGraphicSourceWork(receipt,inventory)||
    !source||source.edition!==doc?.fileDigest||source.section!==doc?.sections?.[page-1]||source.section?.p!==page||currentGraphicInventory(source.binding,source.section)!==inventory||
    inventory.unboundRaster!==false||inventory.annotationUnknown!==false||inventory.rasterCount!==r.regions.length)return null;
  return r.regions.map((owner,index)=>{
   if(!readingBox(owner.ownerFigure)||!readingRect(owner))return null;
   const observations=overlap.filter(x=>intersects(x.rect,owner));
   // Any competing accepted reading means this owner is not an exclusively
   // duplicate observed set. Still never infer that its remaining pixels are blank.
   if(!observations.length||r.labels.some(x=>intersects(x.rect,owner)))return null;
   const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
   if(observations.some(x=>x.nativeMatch!==true||x.confidence<82||x.confidence>100||!contains(owner.ownerFigure,x.box)||
     r.regions.filter(q=>intersects(x.rect,q)).length!==1))return null;
   return {index,owner:owner.ownerFigure.slice(),lines:observations.map(x=>({source:x.text,box:x.box.slice()}))};
  });
 }catch{return null;}
}
