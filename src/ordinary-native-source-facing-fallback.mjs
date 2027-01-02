// Ordinary visual draft only. The caller authenticates current selected
// native owner, exact approved reading, and any removal delta. This stage
// never invents source/target authority or moves another original object.
import {buildNearPhotoLabelPlan,paintNearPhotoLabelPlan,nearPhotoLabelFont} from './local-photo-label-placement.mjs';
const inBox=(q,w,h)=>Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=w&&q[3]<=h&&q[0]<q[2]&&q[1]<q[3],contains=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),white=(a,k)=>a[k]===255&&a[k+1]===255&&a[k+2]===255&&a[k+3]===255;
export function prepareOrdinaryNativeSourceFacingFallback({original,host,clean,width:w,height:h,protectedRects=[],candidates=[],createCanvas,current}={}){
 let measure;try{
  if(typeof current!=='function'||!current()||typeof createCanvas!=='function'||!Number.isSafeInteger(w*h*4)||![original,host,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4)||!Array.isArray(protectedRects)||protectedRects.some(q=>!inBox(q,w,h))||!Array.isArray(candidates))return null;
  const eligible=candidates.filter(c=>c?.current?.()===true&&inBox(c.anchor,w,h)&&typeof c.source==='string'&&typeof c.target==='string'&&c.source!==c.target&&/\p{Script=Han}/u.test(c.target)&&Number.isFinite(c.nominal)&&c.nominal>0&&/^#[0-9a-f]{6}$/iu.test(c.style?.ink??'')&&typeof c.style.bold==='boolean'&&typeof c.style.italic==='boolean'&&Array.isArray(c.deltas)&&typeof c.retained==='boolean'&&(c.retained?c.deltas.length===0:c.deltas.length>0));
  if(!eligible.length||new Set(eligible.map(c=>c.id)).size!==eligible.length)return null;
  const occupancy=new Uint8ClampedArray(original.length);for(let i=0;i<occupancy.length;i++)occupancy[i]=Math.min(original[i],host[i]);
  const groups=eligible.map(c=>({id:c.id,figure:c.anchor,ownerBounds:c.anchor,compact:true,sourceFacingOnly:true,nominalFontSize:c.nominal,nativeSourceStyle:c.style,lines:[c.retained?'譯：'+c.target:c.target]}));
  measure=createCanvas(1,1);const metrics=measure.getContext('2d'),measureText=(text,size,g)=>{metrics.font=nearPhotoLabelFont(size,g.nativeSourceStyle);return metrics.measureText(text).width;};
  const plan=buildNearPhotoLabelPlan({pixels:occupancy,width:w,height:h,protectedRects,groups,measureText,threshold:255,margin:0,padding:2,preferSourceAttachment:true});
  const byId=new Map(eligible.map(c=>[c.id,c])),pixels=host.slice(),placements=[];
  for(const n of plan){const c=byId.get(n.id);if(!current()||!c?.current()||!n.sourceFacing||!n.sourceAttached||!inBox(n.box,w,h)||protectedRects.some(q=>overlap(q,n.box)))continue;
   const [l,t,r,b]=n.box,dw=r-l,dh=b-t,local=createCanvas(dw,dh);let changed=[];try{
    const ctx=local.getContext('2d',{willReadFrequently:true});if(!paintNearPhotoLabelPlan(ctx,[{...n,box:[0,0,dw,dh]}],()=>current()&&c.current()))continue;
    const mask=ctx.getImageData(0,0,dw,dh).data,box=[w,h,0,0];let bad=false;
    for(let k=0;k<mask.length;k+=4){if(!mask[k+3])continue;const x=l+k/4%dw,y=t+Math.floor(k/4/dw),j=(y*w+x)*4;if(!white(original,j)||!white(pixels,j)){bad=true;break;}changed.push([j,k]);box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x+1);box[3]=Math.max(box[3],y+1);}
    if(bad||!changed.length||!inBox(box,w,h)||!current()||!c.current())continue;
    if(c.retained){let visible=false;for(let y=c.anchor[1];y<c.anchor[3]&&!bad;y++)for(let x=c.anchor[0];x<c.anchor[2];x++){const k=(y*w+x)*4;if(!same(original.subarray(k,k+4),pixels.subarray(k,k+4))){bad=true;break;}if(!white(original,k))visible=true;}if(!visible)bad=true;}
    else for(const [j,k]of c.deltas){const x=j/4%w,y=Math.floor(j/4/w);if(j!==k||!Number.isSafeInteger(j)||j%4||j<0||j>=pixels.length||!contains(c.anchor,x,y)||!same(pixels.subarray(j,j+4),original.subarray(j,j+4))&&!same(pixels.subarray(j,j+4),clean.subarray(k,k+4))){bad=true;break;}}
    if(bad||!current()||!c.current())continue;
    if(!c.retained)for(const [j,k]of c.deltas)pixels.set(clean.subarray(k,k+4),j);
    for(const [j,k]of changed){const a=mask[k+3];for(let v=0;v<3;v++)pixels[j+v]=Math.round((mask[k+v]*a+255*(255-a))/255);}
    placements.push({id:c.id,source:c.source,target:c.target,shownText:groups.find(g=>g.id===c.id).lines[0],box,size:n.fontSize,targetPixels:changed.length,retained:c.retained});
   }finally{local.width=local.height=0;}
  }
  return placements.length&&current()?{pixels,placements}:null;
 }catch{return null;}finally{if(measure)measure.width=measure.height=0;}
}
