import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {verifiedNativeHeading} from './native-contextual-heading.mjs';
import {nativeDisplayFrame} from './native-artwork-source.mjs';
import {rasterBounds,namedUprightRasterPlacements} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {pdfVectorMarks} from './pdf-style.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';

const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const rawSeal=items=>JSON.stringify(items.map(i=>[i.str,i.dir,i.transform,i.width,i.height,i.hasEOL,i.fontName]));
const sameBox=(a,b)=>[a?.x,a?.y,a?.w,a?.h].every((v,i)=>Number.isFinite(v)&&v===[b?.x,b?.y,b?.w,b?.h][i]);

// Source visibility premise only. The existing native worker still has to
// prove actual omission, protected pixels, font measurements and final reopen.
export function opaqueRasterHeadingShow(list,OPS,selected){
 if(!Number.isSafeInteger(selected)||selected<0||list?.fnArray?.[selected]!==OPS.showText)return false;
 let state={alpha:1,blend:true,mask:true},stack=[];
 for(let i=0;i<=selected;i++){
  const op=list.fnArray[i],a=list.argsArray[i];
  if(op===OPS.save||op===OPS.paintFormXObjectBegin)stack.push({...state});
  else if(op===OPS.restore||op===OPS.paintFormXObjectEnd){if(!stack.length)return false;state=stack.pop();}
  else if(op===OPS.setGState){
   if(!Array.isArray(a?.[0]))return false;
   for(const v of a[0]){if(!Array.isArray(v)||v.length!==2)return false;
    const [k,x]=v;
    if(k==='ca')state.alpha=x;
    if(k==='BM')state.blend=x==='source-over'||x==='Normal';
    if(k==='SMask')state.mask=x===false||x===null||x==='None';
   }
  }
 }
 return state.alpha===1&&state.blend===true&&state.mask===true;
}

// Called only by the existing display host and worker after ordinary raw
// logical-context reproof failed. Both independently reopen the original
// source and pass their own actual PDF.js page/graph. Reuse one source
// extraction per page. Not an authority, not a model or vocabulary fallback.
export function nativeRasterHeadingReproof({page,raw,list,OPS,viewport,rotation}={}){
 let sourcePromise;
 const load=()=>sourcePromise??=(async()=>{
  const pageNumber=page?.pageNumber;
  if(rotation!==0||page?.rotate!==0||!Number.isSafeInteger(pageNumber)||pageNumber<1||!Array.isArray(raw?.items)||raw.items.length>1500||
     !Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length>6000||list.fnArray.length!==list.argsArray.length)return null;
  const initial=rawSeal(raw.items),operatorSeal=adjacentOperatorSnapshot(list)?.seal;
  if(!operatorSeal)return null;
  const actualRaw=await page.getTextContent(),actualList=await page.getOperatorList();
  if(actualList!==list||!Array.isArray(actualRaw?.items)||actualRaw.items.length!==raw.items.length||
     rawSeal(actualRaw.items)!==initial||rawSeal(raw.items)!==initial||adjacentOperatorSnapshot(list)?.seal!==operatorSeal)return null;
  const {section}=await extractNativePdfPageText({pg:page,raw:actualRaw,view:page.getViewport({scale:1}),p:pageNumber,OPS});
  if(!section||section.p!==pageNumber||section.view.rotation!==0||!Array.isArray(section.units)||section.units.length>260)return null;
  const annotations=await page.getAnnotations({intent:'any'});if(!Array.isArray(annotations)||annotations.length)return null;
  const paint=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paint.push(r)}),inventory=sourceGraphicInventory(list,OPS,rasters,paint,annotations.length);
  if(inventory.annotationUnknown||inventory.unboundRaster)return null;
  if(adjacentOperatorSnapshot(list)?.seal!==operatorSeal)return null;
  return {section,actualRaw,initial,operatorSeal,lines:section.units.map(u=>u.orig),rasters,named:namedUprightRasterPlacements(list,OPS),vectors:pdfVectorMarks(list,OPS).map(r=>r.box)};
 })().catch(()=>null);
 return async({source,target,box,current}={})=>{
  try{
   // Only whole one-word roles already closed by verifiedNativeHeading.
   // Do not generalize raw context into arbitrary sentences, brand, controls,
   // custom glossary or reviewed/cached semantic authority.
   if(typeof source!=='string'||!/^[A-Z][A-Za-z]{1,20}(?:\s*:)?$/u.test(source)||typeof target!=='string'||typeof current!=='function'||current()!==true||
      !box||![box.x,box.y,box.w,box.h].every(Number.isFinite)||box.w<8||box.h<6)return null;
   const inputBox={x:box.x,y:box.y,w:box.w,h:box.h},still=()=>current()===true&&sameBox(box,inputBox);
   const actual=await load();if(!actual||!still()||rawSeal(raw.items)!==actual.initial||adjacentOperatorSnapshot(list)?.seal!==actual.operatorSeal)return null;
   const units=actual.section.units.filter(u=>u.orig===source&&u.text===source),canonical=verifiedNativeHeading(source,actual.lines);
   if(units.length!==1||units[0].boxes.length!==1||units[0].boxes[0].noOverlay!==false||!sameBox(units[0].boxes[0],inputBox)||
      canonical!==target||!printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!admitsDomainSentence(source,target))return null;
   const bound=nativeDisplayFrame({source,target,box:inputBox,items:actual.actualRaw.items,list,ops:OPS,viewport,rotation});
   if(!bound||bound.ink!=='#000000'||!Number.isSafeInteger(bound.frame.only)||bound.frame.group?.length>1||!opaqueRasterHeadingShow(list,OPS,bound.frame.only))return null;
   const advance=[box.x,box.y,box.x+box.w,box.y+box.h],touches=actual.rasters.filter(r=>overlap(r,advance));
   // An exact original upright image must precede the independently proven
   // visible native show. Advance containment is not physical ink containment.
   // Other raster/foreign vector overlap and missing image ownership hold.
   if(!rect(advance)||touches.length!==1||!contains(touches[0],advance)||actual.vectors.some(r=>!rect(r)||overlap(r,advance)))return null;
   const owners=actual.named.filter(o=>contains(o.anchor,advance)&&o.anchor.every((v,i)=>Math.abs(v-touches[0][i])<.001));
   if(owners.length!==1||owners[0].operatorIndex>=bound.frame.only||!still()||adjacentOperatorSnapshot(list)?.seal!==actual.operatorSeal)return null;
   return {...bound,rasterOwner:Object.freeze(owners[0].anchor.slice())}; // existing frame and source owner; no paint authority.
  }catch{return null;}
 };
}
