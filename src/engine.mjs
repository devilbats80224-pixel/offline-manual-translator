const decoded=s=>Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : Uint8Array.from(atob(s),c=>c.charCodeAt(0));
let worker=null,ready=null,serial=0,waiting=new Map(),progressReporter,workerURL=null;
function closeWorker(reason){
 const previous=worker;worker=null;ready=null;
 previous?.terminate();
 if(workerURL)URL.revokeObjectURL(workerURL);workerURL=null;
 for(const p of waiting.values())p.reject(Error(reason));
 waiting.clear();
}
addEventListener('pagehide',()=>closeWorker('頁面已關閉或離開。'));
function call(type,rest={}){
 const id=++serial;
 return new Promise((resolve,reject)=>{
  waiting.set(id,{resolve,reject});
  try{worker.postMessage({type,id,...rest});}catch(err){waiting.delete(id);reject(err);}
 });
}
function prepare(progress){
 if(ready)return ready;
 const assets=new Map(Array.from(document.querySelectorAll('script[data-resource]'),e=>[e.dataset.resource,e]));
 const script=document.querySelector('script[data-translation-worker]');
 if(!script||!assets.size)throw Error('找不到單檔內嵌的翻譯引擎。');
 progressReporter=progress;
 const url=URL.createObjectURL(new Blob([script.textContent],{type:'text/javascript'}));
 try{worker=new Worker(url,{name:'offline-translation'});workerURL=url;}
 catch(err){URL.revokeObjectURL(url);throw err;}
 const current=worker;
 current.onmessage=({data})=>{
  if(current!==worker)return;
  if(workerURL===url){URL.revokeObjectURL(url);workerURL=null;}
  if(data.type==='asset'){
   let raw;
   try{const n=assets.get(data.name);if(n)raw=decoded(n.textContent.trim());}catch{}
   if(raw)current.postMessage({type:'asset-result',id:data.id,asset:raw.buffer},[raw.buffer]);
   else current.postMessage({type:'asset-result',id:data.id,failure:true});
  }else if(data.type==='progress')progressReporter?.(data.phase,data.name);
  else if(data.type==='result'){
   const p=waiting.get(data.id);if(!p)return;
   waiting.delete(data.id);if(data.error)p.reject(Error(data.error));else p.resolve(data.value);
  }
 };
 current.onerror=()=>{URL.revokeObjectURL(url);if(current===worker)closeWorker('本機翻譯執行緒無法啟動。');};
 ready=call('prepare',{resources:[...assets.keys()]}).catch(e=>{if(current===worker)closeWorker(e.message);throw e;});
 return ready;
}
const session={async translate(t,opts){
 if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
 await prepare(progressReporter);
 const result=await call('translate',{text:t});
 if(opts?.signal?.aborted)throw new DOMException('已暫停','AbortError');
 return result;
}};
export async function openEngine(progress){await prepare(progress);return session;}
