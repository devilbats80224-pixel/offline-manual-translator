import {appendScopedPageCarriers,paintScopedPageCjkCandidate} from './pdf-native-chinese-carrier.mjs';
import {readScopedNativePlan} from './pdf-native-scoped-literals.mjs';
import {prepareSourceBoundPageOmission} from './pdf-native-scoped-omission.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const flat=s=>s.normalize('NFC').replace(/\s/gu,'');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function read(open,source,pageNumber,createCanvas,scales,signal){
 let loading;
 try{
  loading=open(new Uint8Array(source));const doc=await loading.promise,page=await doc.getPage(pageNumber);
  if(signal?.aborted||doc.numPages>24||page.rotate)return null;
  const items=(await page.getTextContent()).items.filter(r=>typeof r.str==='string'&&flat(r.str)).map(r=>[r.str,r.transform,r.width,r.height]);
  const renders=[];
  for(const scale of scales){
   if(signal?.aborted)return null;
   const vp=page.getViewport({scale}),w=Math.ceil(vp.width),h=Math.ceil(vp.height);
   if(!(w>0&&h>0&&Number.isSafeInteger(w*h*4)))return null;
   const canvas=createCanvas(w,h);
   try{
    await page.render({canvas,viewport:vp,background:'white'}).promise;
    const pixels=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    renders.push({w,h,pixels,point:(x,y)=>vp.convertToViewportPoint(x,y)});
   }finally{canvas.width=canvas.height=1;}
  }
  return {itemString:flat(items.map(r=>r[0]).join('')),items,renders,pages:doc.numPages,view:page.view};
 }finally{if(loading)await loading.destroy().catch(()=>{});}
}
function sameFrames(a,b){
 return a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length&&a.pixels.every((v,i)=>v===b.pixels[i]);
}
function scopedDelta(a,b,scopes,{blankOnly=false}={}){
 if(a.w!==b.w||a.h!==b.h)return null;
 const rasterScopes=scopes.map(scope=>[...a.point(scope[0],scope[3]),...a.point(scope[2],scope[1])]);
 const counts=scopes.map(()=>0);
 for(let i=0;i<a.pixels.length;i+=4){
  if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2]&&a.pixels[i+3]===b.pixels[i+3])continue;
  if(blankOnly&&Math.min(a.pixels[i],a.pixels[i+1],a.pixels[i+2])<244)return null;
  const p=i/4,u=p%a.w,v=Math.floor(p/a.w);
  const arrived=[];
  for(const [j,[x,y,X,Y]] of rasterScopes.entries()){
   if(u>=Math.floor(x)&&v>=Math.floor(y)&&u<Math.ceil(X)&&v<Math.ceil(Y))arrived.push(j);
  }
  if(!arrived.length)return null;
  if(arrived.length===1)counts[arrived[0]]++;
 }
 return counts.every(count=>count>=20)?counts:null;
}

// On white-paper captions, preserve any source graphic that survived the
// proven native omission. Choose the first blank strip aligned to that
// original baseline; the independent final pixel guard still has veto.
export function blankCaptionStart(frame,{x,y,size,scope}={}){
 const [left,top]=frame.point(x,y+size*.97+.33),[right,bottom]=frame.point(Math.min(scope[2],x+34),y-size*.27-.33);
 let occupied=-1;
 for(let col=Math.floor(left);col<Math.ceil(right);col++){
  for(let row=Math.floor(top);row<Math.ceil(bottom);row++){
   if(col<0||row<0||col>=frame.w||row>=frame.h)return null;
   const i=(row*frame.w+col)*4;
   if(Math.min(frame.pixels[i],frame.pixels[i+1],frame.pixels[i+2])<244){occupied=col;break;}
  }
 }
 if(occupied<0)return x;
 const scale=frame.point(x+1,y)[0]-frame.point(x,y)[0];
 return x+(occupied+2-left)/scale;
}

// Choose a small baseline adjustment before embedding a row if real
// rasterized foreground would touch unrelated retained ink. The final PDF
// must still independently satisfy the original strict blank-underlay proof.
export function quietMaterialTile(frames,createCanvas,tile,scope,width,height){
 for(const frame of frames){
  const [x,y]=frame.point(scope[0],scope[3]),[right,bottom]=frame.point(scope[0]+width,scope[3]-height);
  const left=Math.floor(x),top=Math.floor(y),w=Math.ceil(right)-left,h=Math.ceil(bottom)-top;
  if(w<1||h<1||left<0||top<0||left+w>frame.w||top+h>frame.h||!Number.isSafeInteger(w*h*4))return false;
  const mask=createCanvas(w,h);
  try{
   const g=mask.getContext('2d',{willReadFrequently:true});
   g.drawImage(tile,x-left,y-top,right-x,bottom-y);
   const data=g.getImageData(0,0,w,h).data;
   for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    if(data[(v*w+u)*4+3]<2)continue;
    // A one-pixel raster halo protects against the slightly different
    // sample footprints of Canvas and independent PDF.js image decoding.
    for(let yy=Math.max(0,v+top-1);yy<=Math.min(frame.h-1,v+top+1);yy++)
     for(let xx=Math.max(0,u+left-1);xx<=Math.min(frame.w-1,u+left+1);xx++){
      const source=(yy*frame.w+xx)*4;
      if(Math.min(frame.pixels[source],frame.pixels[source+1],frame.pixels[source+2])<244)return false;
     }
   }
  }finally{mask.width=mask.height=1;}
 }
 return true;
}

export async function prepareScopedNativeReplacement({kind,original,localized,scope,placement,...args}={}){
 const result=await prepareScopedNativePageReplacement({...args,targets:[{kind,original,localized,scope,placement}]});
 return result?{bytes:result.bytes,binding:{...result.binding,literals:result.binding.literals[0],
  changes:result.binding.changes.map(r=>({scale:r.scale,removed:r.removed[0],written:r.written[0],finalDelta:r.finalDelta[0]}))}}:null;
}

export async function prepareScopedNativePageReplacement({source,sourceSha,targets,pageNumber,open,OPS,createCanvas,signal,onStage}={}){
 if(!Array.isArray(targets)||!targets.length||targets.length>4||typeof createCanvas!=='function'||signal?.aborted)return null;
 try{
  onStage?.('typed-reading');
  const typed=targets.map(t=>readScopedNativePlan({kind:t?.kind,source:t?.original,localized:t?.localized}));
  if(typed.some(t=>!t))return null;
  const sealed=new Uint8Array(source),scopes=targets.map(t=>t.scope?.slice());
  onStage?.('source-omission');
  const omission=await prepareSourceBoundPageOmission({source:sealed,sourceSha,open,OPS,pageNumber,
   targets:typed.map((t,i)=>({scope:scopes[i],original:t.original}))});
  if(!omission||signal?.aborted)return null;
  const scales=[1,1.5],readPage=b=>read(open,b,pageNumber,createCanvas,scales,signal);
  onStage?.('omission-raster');
  const o=await readPage(omission.bytes);if(!o||signal?.aborted)return null;
  const a=await readPage(sealed);if(!a||a.pages!==o.pages||!same(a.view,o.view)||signal?.aborted)return null;
  const removedAtScale=scales.map((_,i)=>scopedDelta(a.renders[i],o.renders[i],scopes));
  if(removedAtScale.some(r=>!r))return null;
  const variants=typed.some(t=>t.kind==='material')?[[0,0],[1.05,-1.05],[1.05,1.05],[2.1,-.55]]:[[0,0]];
  materialFit:for(const [dx,dy] of variants){
  if(signal?.aborted)return null;
  const rows=typed.map((t,i)=>{
   const placement=targets[i].placement,caption=t.kind==='caption',damp=caption&&t.literals.grit&&!t.literals.volume;
   return {box:scopes[i],localized:t.target,placement:caption?placement:{...placement,x:placement.x+dx,y:placement.y+dy},createCanvas,
    ...(caption?{openPaper:geometry=>{const starts=o.renders.map(frame=>blankCaptionStart(frame,geometry));return starts.every(Number.isFinite)?Math.max(...starts):null;},...(damp?{allowCondensedCaption:true,quietPaper:(...args)=>quietMaterialTile(o.renders,createCanvas,...args)}:{})}:
     {quietPaper:(...args)=>quietMaterialTile(o.renders,createCanvas,...args)})};
  });
  onStage?.('visible-paint');
  const visible=await paintScopedPageCjkCandidate({rows,pageNumber,omissionPdf:omission.bytes,omissionSha:omission.binding.sha});
  if(!visible)continue materialFit;
  if(signal?.aborted)return null;
  onStage?.('search-layer');
  const final=await appendScopedPageCarriers({rows:visible.rows,pageNumber,visiblePdf:visible.visiblePdf,visibleSha:await hash(visible.visiblePdf)});
  if(!final||signal?.aborted)return null;
  // Compare the four independent opens once per page, never patched rows
  // validated against a previous row's synthetic output.
  onStage?.('independent-reopen');
  const v=await readPage(visible.visiblePdf),f=await readPage(final);
  if(!a||!o||!v||!f||signal?.aborted||
    [o,v,f].some(r=>r.pages!==a.pages||!same(r.view,a.view))||!same(o.items,v.items))return null;
  onStage?.('native-readback');
  const rest=[],added=scopes.map(()=>[]);
  let next=0;
  for(const item of f.items){
   if(next<o.items.length&&same(item,o.items[next]))next++;
   else rest.push(item);
  }
  if(next!==o.items.length)return null;
  for(const [text,tr,w,h] of rest){
   const owners=scopes.flatMap((scope,i)=>tr[4]>=scope[0]&&tr[4]+w<=scope[2]+.2&&
     tr[5]-h*.2>=scope[1]&&tr[5]+h*.9<=scope[3]?[i]:[]);
   if(owners.length!==1)return null;
   added[owners[0]].push({text,y:tr[5],x:tr[4]});
  }
  for(const [i,entries] of added.entries()){
   entries.sort((a,b)=>Math.abs(a.y-b.y)<.1?a.x-b.x:b.y-a.y);
   if(flat(entries.map(row=>row.text).join(''))!==flat(typed[i].target))return null;
  }
  onStage?.('pixel-proof');
  const changes=[];
  for(let i=0;i<scales.length;i++){
   const removed=removedAtScale[i],written=scopedDelta(o.renders[i],v.renders[i],scopes,{blankOnly:true}),
    finalDelta=scopedDelta(a.renders[i],f.renders[i],scopes);
   if(!finalDelta||!sameFrames(v.renders[i],f.renders[i]))return null;
   if(!written)continue materialFit;
   changes.push({scale:scales[i],removed,written,finalDelta});
  }
  return {bytes:final,binding:{...omission.binding,sha:await hash(final),changes,literals:typed.map(t=>t.literals)}};
  }
  return null;
 }catch{return null;}
}
