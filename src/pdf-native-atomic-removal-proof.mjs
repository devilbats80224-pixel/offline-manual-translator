// Host-only independent proof for default font-face subpixel removal.
// The source visibility derivatives are independently reopened by the host;
// this pure comparison never grants target paint outside the original scopes.
import {pdfVectorMarks} from './pdf-style.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
export function atomicSourceProtectedGeometry(raw,selected,list,view,OPS,{fillGeometry=false,records=false}={}){
 try{
  const native=[];
  for(const [i,r] of raw.items.entries()){
   if(selected.has(i)||typeof r.str!=='string'||!r.str.trim())continue;
   const t=r.transform;if(!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[0]<=0||t[3]<=0||Math.abs(t[1])>1e-6||Math.abs(t[2])>1e-6)return null;
   const q=[t[4],t[5]-r.height*.22,t[4]+r.width,t[5]+r.height*.88];if(!valid(q))return null;native.push(records?{kind:"native",index:i,scope:q}:q);
  }
  const white=new Set(pdfVectorMarks(list,OPS).filter(r=>r.ink==='#ffffff'&&same(r.box,view)).map(r=>r.pathIndex));
  const stack=[],vector=[];let m=[1,0,0,1,0,0],width=1,miter=10;
  for(const [i,k] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(k===OPS.save){stack.push({m:m.slice(),width,miter});continue;}
   if(k===OPS.restore){const v=stack.pop();if(!v)return null;({m,width,miter}=v);continue;}
   if(k===OPS.transform){if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))return null;const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];continue;}
   if(k===OPS.setLineWidth){if(!Number.isFinite(a?.[0])||a[0]<0)return null;width=a[0];continue;}
   if(k===OPS.setMiterLimit){if(!Number.isFinite(a?.[0])||a[0]<1||a[0]>100)return null;miter=a[0];continue;}
   if(k!==OPS.constructPath||white.has(i))continue;
   const bounds=a?.[2];if(!bounds||bounds.length!==4||!Array.from(bounds).every(Number.isFinite))return null;
   const [L,B,R,T]=bounds,pts=[[L,B],[L,T],[R,B],[R,T]].map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]);
   // A pure fill has no stroked outline, miter or line-width expansion.
   // Keep the existing one-point conservative raster fringe, and the
   // original stroke/mixed/unknown behavior for legacy callers.
   const draw=a?.[0],pureFill=fillGeometry===true&&Number.isSafeInteger(draw)&&(draw===OPS.fill||draw===OPS.eoFill);
   const pad=pureFill?1:Math.max(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]))*width*Math.max(2,miter)+1;
   const q=[Math.min(...pts.map(p=>p[0]))-pad,Math.min(...pts.map(p=>p[1]))-pad,Math.max(...pts.map(p=>p[0]))+pad,Math.max(...pts.map(p=>p[1]))+pad];if(!valid(q))return null;vector.push(records?{kind:"vector",index:i,scope:q}:q);
  }
  return stack.length?null:[...native,...vector];
 }catch{return null;}
}
// This source-only heading candidate preserves its original rectangular
// underline as foreign/protected paint. It merely permits the later actual
// measured selected-source delta to resolve conservative geometric overlap.
// No path is removed, no other raster/vector overlap is admitted.
export function retainedHeadingProtectedOverlap({sourceScope,baseline,height,protectedRecords,raster,list,OPS}={}){
 try{
  if(!valid(sourceScope)||!Number.isFinite(baseline)||!Number.isFinite(height)||height<=0||!Array.isArray(protectedRecords)||!Array.isArray(raster)||!list||!OPS)return false;
  const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
  if(raster.some(q=>!valid(q)||overlap(q,sourceScope)))return false;
  const crossed=protectedRecords.filter(r=>valid(r.scope)&&overlap(r.scope,sourceScope));
  if(protectedRecords.some(r=>!valid(r.scope))||crossed.some(r=>!['native','vector'].includes(r.kind)))return false;
  const vectors=crossed.filter(r=>r.kind==='vector');if(vectors.length!==1)return false;
  const rec=vectors[0],op=list.argsArray?.[rec.index],bounds=Array.from(op?.[2]??[]),path=Array.from(op?.[1]?.[0]??[]);
  if(list.fnArray?.[rec.index]!==OPS.constructPath||!(op?.[0]===OPS.fill||Number.isSafeInteger(OPS.eoFill)&&op?.[0]===OPS.eoFill)||op?.[1]?.length!==1||!valid(bounds)||path.length!==13||!path.every(Number.isFinite)||path[0]!==0||path[3]!==1||path[6]!==1||path[9]!==1||path[12]!==4)return false;
  const corners=[[path[1],path[2]],[path[4],path[5]],[path[7],path[8]],[path[10],path[11]]],want=[[bounds[0],bounds[1]],[bounds[2],bounds[1]],[bounds[2],bounds[3]],[bounds[0],bounds[3]]];
  if(corners.some(q=>!want.some(v=>same(q,v)))||new Set(corners.map(q=>JSON.stringify(q))).size!==4||corners.some((q,i)=>{const r=corners[(i+1)%4];return (q[0]===r[0])===(q[1]===r[1]);}))return false;
  // Same exact existing one-point fill fringe; no transformed or guessed
  // bounds. The line may end before or beyond the text: the complete
  // original vector remains independently protected, never clipped or
  // removed. No right-edge tolerance is used to authorize paint.
  if(!same(rec.scope,[bounds[0]-1,bounds[1]-1,bounds[2]+1,bounds[3]+1])||Math.abs(bounds[0]-sourceScope[0])>.05||
   bounds[3]-bounds[1]>height*.14||bounds[1]<baseline-height*.31||bounds[3]>baseline-height*.06)return false;
  // Native neighbor envelope may graze the lower edge only; all its
  // original pixels remain independently protected in measured readback.
  return crossed.filter(r=>r.kind==='native').every(r=>r.scope[1]<sourceScope[1]&&r.scope[3]<=baseline);
 }catch{return false;}
}
const eq=(a,b,k)=>a[k]===b[k]&&a[k+1]===b[k+1]&&a[k+2]===b[k+2]&&a[k+3]===b[k+3];
const hi=(p,k)=>Math.max(p[k],p[k+1],p[k+2]),lo=(p,k)=>Math.min(p[k],p[k+1],p[k+2]);
const has=([l,t,r,b],x,y)=>x>=l&&x<r&&y>=t&&y<b;
export function proveAtomicDefaultSourceRemoval({original:a,clean:b,candidate:c,isolated,scopes,protectedSource,allowFringe}={}){
 try{
  if(!a||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.w*a.h>2_000_000||!Array.isArray(scopes)||scopes.length<2||scopes.length>12||!Array.isArray(isolated)||isolated.length!==scopes.length||!Array.isArray(protectedSource)||typeof allowFringe!=='boolean')return null;
  const all=[a,b,c,...isolated];if(all.some(r=>!r||r.w!==a.w||r.h!==a.h||!(r.pixels instanceof Uint8ClampedArray)||r.pixels.length!==a.w*a.h*4))return null;
  const project=q=>{if(!valid(q))throw Error();const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>a.point(...p));return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];};
  const regions=scopes.map(project),protectedRegions=protectedSource.map(project);if([...regions,...protectedRegions].some(q=>!valid(q)||!q.every(Number.isSafeInteger))||regions.some(([l,t,r,b])=>l<0||t<0||r>a.w||b>a.h))return null;
  // Each independent render must use the exact same viewport projection.
  for(const r of all)for(const q of [...scopes,...protectedSource])for(const p of [[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]])if(!same(r.point(...p),a.point(...p)))return null;
  const old=a.pixels,clean=b.pixels,final=c.pixels,ip=isolated.map(r=>r.pixels);
  const fringe=regions.map(()=>0),removed=regions.map(()=>0),added=regions.map(()=>0),omitted=regions.map(()=>0),written=regions.map(()=>0),changed=regions.map(()=>0);let sourceChroma=0;
  for(let k=0;k<old.length;k+=4){
   const oc=!eq(old,clean,k),cf=!eq(clean,final,k),of=!eq(old,final,k),iso=ip.flatMap((p,i)=>eq(old,p,k)?[]:[i]);if(!oc&&!cf&&!of&&!iso.length)continue;
   const x=k/4%a.w,y=Math.floor(k/4/a.w),owners=regions.flatMap((r,i)=>has(r,x,y)?[i]:[]);
   if(owners.length>1||old[k+3]!==255||clean[k+3]!==255||final[k+3]!==255)return null;
   if(oc){
    if(iso.length!==1||!eq(ip[iso[0]],clean,k)||hi(clean,k)-lo(clean,k)>2||lo(clean,k)<244||[0,1,2].some(j=>old[k+j]>clean[k+j]))return null;
    if(hi(old,k)-lo(old,k)>2)sourceChroma++;
    if(!owners.length){const i=iso[0],r=regions[i];if(!allowFringe||x!==r[0]-1||y<r[1]||y>=r[3]||cf||protectedRegions.some(q=>has(q,x,y)))return null;fringe[i]++;continue;}
    if(owners[0]!==iso[0])return null;
    omitted[owners[0]]++;if(hi(old,k)<128)removed[owners[0]]++;
   }else if(iso.length)return null;
   if(!owners.length)return null;
   const i=owners[0];if(of)changed[i]++;
   if(cf){
    if(hi(clean,k)-lo(clean,k)>2||lo(clean,k)<244||hi(final,k)-lo(final,k)>2||[0,1,2].some(j=>clean[k+j]<final[k+j]))return null;
    written[i]++;if(hi(final,k)<128)added[i]++;
   }
  }
  if(regions.some((_,i)=>removed[i]<8||added[i]<8||omitted[i]<20||written[i]<20||changed[i]<20))return null;
  return {fringe,sourceChroma,unexplainedExterior:0};
 }catch{return null;}
}

// A source-only style classifier. It never grants removal or paint: exact
// selected source show binding and the independent visible/original/clean
// proof must remain separate. The closed form is a black rectangular fill
// immediately following its source text block, not a line-width stroke,
// highlight, arbitrary nearby mark, or full-page fill.
export function proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows,view}={}){
 try{
  if(!list||!Array.isArray(list.fnArray)||!Array.isArray(list.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000||
    !Array.isArray(trace?.out)||!Array.isArray(selectedShows)||!selectedShows.length||new Set(selectedShows).size!==selectedShows.length||!selectedShows.every(n=>Number.isSafeInteger(n)&&n>=0&&n<list.fnArray.length)||!valid(view))return null;
  const selected=new Set(selectedShows),identity=[1,0,0,1,0,0],stack=[],marks=[],seenShows=new Set(),seenPaths=new Set();
  let m=identity,black=true,stableGraphics=true,lastBegin=-1,lastEnd=-1,chainEnd=-1;
  const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=.05;
  const inside=(q,v)=>q[0]>=v[0]&&q[1]>=v[1]&&q[2]<=v[2]&&q[3]<=v[3];
  const exactRect=a=>{
   if(a?.[0]!==OPS.fill||!Array.isArray(a[1])||a[1].length!==1)return null;
   const path=Array.from(a[1][0]??[]),bounds=Array.from(a[2]??[]);
   if(path.length!==13||!path.every(Number.isFinite)||!valid(bounds)||path[0]!==0||path[3]!==1||path[6]!==1||path[9]!==1||path[12]!==4)return null;
   const corners=[[path[1],path[2]],[path[4],path[5]],[path[7],path[8]],[path[10],path[11]]],want=[[bounds[0],bounds[1]],[bounds[2],bounds[1]],[bounds[2],bounds[3]],[bounds[0],bounds[3]]];
   if(corners.some(q=>!want.some(v=>same(q,v)))||new Set(corners.map(q=>JSON.stringify(q))).size!==4||corners.some((q,i)=>{const r=corners[(i+1)%4];return (q[0]===r[0])===(q[1]===r[1]);}))return null;
   return inside(bounds,view)?bounds:null;
  };
  for(const [i,k] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(k===OPS.save){stack.push({m,black,stableGraphics});chainEnd=-1;continue;}
   if(k===OPS.restore){const prev=stack.pop();if(!prev)return null;({m,black,stableGraphics}=prev);chainEnd=-1;continue;}
   if(k===OPS.transform){if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))return null;const [s,b,c,d,e,f]=m,[g,h,j,l,x,y]=a;m=[s*g+c*h,b*g+d*h,s*j+c*l,b*j+d*l,s*x+c*y+e,b*x+d*y+f];chainEnd=-1;continue;}
   if(k===OPS.setFillRGBColor||k===OPS.setFillGray){black=a?.[0]==='#000000'||k===OPS.setFillGray&&a?.length===1&&a[0]===0;chainEnd=-1;continue;}
   if([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace].some(v=>Number.isSafeInteger(v)&&v===k)){black=false;chainEnd=-1;continue;}
   if([OPS.setGState,OPS.clip,OPS.eoClip,OPS.paintFormXObjectBegin,OPS.paintFormXObjectEnd].some(v=>Number.isSafeInteger(v)&&v===k)){stableGraphics=false;chainEnd=-1;continue;}
   if(k===OPS.beginText){lastBegin=i;lastEnd=-1;chainEnd=-1;continue;}
   if(k===OPS.endText){lastEnd=i;chainEnd=i;continue;}
   if(k!==OPS.constructPath||chainEnd!==i-1){chainEnd=-1;continue;}
   chainEnd=i;const bounds=exactRect(a);if(!bounds||!black||!stableGraphics||!same(m,identity)||lastBegin<0||lastEnd<=lastBegin){chainEnd=-1;continue;}
   const exactShow=q=>{
    if(!q?.eligible||!Number.isSafeInteger(q.i)||q.i<=lastBegin||q.i>=lastEnd||list.fnArray[q.i]!==OPS.showText||typeof q.text!=='string'||!q.text||!valid(q.bounds))return false;
    const glyphs=list.argsArray[q.i]?.[0];return Array.isArray(glyphs)&&!glyphs.some(g=>typeof g!=='number'&&typeof g?.unicode!=='string')&&glyphs.filter(g=>typeof g!=='number').map(g=>g.unicode).join('')===q.text;
   };
   // An exact isolated ordinary space can connect two selected shows.
   // Its raw operator and advance stay unchanged in the omission; no
   // foreign visible glyph may enter the decoration union.
   const blank=q=>q.text===' '&&list.argsArray[q.i]?.[0]?.filter(v=>typeof v!=='number').length===1&&list.argsArray[q.i][0].some(v=>v?.unicode===' '&&v.isSpace===true);
   const candidates=[];
   for(let a=0;a<trace.out.length;a++){
    const first=trace.out[a];if(!exactShow(first)||!first.text.trim()||!near(bounds[0],first.bounds[0]))continue;
    const [l,b,r,t]=first.bounds,h=(t-b)/1.1,baseline=b+.22*h;
    if(!Number.isFinite(h)||h<=0||bounds[3]-bounds[1]>h*.14||bounds[1]<baseline-h*.31||bounds[3]>baseline-h*.06)continue;
    const group=[];
    for(let j=a;j<Math.min(a+24,trace.out.length);j++){
     const q=trace.out[j],prior=group.at(-1);
     // Entire consecutive renderer shows, including actual intervening
     // spaces, on the same exact authored baseline and height. No partial
     // glyph matching, skipped runs, arbitrary nearby path or union gap.
     if(!exactShow(q)||!near(q.bounds[1],b)||!near(q.bounds[3],t)||prior&&(!near(prior.bounds[2],q.bounds[0])||q.i<=prior.i)||q.bounds[2]>bounds[2]+.05)break;
     group.push(q);
     if(near(q.bounds[2],bounds[2])){if(q.text.trim())candidates.push(group.slice());break;}
    }
   }
   if(candidates.length!==1||candidates[0].some(q=>!selected.has(q.i)&&!blank(q)||seenShows.has(q.i))||seenPaths.has(i))continue;
   const group=candidates[0],indices=group.map(q=>q.i),selectedIndices=group.filter(q=>selected.has(q.i)).map(q=>q.i),sourceSpanSHA=boundedSourceSHA256(group.map(q=>q.text).join(''));if(!sourceSpanSHA||!selectedIndices.length)return null;
   indices.forEach(i=>seenShows.add(i));seenPaths.add(i);marks.push(Object.freeze({pathIndex:i,showIndex:indices[0],...(indices.length>1?{showIndices:Object.freeze(indices)}:{}),...(selectedIndices.length!==indices.length?{selectedShowIndices:Object.freeze(selectedIndices)}:{}),sourceSpanSHA,bounds:Object.freeze(bounds),ink:'#000000',sourceOnly:true,paintAuthority:false}));
  }
  return stack.length?null:Object.freeze(marks);
 }catch{return null;}
}
