// Both real candidate preview canvases and independent Poppler use the
// same source-space disjoint masks transformed at their actual raster size.
// No raw document pixels leave the browser or become an artifact.
export function dualBomPixelProof({before,after,width,height,channels,band,masks},documentLike=globalThis.document){
 if(!before&&!after){
  const a=documentLike.getElementById('pdf-compare-before'),b=documentLike.getElementById('pdf-compare-after');
  if(a?.width!==width||b?.width!==width||a.height!==height||b.height!==height)return null;
  before=a.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;
  after=b.getContext('2d',{willReadFrequently:true}).getImageData(0,0,width,height).data;channels=4;
 }
 const box=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||!Number.isSafeInteger(width*height)||width*height>15_000_000||
   ![3,4].includes(channels)||before?.length!==width*height*channels||after?.length!==before.length||
   !box(band)||!Array.isArray(masks)||masks.length!==2||!masks.every(r=>box(r)&&r[0]>=band[0]&&r[1]>=band[1]&&r[2]<=band[2]&&r[3]<=band[3])||
   Math.min(masks[0][2],masks[1][2])>Math.max(masks[0][0],masks[1][0])&&Math.min(masks[0][3],masks[1][3])>Math.max(masks[0][1],masks[1][1]))return null;
 let protectedChanged=0,protectedPixels=0;
 const rows=masks.map(()=>({changed:0,removed:0,added:0}));
 for(let y=band[1];y<band[3];y++)for(let x=band[0];x<band[2];x++){
  const p=(y*width+x)*channels,k=masks.findIndex(r=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3]);
  let different=false;for(let c=0;c<channels;c++)if(before[p+c]!==after[p+c])different=true;
  if(k<0){protectedPixels++;if(different)protectedChanged++;continue;}
  if(!different)continue;
  rows[k].changed++;
  const old=Math.min(before[p],before[p+1],before[p+2]),now=Math.min(after[p],after[p+1],after[p+2]);
  if(old<150&&now>175&&now-old>=40)rows[k].removed++;
  if(old>175&&now<150&&old-now>=40)rows[k].added++;
 }
 return {protectedChanged,protectedPixels,rows};
}
