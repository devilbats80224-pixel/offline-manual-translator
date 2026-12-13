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
