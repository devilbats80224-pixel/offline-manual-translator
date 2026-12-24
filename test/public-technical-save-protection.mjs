// Independent Poppler rasters use covering pixel footprints. A disjoint
// source-space seam may share a low-resolution pixel with the compact stamp.
// Every other low-resolution protected pixel, and the entire protected band
// at a second independently disjoint resolution, must remain byte-identical.
const validBox=q=>Array.isArray(q)&&q.length===4&&q.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&q[0]<q[2]&&q[1]<q[3];
const intersection=(a,b)=>{
 const q=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];
 return q[0]<q[2]&&q[1]<q[3]?q:null;
};
const cover=(q,w,h)=>[Math.floor(q[0]*w),Math.floor(q[1]*h),Math.ceil(q[2]*w),Math.ceil(q[3]*h)];
export function compactSeamPixelPlan(box,compact,primaryWidth,primaryHeight,supplementalWidth,supplementalHeight){
 if(!validBox(box)||!validBox(compact)||intersection(box,compact)||
    ![primaryWidth,primaryHeight,supplementalWidth,supplementalHeight].every(x=>Number.isSafeInteger(x)&&x>0)||
    supplementalWidth*2!==primaryWidth*3||supplementalHeight*2!==primaryHeight*3)return null;
 const primary=cover(box,primaryWidth,primaryHeight),primaryCompact=cover(compact,primaryWidth,primaryHeight);
 const supplemental=cover(box,supplementalWidth,supplementalHeight),supplementalCompact=cover(compact,supplementalWidth,supplementalHeight);
 if(intersection(supplemental,supplementalCompact))return null;
 const mixed=intersection(primary,primaryCompact),mixedPixels=mixed?(mixed[2]-mixed[0])*(mixed[3]-mixed[1]):0;
 const primaryPixels=(primary[2]-primary[0])*(primary[3]-primary[1]);
 if(mixedPixels>=primaryPixels)return null;
 return {primary,primaryCompact,supplemental,supplementalCompact,mixed,mixedPixels,protectedPrimaryPixels:primaryPixels-mixedPixels};
}
function exactChanges(a,b,box,exclude=null){
 if(!a||!b||a.w!==b.w||a.h!==b.h||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||
    a.pixels?.length!==a.w*a.h*3||b.pixels?.length!==a.w*a.h*3)return null;
 let exactChanged=0;
 for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){
  if(exclude&&x>=exclude[0]&&x<exclude[2]&&y>=exclude[1]&&y<exclude[3])continue;
  const i=(y*a.w+x)*3;if(a.pixels[i]!==b.pixels[i]||a.pixels[i+1]!==b.pixels[i+1]||a.pixels[i+2]!==b.pixels[i+2])exactChanged++;
 }
 return exactChanged;
}
export function compactSeamWitness(box,compact,before,after,supplementalBefore,supplementalAfter){
 const plan=compactSeamPixelPlan(box,compact,before?.w,before?.h,supplementalBefore?.w,supplementalBefore?.h);
 if(!plan)return null;
 const primaryChanged=exactChanges(before,after,plan.primary,plan.mixed),primaryFullChanged=exactChanges(before,after,plan.primary);
 const supplementalChanged=exactChanges(supplementalBefore,supplementalAfter,plan.supplemental);
 if(primaryChanged===null||primaryFullChanged===null||supplementalChanged===null||primaryFullChanged<primaryChanged||primaryFullChanged-primaryChanged>plan.mixedPixels)return null;
 return {...plan,primaryChanged,primaryFullChanged,primaryMixedChanged:primaryFullChanged-primaryChanged,supplementalChanged};
}
