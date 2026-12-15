const hosted='https://devilbats80224-pixel.github.io';
export function validSopParent(origin,selfOrigin){
 if(origin!==selfOrigin)return false;
 if(origin===hosted)return true;
 try{const url=new URL(origin);return ['http:','https:'].includes(url.protocol)&&url.hostname==='127.0.0.1';}catch{return false;}
}
export async function acceptedSopOpen(event,parent,selfOrigin){
 const d=event.data;
 return event.source===parent&&validSopParent(event.origin,selfOrigin)&&event.ports.length===1&&
  d?.type==='sop:open-pdf:v1'&&typeof d.nonce==='string'&&/^[a-f0-9]{32}$/u.test(d.nonce)&&
  Number.isSafeInteger(d.page)&&d.page>0&&d.file instanceof Blob&&d.file.size>=5&&d.file.size<=125*1024*1024&&
  await d.file.slice(0,5).text()==='%PDF-';
}
