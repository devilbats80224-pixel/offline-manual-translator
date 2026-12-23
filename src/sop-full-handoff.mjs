import {validSopParent} from './sop-pdf-bridge.mjs';
const identity=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
const validPage=(p,max=10000)=>Number.isSafeInteger(p)&&p>=1&&p<=max;
export function fullSopParent(parent,origin){
 try{return validSopParent(parent.location.origin??origin,origin)&&/^\/sop-browser\/(?:index\.html)?$/u.test(parent.location.pathname);}
 catch{return false;}
}
// Only one request may own the asynchronous header read. An invalid request
// releases the reservation; accepting a request consumes this iframe session.
export function createFullSopOpenGate(){
 let active=false,used=false;
 return {
  begin(){if(active||used)return false;active=true;return true;},
  consume(){if(active)used=true;},
  end(){active=false;}
 };
}
export function acceptedFullSopEnvelope(e,{parent,origin,nonce,localOnly,regionOnly=false,pageFocus=false,ownerReviewedRaster=false,ownerContextual=false}){
 const d=e.data;
 const ownerSlot=ownerReviewedRaster&&pageFocus&&d?.mode==='page-focus'&&
  Object.keys(d).sort().join()==='file,id,mode,nonce,ownerReviewedFile,page,type'&&
  d.ownerReviewedFile instanceof File&&d.ownerReviewedFile.type==='application/json'&&
  d.ownerReviewedFile.size>0&&d.ownerReviewedFile.size<=131072;
 const contextual=ownerContextual&&d&&((d.mode==='page-focus'&&pageFocus&&Object.keys(d).sort().join()==='contextualConsent,file,id,mode,nonce,ownerContextualFile,page,type')||
  (!pageFocus&&d.mode===undefined&&Object.keys(d).sort().join()==='contextualConsent,file,id,nonce,ownerContextualFile,page,type'))&&
  d.ownerContextualFile instanceof File&&d.ownerContextualFile.type==='application/json'&&d.ownerContextualFile.size>0&&d.ownerContextualFile.size<=524288&&
  d.contextualConsent&&typeof d.contextualConsent==='object';
 if(ownerContextual&&!contextual)return false;
 return Boolean(localOnly&&e.origin===origin&&e.source===parent&&fullSopParent(parent,origin)&&
  e.ports?.length===1&&typeof e.ports[0]?.postMessage==='function'&&d&&typeof d==='object'&&
  (Object.keys(d).sort().join()==='file,id,nonce,page,type'||(regionOnly&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='region-only')||(pageFocus&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='page-focus')||ownerSlot||contextual)&&d.type==='sop:full-open:v1'&&
  identity(nonce)&&d.nonce===nonce&&identity(d.id)&&validPage(d.page)&&
  d.file instanceof File&&d.file.type==='application/pdf'&&d.file.size>=5&&d.file.size<=125*1024*1024);
}
const pdfHeader=[0x25,0x50,0x44,0x46,0x2d];
const noRead=Symbol('header unavailable');
function readBounded(read,ms){
 return new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(noRead),ms);
  Promise.resolve().then(read).then(value=>{clearTimeout(timer);resolve(value);},()=>{
   clearTimeout(timer);resolve(noRead);
  });
 });
}
export async function acceptedFullSopFile(file,{recoverHeader=false,headerTimeout=1700}={}){
 if(!recoverHeader)return await file.slice(0,pdfHeader.length).text()==='%PDF-';
 // Start the authoritative binary read before waiting on any timer. In a
 // hidden WebKit frame, a timer queued behind a stalled Blob.text() must not
 // be the only way to start checking the selected local file.
 const bytes=await readBounded(()=>file.slice(0,pdfHeader.length).arrayBuffer(),headerTimeout);
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==pdfHeader.length)return false;
 return new Uint8Array(bytes).every((b,i)=>b===pdfHeader[i]);
}
export async function acceptedFullSopOpen(e,conditions){
 return acceptedFullSopEnvelope(e,conditions)&&await acceptedFullSopFile(e.data.file,{recoverHeader:e.data.mode==='page-focus'});
}
export function fullSopNavigation(d,id,max){
 return d&&typeof d==='object'&&Object.keys(d).sort().join()==='id,page,type'&&
  d.type==='sop:full-page:v1'&&d.id===id&&validPage(d.page,max)?d.page:0;
}

// An explicit owner-local file is read for this focus session only. Its
// contents are never sent out, merged into memory, or used for another page.
export async function readSopOwnerReviewedFile(file,timeout=1700){
 if(!(file instanceof File)||file.type!=='application/json'||file.size<1||file.size>131072)return null;
 const bytes=await readBounded(()=>file.arrayBuffer(),timeout);
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==file.size)return null;
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{return null;}
}

// Separate bounded file read, without widening the older raster envelope.
export async function readSopContextualFile(file,timeout=1700){
 if(!(file instanceof File)||file.type!=='application/json'||file.size<1||file.size>524288)return null;
 const bytes=await readBounded(()=>file.arrayBuffer(),timeout);
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength!==file.size)return null;
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{return null;}
}
