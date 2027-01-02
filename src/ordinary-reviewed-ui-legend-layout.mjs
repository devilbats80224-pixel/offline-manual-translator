// Reflow an exact, independently reviewed flat legend panel. The source
// owner/crop lease remains with the caller. Color swatches are copied from
// the current original display, not reconstructed from inferred colors.
import {geometryFitSizes} from './geometry-fit-sizes.mjs';
const iw=q=>q[2]-q[0],ih=q=>q[3]-q[1],inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function layoutReviewedUILegend({regions,members,createCanvas,font,backgroundRGB}={}){
 let canvas;
 try{
  if(!regions?.length||!members?.length||!Array.isArray(backgroundRGB)||backgroundRGB.length!==3||backgroundRGB.some(v=>!Number.isInteger(v)||v<0||v>255))return null;
  const bounds=[Math.min(...regions.map(q=>q[0])),Math.min(...regions.map(q=>q[1])),Math.max(...regions.map(q=>q[2])),Math.max(...regions.map(q=>q[3]))];
  const [x,y]=bounds,w=iw(bounds),h=ih(bounds);
  if(!Number.isSafeInteger(w*h*4)||w<=0||h<=0||regions.some((q,i)=>q.some(v=>!Number.isSafeInteger(v))||iw(q)<=0||ih(q)<=0||regions.slice(0,i).some(r=>overlap(q,r)))||members.some(m=>!m.target||!m.swatch||!Number.isSafeInteger(m.swatch.width*m.swatch.height)||m.swatch.width<=0||m.swatch.height<=0))return null;
  canvas=createCanvas(w,h);const g=canvas.getContext('2d',{willReadFrequently:true});
  g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#141414';
  // Real spacing comes from the authored swatch dimensions; choose a
  // horizontal flow or wrap, rather than require the old tiny text rows.
  const gap=Math.max(...members.map(m=>m.swatch.width))/2;
  const ordered=regions.slice().sort((a,b)=>iw(b)*ih(b)-iw(a)*ih(a));
  let chosen=null;
  for(const size of geometryFitSizes(Math.max(...regions.map(ih)),{preferred:Number.MIN_VALUE,coordinateExtent:Math.max(w,h)})){
   g.font='bold '+size+'px '+font;
   const measured=members.map(m=>{const mt=g.measureText(m.target);return {m,mt,width:m.swatch.width+gap+Math.ceil(mt.actualBoundingBoxLeft+mt.actualBoundingBoxRight),height:Math.max(m.swatch.height,Math.ceil(mt.actualBoundingBoxAscent+mt.actualBoundingBoxDescent))};});
   if(measured.some(t=>![t.mt.actualBoundingBoxLeft,t.mt.actualBoundingBoxRight,t.mt.actualBoundingBoxAscent,t.mt.actualBoundingBoxDescent,t.width,t.height].every(Number.isFinite)||t.mt.actualBoundingBoxLeft+t.mt.actualBoundingBoxRight<=0||t.mt.actualBoundingBoxAscent+t.mt.actualBoundingBoxDescent<=0))continue;
   for(const q of ordered){
    const lines=[];let line=[],width=0;
    for(const t of measured){const need=Math.ceil(t.width);if(line.length&&width+gap+need>iw(q)){lines.push(line);line=[];width=0;}if(need>iw(q)){line=[];break;}width+=(line.length?Math.ceil(gap):0)+need;line.push(t);}
    if(line.length)lines.push(line);if(lines.flat().length!==members.length)continue;
    const heights=lines.map(l=>Math.max(...l.map(t=>t.height))),total=heights.reduce((a,b)=>a+b,0)+Math.ceil(gap)*(lines.length-1);
    if(total>=ih(q))continue;
    let yy=q[1]+Math.floor((ih(q)-total)/2),fits=[];
    for(const [i,l] of lines.entries()){let xx=q[0];for(const t of l){const sh=t.m.swatch.height,sw=t.m.swatch.width,box=[xx,yy,xx+Math.ceil(t.width),yy+heights[i]],baseline=yy+(heights[i]+t.mt.actualBoundingBoxAscent-t.mt.actualBoundingBoxDescent)/2;fits.push({...t,box,swatchXY:[xx,yy+Math.floor((heights[i]-sh)/2)],textXY:[xx+sw+gap+t.mt.actualBoundingBoxLeft,baseline]});xx=box[2]+Math.ceil(gap);}yy+=heights[i]+Math.ceil(gap);}
    if(fits.some(f=>!inside(f.box,q)))continue;
    chosen={fits,size};break;
   }
   if(chosen)break;
  }
  if(!chosen)return null;
  g.clearRect(0,0,w,h);g.font='bold '+chosen.size+'px '+font;g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#141414';
  // Validate each actual raster glyph independently, including the real
  // alpha footprint, before any source clearing is allowed.
  for(const f of chosen.fits){
   g.clearRect(0,0,w,h);g.fillText(f.m.target,f.textXY[0]-x,f.textXY[1]-y);
   const data=g.getImageData(0,0,w,h).data;let visible=false;
   for(let i=3;i<data.length;i+=4)if(data[i]){visible=true;const xx=x+(i-3)/4%w,yy=y+Math.floor((i-3)/4/w);if(xx<f.box[0]+f.m.swatch.width||xx>=f.box[2]||yy<f.box[1]||yy>=f.box[3])return null;}
   if(!visible)return null;
  }
  g.clearRect(0,0,w,h);g.fillStyle='rgb('+backgroundRGB.join(',')+')';for(const q of regions)g.fillRect(q[0]-x,q[1]-y,iw(q),ih(q));
  g.fillStyle='#141414';for(const f of chosen.fits){g.putImageData(f.m.swatch,f.swatchXY[0]-x,f.swatchXY[1]-y);g.fillText(f.m.target,f.textXY[0]-x,f.textXY[1]-y);}
  return {bounds,regions:regions.map(q=>q.slice()),image:g.getImageData(0,0,w,h),rows:chosen.fits.map(f=>({ordinal:f.m.ordinal,box:f.box.slice(),swatchXY:f.swatchXY.slice()})),size:chosen.size};
 }catch{return null;}finally{if(canvas)canvas.width=canvas.height=0;}
}

// A diagram title may wrap into a separately source-reviewed neighboring
// blank corner of that same panel. Preserve the original divider and all
// source graph pixels outside those two exact regions.
export function layoutReviewedUITitle({regions,members,createCanvas,font,backgroundRGB,value=false,align,inkRGB}={}){
 let canvas;
 try{
  if(regions?.length!==(value?1:2)||members?.length!==1||!value&&overlap(...regions))return null;
  if(inkRGB&&(!Array.isArray(inkRGB)||inkRGB.length!==3||inkRGB.some(v=>!Number.isInteger(v)||v<0||v>255)))return null;
  const foreground=inkRGB?'rgb('+inkRGB.join(',')+')':'#141414';
  const [source,dest=source]=regions,[x,y,r,b]=[Math.min(source[0],dest[0]),Math.min(source[1],dest[1]),Math.max(source[2],dest[2]),Math.max(source[3],dest[3])],w=r-x,h=b-y;
  if(!Number.isSafeInteger(w*h*4)||w<=0||h<=0)return null;
  canvas=createCanvas(w,h);const g=canvas.getContext('2d',{willReadFrequently:true}),[member]=members,parts=member.phrases;
  if(!Array.isArray(parts)||!parts.length||parts.some(t=>typeof t!=='string'||!t)||parts.join('')!==member.target)return null;
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=foreground;
  let plan;
  for(const size of geometryFitSizes(ih(dest),{preferred:Number.MIN_VALUE,coordinateExtent:Math.max(w,h)})){
   g.font='bold '+size+'px '+font;
   const lines=[];let line='';
   for(const char of parts){const m=g.measureText(line+char);if(line&&m.actualBoundingBoxLeft+m.actualBoundingBoxRight>=iw(dest)){lines.push(line);line='';}line+=char;}
   if(line)lines.push(line);
   const metrics=lines.map(t=>g.measureText(t)),heights=metrics.map(m=>Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
   const total=heights.reduce((a,b)=>a+b,0)+Math.ceil(size-heights[0]>0?size-heights[0]:0)*(lines.length-1);
   if(total>=ih(dest)||metrics.some(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight>=iw(dest))||heights.some(v=>!(v>0)))continue;
   let yy=dest[1]+(ih(dest)-total)/2;const pos=[];
   for(const [i,m] of metrics.entries()){pos.push([dest[0]+(value&&align!=='center'?0:(iw(dest)-m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2)+m.actualBoundingBoxLeft,yy+m.actualBoundingBoxAscent]);yy+=heights[i]+(lines.length>1?(total-heights.reduce((a,b)=>a+b,0))/(lines.length-1):0);}
   g.clearRect(0,0,w,h);for(const [i,t]of lines.entries())g.fillText(t,pos[i][0]-x,pos[i][1]-y);
   let visible=false,clipped=false;const data=g.getImageData(0,0,w,h).data;
   for(let k=3;k<data.length;k+=4)if(data[k]){visible=true;const xx=x+(k-3)/4%w,yy=y+Math.floor((k-3)/4/w);if(xx<dest[0]||xx>=dest[2]||yy<dest[1]||yy>=dest[3])clipped=true;}
   if(visible&&!clipped){plan={size,lines,pos};break;}
  }
  if(!plan)return null;
  g.clearRect(0,0,w,h);g.fillStyle='rgb('+backgroundRGB.join(',')+')';for(const q of regions)g.fillRect(q[0]-x,q[1]-y,iw(q),ih(q));g.fillStyle=foreground;g.font='bold '+plan.size+'px '+font;
  for(const [i,t]of plan.lines.entries())g.fillText(t,plan.pos[i][0]-x,plan.pos[i][1]-y);
  return {bounds:[x,y,r,b],regions:regions.map(q=>q.slice()),image:g.getImageData(0,0,w,h),rows:[{ordinal:member.ordinal,box:dest.slice()}],size:plan.size};
 }catch{return null;}finally{if(canvas)canvas.width=canvas.height=0;}
}
