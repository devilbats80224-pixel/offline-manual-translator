// Exact Fo17 p1 two-tail worker candidate, separate from all generic native
// admissions. It requires the current canonical row identities and independent
// source, visible ink and searchable candidate proofs. Not a UI/Save grant.
import {prepareFo17PartialNativeOmission} from './pdf-native-fo17-partial-omission.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {paintDisplayNativeCjkCandidate,appendDisplayScopedPageCarriers} from './pdf-native-chinese-carrier.mjs';
const edition='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
const compact='鑽石研磨墊';
const specs=Object.freeze([
 Object.freeze({index:22,sourceSHA:'d92edc3df8c7038809fd922bcfc4a0cab2dc99a1494e1df8b8224048471d8305',targetSHA:'ba690112ba16d40b1255415fe2ce8f5f7e3845f38e6c3724484a2c9cd75b26a4',geometrySHA:'9deba091dd91ef34862c59b12840ab7fc4a9f1882f86d085690dc92d2e14c866',show:578,scope:Object.freeze([264.2171969482422,259.2601,366.8520000000004,272.4601]),x:265.3,y:261.9001}),
 Object.freeze({index:23,sourceSHA:'5698f4c336af4e3817bc7f133c3befdcfef3b5209997fcc0ee03cea4ac7bbf0a',targetSHA:'a7caa1855a99a2bd084e9fcc93ce35c43c9f8c6034af4f605460bc5c0fef25ae',geometrySHA:'77deac8bd37fa24d805306d2dc03b346c8d9eb74d47b99f9633d7a592d563f4a',show:607,scope:Object.freeze([130.8804061035156,244.8001,233.6328061035156,258.0001]),x:132,y:247.4401})
]);
const protectedScopes=Object.freeze([[190.2,259.2601,260.4480000000001,272.4601],[108,244.8001,127.0908,258.0001],[374.3952,259.2601,392.3472,272.4601]].map(Object.freeze));
const h=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof x==='string'?new TextEncoder().encode(x):x)),v=>v.toString(16).padStart(2,'0')).join('');
const keys=Object.freeze(['index','sourceSHA','targetSHA']),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const data=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d:null;};
function readRows(rows){
 try{
  if(!Array.isArray(rows)||Object.getPrototypeOf(rows)!==Array.prototype||data(rows,'length')?.value!==2||Reflect.ownKeys(rows).length!==3||Reflect.ownKeys(rows).some(k=>!['length','0','1'].includes(k)))return null;
  const refs=[],values=[];
  for(const [i,s] of specs.entries()){
   const r=data(rows,String(i))?.value;
   if(!r||Object.getPrototypeOf(r)!==Object.prototype||Reflect.ownKeys(r).length!==keys.length||Reflect.ownKeys(r).some(k=>!keys.includes(k)))return null;
   const v={};for(const k of keys){const p=data(r,k);if(!p||p.value!==s[k])return null;v[k]=p.value;}
   refs.push(r);values.push(Object.freeze(v));
  }
  return {refs:Object.freeze(refs),values:Object.freeze(values)};
 }catch{return null;}
}
function notAborted(signal){
 if(signal===undefined||signal===null)return true;
 try{if(signal instanceof AbortSignal)return Object.getOwnPropertyDescriptor(AbortSignal.prototype,'aborted').get.call(signal)===false;return Object.getPrototypeOf(signal)===Object.prototype&&data(signal,'aborted')?.value===false;}catch{return false;}
}
function projected(rect,vp,w,h){
 const a=vp.convertToViewportPoint(rect[0],rect[1]),b=vp.convertToViewportPoint(rect[2],rect[3]);
 const r=[Math.floor(Math.min(a[0],b[0])),Math.floor(Math.min(a[1],b[1])),Math.ceil(Math.max(a[0],b[0])),Math.ceil(Math.max(a[1],b[1]))];
 return r[0]>=0&&r[1]>=0&&r[2]<=w&&r[3]<=h&&r[2]>r[0]&&r[3]>r[1]?r:null;
}
async function readPage(open,source,createCanvas,signal,{bindSource=false,OPS}={}){
 let task;
 try{
  task=open(new Uint8Array(source));const doc=await task.promise,page=await doc.getPage(1);
  if(doc.numPages!==4||page.rotate!==0||!eq(page.view,[0,0,612,792])||!notAborted(signal))return null;
  const raw=await page.getTextContent(),items=raw.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>[i.str,i.transform,i.width,i.height]);
  if(bindSource){
   const section=(await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS})).section,list=await page.getOperatorList();
   for(const s of specs){
    const u=section.units[s.index];if(!u||u.orig!==u.text||await h(u.text)!==s.sourceSHA||await h(JSON.stringify(u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])))!==s.geometrySHA||list.fnArray[s.show]!==OPS.showText)return null;
    const inkIndex=list.fnArray.slice(0,s.show).lastIndexOf(OPS.setFillRGBColor),fontIndex=list.fnArray.slice(0,s.show).lastIndexOf(OPS.setFont),font=page.commonObjs.get(list.argsArray[fontIndex]?.[0]);
    if(list.argsArray[inkIndex]?.[0]!=='#000000'||!eq(pdfFontTraits(font),{bold:false,italic:false}))return null;
   }
  }
  const frames=[];
  for(const scale of [1,1.5]){
   if(!notAborted(signal))return null;
   const viewport=page.getViewport({scale}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height),canvas=createCanvas(w,h);
   try{
    const ctx=canvas.getContext('2d',{willReadFrequently:true});await page.render({canvas,canvasContext:ctx,viewport,background:'white'}).promise;
    const pixels=ctx.getImageData(0,0,w,h).data,owners=specs.map(s=>projected(s.scope,viewport,w,h)),protectedRects=protectedScopes.map(s=>projected(s,viewport,w,h));
    if(owners.some(x=>!x)||protectedRects.some(x=>!x)||pixels.length!==w*h*4)return null;
    frames.push({w,h,pixels,owners,protectedRects});
   }finally{canvas.width=canvas.height=1;}
  }
  return {items,frames};
 }finally{if(task)await task.destroy().catch(()=>{});}
}
const inside=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
function delta(before,after,{blankAfter=false,blankBefore=false}={}){
 if(before.w!==after.w||before.h!==after.h||!eq(before.owners,after.owners)||!eq(before.protectedRects,after.protectedRects))return null;
 const n=[0,0],dark=[0,0],{w,pixels:a,owners,protectedRects}=before,b=after.pixels;
 for(let at=0;at<a.length;at+=4){
  if(a[at]===b[at]&&a[at+1]===b[at+1]&&a[at+2]===b[at+2]&&a[at+3]===b[at+3])continue;
  const x=at/4%w,y=Math.floor(at/4/w),matches=owners.flatMap((r,i)=>inside(r,x,y)?[i]:[]);
  if(matches.length!==1||protectedRects.some(r=>inside(r,x,y))||blankAfter&&Math.min(b[at],b[at+1],b[at+2])<244||blankBefore&&(Math.min(a[at],a[at+1],a[at+2])<244||a[at+3]!==255||b[at+3]!==255))return null;
  n[matches[0]]++;if(blankBefore&&Math.min(b[at],b[at+1],b[at+2])<180)dark[matches[0]]++;
 }
 return n.every(v=>v>=20)&&(!blankBefore||dark.every(v=>v>=20))?n:null;
}
const samePixels=(a,b)=>a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length&&a.pixels.every((v,i)=>v===b.pixels[i]);
function exactSearchAdditions(clean,final,rows){
 const added=[];let next=0;
 for(const item of final){if(next<clean.length&&eq(item,clean[next]))next++;else added.push(item);}
 if(next!==clean.length||added.length!==2)return false;
 const owners=[];
 for(const [text,tr,w,h] of added){
  if(text!==compact||!Array.isArray(tr)||tr.length!==6||!tr.every(Number.isFinite)||!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return false;
  const match=rows.flatMap((r,i)=>{const {x,y,size}=r.placement,[L,B,R,T]=r.box;
   return tr[0]===Number(size.toFixed(5))&&tr[1]===0&&tr[2]===0&&tr[3]===Number(size.toFixed(5))&&Math.abs(tr[4]-x)<=1e-5&&Math.abs(tr[5]-y)<=1e-5&&tr[4]>=L&&tr[4]+w<=R&&tr[5]-.2*h>=B&&tr[5]+.9*h<=T?[i]:[];
  });
  if(match.length!==1||owners.includes(match[0]))return false;owners.push(match[0]);
 }
 return owners.length===2;
}
export async function prepareFo17CompactNativeCandidate({source,sourceSha,pageNumber,targets,open,OPS,createCanvas,signal}={}){
 try{
  const admitted=readRows(targets);
  if(!admitted||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||!source.length||source.length>8*1024*1024||sourceSha!==edition||pageNumber!==1||typeof open!=='function'||typeof createCanvas!=='function'||!OPS||!notAborted(signal))return null;
  const sealed=source.slice(),current=()=>{const now=readRows(targets);if(!now||!now.refs.every((x,i)=>x===admitted.refs[i])||!notAborted(signal)||source.length!==sealed.length)return false;for(let i=0;i<sealed.length;i++)if(source[i]!==sealed[i])return false;return true;};
  const check=async f=>{if(!current())throw Error('source scope changed');const v=await f();if(!current())throw Error('source scope changed');return v;};
  if(await check(()=>h(sealed))!==edition)return null;
  const original=await check(()=>readPage(open,sealed,createCanvas,signal,{bindSource:true,OPS}));if(!original)return null;
  const omitted=await check(()=>prepareFo17PartialNativeOmission({source:sealed,sourceSha,pageNumber,open,OPS,signal}));if(!omitted||omitted.binding.status!=='structural-omission-only')return null;
  const clean=await check(()=>readPage(open,omitted.bytes,createCanvas,signal));if(!clean)return null;
  const removed=original.frames.map((f,i)=>delta(f,clean.frames[i],{blankAfter:true}));if(removed.some(v=>!v))return null;
  // Existing host font/glyph-coverage measurement, actual geometry, transparent
  // foreground, no cover of protected original prefix or OR.
  const painted=await check(()=>paintDisplayNativeCjkCandidate({omissionPdf:omitted.bytes,omissionSha:omitted.binding.sourceOmissionSHA,pageNumber,displayRotation:0,rows:specs.map(s=>({box:s.scope.slice(),localized:compact,placement:{x:s.x,y:s.y,size:12},ink:'#000000',traits:{bold:false,italic:false},createCanvas})),signal}));
  if(!painted||painted.rows.length!==2||painted.rows.some((row,i)=>row.localized!==compact||!eq(row.box,specs[i].scope)||!Number.isFinite(row.placement?.size)||row.placement.size<=0))return null;
  const visibleSha=await check(()=>h(painted.visiblePdf));
  const final=await check(()=>appendDisplayScopedPageCarriers({visiblePdf:painted.visiblePdf,visibleSha,pageNumber,displayRotation:0,rows:painted.rows,signal}));if(!final)return null;
  const visible=await check(()=>readPage(open,painted.visiblePdf,createCanvas,signal)),reopened=await check(()=>readPage(open,final,createCanvas,signal));
  if(!visible||!reopened||!eq(clean.items,visible.items)||!exactSearchAdditions(clean.items,reopened.items,painted.rows))return null;
  const changes=[];
  for(const [i,scale] of [1,1.5].entries()){
   const written=delta(clean.frames[i],visible.frames[i],{blankBefore:true}),finalDelta=delta(original.frames[i],reopened.frames[i]);
   if(!written||!finalDelta||!samePixels(visible.frames[i],reopened.frames[i]))return null;
   changes.push(Object.freeze({scale,removed:Object.freeze(removed[i]),written:Object.freeze(written),finalDelta:Object.freeze(finalDelta)}));
  }
  const sha=await check(()=>h(final));if(!current())return null;
  return {bytes:final,binding:Object.freeze({sourceSha,pageNumber,displayRotation:0,sha,kind:'fo17-compact-worker-candidate',sourceOmissionSHA:omitted.binding.sourceOmissionSHA,canonicalRows:admitted.values,scopes:Object.freeze(specs.map(s=>s.scope)),compact,measuredPoints:Object.freeze(painted.rows.map(r=>r.placement.size)),changes:Object.freeze(changes),paintAuthority:false,saveAuthority:false,automaticStore:false})};
 }catch{return null;}
}
