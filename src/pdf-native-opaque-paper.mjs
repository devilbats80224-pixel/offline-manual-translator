import {PDFDict,PDFDocument,PDFName,drawObject,popGraphicsState,pushGraphicsState,scale,translate} from 'pdf-lib';
import {buildNativeOwnershipPlanes} from './pdf-native-reopen-bridge.mjs';
import {projectNativePdfRect,reopenPdfInkPlanes} from './pdf-native-paint-oracle.mjs';
import {exactTransitiveProof} from './pdf-native-transitive-scale.mjs';
import {allNativeWordsEqual} from './pdf-native-raster-stripes.mjs';
import {proveIndependentNativeInkGroup} from './pdf-native-owned-group.mjs';

const N=PDFName.of,scales=[1,1.8,2.7,4,5],proofs=new WeakMap();
const fits=(w,h)=>[w,h].every(n=>Number.isSafeInteger(n)&&n>0)&&Number.isSafeInteger(w*h*4);
const geom=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const encloses=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const hits=(a,b)=>Math.max(a[0],b[0])<Math.min(a[2],b[2])&&Math.max(a[1],b[1])<Math.min(a[3],b[3]);
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const pdf=b=>b instanceof Uint8Array&&b.length>=14&&b.length<=32*1024*1024&&[37,80,68,70,45].every((v,i)=>b[i]===v);

// Tight to the actual new painted pixels, never the broader source row.
// White matte is provisional until every projected target pixel is independently
// confirmed white opaque paper on the exact retained and omitted renders.
export function prepareOpaqueRasterCandidate({rgba,width,height,scope,samplesPerPoint}={}){
 if(!(rgba instanceof Uint8Array||rgba instanceof Uint8ClampedArray)||!fits(width,height)||!Number.isSafeInteger(width*height*4)||
    rgba.length!==4*width*height||!geom(scope)||!Number.isSafeInteger(samplesPerPoint)||samplesPerPoint<2||samplesPerPoint>4||
    Math.floor((scope[2]-scope[0])*samplesPerPoint)!==width||
    Math.floor((scope[3]-scope[1])*samplesPerPoint)!==height)return null;
 const src=new Uint8ClampedArray(rgba),sp=scope.slice();
 let l=width,r=0,t=height,b=0;
 for(let i=3;i<src.length;i+=4)if(src[i]>0){
  const pos=(i-3)/4,x=pos%width,y=Math.floor(pos/width);
  l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);
 }
 if(l>=r||t>=b)return null;
 const rect=[sp[0]+l/samplesPerPoint,sp[3]-b/samplesPerPoint,sp[0]+r/samplesPerPoint,sp[3]-t/samplesPerPoint];
 if(!encloses(sp,rect))return null;
 const rgb=new Uint8Array((r-l)*(b-t)*3);
 let at=0;
 for(let y=t;y<b;y++)for(let x=l;x<r;x++){
  const i=(y*width+x)*4,a=src[i+3];
  for(let j=0;j<3;j++)rgb[at++]=Math.round((a*src[i+j]+(255-a)*255)/255);
 }
 return {rect:Object.freeze(rect),width:r-l,height:b-t,rgb};
}

export const projectedPaperPatch=({viewport,rect,width,height}={})=>fits(width,height)?projectNativePdfRect(viewport,rect,width,height):null;
function white(data,w,h){
 if(!(data instanceof Uint8Array||data instanceof Uint8ClampedArray)||data.length!==4*w*h)return false;
 return data.byteOffset%4===0?allNativeWordsEqual(new Uint32Array(data.buffer,data.byteOffset,data.byteLength/4),0xffffffff):data.every(v=>v===255);
}
function exactPaper(layer){
 if(!geom(layer.paperPixels))return false;
 const [x,y,r,b]=layer.paperPixels;
 // Only a genuine current transitive layer has independently compared
 // retained and omitted at every pixel and binds both to this exact same
 // private reader. All other callers retain both independent reads.
 const sameReader=layer.retained===layer.omitted&&exactTransitiveProof(layer,{mode:'ownership',scale:layer.scale,binding:layer.binding});
 const readers=sameReader?[layer.retained]:[layer.retained,layer.omitted];
 for(let row=y;row<b;row+=32){
  const h=Math.min(32,b-row);
  for(const read of readers){
   if(!white(read(x,row,r-x,h),r-x,h))return false;
  }
 }
 return true;
}

// Attach a white-paper witness to the SAME independent omission-scale
// comparison. The caller never sees proposed visible bytes while proof is
// pending. All five paper checks and complete omission stage must agree on
// one immutable binding before sealing the opaque replacement capability.
export function beginOpaqueNativePaperWitness({foreground,profile}={}){
 const patch=prepareOpaqueRasterCandidate(foreground);
 if(!patch||!profile?.receipt?.sourceRect||!geom(profile.receipt.sourceRect)||
    !encloses(profile.receipt.sourceRect,patch.rect)||!Array.isArray(profile.nearby)||
    profile.nearby.some(b=>!geom(b.bounds)||hits(b.bounds,patch.rect)))return null;
 const first={sourceSha:profile.sourceSha,pageNumber:profile.pageNumber,streamRef:profile.streamRef};
 const matches=(expected,actual)=>actual&&Object.keys(expected).every(k=>expected[k]===actual[k]);
 let index=0,identity,failed=false,sealed=false;
 return Object.freeze({
  rect:patch.rect,
  check(layer){
   if(failed||sealed||index>=scales.length||layer?.scale!==scales[index]||
      !matches(first,layer.binding)||identity&&!matches(identity,layer.binding)||!exactPaper(layer)){
    failed=true;return false;
   }
   identity??=Object.freeze({...layer.binding});index++;return true;
  },
  async finish(omission){
   if(failed||sealed||index!==scales.length||omission?.status!=='isolated-review-only'||
      !matches(identity,omission.binding)||!pdf(omission.bytes)||!Array.isArray(omission.proofs)||
      omission.proofs.length!==scales.length||omission.proofs.some((p,i)=>p?.scale!==scales[i]||!(p.changed>0)))return null;
   sealed=true;
   const bytes=omission.bytes.slice(),{pageNumber,sourceSha,draftSha}=identity;
   if(await sha(bytes)!==draftSha)return null;
   const receipt=Object.freeze({pageNumber,rect:patch.rect,sourceSha,omissionSha:draftSha});
   proofs.set(receipt,{...patch,pageNumber,bytes});
   return receipt;
  }
 });
}

// Prototype. No ordinary PDF route calls this. Its capability owns exact
// already-normalized RGB payload and verified PDF bytes; caller cannot reuse a
// white-paper receipt for a shifted image, different renderer or source PDF.
export async function proveOpaqueNativePatch({source,omission,profile,foreground,open,createCanvas,signal,onMemory}={}){
 if(signal?.aborted||!pdf(source)||!pdf(omission?.bytes)||!profile||typeof open!=='function'||typeof createCanvas!=='function')return null;
 const original=source.slice(),omitted=omission.bytes.slice();
 const patch=prepareOpaqueRasterCandidate(foreground);
 if(!patch)return null;
 try{
  const intent=structuredClone(profile),key=structuredClone(omission.binding),pageNumber=key.pageNumber;
  if(omission.status!=='isolated-review-only'||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
     intent.pageNumber!==pageNumber||!geom(intent.receipt?.sourceRect)||!encloses(intent.receipt.sourceRect,patch.rect)||
     !Array.isArray(intent.nearby)||intent.nearby.some(b=>!geom(b.bounds)||hits(b.bounds,patch.rect))||
     await sha(original)!==key.sourceSha||await sha(omitted)!==key.draftSha)return null;
  const layers=await buildNativeOwnershipPlanes({source:original,profile:intent,binding:key});
  if(!layers)return null;
  let proven=0;
  for await(const layer of reopenPdfInkPlanes({source:original,...layers,omitted,binding:key,sourceRect:intent.receipt.sourceRect,
    paperRect:patch.rect,requiredScales:scales,open,createCanvas,signal,onMemory:r=>onMemory?.({phase:'opaque-paper',...r})})){
   if(layer.scale!==scales[proven]||!proveIndependentNativeInkGroup(layer)||!exactPaper(layer))return null;
   proven++;
  }
  if(proven!==scales.length)return null;
  const receipt=Object.freeze({pageNumber,rect:patch.rect,sourceSha:key.sourceSha,omissionSha:key.draftSha});
  proofs.set(receipt,{...patch,pageNumber,bytes:omitted});
  return receipt;
 }catch{return null;}
}
function embedVerifiedOpaqueInk(doc,page,verified){
  const resources=page.node.Resources();if(!(resources instanceof PDFDict))return false;
  const local=resources.clone(doc.context),active=resources.lookup(N('XObject'));
  if(active!==undefined&&!(active instanceof PDFDict))return false;
  local.set(N('XObject'),active?.clone(doc.context)??doc.context.obj({}));
  page.node.set(N('Resources'),local);
  // Actual RGB image bytes with no specialized alpha mask or external font.
  const image=doc.context.register(doc.context.flateStream(verified.rgb,{Type:'XObject',Subtype:'Image',
   ColorSpace:'DeviceRGB',BitsPerComponent:8,Width:verified.width,Height:verified.height}));
  const name=page.node.newXObject('ReviewedOpaquePaperInk',image),[x,y,r,t]=verified.rect;
  page.pushOperators(pushGraphicsState(),translate(x,y),scale(r-x,t-y),drawObject(name),popGraphicsState());
  return true;
}
export async function writeOpaqueNativePatch(receipt){
 const verified=proofs.get(receipt);if(!verified)return null;
 try{
  const doc=await PDFDocument.load(verified.bytes.slice(),{updateMetadata:false,throwOnInvalidObject:true});
  if(!embedVerifiedOpaqueInk(doc,doc.getPage(verified.pageNumber-1),verified))return null;
  return await doc.save({useObjectStreams:false});
 }catch{return null;}
}

// A fresh paper-and-ink reference carries no original, omitted, visual or
// composed page content. Only the independently verified RGB patch is drawn.
// It is used only in the inactive fractional-replay prototype.
export async function makeFractionalOpaqueInkReference({receipt,sourceSha,omissionSha,pageNumber,viewBox,signal}={}){
 const verified=proofs.get(receipt);
 if(signal?.aborted||!verified||receipt.sourceSha!==sourceSha||receipt.omissionSha!==omissionSha||
    receipt.pageNumber!==pageNumber||!geom(viewBox)||viewBox[0]!==0||viewBox[1]!==0||
    viewBox.slice(2).some(n=>n>4096)||!encloses(viewBox,verified.rect))return null;
 try{
  const doc=await PDFDocument.create({updateMetadata:false});
  if(signal?.aborted||!embedVerifiedOpaqueInk(doc,doc.addPage(viewBox.slice(2)),verified))return null;
  const bytes=await doc.save({useObjectStreams:false});
  return signal?.aborted||!pdf(bytes)?null:{bytes,rect:verified.rect.slice()};
 }catch{return null;}
}

const verifiedPaints=new WeakMap();
export async function stageGuardedOpaqueVisible({receipt,placement,measure}={}){
 if(!proofs.has(receipt)||typeof measure!=='function'||!placement)return null;
 const {x,y,size}=placement;
 if(![x,y,size].every(Number.isFinite))return null;
 const bytes=await writeOpaqueNativePatch(receipt);
 if(!pdf(bytes))return null;
 const candidate=Object.freeze({mode:'verified-opaque-visible'});
 verifiedPaints.set(candidate,{sourceSha:receipt.sourceSha,omissionSha:receipt.omissionSha,pageNumber:receipt.pageNumber,
  bytes:bytes.slice(),placement:Object.freeze({x,y,size}),measure});
 return candidate;
}
export function readGuardedOpaqueVisible(candidate,{sourceSha,omissionSha,pageNumber}={}){
 const found=verifiedPaints.get(candidate);
 if(!found||found.sourceSha!==sourceSha||found.omissionSha!==omissionSha||found.pageNumber!==pageNumber)return null;
 return {visiblePdf:found.bytes.slice(),placement:found.placement,measure:found.measure};
}
