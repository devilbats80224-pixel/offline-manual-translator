// Resource hints govern scheduling only; no source, translation or physical
// admission is changed. Device memory is a coarse total estimate (not free
// RAM); an absent estimate never becomes an invented RAM/thermal signal.
const MiB=1024*1024,GiB=1024*MiB;
const DEFAULT_COST=Object.freeze({bytes:64*MiB,work:1,known:false,decodedBytes:0});
const safePositive=n=>Number.isFinite(n)&&n>0;
const safeCost=c=>c&&safePositive(c.bytes)&&safePositive(c.work)&&typeof c.known==='boolean'?c:DEFAULT_COST;
const maxNativeWidth=6;
function resourceLimits({pages,bytes,cores,memory,maxWidth,capacityKind='page'}={}){
 const vector=capacityKind==='owner-vector',shared=capacityKind==='shared-visual'||capacityKind==='document'; // one serialized model transport, not additional model workers
 const valid=Number.isSafeInteger(pages)&&pages>=1&&safePositive(bytes),nativeCap=shared?Infinity:vector?8:maxNativeWidth,cap=maxWidth===undefined?nativeCap:Number.isSafeInteger(maxWidth)&&maxWidth>=1?Math.min(nativeCap,maxWidth):1;
 const known=safePositive(memory),cpu=Number.isFinite(cores)?Math.max(1,Math.floor(cores/(vector||shared?1:2))):1;
 // Reserve source/parser copies on the same device, but do not classify an
 // entire PDF as the per-page active working set. Actual page costs below
 // account for text, boxes and potential decoded raster resources.
 const reserve=valid?bytes*3:Infinity,budget=known?Math.max(0,memory*GiB*(capacityKind==='document'?.10:.12)-reserve):Math.max(0,192*MiB-reserve);
 const ceiling=valid&&cpu>=2&&(!known||memory>=4)?Math.max(1,Math.min(pages,cap,cpu,known?nativeCap:shared?Math.floor(budget/(48*MiB)):2)):1;
 return {known,budget,ceiling};
}
export function chooseNativePagePreparationWidth(options={}){
 const {known,budget,ceiling}=resourceLimits(options);if(!known)return 1;
 const cost=safeCost(options.pageCost).bytes;
 return Math.max(1,Math.min(ceiling,Math.floor(budget/cost)));
}
// Real current metadata; this is a conservative reservation estimate, NOT
// an assertion that PDF.js has decoded an image or that the RAM is free.
// Use available dimensions rather than fetching images solely for scheduling.
export function estimateNativePageWork({section,raw,operatorList,OPS,inventory,namedRasters}={}){
 try{
  const units=section?.units;if(!Array.isArray(units)||units.length>20000)return DEFAULT_COST;
  let chars=0,boxes=0;for(const u of units){const s=u?.orig??u?.text;if(typeof s!=='string'||!Array.isArray(u.boxes))return DEFAULT_COST;chars+=s.length;boxes+=u.boxes.length;if(chars>2e6||boxes>50000)return DEFAULT_COST;}
  const rawCount=Array.isArray(raw?.items)?raw.items.length:0,ops=operatorList?.fnArray,operatorCount=Array.isArray(ops)?ops.length:0;
  if(rawCount>50000||operatorCount>200000)return DEFAULT_COST;
  let decodedBytes=0,known=false,rasters=0;const seen=new Set();
  const dimensions=(name,w,h)=>{if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>64e6)return false;if(name&&seen.has(name))return true;if(name)seen.add(name);decodedBytes+=w*h*4;return decodedBytes<=512*MiB;};
  if(Array.isArray(ops)&&Array.isArray(operatorList.argsArray)&&ops.length===operatorList.argsArray.length&&OPS){
   const names=['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'],ids=new Set(names.map(n=>OPS[n]).filter(Number.isInteger));known=ids.size===names.length;
   for(let i=0;i<ops.length;i++){if(!ids.has(ops[i]))continue;rasters++;const a=operatorList.argsArray[i],v=a?.[0];const ok=ops[i]===OPS.paintImageXObject?dimensions(typeof v==='string'?v:null,a?.[1],a?.[2]):v&&typeof v==='object'&&!Array.isArray(v)&&dimensions(null,v.width,v.height);if(!ok)known=false;}
  }else if(Number.isSafeInteger(inventory?.rasterCount)&&inventory.rasterCount>=0){
   rasters=inventory.rasterCount;known=rasters===0&&inventory.unboundRaster!==true&&inventory.needsQuickScan===false&&inventory.annotationUnknown!==true;
   if(Array.isArray(namedRasters)&&namedRasters.length===rasters){known=inventory.unboundRaster!==true&&inventory.vector!==true&&inventory.annotation!==true&&inventory.annotationUnknown!==true;for(const r of namedRasters)if(!dimensions(r.name,r.width,r.height))known=false;}
  }
  const unknownReserve=known?0:Math.max(16*MiB,Math.min(128*MiB,rasters*16*MiB));
  const bytes=32*MiB+chars*32+boxes*4096+rawCount*2048+operatorCount*512+decodedBytes*2+unknownReserve;
  const work=Math.max(1,1+chars/1200+boxes/48+rawCount/128+operatorCount/512+decodedBytes/(8*MiB));
  return Object.freeze({bytes,work,known,decodedBytes});
 }catch{return DEFAULT_COST;}
}
export function nativePageWorkCost(doc,index){
 try{return estimateNativePageWork({section:doc?.sections?.[index],inventory:doc?.graphicInventoryAt?.(index+1),namedRasters:doc?.namedRasterOwnersAt?.(index+1)});}catch{return DEFAULT_COST;}
}
export function readBrowserPagePressure(){
 try{const m=globalThis.performance?.memory;if(safePositive(m?.jsHeapSizeLimit)&&Number.isFinite(m.usedJSHeapSize)&&m.usedJSHeapSize/m.jsHeapSizeLimit>=.72)return true;
  return globalThis.navigator?.scheduling?.isInputPending?.({includeContinuous:true})===true;
 }catch{return false;}
}
const clock=()=>globalThis.performance?.now?.()??Date.now();
const loopDelay=async()=>{const start=clock();await new Promise(r=>setTimeout(r,0));return Math.max(0,clock()-start);};
const abortError=()=>new DOMException('已暫停','AbortError');
export function createAdaptivePageWorkController(options={}){
 const {known,budget,ceiling}=resourceLimits(options),signal=options.signal,now=options.now??clock,sample=options.sampleLoopDelay??loopDelay,pressure=options.readPressure??readBrowserPagePressure;
 const shared=options.capacityKind==='shared-visual'||options.capacityKind==='document';
 const initial=shared?Math.max(1,Math.floor((Number.isFinite(options.cores)?options.cores:1)/2)):2;
 let width=known?Math.min(initial,chooseNativePagePreparationWidth(options)):1,good=0,cooldown=0,baseline=null,stopped=false;
 const stop=()=>{stopped=true;width=1;good=0;};
 const current=()=>{if(stopped||signal?.aborted){stop();return false;}return true;};
 const pressured=()=>{try{return pressure()===true;}catch{return true;}};
 const down=()=>{width=Math.max(1,Math.floor(width/2));good=0;cooldown=2;baseline=null;};
 const available=({first=0,last=first,costAt,activeBytes=0,activeCount=0}={})=>{
  if(!current())return 0;if(pressured())down();if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||last<first)return 0;
  if(!Number.isSafeInteger(activeCount)||activeCount<0)return 0;const slots=Math.min(width,ceiling)-activeCount;if(slots<=0)return 0;
  let reserved=Number.isFinite(activeBytes)&&activeBytes>=0?activeBytes:budget,n=0;
  for(let i=first;i<=last&&n<slots;i++){
   let cost=DEFAULT_COST;try{cost=safeCost(costAt?.(i));}catch{}if((n>0||activeCount>0)&&reserved+cost.bytes>budget)break;reserved+=cost.bytes;n++;
  }return activeCount===0?Math.max(1,n):n;
 };
 const observe=async({elapsedMs,costs,activeBytes=0}={})=>{
  if(!current())return;const measured=Array.isArray(costs)&&costs.length?costs.map(safeCost):[DEFAULT_COST],lag=await Promise.resolve().then(sample).catch(()=>Infinity);if(!current())return;
  const work=measured.reduce((a,c)=>a+c.work,0),bytes=measured.reduce((a,c)=>a+c.bytes,0),rate=safePositive(elapsedMs)?elapsedMs/work:0;
  const slow=baseline!==null&&rate>baseline*1.75&&elapsedMs>80,overBudget=bytes+activeBytes>budget;
  if(pressured()||!Number.isFinite(lag)||lag>=48||slow||overBudget){down();return;}
  if(rate>0)baseline=baseline===null?rate:baseline*.75+rate*.25;
  // Unknown RAM permits bounded slot probes after two actual light,
  // fully bounded completed pages. The absence of heat/battery/free-RAM
  // APIs is not evidence of spare capacity. The existing single-document page controller stays capped at two; shared
  // pools also obey their conservative measured active-byte budget.
  const light=measured.every(c=>c.known&&c.bytes<=64*MiB),stable=Number.isFinite(lag)&&lag<=16&&safePositive(elapsedMs)&&(!baseline||rate<=baseline*1.25);
  if(cooldown){cooldown--;good=0;return;}if(!stable||!known&&!light){good=0;return;}
  good+=measured.length;if(good>=2&&width<ceiling&&bytes/measured.length*(width+1)+activeBytes<=budget){width++;good=0;}
 };
 return Object.freeze({available,observe,now,stop,current,snapshot:()=>{const stopped=!current();return Object.freeze({width,ceiling,budget,memoryEstimated:known,stopped});}});
}
export async function* boundedOrderedPageWork({first,last,width=1,prepare,controller=null,costAt,costOf,signal}={}){
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first>last||!Number.isSafeInteger(width)||width<1||width>6||typeof prepare!=='function')throw Error('invalid page preparation window');
 if(controller){
  for(let p=first;p<=last;){if(signal?.aborted||!controller.current())throw abortError();const count=controller.available({first:p,last,costAt});if(count<1)throw abortError();
   const started=controller.now(),indices=Array.from({length:count},(_,i)=>p+i),tasks=indices.map(i=>Promise.resolve().then(()=>prepare(i)).then(value=>({ok:true,value}),error=>({ok:false,error})));
   let completedAt=started;const settled=Promise.all(tasks).then(results=>{completedAt=controller.now();return results;});
   try{
    // The first actual source page becomes usable as soon as its own work
    // completes; a slow ahead page cannot hold it. The next window still
    // waits for current live resources and genuine measured work to settle.
    for(const [i,task] of tasks.entries()){const r=await task;if(signal?.aborted||!controller.current())throw abortError();if(!r.ok)throw r.error;yield {page:indices[i],value:r.value};}
    const results=await settled;if(signal?.aborted||!controller.current())throw abortError();
    await controller.observe({elapsedMs:completedAt-started,costs:results.map((r,i)=>costOf?.(r.value,indices[i])??costAt?.(indices[i]))});
   }finally{await settled;}
   p+=count;
  }return;
 }
 const pending=new Map();let next=first;
 const fill=()=>{while(next<=last&&pending.size<width){const p=next++;pending.set(p,Promise.resolve().then(()=>prepare(p)).then(value=>({ok:true,value}),error=>({ok:false,error})));}};
 try{fill();for(let p=first;p<=last;p++){const result=await pending.get(p);pending.delete(p);if(!result.ok)throw result.error;yield {page:p,value:result.value};fill();}}
 finally{await Promise.all(pending.values());}
}
