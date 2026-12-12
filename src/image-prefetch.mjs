// Stash only plain recognized rows, not PDF pages, bitmaps, or model sessions.
// Keep one OCR worker upstream and the translation engine downstream.
export function prefetchImagePages(produce,{maxBytes=1_500_000}={}){
 const controller=new AbortController(),ready=new Map(),waiters=new Set();
 let bytes=0,done=false;
 const signal=controller.signal;
 const wake=()=>{for(const notify of waiters)notify();waiters.clear();};
 const emit=(page,data)=>{
   if(signal.aborted)return;
   const size=JSON.stringify(data).length*2;
   if(bytes+size>maxBytes){controller.abort();return;}
   bytes+=size;
   ready.set(page,{data,size});wake();
 };
 const settled=Promise.resolve().then(()=>produce(emit,signal))
   .catch(()=>{}).finally(()=>{done=true;wake();});
 return {
   async take(page){
     while(!ready.has(page)&&!done&&!signal.aborted)
       await new Promise(resolve=>waiters.add(resolve));
     const item=ready.get(page);
     if(!item)return null;
     bytes-=item.size;ready.delete(page);return item.data;
   },
   cancel(){controller.abort();wake();},
   async close(){controller.abort();wake();await settled;ready.clear();},
 };
}
