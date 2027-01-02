const deadlineOwners=new WeakMap();
// Only milestones after an actual successful independent check renew the
// idle watchdog. At most fourteen milestones: native source, five omission
// scales, joined omission, independent final readback, five final scales,
// final proof. A serial or split scale is never counted twice.
const scales=['1','1-8','2-7','4','5'],owner=['1-8','2-7','4'],child=['1','5'];
const omissionSerial=scales.map(s=>'omission-serial-scale-'+s),
 omissionOwner=owner.map(s=>'omission-owner-scale-'+s),
 omissionChild=child.map(s=>'omission-child-scale-'+s),
 finalScales=scales.map(s=>'final-verified-scale-'+s);
const stages=new Set(['source-bound',...omissionSerial,...omissionOwner,...omissionChild,'omission-proved','final-readback-proved',...finalScales,'scales-proved']);
export const reviewedNativeProgressStage=stage=>typeof stage==='string'&&stages.has(stage);
function createProgressCursor(){
 let source=false,mode=null,serial=0,own=0,kid=0,omission=false,readback=false,final=0,complete=false;
 return stage=>{
  if(!reviewedNativeProgressStage(stage)||complete)return false;
  if(!source){if(stage!=='source-bound')return false;source=true;return true;}
  if(!omission){
   if(stage===omissionSerial[serial]&&(!mode||mode==='serial')){mode='serial';serial++;return true;}
   if(stage===omissionOwner[own]&&(!mode||mode==='split')){mode='split';own++;return true;}
   if(stage===omissionChild[kid]&&(!mode||mode==='split')){mode='split';kid++;return true;}
   if(stage==='omission-proved'&&(mode==='serial'&&serial===scales.length||mode==='split'&&own===owner.length&&kid===child.length)){omission=true;return true;}
   return false;
  }
  if(!readback){if(stage!=='final-readback-proved')return false;readback=true;return true;}
  if(stage===finalScales[final]){final++;return true;}
  if(stage==='scales-proved'&&final===scales.length){complete=true;return true;}
  return false;
 };
}
// One private host lease per genuine opt-in signal. The client still
// authenticates every milestone on its exact per-request reply port.
export function claimNativeReviewProgress(signal){const owner=deadlineOwners.get(signal);return owner?.claimProgress?.()??null;}
export function liveNativeReviewDeadline(signal){
 const owner=deadlineOwners.get(signal);
 return owner&&!owner.revoked&&!signal.aborted&&owner.remaining()>0?owner.remaining:null;
}
export const matchesNativeReviewDeadline=(signal,remaining)=>
 typeof remaining==='function'&&liveNativeReviewDeadline(signal)===remaining;

// A product-native current transaction has an explicit current source owner
// and cancellation lifecycle. A slow legitimate stage is not itself proof
// failure; a closed or replaced source invalidates all pending authority.
function startCurrentNativeReviewJob({work,keepSignalForHost,remainingCap,progressCurrent}){
 const controller=new AbortController(),{signal}=controller;let settled=false,revoked=false,poll,resolve,claimed=false,closed=false;
 const pending=new Promise(done=>{resolve=done;});
 const remaining=()=>{try{return !revoked&&!signal.aborted&&progressCurrent()===true&&(remainingCap?.()??Infinity)>0?Infinity:0;}catch{return 0;}};
 const finish=(value,abort=false)=>{if(abort){revoked=true;controller.abort();}clearInterval(poll);if(!settled){settled=true;resolve(value);}};
 const cancel=()=>finish(null,true);
 const advanceCursor=createProgressCursor(),owner={get revoked(){return revoked;},remaining,
  claimProgress(){if(claimed||settled||!remaining())return null;claimed=true;return Object.freeze({current:()=>remaining()>0,remaining,
    advance:stage=>!closed&&!settled&&remaining()>0&&advanceCursor(stage),close(){closed=true;}});}};
 if(typeof work!=='function'||typeof progressCurrent!=='function'||!remaining()){cancel();return {pending,signal,cancel,remaining};}
 deadlineOwners.set(signal,owner);
 // Poll currentness, not elapsed time. Worker termination/error settles the
 // work promise, and a document switch clears the same private worker lease.
 poll=setInterval(()=>{if(!remaining())cancel();},100);
 Promise.resolve().then(()=>remaining()?work(signal):null).then(value=>{if(!remaining()){cancel();return;}finish(value);if(!keepSignalForHost&&value===null)revoked=true;},cancel);
 return {pending,signal,cancel,remaining};
}

// Default jobs retain their original absolute deadline. The explicitly
// current normal-review worker may renew its idle watchdog only at finitely
// many verified milestones. No UI latency target or milestone grants proof.
// One absolute ceiling is derived from the finite maximum stage count.
export function startNativeReviewJob({work,clock=()=>performance.now(),milliseconds=9000,keepSignalForHost=false,remainingCap,progressCurrent,currentLease=false}={}){
 if(currentLease)return startCurrentNativeReviewJob({work,keepSignalForHost,remainingCap,progressCurrent});
 const controller=new AbortController(),{signal}=controller,start=clock();
 let settled=false,timer,resolve;
 const pending=new Promise(done=>{resolve=done;});
 function settle(value,abort){
  if(settled)return;
  settled=true;if(abort||!keepSignalForHost)clearTimeout(timer);
  if(abort)controller.abort();
  resolve(value);
 }
 const progressive=typeof progressCurrent==='function'&&remainingCap===undefined;
 let deadline=start+milliseconds,scopeValid=true,progressClaimed=false,progressClosed=false;
 const absolute=start+milliseconds*(progressive?15:1),advanceCursor=createProgressCursor();
 const still=()=>{if(!scopeValid)return false;try{return scopeValid=!progressive||progressCurrent()===true;}catch{return scopeValid=false;}};
 const owner={revoked:false,remaining:()=>still()?Math.max(0,Math.min(milliseconds,deadline-clock(),absolute-clock(),remainingCap?.()??milliseconds)):0};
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
 const arm=()=>{clearTimeout(timer);const ms=remaining();if(ms<=0){cancel();return false;}timer=setTimeout(cancel,ms);return true;};
 if(progressive)owner.claimProgress=()=>{
  if(progressClaimed||settled||signal.aborted||remaining()<=0)return null;progressClaimed=true;
  return Object.freeze({current:()=>!signal.aborted&&remaining()>0,remaining,
   advance(stage){if(progressClosed||settled||signal.aborted||remaining()<=0){if(!settled&&!signal.aborted)cancel();return false;}
    if(!advanceCursor(stage))return false;deadline=Math.min(absolute,clock()+milliseconds);return arm();},
   close(){progressClosed=true;}});
 };
 if(typeof work!=='function'||!Number.isSafeInteger(milliseconds)||milliseconds<1||milliseconds>9000||
    !Number.isFinite(start)){cancel();return {pending,signal,cancel,remaining};}
 deadlineOwners.set(signal,owner);
 if(!arm())return {pending,signal,cancel,remaining};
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
