// Caller must bind actual
// PDF text ops and the independent vector path on the display render first.
export function verifiedTwoCaptionTiles({original,withoutText,withoutTextOrUnderline,width,height,tiles,underline}){
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
    width*height>12_000_000||![original,withoutText,withoutTextOrUnderline].every(a=>ArrayBuffer.isView(a)&&a.BYTES_PER_ELEMENT===1&&a.length===width*height*4)||
    tiles?.length!==2)return null;
 const isRect=r=>r&&[r.l,r.t,r.r,r.b].every(Number.isSafeInteger)&&r.l>=0&&r.t>=0&&r.r<=width&&r.b<=height&&r.r>r.l&&r.b>r.t;
 const inside=(r,x,y)=>x>=r.l&&x<r.r&&y>=r.t&&y<r.b;
 if(!isRect(underline)||tiles.some(r=>!isRect(r)||r.r-r.l>800||r.b-r.t>110||!ArrayBuffer.isView(r.ink)||r.ink.BYTES_PER_ELEMENT!==1||r.ink.length!==(r.r-r.l)*(r.b-r.t)*4)||
    tiles[0].b>tiles[1].t||underline.l<tiles[0].l||underline.r>tiles[0].r||underline.t<tiles[0].t||underline.b>tiles[0].b)return null;
 const l=Math.min(...tiles.map(t=>t.l)),r=Math.max(...tiles.map(t=>t.r)),t=tiles[0].t,b=tiles[1].b,w=r-l,h=b-t;
 if(w>800||h>220)return null;
 const out=new Uint8ClampedArray(w*h*4), sourceInk=[0,0],targetInk=[0,0];
 let underlineInk=0;
 const changed=(a,b,i)=>a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;
  const k=inside(tiles[0],x,y)?0:inside(tiles[1],x,y)?1:-1;
  const sourceChange=changed(original,withoutText,i),vector=changed(withoutText,withoutTextOrUnderline,i);
  if(vector&&!(k===0&&inside(underline,x,y)))return null;
  if(k<0){if(sourceChange)return null;continue;}
  const tile=tiles[k], j=((y-tile.t)*(tile.r-tile.l)+x-tile.l)*4, alpha=tile.ink[j+3]/255;
  if(withoutTextOrUnderline[i]!==255||withoutTextOrUnderline[i+1]!==255||withoutTextOrUnderline[i+2]!==255||withoutTextOrUnderline[i+3]!==255)return null;
  if(vector)underlineInk++;
  if(sourceChange){
   const lo=Math.min(original[i],original[i+1],original[i+2]),hi=Math.max(original[i],original[i+1],original[i+2]);
   // Retain unsupported colored text rather than recasting it as black.
   if(lo<160&&hi-lo>96&&!vector)return null;
   sourceInk[k]++;
  }
  if(alpha){
   if(vector||x<=tile.l||x>=tile.r-1||y<=tile.t||y>=tile.b-1)return null;
   targetInk[k]++;
  }
  // Once BOTH bounded slots and every backing pixel are proved, cover both
  // whole slots. PDFKit and PDF.js do not antialias the same native glyph
  // footprint, so an ink-only mask exposes old edge pixels on export.
  // A source-only render retains the independently proved underline;
  // the gap and all pixels beyond both slots remain strictly transparent.
  const z=((y-t)*w+x-l)*4;
  for(let c=0;c<3;c++)out[z+c]=Math.round(withoutText[i+c]*(1-alpha)+tile.ink[j+c]*alpha);
  out[z+3]=255;
 }
 if(underlineInk<3||sourceInk.some(n=>n<12)||targetInk.some(n=>n<12))return null;
 return {l,t,w,h,rgba:out,sourceInk,targetInk,underlineInk};
}
