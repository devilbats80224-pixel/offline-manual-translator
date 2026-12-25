// Guard an unowned projected raster cell between two disjoint contextual
// native text tiles. The original masks and source row bindings are unchanged.
// No clearance is granted for any foreign geometry or visible target ink.
const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function opposingTileSeamPlan(rects,transforms,foreign=[]){
 if(!Array.isArray(rects)||rects.length!==2||!rects.every(valid)||!Array.isArray(transforms)||!transforms.length||
  !Array.isArray(foreign)||!foreign.every(valid)||overlap(rects[0],rects[1]))return null;
 const [a,b]=rects,upper=a[1]>=b[3]?0:b[1]>=a[3]?1:-1;
 if(upper<0)return null;
 const lower=1-upper,u=rects[upper],l=rects[lower];
 if(Math.min(u[2],l[2])<=Math.max(u[0],l[0]))return null;
 const protectedBand=[Math.min(u[0],l[0]),l[1],Math.max(u[2],l[2]),u[3]];
 if(foreign.some(r=>overlap(r,protectedBand)))return null;
 const clips=rects.map(r=>r.slice());
 let cells=0;
 for(const t of transforms){
  if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[1]!==0||t[2]!==0||t[3]!==-t[0])return null;
  const y=p=>t[3]*p+t[5],inverse=p=>(p-t[5])/t[3];
  const uBottom=Math.ceil(y(u[1])),lTop=Math.floor(y(l[3]));
  if(uBottom<=lTop)continue;
  // Disjoint PDF rectangles can share at most one rounded raster row.
  if(uBottom-lTop!==1)return null;
  clips[upper][1]=Math.max(clips[upper][1],inverse(lTop));
  clips[lower][3]=Math.min(clips[lower][3],inverse(uBottom));
  cells++;
 }
 return cells&&clips.every(valid)?{clips,cells}:null;
}
// The clip may discard only verified opaque-white target backing, never
// text, symbols, colored pixels or undecidable alpha. Include the full
// partially covered sample rather than accepting fractional visible ink.
export function whiteOpposingClipMargin(data,width,height,rect,clip){
 if(!valid(rect)||!valid(clip)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||
  !data||data.length!==width*height*4||rect[0]!==clip[0]||rect[2]!==clip[2]||clip[1]<rect[1]||clip[3]>rect[3])return false;
 const ratio=height/(rect[3]-rect[1]),top=Math.ceil((rect[3]-clip[3])*ratio),bottom=Math.ceil((clip[1]-rect[1])*ratio);
 if(top+bottom>=height)return false;
 for(let y=0;y<height;y++)if(y<top||y>=height-bottom)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;if(data[i]!==255||data[i+1]!==255||data[i+2]!==255||data[i+3]!==255)return false;
 }
 return true;
}
