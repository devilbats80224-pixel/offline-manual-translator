// Local, page-scoped model transport. Never concatenate source owners or
// substitute one row for another. Bounds limit concurrent work, not content.
export const MOZILLA_BATCH_WIDTH=8;
// The native transport's tested maximum stays intact. Select the actual
// queue width for this device rather than forcing the same batch on phones.
export function chooseMozillaOwnerWindow({cores,memory,mobile=false}={}){
 if(!Number.isFinite(cores)||cores<2)return mobile?2:4;
 if(!Number.isFinite(memory))return Math.max(2,Math.min(MOZILLA_BATCH_WIDTH,mobile?4:6,Math.floor(cores)));
 return Math.max(2,Math.min(MOZILLA_BATCH_WIDTH,mobile?4:8,Math.floor(cores),Math.floor(memory*2)));
}
const validWidth=n=>Number.isSafeInteger(n)&&n>=1&&n<=MOZILLA_BATCH_WIDTH;
const validSource=s=>typeof s==='string'&&!!s.trim()&&!/^\s*>>[^<>]+<</u.test(s);
const normalize=s=>s.replace(/\s+/gu,' ').trim();
const failure=(e)=>({ok:false,error:e?.code==='MOZILLA_EMPTY_TARGET'?'Mozilla candidate empty target':'Mozilla candidate item refused',code:e?.code==='MOZILLA_EMPTY_TARGET'?'MOZILLA_EMPTY_TARGET':'MOZILLA_VECTOR_ITEM_HELD'});
export function translateMozillaSourceVector({engine,service,model,sources,requireTarget,signal}){
 if(!Array.isArray(sources)||!sources.length||sources.length>MOZILLA_BATCH_WIDTH||typeof requireTarget!=='function')throw Error('Mozilla source vector invalid');
 const output=new Array(sources.length),members=[];
 for(let i=0;i<sources.length;i++){const source=sources[i];if(validSource(source))members.push({i,source});else output[i]=failure();}
 if(!members.length)return output;
 let messages,options,response;
 try{
  if(signal?.aborted)throw new DOMException('已暫停','AbortError');
  messages=new engine.VectorString();options=new engine.VectorResponseOptions();
  for(const {source} of members){messages.push_back(source);options.push_back({qualityScores:false,alignment:true,html:false});}
  response=service.translate(model,messages,options);
  if(response.size()!==members.length)throw Error('Mozilla vector response extent mismatch');
  for(let i=0;i<members.length;i++){const m=members[i];try{
   const row=response.get(i);
   if(typeof row?.getOriginalText!=='function'||normalize(row.getOriginalText())!==normalize(m.source))throw Error('Mozilla vector source extent mismatch');
   const target=requireTarget(row.getTranslatedText()).trim();output[m.i]={ok:true,target};
  }catch(e){output[m.i]=failure(e);}}
  if(signal?.aborted)throw new DOMException('已暫停','AbortError');
  return output;
 }finally{response?.delete();messages?.delete();options?.delete();}
}
// At most eight independent owner resolutions are live at once; preserve
// all original ordered publication and fail after already-started work settles.
export async function runOrderedMozillaOwners(input,run,{signal,width=MOZILLA_BATCH_WIDTH}={}){
 if(!validWidth(width))throw Error('Mozilla owner window invalid');
 const output=new Array(input.length);const abort=()=>{if(signal?.aborted)throw new DOMException('已暫停','AbortError');};
 let next=0,failed;
 const lane=async()=>{for(;;){abort();if(failed)return;const i=next++;if(i>=input.length)return;try{output[i]=await run(input[i],0);}catch(e){failed??=e;return;}}};
 const results=await Promise.allSettled(Array.from({length:Math.min(width,input.length)},lane));
 if(failed)throw failed;const refused=results.find(r=>r.status==='rejected');if(refused)throw refused.reason;abort();return output;

}
// Each request arrived only after its own existing corpus/context/term and
// source check. Identical model wire and exact captured semantic context can share one
// local model response, never an association/QA decision. Per-owner result
// still maps back to its own closure, without repeating a refused vector.
export function createMozillaPageBatch(send,{signal,current=()=>true,width=MOZILLA_BATCH_WIDTH}={}){
 if(!validWidth(width))throw Error('Mozilla owner window invalid');
 let pending=[],timer=null,chain=Promise.resolve(),closed=false;const memo=new WeakMap();
 const abortError=()=>new DOMException('已暫停','AbortError');
 const live=()=>!closed&&!signal?.aborted&&current()===true;
 const eligible=r=>typeof r.text==='string'&&r.meta&&typeof r.meta.source==='object'&&r.meta.source!==null&&typeof r.meta.context==='object'&&r.meta.context!==null;
 const rejectAll=(rows,e)=>{for(const r of rows)r.reject(e);};
 const launch=()=>{
  if(timer!==null){clearTimeout(timer);timer=null;}
  const rows=pending.splice(0,width);if(!rows.length)return;
  if(pending.length)timer=setTimeout(launch,0);
  chain=chain.then(async()=>{
   if(!live()){rejectAll(rows,abortError());return;}
   let value;try{value=await send(rows.map(r=>({text:r.text,provenance:r.meta})));}catch(e){rejectAll(rows,e);return;}
   if(!live()){rejectAll(rows,abortError());return;}
   if(!Array.isArray(value)||value.length!==rows.length){rejectAll(rows,Error('Mozilla vector response extent mismatch'));return;}
   for(let i=0;i<rows.length;i++){const r=rows[i],v=value[i];if(v?.ok===true&&typeof v.target==='string'&&v.target.trim())r.resolve(v.target);else{const e=Error('Mozilla candidate item refused');if(v?.code==='MOZILLA_EMPTY_TARGET'||v?.code==='MOZILLA_VECTOR_ITEM_HELD')e.code=v.code;r.reject(e);}}
  }).catch(e=>rejectAll(rows,e));
 };
 const close=()=>{closed=true;if(timer!==null){clearTimeout(timer);timer=null;}rejectAll(pending.splice(0),abortError());};
 signal?.addEventListener('abort',close,{once:true});
 return {request(text,meta){return new Promise((resolve,reject)=>{const row={text,meta,resolve,reject};if(!live()||!eligible(row)){reject(abortError());return;}const context=meta.context,key=JSON.stringify([meta.area??'body',text]);let prior=memo.get(context);if(!prior){prior=new Map();memo.set(context,prior);}const reused=prior.get(key);if(reused){reused.then(v=>{if(live())resolve(v);else reject(abortError());},e=>{if(live())reject(e);else reject(abortError());});return;}
 const promise=new Promise((yes,no)=>{row.resolve=yes;row.reject=no;});prior.set(key,promise);promise.then(resolve,reject);pending.push(row);if(pending.length>=width)launch();else if(timer===null)timer=setTimeout(launch,0);});},async close(){if(timer!==null){clearTimeout(timer);timer=null;}if(pending.length)launch();await chain;close();signal?.removeEventListener('abort',close);}};
}
