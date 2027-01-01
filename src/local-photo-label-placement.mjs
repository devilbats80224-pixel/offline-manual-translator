import {geometryFitSizes} from './geometry-fit-sizes.mjs';
// Readable nearby translation for a verified, tilted or crowded image label.
// Does not grant paint/Save approval. Preserve the entire physical photo and
// its actual chemical/serial/numeric markings; only use blank adjacent paper.
// A single threshold occupancy integral is reused for every group on a page.
const validRect=(r,w,h)=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h&&r[2]>r[0]&&r[3]>r[1];
const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function exactPhotoNoteEvidence(claim,scope){
 return !!claim&&!!scope&&digest(claim.edition)&&digest(claim.assetSHA)&&claim.edition===scope.edition&&claim.page===scope.page&&claim.ownerKey===scope.ownerKey&&claim.operatorIndex===scope.operatorIndex&&claim.assetSHA===scope.assetSHA&&(claim.maskSHA??null)===(scope.maskSHA??null)&&(claim.maskSHA==null||digest(claim.maskSHA))&&Array.isArray(claim.ownerBox)&&claim.ownerBox.length===4&&Array.isArray(scope.ownerBox)&&scope.ownerBox.length===4&&claim.ownerBox.every((v,i)=>Number.isFinite(v)&&Math.abs(v-scope.ownerBox[i])<1e-6)&&Array.isArray(claim.lines)&&claim.lines.length>0&&claim.lines.every(v=>typeof v==='string'&&v.length>0);
}
const intersectArea=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
export function buildNearPhotoLabelPlan({pixels,width,height,protectedRects=[],groups=[],measureText,fontSize,minFontSize=12,margin=6,padding=4,threshold=246}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0||!Number.isSafeInteger(width*height)||width*height>0xffffffff||!(pixels instanceof Uint8ClampedArray||pixels instanceof Uint8Array)||pixels.length!==width*height*4||typeof measureText!=='function'||!Array.isArray(groups)||!Array.isArray(protectedRects)||!protectedRects.every(r=>validRect(r,width,height)))return [];
 const stride=width+1,sum=new Uint32Array(stride*(height+1));
 for(let y=0;y<height;y++){let row=0;for(let x=0;x<width;x++){const p=(y*width+x)*4;row+=pixels[p+3]<250||Math.min(pixels[p],pixels[p+1],pixels[p+2])<threshold?1:0;const k=(y+1)*stride+x+1;sum[k]=sum[k-stride]+row;}}
 if(sum[sum.length-1]===width*height)return Object.freeze([]);
 const ink=(r)=>sum[r[3]*stride+r[2]]-sum[r[1]*stride+r[2]]-sum[r[3]*stride+r[0]]+sum[r[1]*stride+r[0]];
 const fixed=protectedRects.slice(),placed=[];
 const safe=r=>validRect(r,width,height)&&r[0]>=margin&&r[1]>=margin&&r[2]<=width-margin&&r[3]<=height-margin&&!ink(r)&&!fixed.some(q=>overlap(q,r));
 for(const g of groups){
  const {figure,lines}=g;if(!validRect(figure,width,height)||!Array.isArray(lines)||!lines.length||lines.some(t=>typeof t!=='string'||!t.length))continue;
  let selected=null;const nominal=Number.isFinite(fontSize)&&fontSize>0?fontSize:14*Math.max(1,width/928),dimensions=new Set();
  for(const f of geometryFitSizes(nominal,{preferred:minFontSize,step:Math.max(1,nominal/64),coordinateExtent:Math.max(width,height)})){
   const measured=lines.map(t=>measureText(t,f));if(measured.some(v=>!Number.isFinite(v)||v<=0))continue;
   const lh=Math.ceil(f*1.34),w=Math.ceil(Math.max(...measured))+2*padding,h=lh*lines.length+2*padding,key=w+':'+h;
   if(dimensions.has(key))continue;dimensions.add(key);
   if(w>width-2*margin||h>height-2*margin)continue;
   const [l,t,r,b]=figure,cx=(l+r)/2,cy=(t+b)/2;let best=null;
   const consider=(x,y)=>{const rr=[x,y,x+w,y+h];if(!safe(rr))return false;const vertical=Math.max(0,Math.min(rr[3],b)-Math.max(rr[1],t)),horizontal=Math.max(0,Math.min(rr[2],r)-Math.max(rr[0],l));
    const dist=Math.hypot((x+w/2)-cx,(y+h/2)-cy),score=dist-.45*Math.max(vertical,horizontal);
    if(!best||score<best.score)best={id:g.id,box:rr,lines:lines.slice(),fontSize:f,lineHeight:lh,padding,score,owner:figure.slice()};return true;};
   // Preserve the usual nearby placement first. If it cannot fit, inspect
   // the actual blank adjacent paper along the owner axis, not a fixed gap
   // or 52% page-width cap. The candidate remains attached to this figure.
   for(const gap of [margin,margin+6,margin+12])for(let shift=-Math.max(w,h);shift<=Math.max(w,h);shift+=4)for(const [x,y] of [[r+gap,Math.round(cy-h/2+shift)],[l-gap-w,Math.round(cy-h/2+shift)],[Math.round(cx-w/2+shift),t-gap-h],[Math.round(cx-w/2+shift),b+gap]])consider(x,y);
   if(!best){
    const y0=Math.max(margin,t-h+1),y1=Math.min(height-margin-h,b-1),x0=Math.max(margin,l-w+1),x1=Math.min(width-margin-w,r-1);
    // An integral count proves that a side with insufficient total blank
    // area cannot possibly contain this rectangle. No per-pixel retry for
    // such a side; still inspect every feasible integer owner-axis position.
    const hasArea=q=>validRect(q,width,height)&&(q[2]-q[0])*(q[3]-q[1])-ink(q)>=w*h;
    const rightPossible=y1>=y0&&hasArea([r+margin,y0,width-margin,y1+h]),leftPossible=y1>=y0&&hasArea([margin,y0,l-margin,y1+h]);
    const topPossible=x1>=x0&&hasArea([x0,margin,x1+w,t-margin]),bottomPossible=x1>=x0&&hasArea([x0,b+margin,x1+w,height-margin]);
    // Nearest available strip on each side. Scan every integer owner-axis
    // position, so irregular ink gaps and off-grid rectangles are not lost.
    for(let gap=margin;gap<=Math.max(width,height);gap++){
     const right=r+gap,left=l-gap-w,top=t-gap-h,bottom=b+gap;
     const rightLive=rightPossible&&right<=width-margin-w,leftLive=leftPossible&&left>=margin,topLive=topPossible&&top>=margin,bottomLive=bottomPossible&&bottom<=height-margin-h;
     if(!rightLive&&!leftLive&&!topLive&&!bottomLive)break;
     if(rightLive||leftLive)for(let y=y0;y<=y1;y++){if(rightLive)consider(right,y);if(leftLive)consider(left,y);}
     if(topLive||bottomLive)for(let x=x0;x<=x1;x++){if(topLive)consider(x,top);if(bottomLive)consider(x,bottom);}
     if(best)break;
    }
   }
   if(best){selected=best;break;}
  }
  if(selected){const {score,...note}=selected;placed.push(Object.freeze(note));fixed.push(note.box);}
 }
 return Object.freeze(placed);
}
export function paintNearPhotoLabelPlan(ctx,plan,current){
 if(!ctx||!Array.isArray(plan)||typeof current!=='function'||current()!==true||!plan.every(n=>Array.isArray(n.box)&&n.box.length===4&&Array.isArray(n.lines)&&n.lines.length))return false;
 try{ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const n of plan){
  ctx.font=n.fontSize+'px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';ctx.fillStyle='#1c3746';
  const [x,y,r,b]=n.box;if(n.lines.some((t,i)=>{const m=ctx.measureText(t),base=y+n.padding+n.fontSize+i*n.lineHeight;return ![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||m.width<=0||m.actualBoundingBoxLeft+m.actualBoundingBoxRight<=0||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0||x+n.padding-m.actualBoundingBoxLeft<x||x+n.padding+m.actualBoundingBoxRight>r||base-m.actualBoundingBoxAscent<y||base+m.actualBoundingBoxDescent>b;})||n.padding+n.lines.length*n.lineHeight>b-y-n.padding)return false;
 }for(const n of plan){if(current()!==true)return false;ctx.font=n.fontSize+'px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';const [x,y]=n.box;n.lines.forEach((t,i)=>ctx.fillText(t,x+n.padding,y+n.padding+n.fontSize+i*n.lineHeight));}return current()===true;}finally{ctx.restore();}
}


// Exact source-labelled inner rectangles for a physical photo or chart owner.
// The caller must supply the current independently decoded asset digest and
// actual viewport projection; this only creates geometry, not paint authority.
export function mapOwnedDirectLabel(claim,scope,viewport,label){
 if(!claim||!scope||!label||!digest(claim.assetSHA)||claim.edition!==scope.edition||claim.page!==scope.page||claim.ownerKey!==scope.ownerKey||claim.operatorIndex!==scope.operatorIndex||claim.assetSHA!==scope.assetSHA||!Array.isArray(claim.ownerBox)||!Array.isArray(scope.ownerBox)||claim.ownerBox.length!==4||scope.ownerBox.length!==4||!claim.ownerBox.every((v,i)=>Number.isFinite(v)&&Math.abs(v-scope.ownerBox[i])<1e-6)||!Number.isInteger(claim.width)||!Number.isInteger(claim.height)||!claim.labels?.includes(label)||!validRect(label.frame,claim.width,claim.height)||typeof viewport?.convertToViewportPoint!=='function')return null;
 const [x0,y0,x1,y1]=claim.ownerBox,[l,t,r,b]=label.frame,raw=[x0+l/claim.width*(x1-x0),y1-b/claim.height*(y1-y0),x0+r/claim.width*(x1-x0),y1-t/claim.height*(y1-y0)];
 const a=viewport.convertToViewportPoint(raw[0],raw[3]),z=viewport.convertToViewportPoint(raw[2],raw[1]);if(![...a,...z].every(Number.isFinite))return null;
 return Object.freeze({ordinal:label.ordinal,source:label.source,target:label.target,mode:label.mode,rect:Object.freeze(raw),pixels:Object.freeze([Math.round(a[0]),Math.round(a[1]),Math.round(z[0]),Math.round(z[1])])});
}

// Actual ordinary preview fallback, never an original-photo replacement or
// Save permission. Inspect the two already-mounted planes once, then commit
// only the selected blank local rectangle. No new page render or recognition.
export function placeVerifiedAdjacentPhotoReadings({before,host,groups,protectedRects,createCanvas,current}){
 const receipts=[];let measure;
 try{
  const W=before.width,H=before.height,original=before.getContext('2d',{willReadFrequently:true});
  if(!current?.()||before===host.canvas||W!==host.canvas.width||H!==host.canvas.height||!Array.isArray(groups)||!groups.length||typeof createCanvas!=='function')return receipts;
  const a=original.getImageData(0,0,W,H).data,b=host.getImageData(0,0,W,H).data,occupancy=new Uint8ClampedArray(b.length);
  for(let i=0;i<b.length;i++)occupancy[i]=Math.min(a[i],b[i]);
  measure=createCanvas(1,1);const m=measure.getContext('2d');
  const plan=buildNearPhotoLabelPlan({pixels:occupancy,width:W,height:H,groups,protectedRects,measureText:(text,size)=>{m.font=size+'px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';return m.measureText(text).width;}});
  const same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
  for(const n of plan){
   if(!current())break;
   const [x,y,r,t]=n.box,w=r-x,h=t-y,g=groups.find(g=>g.id===n.id),src=original.getImageData(x,y,w,h),prior=host.getImageData(x,y,w,h);
   if(!g||src.data.some(v=>v<246)||prior.data.some(v=>v<246))continue;
   const local=createCanvas(w,h);try{
    const ctx=local.getContext('2d',{willReadFrequently:true});ctx.putImageData(prior,0,0);
    if(!paintNearPhotoLabelPlan(ctx,[{...n,box:[0,0,w,h]}],current))continue;
    const out=ctx.getImageData(0,0,w,h);if(same(out.data,prior.data)||!current()||!same(src.data,original.getImageData(x,y,w,h).data)||!same(prior.data,host.getImageData(x,y,w,h).data))continue;
    host.putImageData(out,x,y);
    if(!current()||!same(src.data,original.getImageData(x,y,w,h).data)||!same(out.data,host.getImageData(x,y,w,h).data)){host.putImageData(prior,x,y);continue;}
    const lineBoxes=n.lines.map((_,i)=>Object.freeze([x,y+n.padding+i*n.lineHeight,r,Math.min(t,y+n.padding+(i+1)*n.lineHeight)]));
    // Each bilingual field must have actual visible ink in its own line
    // band; never let one successful glyph represent an entire group.
    if(lineBoxes.some(q=>{for(let yy=q[1]-y;yy<q[3]-y;yy++)for(let xx=0;xx<w;xx++){const i=(yy*w+xx)*4;if([0,1,2,3].some(k=>out.data[i+k]!==prior.data[i+k]))return false;}return true;})){host.putImageData(prior,x,y);continue;}
    receipts.push(Object.freeze({id:n.id,box:Object.freeze(n.box.slice()),lineBoxes:Object.freeze(lineBoxes),previewOnly:true,saveAuthority:false}));
   }finally{local.width=local.height=0;}
  }
  return receipts;
 }catch{return receipts;}finally{if(measure)measure.width=measure.height=0;}
}
