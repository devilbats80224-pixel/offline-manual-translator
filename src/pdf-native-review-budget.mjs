const deadlineOwners=new WeakMap();
export function liveNativeReviewDeadline(signal){
 const owner=deadlineOwners.get(signal);
 return owner&&!owner.revoked&&!signal.aborted&&owner.remaining()>0?owner.remaining:null;
}
export const matchesNativeReviewDeadline=(signal,remaining)=>
 typeof remaining==='function'&&liveNativeReviewDeadline(signal)===remaining;

// One host deadline for prebinding the PDF.js source, the isolated worker,
// and the independent receiving-side reopen. No fresh time budget per phase.
export function startNativeReviewJob({work,clock=()=>performance.now(),milliseconds=9000,keepSignalForHost=false,remainingCap}={}){
 const controller=new AbortController(),{signal}=controller,start=clock();
 let settled=false,timer,resolve;
 const pending=new Promise(done=>{resolve=done;});
 function settle(value,abort){
  if(settled)return;
  settled=true;if(abort||!keepSignalForHost)clearTimeout(timer);
  if(abort)controller.abort();
  resolve(value);
 }
 const deadline=start+milliseconds;
 const owner={revoked:false,remaining:()=>Math.max(0,Math.min(milliseconds,deadline-clock(),remainingCap?.()??milliseconds))};
 const measure=owner.remaining;
 const remaining=()=>owner.revoked?0:measure();
 owner.remaining=remaining;
 // Cancel revokes optional paint authority even if the conventional promise
 // already settled. It does not invalidate prior standard review results.
 const cancel=()=>{
  owner.revoked=true;
  if(settled&&keepSignalForHost){clearTimeout(timer);controller.abort();return;}
  settle(null,true);
 };
 if(typeof work!=='function'||!Number.isSafeInteger(milliseconds)||milliseconds<1||milliseconds>9000||
    !Number.isFinite(start)){cancel();return {pending,signal,cancel,remaining};}
 deadlineOwners.set(signal,owner);
 timer=setTimeout(cancel,remaining());
 Promise.resolve().then(()=>{
  if(settled)return null;
  if(remaining()<=0){cancel();return null;}
  return work(signal);
 }).then(value=>{
  if(remaining()<=0){cancel();return;}
  settle(value,false);
 },cancel);
 return {pending,signal,cancel,remaining};
}
