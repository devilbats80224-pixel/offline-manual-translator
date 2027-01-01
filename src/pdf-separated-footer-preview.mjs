import {geometryFontSizeAttempts} from './pdf-native-chinese-carrier.mjs';
// Preview-only source custody: page numbering and a separated trademark notice
// are distinct authored runs, even if row segmentation deliberately joins them.
export function pdfSeparatedFooterNumberPlan({page,source,target,runs,items}){
 if(!Number.isInteger(page)||!Array.isArray(runs)||runs.length!==2||!Array.isArray(items)||typeof source!=='string'||typeof target!=='string')return null;
 const [lead,tail]=runs,number=String(page);
 const phrase=typeof tail?.text==='string'?tail.text.trim():'';
 const brand=phrase.match(/^(\*?[\p{L}\d][\p{L}\d .'-]*[®™])\s+is a registered trademark of\s+[^\r\n]+$/iu)?.[1];
 if(!brand||lead?.text?.trim()!==number||source.trim()!==number+' '+phrase||!target.trim().startsWith(number+' '+brand)||!/[\p{Script=Han}]/u.test(target)||!/商標/u.test(target))return null;
 const match=(r)=>items.filter(i=>typeof i.str==='string'&&i.str.trim()===r.text.trim()&&i.transform?.length===6&&i.transform[0]>0&&Math.abs(i.transform[1])<.001&&Math.abs(i.transform[2])<.001&&i.transform[3]>0&&[i.width,i.height,r.x,r.y,r.w].every(Number.isFinite)&&Math.abs(i.transform[4]-r.x)<.05&&Math.abs(i.transform[5]-r.y)<.05&&Math.abs(i.width-r.w)<.05);
 const a=match(lead),b=match(tail);
 if(a.length!==1||b.length!==1||a[0]===b[0]||a[0].height<=b[0].height||b[0].height<4||Math.abs(lead.y-tail.y)>.05||tail.x-lead.x-lead.w<5||tail.w<20)return null;
 return {number:a[0],raw:b[0],target:target.trim().slice(number.length+1),box:{x:tail.x,y:tail.y,w:tail.w,h:b[0].height}};
}

// Local preview only: omit only identified native SHOW paint, retaining its
// advances and all other authored operations. Never erase the complete
// rectangle when an independent caption or outline crosses that rectangle.
import {captureBoundedNativeLogicalOmissionTranscript} from './pdf-native-scoped-omission.mjs';
import {matchBoundedNativeLineShows} from './native-recovered-line-matching.mjs';
import {bindAdaptiveAlphaPaintFilter} from './pdf-native-display-replacement.mjs';
const rgba=(p,w,h)=>p instanceof Uint8ClampedArray&&p.length===w*h*4;
const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const pixelEq=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
const within=(q,w,h)=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]>q[0]&&q[3]>q[1]&&q[2]<=w&&q[3]<=h;
export function mergeSeparatedFooterSourcePixels({source,clean,host,width:w,height:h,scope}={}){
 if(!rgba(source,w,h)||!rgba(clean,w,h)||!rgba(host,w,h)||!within(scope,w,h))return null;
 const pixels=host.slice(),[l,t,r,b]=scope;let changed=0,x0=w,y0=h,x1=0,y1=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(pixelEq(source,clean,i))continue;
  if(x<l||x>=r||y<t||y>=b||!pixelEq(source,host,i))return null;
  pixels.set(clean.subarray(i,i+4),i);changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
 }
 return changed?{pixels,changed,box:[x0,y0,x1,y1]}:null;
}
export function findSeparatedFooterBlankSlot({source,host,width:w,height:h,left,right,start,bottom,boxHeight,accept=()=>true}={}){
 if(!rgba(source,w,h)||!rgba(host,w,h)||![left,right,start,bottom,boxHeight].every(Number.isSafeInteger)||left<0||right> w||left>=right||start<0||bottom>h||boxHeight<1)return null;
 const white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
 for(let y=start;y+boxHeight<=bottom;y++){let free=true;for(let j=y;free&&j<y+boxHeight;j++)for(let x=left;x<right;x++){const i=(j*w+x)*4;if(!white(source,i)||!white(host,i)){free=false;break;}}
  const q=[left,y,right,y+boxHeight];if(free&&accept(q))return q;
 }return null;
}
export async function prepareSeparatedFooterLocalPreview({plan,page,list,OPS,before,target,viewport,current,createCanvas}={}){
 const made=[];try{
  if(!plan?.raw||!plan?.box||!plan.target||/[\r\n]/u.test(plan.target)||!current()||page.rotate!==0||before===target.canvas||before.width!==target.canvas.width||before.height!==target.canvas.height||!Number.isFinite(viewport?.scale)||viewport.scale<=0)return null;
  const [minX,minY,maxX,maxY]=viewport.viewBox??page.view??[];const b=plan.box;
  if(![minX,minY,maxX,maxY].every(Number.isFinite)||b.y-minY> (maxY-minY)*.12||b.y-minY<12)return null;
  const scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
  const trace=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!trace||trace.modes.length)return null;
  const candidates=matchBoundedNativeLineShows(trace.out,scope,plan.raw.str,{microIdentity:true});
  if(candidates?.length!==1)return null;
  const shows=candidates[0].map(n=>trace.out[n]);
  if(shows.some(s=>!s?.eligible)||shows.map(s=>s.text).join('')!==plan.raw.str)return null;
  const indices=shows.map(s=>s.i);if(!indices.length||indices.some((n,i)=>i&&n<=indices[i-1]))return null;
  const project=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
  const sourceBox=project(scope),pageEdge=project([minX,minY,maxX,maxY]);
  const l=Math.max(0,sourceBox[0]-2),t=Math.max(0,sourceBox[1]-2),r=Math.min(before.width,sourceBox[2]+2),bottom=Math.min(before.height,pageEdge[3]-3),w=r-l,h=bottom-t;
  if(w<1||h<1||!Number.isSafeInteger(w*h*4)||bottom<=sourceBox[3]+8)return null;
  const origin=before.getContext('2d'),attrs=origin.getContextAttributes?.(),snapshot=origin.getImageData(l,t,w,h),localScope=[0,0,w,sourceBox[3]-t+2];
  if(!within(localScope,w,h))return null;
  const make=(width,height)=>{const c=createCanvas(width,height);if(!c||c===before||c===target.canvas||c.width!==width||c.height!==height)throw Error('canvas');made.push(c);return c;};
  const plane=async selected=>{
   if(!current())return null;
   const c=make(w,h),ctx=c.getContext('2d',{alpha:attrs?.alpha??true,colorSpace:attrs?.colorSpace??'srgb',willReadFrequently:true});
   const filter=selected?bindAdaptiveAlphaPaintFilter(indices,list.fnArray.length,OPS.showText,ctx):null;if(selected&&!filter)return null;
   await page.render({canvas:c,viewport,transform:[1,0,0,1,-l,-t],background:'white',...(filter?{operationsFilter:(n,actual)=>filter.filter(n,actual)}:{})}).promise;
   if(!current()||filter&&!filter.complete())return null;
   return ctx.getImageData(0,0,w,h).data;
  };
  const original=await plane(false);if(!original||!eq(original,snapshot.data)||!current())return null;
  const clean=await plane(true);if(!clean||!current()||!eq(origin.getImageData(l,t,w,h).data,snapshot.data))return null;
  const annotations=(await page.getAnnotations()).map(a=>a.rect).filter(q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite));if(!current())return null;
  const host=target.getImageData(l,t,w,h),merged=mergeSeparatedFooterSourcePixels({source:original,clean,host:host.data,width:w,height:h,scope:localScope});if(!merged)return null;
  const work=make(w,h),ctx=work.getContext('2d');host.data.set(merged.pixels);ctx.putImageData(host,0,0);
  const font=n=>n+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const start=Math.max(localScope[3]+1,sourceBox[3]-t+3),left=sourceBox[0]-l,right=sourceBox[2]-l;
  const accept=q=>!annotations.some(a=>{const k=project(a);return k[0]<l+q[2]&&k[2]>l+q[0]&&k[1]<t+q[3]&&k[3]>t+q[1];});
  let slot=null,size=0,metrics=null;
  const nominal=b.h*viewport.scale;
  for(const chosen of geometryFontSizeAttempts(nominal,[.95,.9,.85,.8].map(q=>nominal*q))){size=chosen;ctx.font=font(size);metrics=ctx.measureText(plan.target);const a=metrics.actualBoundingBoxAscent,d=metrics.actualBoundingBoxDescent;if(!Number.isFinite(a)||!Number.isFinite(d)||!Number.isFinite(metrics.width)||a+d<=0||metrics.width<=0||metrics.width+4>right-left)continue;
   slot=findSeparatedFooterBlankSlot({source:original,host:merged.pixels,width:w,height:h,left,right,start,bottom:h,boxHeight:Math.ceil(a+d)+4,accept});if(slot)break;
  }
  if(!slot||!current())return null;
  ctx.font=font(size);ctx.fillStyle='#000000';ctx.textBaseline='alphabetic';ctx.fillText(plan.target,slot[0]+2,slot[1]+2+metrics.actualBoundingBoxAscent);
  const pixels=ctx.getImageData(0,0,w,h),targetDelta=mergeSeparatedFooterSourcePixels({source:merged.pixels,clean:pixels.data,host:merged.pixels,width:w,height:h,scope:slot});if(!targetDelta||!current())return null;
  const intact=target.getImageData(l,t,w,h).data;const old=origin.getImageData(l,t,w,h).data;
  if(!eq(old,snapshot.data))return null;
  // Rebind the host after both asynchronous renders. Every pre-existing
  // caption pixel outside the selected glyph delta and vacancy is retained.
  const rebound=mergeSeparatedFooterSourcePixels({source:original,clean,host:intact,width:w,height:h,scope:localScope});if(!rebound||!eq(rebound.pixels,merged.pixels)||!current())return null;
  const toPdf=q=>{const [x,y]=viewport.convertToPdfPoint(l+q[0],t+q[3]),[X,Y]=viewport.convertToPdfPoint(l+q[2],t+q[1]);return [x,y,X,Y];};
  const changedScopes=[merged.box,targetDelta.box],bounds=changedScopes.map(toPdf);
  // The caller owns the direct Preview transaction; never modify the original
  // PDF or emit a Save proof. This is a pure prepared cropped tile.
  return {imageData:pixels,x:l,y:t,bounds,boxes:changedScopes.map(q=>[l+q[0],t+q[1],l+q[2],t+q[3]]),current};
 }catch{return null;}finally{for(const c of made)c.width=c.height=0;}
}
