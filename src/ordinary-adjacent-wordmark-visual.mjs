import {issueAdjacentWordmarkCustody} from './ordinary-adjacent-wordmark-custody.mjs';
// Ordinary source-oriented preview only. Authenticate the exact existing raw artwork
// independently of display orientation; a caption never replaces its pixels.
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
import {readComparisonFigureCaption} from './supply-labels.mjs';
import {rasterBounds,namedOrthogonalRasterPlacements} from './pdf-image-bounds.mjs';
import {rotatedOrdinaryRawDisplayRect} from './ordinary-rotated-preview-source.mjs';
import {adjacentWordmarkDimensions,bindAdjacentWordmarkArtwork,planAdjacentWordmarkCaption,planAdjacentWordmarkWrappedCaption,readAdjacentRawImageIdentity,readExactIndexedAdjacentImageIdentity} from './reviewed-adjacent-wordmark.mjs';
import {verifyReviewedUISourceAsset} from './ordinary-reviewed-ui-source-visual.mjs';
import {readFreshReviewedGraphicNotes} from './fresh-reviewed-graphic-source.mjs';
import {adjacentProductLabelDimensions,bindAdjacentProductLabelArtwork} from './reviewed-adjacent-product-label.mjs';
import labelPins from './reviewed-adjacent-graphic-label-pins.json' with {type:'json'};
const box=ps=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const project=(q,v)=>box([[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>v.convertToViewportPoint(...p)));
// Display y-down rectangle back to its authored PDF coordinates. All
// four corners are required for orthogonal page rotations.
export function actualAdjacentArtworkPdfRect(viewport,q){
 try{if(!valid(q)||typeof viewport?.convertToPdfPoint!=='function')return null;const result=box([[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>viewport.convertToPdfPoint(...p)));return valid(result)?result:null;}catch{return null;}
}
const matrixBox=([a,b,c,d,e,f])=>box([[e,f],[e+a,f+b],[e+c,f+d],[e+a+c,f+b+d]]);
const read=(objects,name)=>new Promise(resolve=>{try{objects.get(name,resolve);}catch{resolve(null);}});
// These bounds are protection only, never source membership or a glyph
// replacement permission. A true horizontal italic font uses its authored
// sheared second basis and actual font ascent/descent, not a rotated-text
// ownership relaxation or assumed character width.
export function ordinaryAdjacentProtectedTextRect(item,viewport,styles){
 const ordinary=rotatedOrdinaryRawDisplayRect(item,viewport);if(ordinary)return ordinary;
 try{
  const [a,b,c,d,e,f]=item.transform,[A,B,C,D]=viewport.transform,style=styles?.[item.fontName],n=Math.hypot(a,b),u=[A*a+C*b,B*a+D*b],w=[A*c+C*d,B*c+D*d];
  if(item.dir!=='ltr'||!Number.isFinite(item.width)||item.width<=0||!n||u[0]<=0||Math.abs(u[1])>.01||w[1]>=0||Math.abs(w[0])<=.01||style?.vertical!==false||!Number.isFinite(style.ascent)||!Number.isFinite(style.descent)||style.ascent<=0||style.descent>0)return null;
  const points=[];for(const k of [0,item.width/n])for(const h of [style.descent,style.ascent])points.push(viewport.convertToViewportPoint(e+a*k+c*h,f+b*k+d*h));
  const bounds=box(points);return valid(bounds)?bounds:null;
 }catch{return null;}
}
// The destination mask is actual browser-drawn glyph support. Keep all
// untouched host pixels, and reject any original/current non-white pixel
// under that support. No tolerance or blanket white-rectangle requirement.
export function composeAdjacentArtworkInk({prior,original,mask,out,width:w,height:h,lines}={}){
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(lines)||lines<1||![prior,original,mask,out].every(a=>a?.length===w*h*4))return {held:'target-geometry'};
 out.set(prior);const counts=Array(lines).fill(0);
 for(let k=0;k<mask.length;k+=4){const a=mask[k+3];if(!a)continue;const x=k/4%w,y=Math.floor(k/4/w),i=Math.min(counts.length-1,Math.floor(y*counts.length/h));if(x===0||x===w-1||y===0||y===h-1)return {held:'target-clip'};if([0,1,2,3].some(n=>prior[k+n]!==255||original[k+n]!==255))return {held:'target-backing'};counts[i]++;for(let n=0;n<3;n++)out[k+n]=Math.round((mask[k+n]*a+255*(255-a))/255);}
 return {counts};
}
export const isOrdinaryAdjacentArtworkStage=stage=>typeof stage==='string'&&/^adjacent-(?:wordmark|product)-(?:current-held|source-owner-held|source-artwork-held|source-artwork-current|source-geometry-held|source-geometry-current|target-fit-start|target-fit-held|target-fit-current|target-geometry-held|target-backing-held|target-clip-held|target-ink-held|exception-held|prepared|reading-held|commit-held|committed)$/u.test(stage);

export async function prepareOrdinaryAdjacentWordmarkVisual(args){const out=await prepareOrdinaryAdjacentArtworkVisual(args,{name:'wordmark',dimensions:adjacentWordmarkDimensions,bind:bindAdjacentWordmarkArtwork});return out?issueAdjacentWordmarkCustody(out,out.readCommittedInkDelta):out;}
export function prepareOrdinaryAdjacentProductVisual(args){return prepareOrdinaryAdjacentArtworkVisual(args,{name:'product',dimensions:(w,h)=>adjacentProductLabelDimensions(w,h,args?.reading),bind:proof=>bindAdjacentProductLabelArtwork({...proof,reading:args?.reading})});}
// A source-owned package note can use the original verified artwork just
// like an adjacent wordmark. The actual immutable PDF and referenced image
// are independently verified; there is no target-coordinate/pixel reuse.
const sourceDigests=new WeakMap();
// A printed control and the actual immediately preceding numbered native
// instruction can independently establish a local action band. Quoted
// source text must agree exactly (case alone is immaterial for UI labels),
// and the control must be geometrically inside that instruction column.
// The next authored action, not a numeric distance, bounds the destination.
export function readAdjacentSourceControlActionBand({doc,page,group,current}={}){
 try{
  if(!current?.()||group?.rows?.length!==1||!valid(group.anchor))return null;
  const sections=doc?.sections,section=sections?.[page-1],units=section?.units,view=section?.view?.viewBox;
  if(!Array.isArray(units)||!valid(view))return null;
  const canon=s=>s.normalize('NFKC').trim().toLocaleLowerCase('en-US'),label=canon(group.rows[0].source),[l,b,r,t]=group.anchor;
  const shape=()=>units.flatMap((u,i)=>{
   if(typeof u?.orig!=='string'||!/^\s*\d+\.\s/u.test(u.orig)||!Array.isArray(u.boxes)||!u.boxes.length)return [];
   const rects=u.boxes.map(v=>[v.x,v.y,v.x+v.w,v.y+v.h]);if(!rects.every(valid))return [];
   return [{i,orig:u.orig,rect:box(rects.flatMap(q=>[[q[0],q[1]],[q[2],q[3]]]))}];
  }),rows=shape(),above=rows.filter(v=>v.rect[1]>=t&&v.rect[0]<(l+r)/2&&(l+r)/2<v.rect[2]).sort((a,b)=>a.rect[1]-b.rect[1]);
  const action=above[0];if(!action||above[1]?.rect[1]===action.rect[1]||![...action.orig.matchAll(/[“"]([^”"]+)[”"]/gu)].some(m=>canon(m[1])===label))return null;
  const next=rows.filter(v=>v.rect[3]<=b&&v.rect[0]<action.rect[2]&&action.rect[0]<v.rect[2]).sort((a,b)=>b.rect[3]-a.rect[3])[0];
  const band=[Math.max(view[0],Math.min(action.rect[0],l)),Math.max(view[1],next?.rect[3]??view[1]),Math.min(view[2],Math.max(action.rect[2],r)),Math.min(view[3],action.rect[1])];
  if(!valid(band)||l<band[0]||b<band[1]||r>band[2]||t>band[3])return null;
  const stamp=JSON.stringify(rows);let live=true;const exact=()=>{try{return live=live&&current()===true&&doc.sections===sections&&sections[page-1]===section&&section.units===units&&JSON.stringify(shape())===stamp;}catch{return live=false;}};
  return exact()?Object.freeze({band:Object.freeze(band),ordinal:action.i,nextOrdinal:next?.i??null,current:exact}):null;
 }catch{return null;}
}

export function planMeasuredReviewedSourceNotes({proof,occupied,pageBounds,measure,authoredSize=null}={}){
 try{
  if(!proof?.current()||!valid(proof.anchor)||!valid(pageBounds)||!Array.isArray(occupied)||!occupied.every(valid)||!proof.rows?.length)return null;
  const action=valid(proof.actionBand)?proof.actionBand:null,limits=action?[Math.max(pageBounds[0],action[0]),Math.max(pageBounds[1],action[1]),Math.min(pageBounds[2],action[2]),Math.min(pageBounds[3],action[3])]:pageBounds;
  if(!valid(limits))return null;
  const [l,b,r,t]=proof.anchor,[L,B,R,T]=limits,gap=3,overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],rowCount=proof.rows.length;
  const xBand=occupied.filter(q=>q[0]<r&&l<q[2]),yBand=occupied.filter(q=>q[1]<t&&b<q[3]);
  const rectangles=[
   {side:0,q:[l,Math.max(B+gap,...xBand.filter(q=>q[3]<=b).map(q=>q[3]+gap)),r,b-gap]},
   {side:1,q:[l,t+gap,r,Math.min(T-gap,...xBand.filter(q=>q[1]>=t).map(q=>q[1]-gap))]},
   {side:2,q:[Math.max(L+gap,...yBand.filter(q=>q[2]<=l).map(q=>q[2]+gap)),b,l-gap,t]},
   {side:3,q:[r+gap,b,Math.min(R-gap,...yBand.filter(q=>q[0]>=r).map(q=>q[0]-gap)),t]}
  ];
  if(action){
   // Work with the actual occupied edges, not one large rectangle that
   // may be invalid because an unrelated row just touches its outer end.
   // A horizontally adjacent clear sub-band stays aligned with the control.
   const edges=Array.from(new Set([b,t,...yBand.flatMap(q=>[Math.max(b,q[1]),Math.min(t,q[3])]).filter(v=>v>b&&v<t)])).sort((a,b)=>a-b);
   for(let i=0;i<edges.length-1;i++)for(let j=i+1;j<edges.length;j++){
    const lo=edges[i],hi=edges[j],band=occupied.filter(q=>q[1]<hi&&lo<q[3]);
    const left=band.filter(q=>q[0]<l-gap&&q[2]>L).reduce((a,q)=>Math.max(a,q[2]+gap),L+gap),right=band.filter(q=>q[2]>r+gap&&q[0]<R).reduce((a,q)=>Math.min(a,q[0]-gap),R-gap);
    rectangles.push({side:2,q:[left,lo,l-gap,hi]},{side:3,q:[r+gap,lo,right,hi]});
   }
  }
  const context=valid(proof.contextAnchor)?proof.contextAnchor:proof.anchor,styled=Number.isFinite(authoredSize)&&authoredSize>0||Number.isFinite(proof.sourceCaptionSize)&&proof.sourceCaptionSize>0;
  const preferred=Number.isFinite(authoredSize)&&authoredSize>0?authoredSize:proof.sourceCaptionSize;
  const center=[(context[0]+context[2])/2,(context[1]+context[3])/2],distance=q=>Math.hypot((q[0]+q[2])/2-center[0],(q[1]+q[3])/2-center[1]);
  let best=null;
  for(const {side,q} of rectangles){
   if(!valid(q)||q[0]<L||q[1]<B||q[2]>R||q[3]>T||occupied.some(o=>overlap(o,q)))continue;
   const width=q[2]-q[0]-2*gap,height=q[3]-q[1];if(width<=0||height<=2)continue;
   const tokenise=text=>text.match(/[^\s\p{Script=Han}]+|\p{Script=Han}|\s+/gu)??[];
   const validMeasure=m=>m&&[m.width,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent].every(Number.isFinite)&&m.width>0&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent>0;
   const tokens=proof.rows.map(row=>tokenise(row.translation));
   const unit=tokens.flatMap(parts=>parts.filter(x=>x.trim()).map(x=>measure(x,1)));
   if(!unit.length||unit.some(m=>!validMeasure(m)))continue;
   // In an authored document, start at its actual typography instead of
   // inventing the largest possible annotation across a blank margin.
   // The size is a local style preference, not a fixed pixel/font cap;
   // actual available geometry still determines whether it must reflow.
   // Sparse source without authored style keeps free destination fitting.
   const upper=Math.min(height/rowCount,...unit.map(m=>width/m.width));
   const start=styled?Math.min(upper,preferred):upper;
   for(let size=start;size>0;size*=.875){
    if(best&&size<best.size)break;
    const lines=[];let invalid=false;
    for(const [i,row] of proof.rows.entries()){
     let line='';
     for(const token of tokens[i]){
      const text=(line+token).trim(),m=text?measure(text,size):null;
      if(m&&m.width>width){
       if(!line.trim()||!validMeasure(measure(token.trim(),size))||measure(token.trim(),size).width>width){invalid=true;break;}
       lines.push({...row,text:line.trim()});line=token.trim();
      }else line+=token;
     }
     if(invalid)break;if(line.trim())lines.push({...row,text:line.trim()});else{invalid=true;break;}
    }
    const metrics=lines.map(row=>measure(row.text,size)),lineHeight=height/lines.length;
    if(!invalid&&lines.length&&lineHeight>2&&metrics.every(m=>validMeasure(m)&&m.width<=width&&m.actualBoundingBoxAscent+m.actualBoundingBoxDescent<=lineHeight-2)){
     let fitted=q;
     if(styled){
      // Place the measured ink in a compact, adjacent annotation. The
      // larger vacant rectangle is only a possible source-safe window.
      const w=Math.max(...metrics.map(m=>m.width))+2*gap,h=lines.length*(Math.max(size,...metrics.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))+gap);
      if(w>q[2]-q[0]||h>q[3]-q[1]){if(size*.875===size)break;continue;}
      const x=side===2?q[2]-w:side===3?q[0]:Math.max(q[0],Math.min(q[2]-w,center[0]-w/2));
      const y=side===0?q[3]-h:side===1?q[1]:Math.max(q[1],Math.min(q[3]-h,center[1]-h/2));
      fitted=[x,y,x+w,y+h];
     }
     // Prefer the genuine authored readable size first. A side-aligned
     // but microscopic annotation must not displace a larger clear
     // caption inside the same action band. At equal measured size,
     // the source-facing side is the clearer association.
     const sideRank=action&&side>=2?1:0;
     if(!best||size>best.size||size===best.size&&(sideRank>best.sideRank||sideRank===best.sideRank&&(lines.length<best.lines.length||lines.length===best.lines.length&&distance(fitted)<distance(best.box))))best={box:fitted,size,rows:proof.rows,lines,sideRank};
     break;
    }
    if(size*.875===size)break;
   }
  }return proof.current()?best:null;
 }catch{return null;}
}
// Exact current decoded opaque artwork is format-independent. The source
// edition, resource occurrence and geometry have already been bound by the
// private fresh-source reading lease; independently require both decoded
// hashes and current original reference before allowing adjacent ink.
export async function verifyFreshSourceNoteDecodedOwner({group,placement,rawImage,raster,current,createCanvas}={}){
 try{
  if(group?.decodedOpaque!==true||group.assetSHA!==group.rgbaSHA||!current?.()||group.operatorIndex!==placement?.operatorIndex||placement.width!==group.width||placement.height!==group.height||!valid(group.anchor)||!valid(placement.anchor)||!group.anchor.every((v,i)=>Math.abs(v-placement.anchor[i])<=.0001)||!Array.isArray(raster)||raster.filter(q=>valid(q)&&q.every((v,i)=>Math.abs(v-group.anchor[i])<=.0001)).length!==1||String(rawImage?.ref)!==String(group.ref))return null;
  const decoded=await verifyReviewedUISourceAsset(group,rawImage,createCanvas);
  if(!decoded||!current()||decoded.some((v,i)=>i%4===3&&v!==255))return null;
  return Object.freeze({anchor:group.anchor,operatorIndex:group.operatorIndex,width:group.width,height:group.height,assetSHA:group.rgbaSHA,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function prepareOrdinaryFreshSourceNotesVisual(args={}){
 const reviewed=readFreshReviewedGraphicNotes(args.reading,{doc:args.doc,page:args.page?.pageNumber});
 const group=reviewed?.groups.find(g=>g.operatorIndex===args.operatorIndex);
 if(!group||!reviewed.current())return null;
 const exact=()=>reviewed.current()&&args.current()===true;
 return prepareOrdinaryAdjacentArtworkVisual({...args,current:exact},{name:'product',freshSourceNotes:true,dimensions:(w,h)=>w===group.width&&h===group.height,ownerMatch:p=>p.operatorIndex===group.operatorIndex,plan:planMeasuredReviewedSourceNotes,bind:async input=>{
  try{
   const p=input.placement,near=(a,b)=>a.length===4&&b.length===4&&a.every((v,i)=>Math.abs(v-b[i])<=.0001);
   if(!exact()||p.operatorIndex!==group.operatorIndex||(!group.indexedProof||input.rawImage?.ref!=null)&&String(input.rawImage?.ref)!==String(group.ref)||!near(p.anchor,group.anchor))return null;
   // Seal the original whole-source bytes once per actual private source,
   // then authenticate its actual referenced image/operator membership.
   let digest=sourceDigests.get(input.source);if(!digest){digest=crypto.subtle.digest('SHA-256',input.source).then(b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''));sourceDigests.set(input.source,digest);}
   if(await digest!==reviewed.edition||!exact())return null;
   const decoded=group.decodedOpaque===true?await verifyFreshSourceNoteDecodedOwner({...input,group,current:exact,createCanvas:args.createCanvas}):null;
   const raw=decoded??(group.indexedProof?await readExactIndexedAdjacentImageIdentity({...input,indexedProof:group.indexedProof}):await readAdjacentRawImageIdentity(input));if(!raw||!exact())return null;
   // The optional local source label crop was independently reviewed against
   // this exact original asset and reading. Use it only as an alignment
   // hint after the full original/raw image identity has been authenticated.
   const pins=labelPins.filter(q=>q.edition===reviewed.edition&&q.page===input.page&&String(q.ownerXref)+'R'===String(group.ref)&&q.assetSHA===group.assetSHA&&q.rawAssetSHA===group.rawAssetSHA);
   const crops=pins.length===1?group.rows.map(row=>pins[0].rows.find(r=>r.source===row.source&&r.target===row.translation)?.sourceAssetBox):[];
   const contextual=crops.length===group.rows.length&&crops.length>0&&crops.every(q=>valid(q)&&q[0]>=0&&q[1]>=0&&q[2]<=group.width&&q[3]<=group.height)&&Array.isArray(p.matrix)&&p.matrix.length===6&&p.matrix.every(Number.isFinite);
   let contextAnchor=null,sourceCaptionSize=null;
   if(contextual){const [a,b,c,d,e,f]=p.matrix,points=q=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>[e+a*x/group.width+c*(1-y/group.height),f+b*x/group.width+d*(1-y/group.height)]);contextAnchor=box(crops.flatMap(points));sourceCaptionSize=Math.max(...crops.map((q,i)=>(box(points(q))[3]-box(points(q))[1])/group.rows[i].source.split(/\s+\/\s+/u).length));}
   const action=readAdjacentSourceControlActionBand({doc:args.doc,page:input.page,group,current:exact});
   return Object.freeze({anchor:raw.anchor,rows:group.rows,...(valid(contextAnchor)?{contextAnchor:Object.freeze(contextAnchor),sourceCaptionSize}:{}),...(action?{actionBand:action.band}:{}),current:()=>exact()&&(!action||action.current()),sourceOnly:true,paintAuthority:false,saveAuthority:false});
  }catch{return null;}
 }});
}
async function prepareOrdinaryAdjacentArtworkVisual({source,page,list,OPS,viewport,raw,bodyPlacements=[],before,host,createCanvas,current,annotations=[],onStage}={},policy){

 const note=s=>{try{const stage='adjacent-'+policy.name+'-'+s;if(isOrdinaryAdjacentArtworkStage(stage))onStage?.(stage);}catch{}},hold=s=>{note(s+'-held');return null;};
 let local=null,measure=null;
 try{
  if(!current?.()||![0,90,180,270].includes(page?.rotate)||!same(viewport.transform,page.getViewport({scale:viewport.scale}).transform)||!(source instanceof ArrayBuffer)||!before||!host||before===host.canvas||before.width!==host.canvas.width||before.height!==host.canvas.height||!Array.isArray(raw?.items)||!Array.isArray(bodyPlacements)||typeof createCanvas!=='function')return hold('current');
  const rasters=rasterBounds(list,OPS),candidates=namedOrthogonalRasterPlacements(list,OPS).filter(x=>policy.dimensions(x.width,x.height)&&(!policy.ownerMatch||policy.ownerMatch(x)));
  if(!Array.isArray(rasters)||!rasters.every(valid)||candidates.length!==1)return hold('source-owner');
  const p=candidates[0],placement={...p,anchor:matrixBox(p.matrix)},rawImage=await read(p.name.startsWith('g_')?page.commonObjs:page.objs,p.name);
  const proof=await policy.bind({source,page:page.pageNumber,placement,rawImage,raster:rasters,occupied:rasters,current});
  if(!proof?.current())return hold('source-artwork');note('source-artwork-current');
  // Work in the actual displayed coordinate system, still expressed in
  // point units. Existing native rows, source artwork, annotations and the
  // current translated placements remain separately protected.
  const s=viewport.scale,W=before.width,H=before.height,display=(q)=>[q[0]/s,(viewport.height-q[3])/s,q[2]/s,(viewport.height-q[1])/s];
  const rawBoxes=raw.items.filter(x=>x.str?.trim()).map(x=>ordinaryAdjacentProtectedTextRect(x,viewport,raw.styles));
  if(!rawBoxes.every(valid)||annotations.some(a=>!valid(a.rect))||bodyPlacements.some(r=>!Array.isArray(r.boxes)||!r.boxes.every(valid)))return hold('source-geometry');note('source-geometry-current');
  const occupied=[...rasters.map(q=>project(q,viewport)),...rawBoxes,...annotations.map(a=>project(a.rect,viewport)),...bodyPlacements.flatMap(r=>r.boxes)].map(display);
  const displayProof={anchor:display(project(proof.anchor,viewport)),rows:proof.rows,current:proof.current,...(valid(proof.contextAnchor)?{contextAnchor:display(project(proof.contextAnchor,viewport)),sourceCaptionSize:proof.sourceCaptionSize}: {}),...(valid(proof.actionBand)?{actionBand:display(project(proof.actionBand,viewport))}:{})};
  // Derive ordinary annotation typography from the actual source native
  // text, not from its position, available margin size or a numeric cap.
  const sourceSizes=raw.items.filter(x=>x.str?.trim()&&x.transform?.length===6).map(x=>Math.hypot(x.transform[2],x.transform[3])).filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);
  const authoredSize=sourceSizes.length?sourceSizes[Math.floor(sourceSizes.length/2)]:null;
  measure=createCanvas(1,1);const m=measure.getContext('2d'),family='"Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
  note('target-fit-start');const options={proof:displayProof,occupied,authoredSize,pageBounds:[0,0,viewport.width/s,viewport.height/s],measure:(text,size)=>{m.font='bold '+size+'px '+family;return m.measureText(text);}};const fit=policy.plan?policy.plan(options):planAdjacentWordmarkCaption(options)??planAdjacentWordmarkWrappedCaption(options);
  if(!fit)return hold('target-fit');note('target-fit-current');
  const [l,b,r,t]=fit.box,q=[Math.ceil(l*s),Math.ceil(viewport.height-t*s),Math.floor(r*s),Math.floor(viewport.height-b*s)],w=q[2]-q[0],h=q[3]-q[1];
  if(!valid(q)||q[0]<0||q[1]<0||q[2]>W||q[3]>H)return hold('target-geometry');
  const orig=before.getContext('2d',{willReadFrequently:true}),prior=host.getImageData(q[0],q[1],w,h),original=orig.getImageData(q[0],q[1],w,h);
  // Only actual new glyph support needs a safe original/current backing.
  // Existing unrelated ink outside that support is retained byte-for-byte;
  // do not reject a whole otherwise vacant rectangle merely for it.
  local=createCanvas(w,h);const g=local.getContext('2d',{willReadFrequently:true});g.font='bold '+fit.size*s+'px '+family;g.textAlign='center';g.textBaseline='alphabetic';
  const displayRows=fit.lines??fit.rows.map(r=>({...r,text:r.translation}));for(const [i,row]of displayRows.entries()){const m=g.measureText(row.text);g.fillStyle=row.ink;g.fillText(row.text,w/2,h*(i+.5)/displayRows.length+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);}
  const mask=g.getImageData(0,0,w,h).data,out=host.createImageData(w,h),ink=composeAdjacentArtworkInk({prior:prior.data,original:original.data,mask,out:out.data,width:w,height:h,lines:displayRows.length});
  if(ink.held)return hold(ink.held);const counts=ink.counts;
  if(counts.some(n=>policy.freshSourceNotes?n<=0:n<20)||!proof.current())return hold('target-ink');
  let committed=false;const expected=out.data.slice(),live=()=>proof.current()&&same(orig.getImageData(q[0],q[1],w,h).data,original.data)&&same(host.getImageData(q[0],q[1],w,h).data,committed?expected:prior.data);
  const commit=()=>{if(committed||!live())return false;host.putImageData(out,q[0],q[1]);committed=true;if(!live()){host.putImageData(prior,q[0],q[1]);return false;}return true;};
  const readCommittedInkDelta=()=>{if(!committed||!live())return null;const delta=new Uint8ClampedArray(expected.length);for(let k=0;k<expected.length;k+=4){if([0,1,2,3].some(c=>expected[k+c]!==prior.data[k+c]))delta.set(expected.subarray(k,k+4),k);}return live()?Object.freeze({width:w,height:h,delta}):null;};
  note('prepared');return {box:q,sourceAnchor:project(proof.anchor,viewport),rows:fit.rows,counts,commit,current:live,readCommittedInkDelta,sourceOnly:true,previewOnly:true,saveAuthority:false};
 }catch{return hold('exception');}finally{if(local)local.width=local.height=0;if(measure)measure.width=measure.height=0;}
}

// The existing adjacent-caption renderer can preserve an authored comparison
// label over a photo and place its approved reading on independent paper.
// Keep that actual target placement in the native *visual draft* inventory,
// rather than treating a visible Chinese note as an untranslated body row.
// No source removal, automatic learning, or native Save authority.
export function bindCurrentNativeAdjacentCaption({doc,section,unit,ordinal,region,anchor,artwork,project,current}={}){
 try{
  const source=unit?.orig,translation=unit?.tr,page=section?.p;
  if(!Number.isSafeInteger(ordinal)||ordinal<0||doc?.sections?.[page-1]!==section||section?.units?.[ordinal]!==unit||unit.text!==source||typeof source!=='string'||typeof translation!=='string'||!translation.trim()||source===translation||!valid(anchor)||typeof project!=='function'||typeof current!=='function'||!current())return null;
  if(!/^(?:before|after)$/iu.test(source)&&readComparisonFigureCaption(source)!==translation)return null;
  const approval=readAcceptedPageAssociation({edition:doc.fileDigest,page,kind:'body',source});
  if(approval?.translation!==translation||approval.paintAuthority!==false||approval.saveAuthority!==false||approval.automaticStore!==false)return null;
  const rows=region?.rows,placements=region?.placements,sourceRows=rows?.filter(r=>r.rowId===ordinal);
  if(region?.page!==page||sourceRows?.length!==1||sourceRows[0].source!==source||!sourceRows[0].boxes?.length||!Array.isArray(placements)||!Array.isArray(artwork)||!artwork.length||artwork.some(q=>!valid(q)))return null;
  const sourceRow=sourceRows[0],sourceStamp=JSON.stringify(sourceRow.boxes),unitStamp=JSON.stringify(unit.boxes),artStamp=JSON.stringify(artwork),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const expectedAnchor=unit.boxes.reduce((a,b)=>[Math.min(a[0],b.x),Math.min(a[1],b.y-b.h*.26),Math.max(a[2],b.x+b.w),Math.max(a[3],b.y+b.h)],[Infinity,Infinity,-Infinity,-Infinity]);
  if(!same(anchor,expectedAnchor)||!artwork.some(q=>overlap(anchor,q)))return null;
  const viewBounds=[0,0,region.width,region.height],inside=q=>valid(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=viewBounds[2]&&q[3]<=viewBounds[3];
  const projectedSource=unit.boxes.map(b=>project([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h])),projectedArt=artwork.map(project);
  if(!sourceRow.boxes.every(inside)||JSON.stringify(projectedSource)!==sourceStamp||projectedArt.some(q=>!inside(q)))return null;
  let active=true,committed=false;
  const live=()=>{try{return active=active&&current()&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&unit.orig===source&&unit.tr===translation&&JSON.stringify(unit.boxes)===unitStamp&&JSON.stringify(artwork)===artStamp&&region.rows===rows&&region.placements===placements&&rows.filter(r=>r.rowId===ordinal).length===1&&rows.find(r=>r.rowId===ordinal)===sourceRow&&JSON.stringify(sourceRow.boxes)===sourceStamp&&!placements.some(p=>p.rowId===ordinal||p.memberOrdinals?.includes(ordinal));}catch{return active=false;}};
  return live()?Object.freeze({source,translation,ordinal,sourceOnly:true,saveAuthority:false,paintAuthority:false,current:live,
   // The real caller supplies the already mounted original and target
   // contexts. Capture only the selected source and actual adjacent target
   // slot; no second OCR, renderer, or full-page readback.
   stampProof({targetBox,protectedBoxes,original,host}={}){
    try{if(!live()||committed||!inside(targetBox)||!Array.isArray(protectedBoxes)||protectedBoxes.some(q=>!inside(q)||overlap(q,targetBox))||rows.some(r=>r.boxes.some(q=>overlap(q,targetBox)))||projectedArt.some(q=>overlap(q,targetBox)))return null;
    const pixels=(g,q)=>g.getImageData(q[0],q[1],q[2]-q[0],q[3]-q[1]).data;
    const sourceEqual=()=>sourceRow.boxes.every(q=>same(pixels(original,q),pixels(host,q)));
    const before=pixels(original,targetBox);
    if(!sourceEqual()||!same(before,pixels(host,targetBox)))return null;
    return Object.freeze({current:live,finish(actualBoxes){
     try{if(!live()||committed||actualBoxes?.length!==1||!same(actualBoxes[0],targetBox)||!sourceEqual())return null;
     const after=pixels(host,targetBox);
     if(same(before,after))return null;
     committed=true;
     return Object.freeze({rowId:ordinal,source,translation,previewOnly:true,saveVerified:false,boxes:Object.freeze([Object.freeze(targetBox.slice())])});
     }catch{return null;}
    }});
    }catch{return null;}
   }}):null;
 }catch{return null;}
}
