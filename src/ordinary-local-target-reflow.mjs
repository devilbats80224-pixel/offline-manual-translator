// One ordinary visual target route after independent current source ownership
// and selected-source removal. Geometry and actual vacancy choose the writing
// area; the target's line count, widths, and alpha coverage are not required
// to match the original English. Authored color comes from source-role proof,
// not reverse inference from the browser's unpremultiplied RGB.
import {planAdaptivePdfParagraph} from './pdf-paragraph-reflow.mjs';
const finite=Number.isFinite;
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(finite)&&q[0]<q[2]&&q[1]<q[3];
const white=(a,k)=>a[k]===255&&a[k+1]===255&&a[k+2]===255&&a[k+3]===255;
const physical=(q,viewport)=>{const a=viewport.convertToViewportPoint(q[0],q[3]),b=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];};
const toPDF=(q,viewport)=>{const a=viewport.convertToPdfPoint(q[0],q[3]),b=viewport.convertToPdfPoint(q[2],q[1]);return [a[0],a[1],b[0],b[1]];};
// Expand into a contiguous vacant strip only; never move starting anchor
// to another paragraph/column or past an original mark, picture, or prior
// committed text. Reads existing original/host pixels once per strip.
export function ordinaryLocalVacantArea({area,sourceScopes,viewport,before,host,foreign=[],nominalSize}={}){
 try{
  if(!rect(area)||!sourceScopes?.length||!sourceScopes.every(rect)||!before?.getContext||!host?.getImageData||!finite(nominalSize)||nominalSize<=0)return area;
  const [L,T,R,B]=physical(area,viewport),[sl,st,sr,sb]=[
    Math.min(...sourceScopes.map(q=>physical(q,viewport)[0])),Math.min(...sourceScopes.map(q=>physical(q,viewport)[1])),
    Math.max(...sourceScopes.map(q=>physical(q,viewport)[2])),Math.max(...sourceScopes.map(q=>physical(q,viewport)[3]))];
  const W=before.width,H=before.height,original=before.getContext('2d');
  if(!(0<=L&&0<=T&&R<=W&&B<=H&&L<R&&T<B)||!original)return area;
  const protectedPixels=foreign.filter(rect).map(q=>physical(q,viewport)),protectedAt=(x,y)=>protectedPixels.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  // Stop at the actual next painted/protected edge, not a fraction of the
  // source English width. A bounded pixel allocation governs resource use.
  const rEdge=Math.min(W-1,L+Math.floor(180000/(B-T)));
  let right=R,bottom=B;
  if(sr<rEdge){
   const l=Math.max(L,sr),t=Math.max(T,st),w=rEdge-l,h=Math.min(B,sb)-t,a=original.getImageData(l,t,w,h).data,b=host.getImageData(l,t,w,h).data;
   for(let x=0;x<w;x++){
    let open=true;for(let y=0;y<h;y++){const k=(y*w+x)*4;if(protectedAt(l+x,t+y)||!white(a,k)||!white(b,k)){open=false;break;}}
    if(!open)break;right=Math.max(right,l+x+1);
   }
  }
  const bEdge=Math.min(H-1,T+360,T+Math.floor(180000/(right-L)));
  if(sb<bEdge){
   const t=Math.max(T,sb),w=right-L,h=bEdge-t,a=original.getImageData(L,t,w,h).data,b=host.getImageData(L,t,w,h).data;
   for(let y=0;y<h;y++){
    let open=true;for(let x=0;x<w;x++){const k=(y*w+x)*4;if(protectedAt(L+x,t+y)||!white(a,k)||!white(b,k)){open=false;break;}}
    if(!open)break;bottom=Math.max(bottom,t+y+1);
   }
  }
  if((right-L)*(bottom-T)>180000||bottom-T>360)return area;
  const extended=toPDF([L,T,right,bottom],viewport);return rect(extended)?extended:area;
 }catch{return area;}
}
// Local coordinates: source supports and crop are y-down pixel rectangles.
// Existing paragraph planner works in y-up coordinates. It measures real
// glyph metrics once per style/size and changes line count as needed,
// before any actual target paint happens.
export function reflowOrdinaryLocalTarget({target,supports,width:w,height:h,sourceOriginal,clean,clearedHost,baseStyle,styles=[],nominalSize,blocked=()=>false,current,createCanvas,fontFamily,selectedAuthoredBacking=false,startY=null,minimumSize=null,includeTargetProof=false}={}){
 try{
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<8||h<8||w*h>180000||
    ![sourceOriginal,clean,clearedHost].every(p=>p instanceof Uint8ClampedArray&&p.length===w*h*4)||
    !Array.isArray(supports)||!supports.length||supports.some(q=>!rect(q)||q[0]<0||q[1]<0||q[2]>w||q[3]>h)||
    typeof current!=='function'||!current()||typeof createCanvas!=='function'||typeof fontFamily!=='string'||!finite(nominalSize)||nominalSize<5)return null;
  const page=[0,0,w,h],up=q=>[q[0],h-q[3],q[2],h-q[1]],down=q=>[Math.floor(q[0]),Math.floor(h-q[3]),Math.ceil(q[2]),Math.ceil(h-q[1])];
  // One occupancy pass for all plan probes; no rescanning source or host
  // for each candidate line. Buffers are the caller's sealed local copies.
  // An independently omitted authored SHOW may have painted on a highlight
  // or a photograph. Reuse that exact clean backing inside its own support;
  // any new extension outside the source still requires actual white vacancy.
  const owned=(x,y)=>supports.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
  const targetWritable=(x,y,k)=>!blocked(x,y)&&(white(clean,k)&&white(clearedHost,k)||selectedAuthoredBacking&&owned(x,y)&&clean[k+3]===255&&clearedHost[k+3]===255&&([0,1,2,3].every(i=>clean[k+i]===clearedHost[k+i])||[0,1,2,3].every(i=>sourceOriginal[k+i]===clearedHost[k+i])));
  const stride=w+1,free=new Uint32Array(stride*(h+1)),originalFree=new Uint32Array(free.length);
  let sourceWritable=false;
  for(let y=0;y<h;y++){let row=0,originalRow=0;for(let x=0;x<w;x++){
   const k=(y*w+x)*4,occupied=!targetWritable(x,y,k),at=(y+1)*stride+x+1;
   if(!occupied&&!sourceWritable&&owned(x,y))sourceWritable=true;
   row+=Number(occupied);originalRow+=Number(occupied||!white(sourceOriginal,k));free[at]=free[at-stride]+row;originalFree[at]=originalFree[at-stride]+originalRow;
  }}
  // A detached blank margin does not authorize a target when no part of
  // its own authored support is writable. Authentic selected backing can
  // admit that support; a foreign/occluded source cannot simply shrink into
  // an unrelated corner. Contiguous expansion remains available afterward.
  if(!sourceWritable)return null;
  const actualVacant=(q,original=false)=>{
   const [l,t,r,b]=down(q);if(l<1||t<1||r>w-1||b>h-1||l>=r||t>=b)return false;
   const a=original?originalFree:free;return a[b*stride+r]-a[t*stride+r]-a[b*stride+l]+a[t*stride+l]===0;
  };
  const maskCanvas=createCanvas(w,h),g=maskCanvas?.getContext('2d',{willReadFrequently:true});
  if(!g||maskCanvas.width!==w||maskCanvas.height!==h)return null;
  const font=(size,style)=>(style.italic?'italic ':'')+(style.bold?'bold ':'')+size+'px '+fontFamily;
  const measure=(text,size,style)=>{g.font=font(size,style);const m=g.measureText(text);return {width:m.width,left:m.actualBoundingBoxLeft,right:m.actualBoundingBoxRight,ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent};};
  const plan=planAdaptivePdfParagraph({target,sourceScopes:supports.map(up),page,area:[1,1,w-1,h-1],nominalSize,minSize:finite(minimumSize)?Math.min(nominalSize,minimumSize):Math.min(nominalSize,8),maxCharsPerLine:target.length,measure,baseStyle,styles,isVacant:q=>actualVacant(q,true),targetInkVacant:q=>actualVacant(q),current,memoizedMeasurement:true,ordinaryActualInkVacancy:selectedAuthoredBacking,ordinaryStartTop:finite(startY)?h-startY:null});
  if(!plan?.complete||plan.lines.map(l=>l.text).join('')!==target||!current())return null;
  const runs=plan.lines.flatMap(l=>l.runs.map(r=>({r,x:l.x+r.advance,y:h-l.y,size:l.size}))),colors=[...new Set(runs.filter(q=>q.r.text.trim()).map(q=>q.r.ink))],out=clearedHost.slice();
  if(!colors.length)return null;
  const inkCoverage=includeTargetProof===true?new Uint8Array(w*h):null;let count=0,x0=w,y0=h,x1=0,y1=0;
  // The coverage mask is monochrome independent of authored ink. Draw
  // each exact color role once; its actual alpha is then composited using
  // the authoritative RGB. This avoids reverse-engineering platform RGB
  // quantization or comparing target pixels with a prior renderer.
  for(const ink of colors){
   const rgb=ink.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/iu)?.slice(1).map(x=>parseInt(x,16));
   if(!rgb||!rgb.some(v=>v<255)||!current())return null;
   g.clearRect(0,0,w,h);g.fillStyle='#000000';g.textAlign='left';g.textBaseline='alphabetic';
   const roleRuns=runs.filter(q=>q.r.ink===ink&&q.r.text.trim());for(const {r,x,y,size} of roleRuns){g.font=font(size,r);g.fillText(r.text,x,y);}
   const coverage=g.getImageData(0,0,w,h).data;
   for(const {r,x,y,size} of roleRuns){const m=measure(r.text,size,r),l=Math.max(0,Math.floor(x-m.left)-1),t=Math.max(0,Math.floor(y-m.ascent)-1),rr=Math.min(w,Math.ceil(x+m.right)+1),b=Math.min(h,Math.ceil(y+m.descent)+1);let inked=false;
    for(let yy=t;yy<b&&!inked;yy++)for(let xx=l;xx<rr;xx++)if(coverage[(yy*w+xx)*4+3]){inked=true;break;}
    if(!inked)return null;
   }
   for(let k=0;k<coverage.length;k+=4){const alpha=coverage[k+3];if(!alpha)continue;const x=k/4%w,y=Math.floor(k/4/w);
    if(x<1||y<1||x>=w-1||y>=h-1||!targetWritable(x,y,k))return null;
    for(let c=0;c<3;c++)out[k+c]=Math.round((rgb[c]*alpha+out[k+c]*(255-alpha))/255);
    if(inkCoverage)inkCoverage[k/4]=1;count++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);
   }
  }
  return count>=8&&current()?{pixels:out,count,box:[x0,y0,x1,y1],lines:plan.lines.map(l=>l.text),size:plan.size,sourceLineCount:plan.sourceLineCount,targetLineCount:plan.targetLineCount,...(inkCoverage?{targetProof:{plan,ink:inkCoverage}}:{})}:null;
 }catch{return null;}
}
