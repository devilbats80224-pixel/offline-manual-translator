// Only a single native black label, emitted by one directly bound PDF text
// operation. The raster's bounding rectangle is never sufficient evidence.
export function nativeBlackLabelOp(source,box,items,list,ops){
 if(!/^[A-Za-z]{3,24}$/u.test(source)||![box.x,box.y,box.w,box.h].every(Number.isFinite))return null;
 const eq=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<.05;
 const same=items.filter(i=>i.str===source&&i.dir==='ltr'&&i.transform?.length===6&&
   eq(i.width,box.w)&&eq(i.height,box.h)&&eq(i.transform[4],box.x)&&eq(i.transform[5],box.y));
 if(same.length!==1)return null;
 const found=[],{fnArray:f,argsArray:a}=list;
 for(let i=0;i<f.length;i++){
  if(f[i]!==ops.showText||f[i+1]!==ops.endText||!Array.isArray(a[i]?.[0])||
    a[i][0].map(g=>g?.unicode??'').join('')!==source)continue;
  let j=i-1,black=false,valid=true;
  for(;j>=i-5&&[ops.setFillRGBColor,ops.setStrokeRGBColor].includes(f[j]);j--){
   if(a[j]?.[0]!=='#000000'){valid=false;break;}
   if(f[j]===ops.setFillRGBColor)black=true;
  }
  if(!valid||!black||f[j]!==ops.setTextMatrix||f[j-1]!==ops.setFont||f[j-2]!==ops.beginText)continue;
  const m=a[j]?.[0],size=a[j-1]?.[1],t=same[0].transform;
  if(m?.length!==6||!(size>0)||!eq(m[1],0)||!eq(m[2],0)||!(m[0]>0)||!(m[3]>0)||
    !eq(m[0]*size,t[0])||!eq(t[1],0)||!eq(t[2],0)||!eq(m[3]*size,t[3])||
    !eq(m[4],t[4])||!eq(m[5],t[5]))continue;
  found.push(i);
 }
 return found.length===1?found[0]:null;
}
export function opaquePaperAfterGlyphRemoval(normal,base,width,height,{boundBlackPdfOp=false}={}){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<12||height<12||width*height>18000||
    normal?.length!==width*height*4||base?.length!==normal.length||!base.every(v=>v===255))return false;
 let ink=0;
 for(let i=0;i<normal.length;i+=4){
  const a=normal[i];
  if(normal[i+3]!==255||!boundBlackPdfOp&&(normal[i+1]!==a||normal[i+2]!==a))return false;
  // Source LCD subpixel fringes are rendering artifacts only when the
  // caller independently removed the unique black PDF text operation.
  if(a===255&&normal[i+1]===255&&normal[i+2]===255)continue;
  const x=(i/4)%width,y=Math.floor(i/(4*width));
  if(x<2||x>=width-2||y<2||y>=height-2)return false;
  ink++;
 }
 return ink>=12&&ink<width*height*.55;
}
