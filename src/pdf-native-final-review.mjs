import {exactTransitiveProof} from './pdf-native-transitive-scale.mjs';
import {importWorkerFractionalNativeRegion} from './pdf-native-fractional-region.mjs';
import {readGuardedOpaqueVisible} from './pdf-native-opaque-paper.mjs';
import {matchesNativeReviewDeadline} from './pdf-native-review-budget.mjs';
import {isNativeWorkerReceipt,nativeWorkerProofOrigin} from './pdf-native-worker-boundary.mjs';
import {rereadWorkerNativeTarget} from './pdf-native-browser-readback.mjs';
import {paintNativeCjkCandidate,stageNativeCjkCarrier} from './pdf-native-chinese-carrier.mjs';
const branded=new WeakMap();
const scales=[1,1.8,2.7,4,5];
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const isHash=v=>/^[a-f0-9]{64}$/u.test(v??'');
const isPdf=v=>v instanceof Uint8Array&&v.length>=14&&v.length<=32*1024*1024&&[37,80,68,70,45].every((x,i)=>v[i]===x);
const same=(wanted,out)=>out&&Object.keys(wanted).every(k=>wanted[k]===out[k]);
const box=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[0]<b[2]&&b[1]<b[3];
const encloses=(a,b)=>box(b)&&a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const normalize=s=>typeof s==='string'?s.normalize('NFC').replace(/\s+/gu,' ').trim():null;

function compareFinalLayers({width,height,group,original,visual,final}){
 const readers=[original,visual,final];
 if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(width*height*4)||
    !box(group)||!group.every(Number.isSafeInteger)||!encloses([0,0,width,height],group)||
    readers.some(f=>typeof f!=='function'))return null;
 const equals=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
 let changed=0;
 for(let y=0;y<height;y+=32){
  const h=Math.min(height-y,32),size=width*h*4;
  const p=readers.map(f=>f(0,y,width,h));
  if(p.some(a=>!(a instanceof Uint8Array||a instanceof Uint8ClampedArray)||a.length!==size))return null;
  const [o,v,f]=p;
  for(let i=0;i<size;i+=4){
   if(o[i+3]!==255||v[i+3]!==255||f[i+3]!==255||!equals(v,f,i))return null;
   if(equals(o,f,i))continue;
   const col=i/4%width,row=y+Math.floor(i/4/width);
   if(col<group[0]||col>=group[2]||row<group[1]||row>=group[3])return null;
   changed++;
  }
 }
 return changed?changed:null;
}

// Non-active composition review. All PDF adapters are trusted local code;
// caller must independently reopen real bytes, not echo the request.
// One immutable PDF is exposed to both review roles after text and ink pass.
// No browser bridge, ordinary export handler or UI imports this module.
export async function createIsolatedNativeReplacement({source,omission,painted,profile,adapters}={}){
 if(!isPdf(source)||!isPdf(omission?.bytes)||!isPdf(painted)||!profile||!adapters||!globalThis.crypto?.subtle||
    !['compose','inspect','planes'].every(k=>typeof adapters[k]==='function'))return null;
 const orig=new Uint8Array(source),intermediate=new Uint8Array(omission.bytes),visual=new Uint8Array(painted);
 let scope,known,opts;
 try{scope=structuredClone(profile);known=structuredClone(omission.binding);opts=structuredClone(omission.proofs);}catch{return null;}
 const {sourceSha,intermediateSha,visualSha,pageNumber,groupSha}=scope;
 const localized=normalize(scope.localized);
 if(omission.status!=='isolated-review-only'||!localized||localized.length>400||!/\p{Script=Han}/u.test(localized)||
    ![sourceSha,intermediateSha,visualSha,groupSha].every(isHash)||!box(scope.box)||
    !Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048||
    !same({sourceSha,draftSha:intermediateSha,pageNumber,groupSha},known)||
    !Array.isArray(opts)||opts.length!==scales.length||opts.some((p,i)=>p.scale!==scales[i]||!(p.changed>0)))return null;
 try{
  if(await sha(orig)!==sourceSha||await sha(intermediate)!==intermediateSha||await sha(visual)!==visualSha)return null;
  const base=Object.freeze({sourceSha,intermediateSha,visualSha,pageNumber,groupSha});
  const target=Object.freeze(scope.box.slice());
  const built=await adapters.compose({omissionPdf:intermediate.slice(),visualPdf:visual.slice(),binding:base,localized,target});
  if(!isPdf(built))return null;
  const final=new Uint8Array(built),finalSha=await sha(final);
  if(finalSha===sourceSha||finalSha===intermediateSha||finalSha===visualSha)return null;
  const binding=Object.freeze({...base,finalSha});
  const observed=await adapters.inspect({pdfBytes:final.slice(),sourcePdf:orig.slice(),binding,target});
  if(!same(binding,observed)||normalize(observed.nativeText)!==localized||!encloses(target,observed.nativeBounds)||
     observed.oldOriginalAbsent!==true||observed.foreignTextGeometryExact!==true)return null;
  try{adapters.onVerifiedReadback?.();}catch{/* Idle observation only. */}
  const proofs=[];
  for await(const row of adapters.planes({sourcePdf:orig.slice(),finalPdf:final.slice(),visualPdf:visual.slice(),binding,target,scales:Object.freeze(scales.slice())})){
   if(proofs.length>=scales.length||row?.scale!==scales[proofs.length]||!same(binding,row.binding))return null;
   const changed=exactTransitiveProof(row,{mode:'final',scale:scales[proofs.length],binding})?.changed??compareFinalLayers(row);
   if(changed===null)return null;
   proofs.push(Object.freeze({scale:row.scale,changed}));
   try{adapters.onVerifiedScale?.(row.scale);}catch{/* Idle observation only. */}
  }
  if(proofs.length!==scales.length)return null;
  const review=Object.freeze({status:'isolated-replacement-review-only',binding,proofs:Object.freeze(proofs),read(role){
   if(role!=='preview'&&role!=='export')throw new RangeError('Only isolated reviewed PDF roles are supported.');
   return final.slice();
  }});
  if(typeof scope.originalText==='string'&&scope.originalText.length<=1200&&Number.isInteger(scope.pageCount)&&scope.pageCount>0&&
     scope.pageCount>=pageNumber&&observed.otherPagesExact===true){
   branded.set(review,Object.freeze({sourceSha,localized,original:scope.originalText,page:pageNumber,pageCount:scope.pageCount,box:target}));
  }
  return review;
 }catch{return null;}
}

// Only an already accepted isolated review can provide the cross-check PDF
// for the inactive fractional viewport experiment.
export function readLocalNativeFractionalFinal(review,{sourceSha,pageNumber,pageCount,scope}={}){
 const local=branded.get(review);
 if(!local||review.status!=='isolated-replacement-review-only'||local.sourceSha!==sourceSha||
    local.page!==pageNumber||local.pageCount!==pageCount||!box(scope)||!scope.every((v,i)=>local.box[i]===v)||
    !isHash(review.binding?.finalSha))return null;
 const bytes=review.read('preview');
 return isPdf(bytes)?{bytes,finalSha:review.binding.finalSha}:null;
}

export function nativePageReviewFor(review,{sourceSha,sections,previewPage=null}){
 const r=branded.get(review);
 if(!r||r.sourceSha!==sourceSha||!Array.isArray(sections)||sections.length!==r.pageCount||
    previewPage!==null&&previewPage!==r.page)return null;
 const units=sections.find(s=>s.p===r.page)?.units??[];
 const matches=units.filter(u=>u.orig===r.original&&u.tr===r.localized&&Array.isArray(u.boxes)&&u.boxes.length>1&&
  u.boxes.every(b=>encloses(r.box,[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h])));
 return matches.length===1?{review,unit:matches[0],page:r.page,box:r.box}:null;
}
export function nativeFractionalReviewToken(review){return branded.get(review)?.fractional??null;}
// No PDF or RGBA transfer: only an already independently reopened Worker
// result can seed a second proof for the exact same approved native row.
export function workerNativeHostProofLock(review){
 const match=branded.get(review);
 const origin=match?.hostProofOrigin;
 if(review?.status!=='worker-scoped-replacement-review-only'||!match?.fractional||!origin||
    !matchesNativeReviewDeadline(origin.signal,origin.remaining))return null;
 return Object.freeze({sourceSha:match.sourceSha,finalSha:review.binding.finalSha,source:match.original,
  localized:match.localized,pageNumber:match.page,pageCount:match.pageCount,scope:match.box,token:match.fractional,
  signal:origin.signal,remaining:origin.remaining,renderer:origin.renderer,version:origin.version,recipeKey:origin.recipeKey});
}


export function overlapsNativeReview(a,b){
 return box(a)&&box(b)&&Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
}
export function placeNativeReviewRaster({width,height,box:scope,original,replacement}){
 if(![width,height].every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(width*height*4)||
    !box(scope)||!scope.every(Number.isSafeInteger)||!encloses([0,0,width,height],scope))return null;
 let l=width,t=height,r=0,b=0;
 for(let row=0;row<height;row+=32){
  const count=Math.min(32,height-row),a=original(0,row,width,count),p=replacement(0,row,width,count);
  if(a.length!==4*width*count||p.length!==a.length)return null;
  for(let i=0;i<a.length;i+=4){
   if(a[i]===p[i]&&a[i+1]===p[i+1]&&a[i+2]===p[i+2]&&a[i+3]===p[i+3])continue;
   if(a[i+3]!==255||p[i+3]!==255)return null;
   const x=i/4%width,y=row+Math.floor(i/4/width);
   if(x<scope[0]||x>=scope[2]||y<scope[1]||y>=scope[3])return null;
   l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);
  }
 }
 return l<r&&t<b?[l,t,r,b]:null;
}

// The two fractional-viewport renders must start from the same explicit
// opaque context. Pre-seeding only the replacement canvas with original ink
// changes compositing state on WebKit and is not equivalent to a fresh render.
export async function renderVerifiedNativeViewport({originalPage,replacementPage,viewport,nextViewport,before,after,scope}={}){
 const width=before?.width,height=before?.height;
 if(!before||!after||before===after||after.width!==width||after.height!==height||
    ![width,height].every(n=>Number.isSafeInteger(n)&&n>0)||typeof originalPage?.render!=='function'||
    typeof replacementPage?.render!=='function'||!box(scope))return null;
 const opaque={alpha:false,willReadFrequently:true};
 const a=before.getContext('2d',opaque),b=after.getContext('2d',opaque);
 if(a?.getContextAttributes?.()?.alpha!==false||b?.getContextAttributes?.()?.alpha!==false)return null;
 await originalPage.render({canvas:before,viewport,background:'white'}).promise;
 await replacementPage.render({canvas:after,viewport:nextViewport,background:'white'}).promise;
 const placement=placeNativeReviewRaster({width,height,box:scope,
  original:(...r)=>a.getImageData(...r).data,replacement:(...r)=>b.getImageData(...r).data});
 return placement?{placement,target:b}:null;
}

// Compose and independently review a generated visible translation plus its
// native copy/search carrier. Do not expose unreviewed generated bytes.
export async function reviewNativeCjkCandidate({source,omission,profile,underline,placement,segments,createCanvas,readers,writeOpaque,prepainted}={}){
 if(!isPdf(source)||!isPdf(omission?.bytes)||typeof readers?.inspect!=='function'||typeof readers?.planes!=='function'||!profile||
    omission?.status!=='isolated-review-only'||!isHash(omission.binding?.decodedSha))return null;
 let scope,style,omissionSnapshot;
 const original=source.slice();
 try{
  scope=structuredClone(profile);style=structuredClone({underline,placement,segments});
  omissionSnapshot={status:omission.status,bytes:omission.bytes.slice(),binding:structuredClone(omission.binding),proofs:structuredClone(omission.proofs)};
 }catch{return null;}
 omission=omissionSnapshot;
 const {pageNumber,box:target,localized}=scope;
 const attempt=prepainted!==undefined?readGuardedOpaqueVisible(prepainted,{sourceSha:scope.sourceSha,
  omissionSha:omission.binding.draftSha,pageNumber}):await paintNativeCjkCandidate({omissionPdf:omission.bytes,omissionSha:omission.binding.draftSha,pageNumber,
  box:target,localized,placement:style.placement,segments:style.segments,createCanvas,writeOpaque});
 if(!isPdf(attempt?.visiblePdf)||typeof attempt.measure!=='function'||!attempt.placement)return null;
 const painted=attempt.visiblePdf,visualSha=await sha(painted),decoded=omission.binding.decodedSha;
 return createIsolatedNativeReplacement({source:original,omission,painted,profile:{...scope,visualSha},adapters:{
  inspect:readers.inspect,planes:readers.planes,onVerifiedReadback:readers.onVerifiedReadback,onVerifiedScale:readers.onVerifiedScale,
  compose:({visualPdf,binding})=>stageNativeCjkCarrier({visiblePdf:visualPdf,visibleSha:binding.visualSha,omissionDecodedSha:decoded,
   pageNumber,underline:style.underline,box:target,localized,placement:attempt.placement,measure:attempt.measure})
 }});
}

// Worker result is not accepted on its brand alone: re-open the exact final
// bytes via the pinned PDF.js reader on this side, re-establish textual scope,
// and let the ordinary viewport placement compare actual pixels before paint.
export async function readWorkerNativeReplacement({receipt,source,sourceSha,plan,version,open,signal}={}){
 if(signal?.aborted||!isNativeWorkerReceipt(receipt)||!isPdf(source)||receipt.sourceSha!==sourceSha||receipt.version!==version||
    !plan||!box(plan.scope)||receipt.pageNumber!==plan.pageNumber||typeof open!=='function')return null;
 let intent;try{intent=structuredClone(plan);}catch{return null;}
 const original=source.slice(),final=receipt.read();
 if(await sha(original)!==sourceSha||await sha(final)!==receipt.finalSha||signal?.aborted)return null;
 const observed=await rereadWorkerNativeTarget({sourcePdf:original,draftPdf:final,plan:intent,open,signal});
 if(signal?.aborted||!observed||normalize(observed.nativeText)!==intent.localized||!encloses(intent.scope,observed.nativeBounds)||
    observed.oldOriginalAbsent!==true||observed.foreignTextGeometryExact!==true)return null;
 const fractional=importWorkerFractionalNativeRegion(receipt);
 if(receipt.fractionalRequired&&!fractional)return null;
 const binding=Object.freeze({sourceSha,pageNumber:intent.pageNumber,finalSha:receipt.finalSha});
 const review=Object.freeze({status:'worker-scoped-replacement-review-only',binding,proofs:receipt.proofs,read(role){
  if(role!=='preview'&&role!=='export')throw new RangeError('Only reviewed worker PDF roles are supported.');
  return final.slice();
 }});
 const origin=nativeWorkerProofOrigin(receipt);
 const hostProofOrigin=origin?.signal===signal&&origin?.renderer===open&&
  matchesNativeReviewDeadline(signal,origin?.remaining)?origin:null;
 branded.set(review,Object.freeze({sourceSha,localized:intent.localized,original:intent.source,page:intent.pageNumber,
  pageCount:intent.pageCount,box:Object.freeze(intent.scope.slice()),fractional,hostProofOrigin}));
 return review;
}
