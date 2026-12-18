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
export function acceptedFullSopEnvelope(e,{parent,origin,nonce,localOnly,regionOnly=false,pageFocus=false}){
 const d=e.data;
 return Boolean(localOnly&&e.origin===origin&&e.source===parent&&fullSopParent(parent,origin)&&
  e.ports?.length===1&&typeof e.ports[0]?.postMessage==='function'&&d&&typeof d==='object'&&
  (Object.keys(d).sort().join()==='file,id,nonce,page,type'||(regionOnly&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='region-only')||(pageFocus&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='page-focus'))&&d.type==='sop:full-open:v1'&&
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
export async function acceptedFullSopFile(file,{recoverHeader=false,textTimeout=450,bytesTimeout=1250}={}){
 const prefix=file.slice(0,pdfHeader.length);
 if(!recoverHeader)return await prefix.text()==='%PDF-';
 const primary=await readBounded(()=>prefix.text(),textTimeout);
 if(primary!==noRead)return primary==='%PDF-';
 // A valid same-origin request can receive an unavailable result if the
 // browser stalls either API. Never admit a file without the exact five bytes.
 const recovered=await readBounded(()=>prefix.arrayBuffer(),bytesTimeout);
 if(!(recovered instanceof ArrayBuffer)||recovered.byteLength!==pdfHeader.length)return false;
 return new Uint8Array(recovered).every((b,i)=>b===pdfHeader[i]);
}
export async function acceptedFullSopOpen(e,conditions){
 return acceptedFullSopEnvelope(e,conditions)&&await acceptedFullSopFile(e.data.file,{recoverHeader:e.data.mode==='page-focus'});
}
export function fullSopNavigation(d,id,max){
 return d&&typeof d==='object'&&Object.keys(d).sort().join()==='id,page,type'&&
  d.type==='sop:full-page:v1'&&d.id===id&&validPage(d.page,max)?d.page:0;
}
