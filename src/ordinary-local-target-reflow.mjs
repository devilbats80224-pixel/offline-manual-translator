import {ordinarySourceStage,ordinaryMixedFitDiagnostic} from './ordinary-source-stage-diagnostic.mjs';
// One ordinary visual target route after independent current source ownership
// and selected-source removal. Geometry and actual vacancy choose the writing
// area; the target's line count, widths, and alpha coverage are not required
// to match the original English. Authored color comes from source-role proof,
// not reverse inference from the browser's unpremultiplied RGB.
import {planAdaptivePdfParagraph} from './pdf-paragraph-reflow.mjs';
const finite=Number.isFinite;
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(finite)&&q[0]<q[2]&&q[1]<q[3];
const samePixel=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const colorAt=(a,k)=>a[k]*65536+a[k+1]*256+a[k+2];
const backgroundAt=(a,k,rgb)=>a[k+3]===255&&colorAt(a,k)===rgb;
// A candidate authored field must be the unique common opaque backdrop in
// every current selected support. This is not authority by itself; actual
// original, omitted source, cleared host, and foreign protection are checked
// per target cell below. Textured or inconsistent fields keep white vacancy.
function commonSourceBackdrop(a,b,w,h,supports,blocked=()=>false){
 let common=null;
 for(const q of supports){
  const colors=new Map();
  for(let y=Math.max(0,Math.ceil(q[1]));y<Math.min(h,Math.floor(q[3]));y++)for(let x=Math.max(0,Math.ceil(q[0]));x<Math.min(w,Math.floor(q[2]));x++){
   const k=(y*w+x)*4;if(blocked(x,y)||a[k+3]!==255||!samePixel(a,b,k))continue;
   const rgb=colorAt(a,k);colors.set(rgb,(colors.get(rgb)||0)+1);
  }
  let color=null,max=0,tie=false;for(const [rgb,count] of colors)if(count>max){color=rgb;max=count;tie=false;}else if(count===max)tie=true;
  if(color===null||tie||common!==null&&common!==color)return 16777215;common=color;
 }
 return common??16777215;
}
const physical=(q,viewport)=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const toPDF=(q,viewport)=>{const a=viewport.convertToPdfPoint(q[0],q[3]),b=viewport.convertToPdfPoint(q[2],q[1]);return [a[0],a[1],b[0],b[1]];};
// Expand into a contiguous vacant strip only; never move starting anchor
// to another paragraph/column or past an original mark, picture, or prior
// committed text. Reads existing original/host pixels once per strip.
export function ordinaryLocalVacantArea({area,sourceScopes,viewport,before,host,foreign=[],nominalSize,allowAuthoredColorVacancy=false,projectedPixels=false,allowCountedSiblingRightBand=false,allowAdjacentVacancy=false}={}){
 try{
  if(!rect(area)||projectedPixels===true&&!area.every(Number.isSafeInteger)||!sourceScopes?.length||!sourceScopes.every(rect)||!before?.getContext||!host?.getImageData||!finite(nominalSize)||nominalSize<=0)return area;
  const [L,T,R,B]=projectedPixels===true?area:physical(area,viewport),[sl,st,sr,sb]=[
    Math.min(...sourceScopes.map(q=>physical(q,viewport)[0])),Math.min(...sourceScopes.map(q=>physical(q,viewport)[1])),
    Math.max(...sourceScopes.map(q=>physical(q,viewport)[2])),Math.max(...sourceScopes.map(q=>physical(q,viewport)[3]))];
  const W=before.width,H=before.height,original=before.getContext('2d');
  if(!(0<=L&&0<=T&&R<=W&&B<=H&&L<R&&T<B)||!original)return area;
  const protectedPixels=foreign.filter(rect).map(q=>physical(q,viewport)),protectedAt=(x,y)=>protectedPixels.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  // Stop at the actual next painted/protected edge, not a fraction of the
  // source English width. Existing actual canvas bounds govern the search.
  // For staggered color fields a crop may include several distinct rows;
  // a strip only needs measured matching pixels to extend the *crop*.
  // The actual target mask below still checks every pixel and hard owner.
  const rEdge=W-1;
  let backdrop=16777215;
  if(allowAuthoredColorVacancy&&sr>sl&&sb>st&&sl>=L&&st>=T&&sr<=R&&sb<=B){
   const sw=sr-sl,sh=sb-st,a=original.getImageData(sl,st,sw,sh).data,b=host.getImageData(sl,st,sw,sh).data;
   backdrop=commonSourceBackdrop(a,b,sw,sh,sourceScopes.map(q=>{const r=physical(q,viewport);return [r[0]-sl,r[1]-st,r[2]-sl,r[3]-st];}), (x,y)=>protectedAt(x+sl,y+st));
  }
  const openPixel=(a,b,k)=>backgroundAt(a,k,backdrop)&&backgroundAt(b,k,backdrop);
  let right=R,bottom=B,left=L,top=T;
  if(sr<rEdge){
   const l=Math.max(L,sr),t=Math.max(T,st),w=rEdge-l,h=Math.min(B,sb)-t,a=original.getImageData(l,t,w,h).data,b=host.getImageData(l,t,w,h).data;
   for(let x=0;x<w;x++){
    // A current counted sibling has a positively identified adjacent-row
    // role. Its foreign fringe can occupy only part of the actual source
    // band's height. Admit the contiguous measured column as a candidate
    // crop where any cell is vacant; the downstream glyph mask still checks
    // EVERY actual target pixel against foreign geometry and original/host.
    const wholeBand=backdrop===16777215&&!allowCountedSiblingRightBand;
    let open=wholeBand;for(let y=0;y<h;y++){const k=(y*w+x)*4,one=!protectedAt(l+x,t+y)&&openPixel(a,b,k);if(wholeBand?!one:one){open=!wholeBand;break;}}
    if(!open)break;right=Math.max(right,l+x+1);
   }
  }
  const bEdge=H-1;
  if(sb<bEdge){
   const t=Math.max(T,sb),w=right-L,h=bEdge-t,a=original.getImageData(L,t,w,h).data,b=host.getImageData(L,t,w,h).data;
   for(let y=0;y<h;y++){
    let open=backdrop===16777215;for(let x=0;x<w;x++){const k=(y*w+x)*4,one=!protectedAt(L+x,t+y)&&openPixel(a,b,k);if(backdrop===16777215?!one:one){open=backdrop!==16777215;break;}}
    if(!open)break;bottom=Math.max(bottom,t+y+1);
   }
  }
  if(allowAdjacentVacancy){
   // The source edge is the initial anchor, not the only legal origin.
   // Search the contiguous actual vacancy toward the opposite writing
   // edges. Never cross a foreign painted/protected strip, and never grant
   // paint authority: final actual mask still proves every target cell.
   if(sl>1&&Math.min(B,sb)>Math.max(T,st)){
    const l=1,t=Math.max(T,st),w=sl-l,h=Math.min(B,sb)-t,a=original.getImageData(l,t,w,h).data,b=host.getImageData(l,t,w,h).data;
    for(let x=w-1;x>=0;x--){
     let open=true;for(let y=0;y<h;y++){const k=(y*w+x)*4;if(protectedAt(l+x,t+y)||!openPixel(a,b,k)){open=false;break;}}
     if(!open)break;left=Math.min(left,l+x);
    }
   }
   if(st>1&&right>left){
    const t=1,w=right-left,h=st-t,a=original.getImageData(left,t,w,h).data,b=host.getImageData(left,t,w,h).data;
    for(let y=h-1;y>=0;y--){
     let open=true;for(let x=0;x<w;x++){const k=(y*w+x)*4;if(protectedAt(left+x,t+y)||!openPixel(a,b,k)){open=false;break;}}
     if(!open)break;top=Math.min(top,t+y);
    }
   }
  }
  if(!Number.isSafeInteger((right-left)*(bottom-top)*4))return area;
  const extended=projectedPixels===true?[left,top,right,bottom]:toPDF([left,top,right,bottom],viewport);return rect(extended)?extended:area;
 }catch{return area;}
}
// Already projected integer source crop is the minimum authenticated
// coverage. Optional vacancy can enlarge it only without intersecting an
// original raster or leaving the current page. Do not roundtrip the exact
// source pixels through PDF floating point coordinates (e.g. 277→276).
export function ordinarySourceGroupCrop({minimal,expanded,rasters,pageSize}={}){
 try{
  const valid=q=>rect(q)&&q.every(Number.isSafeInteger)&&q[0]>=0&&q[1]>=0&&q[2]<=pageSize[0]&&q[3]<=pageSize[1]&&Number.isSafeInteger((q[2]-q[0])*(q[3]-q[1]));
  if(!Array.isArray(pageSize)||pageSize.length!==2||!pageSize.every(x=>Number.isSafeInteger(x)&&x>0)||!Array.isArray(rasters)||rasters.some(r=>!rect(r))||!valid(minimal))return null;
  const intersects=q=>rasters.some(r=>q[0]<r[2]&&r[0]<q[2]&&q[1]<r[3]&&r[1]<q[3]);
  if(intersects(minimal))return null;
  const contains=q=>q[0]<=minimal[0]&&q[1]<=minimal[1]&&q[2]>=minimal[2]&&q[3]>=minimal[3];
  return valid(expanded)&&contains(expanded)&&!intersects(expanded)?expanded.slice():minimal.slice();
 }catch{return null;}
}
// Local coordinates: source supports and crop are y-down pixel rectangles.
// Existing paragraph planner works in y-up coordinates. It measures real
// glyph metrics once per style/size and changes line count as needed,
// before any actual target paint happens.
export function reflowOrdinaryLocalTarget({target,supports,width:w,height:h,sourceOriginal,clean,clearedHost,baseStyle,styles=[],nominalSize,blocked=()=>false,current,createCanvas,fontFamily,selectedAuthoredBacking=false,allowAuthoredColorVacancy=false,protectedVector=()=>false,startY=null,minimumSize=null,includeTargetProof=false,requiredBackdrop=null,requiredLineStarts=[],onHold=null,onBoundary=null}={}){
 const boundary=stage=>{ordinarySourceStage(stage);try{onBoundary?.(stage);}catch{}};
 const diagnostic=requiredBackdrop!==null&&Object.getOwnPropertyDescriptor(globalThis,'__paperflowSourceStageDiagnostics')?.value===true;
 let writableCount=0,blockedCount=0,measuredCount=0;
 const note=reason=>{if(reason!=='complete'){try{onHold?.(reason);}catch{}}if(diagnostic)ordinaryMixedFitDiagnostic({segment:requiredBackdrop===16777215?'white':requiredBackdrop===16776960?'yellow':'other',reason,supports:supports?.length??0,sourceWritable:writableCount,blocked:blockedCount,measured:measuredCount});};
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||!Number.isSafeInteger(w*h*4)||
    ![sourceOriginal,clean,clearedHost].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||
    !Array.isArray(supports)||!supports.length||supports.some(q=>!rect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h)||
    typeof current!=='function'||!current()||typeof createCanvas!=='function'||typeof fontFamily!=='string'||!finite(nominalSize)||nominalSize<=0){note('input');return null;}
  const page=[0,0,w,h],up=q=>[q[0],h-q[3],q[2],h-q[1]],down=q=>[Math.floor(q[0]),Math.floor(h-q[3]),Math.ceil(q[2]),Math.ceil(h-q[1])];
  // One occupancy pass for all plan probes; no rescanning source or host
  // for each candidate line. Buffers are the caller's sealed local copies.
  // An independently omitted authored SHOW may have painted on a highlight
  // or a photograph. Reuse that exact clean backing inside its own support;
  // a new colored cell outside the source still requires the same exact
  // opaque backdrop in all three independently bound rasters.
  const owned=(x,y)=>supports.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  let backdrop=allowAuthoredColorVacancy&&selectedAuthoredBacking?commonSourceBackdrop(clean,clearedHost,w,h,supports,blocked):16777215;
  if([baseStyle,...styles].some(v=>typeof v?.ink==='string'&&parseInt(v.ink.slice(1),16)===backdrop))backdrop=16777215;
  if(requiredBackdrop!==null&&backdrop!==requiredBackdrop){note('backdrop');return null;}
  const originalVacant=k=>backgroundAt(sourceOriginal,k,backdrop);
  // A vector bounding box may be its authored solid fill, not an
  // obstruction at every pixel. Only the uniquely measured same opaque
  // backdrop is writable; actual border, underline, or foreign vector
  // strokes keep their distinct original/clean/host colors. The source
  // delta inside a selected SHOW is already independently authenticated.
  const vectorWritable=(x,y,k)=>!protectedVector(x,y)||(backgroundAt(clean,k,backdrop)&&backgroundAt(clearedHost,k,backdrop)&&(originalVacant(k)||selectedAuthoredBacking&&owned(x,y)));
  const targetWritable=(x,y,k)=>!blocked(x,y)&&vectorWritable(x,y,k)&&(requiredBackdrop===null||backgroundAt(clean,k,backdrop)&&backgroundAt(clearedHost,k,backdrop))&&(backgroundAt(clean,k,backdrop)&&backgroundAt(clearedHost,k,backdrop)&&(backdrop===16777215||originalVacant(k))||selectedAuthoredBacking&&owned(x,y)&&clean[k+3]===255&&clearedHost[k+3]===255&&(samePixel(clean,clearedHost,k)||samePixel(sourceOriginal,clearedHost,k)));
  boundary('local-occupancy-enter');
  const stride=w+1,free=new Uint32Array(stride*(h+1)),originalFree=new Uint32Array(free.length);
  let sourceWritable=false;
  for(let y=0;y<h;y++){let row=0,originalRow=0;for(let x=0;x<w;x++){
   const k=(y*w+x)*4,occupied=!targetWritable(x,y,k),at=(y+1)*stride+x+1;
   if(!occupied&&!sourceWritable&&owned(x,y))sourceWritable=true;
   if(diagnostic){if(!occupied&&owned(x,y))writableCount++;if(occupied&&blocked(x,y))blockedCount++;}
   row+=Number(occupied);originalRow+=Number(occupied||!originalVacant(k));free[at]=free[at-stride]+row;originalFree[at]=originalFree[at-stride]+originalRow;
  }}
  // A detached blank margin does not authorize a target when no part of
  // its own authored support is writable. Authentic selected backing can
  // admit that support; a foreign/occluded source cannot simply shrink into
  // an unrelated corner. Contiguous expansion remains available afterward.
  boundary('local-occupancy-end');
  if(!sourceWritable){note('source-vacancy');return null;}
  const actualVacant=(q,original=false)=>{
   const [l,t,r,b]=down(q);if(l<1||t<1||r>w-1||b>h-1||l>=r||t>=b)return false;
   const a=original?originalFree:free;return a[b*stride+r]-a[t*stride+r]-a[b*stride+l]+a[t*stride+l]===0;
  };
  // Horizontal vacancy uses existing integral occupancy, no extra
  // source/render reads. For the measured glyph band, compute actual
  // vacant horizontal intervals once (same vertical band reused across
  // candidate line widths). The final exact target mask still checks each
  // pixel against all current source/host owners.
  let intervalKey=null,intervals=[];
  const targetInkLeft=(ink,region)=>{
   const [l,t,r,b]=down(ink),min=Math.max(1,Math.ceil(ink[0])),limit=Math.min(w-1,Math.floor(region[2]-.75));
   if(t<1||b>h-1||t>=b||r<=l||min>=limit)return null;
   const key=t+':'+b;
   if(intervalKey!==key){
    intervalKey=key;intervals=[];let start=null;
    for(let x=1;x<w-1;x++){
     const empty=free[b*stride+x+1]-free[t*stride+x+1]-free[b*stride+x]+free[t*stride+x]===0;
     if(empty&&start===null)start=x;
     else if(!empty&&start!==null){intervals.push([start,x]);start=null;}
    }
    if(start!==null)intervals.push([start,w-1]);
   }
   for(const [a,z] of intervals){
    const x=Math.max(a,min),end=Math.min(z,limit);
    if(x>ink[0]&&Math.ceil(x+ink[2]-ink[0])<=end)return x-ink[0];
   }
   return null;
  };
  const maskCanvas=createCanvas(w,h),g=maskCanvas?.getContext('2d',{willReadFrequently:true});
  if(!g||maskCanvas.width!==w||maskCanvas.height!==h){note('canvas');return null;}
  const font=(size,style)=>(style.italic?'italic ':'')+(style.bold?'bold ':'')+size+'px '+fontFamily;
  const measure=(text,size,style)=>{g.font=font(size,style);const m=g.measureText(text);return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};};
  boundary('local-plan-enter');
  const fit=sourceScopes=>planAdaptivePdfParagraph({target,sourceScopes:sourceScopes.map(up),page,area:[1,1,w-1,h-1],nominalSize,minSize:finite(minimumSize)?Math.min(nominalSize,minimumSize):Math.min(nominalSize,8),maxCharsPerLine:target.length,measure,baseStyle,styles,isVacant:q=>actualVacant(q,true),targetInkVacant:q=>actualVacant(q),targetInkLeft:selectedAuthoredBacking?targetInkLeft:null,current,memoizedMeasurement:true,ordinaryActualInkVacancy:selectedAuthoredBacking,ordinaryStartTop:finite(startY)?h-startY:null,requiredLineStarts});
  let plan=fit(supports),measured=null;
  const measuredSafeRectangles=()=>{
   if(measured)return measured;
   // A conservative native line can start just outside its true colored
   // backdrop (anti-aliased edge or foreign decoration). The paragraph
   // planner's fixed line origin must not make that legal writing field
   // unusable. Derive the maximal actual safe rectangles from the existing
   // occupancy plane once, not guessed offsets or another PDF render.
   measured=supports.flatMap(q=>{
    const l=Math.max(1,Math.ceil(q[0])),t=Math.max(1,Math.ceil(q[1])),r=Math.min(w-1,Math.floor(q[2])),b=Math.min(h-1,Math.floor(q[3])),width=r-l;
    if(width<1||t>=b)return [];
    const heights=new Uint32Array(width),stack=[];let best=null,area=0;
    for(let y=t;y<b;y++){
     for(let i=0;i<width;i++){const x=l+i,k=(y+1)*stride+x+1;heights[i]=free[k]-free[k-1]-free[k-stride]+free[k-stride-1]===0?heights[i]+1:0;}
     stack.length=0;
     for(let i=0;i<=width;i++){const n=i===width?0:heights[i];let start=i;
      while(stack.length&&stack.at(-1)[1]>n){const [left,height]=stack.pop();start=left;const score=(i-left)*height;if(score>area){area=score;best=[l+left,y+1-height,l+i,y+1];}}
      if(n&&(!stack.length||stack.at(-1)[1]<n))stack.push([start,n]);
     }
    }
    return rect(best)?[best]:[];
   });
   measuredCount=measured.length;return measured;
  };
  // The selected ordinary source has the same genuine occupancy plane.
  // If its nominal left edge touches a foreign owner, use an actual
  // vacant rectangle inside the selected supports, never guessed padding.
  // The existing target mask still checks every pixel against original,
  // clean, current host and protected geometry.
  if(!plan&&(requiredBackdrop!==null||selectedAuthoredBacking)&&current()){const safe=measuredSafeRectangles();if(safe.length&&current())plan=fit(safe);}
  boundary('local-plan-end');
  if(!plan?.complete||plan.lines.map(l=>l.text).join('')!==target||!current()){note('plan');return null;}
  const runs=plan.lines.flatMap(l=>l.runs.map(r=>({r,x:l.x+r.advance,y:h-l.y,size:l.size}))),colors=[...new Set(runs.filter(q=>q.r.text.trim()).map(q=>q.r.ink))],out=clearedHost.slice();
  if(!colors.length){note('ink-role');return null;}
  const inkCoverage=includeTargetProof===true?new Uint8Array(w*h):null;let count=0,x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  const mixedMasks=requiredBackdrop!==null||selectedAuthoredBacking?[]:null;let initialConflict=false;
  const writeInk=(k,alpha,rgb)=>{for(let c=0;c<3;c++)out[k+c]=Math.round((rgb[c]*alpha+out[k+c]*(255-alpha))/255);if(inkCoverage)inkCoverage[k/4]=1;count++;};
  // The coverage mask is monochrome independent of authored ink. Draw
  // each exact color role once; its actual alpha is then composited using
  // the authoritative RGB. This avoids reverse-engineering platform RGB
  // quantization or comparing target pixels with a prior renderer.
  boundary('local-mask-enter');
  for(const ink of colors){
   const rgb=ink.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu)?.slice(1).map(x=>parseInt(x,16));
   if(!rgb||!rgb.some(v=>v<255)||!current()){note('ink-role');return null;}
   const roleRuns=runs.filter(q=>q.r.ink===ink&&q.r.text.trim());
   const paint=(ctx,W,H,pad)=>{ctx.clearRect(0,0,W,H);ctx.fillStyle='#000000';ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const {r,x,y,size} of roleRuns){ctx.font=font(size,r);ctx.fillText(r.text,x+pad,y+pad);if(r.underlineOffset!==undefined)ctx.fillRect(x+pad,y+pad+size*r.underlineOffset,r.width,size*r.underlineThickness);}return ctx.getImageData(0,0,W,H).data;};
   let pad=0,W=w,H=h,coverage=paint(g,W,H,pad);
   const touchesEdge=()=>{for(let x=0;x<W;x++)if(coverage[x*4+3]||coverage[((H-1)*W+x)*4+3])return true;for(let y=0;y<H;y++)if(coverage[y*W*4+3]||coverage[(y*W+W-1)*4+3])return true;return false;};
   // Target alpha must be complete, but a target-only canvas edge is not a
   // physical source boundary. If a browser glyph spills through it, render
   // that same role on a transparent larger mask and recover all samples.
   // The measured physical vacancy below still determines actual placement.
   while(touchesEdge()&&mixedMasks&&current()){
    // A visible part already wider/taller than the physical writing plane
    // cannot fit by moving the complete alpha. This is actual geometry,
    // not a guess about glyph size or an arbitrary allocation ceiling.
    let l=W,t=H,r=0,b=0;for(let k=0;k<coverage.length;k+=4)if(coverage[k+3]){const x=k/4%W,y=Math.floor(k/4/W);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
    if(r-l>w-2||b-t>h-2){note('alpha-no-vacancy');note('alpha-outside');return null;}
    pad=pad?pad*2:Math.ceil(Math.max(1,...roleRuns.map(q=>q.size)));W=w+2*pad;H=h+2*pad;
    if(!Number.isSafeInteger(W*H*4)){note('canvas');return null;}
    const expanded=createCanvas(W,H),ctx=expanded?.getContext('2d',{willReadFrequently:true});if(!ctx||expanded===maskCanvas||expanded.width!==W||expanded.height!==H){note('canvas');return null;}
    coverage=paint(ctx,W,H,pad);
   }
   if(touchesEdge()){note('alpha-crop-edge');note('alpha-outside');return null;}
   for(const {r,x,y,size} of roleRuns){const m=measure(r.text,size,r),l=Math.max(0,Math.floor(x+pad-m.left)-1),t=Math.max(0,Math.floor(y+pad-m.ascent)-1),rr=Math.min(W,Math.ceil(x+pad+m.right)+1),b=Math.min(H,Math.ceil(y+pad+m.descent)+1);let inked=false;
    for(let yy=t;yy<b&&!inked;yy++)for(let xx=l;xx<rr;xx++)if(coverage[(yy*W+xx)*4+3]){inked=true;break;}
    if(!inked){note('empty-run');return null;}
   }
   for(let k=0;k<coverage.length;k+=4){const alpha=coverage[k+3];if(!alpha)continue;const x=k/4%W-pad,y=Math.floor(k/4/W)-pad,inside=x>=1&&y>=1&&x<w-1&&y<h-1;
    const at=(y*w+x)*4,writable=inside&&targetWritable(x,y,at);
    if(mixedMasks){mixedMasks.push(x,y,alpha,rgb);initialConflict ||= !writable;}
    else{if(!writable){note(inside?'alpha-protected':'alpha-crop-edge');note('alpha-outside');return null;}writeInk(at,alpha,rgb);}
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
   }
  }
  // The browser's real alpha can extend beyond its reported glyph metrics.
  // For an independently omitted selected authored field, use the measured ink bounds to align the
  // full mask into a source-owned safe rectangle. Keep every alpha sample,
  // style and reading in its original relative order. No new PDF draw,
  // guessed padding, pixel deletion, or grant to overwrite protected content.
  if(mixedMasks){
   let dx=0,dy=0;
   if(initialConflict){
    const candidates=measuredSafeRectangles().flatMap(q=>{
     const loX=q[0]-x0,hiX=q[2]-x1,loY=q[1]-y0,hiY=q[3]-y1;
     return loX<=hiX&&loY<=hiY?[[Math.max(loX,Math.min(hiX,0)),Math.max(loY,Math.min(hiY,0))]]:[];
    }).sort((a,b)=>Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1]));
    const fitsMask=([x,y])=>{for(let i=0;i<mixedMasks.length;i+=4){const px=mixedMasks[i]+x,py=mixedMasks[i+1]+y;if(px<1||py<1||px>=w-1||py>=h-1||!targetWritable(px,py,(py*w+px)*4))return false;}return true;};
    let safe=candidates.find(fitsMask);
    if(!safe&&current()){
     // Multiple translated lines need not fit inside one original line's
     // maximal rectangle. Use actual alpha runs and the same measured
     // vacancy plane to find a single translation of the entire mask.
     // Intersect only exact permissible horizontal shifts; keep holes
     // between lines/runs available to protected source. No new paint,
     // sampling threshold, fixed offset/scale or clipped glyph authority.
     const sourceRows=new Map(),vacantRows=new Map();
     for(let i=0;i<mixedMasks.length;i+=4){const x=mixedMasks[i],y=mixedMasks[i+1];let row=sourceRows.get(y);if(!row){row=new Set();sourceRows.set(y,row);}row.add(x);}
     const runs=[...sourceRows].map(([y,points])=>{const spans=[];for(const x of [...points].sort((a,b)=>a-b)){const last=spans.at(-1);if(last&&x===last[1])last[1]++;else spans.push([x,x+1]);}return [y,spans];});
     const rowVacancies=y=>{
      if(vacantRows.has(y))return vacantRows.get(y);
      const spans=[];let start=null;
      for(let x=1;x<w-1;x++){
       const k=(y+1)*stride+x+1,empty=free[k]-free[k-1]-free[k-stride]+free[k-stride-1]===0;
       if(empty&&start===null)start=x;
       if(!empty&&start!==null){spans.push([start,x]);start=null;}
      }
      if(start!==null)spans.push([start,w-1]);vacantRows.set(y,spans);return spans;
     };
     const vertical=Array.from({length:Math.max(0,h-y1+y0-1)},(_,i)=>1-y0+i).sort((a,b)=>Math.abs(a)-Math.abs(b));let best=Infinity;
     for(const y of vertical){
      if(Math.abs(y)>best)break;
      let allowed=[[1-x0,w-1-x1]];
      for(const [row,spans] of runs){
       const vacant=rowVacancies(row+y);
       for(const [a,b] of spans){
        const possible=vacant.flatMap(([l,r])=>r-l>=b-a?[[l-a,r-b]]:[]);
        allowed=allowed.flatMap(([l,r])=>possible.flatMap(([u,v])=>Math.max(l,u)<=Math.min(r,v)?[[Math.max(l,u),Math.min(r,v)]]:[]));
        if(!allowed.length)break;
       }
       if(!allowed.length)break;
      }
      for(const [l,r] of allowed){const x=Math.max(l,Math.min(r,0)),cost=Math.abs(x)+Math.abs(y);if(cost<best&&fitsMask([x,y])){safe=[x,y];best=cost;}}
     }
    }
    const relocationCurrent=current();if(!safe||!relocationCurrent){note(!relocationCurrent?'alpha-source-stale':'alpha-no-vacancy');note('alpha-outside');return null;}
    [dx,dy]=safe;
    const shift=q=>Object.freeze([q[0]+dx,q[1]-dy,q[2]+dx,q[3]-dy]);
    plan=Object.freeze({...plan,lines:Object.freeze(plan.lines.map(l=>Object.freeze({...l,x:l.x+dx,y:l.y-dy,scope:shift(l.scope)})))});
   }
   for(let i=0;i<mixedMasks.length;i+=4){const k=((mixedMasks[i+1]+dy)*w+mixedMasks[i]+dx)*4;writeInk(k,mixedMasks[i+2],mixedMasks[i+3]);}
   x0+=dx;x1+=dx;y0+=dy;y1+=dy;
  }
  boundary('local-mask-end');
  note(count>0&&current()?'complete':'empty-run');
  return count>0&&current()?{pixels:out,count,box:[x0,y0,x1,y1],lines:plan.lines.map(l=>l.text),size:plan.size,sourceLineCount:plan.sourceLineCount,targetLineCount:plan.targetLineCount,...(inkCoverage?{targetProof:{plan,ink:inkCoverage}}:{})}:null;
 }catch{note('exception');return null;}
}


// Preserve independently reviewed emphasis spans within one semantic whole.
// Each span is fitted on its own actual backdrop; the first span's ink
// becomes protected for subsequent spans. No original row-count obligation.
// Separate original callout rows retain their reading-to-arrow relation
// using measured row order, not fixed text boxes. Each row can use nearby
// verified whitespace across the available crop. Actual source masks and
// caller-protected art still decide which pixels are writable.
export function separateNativeSourceWritingBands(supports,w,h){
 try{
  if(!Array.isArray(supports)||supports.length<2||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<3||h<3||supports.some(q=>!rect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h))return null;
  const centers=supports.map(q=>(q[1]+q[3])/2);
  if(centers.some((v,i)=>i&&v<=centers[i-1]))return null;
  const boundaries=[1,...centers.slice(1).map((v,i)=>Math.round((centers[i]+v)/2)),h-1];
  const bands=centers.map((c,i)=>[1,boundaries[i],w-1,boundaries[i+1]]);
  return bands.every((q,i)=>rect(q)&&q[1]<=centers[i]&&centers[i]<q[3])?bands:null;
 }catch{return null;}
}
export function reflowOrdinaryMixedBackdropTarget(args={}){return reflowOrdinarySourceSegments(args,false);}
export function reflowOrdinaryDistinctSourceRows(args={}){return reflowOrdinarySourceSegments(args,true);}
function reflowOrdinarySourceSegments(args,distinct){
 try{
  const {segments,target,supports,width:w,height:h,clearedHost,sourceOriginal,clean,writingBands=null,styles=[],blocked=()=>false,current}=args;
  if(!Array.isArray(segments)||segments.length<2||segments.map(s=>s.target).join('')!==target||(!distinct&&new Set(segments.map(s=>s.backdrop)).size<2)||segments.flatMap(s=>s.rows).some((r,i)=>r!==i)||segments.flatMap(s=>s.rows).length!==supports.length||!current())return null;
  if(distinct&&segments.some(s=>s.rows.length!==1||typeof s.target!=='string'||!s.target||!finite(s.nominalSize)||s.nominalSize<=0))return null;
  if(writingBands!==null&&(!distinct||!Array.isArray(writingBands)||writingBands.length!==supports.length||writingBands.some((q,i)=>!rect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h||q[0]>supports[i][0]||q[1]>supports[i][1]||q[2]<supports[i][2]||q[3]<supports[i][3]||i&&q[1]<writingBands[i-1][3])))return null;
  let pixels=clearedHost.slice(),offset=0,count=0,size=Infinity;const ink=new Uint8Array(w*h),planLines=[],segmentBoxes=[],lines=[];
  for(const segment of segments){
   const owned=new Set(segment.rows),foreign=supports.filter((q,i)=>!owned.has(i));
   const range=styles.filter(s=>s.start<offset+segment.target.length&&s.end>offset).map(s=>({...s,start:Math.max(0,s.start-offset),end:Math.min(segment.target.length,s.end-offset)}));
   const localSupports=segment.rows.map(i=>supports[i]),allowedBands=writingBands?segment.rows.map(i=>writingBands[i]):localSupports,inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
   const genuineAdjacentVacancy=(x,y)=>{if(localSupports.some(q=>inside(q,x,y)))return true;if(!writingBands)return false;const k=(y*w+x)*4;return [0,1,2,3].every(c=>sourceOriginal[k+c]===clean[k+c]&&clean[k+c]===pixels[k+c]);};
   // A separately authored table cell owns its own physical field, never a
   // sibling's field. Use the same actual clean backing and alpha mask
   // proof as a whole source paragraph, not the old estimated white fit.
   const one=reflowOrdinaryLocalTarget({...args,target:segment.target,supports:localSupports,styles:range,clearedHost:pixels,requiredBackdrop:distinct?null:segment.backdrop,...(distinct?{nominalSize:segment.nominalSize}:{}),includeTargetProof:true,blocked:(x,y)=>blocked(x,y)||ink[y*w+x]===1||foreign.some(q=>inside(q,x,y))||distinct&&(!allowedBands.some(q=>inside(q,x,y))||!genuineAdjacentVacancy(x,y))});
   if(!one?.targetProof||one.lines.join('')!==segment.target||!current())return null;
   if(segmentBoxes.length&&one.box[1]<segmentBoxes.at(-1)[1])return null;
   for(let i=0;i<ink.length;i++)if(one.targetProof.ink[i])ink[i]=1;
   pixels=one.pixels;size=Math.min(size,one.size);count+=one.count;segmentBoxes.push(one.box);lines.push(...one.lines);
   planLines.push(...one.targetProof.plan.lines.map(l=>Object.freeze({...l,runs:Object.freeze(l.runs.map(r=>Object.freeze({...r,start:r.start+offset,end:r.end+offset})))})));
   offset+=segment.target.length;
  }
  const box=[Math.min(...segmentBoxes.map(b=>b[0])),Math.min(...segmentBoxes.map(b=>b[1])),Math.max(...segmentBoxes.map(b=>b[2])),Math.max(...segmentBoxes.map(b=>b[3]))];
  return current()?{pixels,count,box,segmentBoxes,lines,size,sourceLineCount:supports.length,targetLineCount:lines.length,targetProof:{plan:Object.freeze({complete:true,size,sourceLineCount:supports.length,targetLineCount:lines.length,lines:Object.freeze(planLines)}),ink}}:null;
 }catch{return null;}
}

// A native printed trademark footnote marker may be omitted by the text
// extractor as non-word punctuation. It is still source-authored and must
// move with its unique unchanged trademark, rather than remain detached.
// This returns a source-only projection, never independent paint authority.
export function ordinarySourceTrademarkMarker({source,target,raw,rows,owned,groups,current}={}){
 try{
  if(current?.()!==true||typeof source!=='string'||typeof target!=='string'||!Array.isArray(raw)||!Array.isArray(rows)||!Array.isArray(owned)||!Array.isArray(groups)||groups.length!==1)return null;
  const literal=source.match(/(?:^|\s)([A-Za-z][A-Za-z0-9-]*[®™])$/u)?.[1];if(!literal||source.indexOf(literal)!==source.lastIndexOf(literal)||target.includes('*'))return null;
  const pos=target.indexOf(literal);if(pos<0||pos!==target.lastIndexOf(literal))return null;
  const indices=owned.flat(),selected=groups[0],last=indices.at(-1),lastShow=rows.find(r=>r.i===selected.at(-1)),a=raw[last],m=raw[last+1];
  if(!lastShow?.eligible||lastShow.text!==literal.at(-1)||a?.str!==literal.at(-1)||m?.str!=='*'||typeof a.fontName!=='string'||typeof m.fontName!=='string'||a.hasEOL||!Array.isArray(a.transform)||!Array.isArray(m.transform)||a.transform.length!==6||m.transform.length!==6||!a.transform.every(Number.isFinite)||!m.transform.every(Number.isFinite)||a.transform.slice(0,4).some((v,i)=>v!==m.transform[i])||a.transform[5]!==m.transform[5]||a.transform[4]+a.width!==m.transform[4]||!(m.width>0&&m.height>0))return null;
  const rowIndex=rows.indexOf(lastShow),show=rows[rowIndex+1],b=lastShow.bounds,q=show?.bounds;
  if(!show?.eligible||show.text!=='*'||!Array.isArray(b)||!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||!b.every(Number.isFinite)||q[1]>=b[3]||b[1]>=q[3]||q[0]<b[0]||q[0]>m.transform[4]+m.width||q[2]<=b[2]||q[2]<=q[0]||selected.includes(show.i))return null;
  const insert=pos+literal.length,visualTarget=target.slice(0,insert)+'*'+target.slice(insert);
  return Object.freeze({rawIndex:last+1,show,insert,visualTarget,sourceOnly:true,paintAuthority:false,saveAuthority:false,current:()=>current()===true&&raw[last]===a&&raw[last+1]===m&&rows[rowIndex]===lastShow&&rows[rowIndex+1]===show});
 }catch{return null;}
}
export function trademarkMarkerTargetStyles(styles,marker,markStyle){
 if(!Array.isArray(styles)||!marker?.current()||!markStyle)return null;
 const i=marker.insert;return [...styles.flatMap(s=>s.start<i&&s.end>i?[{...s,end:i},{...s,start:i+1,end:s.end+1}]:[{...s,start:s.start>=i?s.start+1:s.start,end:s.end>i?s.end+1:s.end}]),{start:i,end:i+1,ink:markStyle.ink,bold:markStyle.bold,italic:markStyle.italic}].sort((a,b)=>a.start-b.start);
}
