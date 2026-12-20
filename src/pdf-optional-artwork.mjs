// PDF.js object callbacks have no unsubscribe; an unresolved object discarded
// on PDF cleanup can leave such a callback waiting forever. Optional artwork
// must not subscribe. Poll the local resolved store only while still needed.
const limit=220;
const maxTotal=660;
const now=()=>performance.now();
export function readOptionalPdfImage(store,id,{timeoutMs=limit,intervalMs=12,signal,shouldStop}={}){
 const stopped=()=>Boolean(signal?.aborted||shouldStop?.());
 const peek=()=>{
   try{
     if(store.has(id))return {ready:true,value:store.get(id)??null};
   }catch{return {ready:true,value:null};}
   return {ready:false};
 };
 if(!store||typeof store.has!=='function'||typeof store.get!=='function'||stopped())return Promise.resolve(null);
 const first=peek();
 const cap=Math.min(limit,Number.isFinite(timeoutMs)?Math.max(0,timeoutMs):limit);
 if(first.ready||cap===0)return Promise.resolve(first.value??null);
 const interval=Math.min(32,Math.max(1,Number.isFinite(intervalMs)?intervalMs:12));
 const deadline=now()+cap;
 return new Promise(resolve=>{
   let timer,ended=false;
   const done=value=>{
     if(ended)return;
     ended=true;
     clearTimeout(timer);
     signal?.removeEventListener('abort',abort);
     resolve(value??null);
   };
   const abort=()=>done(null);
   const poll=()=>{
     if(ended)return;
     if(stopped()||now()>=deadline){done(null);return;}
     const next=peek();
     if(next.ready){done(next.value);return;}
     timer=setTimeout(poll,Math.min(interval,Math.max(1,deadline-now())));
   };
   signal?.addEventListener('abort',abort,{once:true});
   if(stopped()){done(null);return;}
   timer=setTimeout(poll,Math.min(interval,cap));
 });
}

export function createOptionalPdfArtworkWait({timeoutMs=limit,totalMs=maxTotal,intervalMs,signal,shouldStop}={}){
 let remaining=Math.min(maxTotal,Number.isFinite(totalMs)?Math.max(0,totalMs):maxTotal);
 const cap=Math.min(limit,Number.isFinite(timeoutMs)?Math.max(0,timeoutMs):limit);
 const stopped=()=>Boolean(signal?.aborted||shouldStop?.());
 return {stopped,async read(store,id){
   if(stopped())return null;
   const start=now();
   try {
     const result=await readOptionalPdfImage(store,id,{timeoutMs:Math.min(cap,remaining),intervalMs,signal,shouldStop});
     return stopped()?null:result;
   }finally {
     remaining=Math.max(0,remaining-(now()-start));
   }
 }};
}
