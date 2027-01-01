import {makeFractionalOpaqueInkReference} from './pdf-native-opaque-paper.mjs';
import {readLocalNativeFractionalFinal} from './pdf-native-final-review.mjs';
import {stageFractionalNativeRegion} from './pdf-native-fractional-region.mjs';
import {projectNativePdfRect,takePreparedNativeReferencePage,releasePreparedNativeReferencePages} from './pdf-native-paint-oracle.mjs';
import {buildNativeOwnershipPlanes} from './pdf-native-reopen-bridge.mjs';
import {takeNativeFractionalReferences} from './pdf-native-group-stage.mjs';
import {rereadNativeOmission} from './pdf-native-browser-readback.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';

const hash=x=>typeof x==='string'&&/^[\da-f]{64}$/u.test(x);
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const pdf=b=>b instanceof Uint8Array&&b.length>=14&&b.length<=32*1024*1024&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const cropBudget=240_000;
const bounds=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const owns=({scope,pageNumber,pageCount,open,createCanvas,signal}={})=>bounds(scope)&&
 Number.isSafeInteger(pageNumber)&&Number.isSafeInteger(pageCount)&&pageCount>0&&pageCount<=24&&pageNumber>0&&pageNumber<=pageCount&&
 typeof open==='function'&&typeof createCanvas==='function'&&!signal?.aborted;

function describe(page,scope){
 if(page.rotate!==0)return null;
 const base=page.getViewport({scale:1});
 const scale=Math.min(1.8,1200/Math.max(base.width,base.height));
 const viewport=page.getViewport({scale}),width=Math.ceil(viewport.width),height=Math.ceil(viewport.height);
 if(![width,height].every(v=>Number.isSafeInteger(v)&&v>0)||!Number.isSafeInteger(width*height*4))return null;
 const crop=projectNativePdfRect(viewport,scope,width,height);
 if(!crop||(crop[2]-crop[0])*(crop[3]-crop[1])>cropBudget)return null;
 return {scale,viewport,width,height,crop};
}

const opaqueWhite=[255,255,255,255],opaqueRed=[255,0,0,255];
const opaqueOptions=Object.freeze({alpha:false,willReadFrequently:true});
// The fallback does not classify an unknown clear color as transparent or
// opaque. Instead, it validates source-over and explicitly paints the same
// destination solid white before the independently reopened PDF paints
// with a white backdrop. No extra screen, canvas or scale is introduced.
function prepareRasterPaper(canvas,ctx){
 if(!ctx)return false;
 if(typeof ctx.getContextAttributes==='function'){
  const alpha=ctx.getContextAttributes()?.alpha;
  if(alpha===false)return true;
  // Some contexts expose the method but omit alpha. Prove paper with the
  // same canvas controls as a backend without the method.
  if(alpha!==true&&alpha!==undefined)return false;
 }
 const pixel=(x,y,expected)=>{
  const bytes=ctx.getImageData(x,y,1,1).data;
  return bytes instanceof Uint8ClampedArray&&equal(bytes,expected);
 };
 const width=canvas.width,height=canvas.height;
 if(canvas.getContext('2d',opaqueOptions)!==ctx)return false;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 ctx.fillStyle='#ff0000';ctx.fillRect(0,0,1,1);if(!pixel(0,0,opaqueRed))return false;
 ctx.fillStyle='rgba(255,255,255,0)';ctx.fillRect(0,0,1,1);if(!pixel(0,0,opaqueRed))return false;
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,width,height);
 if(!pixel(0,0,opaqueWhite)||!pixel(width-1,height-1,opaqueWhite))return false;
 ctx.fillStyle='#000000';
 return canvas.width===width&&canvas.height===height&&canvas.getContext('2d',opaqueOptions)===ctx;
}
const allOpaque=data=>{
 for(let i=3;i<data.length;i+=4)if(data[i]!==255)return false;
 return true;
};
async function raster({page,frame,createCanvas,signal,onCanvas,full=false}){
 if(signal?.aborted)return null;
 const [x,y,r,b]=frame.crop,w=r-x,h=b-y;
 let c,job;
 const cancel=()=>{try{job?.cancel();}catch{}};
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  c=createCanvas(full?frame.width:w,full?frame.height:h);onCanvas?.(1);
  const ctx=c.getContext('2d',opaqueOptions);
  if(!prepareRasterPaper(c,ctx))return null;
  // Preserve the complete original viewport, scale, and page operators.
  // Apply only an integer device-coordinate translation; never create a
  // differently scaled viewport, inject a PDF clip, or modify any paint op.
  const extra=full?{}:{transform:[1,0,0,1,-x,-y]};
  job=page.render({canvas:c,viewport:frame.viewport,background:'white',...extra});
  if(signal?.aborted)cancel();
  await job.promise;
  if(signal?.aborted)return null;
  if(c.getContext('2d',opaqueOptions)!==ctx)return null;
  const data=ctx.getImageData(full?x:0,full?y:0,w,h).data;
  return data instanceof Uint8ClampedArray&&data.length===w*h*4&&allOpaque(data)?new Uint8Array(data):null;
 }catch{return null;}
 finally{
  signal?.removeEventListener('abort',cancel);
  if(c){c.width=c.height=1;onCanvas?.(-1);}
 }
}

// A prepared page is still independently rendered on this exact fractional
// viewport; the parsed page is reused, never any output pixels or prior proof.
async function renderFractionalPage({page,input,expected,compareFull=false,fullAuthority=false,fullOnMismatch=false}){
 const {scope,signal}=input;if(signal?.aborted)return null;
 try{
  const frame=describe(page,scope);
  if(!frame||expected&&(!equal(frame.viewport.transform,expected.viewport.transform)||
     !equal(frame.crop,expected.crop)||frame.width!==expected.width||frame.height!==expected.height))return null;
  // Independent full original is the authority. Its real crop is taken
  // before trying the short canvas; disclosure of a crop is fail-closed.
  const ref=compareFull||fullAuthority?await raster({...input,page,frame,full:true}):null;
  // Raster image resampling at this particular fractional scale can disagree
  // with the smaller-canvas optimization, even with integer translation.
  // For an explicit full-only witness, use actual full viewport pixels.
  if(fullAuthority)return ref?{frame,rgba:ref,authoritative:ref}:null;
  if(compareFull&&!ref)return null;
  const rgba=await raster({...input,page,frame});
  if(!rgba)return null;
  if(compareFull){
   if(ref.length!==rgba.length)return null;
   let different=0,maxDelta=0;
   if(input.onCompare){
    for(let i=0;i<ref.length;i+=4){
     let change=0;
     for(let j=0;j<4;j++)change=Math.max(change,Math.abs(ref[i+j]-rgba[i+j]));
     if(change){different++;maxDelta=Math.max(maxDelta,change);}
    }
    input.onCompare({different,maxDelta,pixels:ref.length/4});
   }else if(!equal(ref,rgba))different=1;
   if(different){
    // Never accept a disagreeing short canvas. The reference must already
    // be an independently rendered, exact-size, opaque real viewport.
    return fullOnMismatch&&!signal?.aborted?{frame,rgba:ref,authoritative:ref,usedFullAuthority:true}:null;
   }
  }
  return {frame,rgba,authoritative:compareFull?ref:null};
 }catch{return null;}
}

async function openPlane({bytes,input,expected,compareFull=false,fullAuthority=false,fullOnMismatch=false}){
 const {open,pageNumber,pageCount,scope,signal}=input;
 if(!pdf(bytes)||signal?.aborted)return null;
 let task,page,destroyed=false;
 const dispose=async()=>{
  if(destroyed||!task)return;
  destroyed=true;try{await task.destroy();}catch{}
 };
 const cancel=()=>{void dispose();};
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  task=open(bytes.slice());
  if(signal?.aborted){cancel();return null;}
  const doc=await task.promise;
  if(doc.numPages!==pageCount||signal?.aborted)return null;
  page=await doc.getPage(pageNumber);
  return await renderFractionalPage({page,input,expected,compareFull,fullAuthority,fullOnMismatch});
 }catch{return null;}
 finally{signal?.removeEventListener('abort',cancel);try{page?.cleanup?.();}finally{await dispose();}}
}

// Same-host preview may have already reopened and compared this exact
// original page. Reuse those immutable original pixels once, never any
// omission/final/neighbor/worker pixels or a prior signal's archive.
const hostFractionalOriginals=new WeakMap();
export function releaseFractionalHostOriginal(witness){
 const lease=hostFractionalOriginals.get(witness);
 if(!lease)return;
 hostFractionalOriginals.delete(witness);
 lease.signal.removeEventListener('abort',lease.release);
}
export function takeFractionalHostOriginal(witness,{sourceSha,pageNumber,pageCount,scope,open,createCanvas,signal}={}){
 const lease=hostFractionalOriginals.get(witness);
 if(!lease||lease.signal!==signal||signal?.aborted||lease.sourceSha!==sourceSha||lease.pageNumber!==pageNumber||
    lease.pageCount!==pageCount||lease.open!==open||lease.createCanvas!==createCanvas||!Array.isArray(scope)||
    !equal(lease.scope,scope))return null;
 releaseFractionalHostOriginal(witness);
 return lease.original;
}
export async function reopenVerifiedFractionalOriginal(input={}){
 if(!owns(input)||!pdf(input.source)||!hash(input.sourceSha))return null;
 const source=input.source.slice(),scope=input.scope.slice();
 const {sourceSha,pageNumber,pageCount,open,createCanvas,signal}=input;
 if(await digest(source)!==sourceSha||signal?.aborted)return null;
 const a=await openPlane({bytes:source,input:{...input,scope},compareFull:true,fullOnMismatch:input.fullOnMismatch===true});
 if(!a||signal?.aborted)return null;
 const result={width:a.frame.width,height:a.frame.height,scale:a.frame.scale,transform:a.frame.viewport.transform.slice(),
  crop:a.frame.crop.slice(),rgba:a.rgba,...(a.usedFullAuthority?{usedFullAuthority:true}:{})};
 if(input.captureHostWitness!==true)return result;
 if(!signal||input.fullOnMismatch!==true||!a.authoritative)return null;
 const witness=Object.freeze({});
 const release=()=>releaseFractionalHostOriginal(witness);
 hostFractionalOriginals.set(witness,{sourceSha,pageNumber,pageCount,scope,open,createCanvas,signal,release,original:a});
 signal.addEventListener('abort',release,{once:true});
 return {...result,rgba:a.rgba.slice(),hostWitness:witness};
}

export async function reopenFractionalNativeOwnership({source,profile,omission,plan,compareAllFull=false,...opts}={}){
 const input={...opts,scope:profile?.receipt?.sourceRect,pageNumber:profile?.pageNumber,pageCount:plan?.pageCount};
 if(!owns(input)||!pdf(source)||!pdf(omission?.bytes)||omission.status!=='isolated-review-only')return null;
 const originalBytes=source.slice(),omittedBytes=omission.bytes.slice();
 let key,intent,frozenPlan;
 try{key=structuredClone(omission.binding);intent=structuredClone(profile);frozenPlan=structuredClone(plan);}catch{return null;}
 if(![1,1.8,2.7,4,5].every((scale,i)=>omission.proofs?.length===5&&omission.proofs[i]?.scale===scale&&omission.proofs[i].changed>0)||
    frozenPlan.pageNumber!==input.pageNumber||!equal(frozenPlan.scope??[],intent.receipt.sourceRect))return null;
 input.scope=intent.receipt.sourceRect;
 if(!hash(key?.sourceSha)||key.sourceSha!==intent.sourceSha||key.pageNumber!==input.pageNumber||
    await digest(originalBytes)!==key.sourceSha||await digest(omittedBytes)!==key.draftSha||input.signal?.aborted)return null;
 const witness=opts.fractionalOriginalWitness;
 const original=witness?takeFractionalHostOriginal(witness,{...input,sourceSha:key.sourceSha}):
  await openPlane({bytes:originalBytes,input,compareFull:true,fullOnMismatch:true});
 if(!original||input.signal?.aborted)return null;
 const fromNative=await rereadNativeOmission({sourcePdf:originalBytes,draftPdf:omittedBytes,plan:frozenPlan,open:input.open,signal:input.signal});
 if(fromNative?.oldOwnedTextAbsent!==true||fromNative.foreignGeometryExact!==true||input.signal?.aborted)return null;
 const references=witness?await takeNativeFractionalReferences(omission,{profile:intent,binding:key,signal:input.signal,open:input.open,createCanvas:input.createCanvas}):null;
 if(references)try{opts.onPhase?.('fractional-reference-bytes-reused');}catch{}
 const variants=references??await buildNativeOwnershipPlanes({source:originalBytes,profile:intent,binding:key});
 const prepared=references?.prepared;
 const phase=name=>{try{opts.onPhase?.(name);}catch{}};
 try{
 if(!variants||input.signal?.aborted)return null;
 const layers=[];let preparedCount=0;
 for(const [role,bytes] of [['owned',variants.owned],['omitted',omittedBytes],['retained',variants.retained]]){
  // Once short sampling is not equivalent, every independent ownership
  // layer uses the actual whole viewport. Unlike the source crop, those
  // layers have not been rendered yet, so no short work is repeated.
  const bound=prepared?await takePreparedNativeReferencePage(prepared,{...input,role,bytes,binding:key}):null;
  const options={input,expected:original.frame,compareFull:compareAllFull===true,fullAuthority:!!bound||original.usedFullAuthority===true};
  if(input.signal?.aborted)return null;
  const layer=bound?await renderFractionalPage({page:bound.page,...options}):await openPlane({bytes,...options});
  if(!layer||input.signal?.aborted)return null;
  if(bound)preparedCount++;phase('fractional-'+role+'-rendered');layers.push(layer.rgba);
 }
 const [x,y,r,b]=original.frame.crop,w=r-x,h=b-y;
 const read=rgba=>(l,t,r,b)=>l===0&&r===w?rgba.subarray(t*w*4,(t+b)*w*4):null;
 const [o,own,removed,retain]=[original.rgba,...layers];
 const verified=proveIndependentNativeInkGroup({width:w,height:h,group:[0,0,w,h],original:read(o),owned:read(own),omitted:read(removed),retained:read(retain)});
 if(!verified||input.signal?.aborted)return null;
 if(preparedCount===3)phase('fractional-prepared-reference-pages-reused');phase('fractional-ownership-proved');
 return {scale:original.frame.scale,transform:original.frame.viewport.transform.slice(),crop:original.frame.crop.slice(),
  original:o,owned:own,omitted:removed,retained:retain,proof:verified,host:original.authoritative};
 }finally{if(prepared)await releasePreparedNativeReferencePages(prepared);}
}

// Deliberately not connected to preview or Save. Every crop is from an
// independent render of uniquely bound data; final is evidence, never paint.
export async function stageFractionalNativePreview({source,profile,omission,plan,paper,review,...opts}={}){
 const input={...opts,scope:profile?.receipt?.sourceRect,pageNumber:profile?.pageNumber,pageCount:plan?.pageCount};
 if(!owns(input)||!pdf(source)||!hash(profile?.sourceSha)||!hash(omission?.binding?.draftSha))return null;
 let intent;
 try{intent=structuredClone(profile);}catch{return null;}
 input.scope=intent.receipt.sourceRect;
 const final=readLocalNativeFractionalFinal(review,{sourceSha:intent.sourceSha,pageNumber:input.pageNumber,pageCount:input.pageCount,scope:input.scope});
 if(!final||await digest(final.bytes)!==final.finalSha||input.signal?.aborted)return null;
 const phase=name=>{try{opts.onPhase?.(name);}catch{}};
 const ownership=await reopenFractionalNativeOwnership({source,profile:intent,omission,plan,...opts});
 if(!ownership||input.signal?.aborted)return null;
 const reopened=await openPlane({bytes:final.bytes,input,fullAuthority:true});
 if(!reopened||input.signal?.aborted||!equal(reopened.frame.crop,ownership.crop)||
    !equal(reopened.frame.viewport.transform,ownership.transform))return null;
 phase('fractional-final-reopened');
 const {viewport,width,height,crop}=reopened.frame;
 const ink=await makeFractionalOpaqueInkReference({receipt:paper,sourceSha:intent.sourceSha,omissionSha:omission.binding.draftSha,
  pageNumber:input.pageNumber,viewBox:viewport.viewBox,signal:input.signal});
 if(!ink||input.signal?.aborted)return null;
 phase('fractional-ink-reference-built');
 const fresh=await openPlane({bytes:ink.bytes,input:{...input,pageNumber:1,pageCount:1},expected:reopened.frame,fullAuthority:true});
 if(!fresh||input.signal?.aborted)return null;
 phase('fractional-fresh-ink-rendered');
 const patchRect=projectNativePdfRect(viewport,ink.rect,width,height);
 const identity=Object.freeze({sourceSha:intent.sourceSha,finalSha:final.finalSha,page:input.pageNumber,width,height,transform:ownership.transform});
 const receipt=stageFractionalNativeRegion({identity,scope:crop,patchRect,host:ownership.host,original:ownership.original,
  owned:ownership.owned,omitted:ownership.omitted,retained:ownership.retained,freshInk:fresh.rgba,reopened:reopened.rgba,signal:input.signal});
 return receipt?{receipt,view:{...identity,scope:crop.slice()},proof:ownership.proof}:null;
}
