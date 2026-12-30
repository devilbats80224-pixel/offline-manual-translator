import {readBrowserPagePressure,createAdaptivePageWorkController,nativePageWorkCost} from './bounded-page-work.mjs';
const MiB=1024*1024,GiB=1024*MiB;
// Resource-derived document admission. The estimated byte cost reserves one
// parser and one active page, never an additional model. Whole-document work
// completion is sampled before ramping; weak or unknown devices start low.
export function documentWorkWidth({cores,memory,bytes=0,readPressure=readBrowserPagePressure}={}){
 if(!Number.isFinite(cores)||cores<4||!Number.isFinite(bytes)||bytes<0)return 1;
 let pressure=true;try{pressure=readPressure()===true;}catch{}if(pressure)return 1;
 const known=Number.isFinite(memory)&&memory>0,budget=(known?memory*GiB*.10:192*MiB)-bytes*3;
 if(known&&memory<4)return 1;
 return Math.max(1,Math.min(6,Math.floor(cores/2),Math.floor(budget/(64*MiB))));
}
const estimateDocument=d=>{
 const file=d?.file??d,size=Number(file?.size)||0,base=32*MiB+size*3;
 if(d?.doc?.renderComparison&&Array.isArray(d.doc.sections)&&d.doc.sections.length){
  const costs=d.doc.sections.map((_,i)=>nativePageWorkCost(d.doc,i)),largest=Math.max(...costs.map(c=>c.bytes));
  return {bytes:Math.max(base,largest),work:Math.max(1,costs.reduce((n,c)=>n+c.work,0)),known:costs.every(c=>c.known)};
 }
 const plain=/\.txt$/iu.test(file?.name??'')||file?.type==='text/plain';
 return {bytes:Math.max(base,plain?32*MiB:64*MiB),work:Math.max(1,size/(128*1024)),known:plain};
};
export async function runDocumentWork(documents,{work,signal,externalActive=()=>({count:0,bytes:0}),...options}={}){
 if(!Array.isArray(documents)||typeof work!=='function')throw TypeError('Invalid document work');
 if(!documents.length)return [];
 const output=new Array(documents.length),active=new Map();let next=0,error;
 const ceiling=documentWorkWidth({...options,readPressure:()=>false});
 const control=createAdaptivePageWorkController({...options,bytes:Math.max(1,options.bytes??documents.reduce((n,d)=>n+((d.file??d).size||0),0)),pages:documents.length,maxWidth:ceiling,capacityKind:'document',signal});
 const activeBytes=()=>[...active.values()].reduce((n,t)=>n+t.cost.bytes,0);
 const outside=()=>{try{const e=externalActive();return {count:Math.max(0,Math.floor(e.count)||0),bytes:Math.max(0,Number(e.bytes)||0)};}catch{return {count:1,bytes:64*MiB};}};
 const dispatch=()=>{
  while(!error&&!signal?.aborted&&next<documents.length){
   const cost=estimateDocument(documents[next]),e=outside();if(!control.available({first:next,last:next,costAt:()=>cost,activeCount:active.size+e.count,activeBytes:activeBytes()+e.bytes}))break;
   const index=next++,doc=documents[index],start=control.now();
   const task=Promise.resolve().then(()=>work(doc,index)).then(value=>({index,value,elapsedMs:control.now()-start,cost:estimateDocument(value?.doc?value:doc)}),cause=>({index,error:cause}));
   active.set(index,{task,cost});
  }
 };
 while(next<documents.length||active.size){dispatch();if(!active.size){if(!error&&!signal?.aborted&&next<documents.length&&outside().count){await new Promise(r=>setTimeout(r,25));continue;}break;}const result=await Promise.race([...active.values()].map(t=>t.task));active.delete(result.index);if(result.error)error??=result.error;else{output[result.index]=result.value;await control.observe({elapsedMs:result.elapsedMs,costs:[result.cost],activeBytes:activeBytes()+outside().bytes});}}
 if(error)throw error;if(signal?.aborted)throw new DOMException('已暫停','AbortError');return output;
}
// Single model transport even when two owners prepare independent source
// pages. A failure is propagated only to the requesting task; the queue is
// not poisoned and no source or target is copied between owners.
export function createSharedModelDispatch(){let tail=Promise.resolve();return function dispatch(work,signal){
 const result=tail.then(()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');return work();});tail=result.catch(()=>{});return result;
};}
