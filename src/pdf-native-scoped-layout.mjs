import {reviewedFixedBytes,equalReviewedFixedBytes,copyReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {captureCurrentScopedNativeRaw} from './native-item-ownership.mjs';
import {readScopedNativePlan,scopedNativeApprovedReading} from './pdf-native-scoped-literals.mjs';
const norm=x=>typeof x==='string'?x.normalize('NFC').replace(/\s/gu,''):'';
const point=x=>Number.isFinite(x);
const refBox=b=>b&&[b.x,b.y,b.w,b.h].every(point)&&b.w>0&&b.h>0;
const validView=v=>Array.isArray(v)&&v.length===4&&v.every(point)&&v[0]<v[2]&&v[1]<v[3];

export function planScopedSavePages(sections,diagnostic,{allPages=false}={}){
 const reject=stage=>{if(diagnostic)diagnostic.planFailure=stage;return [];};
 if(!Array.isArray(sections)||!sections.length)return reject('section-count');
 const plan=[];
 for(const s of sections){
  if(![0,90,180,270].includes(s.view?.rotation)||!validView(s.view.viewBox)||!Number.isSafeInteger(s.p)||s.p<1||s.p>sections.length||
     !Array.isArray(s.units))return reject('section-domain');
  if(s.view.rotation!==0){if(allPages)continue;return reject('section-domain');}
  const rows=[];
  for(const [rowIndex,u] of s.units.entries()){
   if(!Array.isArray(u.boxes)||!u.boxes.length||u.boxes.length>6||u.boxes.some(b=>!refBox(b))){if(diagnostic){
    diagnostic.geometryRejected=(diagnostic.geometryRejected??0)+1;
    if(scopedNativeApprovedReading(u.orig,{compact:true}))diagnostic.approvedGeometryRejected=(diagnostic.approvedGeometryRejected??0)+1;
   }
   continue;}
   const approved=scopedNativeApprovedReading(u.orig);
   if(!approved)continue;
   if(diagnostic)diagnostic.approved++;
   const currentReading=readScopedNativePlan({kind:approved.kind,source:u.orig,localized:u.tr});
   if(!currentReading)continue;
   if(diagnostic)diagnostic.matched++;
   // The closed source grammar validated the current target, not a stale
   // preferred compact spelling. The native worker must prove this exact
   // reading fits; an unsupported fit stays held rather than losing terms.
   rows.push({rowIndex,kind:approved.kind,original:currentReading.original,localized:currentReading.target,
    current:u.tr,boxes:u.boxes.map(({x,y,w,h})=>({x,y,w,h}))});
  }
  if(!allPages&&rows.length>4)return reject('row-cap'); // no arbitrary subset and no per-document overrides
  if(rows.length)plan.push({pageNumber:s.p,rows,view:s.view.viewBox.slice()});
 }
 return allPages||plan.length<=4?plan:reject('page-cap');
}

export function bindScopedSavePage(intent,items){
 if(!intent||!Array.isArray(items)||items.length>1500||!validView(intent.view))return null;
 const raw=items.filter(r=>norm(r?.str)&&Array.isArray(r.transform)&&r.transform.length===6&&r.transform.every(point)&&
   [r.width,r.height].every(point)&&r.width>0&&r.height>0);
 const targets=[];
 for(const t of intent.rows){
  const {boxes,kind,original,localized}=t??{};
  if(!Array.isArray(boxes)||!boxes.length||!boxes.every(refBox)||!readScopedNativePlan({kind,source:original,localized}))return null;
  const x0=Math.min(...boxes.map(b=>b.x)),x1=Math.max(...boxes.map(b=>b.x+b.w)),
   y0=Math.min(...boxes.map(b=>b.y-b.h*.3)),y1=Math.max(...boxes.map(b=>b.y+b.h));
  const matches=[];
  for(let start=0;start<raw.length;start++){
   let s='',part=[];
   for(let j=start;j<Math.min(raw.length,start+16);j++){
    const r=raw[j],x=r.transform[4],y=r.transform[5];
    // Native extraction must match the translated layout's original line
    // geometry as well as exact literal text, including a raised mark.
    if(r.dir==='rtl'||r.transform[1]!==0||r.transform[2]!==0||x<x0-1.5||x>=x1+.3||y<y0||y>y1+.3)break;
    s+=norm(r.str);part.push(r);
    if(s===norm(original)){matches.push(part);break;}
    if(!norm(original).startsWith(s))break;
   }
  }
  if(matches.length!==1)return null;
  const [parts]=matches,caption=kind==='caption',margin=caption?.26:.4;
  const scope=[Math.min(...parts.map(k=>k.transform[4]))-margin,
   Math.min(...parts.map(k=>k.transform[5]-k.height*(caption?.24:.22)))-margin,
   Math.max(...parts.map(k=>k.transform[4]+k.width))+(caption?4.26:18.3),
   Math.max(...parts.map(k=>k.transform[5]+k.height*(caption?(boxes.length===1?1.05:.9):.88)))+(caption?.26:1.3)];
  const [l,b,r,h]=intent.view;
  if(scope[0]<l||scope[1]<b||scope[2]>r||scope[3]>h||scope[2]-scope[0]>650||scope[3]-scope[1]>100)return null;
  targets.push({kind,original,localized,scope,placement:{x:scope[0]+(caption?.3:1.1),y:parts[0].transform[5]+(caption?0:1),
   size:Math.min(parts[0].height,12)}});
 }
 return targets;
}

// Source scheduling for the *existing* finite typed native writer. Match
// its exact single-page Save cardinality and approved source/target grammar;
// bind real original raw source owners and an untouched native page literal.
// This never substitutes for independently reopened worker/pixel proof.
export function captureScopedSaveSourceIntent(doc,current){
 try{
  if(typeof current!=='function'||current()!==true||!Array.isArray(doc?.sections))return null;
  const sections=doc.sections,read=()=>{const counts={approved:0,matched:0};const plans=planScopedSavePages(sections,counts);return plans.length===1&&counts.approved===counts.matched&&!counts.approvedGeometryRejected?plans:null;},plans=read();
  if(!plans)return null;
  const p=plans[0],section=sections[p.pageNumber-1],planStamp=JSON.stringify(plans);
  if(!section||section.p!==p.pageNumber)return null;
  const rows=p.rows.map(r=>({rowIndex:r.rowIndex,original:section.units[r.rowIndex]?.orig,localized:section.units[r.rowIndex]?.tr}));
  if(rows.some((r,i)=>typeof r.original!=='string'||typeof r.localized!=='string'||r.localized!==p.rows[i].current||
     !readScopedNativePlan({kind:p.rows[i].kind,source:r.original,localized:r.localized})))return null;
  const raw=captureCurrentScopedNativeRaw(doc,p.pageNumber,p.rows.map(r=>r.rowIndex));
  if(!raw?.current())return null;
  const bound=bindScopedSavePage(p,raw.items);
  if(!bound||bound.length!==p.rows.length)return null;
  // Printed page-number sibling is a true original literal, not an extra
  // translatable row or reason to force arbitrary documents to native.
  const literal=raw.items.some(item=>{
   const m=item.transform,w=item.width,h=item.height;
   if(item.str?.trim()!==String(p.pageNumber)||!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[1]!==0||m[2]!==0||m[0]<=0||!(w>0&&h>0))return false;
   const x=m[4],y=m[5],v=p.view;
   if(x<v[0]||x+w>v[2]||y<=v[1]||y+h>v[3])return false;
   return bound.every(r=>x+w<=r.scope[0]||x>=r.scope[2]||y+h<=r.scope[1]||y-h*.3>=r.scope[3]);
  });
  if(!literal)return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&doc.sections===sections&&sections[p.pageNumber-1]===section&&raw.current()&&JSON.stringify(read())===planStamp&&current()===true;}catch{return valid=false;}};
  return live()?Object.freeze({section,rows:Object.freeze(rows.map(Object.freeze)),current:live,sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}

// Keep the complete neighboring foreground within its existing source tile.
// The guard reserves one PDF point for the scale-1 halo and one source
// canvas pixel for resampling. Final reopened pixel proof still adjudicates.
export function fitScopedNeighborInk({scale,width,height,tileBottom,protectedTop,inkBaseline,runs,measure}={}){
 if(![scale,width,height,tileBottom,protectedTop,inkBaseline].every(Number.isFinite)||scale<=0||width<=0||height<=0||
    !Array.isArray(runs)||!runs.length||typeof measure!=='function'||protectedTop<=tileBottom)return null;
 const sizes=runs.map(r=>Number(r.type?.match(/(\d+(?:\.\d+)?)px/u)?.[1]));
 if(sizes.some(size=>!Number.isFinite(size)||size<=0))return null;
 const fence=Math.floor(height-(protectedTop+1-tileBottom)*scale)-1;
 if(fence<=0)return null;
 // Reflow a complete current neighboring run against measured available
 // paper. Preferred baseline/padding are only preferences, never fit gates.
 // Use the actual measured overflow to propose the next size; remeasure
 // every proposal. A renderer that cannot produce positive metrics/refines
 // no further genuinely cannot paint this run in this particular vacancy.
 let ratio=1,last=null;
 while(ratio>0){
  const adjusted=runs.map((run,i)=>{
   const requested=sizes[i]*ratio;if(!Number.isFinite(requested)||requested<=0)return null;
   const type=ratio===1?run.type:run.type.replace(/(\d+(?:\.\d+)?)px/u,requested+'px');
   const metric=measure(run.v,type);
   return metric&&{...run,type,width:metric.width,ascent:metric.actualBoundingBoxAscent,descent:metric.actualBoundingBoxDescent,left:metric.actualBoundingBoxLeft,right:metric.actualBoundingBoxRight};
  });
  if(adjusted.some(r=>!r||![r.width,r.ascent,r.descent,r.left,r.right].every(Number.isFinite)||r.width<0))return null;
  const top=Math.max(0,...adjusted.map(r=>r.ascent)),bottom=Math.max(0,...adjusted.map(r=>r.descent));
  let at=0,left=0,right=0;
  for(const run of adjusted){left=Math.min(left,at-run.left);right=Math.max(right,at+run.right);run.at=at;at+=run.width;}
  const extent=Math.max(right,at)-left,vertical=top+bottom;
  if(!(extent>0&&vertical>0))return null;
  const preferred=Math.min(inkBaseline-scale*1.2,fence-bottom),startPreferred=Math.max(.2,.8-left);
  if(extent<=width&&vertical<=fence){
   const start=Math.max(-left,Math.min(startPreferred,width-Math.max(right,at))),baseline=Math.max(top,preferred);
   if(baseline+bottom>fence)return null;
   for(const run of adjusted)run.at+=start;
   return {baseline,fence,ratio,advance:at+start,runs:adjusted};
  }
  // The measured metrics themselves determine the next feasible scale.
  // If an actual measurement never changed after that proposal, no further
  // meaningful shrink is inferred from a stale/non-scaling metric provider.
  const signature=[extent,vertical];
  if(last&&signature.every((v,i)=>v===last[i]))return null;
  last=signature;
  const next=ratio*Math.min(width/extent,fence/vertical);
  if(!(next>0&&next<ratio))return null;ratio=next;
 }
 return null;
}

// Record an opaque/transparent occupancy mask before embedding this particular
// translated neighbor; bytes are local to the current export, never logged.
export function scopedNeighborStampWitness(canvas,bounds,owner){
 const w=canvas?.width,h=canvas?.height;
 if(!validView(bounds)||![w,h].every(Number.isSafeInteger)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
    ![owner?.rowId,owner?.tile].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 try{
  const data=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  if(data.length!==w*h*4)return null;
  const mask=new Uint8Array(w*h);
  for(let i=0;i<mask.length;i++)mask[i]=Number(data[i*4+3]!==0);
  return {bounds,owner,w,h,mask};
 }catch{return null;}
}

// A subpixel PDF image may leak by its filter support. Consider every
// candidate intersecting that footprint. Unknown or multiple paint is never
// attributed to a neighbor, regardless of how successful a reflow might be.
export function selectScopedNeighborRetry(stamps,point,scale){
 if(!Array.isArray(stamps)||!stamps.length||stamps.length>128||!Array.isArray(point)||point.length!==2||
    !point.every(p=>Number.isFinite(p))||![1,1.5].includes(scale))return null;
 const [px,py]=point,pad=.5/scale;
 let match=null;
 for(const stamp of stamps){
  if(!validView(stamp?.bounds))return null;
  const [l,b,r,t]=stamp.bounds,known=Boolean(stamp.owner&&stamp.w&&stamp.h&&stamp.mask?.length===stamp.w*stamp.h);
  const fx=known?(r-l)/stamp.w:0,fy=known?(t-b)/stamp.h:0;
  const radiusX=pad+fx,radiusY=pad+fy;
  if(px+radiusX<l||px-radiusX>r||py+radiusY<b||py-radiusY>t)continue;
  if(!known)return null;
  const x0=Math.max(0,Math.floor((px-radiusX-l)/fx)),x1=Math.min(stamp.w,Math.ceil((px+radiusX-l)/fx));
  const y0=Math.max(0,Math.floor((t-(py+radiusY))/fy)),y1=Math.min(stamp.h,Math.ceil((t-(py-radiusY))/fy));
  let occupied=false;
  for(let y=y0;y<y1&&!occupied;y++)for(let x=x0;x<x1;x++)if(stamp.mask[y*stamp.w+x]){occupied=true;break;}
  if(!occupied)continue;
  if(match)return null;
  match=stamp.owner;
 }
 return match;
}

// Only a predicted later overlap invokes this check. Do not trust a stamp's
// padding rectangle or ignore true paint: independently compare both fully
// composited buffers on the verified page at both proof scales.
export async function verifyScopedSaveAfterPaint({original,candidate,output,pageNumber,scopes,open,createCanvas,signal,onFailure}={}){
 const fail=(reason,detail={},point)=>{
  try{onFailure?.({reason,...detail},point);}catch{/* Observation must never change acceptance. */}
  return false;
 };
 if(!Array.isArray(scopes)||!scopes.length||scopes.length>4||typeof open!=='function'||typeof createCanvas!=='function')return fail('proof-input');
 const taskOriginal=open(new Uint8Array(original).slice()),taskA=open(new Uint8Array(candidate)),taskB=open(new Uint8Array(output));
 try{
  const [o,a,b]=await Promise.all([taskOriginal.promise,taskA.promise,taskB.promise]);
  if(signal?.aborted)return fail('aborted');
  if(o.numPages!==a.numPages||a.numPages!==b.numPages)return fail('page-count');
  const [source,p,q]=await Promise.all([o.getPage(pageNumber),a.getPage(pageNumber),b.getPage(pageNumber)]);
  if(source.rotate!==0||p.rotate!==0||q.rotate!==0||JSON.stringify(source.view)!==JSON.stringify(p.view)||JSON.stringify(p.view)!==JSON.stringify(q.view))return fail('page-geometry');
  const text=async page=>(await page.getTextContent()).items.map(({str,transform,width,height})=>[str,transform,width,height]);
  if(JSON.stringify(await text(p))!==JSON.stringify(await text(q)))return fail('native-text-drift');
  for(const scale of [1,1.5]){
   if(signal?.aborted)return fail('aborted');
   const vp=p.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
   if(!(w>0&&h>0&&Number.isSafeInteger(w*h*4)))return fail('viewport-bounds',{scale});
   const co=createCanvas(w,h),ca=createCanvas(w,h),cb=createCanvas(w,h);
   try{
    await source.render({canvas:co,viewport:vp,background:'white'}).promise;
    await p.render({canvas:ca,viewport:vp,background:'white'}).promise;
    await q.render({canvas:cb,viewport:vp,background:'white'}).promise;
    for(const [scope,s] of scopes.entries()){
     const [left,top]=vp.convertToViewportPoint(s[0],s[3]);
     const [right,bottom]=vp.convertToViewportPoint(s[2],s[1]);
     const x=Math.floor(left),y=Math.floor(top),width=Math.ceil(right)-x,height=Math.ceil(bottom)-y;
     if(![x,y,width,height].every(Number.isSafeInteger)||width<1||height<1||x<0||y<0||x+width>w||y+height>h)return fail('scope-bounds',{scale,scope});
     const x0=ca.getContext('2d',{willReadFrequently:true}).getImageData(x,y,width,height).data;
     const x1=cb.getContext('2d',{willReadFrequently:true}).getImageData(x,y,width,height).data;
     const src=co.getContext('2d',{willReadFrequently:true}).getImageData(x,y,width,height).data;
     if(x0.length!==x1.length||src.length!==x0.length)return fail('raster-size',{scale,scope});
     const at=(row,col)=>(row*width+col)*4;
     const changed=(u,v,i)=>u[i]!==v[i]||u[i+1]!==v[i+1]||u[i+2]!==v[i+2]||u[i+3]!==v[i+3];
     let nativePixels=0;
     for(let row=0;row<height;row++)for(let col=0;col<width;col++){
      const i=at(row,col);
      if(changed(src,x0,i))nativePixels++;
      if(!changed(x0,x1,i))continue;
      // Existing adjacent-row painting may enter the outer TOP margin
      // by up to three PDF points. No such change may touch any native
      // alteration, its one-pixel halo, or the body of this row's scope.
      if(changed(src,x0,i)||src[i]!==255||src[i+1]!==255||src[i+2]!==255||src[i+3]!==255)return fail('scope-body-pixel',{scale,scope,row,col});
      for(let v=Math.max(0,row-1);v<=Math.min(height-1,row+1);v++)
       for(let u=Math.max(0,col-1);u<=Math.min(width-1,col+1);u++)
        if(changed(src,x0,at(v,u)))return fail('native-halo-pixel',{scale,scope,row,col},
          vp.convertToPdfPoint(x+col+.5,y+row+.5));
     }
     if(nativePixels===0)return fail('insufficient-native-pixels',{scale,scope,count:nativePixels});
    }
   }finally{co.width=co.height=ca.width=ca.height=cb.width=cb.height=1;}
  }
  return signal?.aborted?fail('aborted'):true;
 }catch{return fail('render-or-reopen');}
 finally{await Promise.allSettled([taskOriginal.destroy(),taskA.destroy(),taskB.destroy()]);}
}


// Select only a scale already present in an admitted exact scoped worker
// proof. It does not confer worker identity or approve any host pixels.
export function scopedWorkerPreviewScale(proofs,rows,preferred){
 if(!Number.isSafeInteger(rows)||rows<1||!Number.isFinite(preferred)||!Array.isArray(proofs)||proofs.length!==2||
   ![0,1].every(i=>Object.hasOwn(proofs,i)&&proofs[i]?.scale===[1,1.5][i]&&['removed','written','finalDelta'].every(k=>Array.isArray(proofs[i][k])&&proofs[i][k].length===rows&&Array.from(proofs[i][k]).every(n=>Number.isSafeInteger(n)&&n>0))))return null;
 return proofs[1].scale<preferred?proofs[1].scale:null;
}

// Independently validate the visible direct compare surfaces, then keep an
// immutable scoped witness for any subsequent generic paint on that frame.
export function scopedDirectCanvasWitness(before,after,scopes,viewport,onReason,protectedScopes=[],onFirstDistant){
 const held=(reason,detail)=>{try{if(detail)onReason?.(reason,detail);else onReason?.(reason);}catch{}return null;};
 if(!before||!after||before.width!==after.width||before.height!==after.height||!Array.isArray(scopes)||!scopes.length)return held('direct-witness-shape');
 const w=before.width,h=before.height;
 if(!w||!h||!Number.isSafeInteger(w*h*4))return held('direct-witness-shape');
 try{
  const read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const source=read(before),candidate=read(after);
  if(protectedScopes.length&&(source.length!==w*h*4||candidate.length!==source.length||source.buffer===candidate.buffer))return held('direct-witness-shape');
  const project=scope=>{
   const [x,y]=viewport.convertToViewportPoint(scope[0],scope[3]),[X,Y]=viewport.convertToViewportPoint(scope[2],scope[1]);
   return [Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];
  };
  const ranges=scopes.map(project),protectedRanges=protectedScopes.map(project);
  if([...ranges,...protectedRanges].some(([a,b,c,d])=>a<0||b<0||c>w||d>h||a>=c||b>=d))return held('direct-witness-geometry');
  const counts=ranges.map(()=>0),owned=new Uint8Array(w*h);
  const exterior={gap:0,near:0,distant:0};
  const tone=(pixels,i)=>pixels[i+3]!==255?'transparent':pixels[i]===255&&pixels[i+1]===255&&pixels[i+2]===255?'white':pixels[i]===pixels[i+1]&&pixels[i+1]===pixels[i+2]?'neutral-ink':'colored-ink';
  const different=(a,b,i)=>a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3];
  for(let offset=0;offset<owned.length;offset++){
   if(!different(source,candidate,offset*4))continue;
   const x=offset%w,y=Math.floor(offset/w);
   const owners=ranges.flatMap(([l,t,r,b],i)=>x>=l&&x<r&&y>=t&&y<b?[i]:[]);
   if(!owners.length){
    if(!onReason)return held('direct-witness-foreign-exterior');
    const gap=ranges.some(([l,t,r,b],i)=>ranges.some(([L,T,R,B],j)=>i!==j&&b<=T&&y>=b&&y<T&&x>=Math.max(l,L)&&x<Math.min(r,R)&&T-b<=1));
    const near=ranges.some(([l,t,r,b])=>x>=l-1&&x<r+1&&y>=t-1&&y<b+1);
    const kind=gap?'gap':near?'near':'distant';
    if(kind==='distant'&&!exterior.distant)try{onFirstDistant?.({x,y,width:w,height:h,sourceTone:tone(source,offset*4),targetTone:tone(candidate,offset*4)});}catch{}
    exterior[kind]++;continue;
   }
   for(const owner of owners)counts[owner]++;
   owned[offset]=1;
  }
  if(exterior.gap+exterior.near+exterior.distant)return held('direct-witness-foreign-exterior',exterior);
  const protectedChanged=protectedRanges.map(([l,t,r,b])=>{
   let count=0;for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(different(source,candidate,(y*w+x)*4))count++;
   return count;
  });
  if(protectedChanged.some(Boolean))return held('protected-crop-held',{protectedChanged});
  if(counts.some(n=>n<20))return held('direct-witness-row-ink');
  return {ranges,check(){
   if(before.width!==w||after.width!==w||before.height!==h||after.height!==h)return false;
   const final=read(after);
   if(protectedRanges.length){
    const originalNow=read(before);
    if(originalNow.length!==source.length||final.length!==candidate.length||!equalReviewedFixedBytes(source,originalNow,true))return false;
    for(const [l,t,r,b] of protectedRanges)for(let y=t;y<b;y++)for(let x=l;x<r;x++)if(different(candidate,final,(y*w+x)*4))return false;
   }
   for(const [l,t,r,b] of ranges)for(let y=t;y<b;y++)for(let x=l;x<r;x++){
    const at=y*w+x;
    if(!different(candidate,final,at*4))continue;
    if(y>=t+Math.ceil(3*viewport.scale))return false;
    for(let v=Math.max(0,y-1);v<=Math.min(h-1,y+1);v++)
     for(let u=Math.max(0,x-1);u<=Math.min(w-1,x+1);u++)
      if(owned[v*w+u])return false;
   }
   return true;
  }};
 }catch{return held('direct-witness-readback');}
}


// Exact independent original→omission→visible pixel relation. The caller
// must supply the independently source-bound omission, not a painted or
// arbitrary canvas. Every change has exactly one text owner; all raster
// envelope pixels are identical to the clean, source-only omission.
export function ownedOmissionRasterProof({original,clean,final,width,height,scopes,rasters,page=5,onReason}={}){
 const hold=(reason,detail)=>{try{onReason?.(reason,detail);}catch{}return null;};
 const profile=page===4?{owners:1,rasters:5,overlapRaster:0,overlapOwner:0}:page===5?{owners:2,rasters:7,overlapRaster:5,overlapOwner:1}:null;
 if(!profile)return hold('owner-shape');
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
    [original,clean,final].some(f=>f?.length!==width*height*4)||!Array.isArray(scopes)||scopes.length!==profile.owners||!Array.isArray(rasters)||rasters.length!==profile.rasters)return hold('owner-shape');
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(![...scopes,...rasters].every(valid))return hold('owner-geometry');
 const within=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
 const different=(a,b,i)=>a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3];
 const omitted=Array(profile.owners).fill(0),written=Array(profile.owners).fill(0),protectedRemoval=Array(profile.rasters).fill(0);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=(y*width+x)*4,removed=different(original,clean,k),added=different(clean,final,k),delta=different(original,final,k);
  if(!removed&&!added&&!delta)continue;
  const owners=scopes.flatMap((r,i)=>within(r,x,y)?[i]:[]);if(owners.length!==1)return hold('owner-foreign',{x,y,sourceChanged:removed,targetChanged:added});
  if(removed)omitted[owners[0]]++;if(added)written[owners[0]]++;
  for(const [i,r] of rasters.entries())if(within(r,x,y)){
   if(added)return hold('protected-target',{x,y,owner:owners[0],raster:i,sourceChanged:removed,targetChanged:added});
   if(removed){if(i!==profile.overlapRaster||owners[0]!==profile.overlapOwner)return hold('protected-source',{x,y,owner:owners[0],raster:i,sourceChanged:removed,targetChanged:added});protectedRemoval[i]++;}
  }
 }
 if(omitted.some(n=>n===0)||written.some(n=>n===0)||!protectedRemoval[profile.overlapRaster])return hold('owner-ink');
 return {omitted,written,protectedRemoval};
}
export function scopedOwnedOmissionCanvasWitness(before,clean,after,scopes,viewport,protectedScopes,page=5,onReason){
 const hold=(reason,detail)=>{try{onReason?.(reason,detail);}catch{}return null;};
 try{
  const w=before.width,h=before.height;
  if(clean===before||clean===after||clean.width!==w||clean.height!==h||after.width!==w||after.height!==h)return hold('canvas-shape');
  const project=scope=>{const [x,y]=viewport.convertToViewportPoint(scope[0],scope[3]),[X,Y]=viewport.convertToViewportPoint(scope[2],scope[1]);return [Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];};
  const read=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const original=read(before),omitted=read(clean),final=read(after),rasters=protectedScopes.map(project);
  const proof=ownedOmissionRasterProof({original,clean:omitted,final,width:w,height:h,scopes:scopes.map(project),rasters,page,onReason});
  if(!proof)return null;
  const base=scopedDirectCanvasWitness(before,after,scopes,viewport,onReason?reason=>hold(reason):undefined);
  if(!base)return null;
  return {ranges:base.ranges,protectedRemoval:proof.protectedRemoval,check(){
   if(!base.check()||before.width!==w||before.height!==h||after.width!==w||after.height!==h)return false;
   const a=read(before),b=read(after);
   if(a.length!==original.length||b.length!==final.length||!equalReviewedFixedBytes(original,a,true))return false;
   for(const [l,t,r,z] of rasters)for(let y=t;y<z;y++)for(let x=l;x<r;x++)for(let c=0;c<4;c++)if(b[(y*w+x)*4+c]!==omitted[(y*w+x)*4+c])return false;
   return true;
  }};
 }catch{return hold('canvas-readback');}
}

// Only the exact reviewed source stroke can explain a host replay
// divergence. Copy the original outside the two selected owner regions,
// never authorize the foreign candidate pixels. The independently omitted
// source and selected target are still subjected to all native/raster proof.
export function projectFo13HostOwnerOnlyFrames({original,clean,candidate,width,height,scopes,rasters,stroke,strokes,onReason}={}){
 const hold=(reason,detail)=>{try{onReason?.(reason,detail);}catch{}return null;};
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||!Number.isSafeInteger(width*height*4)||[original,clean,candidate].some(a=>!reviewedFixedBytes(a,true)||a.length!==width*height*4)||scopes?.length!==2||rasters?.length!==7)return hold('projection-shape');
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 const nativeStrokes=strokes??[stroke];if(!Array.isArray(nativeStrokes)||!nativeStrokes.length||![...scopes,...rasters,...nativeStrokes].every(valid))return hold('projection-geometry');
 const contains=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3],diff=(a,b,k)=>[0,1,2,3].some(j=>a[k+j]!==b[k+j]);
 const projectedClean=copyReviewedFixedBytes(clean,true),target=copyReviewedFixedBytes(candidate,true);if(!projectedClean||!target)return hold('projection-copy');
 let exteriorRestored=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=(y*width+x)*4;if(scopes.some(r=>contains(r,x,y)))continue;
  if(!diff(original,clean,k)&&!diff(original,candidate,k))continue;
  if(!nativeStrokes.some(r=>contains(r,x,y)))return hold('source-exterior',{x,y,sourceChanged:diff(original,clean,k),targetChanged:diff(original,candidate,k)});
  // The exact retained source stroke may intersect a native raster. No
  // replay pixel is accepted there: restore the original source byte, and
  // prove the final protected raster/source-owner relation below.
  projectedClean.set(original.subarray(k,k+4),k);target.set(original.subarray(k,k+4),k);exteriorRestored++;
 }
 if(!exteriorRestored)return hold('exterior-empty');
 if(!ownedOmissionRasterProof({original,clean:projectedClean,final:target,width,height,scopes,rasters,onReason}))return null;
 return {clean:projectedClean,target,exteriorRestored};
}
export function scopedFo13OriginalExteriorWitness({before,clean,after,scopes,viewport,protectedScopes,graph,current,onReason}={}){
 const hold=(reason,detail)=>{try{onReason?.(reason,detail);}catch{}return null;};
 try{
  if(!graph?.current()||typeof current!=='function'||current()!==true||!before||!clean||!after||new Set([before,clean,after]).size!==3)return hold('graph-current');
  const width=before.width,height=before.height;if([clean,after].some(c=>c.width!==width||c.height!==height))return hold('canvas-shape');
  const project=scope=>{const [x,y]=viewport.convertToViewportPoint(scope[0],scope[3]),[X,Y]=viewport.convertToViewportPoint(scope[2],scope[1]);return [Math.floor(x),Math.floor(y),Math.ceil(X),Math.ceil(Y)];};
  const ctx=c=>c.getContext('2d',{willReadFrequently:true}),a=ctx(before),b=ctx(clean),z=ctx(after),source=a.getImageData(0,0,width,height),omitted=b.getImageData(0,0,width,height),candidate=z.getImageData(0,0,width,height);
  const composed=projectFo13HostOwnerOnlyFrames({original:source.data,clean:omitted.data,candidate:candidate.data,width,height,scopes:scopes.map(project),rasters:protectedScopes.map(project),strokes:(graph.strokes??[graph.stroke]).map(project),onReason});
  if(!composed)return null;if(!graph.current()||!current())return hold('graph-current');
  const body=b.createImageData(width,height),target=z.createImageData(width,height);body.data.set(composed.clean);target.data.set(composed.target);
  const rollback=()=>{b.putImageData(omitted,0,0);z.putImageData(candidate,0,0);};
  b.putImageData(body,0,0);z.putImageData(target,0,0);
  if(!graph.current()||!current()||!equalReviewedFixedBytes(source.data,a.getImageData(0,0,width,height).data,true)||!equalReviewedFixedBytes(composed.clean,b.getImageData(0,0,width,height).data,false,true)||!equalReviewedFixedBytes(composed.target,z.getImageData(0,0,width,height).data,false,true)){rollback();return hold('canvas-commit-readback');}
  const proof=scopedOwnedOmissionCanvasWitness(before,clean,after,scopes,viewport,protectedScopes,5,onReason);
  if(!proof){rollback();return null;}if(!graph.current()||!current()){rollback();return hold('graph-current');}
  return {...proof,exteriorRestored:composed.exteriorRestored,check(){return graph.current()&&current()&&proof.check();}};
 }catch{return hold('canvas-readback');}
}

// Detached owner paint transaction for existing direct native protection.
// Every proposed physical footprint is projected before painting; the
// owner's actual scratch delta, not a rectangle guess, decides rejection.
// No owner may commit through a prior native/raster witness failure.
const committedProtectedOwnerCrops=new WeakMap();
export function readCommittedProtectedOwnerCrop(transaction){
 const r=committedProtectedOwnerCrops.get(transaction);if(!r)return null;
 return {canvas:r.canvas,region:r.region.slice(),source:r.source.slice(),target:r.target.slice()};
}
export function beginProtectedOwnerCanvas({target,createCanvas,footprints,current,verify}={}){
 const equal=(a,b)=>equalReviewedFixedBytes(a,b,true);
 let scratch;
 try{
  const canvas=target.canvas,w=canvas.width,h=canvas.height;
  const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h&&r[0]<r[2]&&r[1]<r[3];
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!Array.isArray(footprints)||!footprints.length||!footprints.every(valid)||!current()||!verify())return null;
  const read=ctx=>ctx.getImageData(0,0,w,h),baseline=read(target);if(!reviewedFixedBytes(baseline.data,true))return null;
  const attrs=target.getContextAttributes?.(),transform=target.getTransform?.();
  if(!attrs||!transform||target.globalAlpha!==1||target.globalCompositeOperation!=='source-over'||transform.a!==1||transform.b||transform.c||transform.d!==1||transform.e||transform.f)return null;
  scratch=createCanvas(w,h);if(!scratch||scratch===canvas||scratch.width!==w||scratch.height!==h)return null;
  const ctx=scratch.getContext('2d',{alpha:attrs.alpha,colorSpace:attrs.colorSpace,willReadFrequently:attrs.willReadFrequently});
  if(!ctx||ctx.getContextAttributes?.()?.alpha!==attrs.alpha||ctx.getContextAttributes?.()?.colorSpace!==attrs.colorSpace){scratch.width=scratch.height=1;return null;}
  ctx.imageSmoothingEnabled=target.imageSmoothingEnabled;ctx.imageSmoothingQuality=target.imageSmoothingQuality;
  ctx.putImageData(baseline,0,0);
  if(!equal(read(ctx).data,baseline.data)){scratch.width=scratch.height=1;return null;}
  let done=false;
  const dispose=()=>{scratch.width=scratch.height=1;};
  const finish=({conflictingStamp=false,cancel=false,onCommit,captureRegion}={})=>{
   if(done)return 'invalid';done=true;
   try{
    const capture=captureRegion===undefined?null:valid(captureRegion)?captureRegion.slice():null;
    if(captureRegion!==undefined&&!capture)return 'invalid';
    if(cancel||!current())return 'stale';
    if(canvas.width!==w||canvas.height!==h||!equal(read(target).data,baseline.data)||!verify())return 'invalid';
    if(conflictingStamp)return 'held';
    const next=read(ctx);if(!reviewedFixedBytes(next.data,true))return 'invalid';
    for(const [l,t,r,b] of footprints)for(let y=t;y<b;y++)for(let x=l;x<r;x++){
     const i=(y*w+x)*4;if(next.data[i]!==baseline.data[i]||next.data[i+1]!==baseline.data[i+1]||next.data[i+2]!==baseline.data[i+2]||next.data[i+3]!==baseline.data[i+3])return 'held';
    }
    if(!current())return 'stale';
    // Optional graphic commit custody: seal the actual complete before/next
    // planes before handing either caller-owned callback its arrays. Only
    // an exact region-local change may qualify, independent of its supplied
    // protection rectangles.
    const cropBefore=capture?new Uint8ClampedArray(baseline.data):null,cropNext=capture?new Uint8ClampedArray(next.data):null;
    let captureLocal=!!capture;
    if(capture)for(let y=0;y<h&&captureLocal;y++)for(let x=0;x<w;x++){
     if(x>=capture[0]&&x<capture[2]&&y>=capture[1]&&y<capture[3])continue;
     const i=(y*w+x)*4;if(cropBefore[i]!==cropNext[i]||cropBefore[i+1]!==cropNext[i+1]||cropBefore[i+2]!==cropNext[i+2]||cropBefore[i+3]!==cropNext[i+3]){captureLocal=false;break;}
    }
    target.putImageData(next,0,0);
    if(!verify()||onCommit&&(!equal(read(target).data,next.data)||!onCommit(baseline.data,next.data))){
     target.putImageData(baseline,0,0);
     return equal(read(target).data,baseline.data)&&verify()?'held':'invalid';
    }
    if(captureLocal&&capture.every((x,i)=>captureRegion[i]===x)&&typeof onCommit==='function'&&equal(baseline.data,cropBefore)&&equal(next.data,cropNext)&&equal(read(target).data,cropNext)){
     const [l,t,r,b]=capture,cw=r-l,ch=b-t,source=new Uint8ClampedArray(cw*ch*4),result=new Uint8ClampedArray(source.length);
     for(let y=t;y<b;y++){const i=(y*w+l)*4;source.set(cropBefore.subarray(i,i+cw*4),(y-t)*cw*4);result.set(cropNext.subarray(i,i+cw*4),(y-t)*cw*4);}
     committedProtectedOwnerCrops.set(transaction,{canvas,region:capture,source,target:result});
    }
    return 'committed';
   }catch{
    try{if(current()&&canvas.width===w&&canvas.height===h)target.putImageData(baseline,0,0);}catch{}
    return 'invalid';
   }finally{dispose();}
  };
  const transaction={context:ctx,finish};return transaction;
 }catch{if(scratch)scratch.width=scratch.height=1;return null;}
}

// A body owner may try several independent paint strategies. A failed or
// caught strategy must not leave earlier partial tiles on the owner's
// detached frame and then borrow a later strategy's success. Preserve
// diagnostics on a truly no-paint false; rollback all paint metadata when
// the failed attempt touched pixels or registered paint footprints.
export async function attemptProtectedOwnerPaint({context,arrays,paint,catchFailure=true}={}){
 if(!context){if(catchFailure)return paint().catch(()=>false);return paint();}
 const w=context.canvas.width,h=context.canvas.height,read=()=>context.getImageData(0,0,w,h),before=read(),lengths=arrays.map(a=>a.length);
 if(!reviewedFixedBytes(before.data,true))throw Error('owner attempt frame custody held');
 let result,failed=false,error;
 try{result=await paint();}catch(e){failed=true;error=e;}
 if(failed||!result){
  if(context.canvas.width!==w||context.canvas.height!==h)throw Error('owner attempt frame changed');
  const after=read().data;
  const changed=!equalReviewedFixedBytes(before.data,after,true);
  const metadata=arrays.slice(2).some((a,i)=>a.length!==lengths[i+2])||
    arrays[0].slice(lengths[0]).some(r=>['adjusted','image-text-replaced','ocr-image-text-replaced','image-caption'].includes(r?.state));
  if(changed||metadata){
   context.putImageData(before,0,0);
   const restored=read().data;if(!equalReviewedFixedBytes(before.data,restored,true))throw Error('owner attempt rollback failed');
   arrays.forEach((a,i)=>{a.length=lengths[i];});
  }
  if(failed&&!catchFailure)throw error;
  return false;
 }
 return result;
}


// Saved PDF paint is append-only. Defer each logical owner's page operators
// until all of its actual clip/paint bounds are disjoint from the native
// candidate protection at both independent host proof scales. A failed
// optional strategy can rewind the command queue without touching the PDF.
// Closed observation of the already existing owner transaction. No new
// paint authority: private add queues the exact same deferred command and
// only the genuine transaction's finish/rollback can decide its outcome.
const protectedPdfTransactions=new WeakMap();
const protectedPdfRecord=tx=>{
 const r=protectedPdfTransactions.get(tx);if(!r?.live)return null;try{r.live=['add','checkpoint','rewind','finish'].every(k=>Object.getOwnPropertyDescriptor(tx,k)?.value===r.methods[k])&&r.current()===true;return r.live?r:null;}catch{r.live=false;return null;}
};
export function stageProtectedOwnerPdfCommit(tx,bounds,apply){
 const r=protectedPdfRecord(tx);
 if(!r||r.state!=='pending')return false;
 try{r.methods.add(bounds,apply);return true;}catch{return false;}
}
export function protectedOwnerPdfCommitState(tx){
 return protectedPdfRecord(tx)?.state??null;
}
export function beginProtectedOwnerPdf({protectedScopes,viewports,current}={}){
 const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
 if(!Array.isArray(protectedScopes)||!protectedScopes.length||!protectedScopes.every(valid)||!Array.isArray(viewports)||viewports.length!==2||!current())return null;
 const project=(q,v,halo)=>{
  const a=v.convertToViewportPoint(q[0],q[3]),b=v.convertToViewportPoint(q[2],q[1]);
  return [Math.floor(Math.min(a[0],b[0]))-halo,Math.floor(Math.min(a[1],b[1]))-halo,Math.ceil(Math.max(a[0],b[0]))+halo,Math.ceil(Math.max(a[1],b[1]))+halo];
 };
 const overlaps=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const footprints=viewports.map(v=>protectedScopes.map(q=>project(q,v,1)));
 if(footprints.some(group=>!group.every(valid)))return null;
 let done=false;const commands=[],record={state:'pending',methods:null,current,live:true};
 const settle=state=>(record.state=state,state);
 const tx={
  checkpoint:()=>commands.length,
  rewind(n){if(done||!Number.isSafeInteger(n)||n<0||n>commands.length)throw Error('invalid PDF owner checkpoint');commands.length=n;},
  add(bounds,apply){if(done||!valid(bounds)||typeof apply!=='function')throw Error('invalid PDF owner paint');commands.push({bounds:bounds.slice(),apply});},
  finish({cancel=false,conflictingStamp=false}={}){
   if(done)return settle('invalid');done=true;
   if(cancel||!current())return settle('stale');
   if(conflictingStamp||commands.some(({bounds})=>viewports.some((v,i)=>{const q=project(bounds,v,1);return !valid(q)||footprints[i].some(p=>overlaps(q,p));})))return settle('held');
   // Failure during real PDF mutation must invalidate the entire candidate,
   // never return a partially appended owner as successful.
   try{for(const {apply} of commands)apply();return settle(current()?'committed':'invalid');}catch{return settle('invalid');}
  }
 };
 record.methods={add:tx.add,checkpoint:tx.checkpoint,rewind:tx.rewind,finish:tx.finish};protectedPdfTransactions.set(tx,record);return tx;
}
export async function attemptProtectedOwnerPdf({transaction,arrays,paint,catchFailure=true}={}){
 const checkpoint=transaction.checkpoint(),lengths=arrays.map(a=>a.length);
 let result,error,failed=false;
 try{result=await paint();}catch(e){error=e;failed=true;}
 if(failed||!result){
  if(transaction.checkpoint()!==checkpoint||arrays.slice(2).some((a,i)=>a.length!==lengths[i+2])){
   transaction.rewind(checkpoint);arrays.forEach((a,i)=>{a.length=lengths[i];});
  }
  if(failed&&!catchFailure)throw error;
  return false;
 }
 return result;
}

// Exact committed-owner exterior ledger. The initial native candidate has
// already independently proved every exterior pixel equal to the original.
// Each accepted owner must account for every changed byte in its own actual
// recorded paint boxes; all prior pixels remain chained byte-for-byte.
// Only a bounded count/hash is exposed, never geometry, pixels or source.
export function beginCommittedOwnerDeltaLedger({target,sourceScopes,protectedScopes,current}={}){
 try{
  const w=target.canvas.width,h=target.canvas.height,read=()=>target.getImageData(0,0,w,h).data,valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h&&r[0]<r[2]&&r[1]<r[3];
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!sourceScopes?.length||!protectedScopes?.length||![...sourceScopes,...protectedScopes].every(valid)||!current())return null;
  const initial=read();if(!reviewedFixedBytes(initial,true))return null;let expected=new Uint8ClampedArray(initial),owners=0,changedBound=0;
  const same=(a,b)=>equalReviewedFixedBytes(a,b,true),inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],changed=(a,b,k)=>a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2]||a[k+3]!==b[k+3];
  return {
   accept(before,after,boxes){
    if(!current()||!same(before,expected)||!reviewedFixedBytes(after,true)||after.length!==expected.length||!Array.isArray(boxes)||!boxes.every(valid))return false;
    let changes=0;
    for(let i=0;i<w*h;i++){const k=i*4;if(!changed(before,after,k))continue;const x=i%w,y=Math.floor(i/w);
     if(!boxes.some(q=>inside(q,x,y))||[...sourceScopes,...protectedScopes].some(q=>inside(q,x,y)))return false;changes++;
    }
    if(changes){if(!Number.isSafeInteger(owners+1))return false;owners++;changedBound=Math.min(w*h,changedBound+changes);expected=new Uint8ClampedArray(after);}
    return true;
   },
   async seal(){
    if(!current()||!same(read(),expected))return null;
    const packed=new Uint8Array(changedBound*12),view=new DataView(packed.buffer);let count=0;
    for(let i=0;i<w*h;i++){const k=i*4;if(!changed(initial,expected,k))continue;
     const x=i%w,y=Math.floor(i/w);if([...sourceScopes,...protectedScopes].some(q=>inside(q,x,y)))return null;
     if(count>=changedBound)return null;const at=count++*12;view.setUint32(at,i);packed.set(initial.subarray(k,k+4),at+4);packed.set(expected.subarray(k,k+4),at+8);
    }
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',packed.subarray(0,count*12))),n=>n.toString(16).padStart(2,'0')).join('');
    return current()&&same(read(),expected)?{owners,count,sha}:null;
   }
  };
 }catch{return null;}
}

 // Private proof for two independently verified same-original page owners.
 // The existing strict source→candidate direct witness remains mandatory.
 // This receipt is only a current visual canvas proof, never a Save grant.
 const independentScopedOwners=new WeakMap();
 const scopedEqual=(a,b)=>{
  if(a.length!==b.length)return false;
  if(a instanceof Uint8ClampedArray&&b instanceof Uint8ClampedArray&&a.byteOffset%4===0&&b.byteOffset%4===0&&a.length%4===0){
   const x=new Uint32Array(a.buffer,a.byteOffset,a.length/4),y=new Uint32Array(b.buffer,b.byteOffset,b.length/4);
   for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true;
  }
  return a.every((n,i)=>n===b[i]);
 };
 const scopedChanged=(a,b,k)=>a[k]!==b[k]||a[k+1]!==b[k+1]||a[k+2]!==b[k+2]||a[k+3]!==b[k+3];
 const scopedContains=(r,x,y)=>r[0]<=x&&x<r[2]&&r[1]<=y&&y<r[3];
 const scopedRead=(canvas,w,h)=>{const p=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;return p instanceof Uint8ClampedArray&&p.length===w*h*4?new Uint8ClampedArray(p):null;};
 const scopedOwn=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
 const scopedMethod=(o,k)=>{for(let p=o;p;p=Object.getPrototypeOf(p)){const d=Object.getOwnPropertyDescriptor(p,k);if(d)return Object.hasOwn(d,'value')&&typeof d.value==='function'?{owner:p,method:d.value}:null;}return null;};
 const scopedBox=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
 const scopedProject=(q,tx,w,h)=>{
   if(!scopedBox(q))return null;
   const [a,b,c,d,e,f]=tx,ps=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>[a*x+c*y+e,b*x+d*y+f]);
   const r=[Math.floor(Math.min(...ps.map(p=>p[0]))),Math.floor(Math.min(...ps.map(p=>p[1]))),Math.ceil(Math.max(...ps.map(p=>p[0]))),Math.ceil(Math.max(...ps.map(p=>p[1])))];
   return scopedBox(r)&&r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h?r:null;
 };
 export function captureIndependentScopedOwner({before,candidate,viewport,scopes,protectedScopes=[],crossProtectedScopes=[],current}={}){
  try{
   const w=before?.width,h=before?.height,tx=scopedOwn(viewport,'transform'),converter=scopedMethod(viewport,'convertToViewportPoint');
   if(!before||!candidate||before===candidate||candidate.width!==w||candidate.height!==h||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||!Array.isArray(tx)||tx.length!==6||!tx.every(Number.isFinite)||tx[1]!==0||tx[2]!==0||!(tx[0]>0&&tx[3]<0)||scopedOwn(viewport,'rotation')!==0||!converter||typeof current!=='function'||!Array.isArray(scopes)||!scopes.length||!Array.isArray(protectedScopes)||!Array.isArray(crossProtectedScopes))return null;
   const transform=tx.slice(),project=q=>scopedProject(q,transform,w,h),ownScopes=scopes.map(q=>q.slice()),protectedCopies=protectedScopes.map(q=>q.slice()),crossCopies=crossProtectedScopes.map(q=>q.slice());
   const ranges=ownScopes.map(project),protectedRanges=protectedCopies.map(project),crossRanges=crossCopies.map(project);
   if([...ranges,...protectedRanges,...crossRanges].some(q=>!q))return null;
   const source=scopedRead(before,w,h),output=scopedRead(candidate,w,h);
   if(!source||!output)return null;
   let live=true,consumed=false;
   const converterCurrent=()=>{const m=scopedMethod(viewport,'convertToViewportPoint');return m?.owner===converter.owner&&m.method===converter.method;};
   const [a,b,c,d,e,f]=transform,cornerChecks=ownScopes.concat(protectedCopies,crossCopies).flatMap(q=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]]);
   const converterExact=()=>converterCurrent()&&cornerChecks.every(([x,y])=>{const p=Reflect.apply(converter.method,viewport,[x,y]);return Array.isArray(p)&&p.length===2&&Object.is(p[0],a*x+c*y+e)&&Object.is(p[1],b*x+d*y+f);})&&converterCurrent();
   const geometry=()=>scopedOwn(viewport,'transform')===tx&&scopedEqual(tx,transform)&&scopedOwn(viewport,'rotation')===0&&converterExact()&&before.width===w&&before.height===h;
   const originalCurrent=()=>{try{return live=live&&geometry()&&scopedEqual(scopedRead(before,w,h)??[],source)&&geometry();}catch{return live=false;}};
   const identityCurrent=()=>{try{return live=live&&originalCurrent()&&current()===true&&originalCurrent();}catch{return live=false;}};
   const candidateFixed=()=>{try{return live=live&&candidate.width===w&&candidate.height===h&&scopedEqual(scopedRead(candidate,w,h)??[],output)&&candidate.width===w&&candidate.height===h;}catch{return live=false;}};
   const exact=()=>!consumed&&candidateFixed()&&identityCurrent()&&candidateFixed();
   if(!exact()||!scopedDirectCanvasWitness(before,candidate,ownScopes,viewport,null,protectedCopies)||!exact())return null;
   const mask=new Uint8Array(w*h);let changed=0;
   for(let i=0;i<mask.length;i++){
    const k=i*4;if(source[k+3]!==255||output[k+3]!==255)return null;
    if(!scopedChanged(source,output,k))continue;
    const x=i%w,y=Math.floor(i/w);
    if(!ranges.some(r=>scopedContains(r,x,y))||protectedRanges.some(r=>scopedContains(r,x,y)))return null;
    mask[i]=1;changed++;
   }
   if(!changed||!exact())return null;
   const token=Object.freeze({previewOnly:true,sourceOnly:true,paintAuthority:false,saveVerified:false});
   independentScopedOwners.set(token,{before,candidate,viewport,w,h,transform,source,output,mask,ranges,protectedRanges,crossRanges,identityCurrent,originalCurrent,candidateFixed,exact,available:()=>!consumed,consume:()=>{consumed=true;}});
   return token;
  }catch{return null;}
 }
 export function composeIndependentScopedOwnerCanvases({before,target,viewport,owners,current}={}){
  let prior=null,expectedWrite=null,ctx=null,w=0,h=0,wrote=false;
  const write=p=>{const im=ctx.createImageData(w,h);im.data.set(p);ctx.putImageData(im,0,0);};
  try{
   if(typeof current!=='function'||!Array.isArray(owners)||owners.length<2||Reflect.ownKeys(owners).length!==owners.length+1)return null;
   const tokens=Array.from({length:owners.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(owners,String(i));return d&&Object.hasOwn(d,'value')?d.value:null;});if(tokens.some(t=>!t)||new Set(tokens).size!==tokens.length)return null;
   const proofs=tokens.map(t=>independentScopedOwners.get(t)),first=proofs[0];
   if(!first||proofs.some(p=>!p||!p.available())||first.before!==before||first.candidate!==target||first.viewport!==viewport||proofs.some(p=>!p||p.before!==before||p.viewport!==viewport||p.w!==first.w||p.h!==first.h||!scopedEqual(p.transform,first.transform)||!scopedEqual(p.source,first.source))||new Set(proofs.map(p=>p.candidate)).size!==proofs.length)return null;
   w=first.w;h=first.h;ctx=target.getContext('2d',{willReadFrequently:true});prior=first.output.slice();
   const ownRefs=()=>owners.length===tokens.length&&tokens.every((t,i)=>{const d=Object.getOwnPropertyDescriptor(owners,String(i));return d&&Object.hasOwn(d,'value')&&d.value===t;});
   const stable=()=>ownRefs()&&proofs.every(p=>p.originalCurrent()&&p.candidateFixed());
   const exact=()=>stable()&&proofs.every(p=>p.exact())&&current()===true&&proofs.every(p=>p.exact())&&stable();
   if(!exact())return null;
   const merged=first.source.slice(),union=new Uint8Array(w*h);
   for(const p of proofs)for(let i=0;i<union.length;i++)if(p.mask[i]){
    const x=i%w,y=Math.floor(i/w);
    if(union[i]||proofs.some(q=>q!==p&&[...q.protectedRanges,...q.crossRanges].some(r=>scopedContains(r,x,y))))return null;
    union[i]=1;merged.set(p.output.subarray(i*4,i*4+4),i*4);
   }
   if(!exact())return null;
   // Only the real actual displayed target is mutated; each separate input
   // was completed from the same independently current original.
   expectedWrite=merged;wrote=true;write(merged);
   const sameMerged=()=>scopedEqual(scopedRead(target,w,h)??[],merged);
   const sourcesFixed=()=>ownRefs()&&proofs.every(p=>p.originalCurrent())&&proofs.slice(1).every(p=>p.candidateFixed());
   const identities=()=>sourcesFixed()&&proofs.every(p=>p.identityCurrent())&&proofs.slice(1).every(p=>p.exact())&&current()===true&&proofs.every(p=>p.identityCurrent())&&proofs.slice(1).every(p=>p.exact())&&sourcesFixed();
   if(!sameMerged()||!identities()||!sameMerged())throw Error('same-original-owner-composite-held');
   const ranges=proofs.flatMap(p=>p.ranges),protectedRegions=proofs.flatMap(p=>[...p.protectedRanges,...p.crossRanges]);
   // The sealed previous owner pixels and explicit protected neighbors are
   // immutable during any later generic paint. The exterior may only be
   // used by the existing independent subsequent owner transaction.
   const retainedMask=union.slice();for(let i=0;i<retainedMask.length;i++){const x=i%w,y=Math.floor(i/w);if(protectedRegions.some(q=>scopedContains(q,x,y)))retainedMask[i]=1;}
   const retainedCurrent=()=>{if(target.width!==w||target.height!==h)return false;const now=scopedRead(target,w,h);if(!now)return false;for(let i=0;i<retainedMask.length;i++)if(retainedMask[i]&&scopedChanged(now,merged,i*4))return false;return true;};
   let live=true;const check=()=>{try{return live=live&&ownRefs()&&proofs.every(p=>p.originalCurrent())&&retainedCurrent()&&proofs.every(p=>p.identityCurrent())&&current()===true&&proofs.every(p=>p.identityCurrent())&&ownRefs()&&proofs.every(p=>p.originalCurrent())&&retainedCurrent();}catch{return live=false;}};
   if(!check())throw Error('same-original-owner-current-held');
   for(const p of proofs)p.consume();
   wrote=false;
   return Object.freeze({ranges:Object.freeze(ranges.map(q=>Object.freeze(q.slice()))),check,previewOnly:true,sourceOnly:true,paintAuthority:false,saveVerified:false});
  }catch{if(wrote&&ctx&&prior&&expectedWrite)try{
   // Only roll back our own exact committed bytes, never a newer generation
   // or foreign pixels written by a caller during a failed current check.
   if(current()===true&&target.width===w&&target.height===h&&scopedEqual(scopedRead(target,w,h)??[],expectedWrite))write(prior);
  }catch{}return null;}
 }
