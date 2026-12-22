// Disposable synthetic diagnostics. The served artifact remains byte-verified,
// but a prefixed worker is NOT a release or timing acceptance run.
export const workerClockTag='synthetic-native-worker-clock';
export const workerClockStages=['boot-entry','boot-ready','review-delivery','first-review-canvas','reply-attempt','reply-enqueued'];
export function workerClockSource(){
 function observe(){
  const note=(stage,reviewed=null)=>{
   console.info('synthetic-native-worker-clock',JSON.stringify({stage,at:Math.round(performance.timeOrigin+performance.now()),reviewed}));
  };
  note('boot-entry');
  let reviewPort;
  self.addEventListener('message',e=>{
   if(!reviewPort&&e.data?.kind==='review'&&e.ports?.length===1){
    reviewPort=e.ports[0];
    note('review-delivery');
   }
  });
  let canvasSeen=false;
  const getContext=OffscreenCanvas.prototype.getContext;
  OffscreenCanvas.prototype.getContext=function(kind,...opts){
   if(reviewPort&&!canvasSeen&&kind==='2d'){
    canvasSeen=true;
    note('first-review-canvas');
   }
   return Reflect.apply(getContext,this,[kind,...opts]);
  };
  const send=MessagePort.prototype.postMessage;
  MessagePort.prototype.postMessage=function(message,...opts){
   if(this!==reviewPort)return Reflect.apply(send,this,[message,...opts]);
   const reviewed=message?.kind==='reviewed';
   note('reply-attempt',reviewed);
   const result=Reflect.apply(send,this,[message,...opts]);
   note('reply-enqueued',reviewed);
   return result;
  };
  return ()=>note('boot-ready');
 }
 return {prefix:`{const finishClock=(${observe.toString()})();\n`,suffix:'\n;finishClock();}\n'};
}

export function sanitizeWorkerClock(raw){
 if(!workerClockStages.includes(raw?.stage)||!Number.isSafeInteger(raw?.at)||raw.at<1e12||raw.at>=1e13)return null;
 return {stage:raw.stage,at:raw.at,reviewed:typeof raw.reviewed==='boolean'?raw.reviewed:null};
}
