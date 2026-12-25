const gates=['navigation','artifact','embedded-worker','file-ready','file-input','translated-ui','save-ready','download','download-read','reopen','page-count','text-layer','translated-text','source-text','neighbor','part','worker-receipt'];
const metric=value=>Number.isSafeInteger(value)&&value>=0&&value<=120000?value:null;
const flag=value=>typeof value==='boolean'?value:null;
const keys=(obj,names,check)=>Object.fromEntries(names.map(name=>[name,check(obj?.[name])]));
export function summarizeNativeSaveFailure({gate,accept,observed,output}){
 const {stats,custody,reopenObservedAt}=observed??{};
 const times=keys(custody,['loadAt','saveAt','matchedSentAt','replyAt','closedAt'],metric);
 const wire=keys(custody,['postReturnedAt','postThrewAt','workerErrorAt','workerMessageErrorAt','portMessageErrorAt','terminatedAt'],metric);
 const first=[
  [wire.postThrewAt,'dispatch-threw'],[wire.workerErrorAt,'worker-error-event'],
  [wire.workerMessageErrorAt,'worker-default-messageerror'],[wire.portMessageErrorAt,'private-port-messageerror'],
  [times.replyAt,'reply-observed']
 ].filter(([at])=>at!==null&&times.matchedSentAt!==null&&at>=times.matchedSentAt&&
  (times.closedAt===null||at<=times.closedAt)).sort((a,b)=>a[0]-b[0])[0];
 wire.boundary=first?.[1]??(times.matchedSentAt===null?'no-matched-dispatch-observed':
  wire.postReturnedAt===null?'dispatch-completion-unobserved':'dispatched-no-reply');
 const elapsed=(end,start)=>end===null||start===null?null:end-start;
 return {stage:'synthetic native Save failure',gate:gates.includes(gate)?gate:'unknown',supported:flag(accept),
  stats:keys(stats,['requests','matchedSource','reviewed','opaque'],metric),times,wire,
  matchingPortSeen:flag(custody?.matchingPortSeen),
  reply:['reviewed-match','other'].includes(custody?.reply)?custody.reply:null,
  staging:'not-observable-at-test-boundary',
  downloadMs:metric(output?.downloadMs),pageCount:metric(output?.pageCount),
  reopened:keys(output,['sameAsFixture','translated','sourceRetained','neighborRetained','partRetained'],flag),
  requestToCloseMs:elapsed(times.closedAt,times.matchedSentAt),requestToReplyMs:elapsed(times.replyAt,times.matchedSentAt),
  saveToReopenObservationMs:output?.reopened===true?elapsed(metric(reopenObservedAt),times.saveAt):null};
}
