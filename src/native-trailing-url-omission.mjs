// Preparatory source-only bridge. A numeric omission is not a displayed PDF.
// Do not publish its bytes without the independent pixel, neighboring-source,
// visible CJK, searchable-carrier and final reopened output gates.
import {uprightTrailingUrlSourcePlan,sourceInkFont} from './native-artwork-source.mjs';
import {prepareDisplayBoundPageOmission} from './pdf-native-scoped-omission.mjs';
import {renderText,parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {translationIssues} from './translation-quality.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {currentTrailingUrlReading} from './public-trailing-url-host-intent.mjs';
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const close=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.05;
export function trailingUrlNativeReadback(plan,before,after){
 if(!plan?.sourceOnly||plan.paintAuthority!==false||!Array.isArray(before)||!Array.isArray(after))return false;
 const {original,url,box}=plan;
 const source=before.filter(r=>r?.str===original),retained=after.filter(r=>r?.str===url);
 if(source.length!==1||source[0].dir!=='ltr'||retained.length!==1||retained[0].dir!=='ltr'||after.some(r=>r?.str===original))return false;
 const a=source[0],b=retained[0],other=r=>[r.str,r.dir,r.transform,r.width,r.height];
 if(!Array.isArray(a.transform)||!Array.isArray(b.transform)||a.transform.length!==6||b.transform.length!==6||
   !a.transform.slice(0,4).every((v,i)=>close(v,b.transform[i]))||!close(b.transform[4],plan.urlX)||!close(b.transform[5],plan.baseline)||
   !close(b.width,plan.urlEnd-plan.urlX)||!close(a.height,b.height)||!close(a.transform[4],box[0]))return false;
 // Existing omission worker independently compares every other raw show.
 // Also retain the complete nonempty extracted native item order here.
 const expected=before.filter(r=>typeof r.str==='string'&&r.str.trim()).map(r=>r===a?other(b):other(r));
 return same(expected,after.filter(r=>typeof r.str==='string'&&r.str.trim()).map(other));
}
// Apply the same bounded source/metadata admission before either entry
// point allocates a sealed copy, not after handing off to its helper.
const typedLength=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get;
const admitted=({source,sourceSha,pageNumber,original,target,open,OPS,signal})=>
 source instanceof Uint8Array&&ArrayBuffer.isView(source)&&typedLength.call(source)<=8*1024*1024&&typeof sourceSha==='string'&&/^[a-f0-9]{64}$/u.test(sourceSha)&&
 Number.isSafeInteger(pageNumber)&&pageNumber>=1&&pageNumber<=24&&typeof original==='string'&&typeof target==='string'&&typeof open==='function'&&!!OPS&&!signal?.aborted;
function sealInput(args){
 if(!admitted(args))return null;
 try{
  const {source}=args;
  // The typed-array constructor copies the internal view directly. Do not
  // dispatch a caller's slice, iterator or Symbol.species (alias/side effects).
  const sealed=new Uint8Array(source);
  const live=()=>admitted(args)&&typedLength.call(source)===sealed.length&&sealed.every((v,i)=>v===source[i]);
  return live()?{sealed,live}:null;
 }catch{return null;}
}
export async function readTrailingUrlNativeSourcePlan({source,sourceSha,pageNumber,original,target,open,OPS,signal}={}){
 const custody=sealInput({source,sourceSha,pageNumber,original,target,open,OPS,signal});if(!custody)return null;
 const {sealed,live}=custody;
 if(await hash(sealed)!==sourceSha||!live())return null;
 let task,plan,before,view,pageCount;
 try{
  task=open(sealed.slice());const doc=await task.promise;if(!live()||doc.numPages>24)return null;pageCount=doc.numPages;
  const page=await doc.getPage(pageNumber);if(!live()||page.rotate!==0)return null;view=Array.from(page.view);
  const items=(await page.getTextContent()).items;if(!live())return null;
  const list=await page.getOperatorList();if(!live())return null;
  const annotations=await page.getAnnotations({intent:'any'});if(!live())return null;
  const raw=uprightTrailingUrlSourcePlan({source:original,target,items,list,ops:OPS,rotation:page.rotate,annotations});if(!raw)return null;
  // The exact original URL and its viewing/purpose role are independently
  // established by the source and semantic validation. Do not retranslate
  // this known instruction or demand an older Chinese phrasing. Other
  // source roles retain their independent deterministic reading proof.
  if(/^View “How to” instructional videos on https?:\/\//u.test(original)){
   if(!live()||!currentTrailingUrlReading('trailing-url-prefix',original,target)||translationIssues(original,target,true).length)return null;
  }else{
   let calls=0;
   const reading=await renderText(original,parseGlossary(defaultTerms('fab')),async()=>{calls++;return '';},
    {maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false,nativePageLines:items.filter(i=>typeof i.str==='string').map(i=>i.str)});
   if(!live()||calls||reading.issue||reading.untranslated||reading.review||reading.text!==target||translationIssues(original,target,true).length)return null;
  }
  const item=items.find(i=>i.str===original),box=[raw.prefixX,raw.baseline-item.height*.22,raw.prefixEnd,raw.baseline+item.height*.88];
  if(box[0]<view[0]||box[1]<view[1]||box[2]>view[2]||box[3]>view[3])return null;
  // Refuse any other native item with an intersecting source rectangle.
  for(const row of items){
   if(row===item||typeof row.str!=='string'||!row.str.trim())continue;
   const tr=row.transform,h=row.height,w=row.width;
   if(!Array.isArray(tr)||tr.length!==6||!tr.every(Number.isFinite)||!Number.isFinite(h)||!Number.isFinite(w)||h<=0||w<=0)return null;
   const [a,b,c,d,x,y]=tr,n=Math.hypot(a,b),v=Math.hypot(c,d);if(!n||!v)return null;
   const points=[[0,-h*.22],[w,-h*.22],[0,h*.88],[w,h*.88]].map(([u,z])=>[x+a*u/n+c*z/v,y+b*u/n+d*z/v]);
   const r=[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
   if(r[0]<box[2]&&r[2]>box[0]&&r[1]<box[3]&&r[3]>box[1])return null;
  }
  const font=sourceInkFont(list,[raw.prefixOperator],OPS);
  if(!font)return null;
  let traits;try{traits=pdfFontTraits(page.commonObjs.get(font.font));}catch{return null;}
  if(typeof traits.bold!=='boolean'||typeof traits.italic!=='boolean')return null;
  plan=Object.freeze({...raw,original,box:Object.freeze(box),traits:Object.freeze(traits),size:item.height});before=items;
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
 if(!live()||!plan)return null;
 return {plan,before,view,pageCount};
}
export async function prepareTrailingUrlNativeOmission({source,sourceSha,pageNumber,original,target,open,OPS,signal}={}){
 const custody=sealInput({source,sourceSha,pageNumber,original,target,open,OPS,signal});if(!custody)return null;
 const {sealed,live}=custody;
 const read=await readTrailingUrlNativeSourcePlan({source:sealed,sourceSha,pageNumber,original,target,open,OPS,signal});
 if(!read||!live())return null;
 const {plan,before,view,pageCount}=read;let task;
 const prefix=original.slice(0,-plan.url.length);
 const result=await prepareDisplayBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,displayRotation:0,targets:[{scope:plan.box.slice(),original:prefix}]});
 if(!live()||!result||result.binding.operators!==1||!same(result.binding.scope,plan.box)||result.binding.sourceSha!==sourceSha)return null;
 let proof;
 try{
  task=open(result.bytes.slice());const doc=await task.promise;if(!live()||doc.numPages!==pageCount)return null;
  const page=await doc.getPage(pageNumber);if(!live()||page.rotate!==0||!same(page.view,view))return null;
  const items=(await page.getTextContent()).items;if(!live()||!trailingUrlNativeReadback(plan,before,items))return null;
  const annotations=await page.getAnnotations({intent:'any'});if(!live()||!Array.isArray(annotations)||annotations.length)return null;
  proof={bytes:result.bytes,binding:Object.freeze({...result.binding,plan,sourceOnly:true,paintAuthority:false})};
 }catch{return null;}finally{if(task)await task.destroy().catch(()=>{});}
 return live()?proof??null:null;
}
