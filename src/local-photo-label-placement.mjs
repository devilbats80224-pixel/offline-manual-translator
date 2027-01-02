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
export function buildNearPhotoLabelPlan({pixels,width,height,protectedRects=[],groups=[],measureText,fontSize,minFontSize=12,margin=6,padding=4,threshold=246,preferSourceAttachment=false}={}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<=0||height<=0||!Number.isSafeInteger(width*height)||width*height>0xffffffff||!(pixels instanceof Uint8ClampedArray||pixels instanceof Uint8Array)||pixels.length!==width*height*4||typeof measureText!=='function'||!Array.isArray(groups)||!Array.isArray(protectedRects)||!protectedRects.every(r=>validRect(r,width,height)))return [];
 const stride=width+1,sum=new Uint32Array(stride*(height+1));
 for(let y=0;y<height;y++){let row=0;for(let x=0;x<width;x++){const p=(y*width+x)*4;row+=pixels[p+3]<250||Math.min(pixels[p],pixels[p+1],pixels[p+2])<threshold?1:0;const k=(y+1)*stride+x+1;sum[k]=sum[k-stride]+row;}}
 if(sum[sum.length-1]===width*height)return Object.freeze([]);
 const ink=(r)=>sum[r[3]*stride+r[2]]-sum[r[1]*stride+r[2]]-sum[r[3]*stride+r[0]]+sum[r[1]*stride+r[0]];
 const fixed=protectedRects.slice(),placed=[],covered=new Set();
 const safe=r=>validRect(r,width,height)&&r[0]>=margin&&r[1]>=margin&&r[2]<=width-margin&&r[3]<=height-margin&&!ink(r)&&!fixed.some(q=>overlap(q,r));
 for(const g of groups){
  const {figure,lines}=g;if(g.memberKeys?.some(k=>covered.has(k)))continue;if(!validRect(figure,width,height)||!Array.isArray(lines)||!lines.length||lines.some(t=>typeof t!=='string'||!t.length))continue;
  let selected=null;const nominal=Number.isFinite(g.nominalFontSize)&&g.nominalFontSize>0?g.nominalFontSize:Number.isFinite(fontSize)&&fontSize>0?fontSize:14*Math.max(1,width/928),dimensions=new Set();
  for(const f of geometryFitSizes(nominal,{preferred:minFontSize,step:Math.max(1,nominal/64),coordinateExtent:Math.max(width,height)})){
   const lh=Math.ceil(f*1.34),variants=[];
   const single=(rows,columns)=>{const slots=[],widths=rows.map(row=>Math.ceil(Math.max(...row.map(t=>measureText(t,f,g))))+2*padding),heights=rows.map(row=>lh*row.length),n=rows.length;
    let y=padding,w=0;for(let i=0;i<n;i+=columns){const count=Math.min(columns,n-i),height=Math.max(...heights.slice(i,i+count));let x=0;
     for(let j=i;j<i+count;j++){slots.push({box:[x,y,x+widths[j],y+heights[j]],textLines:rows[j]});x+=widths[j];}w=Math.max(w,x);y+=height;}
    return {w,h:y+padding,slots};};
   const lineVariants=[{noteLines:lines,explicitSourceLinked:false}];
   if(g.sourceFacingOnly===true&&g.compact&&lines.length===1&&typeof g.explicitSourceLinkLine==='string'&&g.explicitSourceLinkLine&&g.explicitSourceLinkLine!==lines[0])lineVariants.push({noteLines:[g.explicitSourceLinkLine],explicitSourceLinked:true});
   for(const {noteLines,explicitSourceLinked} of lineVariants){
   const measured=noteLines.map(t=>measureText(t,f,g));if(measured.some(v=>!Number.isFinite(v)||v<=0))continue;
   const add=v=>variants.push({...v,noteLines,explicitSourceLinked});
   if(g.compact){
    // One contiguous source-bound note; vary rows/columns by measured text,
    // not a prescribed count. A long single source instruction may wrap
    // at real available owner/page widths while keeping its one receipt.
    for(let cols=1;cols<=noteLines.length;cols++)add(single(noteLines.map(t=>[t]),cols));
    if(noteLines.length===1){const [l,t,r,b]=g.ownerBounds??figure,limits=[width-2*margin,r-l,l-margin,width-margin-r].filter(v=>v>2*padding);
     const tokens=noteLines[0].match(/[\p{Script=Han}]|[^\s\p{Script=Han}]+|\s+/gu)??[];
     for(const span of new Set(limits)){const parts=[];let line='';for(const token of tokens){const next=line+token;if(line.trim()&&measureText(next,f,g)>span-2*padding){parts.push(line.trimEnd());line=token.trimStart();}else line=next;}if(line.trim())parts.push(line.trimEnd());if(parts.length>1)add(single([parts],1));}
    }
   }else add({w:Math.ceil(Math.max(...measured))+2*padding,h:lh*noteLines.length+2*padding});
   }
   let bestForFont=null;
   for(const variant of variants){const {w,h,slots,noteLines,explicitSourceLinked}=variant,key=w+':'+h+':'+explicitSourceLinked+':'+JSON.stringify(slots?.map(x=>x.box)??[]);
    if(explicitSourceLinked&&bestForFont&&!bestForFont.explicitSourceLinked)continue;
    if(dimensions.has(key))continue;dimensions.add(key);
    if(w>width-2*margin||h>height-2*margin)continue;
    const [l,t,r,b]=figure,cx=(l+r)/2,cy=(t+b)/2;let best=null;
    const sourceAttachment=rr=>{
     if(!validRect(g.ownerBounds,width,height))return null;
     const [ol,ot,or,ob]=g.ownerBounds,ix0=Math.max(l,rr[0]),ix1=Math.min(r,rr[2]),iy0=Math.max(t,rr[1]),iy1=Math.min(b,rr[3]);
     // A source-adjacent group must have an unbroken visible paper
     // connection toward its own output. Crossing intervening authored
     // body text/foreign drawing is not a nearby placement.
     const corridors=[];
     const sides=[Math.max(0,t-ot),Math.max(0,ob-b),Math.max(0,l-ol),Math.max(0,or-r)],nearest=Math.min(...sides);
     if(ix0<ix1&&rr[3]<=ot)corridors.push([[ix0,rr[3],ix1,ot],sides[0]]);
     if(ix0<ix1&&rr[1]>=ob)corridors.push([[ix0,ob,ix1,rr[1]],sides[1]]);
     if(iy0<iy1&&rr[2]<=ol)corridors.push([[rr[2],iy0,ol,iy1],sides[2]]);
     if(iy0<iy1&&rr[0]>=or)corridors.push([[or,iy0,rr[0],iy1],sides[3]]);
     const connected=corridors.filter(([q])=>q[0]===q[2]||q[1]===q[3]||validRect(q,width,height)&&!ink(q)&&!fixed.some(v=>overlap(q,v)));
     return connected.length?{facing:connected.some(([,d])=>d===nearest),edgeDistance:Math.min(...connected.map(([,d])=>d))}:null;
    };
    const consider=(x,y)=>{const rr=[x,y,x+w,y+h];if(!safe(rr))return false;const attachment=sourceAttachment(rr),connected=!!attachment,facing=attachment?.facing===true;if(g.sourceFacingOnly===true&&!facing&&!explicitSourceLinked)return false;if(g.compact&&g.relaxedAttachment!==true&&validRect(g.ownerBounds,width,height)&&!connected&&!explicitSourceLinked)return false;const vertical=Math.max(0,Math.min(rr[3],b)-Math.max(rr[1],t)),horizontal=Math.max(0,Math.min(rr[2],r)-Math.max(rr[0],l));
     const dist=Math.hypot((x+w/2)-cx,(y+h/2)-cy),score=dist-.45*Math.max(vertical,horizontal);
     if(!best||(preferSourceAttachment&&facing!==best.sourceFacing?facing:preferSourceAttachment&&connected!==best.sourceAttached?connected:score<best.score))best={id:g.id,box:rr,lines:noteLines.slice(),fontSize:f,lineHeight:lh,padding,score,owner:figure.slice(),sourceAttached:connected,sourceFacing:facing,...(explicitSourceLinked?{explicitSourceLinked:true}:{}),...(g.nativeSourceStyle?{nativeSourceStyle:g.nativeSourceStyle}:{}),...(slots?{slots}: {})};return true;};
    // For compact source-bound controls start at the real outer owner
    // boundary; the direct source cell is often deep inside the figure.
    const [sl,st,sr,sb]=g.compact&&validRect(g.ownerBounds,width,height)?g.ownerBounds:figure;
    for(const gap of [margin,margin+6,margin+12])for(let shift=-Math.max(w,h);shift<=Math.max(w,h);shift+=4)for(const [x,y] of [[sr+gap,Math.round(cy-h/2+shift)],[sl-gap-w,Math.round(cy-h/2+shift)],[Math.round(cx-w/2+shift),st-gap-h],[Math.round(cx-w/2+shift),sb+gap]])consider(x,y);
    if(!best){
     const y0=Math.max(margin,t-h+1),y1=Math.min(height-margin-h,b-1),x0=Math.max(margin,l-w+1),x1=Math.min(width-margin-w,r-1);
     const hasArea=q=>validRect(q,width,height)&&(q[2]-q[0])*(q[3]-q[1])-ink(q)>=w*h;
     const rightPossible=y1>=y0&&hasArea([sr+margin,y0,width-margin,y1+h]),leftPossible=y1>=y0&&hasArea([margin,y0,sl-margin,y1+h]);
     const topPossible=x1>=x0&&hasArea([x0,margin,x1+w,st-margin]),bottomPossible=x1>=x0&&hasArea([x0,sb+margin,x1+w,height-margin]);
     for(let gap=margin;gap<=Math.max(width,height);gap++){
      const right=sr+gap,left=sl-gap-w,top=st-gap-h,bottom=sb+gap;
      const rightLive=rightPossible&&right<=width-margin-w,leftLive=leftPossible&&left>=margin,topLive=topPossible&&top>=margin,bottomLive=bottomPossible&&bottom<=height-margin-h;
      if(!rightLive&&!leftLive&&!topLive&&!bottomLive)break;
      if(rightLive||leftLive)for(let y=y0;y<=y1;y++){if(rightLive)consider(right,y);if(leftLive)consider(left,y);}
      if(topLive||bottomLive)for(let x=x0;x<=x1;x++){if(topLive)consider(x,top);if(bottomLive)consider(x,bottom);}
      if(best)break;
     }
    }
    if(best&&(!bestForFont||(Boolean(best.explicitSourceLinked)!==Boolean(bestForFont.explicitSourceLinked)?!best.explicitSourceLinked:preferSourceAttachment&&best.sourceFacing!==bestForFont.sourceFacing?best.sourceFacing:preferSourceAttachment&&best.sourceAttached!==bestForFont.sourceAttached?best.sourceAttached:best.score<bestForFont.score)))bestForFont=best;
   }
   if(bestForFont){selected=bestForFont;break;}
  }
  if(selected){const {score,...note}=selected;placed.push(Object.freeze(note));fixed.push(note.box);for(const k of g.memberKeys??[])covered.add(k);}
 }
 return Object.freeze(placed);
}
export function nearPhotoLabelFont(size,style){return (style?.italic?'italic ':'')+(style?.bold?'bold ':'')+size+'px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';}
export function paintNearPhotoLabelPlan(ctx,plan,current){
 if(!ctx||!Array.isArray(plan)||typeof current!=='function'||current()!==true||!plan.every(n=>Array.isArray(n.box)&&n.box.length===4&&Array.isArray(n.lines)&&n.lines.length))return false;
 const positions=n=>n.slots?.flatMap(slot=>slot.textLines.map((text,i)=>({text,x:slot.box[0]+n.padding,baseline:slot.box[1]+n.fontSize+i*n.lineHeight,scope:slot.box})))??n.lines.map((text,i)=>({text,x:n.padding,baseline:n.padding+n.fontSize+i*n.lineHeight,scope:[0,0,n.box[2]-n.box[0],n.box[3]-n.box[1]]}));
 try{ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const n of plan){
  ctx.font=nearPhotoLabelFont(n.fontSize,n.nativeSourceStyle);ctx.fillStyle=n.nativeSourceStyle?.ink??'#1c3746';
  const [x,y,r,b]=n.box;if(positions(n).some(({text,x:xx,baseline,scope})=>{const m=ctx.measureText(text);return ![m.width,m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)||m.width<=0||m.actualBoundingBoxLeft+m.actualBoundingBoxRight<=0||m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=0||xx-m.actualBoundingBoxLeft<scope[0]||xx+m.actualBoundingBoxRight>scope[2]||baseline-m.actualBoundingBoxAscent<scope[1]||baseline+m.actualBoundingBoxDescent>scope[3];})||(!n.slots&&n.padding+n.lines.length*n.lineHeight>b-y-n.padding))return false;
 }for(const n of plan){if(current()!==true)return false;ctx.font=nearPhotoLabelFont(n.fontSize,n.nativeSourceStyle);ctx.fillStyle=n.nativeSourceStyle?.ink??'#1c3746';const [x,y]=n.box;positions(n).forEach(p=>ctx.fillText(p.text,x+p.x,y+p.baseline));}return current()===true;}finally{ctx.restore();}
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
export function placeVerifiedAdjacentPhotoReadings({before,host,groups,strategies,protectedRects,createCanvas,current,acceptLine,preferSourceAttachment=false,onTargetOnlyStage}){
 const receipts=[];let measure;const targetStage=x=>{try{onTargetOnlyStage?.(x);}catch{/* passive diagnostic only */}};
 try{
  const W=before.width,H=before.height,original=before.getContext('2d',{willReadFrequently:true});
  if(!current?.()||before===host.canvas||W!==host.canvas.width||H!==host.canvas.height||!Array.isArray(groups)||!groups.length||typeof createCanvas!=='function')return receipts;
  const a=original.getImageData(0,0,W,H).data,b=host.getImageData(0,0,W,H).data,occupancy=new Uint8ClampedArray(b.length);
  for(let i=0;i<b.length;i++)occupancy[i]=Math.min(a[i],b[i]);
  measure=createCanvas(1,1);const m=measure.getContext('2d'),measureText=(text,size)=>{m.font=size+'px "Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';return m.measureText(text).width;};
  const same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]),byId=new Map(groups.map(g=>[g.id,g])),allSourceKeys=new Set(groups.flatMap(g=>g.memberKeys??[g.id])),choices=Array.isArray(strategies)&&strategies.length?strategies.map(ids=>ids.map(id=>byId.get(id)).filter(Boolean)):[groups],cache=new Map();
  const prepare=n=>{
    const [x,y,r,t]=n.box,w=r-x,h=t-y,g=byId.get(n.id),cacheKey=JSON.stringify([n.id,n.box,n.fontSize,n.slots??null,n.sourceAttached,n.sourceFacing]);if(!g)return null;
    if(cache.has(cacheKey)){const saved=cache.get(cacheKey);return saved;}
    const src=original.getImageData(x,y,w,h),prior=host.getImageData(x,y,w,h);
    if(src.data.some(v=>v<246)||prior.data.some(v=>v<246)){cache.set(cacheKey,null);return null;}
    let prepared=null;const local=createCanvas(w,h);
    try{
     const ctx=local.getContext('2d',{willReadFrequently:true});ctx.putImageData(prior,0,0);
     if(!paintNearPhotoLabelPlan(ctx,[{...n,box:[0,0,w,h]}],current))return null;
     const out=ctx.getImageData(0,0,w,h);if(same(out.data,prior.data)||!current())return null;
     const lineBoxes=n.slots?n.slots.map(s=>Object.freeze([x+s.box[0],y+s.box[1],x+s.box[2],y+s.box[3]])):n.lines.map((_,i)=>Object.freeze([x,y+n.padding+i*n.lineHeight,r,Math.min(t,y+n.padding+(i+1)*n.lineHeight)]));
     const lineOK=lineBoxes.every((q,i)=>{const nw=q[2]-q[0],nh=q[3]-q[1],p=new Uint8ClampedArray(nw*nh*4),v=new Uint8ClampedArray(p.length);for(let yy=0;yy<nh;yy++){const z=((q[1]-y+yy)*w+q[0]-x)*4;p.set(prior.data.subarray(z,z+nw*4),yy*nw*4);v.set(out.data.subarray(z,z+nw*4),yy*nw*4);}return !same(p,v)&&(!acceptLine||acceptLine(g,i,{prior:p,target:v,width:nw,height:nh})===true);});
     if(!lineOK)return null;
     prepared={g,n,src,prior,out,lineBoxes};return prepared;
    }finally{cache.set(cacheKey,prepared);local.width=local.height=0;}
  };
  let best=[],bestCount=-1;
  // Local note alternatives share the same actual page observations.
  // Compare real successfully rendered owner coverage before changing the
  // host: compact preferred, available individual source notes retained.
  // No second source/PDF render, OCR, or repeated accepted note paint.
  for(const candidates of choices){
   if(!current())break;const plan=buildNearPhotoLabelPlan({pixels:occupancy,width:W,height:H,groups:candidates,protectedRects,measureText}),trial=[];
   for(const n of plan){if(!current())break;const v=prepare(n);if(v)trial.push(v);}
   const count=new Set(trial.flatMap(v=>v.g.memberKeys??[v.g.id])).size;
   if(count>bestCount){best=trial;bestCount=count;}
   if(bestCount===allSourceKeys.size)break;
  }
  // Keep the coherent maximum-coverage plan unchanged. Only an actually
  // detached note may be relocated, using the same exact member scope, actual
  // source-facing available paper and all other planned notes as obstacles.
  // A failed relocation retains the valid original note, never loses coverage.
  if(preferSourceAttachment)for(let i=0;i<best.length;i++){
   const old=best[i];if(!current())continue;
   const keys=old.g.memberKeys??[old.g.id],sameMembers=g=>{const v=g.memberKeys??[g.id];return v.length===keys.length&&keys.every(k=>v.includes(k));};
   const targeted=groups.filter(g=>g.targetOnly&&(g.memberKeys??[g.id]).some(k=>keys.includes(k)));if(targeted.some(g=>!sameMembers(g)))targetStage('same-member-held');
   const alternatives=groups.filter(g=>g.compact&&sameMembers(g)&&(!old.n.sourceAttached||g.targetOnly)).sort((a,b)=>Number(!!b.targetOnly)-Number(!!a.targetOnly)),fixed=[...protectedRects,...best.filter((_,j)=>j!==i).map(v=>v.n.box)];let replacement=null;
   for(const candidate of alternatives){
    if(candidate.targetOnly)targetStage('plan-current');
    const alternative=buildNearPhotoLabelPlan({pixels:occupancy,width:W,height:H,groups:[candidate],protectedRects:fixed,measureText,preferSourceAttachment:true,...(candidate.targetOnly?{fontSize:Math.max(old.n.fontSize,14*Math.max(1,W/928))}:{})})[0];
    if(!alternative?.sourceAttached||!alternative.sourceFacing){if(candidate.targetOnly)targetStage('source-facing-held');continue;}
    // The original label is independently retained and the alternative is
    // source-facing. Prefer that relation when its own rendered ink fits,
    // regardless of the previous note's unrelated font size.

    const v=prepare(alternative);if(v){if(candidate.targetOnly)targetStage('prepare-current');replacement=v;break;}if(candidate.targetOnly)targetStage('tile-held');
   }
   if(replacement)best[i]=replacement;
  }
  for(const {g,n,src,prior,out,lineBoxes} of best){
   if(!current())break;const [x,y,r,t]=n.box,w=r-x,h=t-y;
   if(!same(src.data,original.getImageData(x,y,w,h).data)||!same(prior.data,host.getImageData(x,y,w,h).data))continue;
   host.putImageData(out,x,y);
   if(!current()||!same(src.data,original.getImageData(x,y,w,h).data)||!same(out.data,host.getImageData(x,y,w,h).data)){host.putImageData(prior,x,y);continue;}
   receipts.push(Object.freeze({id:n.id,box:Object.freeze(n.box.slice()),lineBoxes:Object.freeze(lineBoxes),sourceAttached:n.sourceAttached,previewOnly:true,saveAuthority:false}));
  }
  return receipts;
 }catch{return receipts;}finally{if(measure)measure.width=measure.height=0;}
}

// Place a source-labelled note inside a separately authenticated, genuinely
// unused dialog pane. Caller proves full original UI asset, raw uniform panel,
// current original/host pixels and all required/control/foreign footprints.
// This function only measures and paints a detached local tile; never edits a
// photo/control or grants source/Save authority.
export function prepareVerifiedInternalUIPanelNotes({panel,sourceMembers,base,createCanvas,current,acceptLine,pageWidth,preferWholeSourceGroup=false}={}){
 let scratch,measure;
 try{
  if(!Array.isArray(panel)||panel.length!==4||!panel.every(Number.isInteger)||!Array.isArray(sourceMembers)||!sourceMembers.length||typeof createCanvas!=='function'||current?.()!==true)return null;
  const [l,t,r,b]=panel,W=r-l,H=b-t;if(W<=0||H<=0||base?.width!==W||base?.height!==H||base.data?.length!==W*H*4)return null;
  // Exact source/host uniform proof is not a lightness/contrast cutoff.
  const rgba=base.data.slice(0,4);if(rgba[3]!==255||base.data.some((v,i)=>v!==rgba[i%4]))return null;
  const texts=sourceMembers.map(v=>v.text);
  if(texts.some(v=>typeof v!=='string'||!v))return null;
  measure=createCanvas(1,1);const m=measure.getContext('2d'),family='"Noto Sans CJK TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  const pad=4,nominal=14*Math.max(1,Number(pageWidth)/928||1),seen=new Set();
  const wrap=(text,width,f)=>{
   const tokens=text.match(/[\p{Script=Han}]|[-–/＝]|[^\s\p{Script=Han}–/＝-]+|\s+/gu)??[],parts=[];let line='';m.font=f+'px '+family;
   const fits=t=>{const x=m.measureText(t);return Number.isFinite(x.width)&&x.width<=width;};
   for(const token of tokens){if(fits(line+token)){line+=token;continue;}if(!line.trim()||!fits(token.trimStart()))return null;parts.push(line.trimEnd());line=token.trimStart();}
   if(line.trim())parts.push(line.trimEnd());return parts.length?parts:null;
  };
  const all=texts.map((_,i)=>i),cx=(l+r)/2,cy=(t+b)/2,near=all.slice().sort((i,j)=>{const d=k=>{const q=sourceMembers[k].sourcePixels;return Math.hypot((q[0]+q[2])/2-cx,(q[1]+q[3])/2-cy);};return d(i)-d(j);});
  const sizes=function*(){yield Math.min(nominal,H);if(H>nominal)for(const f of geometryFitSizes(H,{preferred:nominal,step:Math.max(1,nominal/64),coordinateExtent:Math.max(W,H)}))if(f>nominal)yield f;for(const f of geometryFitSizes(Math.min(nominal,H),{preferred:Number.MIN_VALUE,coordinateExtent:Math.max(W,H)}))if(f<Math.min(nominal,H))yield f;};
  const attempts=function*(){if(preferWholeSourceGroup)for(const f of sizes())yield [f,[all.length]];for(const f of sizes())yield [f,all.map((_,i)=>all.length-i)];};
  for(const [f,counts] of attempts()){
   // At the preferred readable note style, try all actual measured row /
   // column alternatives. If the whole cohort cannot fit, keep as many
   // nearby notes as fit without shrinking every reading; unresolved
   // source members remain available to the ordinary exterior planner.
   const lh=Math.ceil(f*1.34);m.font=f+'px '+family;
   const short=all.slice().sort((i,j)=>m.measureText(texts[i]).width-m.measureText(texts[j]).width);
   for(const count of counts){
    const candidates=[];
    for(const order of [all,near,short]){
     const indexes=order.slice(0,count).sort((a,b)=>a-b),selection=texts.filter((_,i)=>indexes.includes(i)),memberFig=indexes.map(i=>sourceMembers[i].sourcePixels).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);
     for(let cols=1;cols<=selection.length;cols++)for(const natural of (preferWholeSourceGroup?[false,true]:[false])){
      const slotWidth=Math.floor((W-2*pad)/cols);if(slotWidth<=2*pad)continue;
      const widths=selection.map(t=>natural?Math.min(W-2*pad,Math.ceil(m.measureText(t).width)+2*pad):slotWidth);
      if(natural&&Array.from({length:Math.ceil(widths.length/cols)},(_,i)=>widths.slice(i*cols,(i+1)*cols).reduce((a,b)=>a+b,0)).some(v=>v>W-2*pad))continue;
      const rows=selection.map((text,i)=>wrap(text,widths[i]-2*pad,f));if(rows.some(v=>!v))continue;
      let y=pad,maxWidth=0;const slots=[];for(let i=0;i<rows.length;i+=cols){const n=Math.min(cols,rows.length-i),height=Math.max(...rows.slice(i,i+n).map(a=>a.length*lh));let x=pad;for(let j=0;j<n;j++){const z=x+widths[i+j];slots.push({box:[x,y,z,y+rows[i+j].length*lh],textLines:rows[i+j]});x=z;}maxWidth=Math.max(maxWidth,x);y+=height;}
      const h=y+pad,w=maxWidth+pad,key=JSON.stringify([indexes,f,w,h,slots.map(v=>v.box)]);
      if(h>H||w>W||seen.has(key))continue;seen.add(key);
      const x=Math.round(Math.max(l,Math.min(r-w,(memberFig[0]+memberFig[2]-w)/2))),yy=Math.round(Math.max(t,Math.min(b-h,(memberFig[1]+memberFig[3]-h)/2))),dist=Math.hypot(x+w/2-(memberFig[0]+memberFig[2])/2,yy+h/2-(memberFig[1]+memberFig[3])/2);
      candidates.push({box:[x,yy,x+w,yy+h],lines:selection,slots,fontSize:f,lineHeight:lh,padding:pad,dist,memberIndices:indexes});
     }
    }
    for(const best of candidates.sort((a,b)=>a.dist-b.dist)){
     const [x,y,X,Y]=best.box,w=X-x,h=Y-y;
     scratch=createCanvas(w,h);try{
      const g=scratch.getContext('2d',{willReadFrequently:true}),prior=g.createImageData(w,h);for(let i=0;i<prior.data.length;i+=4)prior.data.set(rgba,i);g.putImageData(prior,0,0);
      if(!paintNearPhotoLabelPlan(g,[{...best,box:[0,0,w,h]}],current))continue;
      const out=g.getImageData(0,0,w,h),lineBoxes=best.slots.map(s=>[x+s.box[0],y+s.box[1],x+s.box[2],y+s.box[3]]);
      let good=true;for(const [i,q] of lineBoxes.entries()){const nw=q[2]-q[0],nh=q[3]-q[1],p=new Uint8ClampedArray(nw*nh*4),v=new Uint8ClampedArray(p.length);for(let yy=0;yy<nh;yy++){const z=((q[1]-y+yy)*w+q[0]-x)*4;p.set(prior.data.subarray(z,z+nw*4),yy*nw*4);v.set(out.data.subarray(z,z+nw*4),yy*nw*4);}if(p.every((k,j)=>k===v[j])||acceptLine&&acceptLine(best.memberIndices[i],{prior:p,target:v,width:nw,height:nh})!==true){good=false;break;}}
      if(good&&current())return {box:best.box,lineBoxes,prior,out,memberIndices:best.memberIndices,fontSize:f,previewOnly:true,saveAuthority:false};
     }finally{scratch.width=scratch.height=0;scratch=null;}
    }
   }
  }
  return null;
 }catch{return null;}finally{if(scratch)scratch.width=scratch.height=0;if(measure)measure.width=measure.height=0;}
}
