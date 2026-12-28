// One document owns both lanes. Lanes never apply changes to the document;
// only the caller commits completed values, in original source order.
export class SecondaryInferenceError extends Error {}
export async function runOrderedInference(input,run,{parallel=false,signal}={}){
 const abort=()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');};
 const output=new Array(input.length),retry=[];let next=0,failed,secondary;
 async function take(lane){
  try{
   for(;;){
    abort();if(failed)return;
    let index=lane===0&&retry.length?retry.shift():next++;
    if(index>=input.length){
     // The primary can reach the end before an in-flight secondary fails.
     if(lane===0&&secondary){await secondary;secondary=null;if(retry.length)continue;}
     return;
    }
    try{output[index]=await run(input[index],lane);}
    catch(error){
     if(lane===1&&error instanceof SecondaryInferenceError&&!signal?.aborted){retry.push(index);return;}
     throw error;
    }
   }
  }catch(error){failed??=error;}
 }
 // Start the primary synchronously to claim slot zero. Await both for safe
 // cancellation and no late output after the caller restores preview state.
 const primary=take(0);
 if(parallel&&input.length>1)secondary=take(1);
 await Promise.all([primary,secondary]);
 if(failed)throw failed;
 abort();return output;
}

export function allowAuxiliaryInference({bytes,pages,cores,memory}){
 if(!Number.isFinite(bytes)||bytes<=0||bytes>16*1024*1024||
   !Number.isInteger(pages)||pages<8||pages>26||
   !Number.isFinite(cores)||cores<4)return false;
 // WebKit does not provide a memory estimate; on that path require more
 // reported cores rather than inferring free memory from the file size.
 return memory==null?cores>=6:Number.isFinite(memory)&&memory>=4;
}

// Scheduling only. A verified current first-useful visible holder gets
// foreground CPU; new unrelated body-model calls wait on that holder's real
// lifecycle, never on a timer or document-wide completion. Existing calls
// in flight, deterministic source preparation and the requested page run.
export function waitForSelectedPreviewInference({page,signal,holderPage,subscribe,current,onDeferred}={}){
 const stopped=()=>new DOMException('已暫停','AbortError');
 const alive=()=>{try{return !signal?.aborted&&current()===true;}catch{return false;}};
 if(!alive())return Promise.reject(stopped());
 if(!Number.isSafeInteger(page)||page<1||typeof holderPage!=='function'||typeof subscribe!=='function')return null;
 const holds=()=>{try{const p=holderPage();return Number.isSafeInteger(p)&&p>0&&p!==page;}catch{return false;}};
 if(!holds())return null;
 return new Promise((resolve,reject)=>{
  let ended=false,off=()=>{};
  const finish=ok=>{if(ended)return;ended=true;signal?.removeEventListener('abort',abort);try{off();}catch{};ok?resolve():reject(stopped());};
  const abort=()=>finish(false),pump=()=>{if(!alive())finish(false);else if(!holds())finish(true);};
  signal?.addEventListener('abort',abort,{once:true});
  try{const unsubscribe=subscribe(pump);if(typeof unsubscribe==='function')off=unsubscribe;if(ended){off();return;}}catch{finish(false);return;}
  pump();
  if(!ended)try{onDeferred?.();}catch{}
 });
}
