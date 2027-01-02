import {pdfVectorMarks} from './pdf-style.mjs';
import {quantizedOrdinaryAuthoredInk} from './ordinary-selected-source-delta.mjs';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3],overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const same=(a,b)=>a?.length===b?.length&&Array.from(a).every((v,i)=>v===b[i]),codeText=a=>a?.filter(g=>typeof g!=='number').map(g=>g?.unicode).join('');
const codePattern=/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u;
const occurrences=(s,code)=>[...s.matchAll(new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','gu'))];
function showColors(list,OPS){
 const colors=new Map(),stack=[];let ink=null;
 for(let i=0;i<list.fnArray.length;i++){const op=list.fnArray[i],a=list.argsArray[i];if(op===OPS.save)stack.push(ink);else if(op===OPS.restore)ink=stack.pop()??null;else if(op===OPS.setFillRGBColor||op===OPS.setFillGray)ink=a?.[0];else if([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace].some(k=>Number.isSafeInteger(k)&&op===k))ink=null;else if(op===OPS.showText)colors.set(i,ink);}
 return colors;
}
const samePath=(a,b)=>a?.[0]===b?.[0]&&a?.[1]?.length===1&&b?.[1]?.length===1&&same(a[1][0],b[1][0])&&same(a[2],b[2]);
// A source-only decoration, not a link: exact selected source SHOW, unique
// printed code in source and target, same authored fill and measured
// underline inside the source glyph descent. Genuine annotations remain
// protected by their existing separate authority; never invent a URI.
export function bindOrdinarySelectedProductUnderlines({list,OPS,trace,selectedShows,source,target,annotations,native}={}){
 try{
  if(!Array.isArray(selectedShows)||!Array.isArray(trace?.out)||!Array.isArray(annotations)||!Array.isArray(native)||typeof source!=='string'||typeof target!=='string')return null;
  const marks=pdfVectorMarks(list,OPS),colors=showColors(list,OPS),out=[];
  for(const id of selectedShows){const r=trace.out.find(x=>x.i===id),code=r?.text;if(!r?.eligible||!codePattern.test(code??'')||!rect(r.bounds)||list.fnArray[id]!==OPS.showText||codeText(list.argsArray[id]?.[0])!==code)continue;
   const ink=colors.get(id);if(!/^#[0-9a-f]{6}$/iu.test(ink??''))continue;
   const [R,G,B]=ink.slice(1).match(/../gu).map(v=>parseInt(v,16));if(!(B>R&&B>G))continue;
   const [l,b,rr,t]=r.bounds,h=(t-b)/1.1,baseline=b+.22*h;
   const choices=marks.filter(m=>m.ink===ink&&list.argsArray[m.pathIndex]?.[0]===OPS.fill&&rect(m.box)&&m.box[1]>=b&&m.box[3]<baseline&&Math.abs(m.box[0]-l)<=m.box[3]-m.box[1]&&Math.abs(m.box[2]-rr)<=m.box[3]-m.box[1]);
   if(!choices.length)continue;
   const src=occurrences(source,code),dst=occurrences(target,code);if(choices.length!==1||src.length!==1||dst.length!==1)return null;
   const mark=choices[0];if(annotations.some(a=>rect(a.rect)&&(overlap(a.rect,mark.box)||overlap(a.rect,r.bounds))))return null;
   if(out.some(q=>q.index===mark.pathIndex||q.code===code))return null;
   // A neighboring conservative vector halo may touch an authored mark.
   // Admit only its independently exact disjoint path, never a generic
   // unknown vector or overlapping actual path.
   for(const v of native.filter(v=>v.kind==='vector'&&v.index!==mark.pathIndex&&overlap(v.scope,mark.box))){const other=marks.filter(m=>m.pathIndex===v.index);if(other.length!==1||overlap(other[0].box,mark.box))return null;}
   const thickness=(mark.box[3]-mark.box[1])/h,offset=(baseline-mark.box[3])/h,start=dst[0].index;
   out.push(Object.freeze({index:mark.pathIndex,show:id,code,ink,sourceBox:Object.freeze(mark.box.slice()),signature:list.argsArray[mark.pathIndex],style:Object.freeze({start,end:start+code.length,ink,underlineOffset:offset,underlineThickness:thickness})}));
  }
  return Object.freeze(out);
 }catch{return null;}
}
export function bindOrdinarySelectedProductUnderlineDisplay(binding,list,OPS,selected){
 try{const colors=showColors(list,OPS),shows=selected.filter(i=>list.fnArray[i]===OPS.showText&&codeText(list.argsArray[i]?.[0])===binding.code&&colors.get(i)===binding.ink);if(shows.length!==1)return null;
  const marks=pdfVectorMarks(list,OPS).filter(m=>m.ink===binding.ink&&same(m.box,binding.sourceBox)&&samePath(list.argsArray[m.pathIndex],binding.signature));return marks.length===1?marks[0].pathIndex:null;
 }catch{return null;}
}
export function mergeOrdinarySelectedProductUnderlineStyles(styles,base,bindings){
 const out=styles.map(x=>({...x}));for(const binding of bindings){const s=binding.style,hits=out.filter(x=>x.start<s.end&&x.end>s.start);if(hits.length>1)return null;let traits=base;
  if(hits.length){const h=hits[0];if(h.start>s.start||h.end<s.end)return null;traits=h;out.splice(out.indexOf(h),1);if(h.start<s.start)out.push({...h,end:s.start});if(h.end>s.end)out.push({...h,start:s.end});}
  out.push({...traits,...s,bold:!!traits.bold,italic:!!traits.italic});
 }return out.sort((a,b)=>a.start-b.start);
}
// At the fractional endpoint of a horizontal authored rectangle, independent
// source and opaque-white backing raster contributions can each be rounded
// before they are combined. Prove that exact discrete result with one common
// real coverage, not a per-channel numerical tolerance. The normal interior
// ink test remains the original single-rounding proof.
function quantizedSeparateWhiteAuthoredInk(p,ink){
 if(p[3]!==255||p.slice(0,3).every(v=>v===255))return false;
 for(let back=0;back<=255;back++){
  const parts=ink.map((v,i)=>p[i]-back);if(parts.some((v,i)=>v<0||v>ink[i]))continue;
  let lo=Math.max(0,1-(back+.5)/255),hi=Math.min(1,1-(back-.5)/255);
  for(let i=0;i<3;i++){const v=ink[i];if(!v){if(parts[i]!==0){lo=1;hi=0;}continue;}lo=Math.max(lo,(parts[i]-.5)/v);hi=Math.min(hi,(parts[i]+.5)/v);}
  if(lo>hi)continue;
  if([lo,(lo+hi)/2,hi].some(a=>Math.round(255*(1-a))===back&&ink.every((v,i)=>Math.round(v*a)+back===p[i])))return true;
 }
 return false;
}
export function clearOrdinarySelectedProductUnderline({binding,original,prior,base,clean,width:w,height:h,L,T,project,projectExact,blocked,current}={}){
 try{if(!current()||![original,prior,base,clean].every(a=>a instanceof Uint8ClampedArray&&a.length===w*h*4))return null;
  const box=project(binding.sourceBox),[l,t,r,b]=box.map((v,i)=>v-(i%2?T:L)),color=binding.ink.slice(1).match(/../gu).map(v=>parseInt(v,16)),white=[255,255,255,255],paper=binding.backdrop==='#ffff00'?[255,255,0,255]:white,offsets=[];
  if(l<0||t<0||r>w||b>h||l>=r||t>=b)return null;
  const exact=typeof projectExact==='function'?projectExact(binding.sourceBox):null,endpoints=rect(exact)&&same(box,exact.map((v,i)=>i<2?Math.floor(v):Math.ceil(v)))&&exact[2]-exact[0]>exact[3]-exact[1];
  const fractionalEndpoint=(x,y)=>endpoints&&x<exact[2]&&x+1>exact[0]&&y<exact[3]&&y+1>exact[1]&&(x<exact[0]||x+1>exact[2]);
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=(y*w+x)*4,old=original.subarray(k,k+4),after=clean.subarray(k,k+4);if(same(old,after))continue;
   if(blocked(L+x,T+y)||!same(old,prior.subarray(k,k+4))||!same(old,base.subarray(k,k+4))||!same(after,paper)||!quantizedOrdinaryAuthoredInk(old,after,color)&&!(paper===white&&fractionalEndpoint(L+x,T+y)&&quantizedSeparateWhiteAuthoredInk(old,color)))return null;offsets.push(k);}
  return offsets.length&&current()?Object.freeze({box:Object.freeze(box),offsets:Object.freeze(offsets),removed:offsets.length}):null;
 }catch{return null;}
}
