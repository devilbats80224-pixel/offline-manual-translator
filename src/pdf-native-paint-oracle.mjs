import {canRetainNativeVectorPage} from './pdf-native-reopen-bridge.mjs';
import {captureNativeTransitiveScale,bindExactTransitiveLayer,exactTransitiveProof} from './pdf-native-transitive-scale.mjs';
// Independent local renderer oracle. It reopens four distinct PDFs using the
// normal PDF renderer, not byte claims or producer-provided pixel buffers.
import {ownershipScales as scales,ownerOwnershipScales,childOwnershipScales} from './pdf-native-ownership-parallel.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const isPdf=b=>b instanceof Uint8Array&&b.length>=14&&b.length<=32*1024*1024&&[37,80,68,70,45].every((v,i)=>b[i]===v);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const box=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const encloses=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
export function projectNativePdfRect(viewport,rect,width,height){
 if(!box(rect)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<=0||height<=0||
    typeof viewport?.convertToViewportPoint!=='function')return null;
 const [a,b]=viewport.convertToViewportPoint(rect[0],rect[3]),[c,d]=viewport.convertToViewportPoint(rect[2],rect[1]);
 const projected=[Math.floor(a),Math.floor(b),Math.ceil(c),Math.ceil(d)];
 return box(projected)&&projected.every(Number.isSafeInteger)&&encloses([0,0,width,height],projected)?projected:null;
}

// Only the completed ordinary serial proof can transfer independently opened
// tiny reference pages. The token contains parsed handles, not proof/pixels.
const preparedReferencePages=new WeakMap(),preparedReferenceDisposals=new WeakMap();
const roles=['owned','omitted','retained'];
async function disposeReferenceEntries(entries){
 for(const {page} of entries)try{page?.cleanup?.();}catch{};
 await Promise.allSettled(entries.map(({task})=>Promise.resolve().then(()=>task?.destroy())));
}
export async function releasePreparedNativeReferencePages(token){
 const lease=preparedReferencePages.get(token);if(!lease)return preparedReferenceDisposals.get(token);
 preparedReferencePages.delete(token);lease.signal.removeEventListener('abort',lease.stop);
 const disposal=disposeReferenceEntries(lease.entries);preparedReferenceDisposals.set(token,disposal);await disposal;
}
export async function takePreparedNativeReferencePage(token,{role,bytes,binding,scope,pageNumber,pageCount,open,createCanvas,signal}={}){
 const lease=preparedReferencePages.get(token);if(!lease)return null;
 const index=roles.indexOf(role);
 try{
  if(index<0||lease.used.has(role)||!signal||signal.aborted||signal!==lease.signal||open!==lease.open||createCanvas!==lease.createCanvas||
   !same(binding,lease.binding)||!same(scope,lease.scope)||pageNumber!==lease.binding.pageNumber||pageCount!==lease.entries[index].count||
   !isPdf(bytes)||await hash(bytes)!==lease.ids[index]||signal.aborted||preparedReferencePages.get(token)!==lease||lease.used.has(role)){
   await releasePreparedNativeReferencePages(token);return null;
  }
  lease.used.add(role);const {page,count}=lease.entries[index];return {page,count};
 }catch{await releasePreparedNativeReferencePages(token);return null;}
}
function retainPreparedNativeReferencePages({entries,ids,binding,scope,open,createCanvas,signal}){
 const token=Object.freeze({}),stop=()=>{void releasePreparedNativeReferencePages(token);};
 preparedReferencePages.set(token,{entries,ids,binding,scope,open,createCanvas,signal,used:new Set(),stop});
 signal.addEventListener('abort',stop,{once:true});return token;
}

export function reopenPdfInkPlanes(input){return reopenPartition(input,scales);}

async function* reopenPartition({source,owned,omitted,retained,binding,sourceRect,paperRect,requiredScales,open,createCanvas,signal,onMemory,sourceCache,onPreparedReferences,timing=false,adaptiveOriginalReadback=false}={},selected){
 const files=[source,owned,omitted,retained], pageNumber=binding?.pageNumber;
 if(!files.every(isPdf)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048||
    !box(sourceRect)||paperRect!==undefined&&(!box(paperRect)||!encloses(sourceRect,paperRect))||!same(scales,requiredScales)||
    typeof open!=='function'||typeof createCanvas!=='function'||signal?.aborted)return;
 const payload=files.map(b=>b.slice()),target=sourceRect.slice(),paper=paperRect?.slice(),key=Object.freeze({...binding});
 const held=[];
 try{
  const ids=await Promise.all(payload.map(hash));
  if(new Set(ids).size!==4||ids[0]!==key.sourceSha||ids[2]!==key.draftSha)return;
  // Each sealed plane must separately satisfy the tiny vector-only gate.
  // Any ambiguity keeps the legacy per-render cleanup path.
  const deferPageCleanup=await Promise.all(payload.map(b=>canRetainNativeVectorPage(b,pageNumber))).then(v=>v.every(Boolean));
  for(const bytes of payload){
   if(signal?.aborted)return;
   const task=open(bytes);held.push({task});
   const doc=await task.promise;
   if(doc.numPages<pageNumber||doc.numPages>2048)return;
   if(held.length>1&&doc.numPages!==held[0].count)return;
   Object.assign(held.at(-1),{page:await doc.getPage(pageNumber),count:doc.numPages});
  }
  const first=held[0].page;
  if(held.some(({page:p})=>p.rotate!==first.rotate||!same(p.view,first.view))||first.rotate!==0)return;
  for(const scale of selected){
   const vp=first.getViewport({scale}),width=Math.ceil(vp.width),height=Math.ceil(vp.height);
   if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||
      width>4096||height>4096||width*height>13_000_000)return;
   const group=projectNativePdfRect(vp,target,width,height),paperPixels=paper&&projectNativePdfRect(vp,paper,width,height);
   if(!group||paper&&!paperPixels)return;
   const planes=held.map(({page})=>({page,viewport:page.getViewport({scale})}));
   if(planes.some(({viewport:v})=>!same(v.transform,vp.transform)))return;
   const capture=await captureNativeTransitiveScale({planes,width,height,group,open,createCanvas,signal,sourceCache,mode:'ownership',scale,binding:key,deferPageCleanup,timing,adaptiveOriginalReadback});
   if(!capture)return;
   let consumed=false;
   try{
    const [original,owned,omitted,retained]=capture.readers;
    onMemory?.({scale,...capture.stats()});
    const layer=bindExactTransitiveLayer(capture,{width,height,group,original,owned,omitted,retained,binding:key,scale,
     ...(paperPixels?{paperPixels:Object.freeze(paperPixels.slice())}:{})});
    if(!layer)return;
    yield layer;
    consumed=true;
   }finally{capture.close(consumed);}

  }
  // A naturally exhausted generator implies its consumer accepted each of
  // the five independent scales. An early return/cancellation cannot transfer.
  if(typeof onPreparedReferences==='function'&&signal&&!signal.aborted&&deferPageCleanup&&same(selected,scales)&&
     held.length===4&&held.every(x=>x.count<=24)&&new Set(held.map(x=>x.page)).size===4){
   const token=retainPreparedNativeReferencePages({entries:held.splice(1),ids:ids.slice(1),binding:key,scope:target,open,createCanvas,signal});
   try{if(onPreparedReferences(token)!==true)await releasePreparedNativeReferencePages(token);}catch{await releasePreparedNativeReferencePages(token);}
  }
 }finally{await disposeReferenceEntries(held);}

}

// This entry is only for the pinned owner and child. A full render is still
// independently opened for each of its four planes at each assigned scale.
export async function provePdfInkScalePartition(input,who,onPhase){
 const selected=who==='owner'?ownerOwnershipScales:who==='child'?childOwnershipScales:null;
 if(!selected)return null;
 const note=phase=>{try{onPhase?.(phase);}catch{}};note('omission-'+who+'-start');
 const proof=[];
 for await(const layer of reopenPartition({...input,requiredScales:scales},selected)){
  if(layer.scale!==selected[proof.length])return null;
  const row=exactTransitiveProof(layer,{mode:'ownership',scale:layer.scale,binding:layer.binding});
  if(!row)return null;
  proof.push({scale:layer.scale,...row});note('omission-'+who+'-scale-'+String(layer.scale).replace('.','-'));
 }
 return proof.length===selected.length?proof:null;
}
