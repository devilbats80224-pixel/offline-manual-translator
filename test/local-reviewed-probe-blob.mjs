// QA-only byte transfer to the authenticated browser view. The production
// CSP allows blob scripts but deliberately disallows loopback HTTP scripts.
// Do not bypass CSP or send the entire multi-hundred-MB probe in one CDP call.
import {createHash} from 'node:crypto';
const BINDING='__qaReadReviewedProbeChunk';
const CHUNK=4*1024*1024;
const digest=b=>createHash('sha256').update(b).digest('hex');
export async function bindLocalReviewedProbe(context,script,expectedView){
 if(!Buffer.isBuffer(script)||!script.length)throw Error('Expected exact probe bytes');
 const sha=digest(script),count=Math.ceil(script.length/CHUNK);
 const next=new WeakMap();
 await context.exposeBinding(BINDING,({frame},key,index)=>{
  if(frame.url()!==expectedView||key!==sha||!Number.isInteger(index)||index<0||index>=count||index!==(next.get(frame)??0))throw Error('Wrong probe receiver or chunk index');
  next.set(frame,index+1);
  return script.subarray(index*CHUNK,Math.min((index+1)*CHUNK,script.length)).toString('base64');
 });
 return async view=>{
  await view.evaluate(async ({binding,sha,count,size})=>{
   const parts=[];let total=0;
   for(let index=0;index<count;index++){
    const encoded=await globalThis[binding](sha,index),binary=atob(encoded),bytes=new Uint8Array(binary.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
    total+=bytes.byteLength;parts.push(bytes);
   }
   if(total!==size)throw Error('Probe transfer length mismatch');
   const url=URL.createObjectURL(new Blob(parts,{type:'application/javascript'}));parts.length=0;
   try{await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=url;script.onload=()=>{script.remove();resolve();};script.onerror=()=>{script.remove();reject(Error('Probe blob script failed'));};document.head.append(script);});}finally{URL.revokeObjectURL(url);}
  },{binding:BINDING,sha,count,size:script.length});
 };
}
