// A bounded display-space frame for an OCR box on a right-angle PDF page.
// No raw tool/operator index is a substitute for the paint-intent pixel proof.
const goodBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const bounds=points=>[
 Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),
 Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
const corners=([l,b,r,t])=>[[l,b],[r,b],[r,t],[l,t]];
const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<1e-6;
export function rotatedRasterOcrFrame({viewport:v,rotation,box,figure,protectedBoxes=[],inwardPad=[2.4,2.4,2.4,2.4],reviewedWordmark=false}){
 if(![90,180,270].includes(rotation)||v?.rotation!==rotation||!goodBox(box)||!goodBox(figure)||
    !Array.isArray(protectedBoxes)||protectedBoxes.some(x=>!goodBox(x))||
    !Array.isArray(inwardPad)||inwardPad.length!==4||inwardPad.some(p=>!Number.isFinite(p)||p<.5||p>2.4)||
    ![v.scale,v.width,v.height].every(Number.isFinite)||v.scale<=0||v.width*v.height>12e6||
    typeof v.convertToViewportPoint!=='function'||typeof v.convertToPdfPoint!=='function')return null;
 const s=v.scale, expected={90:[0,s,s,0],180:[-s,0,0,s],270:[0,-s,-s,0]}[rotation];
 if(v.transform?.length!==6||!v.transform.every(Number.isFinite)||!expected.every((x,i)=>near(v.transform[i],x)))return null;
 const toViewport=(...coords)=>v.convertToViewportPoint(...coords);
 const toPdf=(...coords)=>v.convertToPdfPoint(...coords);
 if(!contains(figure,box))return null;
 const expanded=box.map((v,i)=>v+(i<2?-1:1)*inwardPad[i]);
 const [l,t,r,b]=bounds(corners(expanded).map(p=>toViewport(...p)));
 const [fl,ft,fr,fb]=bounds(corners(figure).map(p=>toViewport(...p)));
 const pixelRect=[Math.max(Math.ceil(fl),Math.floor(l)),Math.max(Math.ceil(ft),Math.floor(t)),
  Math.min(Math.floor(fr),Math.ceil(r)),Math.min(Math.floor(fb),Math.ceil(b))];
 const [L,T,R,B]=pixelRect,w=R-L,h=B-T;
 if(L<0||T<0||R>v.width||B>v.height||w<14||h<12||w*h>350000||h/s>(reviewedWordmark?42:28)||w/s>520)return null;
 const pdfBox=bounds(corners(pixelRect).map(p=>toPdf(...p)));
 if(!goodBox(pdfBox)||!contains(figure,pdfBox)||protectedBoxes.some(x=>overlap(x,pdfBox)))return null;
 const [x,y]=toPdf(L,B), theta=rotation*Math.PI/180,
  expectedCorners=[[x,y,L,B],[x+w/s*Math.cos(theta),y+w/s*Math.sin(theta),R,B],
   [x-h/s*Math.sin(theta),y+h/s*Math.cos(theta),L,T]];
 if(!expectedCorners.every(([xp,yp,X,Y])=>toViewport(xp,yp).every((v,i)=>near(v,i?Y:X))))return null;
 return {pixelRect,pdfBox,stamp:{x,y,width:w/s,height:h/s,rotate:rotation}};
}
export function verifiedExclusiveRasterInk({w,h,original,withoutNative,withoutRaster}){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<14||h<12||w*h>350000||
    ![original,withoutNative,withoutRaster].every(p=>p?.length===w*h*4))return 0;
 let marked=0;
 for(let x=0,y=0,i=0;i<original.length;i+=4){
  if(original[i+3]!==255||withoutNative[i+3]!==255||withoutRaster[i+3]!==255)return 0;
  for(let k=0;k<3;k++)if(original[i+k]!==withoutNative[i+k]||withoutRaster[i+k]<250)return 0;
  if(Math.min(original[i],original[i+1],original[i+2])<242){
   if(x<3||x>=w-3||y<3||y>=h-3)return 0;
   marked++;
  }
  if(++x===w){x=0;y++}
 }
 return marked>=12?marked:0;
}

// Reference is scoped to the parsed stream for this exact document/render
// version. Live optimized callbacks are not assumed to share the same types.
export function parsedRasterGroupIdentity(list, paintImageOp, indices,{reviewedWordmark=false}={}){
 if(!Array.isArray(indices)||indices.length<(reviewedWordmark?1:2)||indices.length>8||!Number.isInteger(paintImageOp)||
   !indices.every((i,k)=>Number.isSafeInteger(i)&&i>=2&&i+2<list?.fnArray?.length&&(k===0||i>indices[k-1])))return null;
 const records=[];
 for(const i of indices){
  const row=list.argsArray?.[i], ops=Array.from(list.fnArray.slice(i-2,i+3));
  if(list.fnArray[i]!==paintImageOp||!Array.isArray(row)||typeof row[0]!=='string'||!row[0]||
    ![row[1],row[2]].every(Number.isSafeInteger)||row[1]<1||row[2]<1||!ops.every(Number.isInteger))return null;
  records.push([i,row[0],row[1],row[2],ops]);
 }
 return JSON.stringify(records);
}
