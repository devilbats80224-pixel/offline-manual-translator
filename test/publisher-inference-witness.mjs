// Browser-only observer for a SHA-pinned public-source CI fixture. The
// worker's transport is untouched; only bounded timings/counts leave the
// page. Arguments, IDs, draft/source/error text are never reported.
export const publisherNeedsInferenceWitness=id=>id==='lam9400'||id==='lam9600vat';
export function installPublisherInferenceWitness(g=globalThis){
 const Native=g.Worker;
 if(typeof Native!=='function')return;
 // Existing local request observer reports only typed counts and bounded
 // provenance areas. No raw query, context identity or result leaves page.
 Object.defineProperty(g,'__observeLocalModelRequests',{value:true});
 const states=new Map(),bound=new WeakMap();
 const clock=()=>Math.floor(g.performance.now());
 const inc=(s,k)=>{s[k]=Math.min(10_000,s[k]+1);};
 class ObservedWorker extends Native{
  constructor(uri,options){
   super(uri,options);
   const lane=options?.name==='offline-translation'?'primary':
    options?.name==='offline-translation-aux'?'auxiliary':null;
   if(!lane)return;
   const s=states.get(lane)??{starts:0,prepares:0,ready:0,requests:0,replies:0,errors:0,stop:0};
   states.set(lane,s);inc(s,'starts');
   const pending=new Map(),entry={s,pending};
   bound.set(this,entry);s.current=entry;
   this.addEventListener('message',({data})=>{
    const known=pending.get(data?.id);
    if(data?.type!=='result'||!known)return;
    pending.delete(data.id);
    if(data.error)inc(s,'errors');
    if(known.kind==='prepare'&&!data.error)inc(s,'ready');
    if(known.kind==='translate')inc(s,'replies');
   });
   this.addEventListener('error',()=>inc(s,'errors'));
  }
  postMessage(message,...rest){
   const result=super.postMessage(message,...rest),entry=bound.get(this);
   if(!entry||!['prepare','translate'].includes(message?.type)||!Number.isSafeInteger(message.id))return result;
   const {s,pending}=entry,kind=message.type;
   if(pending.size<16)pending.set(message.id,{kind,at:clock()});
   inc(s,kind==='prepare'?'prepares':'requests');
   return result;
  }
  terminate(){
   const result=super.terminate(),entry=bound.get(this);
   if(entry){inc(entry.s,'stop');entry.pending.clear();}
   return result;
  }
 }
 g.Worker=ObservedWorker;
 Object.defineProperty(g,'__publisherInferenceWitness',{value:()=>['primary','auxiliary'].flatMap(lane=>{
  const s=states.get(lane);
  if(!s)return [];
  const {starts,prepares,ready,requests,replies,errors,stop,current}=s;
  const pending=current.pending.size;
  const oldestMs=pending?Math.min(600_000,Math.max(0,clock()-Math.min(...[...current.pending.values()].map(v=>v.at)))):null;
  return [{lane,starts,prepares,ready,requests,replies,errors,stop,pending,oldestMs}];
 })});
}

// A test-only timestamp when the requested page's body card becomes visible
// in the existing results DOM; this is not elapsed translation or app state.
// No text, DOM attributes, or application callbacks are intercepted.
export function installPublisherSelectedBodyWitness(pageNumber,g=globalThis){
 if(!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>400||
    typeof g.MutationObserver!=='function'||!g.document)return;
 let selectedBodyCardFirstObservedMs=null;
 const started=Math.floor(g.performance.now());
 const read=()=>({pageNumber,selectedBodyCardFirstObservedMs});
 Object.defineProperty(g,'__publisherSelectedBodyWitness',{value:read});
 const resultsReady=()=>{
  const result=g.document.getElementById('results');
  if(!result)return;
  const check=()=>{
   if(result.children[pageNumber-1]?.tagName!=='SECTION')return;
   const at=Math.floor(g.performance.now())-started;
   selectedBodyCardFirstObservedMs=Number.isSafeInteger(at)&&at>=0&&at<=600000?at:null;
   observer.disconnect();
  };
  const observer=new g.MutationObserver(check);
  observer.observe(result,{childList:true});
  check();
 };
 if(g.document.readyState==='loading')g.document.addEventListener('DOMContentLoaded',resultsReady,{once:true});
 else resultsReady();
}
