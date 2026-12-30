import {readBrowserPagePressure} from './bounded-page-work.mjs';
const MiB=1024*1024,GiB=1024*MiB;
// Share a bounded source/page preparation budget across documents. An unknown
// memory estimate is not free memory; reserve conservatively and permit a
// second small job only with a real CPU hint and a small total source size.
export function documentWorkWidth({cores,memory,bytes=0,readPressure=readBrowserPagePressure}={}){
 if(!Number.isFinite(cores)||cores<4||!Number.isFinite(bytes)||bytes<0)return 1;
 let pressured=true;try{pressured=readPressure()===true;}catch{}if(pressured)return 1;
 const known=Number.isFinite(memory)&&memory>0;
 const budget=known?memory*GiB*.10:192*MiB;
 if((known&&memory<4)||bytes*3+128*MiB>budget)return 1;
 return 2;
}
export async function runDocumentWork(documents,{work,signal,...options}={}){
 if(!Array.isArray(documents)||typeof work!=='function')throw TypeError('Invalid document work');
 const output=new Array(documents.length),active=new Set();let next=0,error;
 const dispatch=()=>{
  while(!error&&!signal?.aborted&&next<documents.length&&active.size<documentWorkWidth(options)){
   const index=next++,doc=documents[index];let task;
   task=Promise.resolve().then(()=>work(doc,index)).then(value=>{output[index]=value;},cause=>{error??=cause;}).finally(()=>active.delete(task));active.add(task);
  }
 };
 while(next<documents.length||active.size){dispatch();if(!active.size)break;await Promise.race(active);}
 if(error)throw error;if(signal?.aborted)throw new DOMException('已暫停','AbortError');return output;
}
// Single model transport even when two owners prepare independent source
// pages. A failure is propagated only to the requesting task; the queue is
// not poisoned and no source or target is copied between owners.
export function createSharedModelDispatch(){let tail=Promise.resolve();return function dispatch(work,signal){
 const result=tail.then(()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');return work();});tail=result.catch(()=>{});return result;
};}
