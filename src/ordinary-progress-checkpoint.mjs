// Publish the already-painted current frame once per newly completed
// owner/cohort. No redraw, source reparse, count ceiling or delayed second pass.
// The callback performs its own independent immutable visual snapshot proof.
export function createOrdinaryProgressCheckpoint({read,emit,onResult=()=>{}}={}){
 let lastRegion=null,lastCount=0,pending=false;
 return async function publish(extraGuards=[]){
  if(pending||typeof read!=='function'||typeof emit!=='function'||!Array.isArray(extraGuards))return false;
  try{
   const entry=read(),region=entry?.nativeRegion,count=region?.placements?.length;
   if(!entry||!Array.isArray(region?.placements)||!count||region===lastRegion&&count<=lastCount||typeof entry.nativeOrdinaryAdaptiveCurrent!=='function')return false;
   const current=()=>entry.nativeOrdinaryAdaptiveCurrent()===true&&extraGuards.every(check=>typeof check==='function'&&check()===true);
   if(!current())return false;
   pending=true;lastRegion=region;lastCount=count;
   const frame={...entry,nativeOrdinaryAdaptiveCurrent:current};
   const accepted=await emit(frame)===true&&current();onResult(accepted);return accepted;
  }catch{try{onResult(false);}catch{}return false;}finally{pending=false;}
 };
}
