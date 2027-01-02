// Independent test-only attribution. No renderer acceptance, no changed
// production masks, and no fixed count exemption for the historical band.
import {dualBomPixelProof} from './public-dual-bom-visual.mjs';
const same=(a,b,i)=>[0,1,2,3].every(k=>a[i+k]===b[i+k]);
const white=(a,i)=>[0,1,2,3].every(k=>a[i+k]===255);
const inBox=([l,t,r,b],x,y)=>x>=l&&x<r&&y>=t&&y<b;
export function reconcileRetainedCompactBand({original,independent,actual,prior,expected,width,height,boxes,band,masks,historicalOwned}={}){
 try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||width*height>2_000_000||!Number.isSafeInteger(historicalOwned)||historicalOwned<0)return null;
  const frames=[original,independent,actual,prior,expected];
  if(frames.some(p=>!(p instanceof Uint8Array||p instanceof Uint8ClampedArray)||p.length!==width*height*4)||new Set(frames.map(p=>p.buffer)).size!==frames.length)return null;
  const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=width&&q[3]<=height&&q[0]<q[2]&&q[1]<q[3];
  const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  if(!valid(band)||!Array.isArray(masks)||masks.length!==2||!masks.every(valid)||!Array.isArray(boxes)||!boxes.length||!boxes.every(valid)||boxes.some((a,i)=>boxes.some((b,j)=>i!==j&&overlap(a,b))))return null;
  const restored=new Uint8ClampedArray(actual);let changed=0,bandRemoved=0;
  for(let y=band[1];y<band[3];y++)for(let x=band[0];x<band[2];x++){const i=(y*width+x)*4;if(!same(original,independent,i))return null;}
  for(const [l,t,r,b] of boxes)for(let y=t;y<b;y++)for(let x=l;x<r;x++){
   const i=(y*width+x)*4;
   if(!same(original,independent,i)||!same(actual,expected,i))return null;
   if(same(prior,expected,i))continue;
   if(!same(prior,independent,i)||masks.some(q=>inBox(q,x,y)))return null;
   if(inBox(band,x,y)){if(white(prior,i)||!white(expected,i))return null;bandRemoved++;}
   restored.set(prior.subarray(i,i+4),i);changed++;
  }
  if(!changed||bandRemoved!==historicalOwned)return null;
  const initial=dualBomPixelProof({before:original,after:actual,width,height,channels:4,band,masks});
  const restoredProof=dualBomPixelProof({before:original,after:restored,width,height,channels:4,band,masks});
  if(!initial||!restoredProof||initial.protectedChanged!==bandRemoved||restoredProof.protectedChanged!==0||initial.protectedPixels!==restoredProof.protectedPixels||JSON.stringify(initial.rows)!==JSON.stringify(restoredProof.rows))return null;
  return {changed,bandRemoved,restoredProof};
 }catch{return null;}
}
