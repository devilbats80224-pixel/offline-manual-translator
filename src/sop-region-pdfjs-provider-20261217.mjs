import {provePdfRegionLayers} from './sop-region-pdfjs-layers-20261217.mjs';
const TEXT_ONLY=['dependency','save','restore','beginText','endText','setFont','setCharSpacing',
 'setWordSpacing','setHScale','setLeading','setTextMatrix','moveText','nextLine',
 'showText','showSpacedText','nextLineShowText','nextLineSetSpacingShowText','setFillRGBColor'];
// Fail closed for unknown geometry, or any modeled graphics intersecting the crop.
function safeDrawOperators(list,ops,v,crop){
 const allow=new Set(TEXT_ONLY.map(k=>ops[k]).filter(Number.isSafeInteger));
 let scaleX=1,scaleY=1,tx=0,ty=0;const stack=[];
 const intersects=(box)=>{
  if(!box||box.length!==4||!Array.from(box).every(Number.isFinite)||box[2]<=box[0]||box[3]<=box[1])return true;
  const a=v.convertToViewportPoint(tx+scaleX*box[0],ty+scaleY*box[1]);
  const b=v.convertToViewportPoint(tx+scaleX*box[2],ty+scaleY*box[3]);
  const [l,r]=[Math.min(a[0],b[0]),Math.max(a[0],b[0])];
  const [t,d]=[Math.min(a[1],b[1]),Math.max(a[1],b[1])];
  return l<=crop.x+crop.w+2&&r>=crop.x-2&&t<=crop.y+crop.h+2&&d>=crop.y-2;
 };
 for(const [i,op] of list.fnArray.entries()){
  const args=list.argsArray[i];
  if(op===ops.save){stack.push([scaleX,scaleY,tx,ty]);continue;}
  if(op===ops.restore){if(!stack.length)return false;[scaleX,scaleY,tx,ty]=stack.pop();continue;}
  if(op===ops.transform){
   if(!args||args.length!==6||!Array.from(args).every(Number.isFinite))return false;
   const [a,b,c,d,e,f]=args;if(b!==0||c!==0||a<=0||d<=0)return false;
   tx+=scaleX*e;ty+=scaleY*f;scaleX*=a;scaleY*=d;continue;
  }
  if(op===ops.constructPath){
   if(args?.[0]!==ops.fill||intersects(args?.[2]))return false;
   continue;
  }
  if(op===ops.paintImageXObject){
   if(!Array.isArray(args)||typeof args[0]!=='string'||intersects([0,0,1,1]))return false;
   continue;
  }
  if(op===ops.setLineWidth&&args?.[0]===0)continue;
  if(op===ops.setDash&&args?.[0]?.length===0&&args[1]===0)continue;
  if(!allow.has(op))return false;
 }
 return stack.length===0;
}
export async function verifiedPdfRegion(page,rect,{OPS,makeCanvas,annotationMode,optionalContentConfigPromise}){
 if((page.rotate??0)!==0||!(annotationMode===0))return null;
 const combined=await Promise.all([page.getOperatorList({annotationMode}),page.getTextContent(),page.getAnnotations()]);
 if(combined[2].length)return null;
 const v=page.getViewport({scale:2});
 const x=v.width*rect.x,y=v.height*rect.y,w=Math.ceil(v.width*rect.w),h=Math.ceil(v.height*rect.h);
 if(!Number.isFinite(x+y+w+h)||x<0||y<0||w<20||h<12||w>1000||h>250||
    rect.x+rect.w>1||rect.y+rect.h>1)return null;
 const layered=()=>provePdfRegionLayers(page,{list:combined[0],items:combined[1].items,v,
  box:{x,y,w:v.width*rect.w,h:v.height*rect.h},OPS,makeCanvas,annotationMode,optionalContentConfigPromise});
 if(!safeDrawOperators(combined[0],OPS,v,{x,y,w,h}))return layered();
 const hits=[];
 for(const item of combined[1].items){
  if(typeof item.str!=='string'||!item.str.trim())continue;
  const [a,b,c,d,l,o]=item.transform??[];
  if(![a,b,c,d,l,o,item.width,item.height].every(Number.isFinite)||b!==0||c!==0||a<=0||d<=0||
     item.dir!=='ltr'||item.width<=0||item.height<=0)return null;
  const [u,f]=v.convertToViewportPoint(l,o), scale=v.scale;
  const lft=u, rgt=u+item.width*scale, top=f-item.height*scale, bot=f+item.height*.3*scale;
  if(lft>=x+w||rgt<=x||top>=y+h||bot<=y)continue;
  if(lft<=x||rgt>=x+w||top<=y||bot>=y+h)return layered();
  hits.push(item.str);
 }
 if(hits.length!==1)return layered();
 const canvas=makeCanvas(w,h);
 try{
  // Draw onto transparency first so LCD-dependent subpixel antialiasing
  // cannot color a black glyph. Flatten rather than desaturate: genuine
  // colored source ink keeps its channels and the later safety gate holds it.
  const context=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
  if(!context)return null;
  await page.render({canvas,canvasContext:context,viewport:v,transform:[1,0,0,1,-x,-y],background:'rgba(0,0,0,0)',annotationMode}).promise;
  context.save();
  try{
   context.globalCompositeOperation='destination-over';context.fillStyle='white';context.fillRect(0,0,w,h);
  }finally{context.restore();}
  return {canvas,nativeText:hits[0],graphicsAbsent:true};
 }catch{canvas.width=canvas.height=0;return null;}
}
