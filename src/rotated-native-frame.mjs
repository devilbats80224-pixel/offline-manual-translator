// Display-space geometry for a single complete native glyph operation. No
// geometry is recovered from OCR or from a user-supplied PDF name.
export function rotatedNativeFrame(source,items,list,ops,viewport,rotation){
 if(![90,180,270].includes(rotation)||!source||source.length>85)return null;
 const found=items.filter(x=>x.str?.trim()===source&&x.dir==='ltr');
 if(found.length!==1)return null;
 const {transform,width}=found[0], [a,b,c,d,e,f]=viewport.transform,[g,h,i,j,k,l]=transform;
 const [xv,yv,xw,yw,x,y]=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];
 if(![xv,yv,xw,yw,x,y,width].every(Number.isFinite)||xv<=0||yw>=0||Math.abs(yv)>.01||Math.abs(xw)>.01)return null;
 const {fnArray:fn,argsArray:args}=list, indices=[];
 for(let n=1;n<fn.length-1;n++){
  if(fn[n]!==ops.showText||fn[n-1]!==ops.setTextMatrix||fn[n+1]!==ops.endText||
     !Array.isArray(args[n]?.[0])||args[n][0].map(v=>v?.unicode??'').join('').trim()!==source)continue;
  const raw=args[n-1]?.[0];
  if(raw?.length===6&&transform.every((v,i)=>Math.abs(v-raw[i])<.05))indices.push(n);
 }
 if(indices.length!==1)return null;
 const rect=[Math.floor(x),Math.floor(y+yw),Math.ceil(x+width*viewport.scale),Math.ceil(y-yw*.22)];
 const [L,T,R,B]=rect;
 if(L<0||T<0||R>viewport.width||B>viewport.height||R-L<8||B-T<10)return null;
 return {only:indices[0],rect,displayHeight:-yw,stampOrigin:viewport.convertToPdfPoint(L,B)};
}

export function splitNativeFromWhitePage(before,clean,width,rect){
 if(before.length!==clean.length||before.length%4||!Number.isSafeInteger(width)||width<1)return false;
 const [L,T,R,B]=rect;let removed=0;
 for(let k=0;k<before.length;k+=4){
  const x=k/4%width,y=Math.floor(k/4/width),inside=x>=L&&x<R&&y>=T&&y<B;
  if(inside&&(clean[k]!==255||clean[k+1]!==255||clean[k+2]!==255||clean[k+3]!==255))return false;
  if(before[k]===clean[k]&&before[k+1]===clean[k+1]&&before[k+2]===clean[k+2]&&before[k+3]===clean[k+3])continue;
  if(!inside)return false;
  removed++;
 }
 return removed>=12;
}
