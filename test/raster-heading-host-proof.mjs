// Independent actual candidate host comparison; the only permitted change
// inside the original raster band is the exact measured native row tile.
export function rasterHeadingBandProof({before,after,width,height,channels,band,tile},documentLike=globalThis.document){
 if(before===undefined&&after===undefined){
  const a=documentLike?.getElementById('pdf-compare-before'),b=documentLike?.getElementById('pdf-compare-after');
  if(!a||!b||a.width!==width||a.height!==height||b.width!==width||b.height!==height)return null;
  before=a.getContext('2d').getImageData(0,0,width,height).data;
  after=b.getContext('2d').getImageData(0,0,width,height).data;channels=4;
 }
 const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=width&&q[3]<=height&&q[0]<q[2]&&q[1]<q[3];
 if(!rect(band)||!rect(tile)||![3,4].includes(channels)||!before||!after||before.length!==width*height*channels||after.length!==before.length||
    tile[0]<band[0]||tile[1]<band[1]||tile[2]>band[2]||tile[3]>band[3])return null;
 let protectedPixels=0,protectedChanged=0,changed=0,removed=0,added=0;
 for(let y=band[1];y<band[3];y++)for(let x=band[0];x<band[2];x++){
  const k=(y*width+x)*channels,hit=x>=tile[0]&&x<tile[2]&&y>=tile[1]&&y<tile[3],different=Array.from({length:channels},(_,i)=>i).some(i=>before[k+i]!==after[k+i]);
  if(!hit){protectedPixels++;if(different)protectedChanged++;continue;}
  if(different){changed++;const a=Math.max(before[k],before[k+1],before[k+2]),b=Math.max(after[k],after[k+1],after[k+2]);if(a<=128&&b>=200)removed++;if(b<=128&&a>=200)added++;}
 }
 return {protectedPixels,protectedChanged,changed,removed,added};
}

// Observe subsequent requested pages only after evaluating the earlier strict
// assertion. A later browser or diagnostic failure cannot erase that first
// real failure, nor can a failed later page become a passing result.
export async function collectRasterHeadingChecks(items,check){
 let firstError,failed=false;
 for(const item of items){
  try{await check(item);}catch(error){if(!failed){failed=true;firstError=error;}}
 }
 if(failed)throw firstError;
}
