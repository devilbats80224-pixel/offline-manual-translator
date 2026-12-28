// Candidate source-only optimization. The only removable source pixels
// are actual opaque pure white pixels outside the entire observed ink
// extent. Preserve a margin derived from existing source text geometry.
// This is one exact crop, never segmentation or evidence of blank content.
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
export function exactWhiteOcrMargin(pixels,width,height,textRegions){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
     !(pixels instanceof Uint8ClampedArray)||Object.getPrototypeOf(pixels)!==Uint8ClampedArray.prototype||
     !(pixels.buffer instanceof ArrayBuffer)||!Number.isSafeInteger(width*height*4)||pixels.length!==width*height*4||
     !Array.isArray(textRegions)||!textRegions.length)return null;
  let padding=0;
  for(let i=0;i<textRegions.length;i++){
   const r=own(textRegions,String(i)),x=own(r,'x'),y=own(r,'y'),w=own(r,'w'),h=own(r,'h');
   if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)return null;
   padding=Math.max(padding,Math.ceil(h));
  }
  if(!Number.isSafeInteger(padding)||padding<1)return null;
  let left=width,top=height,right=0,bottom=0;
  // All antialiased, colored, translucent and isolated pixels count as ink.
  // No contrast, confidence, component-size, text or white-background
  // heuristic can remove one of them.
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const p=(y*width+x)*4;
   if(pixels[p]===255&&pixels[p+1]===255&&pixels[p+2]===255&&pixels[p+3]===255)continue;
   left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
  }
  if(right<=left||bottom<=top)return null; // no inferred blank-page claim
  left=Math.max(0,left-padding);top=Math.max(0,top-padding);right=Math.min(width,right+padding);bottom=Math.min(height,bottom+padding);
  const w=right-left,h=bottom-top;
  if(w===width&&h===height)return null;
  const result=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)result.set(pixels.subarray(((top+y)*width+left)*4,((top+y)*width+right)*4),y*w*4);
  return Object.freeze({x:left,y:top,width:w,height:h,originalWidth:width,originalHeight:height,pixels:result});
 }catch{return null;}
}
