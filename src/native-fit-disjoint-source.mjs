// Source-only alternative to coarse grouped-row right fences. Reopen the
// immutable original, independently check an exact public phrase reading,
// prove the unique native omission with the existing bounded transcript,
// and derive a disjoint *candidate* interval. Never grant paint authority.
import {extractNativePdfPageText} from './native-page-text.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,hasPublicTechnicalPhrasePage} from './public-technical-phrases.mjs';
import {nativeDisplayFrame} from './native-artwork-source.mjs';
import {fenceDisplayScope} from './display-neighbor-fence.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {pdfVectorMarks,pdfFontTraits} from './pdf-style.mjs';
import {prepareDisplayBoundPageOmission} from './pdf-native-scoped-omission.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const textHash=s=>hash(new TextEncoder().encode(s));
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const range=p=>[Math.min(...p.map(x=>x[0])),Math.min(...p.map(x=>x[1])),Math.max(...p.map(x=>x[0])),Math.max(...p.map(x=>x[1]))];
const scopeOf=(frame,pv)=>{const [l,t,r,b]=frame.rect;return range([[l-2,t-2],[l-2,b+2],[r+2,t-2],[r+2,b+2]].map(q=>pv.convertToPdfPoint(...q)));};
// Axis-aligned native bounds, matching the existing native display worker.
// Reject unbound foreign items instead of treating grouped OCR/source boxes
// as exact ink ownership.
function rawBounds(item){
 const t=item?.transform,w=item?.width,h=item?.height;
 if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[3]<=0||t[1]!==0||t[2]!==0||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return null;
 return [t[4],t[5]-h*.22,t[4]+w,t[5]+h*.88];
}
const union=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
// Candidate geometry only. Keep the existing absolute and relative right
// expansion caps; never alter the native baseline or source height.
export function disjointNativeFitInterval({sourceBounds,sourceScope,neighbors,protectedBoxes,pageView}={}){
 if(!rect(sourceBounds)||!rect(sourceScope)||!contains(sourceScope,sourceBounds)||!rect(pageView)||!contains(pageView,sourceScope)||
  !Array.isArray(neighbors)||!Array.isArray(protectedBoxes)||[...neighbors,...protectedBoxes].some(b=>!rect(b)))return null;
 const all=[...neighbors,...protectedBoxes];
 const tight=fenceDisplayScope(sourceScope,sourceBounds,all);if(!tight)return null;
 const width=sourceBounds[2]-sourceBounds[0],right=Math.min(pageView[2]-10,sourceBounds[2]+Math.min(44,width*.52));
 if(right<=tight[2])return null;
 const widened=fenceDisplayScope([tight[0],tight[1],right,tight[3]],sourceBounds,all);
 if(!widened||widened[0]!==tight[0]||widened[1]!==tight[1]||widened[3]!==tight[3]||widened[2]<=tight[2]+3||!contains(widened,tight))return null;
 // This is a separate maximum *candidate* fence, not the normal
 // right-extension allowance and never paint authority. It may be used
 // only by a measured, original/clean whole-strip vacancy verifier.
 const maximumRight=Math.min(pageView[2]-10,sourceBounds[2]+44);
 const maximum=fenceDisplayScope([tight[0],tight[1],maximumRight,tight[3]],sourceBounds,all);
 const measuredFenceScope=maximum&&maximum[0]===widened[0]&&maximum[1]===widened[1]&&maximum[3]===widened[3]&&contains(maximum,widened)?maximum:widened;
 return {sourceScope:tight,placementScope:widened,measuredFenceScope};
}
const receipts=new WeakMap();
export async function prepareNativeFitDisjointSource({source,sourceSha,pageNumber,rowIndex,original,target,expectedBox,open,OPS,signal}={}){
 if(!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(source,k))||source.length<14||source.length>8*1024*1024||!/^[a-f0-9]{64}$/u.test(sourceSha??'')||
  !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Number.isSafeInteger(rowIndex)||rowIndex<0||rowIndex>=250||
  typeof original!=='string'||original.length<2||original.length>85||typeof target!=='string'||target.length<2||target.length>96||
  !hasPublicTechnicalPhrasePage(sourceSha,pageNumber)||typeof open!=='function'||!OPS||signal?.aborted)return null;
 const sealed=source.slice(),current=()=>!signal?.aborted&&source.length===sealed.length&&sealed.every((x,i)=>source[i]===x);
 let task;
 try{
  if(await hash(sealed)!==sourceSha||!current())return null;
  task=open(sealed.slice());const doc=await task.promise;if(doc.numPages>24||pageNumber>doc.numPages||!current())return null;
  const page=await doc.getPage(pageNumber);if(page.rotate!==0)return null;
  const raw=await page.getTextContent(),list=await page.getOperatorList(),viewport=page.getViewport({scale:2});
  if(raw.items.length>1500||list.fnArray.length>6000)return null;
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:pageNumber,OPS});
  const unit=section?.units?.[rowIndex];
  if(!unit||unit.text!==original||unit.orig!==original||unit.boxes?.length!==1||unit.boxes[0].noOverlay===true||section.units.filter(x=>x.text===original).length!==1)return null;
  const {x,y,w,h}=unit.boxes[0],sourceBox={x,y,w,h};
  if(expectedBox!==undefined){const ds=['x','y','w','h'].map(k=>Object.getOwnPropertyDescriptor(expectedBox??{},k));
   if(Object.getPrototypeOf(expectedBox??{})!==Object.prototype||Reflect.ownKeys(expectedBox??{}).length!==4||ds.some(d=>!d||!Object.hasOwn(d,'value'))||!same(ds.map(d=>d.value),[x,y,w,h]))return null;}
  const sections=Array(doc.numPages).fill(null);sections[pageNumber-1]=section;
  const token=await preparePublicTechnicalPhrasePage({fileDigest:sourceSha,sections},section),reading=publicTechnicalPhraseReading(token,unit);
  if(!reading||reading.primaryOnly||reading.nativeOnly||reading.text!==target||reading.sourceSHA!==await textHash(original)||reading.targetSHA!==await textHash(target)||!current())return null;
  const bound=nativeDisplayFrame({source:original,target,box:unit.boxes[0],items:raw.items,list,ops:OPS,viewport,rotation:0});
  if(!bound||!Number.isSafeInteger(bound.frame.only)||bound.frame.group?.length>1)return null;
  const items=raw.items.filter(x=>x.str?.trim()),matches=items.filter(x=>x.str.trim()===original&&x.dir==='ltr');
  if(matches.length!==1)return null;
  const item=matches[0],src=rawBounds(item),neighbors=items.filter(x=>x!==item).map(rawBounds);
  if(!rect(src)||neighbors.some(x=>!rect(x)))return null;
  const annotations=await page.getAnnotations({intent:'any'});if(!Array.isArray(annotations)||annotations.length)return null;
  const paint=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paint.push(r)}),inventory=sourceGraphicInventory(list,OPS,rasters,paint,annotations.length);
  if(inventory.annotation||inventory.annotationUnknown||inventory.unboundRaster)return null;
  const vectors=pdfVectorMarks(list,OPS).map(x=>x.box);
  const initial=union(scopeOf(bound.frame,viewport),src),interval=disjointNativeFitInterval({sourceBounds:src,sourceScope:initial,neighbors,protectedBoxes:[...rasters,...vectors],pageView:page.view});
  if(!interval||!current())return null;
  let font;try{font=page.commonObjs.get(bound.font);}catch{return null;}
  const traits=pdfFontTraits(font);
  if(typeof traits?.bold!=='boolean'||typeof traits?.italic!=='boolean')return null;
  const omission=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,displayRotation:0,targets:[{scope:interval.sourceScope.slice(),original}]});
  if(!omission||omission.binding?.sourceSha!==sourceSha||!same(omission.binding.scopes,[interval.sourceScope])||await hash(omission.bytes)!==omission.binding.sha||!current()||publicTechnicalPhraseReading(token,unit)!==reading)return null;
  const proof=Object.freeze({sourceSha,pageNumber,rowIndex,sourceSHA:reading.sourceSHA,targetSHA:reading.targetSHA,
   sourceBox:Object.freeze(sourceBox),sourceScope:Object.freeze(interval.sourceScope),placementScope:Object.freeze(interval.placementScope),measuredFenceScope:Object.freeze(interval.measuredFenceScope),sourceBounds:Object.freeze(src),
   placement:Object.freeze({x:item.transform[4],y:item.transform[5],size:item.height}),ink:bound.ink,traits:Object.freeze({bold:traits.bold,italic:traits.italic}),
   omissionSha:omission.binding.sha,operators:omission.binding.operators,sourceOnly:true,paintAuthority:false,physicalPending:true});
  receipts.set(proof,{bytes:omission.bytes.slice(),sealed});return proof;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export function nativeFitDisjointSourceCurrent(proof,source){
 const r=receipts.get(proof);return !!r&&source instanceof Uint8Array&&Object.getPrototypeOf(source)===Uint8Array.prototype&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(source,k))&&source.length===r.sealed.length&&r.sealed.every((b,i)=>source[i]===b);
}
export function readNativeFitDisjointOmission(proof,source){
 return nativeFitDisjointSourceCurrent(proof,source)?receipts.get(proof).bytes.slice():null;
}
