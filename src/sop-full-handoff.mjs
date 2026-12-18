import {validSopParent} from './sop-pdf-bridge.mjs';
const identity=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
const validPage=(p,max=10000)=>Number.isSafeInteger(p)&&p>=1&&p<=max;
export function fullSopParent(parent,origin){
 try{return validSopParent(parent.location.origin??origin,origin)&&/^\/sop-browser\/(?:index\.html)?$/u.test(parent.location.pathname);}
 catch{return false;}
}
export async function acceptedFullSopOpen(e,{parent,origin,nonce,localOnly,regionOnly=false,pageFocus=false}){
 const d=e.data;
 return Boolean(localOnly&&e.origin===origin&&e.source===parent&&fullSopParent(parent,origin)&&
  e.ports?.length===1&&typeof e.ports[0]?.postMessage==='function'&&d&&typeof d==='object'&&
  (Object.keys(d).sort().join()==='file,id,nonce,page,type'||(regionOnly&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='region-only')||(pageFocus&&Object.keys(d).sort().join()==='file,id,mode,nonce,page,type'&&d.mode==='page-focus'))&&d.type==='sop:full-open:v1'&&
  identity(nonce)&&d.nonce===nonce&&identity(d.id)&&validPage(d.page)&&
  d.file instanceof File&&d.file.type==='application/pdf'&&d.file.size>=5&&d.file.size<=125*1024*1024&&
  await d.file.slice(0,5).text()==='%PDF-');
}
export function fullSopNavigation(d,id,max){
 return d&&typeof d==='object'&&Object.keys(d).sort().join()==='id,page,type'&&
  d.type==='sop:full-page:v1'&&d.id===id&&validPage(d.page,max)?d.page:0;
}
