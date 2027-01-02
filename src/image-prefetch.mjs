import {tagOCRFailure,readOCRFailure} from './ocr-first-failure.mjs';
import {createAdaptivePageWorkController,chooseNativePagePreparationWidth,nativePageWorkCost,readBrowserPagePressure} from './bounded-page-work.mjs';
// Stash only plain recognized rows, not PDF pages, bitmaps, or model sessions.
// Keep the OCR workers bounded upstream and the translation engine downstream.
// One existing bounded prefetch session may be assigned to the actual image
// work owner of a mixed batch. Prefer the selected eligible document, else
// the first eligible document in the same original queue order.
export function chooseBatchImagePrefetchOwner(jobs,selected,{enabled,onePage,finished,awaitingImages}={}){
 if(enabled!==true||onePage===true||!Array.isArray(jobs)||typeof finished!=='function'||typeof awaitingImages!=='function')return null;
 const candidates=jobs.filter(j=>j?.doc&&typeof j.doc.scanIllustrations==='function'&&j.doc.hasEnglish!==false&&!finished(j)&&awaitingImages(j)&&Array.isArray(j.imageSections)&&Array.isArray(j.doc.sections)&&j.imageSections.length<j.doc.sections.length);
 return candidates.includes(selected)?selected:candidates[0]??null;
}
export function prefetchImagePages(produce,{maxBytes,owner=null,readPressure=readBrowserPagePressure}={}){
 const controller=new AbortController(),ready=new Map(),waiters=new Set();
 let bytes=0,done=false,revoked=false,ownerValid=true,firstFailure=null;
 const sourceDocument=owner?.doc??null,sourceSections=sourceDocument?.sections;
 const ownedBy=job=>{if(!owner||job!==owner)return false;return ownerValid=ownerValid&&!revoked&&owner.doc===sourceDocument&&sourceDocument?.sections===sourceSections;};
 const signal=controller.signal;
 const wake=()=>{for(const notify of waiters)notify();waiters.clear();};
 const sourceCurrent=()=>{if(!owner||ownedBy(owner))return !revoked;revoked=true;controller.abort();ready.clear();bytes=0;wake();return false;};
 const emit=(page,data)=>{
   if(signal.aborted||!sourceCurrent())return false;
   const size=JSON.stringify(data).length*2;
   if(!sourceCurrent()||signal.aborted)return false;
   if(ready.has(page))return false;
   bytes+=size;
   ready.set(page,{data,size});wake();return true;
 };
 // Capacity is an admission hint for the NEXT page, never a reason to
 // abandon a completed recognition result. In-flight pages may finish while
 // pressure is high; their records stay current until a real consumer drain.
 const canAcceptNext=()=>{
  if(!sourceCurrent()||signal.aborted)return false;
  if(!ready.size)return true;
  try{
   if(readPressure()===true)return false;
   if(Number.isFinite(maxBytes)&&maxBytes>0)return bytes<maxBytes;
   const m=globalThis.performance?.memory,available=m?.jsHeapSizeLimit-m?.usedJSHeapSize;
   if(Number.isFinite(available)&&available>0)return bytes<available;
   const device=globalThis.navigator?.deviceMemory;
   return Number.isFinite(device)&&device>0?bytes<device*1024**3*.01:ready.size===0;
  }catch{return false;}
 };
 emit.canAcceptNext=canAcceptNext;
 emit.pendingBytes=()=>bytes;
 emit.waitForCapacity=async()=>{while(sourceCurrent()&&!signal.aborted&&!canAcceptNext())await new Promise(resolve=>waiters.add(resolve));return sourceCurrent()&&!signal.aborted;};
 const settled=Promise.resolve().then(()=>{if(sourceCurrent()&&!signal.aborted)return produce(emit,signal);})
   .catch(error=>{if(!firstFailure&&readOCRFailure(error))firstFailure=error;}).finally(()=>{done=true;wake();});
 return {
   ownedBy,
   failure(){return done?firstFailure:null;},
   hasReady(page){return sourceCurrent()&&Number.isSafeInteger(page)&&ready.has(page);},
   readyPages(){return sourceCurrent()?[...ready.keys()].filter(Number.isSafeInteger).sort((a,b)=>a-b):[];},
   // The live body scheduler may consume its already-ready next ordered
   // page at a safe commit boundary. Never wait for OCR here or choose an
   // unrelated page; retain buffer custody if the admission callback holds.
   takeReadyNow(page,eligible){
    if(!sourceCurrent()||!Number.isSafeInteger(page)||typeof eligible!=='function')return null;
    const item=ready.get(page);if(!item)return null;
    try{if(eligible(page,item.data)!==true||!sourceCurrent()||ready.get(page)!==item)return null;}catch{return null;}
    bytes-=item.size;ready.delete(page);wake();return {page,data:item.data};
   },
   async take(page){
     while(sourceCurrent()&&!ready.has(page)&&!done&&!signal.aborted)
       await new Promise(resolve=>waiters.add(resolve));
     if(!sourceCurrent())return null;
     const item=ready.get(page);
     if(!item)return null;
     bytes-=item.size;ready.delete(page);wake();return item.data;
   },
   async takeReady(page,eligible=()=>false){
   while(true){
    if(!sourceCurrent())return null;
    let chosen=ready.has(page)?page:null;
    if(chosen===null)for(const [p,item] of ready)if(p>page&&eligible(p,item.data)){chosen=p;break;}
    if(chosen!==null){if(!sourceCurrent())return null;const item=ready.get(chosen);bytes-=item.size;ready.delete(chosen);wake();return {page:chosen,data:item.data};}
    if(done||signal.aborted)return null;
    await new Promise(resolve=>waiters.add(resolve));
   }
  },
  // A normal producer EOF preserves already buffered
   // pages. Explicit queue cancellation/closure revokes their custody.
   current(){return sourceCurrent();},
   cancel(){revoked=true;controller.abort();wake();},
   async close(){revoked=true;controller.abort();wake();await settled;ready.clear();},
 };
}

// Ready body pages from independent documents share the existing adaptive
// image-work resource controller. No reservation for a document which has
// not actually committed its next body page, and never two writers for one
// document. An unready/held source falls through to the normal final route.
export function createReadyDocumentImageWork({controller,ready,costAt,work,current=()=>true,externalBytes=()=>0,onActive=()=>{}}={}){
 const pending=new Set(),active=new Map(),blocked=new Map();let settling=false;
 const live=()=>current()===true&&controller.current();
 const bytes=()=>[...active.values()].reduce((n,r)=>n+r.cost.bytes,0);
 const publish=()=>onActive({count:active.size,bytes:bytes()});
 function pump(){
  if(!live())return;
  for(const job of pending){
   if(active.has(job))continue;
   const page=ready(job);
   if(!Number.isSafeInteger(page)||page<1||blocked.get(job)===page){pending.delete(job);continue;}
   const cost=costAt(job,page);
   if(!controller.available({first:0,last:0,costAt:()=>cost,activeCount:active.size,activeBytes:bytes()+externalBytes()}))continue;
   pending.delete(job);const start=controller.now(),record={cost,task:null};active.set(job,record);publish();
   record.task=Promise.resolve().then(()=>work(job,page)).then(ok=>{if(Number.isSafeInteger(ok?.heldPage))blocked.set(job,ok.heldPage);else if(!ok)blocked.set(job,page);},()=>blocked.set(job,page))
    .then(()=>controller.observe({elapsedMs:controller.now()-start,costs:[cost],activeBytes:Math.max(0,bytes()-cost.bytes)+externalBytes()}))
    .catch(()=>{}).finally(()=>{active.delete(job);publish();pump();});
  }
 }
 return Object.freeze({
  notify(job){if(!settling&&live()){pending.add(job);pump();}},
  async finish(){settling=true;pump();while(active.size){await Promise.race([...active.values()].map(r=>r.task));pump();}pending.clear();publish();},
  active:()=>active.size
 });
}
// Source census is a workload hint only: it grants no authority about
// recognized text, crop completeness, or physical ownership.
export function sourceImageWorkload(doc,first,last){
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1||last<first||
    !Array.isArray(doc?.sections)||last>doc.sections.length||typeof doc.graphicInventoryAt!=='function')return null;
 try{
  const rows=[];
  for(let p=first;p<=last;p++){
   const census=doc.graphicInventoryAt(p);
   if(doc.sections[p-1]?.p!==p||!census||typeof census.needsQuickScan!=='boolean'||
      !Number.isSafeInteger(census.rasterCount)||census.rasterCount<0||
      !census.needsQuickScan&&census.rasterCount!==0)return null;
   rows.push(census.rasterCount);
  }
  return rows;
 }catch{return null;}
}

// Small light documents or constrained devices retain the original single
// worker. The same maximum two lanes applies to short dense graphic jobs;
// each lane still independently scans its assigned pages/regions unchanged.
// True source inventory distinguishes a vector-only scan from a page with
// no graphical source. This is work scheduling only, not semantic closure.
export function sourceImageRecognitionWorkload(doc,first,last){
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1||last<first||!Array.isArray(doc?.sections)||last>doc.sections.length||typeof doc.graphicInventoryAt!=='function')return null;
 try{const rows=[];for(let p=first;p<=last;p++){const inv=doc.graphicInventoryAt(p);if(doc.sections[p-1]?.p!==p||!inv||typeof inv.needsQuickScan!=='boolean')return null;rows.push(inv.needsQuickScan);}return rows;}catch{return null;}
}
const MiB=1024*1024,OCR_WORKER_RESERVE=48*MiB;
// Same resource/recognition workload has the same ceiling on any pointer
// device. The fixed four-lane ceiling is the existing tested OCR engine
// capacity, not a phone/desktop classifier. Real runtime feedback below
// selects the actual live worker count, never this advisory maximum alone.
function imageLaneCeiling({pages,cores,workload,recognitionWorkload,maxParallel}={}){
 if(!Number.isSafeInteger(pages)||pages<1)return 1;
 const cpu=Number.isFinite(cores)?Math.max(1,Math.floor(cores/2)):1;
 const cap=Math.min(cpu,pages,Number.isSafeInteger(maxParallel)&&maxParallel>=1?maxParallel:pages);
 const real=Array.isArray(recognitionWorkload)&&recognitionWorkload.length===pages&&recognitionWorkload.every(x=>typeof x==='boolean')?recognitionWorkload.filter(Boolean).length:null;
 if(real!==null)return Math.max(1,Math.min(cap,real));
 if(!Array.isArray(workload)||workload.length!==pages)return cap;
 const values=Array.from({length:pages},(_,i)=>Object.getOwnPropertyDescriptor(workload,String(i)));
 if(values.some(d=>!d||!Object.hasOwn(d,'value')||!Number.isSafeInteger(d.value)||d.value<0))return cap;
 return Math.max(1,Math.min(cap,values.filter(d=>d.value>0).length||cap));
}
export function chooseImageLanes(options={}){
 const cap=imageLaneCeiling(options),bytes=Number.isFinite(options.bytes)&&options.bytes>0?options.bytes:16*MiB;
 return chooseNativePagePreparationWidth({...options,bytes,capacityKind:'document',maxWidth:cap,pageCost:{bytes:64*MiB+OCR_WORKER_RESERVE,work:1,known:false}});
}
export function createImageWorkController(options={}){
 const cap=imageLaneCeiling(options);
 return createAdaptivePageWorkController({...options,capacityKind:'document',maxWidth:cap,pageCost:{bytes:64*MiB+OCR_WORKER_RESERVE,work:1,known:false}});
}
// Current source raster dimensions are a potential decode reservation,
// not actual worker heap availability. True allocated pixel surfaces are
// measured separately by the current OCR session as it operates.
export function imagePageWorkCost(doc,page,photoOnly=false){
 if(photoOnly)return Object.freeze({bytes:MiB,work:1,known:true,decodedBytes:0,needsWorker:false});
 const base=nativePageWorkCost(doc,page-1);try{
  const s=doc?.sections?.[page-1],v=s?.view,w=v?.width,h=v?.height,inv=doc?.graphicInventoryAt?.(page);
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0||!inv)return base;
  if(inv.needsQuickScan===false)return Object.freeze({bytes:MiB,work:1,known:true,decodedBytes:0,needsWorker:false});
  const zoom=Math.min(2.5,2200/Math.max(w,h)),pixels=Math.ceil(w*zoom)*Math.ceil(h*zoom),canvasBytes=pixels*4;
  if(!Number.isSafeInteger(canvasBytes)||canvasBytes<=0)return base;
  const known=base.known||inv.rasterCount===0&&inv.unboundRaster!==true&&inv.annotationUnknown!==true;
  return Object.freeze({bytes:base.bytes+canvasBytes*2,work:base.work+pixels/1e6,known,decodedBytes:base.decodedBytes,canvasBytes,needsWorker:true});
 }catch{return base;}
}

// Count actually requested OCR modes, not planned crops or source coverage.
// No OCR text, raster bytes, device identifiers or ownership proof retained.
export function createImageRecognitionCounter(){
 const counts={wholeImage:0,suspectCrop:0,imageCrop:0,other:0,completed:0};
 return Object.freeze({
  start(stage,mode){
   const regular=mode===undefined||mode===11;
   const key=stage==='whole-image'&&regular?'wholeImage':stage==='suspect-crop'&&mode===7?'suspectCrop':stage==='image-crop'&&regular?'imageCrop':'other';
   if(counts[key]<Number.MAX_SAFE_INTEGER)counts[key]++;
  },
  complete(){if(counts.completed<Number.MAX_SAFE_INTEGER)counts.completed++;},
  snapshot(){return {...counts};}
 });
}
export async function scanImageGroups(scan,{first,last,lanes,shouldStop,emit,emitReady=false,readyPhotoPages=[],controller=null,costAt,resources,releaseResources,onLanes,alreadyReady,buffer=emit}){
 const pages=last-first+1,known=new Set(Array.isArray(readyPhotoPages)?readyPhotoPages.filter(p=>Number.isSafeInteger(p)&&p>=first&&p<=last):[]);
 // Known pure-photo pages emit their tiny existing proof records without
 // running OCR. Do not strand the other recognition lane behind a band
 // barrier when the next genuinely unclassified page is farther ahead.
 if(!Number.isSafeInteger(lanes)||lanes<1)throw new RangeError('OCR lane count');
 const width=pages;
 const canAcceptNext=()=>typeof buffer?.canAcceptNext!=='function'||buffer.canAcceptNext();
 const waitForCapacity=()=>typeof buffer?.waitForCapacity==='function'?buffer.waitForCapacity():Promise.resolve(true);
 for(let start=first;start<=last&&!shouldStop();start+=width){
  const end=Math.min(start+width-1,last);
  let cursor=start,bytes=0,error=null;
  const held=new Map(),seen=new Set();
  const accept=(page,data)=>{
   if(error||shouldStop()||page<start||page>end||held.has(page)||seen.has(page))return;
   if(emitReady){seen.add(page);emit(page,data);while(seen.has(cursor))cursor++;return;}
   if(page<cursor)return;
   const size=JSON.stringify(data).length*2;
   bytes+=size;held.set(page,[data,size]);
   while(held.has(cursor)&&!shouldStop()){
    const [value,cost]=held.get(cursor);
    held.delete(cursor);bytes-=cost;emit(cursor++,value);
   }
  };
  const stopped=()=>error!==null||shouldStop();
  // Keep the same bounded band, but let either initialized lane claim the
  // next source page as soon as it finishes. Fixed half-ranges leave a healthy
  // worker idle behind a long crop on the other lane. Only a successful
  // complete page scan may enter the existing ordered publication buffer.
  let unclaimed=start;
  async function laneWork(lane){
   while(!stopped()){
    if(!canAcceptNext()&&!await waitForCapacity())return;
    const page=unclaimed++;if(page>end)return;
    let delivered=false,value;
    try{
     await scan(page,page,(p,data)=>{
      if(stopped())return;
      if(p!==page||delivered){error??=new Error('OCR source lane delivered an invalid page');return;}
      delivered=true;value=data;
     },stopped,lane);
     if(stopped())return;
     if(!delivered){error??=new Error('OCR worker did not deliver a complete range');return;}
     accept(page,value);
    }catch(e){error??=e;throw e;}
   }
  }
  let result;
  if(controller){
   // Existing lanes remain reusable in this document. Track only live
   // page work and the real source/worker backing reservation; retired
   // lanes are not relaunched until the measured controller allows it.
   const active=new Map(),snapshot=()=>{try{return resources?.()??{workerLanes:[],rasters:[]};}catch{return {workerLanes:[],rasters:[]};}};
   const cost=page=>{try{return costAt?.(page)??{bytes:64*MiB,work:1,known:false,decodedBytes:0};}catch{return {bytes:64*MiB,work:1,known:false,decodedBytes:0};}};
   const report=()=>{try{onLanes?.(active.size);}catch{/* Passive only. */}};
   const reservation=(snap)=>{
    const workers=new Set(snap.workerLanes),pixels=new Map(snap.rasters.map(r=>[r.lane,r.bytes]));let bytes=workers.size*OCR_WORKER_RESERVE+(buffer?.pendingBytes?.()??0);
    for(const [lane,r]of active)bytes+=Math.max(r.cost.bytes,pixels.get(lane)??0)+(workers.has(lane)||r.cost.needsWorker===false?0:OCR_WORKER_RESERVE);return bytes;
   };
   const launch=(lane,page)=>{const entered=controller.now(),pageCost=cost(page);let delivered=false,value;
    const promise=Promise.resolve().then(()=>scan(page,page,(p,data)=>{if(stopped())return;if(p!==page||delivered){error??=new Error('OCR source lane delivered an invalid page');return;}delivered=true;value=data;},stopped,lane)).then(()=>{if(!delivered&&!stopped())error??=new Error('OCR worker did not deliver a complete range');return {lane,page,delivered,value,elapsed:controller.now()-entered};},failure=>{if(!shouldStop())error??=failure;return {lane,page,failure,elapsed:controller.now()-entered};});
    active.set(lane,{promise,cost:pageCost,page});report();
   };
   try{
    while((unclaimed<=end||active.size)&&!stopped()&&controller.current()){
     while(unclaimed<=end&&!stopped()&&canAcceptNext()){
      // The manual fallback may inherit a genuinely staged ahead page
      // from the same current prefetch. It must still pass the downstream
      // ordered current commit; doing its OCR twice cannot strengthen it.
      if(emitReady&&typeof alreadyReady==='function'&&alreadyReady(unclaimed)===true){seen.add(unclaimed++);while(seen.has(cursor))cursor++;continue;}
      const snap=snapshot(),lane=Array.from({length:lanes},(_,i)=>i).find(i=>!active.has(i));if(lane===undefined)break;
      const workerLanes=new Set(snap.workerLanes),baseBytes=reservation(snap),page=unclaimed,c=cost(page),reserved={...c,bytes:c.bytes+(workerLanes.has(lane)||c.needsWorker===false?0:OCR_WORKER_RESERVE)};
      // Recompute each slot against the current live count and resources,
      // including skipped ready pages or a worker which opened meanwhile.
      if(controller.available({first:page,last:page,activeCount:active.size,activeBytes:baseBytes,costAt:()=>reserved})<1)break;
      launch(lane,unclaimed++);
     }
     if(!active.size){if(unclaimed<=end&&!stopped()&&!canAcceptNext()&&await waitForCapacity())continue;break;}
     const done=await Promise.race([...active.values()].map(r=>r.promise)),slot=active.get(done.lane);active.delete(done.lane);report();
     let observed=null;try{observed=releaseResources?.(done.lane,done.page)??null;}catch{/* Observation cannot supply an authority. */}
     if(done.failure){error??=done.failure;break;}if(stopped()||!controller.current())break;
     if(!done.delivered){error??=new Error('OCR worker did not deliver a complete range');break;}
     accept(done.page,done.value);if(stopped())break;
     // Photo/reading skips never masquerade as successful fast OCR probes.
     // A real canvas must have been observed when the live tracker exists.
     if(!known.has(done.page)&&(!releaseResources||observed?.observed===true)){
      const currentCost={...slot.cost,bytes:Math.max(slot.cost.bytes,observed?.peakBytes??0),work:Math.max(slot.cost.work,(observed?.peakBytes??0)/(4*MiB))};
      await controller.observe({elapsedMs:done.elapsed,costs:[currentCost],activeBytes:reservation(snapshot())});
     }
    }
   }finally{const pending=[...active.entries()];result=await Promise.allSettled(pending.map(([,r])=>r.promise));for(const [lane,r]of pending)try{releaseResources?.(lane,r.page);}catch{}active.clear();report();}
  }else{
   const work=Array.from({length:Math.min(lanes,pages)},(_,lane)=>Promise.resolve().then(()=>laneWork(lane)));
   result=await Promise.allSettled(work);
  }
  if(shouldStop())return;
  if(error)throw error;
  const failed=result.find(x=>x.status==='rejected');
  if(failed)throw failed.reason;
  if(cursor!==end+1)throw Error('OCR worker did not deliver a complete range');
 }
}

// A ready ordinary figure page may compute its reading while an earlier
// page is still recognizing. Publication remains original order, with an
// exact source/context recheck at the final commit. A missing/stale page
// cannot be skipped, and expensive held data is bounded to the current band.
export function createOrderedImageCommitBuffer({next,commit,readPressure=readBrowserPagePressure}={}){
 const staged=new Map();
 const drain=()=>{for(;;){const page=next(),r=staged.get(page);if(!r)break;
  if(r.current()!==true)throw Error('原始圖字來源已變動，請重新辨識。');
  staged.delete(page);commit(page,r.section,r.scan);
  if(next()!==page+1)throw Error('圖字頁面順序不一致，請重新辨識。');
 }};
 return Object.freeze({
  canStage(page){return Number.isSafeInteger(page)&&page>next()&&!staged.has(page)&&(!staged.size||!readPressure());},
  has(page){return staged.has(page);},
  store(page,section,scan,current){
   const expected=next();
   if(!Number.isSafeInteger(page)||page<expected||staged.has(page)||typeof current!=='function'||current()!==true)throw Error('圖字頁面來源已變動，請重新辨識。');
   if(page===expected){commit(page,section,scan);if(next()!==page+1)throw Error('圖字頁面順序不一致，請重新辨識。');drain();return;}
   staged.set(page,{section,scan,current});
  },
  replaceCurrent(page,prior,section,scan,current){
   const r=staged.get(page);if(!r||r.section!==prior||r.current()!==true||typeof current!=='function'||current()!==true)return false;
   staged.set(page,{section,scan,current});return true;
  },
  clear(){staged.clear();}
 });
}

// Reuse only identical small ordinary crop pixels, within the same exact
// OCR worker session and recognition mode. Each caller independently projects
// the raw rows into its own original page/owner; no confidence confirmation,
// coverage, target, or placement authority is reused. No persistent storage.
function createExactCropRecognitionMemo(){
 const entries=[];let bytes=0,hits=0;
 const maxBytes=8*1024*1024,maxEntries=32,maxRowsChars=128*1024;
 const snapshot=(canvas,mode)=>{
  try{
   const w=canvas.width,h=canvas.height;
   if(mode!==undefined&&mode!==11&&mode!==7||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h*4>maxBytes/2)return null;
   const raw=canvas.getContext('2d').getImageData(0,0,w,h).data;
   if(!(raw instanceof Uint8ClampedArray)||raw.length!==w*h*4||canvas.width!==w||canvas.height!==h)return null;
   return {w,h,mode:mode===7?7:11,pixels:raw.slice()};
  }catch{return null;}
 };
 const equal=(a,b)=>a.mode===b.mode&&a.w===b.w&&a.h===b.h&&a.pixels.length===b.pixels.length&&a.pixels.every((v,i)=>v===b.pixels[i]);
 return {
  snapshot,
  hit(frame){const e=entries.find(x=>equal(x.frame,frame));if(!e)return null;try{const rows=structuredClone(e.rows);hits++;return rows;}catch{return null;}},
  save(frame,canvas,mode,rows){
   if(!Array.isArray(rows)||rows.length===0||rows.length>1500)return;
   try{
    // Only a complete result from unchanged exact pixels. A recognition
    // that saw another crop must not populate the cache.
    const after=snapshot(canvas,mode);if(!after||!equal(frame,after))return;
    const raw=JSON.stringify(rows);if(raw.length>maxRowsChars)return;
    const cost=frame.pixels.byteLength+raw.length*2;if(cost>maxBytes||entries.some(x=>equal(x.frame,frame)))return;
    while(entries.length&&(entries.length>=maxEntries||bytes+cost>maxBytes))bytes-=entries.shift().cost;
    entries.push({frame,rows:structuredClone(rows),cost});bytes+=cost;
   }catch{/* Optional optimisation only. */}
  },
  hits:()=>hits,clear(){entries.length=0;bytes=0;}
 };
}

// Own only initialized workers. Tesseract does not expose its raw handle
// before startup resolves; cancellation can release the caller immediately,
// and terminate that worker only if its handle later arrives.
// Admit at actual recognition task boundaries. One unrelated worker
// continues; selected-page work is always eligible. Existing active tasks
// are never interrupted and normal lanes resume when the holder ends.
function createForegroundRecognitionGate(priority,signal,stopped){
 if(typeof priority?.currentPage!=='function'||typeof priority?.subscribe!=='function')return null;
 const active=new Map(),waiting=new Map();let closed=false,unsubscribe=()=>{};
 function pump(){
  if(closed||signal.aborted)return;
  let page=null;try{const p=priority.currentPage();if(Number.isSafeInteger(p)&&p>0)page=p;}catch{}
  for(const [lane,r] of waiting){
   if(page!==null&&r.page!==page&&[...active.values()].some(p=>p!==page)){
    if(!r.noted){r.noted=true;queueMicrotask(()=>{if(!closed&&waiting.get(lane)===r)try{priority.onDeferred?.();}catch{}});}
    continue;
   }
   waiting.delete(lane);active.set(lane,r.page);let released=false;
   r.resolve(()=>{if(released)return;released=true;active.delete(lane);pump();});
  }
 }
 function close(){if(closed)return;closed=true;unsubscribe();for(const r of waiting.values())r.reject(stopped());waiting.clear();active.clear();}
 const off=priority.subscribe(pump);if(typeof off==='function')unsubscribe=off;
 return {acquire(lane,page){if(closed||signal.aborted)return Promise.reject(stopped());if(active.has(lane)||waiting.has(lane))return Promise.reject(new Error('同一圖片辨識工作不能同時處理兩個區域'));
  return new Promise((resolve,reject)=>{waiting.set(lane,{page,resolve,reject,noted:false});pump();});},close};
}
export function createDocumentOCRSession(open,upstream,priority){
 const controller=new AbortController(),signal=controller.signal;
 const lanes=new Map(),memo=createExactCropRecognitionMemo(),rasterResources=new Map();let firstFailure=null;
 const stopped=()=>new DOMException('已停止本次圖片辨識','AbortError');
 const gate=createForegroundRecognitionGate(priority,signal,stopped);
 function dispose(slot){
  if(!slot.worker||slot.closed)return;
  slot.closed=true;
  const worker=slot.worker;slot.worker=null;
  try{Promise.resolve(worker.close()).catch(()=>{});}catch{/*Already stopped.*/}
 }
 function close(){
  if(!signal.aborted)controller.abort();
  upstream?.removeEventListener('abort',close);
  for(const slot of lanes.values())dispose(slot);
  lanes.clear();rasterResources.clear();memo.clear();gate?.close();
 }
 if(upstream?.aborted)close();
 else upstream?.addEventListener('abort',close,{once:true});
 const awaitActive=task=>{
  if(signal.aborted)return Promise.reject(stopped());
  return new Promise((resolve,reject)=>{
   const abort=()=>reject(stopped());
   signal.addEventListener('abort',abort,{once:true});
   const finish=(f,v)=>{signal.removeEventListener('abort',abort);f(v);};
   Promise.resolve(task).then(v=>finish(resolve,v),e=>finish(reject,e));
  });
 };
 function ensureLane(lane,onBoot){
  if(signal.aborted)return null;
  let slot=lanes.get(lane);
  if(!slot){
   slot={worker:null,boot:null,busy:false,closed:false};
   lanes.set(lane,slot);
   let finish=null;
   const report=completed=>{try{finish?.(completed);}catch{/* Passive timing only. */}};
   slot.boot=Promise.resolve().then(()=>{
    if(signal.aborted)throw stopped();
    try{finish=typeof onBoot==='function'?onBoot():null;}catch{}
    if(signal.aborted)throw stopped();
    return open(lane);
   }).then(worker=>{
    slot.worker=worker;
    if(signal.aborted){dispose(slot);throw stopped();}
    return worker;
   }).then(worker=>{report(true);if(signal.aborted){dispose(slot);throw stopped();}return worker;},error=>{report(false);throw tagOCRFailure(error,'worker-initialize');});
   // A speculative boot may reject while the source render is still in
   // flight. Consume only the unhandled-report branch; recognize awaits
   // this same original promise and preserves the existing failure/close.
   slot.boot.catch(()=>{});
  }
  return slot;
 }
 // An actual source canvas allocation (RGBA extent), not a device RAM
 // query. Keep a full-page surface while its crop is live; release the
 // lane only when its source task has settled. Worker count includes lazy
 // boots so the caller can reserve reused/idle engine memory separately.
 function noteRaster(lane,stage,page,pixels=0){
  if(signal.aborted||!Number.isSafeInteger(lane)||lane<0||!Number.isSafeInteger(page)||page<1)return false;
  let r=rasterResources.get(lane);if(!r||r.page!==page){r={lane,page,base:0,crop:0,peakBytes:0,observed:false};rasterResources.set(lane,r);}
  if(!Number.isSafeInteger(pixels)||pixels<1||!Number.isSafeInteger(pixels*4))return false;const bytes=pixels*4;
  if(stage==='render'||stage==='whole-image'){r.base=bytes;r.crop=0;}
  else if(stage==='crop-render'||stage==='suspect-crop'||stage==='image-crop'){r.crop=bytes;}
  else if(stage==='direct-embedded-image'){r.base=0;r.crop=bytes;}
  else return false;
  r.observed=true;r.peakBytes=Math.max(r.peakBytes,r.base+r.crop);return true;
 }
 function releaseRaster(lane,page){const r=rasterResources.get(lane);if(!r||r.page!==page)return {observed:false,peakBytes:0};rasterResources.delete(lane);return {observed:r.observed,peakBytes:r.peakBytes};}
 return {signal,close,failure:()=>firstFailure,cropReuseHits:memo.hits,noteRaster,releaseRaster,resources:()=>({workerLanes:[...lanes.keys()],rasters:[...rasterResources.values()].map(r=>({lane:r.lane,page:r.page,bytes:r.base+r.crop,peakBytes:r.peakBytes}))}),
 // Called only once the actual illustrated source enters its render.
 // This overlaps the same lazy worker startup with the required PDF
 // render; no recognition, worker reuse across documents, or readiness
 // credit is performed here.
 prepare(lane,onBoot){
  if(signal.aborted||(!Number.isSafeInteger(lane)||lane<0))return false;
  return !!ensureLane(lane,onBoot);
 },async recognize(lane,canvas,mode,ordinaryExactCrop=false,page=null,onStart){
  if(signal.aborted)throw stopped();
  if(!Number.isSafeInteger(lane)||lane<0)throw new Error('不支援的圖片辨識工作編號');
  const frame=ordinaryExactCrop===true?memo.snapshot(canvas,mode):null;
  if(frame){const hit=memo.hit(frame);if(hit&&!signal.aborted)return hit;}
  const release=gate?await gate.acquire(lane,page):null;
  try{onStart?.();}catch{/* timing is never recognition authority */}
  if(signal.aborted){release?.();throw stopped();}
  const slot=ensureLane(lane);
  if(!slot){release?.();throw stopped();}
  if(slot.busy){release?.();throw new Error('同一圖片辨識工作不能同時處理兩個區域');}
  slot.busy=true;
  try{
   let worker;try{worker=await awaitActive(slot.boot);}catch(error){throw tagOCRFailure(error,'worker-initialize',page);}
   if(signal.aborted)throw stopped();
   let rows;try{rows=await awaitActive(worker.recognize(canvas,mode));}catch(error){throw tagOCRFailure(error,'worker-recognize',page);}
   if(frame&&!signal.aborted)memo.save(frame,canvas,mode,rows);
   return rows;
  }catch(error){if(!firstFailure&&readOCRFailure(error))firstFailure=error;close();throw error;}
  finally{slot.busy=false;release?.();}
 }};
}

// A document-wide illustration pass may scan multiple bounded bands on each
// lane. Reuse its immutable PDF source task within each lane only; the caller
// must never reuse a session across selected files or OCR operations.
export function createDocumentIllustrationSession(open, readRange, upstream, isCurrent=()=>true,{sharedSource=false}={}){
 const controller=new AbortController(),signal=controller.signal,slots=new Map();
 const stopped=()=>signal.aborted||!isCurrent();
 const interrupted=()=>new DOMException('已停止本次 PDF 圖片讀取','AbortError');
 let closing,sharedTask=null,cleanupPromise=null;
 function close(){
  if(closing)return closing;
  controller.abort();
  upstream?.removeEventListener('abort',close);
  const owned=[...new Set([...slots.values()].map(s=>s.task))];
  slots.clear();sharedTask=null;
  closing=Promise.allSettled(owned.map(task=>Promise.resolve().then(()=>task.destroy())));
  return closing;
 }
 if(upstream?.aborted)close();
 else upstream?.addEventListener('abort',close,{once:true});
 function active(task){
  return new Promise((resolve,reject)=>{
   const abort=()=>reject(interrupted());
   const finish=(fn,value)=>{signal.removeEventListener('abort',abort);fn(value);};
   signal.addEventListener('abort',abort,{once:true});
   Promise.resolve(task).then(v=>finish(resolve,v),e=>finish(reject,e));
   if(stopped())abort();
  });
 }
 return {close,async scan(lane,first,last,consume,shouldStop,recognize,observe,confirmLabel,graphicReadingRevision){
  if(stopped()){await close();throw interrupted();}
  if(!Number.isSafeInteger(lane)||lane<0)throw new Error('不支援的 PDF 圖片讀取工作編號');
  let slot=slots.get(lane);
  if(!slot){slot={task:sharedSource?(sharedTask??=open(lane)):open(lane),busy:false,range:null};slots.set(lane,slot);}
  if(slot.busy)throw new Error('同一 PDF 圖片讀取工作不能同時處理兩段');
  if(sharedSource&&(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<1||last<first||[...slots.values()].some(q=>q.busy&&q.range&&first<=q.range[1]&&last>=q.range[0])))throw new Error('PDF 原始頁面辨識工作重疊');
  slot.busy=true;slot.range=[first,last];let source;
  try{
   if(sharedSource&&cleanupPromise)await active(cleanupPromise);
   source=await active(slot.task.promise);
   if(stopped())throw interrupted();
   const isStopped=()=>stopped()||shouldStop();
   return await active(readRange(source,first,last,(p,data)=>{
    if(!isStopped())return consume(p,data);
   },isStopped,recognize,signal,(...fields)=>{if(!isStopped())try{observe?.(...fields);}catch{/* Diagnostic only. */}},confirmLabel,graphicReadingRevision,!sharedSource));
  }catch(error){await close();throw error;}
  finally{slot.busy=false;slot.range=null;
   if(sharedSource&&source&&!stopped()&&![...slots.values()].some(s=>s.busy)){
    const cleanup=Promise.resolve().then(()=>source.cleanup?.());cleanupPromise=cleanup;try{await active(cleanup);if(!stopped())try{observe?.('band-cleanup',last);}catch{/* Diagnostic only. */}}catch(error){await close();throw error;}finally{if(cleanupPromise===cleanup)cleanupPromise=null;}
   }
  }
 }};
}

// Passive bounded timing of actual source/reading/preview operations.
// One exact job and current original page per row; no text, image bytes,
// source authority, acceptance, deadlines, or extra work is inferred.
export function createImagePipelineTiming({pageCurrent=()=>false,clock=()=>performance.now(),limit=256}={}){
 const rows=new Map(),revoked=new Set(),origin=clock(),markNames=new Set(['sourceOpen','scan','sourceReady']),kinds=new Set(['pageOpen','render','cropRender','workerBoot','recognize','ownerCheck','consume','reading','commit','preview']);
 if(!Number.isFinite(origin)||!Number.isSafeInteger(limit)||limit<1||limit>256)return null;
 const now=()=>{const n=Math.round(clock()-origin);return Number.isSafeInteger(n)&&n>=0&&n<=86_400_000?n:null;};
 function row(page){
  try{
   if(!Number.isSafeInteger(page)||page<1||page>limit||revoked.has(page))return null;
   if(pageCurrent(page)!==true){if(rows.has(page))revoked.add(page);return null;}
   let item=rows.get(page);if(!item){item={page,sourceOpenAt:null,pageOpenMs:0,workerBootAt:null,workerBootDoneAt:null,workerBootCalls:0,workerBootCompleted:0,workerBootMs:0,dedupedLabelCount:null,dedupedWordCount:null,dedupedCharacterCount:null,scanPasses:0,scanAt:null,scanLastAt:null,sourceReadyAt:null,sourceReadyLastAt:null,renderMs:0,cropRenderMs:0,recognizeCalls:0,recognizeCompleted:0,recognizeAt:null,recognizeLastAt:null,recognizeDoneAt:null,recognizeMs:0,ownerCheckMs:0,consumeAt:null,consumeLastAt:null,consumeDoneAt:null,consumeMs:0,readingMs:0,commitAt:null,commitMs:0,previewAttempts:0,previewAt:null,previewLastAt:null,previewDoneAt:null,previewMs:0};rows.set(page,item);}return item;
  }catch{return null;}
 }
 function mark(page,kind){const r=markNames.has(kind)?row(page):null,t=now();if(!r||t===null)return;
  if(kind==='sourceOpen')r.sourceOpenAt??=t;
  else if(kind==='scan'){r.scanPasses++;r.scanAt??=t;r.scanLastAt=t;}
  else{r.sourceReadyAt??=t;r.sourceReadyLastAt=t;}
 }
 function begin(page,kind){
  const r=kinds.has(kind)?row(page):null,t=now();if(!r||t===null)return ()=>{};
  if(kind==='workerBoot'){r.workerBootCalls++;r.workerBootAt??=t;}if(kind==='recognize')r.recognizeCalls++;if(kind==='preview')r.previewAttempts++;
  if(['recognize','preview','consume'].includes(kind)){r[kind+'At']??=t;r[kind+'LastAt']=t;}
  let done=false;return (completed=true)=>{
   if(done)return;done=true;const end=now();if(end===null||end<t||row(page)!==r)return;
   r[kind+'Ms']+=end-t;
   if(['recognize','preview','consume'].includes(kind))r[kind+'DoneAt']=end;
   if(kind==='workerBoot'){r.workerBootDoneAt=end;if(completed===true)r.workerBootCompleted++;}
   if(kind==='recognize'&&completed===true)r.recognizeCompleted++;
   if(kind==='commit'&&completed===true)r.commitAt=end;
  };
 }
 // This is the existing final post-dedup reading array, NOT recognizer
 // calls, source text from a separate pass, or a translation acceptance.
 // Count printed occurrences; repeat labels at distinct locations remain.
 // Words are whitespace-delimited, characters Unicode nonspace codepoints.
 function countLabels(page,labels){
  const r=row(page);if(!r||!Array.isArray(labels)||labels.length>100000)return;
  let words=0,characters=0;for(const q of labels){
   const d=q&&Object.getOwnPropertyDescriptor(q,'text');if(!d||!Object.hasOwn(d,'value')||typeof d.value!=='string'||d.value.length>1000000)return;
   const t=d.value.trim();words+=t?t.split(/\s+/u).length:0;for(const c of t)if(!/\s/u.test(c))characters++;
   if(words>1000000||characters>1000000)return;
  }
  if(row(page)!==r)return;
  r.dedupedLabelCount=labels.length;r.dedupedWordCount=words;r.dedupedCharacterCount=characters;
 }
 const snapshot=()=>({schema:'ocr-pipeline-timing-v2',rows:[...rows.values()].filter(r=>row(r.page)===r).sort((a,b)=>a.page-b.page).map(r=>({...r}))});
 return Object.freeze({mark,begin,countLabels,snapshot});
}
