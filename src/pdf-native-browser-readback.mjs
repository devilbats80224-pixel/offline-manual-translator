import {canRetainNativeFinalComparison} from './pdf-native-final-lifecycle.mjs';
import {captureNativeTransitiveScale,bindExactTransitiveLayer} from './pdf-native-transitive-scale.mjs';
import {captureNativeRasterScale} from './pdf-native-raster-stripes.mjs';
const skim=s=>String(s??'').normalize('NFC').replace(/\s+/gu,'');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bounds=(x,y,w,h)=>[x,y,x+w,y+h];
const encloses=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const overlap=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const clip=[1,1.8,2.7,4,5];
const siblingBudget=12_000_000;

async function inventory(page,scope){
 const items=(await page.getTextContent()).items;
 if(items.length>1500)return null;
 const inside=[],outside=[];
 for(const {str,transform,width,height} of items){
  if(!str?.trim())continue;
  if(![width,height,...(transform??[])].every(Number.isFinite)||!transform||transform.length!==6||
     width<0||height<0)return null;
  const x=transform[4],y=transform[5],base=bounds(x,y,width,height);
  if(!scope){outside.push([str,transform,width,height]);continue;}
  if(encloses(scope,base)&&transform[1]===0&&transform[2]===0)inside.push({str,base});
  else if(overlap(scope,base))return null;
  else outside.push([str,transform,width,height]);
 }
 return {inside,outside};
}
function safelyRelease(holds){return Promise.allSettled(holds.map(t=>t.destroy()));}

async function readPagePairs({sourcePdf,draftPdf,plan,open,createCanvas,final,targetOnly=false,signal}){
 const tasks=[],closed=new Set();
 const cancel=()=>{for(const task of tasks)if(!closed.has(task)){closed.add(task);void task.destroy().catch(()=>{});}};
 if(signal?.aborted||!Number.isSafeInteger(plan?.pageCount)||!Number.isSafeInteger(plan?.pageNumber)||plan.pageNumber<1||plan.pageNumber>plan.pageCount)return null;
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  const pair=[];
  for(const bytes of [sourcePdf,draftPdf]){
   if(signal?.aborted)return null;
   const t=open(bytes.slice());tasks.push(t);
   if(signal?.aborted){cancel();return null;}
   const doc=await t.promise;
   if(doc.numPages!==plan.pageCount)return null;
   pair.push(doc);
  }
  const {pageNumber,scope}=plan;
  const seen=[];let used=0;
  for(let n=1;n<=plan.pageCount;n++){
   if(signal?.aborted)return null;
   if(n!==pageNumber&&(!final||targetOnly))continue;
   const [a,b]=await Promise.all(pair.map(d=>d.getPage(n)));
   try{
    if(a.rotate!==b.rotate||!same(a.view,b.view))return null;
    const isTarget=n===pageNumber;
    const [k,l]=await Promise.all([inventory(a,isTarget?scope:null),inventory(b,isTarget?scope:null)]);
    if(!k||!l||!same(k.outside,l.outside))return null;
    if(isTarget){
     if(skim(k.inside.map(x=>x.str).join(''))!==skim(plan.source))return null;
     if(!final&&l.inside.length)return null;
     if(final&&(l.inside.length<1||skim(l.inside.map(x=>x.str).join(''))!==skim(plan.localized)))return null;
     if(final){
      const r=l.inside.map(i=>i.base);
      seen.push([Math.min(...r.map(v=>v[0])),Math.min(...r.map(v=>v[1])),Math.max(...r.map(v=>v[2])),Math.max(...r.map(v=>v[3]))]);
     }
    }else if(final){
     const v=a.getViewport({scale:1}),w=Math.ceil(v.width),h=Math.ceil(v.height);
     if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4))return null;
     const capture=await captureNativeRasterScale({planes:[a,b].map(page=>({page,viewport:page.getViewport({scale:1})})),
      width:w,height:h,createCanvas,signal,keepLastCanvas:true});
     if(!capture)return null;
     try{
      const [original,reopened]=capture.readers;
      for(let row=0;row<h;row+=32){
       const n=Math.min(32,h-row),before=original(0,row,w,n),after=reopened(0,row,w,n);
       if(!before||!after||before.length!==after.length||before.some((byte,i)=>byte!==after[i]))return null;
      }
     }finally{capture.close();}

    }
   }finally{a.cleanup();b.cleanup();}
  }
  if(signal?.aborted)return null;
  return final&&seen.length===1?{nativeText:plan.localized,nativeBounds:seen[0],oldOriginalAbsent:true,
   foreignTextGeometryExact:true,otherPagesExact:!targetOnly}:!final?{oldOwnedTextAbsent:true,foreignGeometryExact:true}:null;
 }catch{return null;}
 finally{signal?.removeEventListener('abort',cancel);await safelyRelease(tasks.filter(t=>!closed.has(t)));}
}
export const rereadNativeOmission=x=>readPagePairs({...x,final:false});
export const rereadNativeFinal=x=>readPagePairs({...x,final:true,targetOnly:false});
export const rereadWorkerNativeTarget=x=>readPagePairs({...x,final:true,targetOnly:true});

export async function* reopenFinalPagePlanes({sourcePdf,finalPdf,visualPdf,binding,target,scales,open,createCanvas,signal,onMemory,sourceCache,timing=false}={}){
 const tasks=[],held=[];let pageCount=null;
 if(!same(scales,clip)||signal?.aborted||!Number.isSafeInteger(binding?.pageNumber)||binding.pageNumber<1)return;
 try{
  const deferPageCleanup=await canRetainNativeFinalComparison({sourcePdf,visualPdf,finalPdf,binding,target});
  if(signal?.aborted)return;
  for(const bytes of [sourcePdf,visualPdf,finalPdf]){
   if(signal?.aborted)return;
   const t=open(bytes.slice());tasks.push(t);
   const doc=await t.promise;
   if(!Number.isSafeInteger(doc.numPages)||doc.numPages<binding.pageNumber||pageCount!==null&&doc.numPages!==pageCount)return;
   pageCount=doc.numPages;
   held.push(await doc.getPage(binding.pageNumber));
  }
  for(const scale of clip){
   const v=held[0].getViewport({scale}),width=Math.ceil(v.width),height=Math.ceil(v.height);
   if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
      held.some(p=>p.rotate!==0||!same(p.getViewport({scale}).transform,v.transform)))return;
   const [a,b]=[v.convertToViewportPoint(target[0],target[3]),v.convertToViewportPoint(target[2],target[1])],
    group=[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];
   const planes=held.map(page=>({page,viewport:page.getViewport({scale})}));
   const capture=await captureNativeTransitiveScale({planes,width,height,group,open,createCanvas,signal,sourceCache,mode:'final',scale,binding,deferPageCleanup,timing});
   if(!capture)return;
   try{
    const [original,visual,final]=capture.readers;
    onMemory?.({scale,...capture.stats()});
    const layer=bindExactTransitiveLayer(capture,{binding,scale,width,height,group,original,visual,final});
    if(!layer)return;
    yield layer;
   }finally{capture.close();}

  }
 }finally{
  for(const p of held)p.cleanup();
  await safelyRelease(tasks);
 }
}
