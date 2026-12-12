// Stash only plain recognized rows, not PDF pages, bitmaps, or model sessions.
// Keep the OCR workers bounded upstream and the translation engine downstream.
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

// Small or constrained devices keep the original single worker; omit costly
// parallel setup on short files. Never change page count, crops or OCR engine.
export function chooseImageLanes({pages,memory,cores,pointer}){
 return pages>=12&&memory>=8&&cores>=8&&pointer==='fine'?2:1;
}
export async function scanImageGroups(scan,{first,last,lanes,shouldStop,emit}){
 const width=lanes===2?8:4,maxBuffered=1_500_000;
 for(let start=first;start<=last&&!shouldStop();start+=width){
  const end=Math.min(start+width-1,last);
  let cursor=start,bytes=0,error=null;
  const held=new Map();
  const accept=(page,data)=>{
   if(error||shouldStop()||page<cursor||page>end||held.has(page))return;
   const size=JSON.stringify(data).length*2;
   if(bytes+size>maxBuffered){error=new Error('OCR pending page buffer full');return;}
   bytes+=size;held.set(page,[data,size]);
   while(held.has(cursor)&&!shouldStop()){
    const [value,cost]=held.get(cursor);
    held.delete(cursor);bytes-=cost;emit(cursor++,value);
   }
  };
  const stopped=()=>error!==null||shouldStop();
  const work=[Promise.resolve().then(()=>scan(start,Math.min(start+3,end),accept,stopped))];
  if(start+4<=end)work.push(Promise.resolve().then(()=>scan(start+4,end,accept,stopped)));
  const result=await Promise.allSettled(work);
  if(shouldStop())return;
  if(error)throw error;
  const failed=result.find(x=>x.status==='rejected');
  if(failed)throw failed.reason;
  if(cursor!==end+1)throw Error('OCR worker did not deliver a complete range');
 }
}
