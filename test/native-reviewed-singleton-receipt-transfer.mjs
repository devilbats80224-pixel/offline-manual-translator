// Test-only passive observer. No worker, renderer or application responses
// are replaced. A second accepted receipt already fails the exact-one gate;
// count up to the previous five without retaining unneeded PDFs.
import {createHash} from 'node:crypto';
const CHUNK=1024*1024,MAX_PAIR=32*1024*1024;
export function installSingletonReceiptObserver(edition){
 const Native=globalThis.MessageChannel,receipts={save:{count:0,observedBytes:0,peakRetainedBytes:0,record:null},preview:{count:0,observedBytes:0,peakRetainedBytes:0,record:null}};let phase='';
 const recordFor=p=>phase===''&&Object.hasOwn(receipts,p)&&receipts[p].count===1?receipts[p].record:null;
 Object.defineProperty(globalThis,'__singletonObservePhase',{value:p=>{phase=p==='save'||p==='preview'?p:'';}});
 Object.defineProperty(globalThis,'__singletonObserved',{value:p=>{
  if(phase!==''||!Object.hasOwn(receipts,p))return null;
  const s=receipts[p],r=recordFor(p);
  return {count:s.count,observedBytes:s.observedBytes,retainedBytes:r?r.bytes.length+r.clean.length:0,peakRetainedBytes:s.peakRetainedBytes,binding:r?structuredClone(r.binding):null,bytesLength:r?.bytes.length??0,cleanLength:r?.clean.length??0};
 }});
 Object.defineProperty(globalThis,'__singletonObservedChunk',{value:({phase:p,part,offset,length}={})=>{
  const r=recordFor(p);if(!r||!['bytes','clean'].includes(part)||!Number.isSafeInteger(offset)||!Number.isSafeInteger(length)||offset<0||length<1||length>1024*1024||offset+length>r[part].length)return null;
  // At most one 1 MiB base64 chunk in the automation transport, no
  // per-byte JS array or complete duplicate data string.
  let raw='';for(let i=offset;i<offset+length;i+=8192)raw+=String.fromCharCode(...r[part].subarray(i,Math.min(offset+length,i+8192)));
  return btoa(raw);
 }});
 Object.defineProperty(globalThis,'__singletonRelease',{value:p=>{if(phase!==''||!Object.hasOwn(receipts,p))return false;receipts[p].record=null;return true;}});
 Object.defineProperty(globalThis,'__singletonVisiblePreview',{value:async ({original,page,scopes,expectedSHA}={})=>{
  const r=recordFor('preview');if(!r||r.binding?.finalSha!==expectedSHA||typeof original!=='string'||typeof globalThis.__reviewedSingletonVisibleCheck!=='function')return false;
  try{
   const exactSHA=async()=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',r.bytes)),n=>n.toString(16).padStart(2,'0')).join('');
   if(JSON.stringify(scopes)!==JSON.stringify(r.binding.scopes)||await exactSHA()!==expectedSHA||recordFor('preview')!==r)return false;
   return await globalThis.__reviewedSingletonVisibleCheck({original:Uint8Array.from(atob(original),c=>c.charCodeAt(0)),candidate:r.bytes,page,scopes})===true&&recordFor('preview')===r&&await exactSHA()===expectedSHA&&recordFor('preview')===r;
  }catch{return false;}
 }});
 globalThis.MessageChannel=class extends Native{
  constructor(){super();this.port1.addEventListener('message',e=>{
   const d=e.data,s=Object.hasOwn(receipts,phase)?receipts[phase]:null;
   if(!s||s.count>=5||d?.kind!=='singleton-scoped-reviewed'||d.sourceSha!==edition||!(d.bytes instanceof Uint8Array)||!(d.clean instanceof Uint8Array)||d.bytes.length+d.clean.length>32*1024*1024)return;
   s.count++;s.observedBytes+=d.bytes.length+d.clean.length;
   if(s.count!==1){s.record=null;return;}
   try{s.record={binding:structuredClone(d.binding),bytes:d.bytes.slice(),clean:d.clean.slice()};s.peakRetainedBytes=s.record.bytes.length+s.record.clean.length;}catch{s.record=null;}
  });}
 };
}
// Node independently hashes every received chunk and verifies exact final
// length and SHA. Save retains exactly one required typed pair for the
// independent native/PDF reopen; Preview hashes but never accumulates bytes.
export async function readSingletonReceiptPart(view,phase,part,length,expectedSHA,{retain=false}={}){
 try{
  if(!['save','preview'].includes(phase)||!['bytes','clean'].includes(part)||!Number.isSafeInteger(length)||length<1||length>MAX_PAIR||typeof expectedSHA!=='string'||!/^[a-f0-9]{64}$/u.test(expectedSHA))return null;
  const digest=createHash('sha256'),bytes=retain?new Uint8Array(length):null;let transferredBytes=0,chunks=0,largestChunk=0;
  for(let offset=0;offset<length;offset+=CHUNK){
   const size=Math.min(CHUNK,length-offset),encoded=await view.evaluate(x=>window.__singletonObservedChunk(x),{phase,part,offset,length:size});
   if(typeof encoded!=='string'||encoded.length!==4*Math.ceil(size/3)||!/^[A-Za-z0-9+/]*={0,2}$/u.test(encoded))return null;
   const decoded=Buffer.from(encoded,'base64');if(decoded.length!==size||decoded.toString('base64')!==encoded)return null;
   digest.update(decoded);if(bytes)bytes.set(decoded,offset);transferredBytes+=size;chunks++;largestChunk=Math.max(largestChunk,size);
  }
  const sha=digest.digest('hex');return transferredBytes===length&&sha===expectedSHA?{sha,bytes,transferredBytes,chunks,largestChunk}:null;
 }catch{return null;}
}

// Save evidence is not accepted by an observed application report alone.
// The exact original edition, independently streamed final and clean bytes,
// and actual release acknowledgement must all survive before this stage.
export async function readSingletonSaveReceipt(view,metadata,sourceSha){
 let saveBytes=null,saveClean=null;
 try{
  if(metadata?.count!==1||metadata.binding?.sourceSha!==sourceSha||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha))return {saveVerified:false,saveBytes,saveClean};
  saveBytes=await readSingletonReceiptPart(view,'save','bytes',metadata.bytesLength,metadata.binding.finalSha,{retain:true});
  saveClean=await readSingletonReceiptPart(view,'save','clean',metadata.cleanLength,metadata.binding.cleanSha,{retain:true});
  if(!saveBytes||!saveClean||await view.evaluate(()=>window.__singletonRelease('save'))!==true)return {saveVerified:false,saveBytes,saveClean};
  return {saveVerified:true,saveBytes,saveClean};
 }catch{return {saveVerified:false,saveBytes,saveClean};}
}
