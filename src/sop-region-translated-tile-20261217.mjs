// Narrow local-only receiver renderer. Requires an independent native text match;
// image-only OCR cannot certify that black pixels within a glyph box are not artwork.
export function composeTextTile(crop,translated,source,proof){
 const {width:w,height:h}=crop;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<20||h<12||w>1000||h>250||
    crop.data.length!==4*w*h||translated.length!==crop.data.length||!proof||
    !Array.isArray(proof.lines)||proof.lines.length!==1||!proof.translationVerified)return null;
 const line=proof.lines[0];
 const key=t=>typeof t==='string'?t.normalize('NFKC').replace(/\s+/gu,' ').trim():'';
 if(!key(source)||key(source)!==key(line.text)||key(source)!==key(proof.nativeText)||
    !Number.isFinite(line.confidence)||line.confidence<90)return null;
 const r=line.bbox;
 if(!r||![r.x0,r.y0,r.x1,r.y1].every(Number.isFinite))return null;
 const x0=Math.floor(r.x0)-1,y0=Math.floor(r.y0)-1,x1=Math.ceil(r.x1)+1,y1=Math.ceil(r.y1)+1;
 if(x0<1||y0<1||x1>=w||y1>=h||x1-x0<8||y1-y0<5||x1-x0<2*(y1-y0))return null;
 const rgb=Array.from(crop.data.slice(0,3)), out=new Uint8ClampedArray(4*w*h);
 if(Math.min(...rgb)<245||new Set(rgb).size!==1)return null;
 let erased=0,ink=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4;
  const allowed=x>=x0&&x<x1&&y>=y0&&y<y1;
  const orig=Array.from(crop.data.slice(p,p+3)), diff=orig.some((v,i)=>v!==rgb[i]);
  if(crop.data[p+3]!==255||(diff&&(!allowed||new Set(orig).size!==1||orig[0]>rgb[0])))return null;
  const alpha=translated[p+3];
  if(alpha&&!allowed)return null;
  if(alpha){
   const val=translated[p];if(val!==translated[p+1]||val!==translated[p+2]||val>65)return null;
   ink++;
  }
  if(diff)erased++;
  // The one-line ownership checks still cover the entire original crop.
  // A few *blank* pixels outside the OCR ink envelope can be safely painted:
  // the live canvas uses a different sampling grid, especially LCD text.
  // Actual source ink outside that envelope remains a hard rejection above.
  let fringe=false;
  if(!diff&&!alpha&&x>x0-5&&x<x1+5&&y>y0-5&&y<y1+5&&x>0&&y>0&&x<w-1&&y<h-1){
   for(let dy=-5;dy<=5&&!fringe;dy++)for(let dx=-5;dx<=5;dx++){
    const u=x+dx,v=y+dy;
    if(dx*dx+dy*dy>25||u<x0||u>=x1||v<y0||v>=y1)continue;
    if(crop.data[(v*w+u)*4]!==rgb[0]){fringe=true;break;}
   }
  }
  if(diff||alpha||fringe){
   for(let c=0;c<3;c++)out[p+c]=Math.round((translated[p+c]*alpha+rgb[c]*(255-alpha))/255);
   out[p+3]=255;
  }
 }
 if(!erased||!ink||erased/((x1-x0)*(y1-y0))>.65)return null;
 return {width:w,height:h,data:out};
}

export async function regionPng(crop,source,translation,proof){
 if(!/\p{Script=Han}/u.test(translation)||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=crop.width;canvas.height=crop.height;
 try{
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx||!proof?.lines?.[0]?.bbox)return null;
  const {x0,y0,x1,y1}=proof.lines[0].bbox;
  const font=Math.floor((y1-y0)*.72);
  if(font<8)return null;
  ctx.font=font+'px sans-serif';
  const metrics=ctx.measureText(translation);
  const ascent=metrics.actualBoundingBoxAscent,descent=metrics.actualBoundingBoxDescent;
  if(!Number.isFinite(ascent+descent)||metrics.width>x1-x0-2||ascent+descent>y1-y0-2)return null;
  ctx.fillStyle='#000';ctx.fillText(translation,x0+1,y0+1+ascent);
  const next=composeTextTile(crop,ctx.getImageData(0,0,crop.width,crop.height).data,source,proof);
  if(!next)return null;
  ctx.putImageData(new ImageData(next.data,next.width,next.height),0,0);
  return await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
 }finally{canvas.width=canvas.height=0;}
}

// The original page is never replaced. Only independently-owned source glyphs
// and new glyphs inside the verified line band may produce opaque output.
export function composeLayeredRegion(base,occupied,target,translated,fringe=0){
 if(!base?.data||[occupied,target,translated].some(v=>v?.length!==base.data.length))return null;
 const {width:w,height:h}=base,out=new Uint8ClampedArray(w*h*4);
 let draw=0,erase=0;
 for(let i=0;i<out.length;i+=4){
  const a=translated[i+3];
  if(a)draw++;
  if(target[i+3])erase++;
  if(!a&&!target[i+3]){
   // The browser scales the proof raster to the visible PDF canvas: cover an
   // antialias fringe extending no more than three local proof pixels, never
   // a protected-paint pixel. Source/figure ownership was proved separately.
   if(!fringe||occupied[i+3])continue;
   const x=i/4%w,y=Math.floor(i/4/w);
   let near=false;
   for(let dy=-fringe;dy<=fringe&&!near;dy++)for(let dx=-fringe;dx<=fringe;dx++){
    if(dx*dx+dy*dy>fringe*fringe||x+dx<0||y+dy<0||x+dx>=w||y+dy>=h)continue;
    if(target[((y+dy)*w+x+dx)*4+3]){near=true;break;}
   }
   if(!near)continue;
  }
  if(occupied[i+3]||base.data[i+3]!==255)return null;
  for(let c=0;c<3;c++)out[i+c]=Math.round((translated[i+c]*a+base.data[i+c]*(255-a))/255);
  out[i+3]=255;
 }
 return draw&&erase?out:null;
}
export async function layeredRegionPng(crop,translation,{band,base,occupied,target}){
 if(!/\p{Script=Han}/u.test(translation)||typeof document==='undefined')return null;
 const {width:w,height:h}=crop,can=Object.assign(document.createElement('canvas'),{width:w,height:h});
 try{
  const ctx=can.getContext('2d',{willReadFrequently:true}),{left,right,top,bottom,baseline}=band;
  for(let size=Math.min(40,Math.floor((bottom-top)*.66));size>=10;size--){
   ctx.font=size+'px sans-serif';ctx.textBaseline='alphabetic';
   const m=ctx.measureText(translation);
   if(m.width>right-left-2||baseline-m.actualBoundingBoxAscent<top||baseline+m.actualBoundingBoxDescent>bottom)continue;
   const first=Math.floor(left)+1;
   ctx.clearRect(0,0,w,h);ctx.fillStyle='#000';ctx.fillText(translation,first,Math.floor(baseline));
   const data=composeLayeredRegion(base,occupied,target,ctx.getImageData(0,0,w,h).data,3);
   if(!data)continue;
   ctx.putImageData(new ImageData(data,w,h),0,0);
   return await new Promise(resolve=>can.toBlob(resolve,'image/png'));
  }
  return null;
 }finally{can.width=can.height=0;}
}
