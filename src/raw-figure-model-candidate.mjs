// Ephemeral raw, token-validated local model candidate only. A source owner
// still independently restores markers and verifies its entire result; no
// contextual target, persisted text, retry, fallback or inference authority.
const jobs=new WeakMap(),attempts=new WeakMap();
const maxEntries=64,maxChars=128*1024,maxString=8192;
const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const exactKeys=(v,keys)=>v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>{const d=Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value');});
const text=v=>typeof v==='string'&&v.length>0&&v.length<=maxString;
const object=v=>v!==null&&typeof v==='object';
const empty=(r,preserve=null)=>{
 r.cache.clear();r.chars=0;r.generation=null;
 for(const a of r.pending)if(a!==preserve){a.invalid=true;a.entry=null;attempts.delete(a.token);r.pending.delete(a);}
};
function live(a){try{return !a.job.closed&&!a.job.signal.aborted&&a.current()===true;}catch{return false;}}
function discard(a){a.invalid=true;if(a.entry&&a.job.generation===a.entry.generation){const old=a.job.cache.get(a.entry.input);if(old){a.job.chars-=a.entry.input.length+old.length;a.job.cache.delete(a.entry.input);}}a.entry=null;}
export function createRawFigureJob(signal){
 if(!(signal instanceof AbortSignal)||signal.aborted)return null;
 const token=Object.freeze({}),r={signal,cache:new Map(),pending:new Set(),chars:0,generation:null,closed:false};
 r.abort=()=>closeRawFigureJob(token);signal.addEventListener('abort',r.abort,{once:true});jobs.set(token,r);return token;
}
export function closeRawFigureJob(token){const r=jobs.get(token);if(!r)return;r.closed=true;empty(r);r.signal.removeEventListener('abort',r.abort);jobs.delete(token);}
export function invalidateRawFigureGeneration(token,generation){const r=jobs.get(token);if(r&&r.generation===generation)empty(r);}
export function beginRawFigureCandidate(job,context,source,current){
 const r=jobs.get(job);if(!r||r.pending.size>=maxEntries||!object(context)||!object(source)||typeof current!=='function')return null;
 const a={job:r,jobToken:job,context,source,current,calls:0,invalid:false,entry:null};if(!live(a))return null;
 const token=Object.freeze({});a.token=token;attempts.set(token,a);r.pending.add(a);return token;
}
// Exact current worker generation and exact complete engine message text.
// The existing worker accepts only {type,id,text}; its pinned Marian options
// are fixed, greedy, no sampling. Any additional caller option is a miss.
export function prepareRawFigureWorkerCandidate(opts,input,generation,isCurrent,count){
 try{
 const token=own(opts,'rawFigureAttempt'),a=attempts.get(token);if(!a)return null;
 const m=own(opts,'provenance');a.calls++;
 if(a.calls!==1||a.invalid||!live(a)||!object(generation)||typeof isCurrent!=='function'||!isCurrent()||!text(input)||
    !exactKeys(opts,['signal','provenance','rawFigureAttempt'])||own(opts,'signal')!==a.job.signal||
    !exactKeys(m,['area','context','source','reason'])||own(m,'area')!=='figure-uncertain'||own(m,'reason')!=='primary'||own(m,'context')!==a.context||own(m,'source')!==a.source){discard(a);return null;}
 const r=a.job;if(r.generation!==generation){empty(r,a);r.generation=generation;}
 const stored=r.cache.get(input),current=()=>!a.invalid&&a.calls===1&&live(a)&&r.generation===generation&&isCurrent();
 return {job:a.jobToken,async run(send){
  if(!current()){discard(a);return send();}
  if(stored!==undefined){a.entry={input,value:stored,generation,current,hit:true,count};count?.('hit');return stored;}
  try{const value=await send();if(current()&&text(value))a.entry={input,value,generation,current,hit:false,count};else discard(a);return value;}
  catch(e){discard(a);throw e;}
 }};
 }catch{return null;}
}
// The caller must finish only after its own complete raw-draft QA/current
// checks. A rejected or retried owner cannot populate or retain a memo value.
export function finishRawFigureCandidate(token,accepted){
 const a=attempts.get(token);if(!a)return false;attempts.delete(token);a.job.pending.delete(a);
 const e=a.entry,r=a.job;
 let verified=false;try{verified=(typeof accepted==='function'?accepted():accepted)===true;}catch{}
 if(!verified||!e||!e.current()){discard(a);return false;}
 a.entry=null;if(e.hit)return true;
 if(r.cache.has(e.input))return r.cache.get(e.input)===e.value;
 if(r.cache.size>=maxEntries||r.chars+e.input.length+e.value.length>maxChars)return false;
 r.cache.set(e.input,e.value);r.chars+=e.input.length+e.value.length;e.count?.('store');return true;
}
