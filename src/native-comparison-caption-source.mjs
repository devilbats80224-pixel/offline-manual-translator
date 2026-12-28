// Closed before/after photograph captions. This classifier is not a reading,
// paint or source-ownership grant; the calling native runtime re-proves the
// independently pinned original page, rows, owners and recovered glyph.
export function comparisonCaptionPair({left,right,leftBoxes,rightBoxes,source,target}={}){
 try{
  if(left!=='Before'||right!=='After'||!['Before','After'].includes(source)||target!==(source==='Before'?'之前':'之後'))return false;
  if(!Array.isArray(leftBoxes)||leftBoxes.length!==1||!Array.isArray(rightBoxes)||rightBoxes.length!==1)return false;
  const [a]=leftBoxes,[b]=rightBoxes;
  if(![a,b].every(r=>r&&['x','y','w','h'].every(k=>Number.isFinite(r[k]))&&r.w>0&&r.h>0))return false;
  const h=Math.min(a.h,b.h);
  // Distinct left/right caption islands, not the two words of one phrase.
  return Math.max(a.h,b.h)<=h*1.25&&Math.abs(a.y-b.y)<=h*.25&&
   b.x-a.x-a.w>=Math.max(a.w,b.w)&&b.x-a.x-a.w<=h*64;
 }catch{return false;}
}

// Every external current/proof callback is followed by the same exact
// callback-free readback. A failed observed readback revokes permanently.
export function createComparisonCaptionCurrent(sealed,checks){
 let valid=true;
 return ()=>{if(!valid)return false;try{
  if(sealed()!==true)return valid=false;
  for(const check of checks)if(check()!==true||sealed()!==true)return valid=false;
  return true;
 }catch{return valid=false;}};
}
