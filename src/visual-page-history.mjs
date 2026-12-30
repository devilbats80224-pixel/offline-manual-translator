import {equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Exact visual page records live in the same user-controlled document
// history as the body and OCR reading. They never grant native authority.
import {readReceipt,exportBodyReceipt,exportImageReceipt} from './workspace.mjs';
import {readOrdinaryArchiveBody} from './ordinary-archive-body.mjs';
export {captureOrdinaryArchiveBody} from './ordinary-archive-body.mjs';
import {captureDerivedFigure} from './current-render-generation.mjs';
import {createBundledCompletedVisualFrameRecord,validateCompletedVisualFrameRecord,completedVisualFrameReadingStamp} from './reviewed-results-pack.mjs';
const H=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const text=new TextEncoder(),hash=x=>H(text.encode(x));
const same=(a,b)=>a?.length===b?.length&&a.every((x,i)=>x===b[i]);
export function createVisualPageHistory({job,store,identity,generation,current,pageCurrent,observe,readBodyForPage}={}){
 if(!job?.doc||!store?.readVisualPage||!store?.saveVisualPage||!identity||typeof current!=='function'||typeof pageCurrent!=='function')return null;
 const doc=job.doc,source={sha:doc.fileDigest,bytes:job.file?.size};
 if(identity.fileDigest!==source.sha||!Number.isSafeInteger(source.bytes)||source.bytes<=0||job.repairs?.length||!Number.isSafeInteger(generation))return null;
 let prepared;
 const pack=()=>prepared??=(async()=>{
  if(!current())return null;
  try{
   const body=exportBodyReceipt(job.sections),images=exportImageReceipt(job.imageSections),nativeSkeleton=doc.sections.map(s=>({p:s.p,label:s.label,view:{viewBox:[...s.view.viewBox],rotation:s.view.rotation??0,userUnit:s.view.userUnit??1},units:s.units.map(u=>({text:u.text,orig:u.orig}))}));
   if(body.length!==nativeSkeleton.length||images.length!==body.length)return null;
   return {rawSHA:source.sha,rawBytes:source.bytes,recipe:identity.recipe,pages:body.length,nativeSkeleton,nativeSkeletonSHA:await hash(JSON.stringify(nativeSkeleton)),body,images};
  }catch{return null;}
 })();
 const inputs=async page=>{
  const base=await pack(),rawBody=job.sections[page-1],token=rawBody?.unresolved?.some(Boolean)&&typeof readBodyForPage==='function'?readBodyForPage(page,rawBody):null,projected=token&&readOrdinaryArchiveBody(token,{doc,page,body:rawBody}),body=projected?.effective??rawBody,p=projected&&base?{...base,body:base.body.map((q,i)=>i===page-1?body:q)}:base,image=job.imageSections[page-1],section=doc.sections[page-1],view=section?.view,geometry=view&&{viewBox:[...view.viewBox],rotation:view.rotation??0,userUnit:view.userUnit??1},lease=pageCurrent(page),bodyCurrent=captureDerivedFigure(body),imageCurrent=captureDerivedFigure(image),bodyStamp=completedVisualFrameReadingStamp(body),imageStamp=completedVisualFrameReadingStamp(image,{image:true}),v=JSON.stringify(geometry);
  if(!p||!geometry||!bodyStamp||!imageStamp||typeof lease!=='function'||!lease()||!current())return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()&&lease()&&job.doc===doc&&doc.fileDigest===source.sha&&job.file.size===source.bytes&&job.sections[page-1]===rawBody&&(!projected||projected.current()===true)&&job.imageSections[page-1]===image&&doc.sections[page-1]===section&&bodyCurrent()&&imageCurrent()&&JSON.stringify({viewBox:[...view.viewBox],rotation:view.rotation??0,userUnit:view.userUnit??1})===v;}catch{return valid=false;}};
  return live()?{p,body,image,geometry,live,token:projected?token:null}:null;
 };
 return {
  async read(page){
   try{
    const a=await inputs(page);if(!a)return null;
    const r=await store.readVisualPage(identity,page,{generation});if(!r||!a.live())return null;
    const q=validateCompletedVisualFrameRecord(r,a.p,{allowLocalCapture:true,body:a.body,image:a.image,geometry:a.geometry});if(!q||!Array.isArray(q.rows))return null;
    const sums=await Promise.all([hash(q.bodyStamp),hash(q.imageStamp),H(q.before),H(q.after)]);
    if(!a.live()||!same(sums,[r.bodySHA,r.imageSHA,r.beforeSHA,r.afterSHA]))return null;
    const box=q.geometry.viewBox;if(box[0]!==0||box[1]!==0||q.geometry.userUnit!==1)return null;
    const png=q.after,originalPNG=q.before,seals=[png.slice(),originalPNG.slice()];let alive=true;
    const valid=()=>alive=alive&&a.live()&&equalReviewedFixedBytes(seals[0],png)&&equalReviewedFixedBytes(seals[1],originalPNG);
    return Object.freeze({page,width:box[2]-box[0],height:box[3]-box[1],rotation:q.geometry.rotation,canvasWidth:r.width,canvasHeight:r.height,png,pngSHA:r.afterSHA,originalPNG,originalPNGSHA:r.beforeSHA,rows:q.rows,current:valid,layout:q.layout,overflow:q.overflow,sourceSHA:source.sha,sourceOnly:true,saveVerified:false,reusedCurrentPreview:true,reusedArchive:true});
   }catch{return null;}
  },
  async write(frame){
   const note=stage=>{try{observe?.(frame?.page,stage);}catch{}};
   try{
    if(frame?.reusedArchive){note('reused-archive');return false;}
    if(!frame?.current()||frame.sourceSHA!==source.sha){note('frame-held');return false;}
    // A current physically placed preview may still lack a selectable row.
    // Retain it only as a preview archive: the stored search-pending note
    // stays explicit, and read() requires complete searchable rows for Save.
    const physicalHeld=(frame.overflow??[]).filter(r=>r.state!=='search-pending'||!(frame.layout??[]).some(x=>x.page===r.page&&x.source===r.source&&x.translation===r.translation&&x.state==='preview-only'));
    if(physicalHeld.length){note('physical-held');return false;}
    const x=await inputs(frame.page),live=()=>frame.current()&&x?.live()===true;
    if(!live()){note('input-held');return false;}
    const record=await createBundledCompletedVisualFrameRecord({pack:x.p,page:frame.page,body:x.body,image:x.image,geometry:x.geometry,before:frame.originalPNG,after:frame.png,width:frame.canvasWidth,height:frame.canvasHeight,rows:frame.rows,layout:frame.layout,overflow:physicalHeld,captureRecipe:identity.recipe,packageSHA:null,localCapture:true,beforeCaptureSHA:frame.originalPNGSHA,afterCaptureSHA:frame.pngSHA});
    if(!record||!live()||record.beforeSHA!==frame.originalPNGSHA||record.afterSHA!==frame.pngSHA){note('record-held');return false;}
    const result=await store.saveVisualPage(identity,record,{generation,current:live,body:x.body,image:x.image,geometry:x.geometry,source,ordinaryBodyToken:x.token});
    note(result===true||result?.saved?'saved':(['missing-document','deleted','changed','capacity','source','reading','frame','digest'].includes(result?.reason)?'store-'+result.reason:'store-held'));return result;
   }catch{note('exception');return false;}
  }
 };
}
