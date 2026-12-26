// Compiled only by the isolated browser test; same packed resource decoder
// and Worker asset wire as the product. No public source or model upload.
import {packedResources,decodePackedResource} from '../src/packed-resource.mjs';
globalThis.__marianFirstPassProof=(workerCode,allowed)=>new Promise((resolve,reject)=>{
 const groups=packedResources(document.querySelectorAll('script[data-resource]')),names=new Set(allowed),url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'})),worker=new Worker(url,{name:'offline-marian-first-pass-test'});
 let settled=false;const finish=(error,value)=>{if(settled)return;settled=true;worker.terminate();URL.revokeObjectURL(url);clearTimeout(timer);error?reject(error):resolve(value);};
 const timer=setTimeout(()=>finish(Error('bounded actual Marian A/B timed out')),150000);
 const decoded=s=>Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 worker.onmessage=({data})=>{
  if(data.type==='asset'){let raw;try{if(names.has(data.name)&&groups.has(data.name))raw=decodePackedResource(groups.get(data.name),decoded);}catch{}
   if(raw)worker.postMessage({type:'asset-result',id:data.id,asset:raw.buffer},[raw.buffer]);else worker.postMessage({type:'asset-result',id:data.id,failure:true});}
  else if(data.type==='done')finish(null,data.outcomes);
  else if(data.type==='held')finish(Error('actual Marian first pass held: '+data.code));
 };
 worker.onerror=()=>finish(Error('actual Marian worker error'));
 worker.postMessage({type:'run',resources:[...names]});
});
