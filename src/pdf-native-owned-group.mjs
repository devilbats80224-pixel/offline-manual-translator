// Experimental paired-render ownership check. Not called by any UI or
// exporter. The same already-verified original page and viewport are required
// for all readers; the source hashes, byte/operator identity and distinct
// render construction are established by an external trusted adapter.
//
// original: untouched PDF
// omitted: independently reopened attempted edit
// owned: reference paint with only the whole authorized glyph/mark group
// retained: separate reference paint after only that group was withheld
//
// Ownership is a proof about actual ink, not a tolerance on positions.
// Four small raster strips are compared at a time.
export function proveIndependentNativeInkGroup({width,height,group,original,owned,omitted,retained}={}){
 const readers=[original,owned,omitted,retained],dimensions=[width,height];
 if(dimensions.some(v=>!Number.isSafeInteger(v)||v<1)||!Number.isSafeInteger(width*height*4)||
    !Array.isArray(group)||group.length!==4||group.some(v=>!Number.isSafeInteger(v))||
    group[0]<0||group[1]<0||group[2]>width||group[3]>height||group[0]>=group[2]||group[1]>=group[3]||
    readers.some(f=>typeof f!=='function'))return null;
 const [l,t,r,b]=group;
 const white=(row,i)=>row[i]===255&&row[i+1]===255&&row[i+2]===255&&row[i+3]===255;
 const equal=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
 let changed=0,foreign=0;
 for(let y=0;y<height;y+=32){
  const lines=Math.min(32,height-y),size=width*lines*4;
  let rows;
  try{rows=readers.map(f=>f(0,y,width,lines));}catch{return null;}
  if(rows.some(a=>!(a instanceof Uint8Array||a instanceof Uint8ClampedArray)||a.length!==size))return null;
  const [o,p,x,k]=rows;
  for(let i=0;i<size;i+=4){
   if(rows.some(a=>a[i+3]!==255)||!equal(x,k,i))return null;
   if(!white(k,i))foreign++;
   if(white(p,i)){
    if(!equal(o,k,i))return null;
    continue;
   }
   const col=i/4%width,row=y+Math.floor(i/4/width);
   if(col<l||col>=r||row<t||row>=b||!white(k,i)||!equal(o,p,i))return null;
   changed++;
  }
 }
 return changed?{changed,retained:foreign}:null;
}
