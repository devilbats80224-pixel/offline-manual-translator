// Installed only in the invented, offline format-smoke browser. Observe the
// actual transport without changing its URL, arguments, response or deadline.
// Worker IDs and message contents never leave this function.
export function installFormatAutoLifecycleWitness(){
 const started=performance.now(), now=()=>Math.max(0,Math.min(600000,Math.floor(performance.now()-started)));
 let active=true;
 const operations=Object.create(null), timeline=[], maxima={workers:0,errors:0,terminated:0,overflow:0};let firstOcrLoad=null,lastSampleAt=null,maxSampleGapMs=0;
 const cap=n=>Math.min(10000,n+1);
 const names=['ocr-load','ocr-language','ocr-init','ocr-parameters','ocr-recognize','translation-prepare','translation-inference','translation-asset','pdf-page','pdf-operators','pdf-text','native-review','native-scoped','native-global-reply','canvas-draw','canvas-read'];
 const bucket=k=>operations[k]??=( {posts:0,replies:0,rejected:0,progress:0,lastPost:null,lastReply:null,lastProgress:null} );
 function mark(k,kind){
  if(!active||!names.includes(k))return;
  const v=bucket(k),field=kind==='posts'?'lastPost':kind==='progress'?'lastProgress':'lastReply';
  v[kind]=cap(v[kind]);v[field]=now();
  if(k==='ocr-load'&&kind==='posts'&&!firstOcrLoad)firstOcrLoad={atMs:v[field],queue:[...document.querySelectorAll('#queue .doc-tab')].slice(0,8).map(tab=>tab.dataset.stage==='ready'?'ready':tab.dataset.stage==='pending'?'pending':'other')};
 }
 const ocr={load:'ocr-load',loadLanguage:'ocr-language',initialize:'ocr-init',setParameters:'ocr-parameters',recognize:'ocr-recognize'};
 const pdf={GetPage:'pdf-page',GetOperatorList:'pdf-operators',GetTextContent:'pdf-text'};
 const requests={prepare:'translation-prepare',translate:'translation-inference','asset-result':'translation-asset'};
 const own=(record,key)=>Object.hasOwn(record,key)?record[key]:undefined;
 const safeID=x=>typeof x==='number'&&Number.isSafeInteger(x)||typeof x==='string'&&x.length<=96;
 const Native=globalThis.Worker;
 if(typeof Native==='function'){
  globalThis.Worker=new Proxy(Native,{construct(target,args,newTarget){
   const worker=Reflect.construct(target,args,newTarget);
   if(!active)return worker;
   maxima.workers=cap(maxima.workers);
   const known=new Map(), translation=new Map(), pdfPending=new Map();
   function remember(map,id,key){
    if(!safeID(id))return;
    if(map.size>=256&&!map.has(id)){maxima.overflow=cap(maxima.overflow);return;}
    map.set(id,key);
   }
   function reply(map,id,error=false){
    const k=map.get(id);if(!k)return;
    map.delete(id);mark(k,error?'rejected':'replies');
   }
   function post(d){
    if(!active||!d||typeof d!=='object')return;
    const action=own(d,'action'),type=own(d,'type'),kind=own(d,'kind');
    if(Object.hasOwn(ocr,action)){
     const key=ocr[action];mark(key,'posts');remember(known,own(d,'jobId'),key);
    }else if(Object.hasOwn(requests,type)){
     const key=requests[type];mark(key,'posts');
     if(type!=='asset-result')remember(translation,own(d,'id'),key);
    }else if(Object.hasOwn(pdf,action)){
     const key=pdf[action];mark(key,'posts');remember(pdfPending,own(d,'callbackId')??own(d,'streamId'),key);
    }else if(kind==='review'||kind==='scoped-review')mark(kind==='review'?'native-review':'native-scoped','posts');
   }
   const send=worker.postMessage,terminate=worker.terminate;
   worker.postMessage=function(...args){try{post(args[0]);}catch{}return Reflect.apply(send,this,args);};
   worker.terminate=function(...args){if(active)maxima.terminated=cap(maxima.terminated);return Reflect.apply(terminate,this,args);};
   worker.addEventListener('message',({data:d})=>{
    try{
     if(!active||!d||typeof d!=='object')return;
     const action=own(d,'action'),status=own(d,'status'),type=own(d,'type'),kind=own(d,'kind');
     if(Object.hasOwn(ocr,action)){
      const key=ocr[action];
      if(status==='resolve'||status==='reject'){
       // Tesseract replies carry the same action/jobId; only count a
       // correlated reply, never a progress message, as a completion.
       reply(known,own(d,'jobId'),status==='reject');
      }else if(status==='progress')mark(key,'progress');
     }else if(type==='result')reply(translation,own(d,'id'),Boolean(own(d,'error')));
     else if(type==='asset')mark('translation-asset','replies');
     else if(type==='progress')mark('translation-prepare','progress');
     else if(kind==='native-reviewed'||kind==='native-omission-child-ready')mark('native-global-reply','replies');
     else if(own(d,'callback')===1||own(d,'callback')===2)reply(pdfPending,own(d,'callbackId'),own(d,'callback')===2);
     // PDF.js operator-list streams use numeric stream controls; no
     // completion is inferred unless a callback is explicitly paired.
    }catch{}
   });
   for(const event of ['error','messageerror'])worker.addEventListener(event,()=>{if(active)maxima.errors=cap(maxima.errors);});
   return worker;
  }});
 }
 // Rendering activity is only a typed count of real canvas operations, not
 // proof a PDF render completed. No pixels/arguments/return values inspected.
 const proto=globalThis.CanvasRenderingContext2D?.prototype;
 for(const [method,key] of [['drawImage','canvas-draw'],['getImageData','canvas-read']]){
  if(typeof proto?.[method]!=='function')continue;
  const original=proto[method];
  proto[method]=function(...args){mark(key,'posts');try{const value=Reflect.apply(original,this,args);mark(key,'replies');return value;}catch(error){mark(key,'rejected');throw error;}};
 }
 const el=id=>document.getElementById(id);
 const stages=['source-open','page-open','render','whole-image','suspect-crop','image-crop','wordmark','ready','band-cleanup'];
 const bounded=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;
 function sample(){
  const sampledAt=now();if(lastSampleAt!==null)maxSampleGapMs=Math.max(maxSampleGapMs,sampledAt-lastSampleAt);lastSampleAt=sampledAt;
  const tabs=[...document.querySelectorAll('#queue .doc-tab')].slice(0,8);
  const status=el('status')?.textContent??'';
  let phase='other',imagePage=null,imageTotal=null;
  const collected=/^正在處理圖片：已整理 (\d{1,3}) \/ (\d{1,3}) 頁。$/u.exec(status);
  const scanning=/^離線辨識圖片：第 (\d{1,3}) \/ (\d{1,3}) 頁。$/u.exec(status);
  if(collected||scanning){phase=collected?'image-collected':'image-scanning';imagePage=Number((collected??scanning)[1]);imageTotal=Number((collected??scanning)[2]);}
  else if(status.startsWith('已辨識 ')||status.startsWith('已逐頁辨識'))phase='image-finished';
  else if(status.startsWith('讀取 '))phase='source-read';
  else if(status.startsWith('正在讀本檔案內嵌')||status.startsWith('正在等本檔案內嵌'))phase='engine-assets';
  const stage=[0,1].flatMap(lane=>{
   const raw=el('progress')?.dataset?.['ocrPhase'+lane];if(typeof raw!=='string'||raw.length>110)return [];
   try{
    const [state,page,crop,total,pixels,at]=JSON.parse(raw);
    if(!stages.includes(state)||bounded(page,400)===null||bounded(crop,16)===null||bounded(total,16)===null||crop>total||bounded(pixels,4900000)===null||bounded(at,600000)===null)return [];
    return [{lane,state,page,crop,total,pixels,atMs:at}];
   }catch{return [];}
  });
  const aftercare= tabs.flatMap((tab,index)=>{
   const raw=tab.dataset.postBodyAftercare;if(typeof raw!=='string'||raw.length>240)return [];
   try{const v=JSON.parse(raw),safe=Object.fromEntries(['contextualFlushStartMs','contextualFlushMs','bodyLearningStartMs','bodyLearningMs','figureConsumeStartMs','figureConsumeMs'].flatMap(k=>bounded(v?.[k],600000)===null?[]:[[k,v[k]]]));return Object.keys(safe).length?[{index,...safe}]:[];}catch{return [];}
  });
  const s={phase,imagePage,imageTotal,stage,aftercare,queue:tabs.map(t=>t.dataset.stage==='ready'?'ready':t.dataset.stage==='pending'?'pending':'other'),running:el('stop')?.disabled===false,error:el('status')?.dataset.bad==='true'};
  const key=JSON.stringify(s);
  if(key!==last){last=key;if(timeline.length<100)timeline.push({atMs:now(),...s});else maxima.overflow=cap(maxima.overflow);}
 }
 let last='';
 const timer=setInterval(sample,1000);
 Object.defineProperty(globalThis,'__formatAutoLifecycleWitness',{value(){
  clearInterval(timer);sample();active=false;
  const elapsed=now();
  return {elapsedMs:elapsed,...maxima,maxSampleGapMs,firstOcrLoad,operations:Object.fromEntries(Object.entries(operations).map(([key,v])=>[key,{posts:v.posts,replies:v.replies,rejected:v.rejected,progress:v.progress,lastPostAgeMs:v.lastPost===null?null:elapsed-v.lastPost,lastReplyAgeMs:v.lastReply===null?null:elapsed-v.lastReply,lastProgressAgeMs:v.lastProgress===null?null:elapsed-v.lastProgress}])),timeline};
 },configurable:true});
}
