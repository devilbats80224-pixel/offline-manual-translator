// A reviewed color is not permission to clear a rectangle. Only complete
// pigment components inside the approved glyph window may be knocked out.
const valid=(p,n)=>p?.length===4*n;
const contains=(w,x,y)=>x>=w[0]&&y>=w[1]&&x<w[2]&&y<w[3];
const same=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
const paper=(p,i)=>p[i]>=250&&p[i+1]>=250&&p[i+2]>=250&&p[i+3]===255;
const goodWindow=(z,w,h)=>Array.isArray(z)&&z.length===4&&z.every(Number.isSafeInteger)&&
 z[0]>=1&&z[1]>=1&&z[2]<=w-1&&z[3]<=h-1&&z[2]>z[0]&&z[3]>z[1];
export function verifiedRasterGlyphMask({w,h,window,ink,original,withoutNative,withoutRaster,report=()=>{}}){
 const reject=reason=>(report(reason),null);
 const n=w*h;
 if(![w,h].every(Number.isSafeInteger)||w<14||h<12||n>350000||!goodWindow(window,w,h)||
   !Array.isArray(ink)||ink.length!==3||ink.some(x=>!Number.isInteger(x)||x<0||x>255)||
   ![original,withoutNative,withoutRaster].every(p=>valid(p,n)))return null;
 const shade=ink.map(x=>255-x), peak=Math.max(...shade), key=shade.indexOf(peak);
 if(peak<85)return reject('contrast');
 const seen=new Uint8Array(n),paint=new Uint8Array(n),rgba=new Uint8ClampedArray(4*n);let count=0,minAlpha=0;
 function ownHue(i){
  if(original[i+3]!==255)return false;
  const t=(255-original[i+key])/peak;
  // Match the same paper threshold used by the target compositor; gray
  // antialias on a proven source pigment cannot become an unowned gap.
  if(255-original[i+key]<=5||t>1.12)return false;
  return shade.every((d,k)=>Math.abs(255-original[i+k]-t*d)<=8);
 }
 for(let y=window[1];y<window[3];y++)for(let x=window[0];x<window[2];x++){
  const index=y*w+x;
  if(seen[index]||!ownHue(4*index))continue;
  const q=[index];seen[index]=1;
  for(let j=0;j<q.length;j++){
   const p=q[j],i=4*p,xx=p%w,yy=Math.floor(p/w);
   if(!contains(window,xx,yy))return reject('crosses-reviewed-window-'+(xx<window[0]?'left':xx>=window[2]?'right':yy<window[1]?'top':'bottom'));
   if(!same(original,withoutNative,i))return reject('overlaps-native-text');
   if(!paper(withoutRaster,i))return reject('backdrop-not-paper');
   paint[p]=1;rgba.set(withoutRaster.subarray(i,i+4),i);count++;
   minAlpha=Math.max(minAlpha,(255-original[i+key])/peak);
   for(let v=yy-1;v<=yy+1;v++)for(let u=xx-1;u<=xx+1;u++)if(u>=0&&u<w&&v>=0&&v<h){
     const p2=v*w+u;if(!seen[p2]&&ownHue(4*p2)){seen[p2]=1;q.push(p2);}
   }
  }
 }
 if(count<12||count>n*.52||minAlpha<.78)return reject('ink-count-or-opacity');
 // A different dark pigment inside this same approved text window means
 // source obstruction or mixed colors: do not leave half an English label.
 for(let y=window[1];y<window[3];y++)for(let x=window[0];x<window[2];x++){
  const p=y*w+x,i=p*4;
  if(!paint[p]&&!paper(original,i)&&Math.min(original[i],original[i+1],original[i+2])<235)return reject('different-pigment-in-glyph-window');
 }
 return {w,h,window:[...window],count,paint,rgba};
}
export function composeRasterGlyphOverlay({mask,original,target,report=()=>{}}){
 if(!mask||!valid(original,mask.w*mask.h)||!valid(target,mask.w*mask.h))return null;
 const out=mask.rgba.slice();let count=0;
 for(let p=0;p<mask.paint.length;p++){
  const i=p*4,a=target[i+3];if(!a)continue;
  if(!contains(mask.window,p%mask.w,Math.floor(p/mask.w))){report('outside-approved-window');return null;}
  if(!mask.paint[p]&&!paper(original,i)){report('nonpaper-not-selected');return null;}
  if(mask.paint[p]){
   for(let k=0;k<3;k++)out[i+k]=Math.round((target[i+k]*a+out[i+k]*(255-a))/255);
  }else out.set(target.subarray(i,i+4),i);
  count++;
 }
 return count>=8?out:null;
}

// Source-reviewed selective omission gives the exact antialias matte, not an
// inferred color. The entire candidate frame is checked so a missing faint
// contour or an adjacent operation never silently drops out of the proof.
export function verifiedRasterGroupInkMask({w,h,window,original,withoutNative,withoutRaster,report=()=>{}}){
 const reject=why=>(report(why),null), n=w*h;
 if(![w,h].every(Number.isSafeInteger)||w<14||h<12||n>350000||!goodWindow(window,w,h)||
   ![original,withoutNative,withoutRaster].every(p=>valid(p,n)))return reject('shape');
 const paint=new Uint8Array(n),rgba=new Uint8ClampedArray(4*n);let count=0, strong=0;
 for(let p=0;p<n;p++){
  const i=4*p;if(same(original,withoutRaster,i))continue;
  if(!contains(window,p%w,Math.floor(p/w)))return reject('group-pigment-outside-approved-window');
  if(!same(original,withoutNative,i))return reject('group-overlaps-native-text');
  if(!paper(withoutRaster,i)||original[i+3]!==255)return reject('group-backdrop-not-paper');
  if([0,1,2].some(k=>original[i+k]>withoutRaster[i+k]))return reject('group-ink-contrast');
  paint[p]=1;rgba.set(withoutRaster.subarray(i,i+4),i);count++;
  if(Math.min(original[i],original[i+1],original[i+2])<165)strong++;
 }
 if(count<12||strong<12||count>n*.65)return reject('group-ink-count');
 // The PDF re-rasterizer interpolates the embedded mask's transparent edge.
 // Give each proved removed pixel a tiny opaque paper guard, but only where
 // both independent original/counterfactual renders were already identical
 // and white. This cannot erase a neighboring stroke even inside the crop.
 const owned=paint.slice();
 for(let p=0;p<n;p++)if(owned[p]){
  const x=p%w,y=Math.floor(p/w);
  for(let j=y-2;j<=y+2;j++)for(let k=x-2;k<=x+2;k++){
   if(!contains(window,k,j))continue;
   const at=j*w+k,i=at*4;
   if(!owned[at]&&same(original,withoutNative,i)&&same(original,withoutRaster,i)&&paper(original,i)&&
     original[i]===255&&original[i+1]===255&&original[i+2]===255){
    paint[at]=1;rgba.set(withoutRaster.subarray(i,i+4),i);
   }
  }
 }
 return {w,h,window:[...window],count,paint,rgba};
}

// A reviewed label may be a subwindow of a larger image operator. The actual
// selective replay must prove opaque white underneath the entire subwindow.
// No pigment outside this exact document/edition-bound window is writable.
export function verifiedRasterWordmarkWindow({w,h,window,original,withoutNative,withoutRaster,ink,report=()=>{}}){
 const reject=reason=>(report(reason),null), n=w*h;
 if(![w,h].every(Number.isSafeInteger)||w<14||h<12||n>350000||!goodWindow(window,w,h)||
    ![original,withoutNative,withoutRaster].every(p=>valid(p,n))||
    !Array.isArray(ink)||ink.length!==3||ink.some(v=>!Number.isInteger(v)||v<0||v>255))return reject('wordmark-shape');
 const lo=ink.indexOf(Math.min(...ink)),hi=ink.indexOf(Math.max(...ink));
 if(ink[hi]-ink[lo]<32)return reject('wordmark-no-distinct-ink');
 const paint=new Uint8Array(n),rgba=new Uint8ClampedArray(n*4);let count=0,total=0,upper=0,lower=0;
 for(let y=window[1];y<window[3];y++)for(let x=window[0];x<window[2];x++){
  const p=y*w+x,i=p*4;
  if(!same(original,withoutNative,i)||original[i+3]!==255)return reject('wordmark-native-overlap');
  if(!withoutRaster.subarray(i,i+4).every(v=>v===255))return reject('wordmark-nonwhite-counterfactual');
  const ownedHue=original[i+hi]>original[i+lo]+10;
  if(Math.min(original[i],original[i+1],original[i+2])<160&&!ownedHue)return reject('wordmark-foreign-pigment');
  if(ownedHue){
   if(x<=window[0]+1||x>=window[2]-2||y<=window[1]+1||y>=window[3]-2)return reject('wordmark-unsafe-gutter');
   if(y<(window[1]+window[3])/2)upper++;else lower++;
   count++;
  }
  // A complete exact-paper matte avoids JPEG halos without painting outside
  // the wordmark subwindow. Semantics and geometry are owner-approved and
  // exact-crop checked before this helper; these pixels do not discover words.
  paint[p]=1;rgba.set(withoutRaster.subarray(i,i+4),i);total++;
 }
 if(count<24||upper<8||lower<8||count>total*.66)return reject('wordmark-ink-coverage');
 return {w,h,window:[...window],count,paint,rgba};
}
