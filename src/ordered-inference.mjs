// One document owns the resource-admitted logical owner lanes. They never apply changes to the document;
// only the caller commits completed values, in original source order.
export class SecondaryInferenceError extends Error {}
export async function runOrderedInference(input,run,{parallel=false,width=parallel?2:1,signal}={}){
 const abort=()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');};
 const output=new Array(input.length),retry=[];let next=0,failed,secondary=[];
 const laneCount=Math.min(input.length,Number.isSafeInteger(width)&&width>0?width:1);
 async function take(lane){
  try{
   for(;;){
    abort();if(failed)return;
    let index=lane===0&&retry.length?retry.shift():next++;
    if(index>=input.length){
     // The primary can reach the end before an in-flight secondary fails.
     if(lane===0&&secondary.length){await Promise.all(secondary);secondary=[];if(retry.length)continue;}
     return;
    }
    try{output[index]=await run(input[index],lane);}
    catch(error){
     if(lane>0&&error instanceof SecondaryInferenceError&&!signal?.aborted){retry.push(index);return;}
     throw error;
    }
   }
  }catch(error){failed??=error;}
 }
 // Start the primary synchronously to claim slot zero. Await all for safe
 // cancellation and no late output after the caller restores preview state.
 const primary=take(0);
 secondary=Array.from({length:Math.max(0,laneCount-1)},(_,i)=>take(i+1));
 await Promise.all([primary,...secondary]);
 if(failed)throw failed;
 abort();return output;
}

// Only device resources decide eligibility, never source byte/page limits.
export function allowAuxiliaryInference({cores,memory}){
 return Number.isFinite(cores)&&cores>=4&&Number.isFinite(memory)&&memory>=4;
}
