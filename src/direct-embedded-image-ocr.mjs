// Ordinary OCR can read a fully visible named opaque bitmap directly. This
// is source reading only, never a proof of original-page replacement/Save.
const valid=r=>r&&['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.w>0&&r.h>0;
const intersects=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)&&Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((x,i)=>Math.abs(x-b[i])<1e-6);
export function directEmbeddedImageOcrPlan({inventory,list,ops,raster,named,textRegions,rect,view,rotation,potentialWordmark}={}){
 try{
  if(potentialWordmark||rotation!==0||inventory?.vector!==false||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||inventory.annotationCount!==0||!Array.isArray(raster)||!raster.length||inventory.rasterCount!==raster.length||named?.length!==raster.length||typeof rect!=='function'||!Array.isArray(textRegions)||!textRegions.every(valid)||!Number.isFinite(view?.width)||!Number.isFinite(view?.height))return null;
  // No clipping, masks, forms, or changes to compositing/opacity are admitted.
  const excluded=new Set(['clip','eoClip','paintFormXObjectBegin','paintFormXObjectEnd','beginGroup','endGroup','setGState','beginAnnotation','endAnnotation','paintImageMaskXObject','paintImageMaskXObjectRepeat','paintImageMaskXObjectGroup','paintInlineImageXObject','paintInlineImageXObjectGroup','paintImageXObjectRepeat'].map(k=>ops[k]).filter(Number.isInteger));
  if(!Array.isArray(list?.fnArray)||list.fnArray.some(op=>excluded.has(op)))return null;
  const out=[];
  for(const n of named){
   if(typeof n.name!=='string'||!Number.isSafeInteger(n.width)||!Number.isSafeInteger(n.height)||n.width<1||n.height<1||!Number.isSafeInteger(n.width*n.height*4)||!Number.isSafeInteger(n.operatorIndex)||list.fnArray[n.operatorIndex]!==ops.paintImageXObject||raster.filter(b=>same(b,n.anchor)).length!==1)return null;
   const r=rect(n.anchor);if(!valid(r)||r.x<0||r.y<0||r.x+r.w>view.width+.001||r.y+r.h>view.height+.001||textRegions.some(t=>intersects(t,r))||out.some(t=>intersects(t,r))||out.some(t=>t.operatorIndex===n.operatorIndex))return null;
   out.push(Object.freeze({...r,name:n.name,operatorIndex:n.operatorIndex,width:n.width,height:n.height,ownerFigure:Object.freeze(n.anchor.slice())}));
  }
  // Potentially joined source fragments are not independent OCR images.
  // Adjacent one-pixel raster strips are source-composited even though their
  // rectangles do not overlap. Admit isolated small images, not partial art.
  if(out.some((a,i)=>out.slice(i+1).some(b=>((a.height===1||b.height===1)&&Math.abs(a.x-b.x)<1e-6&&Math.abs(a.w-b.w)<1e-6&&(Math.abs(a.y+a.h-b.y)<1e-6||Math.abs(b.y+b.h-a.y)<1e-6))||((a.width===1||b.width===1)&&Math.abs(a.y-b.y)<1e-6&&Math.abs(a.h-b.h)<1e-6&&(Math.abs(a.x+a.w-b.x)<1e-6||Math.abs(b.x+b.w-a.x)<1e-6)))))return null;
  return Object.freeze(out);
 }catch{return null;}
}
export function projectDirectEmbeddedOcrRows(rows,plan){
 if(!Array.isArray(rows)||!valid(plan)||!Number.isSafeInteger(plan.width)||!Number.isSafeInteger(plan.height)||plan.width<1||plan.height<1)return null;
 const map=b=>{if(!b||![b.x0,b.y0,b.x1,b.y1].every(Number.isFinite)||b.x0<0||b.y0<0||b.x1>plan.width||b.y1>plan.height||b.x1<=b.x0||b.y1<=b.y0)return null;return {x0:plan.x+b.x0*plan.w/plan.width,y0:plan.y+b.y0*plan.h/plan.height,x1:plan.x+b.x1*plan.w/plan.width,y1:plan.y+b.y1*plan.h/plan.height};};
 const out=[];
 for(const row of rows){const bbox=map(row?.bbox);if(!bbox)continue;const words=Array.isArray(row.words)?row.words.flatMap(w=>{const b=map(w.bbox);return b?[{...w,bbox:b}]:[]}):undefined;out.push({...row,bbox,...(words?{words}:{})});}
 return out;
}

// All source images are checked before the first OCR call; an unavailable
// image cannot cause a partially recognized page to be OCRed twice.
export async function recognizeDirectEmbeddedImages(plan,{readImage,createCanvas,recognize,current,observe}={}){
 if(!Array.isArray(plan)||!plan.length||typeof readImage!=='function'||typeof createCanvas!=='function'||typeof recognize!=='function'||typeof current!=='function'||!current())return null;
 const inputs=[];
 const release=c=>{if(c)c.width=c.height=0;};
 const make=(entry,image)=>{
  let canvas;
  try{
   canvas=createCanvas(entry.width,entry.height);const ctx=canvas.getContext('2d',{willReadFrequently:true});
   if(!ctx||canvas.width!==entry.width||canvas.height!==entry.height)throw Error('source canvas unavailable');
   const count=entry.width*entry.height;
   if(image.bitmap)ctx.drawImage(image.bitmap,0,0);
   else if(image.data?.length===count*4||image.data?.length===count*3){
    const frame=ctx.createImageData(entry.width,entry.height),b=frame.data,d=image.data;
    if(d.length===b.length)b.set(d);
    else for(let k=0;k<count;k++){b[k*4]=d[k*3];b[k*4+1]=d[k*3+1];b[k*4+2]=d[k*3+2];b[k*4+3]=255;}
    ctx.putImageData(frame,0,0);
   }else throw Error('source image unavailable');
   const rgba=ctx.getImageData(0,0,entry.width,entry.height).data;
   for(let i=3;i<rgba.length;i+=4)if(rgba[i]!==255)throw Error('source image composited');
   return canvas;
  }catch(error){release(canvas);throw error;}
 };
 // The PDF image objects are already source-cache owned. Retain their
 // references only, not a full-page collection of extra RGBA canvases.
 // Verify each actual allocation/opacity BEFORE any OCR, preventing fallback
 // from silently recognizing a partially completed page a second time.
 try{for(const entry of plan){
  if(!current())return null;
  const image=await readImage(entry);if(!current()||!image||image.width!==entry.width||image.height!==entry.height)return null;
  const canvas=make(entry,image);release(canvas);inputs.push(image);
 }}catch{return null;}
 if(!current())return null;
 const rows=[];
 for(let i=0;i<plan.length;i++){
  if(!current())throw Error('Direct figure source changed');
  let canvas;try{
   canvas=make(plan[i],inputs[i]);
   observe?.(i+1,plan.length,canvas.width*canvas.height);
   const seen=await recognize(canvas,11,true);
   if(!current())throw Error('Direct figure source changed');
   const mapped=projectDirectEmbeddedOcrRows(seen,plan[i]);if(!mapped)throw Error('Direct figure OCR response unavailable');
   for(const row of mapped)rows.push(row);
  }finally{release(canvas);}
 }
 return rows;
}

// When native text is genuinely present and every remaining graphic owner
// has its own disjoint source rectangle, OCR those local image crops, not
// the already readable native page. Unknown vector/annotation/raster paint
// cannot be silently skipped or counted as source-complete.
export function ordinaryRasterOnlyOcrPlan({ordinary,inventory,imageRegions,textRegions,named,width,height}={}){
 return ordinary===true&&inventory?.vector===false&&inventory?.unboundRaster===false&&inventory?.annotation===false&&inventory?.annotationUnknown===false&&inventory?.annotationCount===0&&Array.isArray(imageRegions)&&imageRegions.length>0&&inventory.rasterCount===imageRegions.length&&Array.isArray(named)&&named.length===imageRegions.length&&new Set(named.map(n=>n.operatorIndex)).size===named.length&&named.every(n=>Number.isSafeInteger(n.operatorIndex)&&Number.isSafeInteger(n.width)&&Number.isSafeInteger(n.height)&&n.width>1&&n.height>1&&imageRegions.filter(r=>same(r.ownerFigure,n.anchor)).length===1)&&imageRegions.every(r=>named.filter(n=>same(r.ownerFigure,n.anchor)).length===1)&&Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0&&imageRegions.every(r=>valid(r)&&r.x>=0&&r.y>=0&&r.x+r.w<=width&&r.y+r.h<=height)&&Array.isArray(textRegions)&&textRegions.length>0&&textRegions.every(valid)&&imageRegions.every((r,i)=>!textRegions.some(t=>intersects(r,t))&&!imageRegions.slice(i+1).some(q=>intersects(r,q)));
}
