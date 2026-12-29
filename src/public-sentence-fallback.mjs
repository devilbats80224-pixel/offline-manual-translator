import {documentDisallowsEgress} from './document-egress-scope.mjs';
import {prepareVerifiedPublicExcerpt} from './verified-public-query.mjs';
import {preserveInstruction,tokens} from './core.mjs';
import {translationIssues} from './translation-quality.mjs';
import {Converter} from 'opencc-js/cn2t';
const toTaiwan=Converter({from:'cn',to:'tw'});
const bytes=s=>new TextEncoder().encode(s).byteLength;
const dailyKey='paperflow.public-sentence-budget.v1';
const sourceRisk=/\b(?:not|never|no|without|unless|only|must|shall|stop|warning|caution|before|after|until|left|right|upward|downward|clockwise|counterclockwise|onto|into|above|below|disconnect|energize|interlock|acid|hazardous)\b/iu;
const candidateRisk=/請勿|不可|不得|不要|禁止|嚴禁|務必|立即|必須|向上|向下|逆時針|順時針|向左|向右|啟動|開機/u;
const identifiers=s=>(s.normalize('NFKC').match(/(?<![A-Za-z0-9])[A-Z][A-Za-z0-9]*[-_]?\d[A-Za-z0-9_-]*(?![A-Za-z0-9])/gu)??[]).sort().join('|');
// External drafts must retain the original numeric-unit pair, including
// unfamiliar units: equality of the numbers alone is not sufficient.
const units=s=>[...s.normalize('NFKC').matchAll(/(?<![A-Za-z0-9_-])([+-]?\d+(?:\.\d+)?)\s*(nm|mm|cm|µm|μm|um|mL|ml|L|sccm|MPa|kPa|bar|mTorr|Torr|kg|mg|mA|kV|mV|V|A|W|kW|Hz|rpm|°C|°F|%)(?![A-Za-z])/gu)].map(x=>x[1]+':'+x[2].replace('μ','µ')).sort().join('|');
export function safeBackupSentence(q){
 return typeof q==='string'&&q.length>=12&&bytes(q)<=320&&q.endsWith('.')&&
  /[A-Za-z]/u.test(q)&&!preserveInstruction(q)&&!sourceRisk.test(q)&&!/[;!?]|\.\s+(?=[A-Z])/u.test(q);
}
export function approvedBackupDraft(q,raw){
 if(typeof raw!=='string'||raw.length>400)return null;
 const zh=toTaiwan(raw.trim());
 if(!/\p{Script=Han}/u.test(zh)||/[<>\u0000-\u001f\u202a-\u202e]|https?:|@/iu.test(zh)||candidateRisk.test(zh)||
    /\b[a-z]{2,}\s+[a-z]{2,}\s+[a-z]{2,}\b/iu.test(zh)||identifiers(q)!==identifiers(zh)||units(q)!==units(zh)||translationIssues(q,zh,true).length)return null;
 return zh;
}
function charge(storage,size,limit=5000){
 try{
  const day=new Date().toISOString().slice(0,10);
  const old=JSON.parse(storage.getItem(dailyKey)||'null');
  const used=old?.day===day&&Number.isSafeInteger(old.bytes)&&old.bytes>=0?old.bytes:0;
  if(old?.day===day&&old.providerBlocked===true||used+size>limit)return false;
  storage.setItem(dailyKey,JSON.stringify({day,bytes:used+size}));return true;
 }catch{return false;}
}
function recordProviderQuota(storage){
 try{const day=new Date().toISOString().slice(0,10),old=JSON.parse(storage.getItem(dailyKey)||'null');
  storage.setItem(dailyKey,JSON.stringify({day,bytes:old?.day===day&&Number.isSafeInteger(old.bytes)?old.bytes:0,providerBlocked:true}));}catch{}
}
const quotaMessage=value=>typeof value==='string'&&/quota|limit|used all available free translations|daily translation/i.test(value);
async function boundedJson(res){
 const r=res.body?.getReader();if(!r)return null;
 let b=0,t='';const decode=new TextDecoder();
 try{for(;;){
  const {done,value}=await r.read();if(done)break;
  if((b+=value.length)>4096){await r.cancel();return null;}
  t+=decode.decode(value,{stream:true});
 }
 return JSON.parse(t+decode.decode());
 }finally{r.releaseLock();}
}
async function requestBackup(q,{fetcher,signal,accept=approvedBackupDraft,onUnavailable=()=>{}}){
 if(signal?.aborted)return null;
 const abort=new AbortController(),stop=()=>abort.abort();
 const timer=setTimeout(stop,1600);signal?.addEventListener('abort',stop,{once:true});
 try{
  const u=new URL('https://api.mymemory.translated.net/get');
  u.searchParams.set('q',q);u.searchParams.set('langpair','en|zh-TW');
  const res=await fetcher(u,{method:'GET',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:abort.signal});
  if(!res.ok||abort.signal.aborted){if(!signal?.aborted)onUnavailable(res.status===429?'quota':'network');return null;}
  const parsed=await boundedJson(res),raw=parsed?.responseData?.translatedText;
  if(parsed?.responseStatus!==200||abort.signal.aborted){if(parsed?.responseStatus===429||parsed?.responseStatus===403&&quotaMessage(parsed?.responseDetails))onUnavailable('quota');return null;}
  return accept(q,raw);
 }catch{if(!signal?.aborted)onUnavailable('network');return null;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
}
export function createPublicSentenceFallback({storage,fetcher=globalThis.fetch}={}){
 const docs=new Map();let tail=Promise.resolve(),last=0;
 return function fallback(input){
  const {failed,signal,onUnavailable=()=>{}}=input??{};
  if(!failed?.untranslated||failed?.issue?.startsWith('catalog-conflict:')||signal?.aborted)return Promise.resolve(null);
  const probe=prepareVerifiedPublicExcerpt(input);
  if(!probe||!(input.sections[input.page-1]?.units??[]).some(row=>typeof row?.text==='string'&&row.text.normalize('NFC').replace(/\s+/gu,' ').trim()===probe.query))return Promise.resolve(null);
  const q=probe.query,size=bytes(q);
  if(!safeBackupSentence(q))return Promise.resolve(null);
  const run=async()=>{
   if(signal?.aborted)return null;
   const seen=docs.get(input.documentDigest)??new Set();
   if(seen.has(q))return null;
   if(last)await new Promise(resolve=>setTimeout(resolve,Math.max(0,350-(Date.now()-last))));
   if(signal?.aborted)return null;
   if(!charge(storage,size)){onUnavailable('quota');return null;}
   seen.add(q);docs.set(input.documentDigest,seen);last=Date.now();
   return requestBackup(q,{fetcher,signal,onUnavailable:reason=>{if(reason==='quota')recordProviderQuota(storage);onUnavailable(reason);}});
  };
  const pending=tail.then(run,run);tail=pending.catch(()=>{});return pending;
 };
}

// This independent path is opt-in for the *shown proof list* of the currently
// selected document. It does not infer permission from localStorage or a PDF's
// name, digest, prefix, or whether it was in the already-verified public list.
const privateClue=/\b(?:serial|identifier|access|login|pass(?:word|code)|credentials?|secret|token|auth(?:entication|orization)|key(?:s|ing)?|account|customer|supplier|vendor|employee|operator name|site|location|facility|floor|building|contact|call|email|address|signature|badge|birthday|credit|medical|personal|internal|report|inciden[ct]|project|network|host(?:name)?|recipe|wafer id|work order|batches?|lot|tickets?|supervisor|submi(?:t|tted|ssion)|personnel|form|staff|signature|approved by|hired|works at|born|i|me|my|you|your|he|she|his|her|they|their)\b/iu;
const normalized=s=>s.normalize('NFC').replace(/ +/gu,' ').trim();
const control=/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u;
const knownTechnical=/\b(?:MiraWIPE|PFA)\b/gu;
const secondsLiteral=/(?<![\w.-])(?:0|[1-9]\d{0,3})(?:\.\d{1,3})? s\b/gu;
const proofText=q=>q.replace(knownTechnical,'term').replace(secondsLiteral,'seconds');
function rejection(q){
 if(privateClue.test(q)||/[\w+-]@|\b(?:https?:|www\.)/iu.test(q))return 'private';
 if(preserveInstruction(q)||sourceRisk.test(q))return 'safety';
 const text=proofText(q);
 return bytes(q)<=320&&/^[A-Za-z][a-z ',’-]{12,200}\.?$/u.test(text)&&
  text.split(/ +/u).length>=4&&!/\b(?:[a-z]+-){2,}[a-z]+\b/u.test(text)?null:'format';
}
function approvedConsentedDraft(q,raw){
 const draft=approvedBackupDraft(q,raw);
 const anchored=(s,re)=>(s.match(re)??[]).sort().join('|');
 return draft&&anchored(q,knownTechnical)===anchored(draft,knownTechnical)&&
  anchored(q,secondsLiteral)===anchored(draft,secondsLiteral)?draft:null;
}
function exactUnresolved(job,row){
 const native=job?.doc?.sections?.[row.section]?.units?.[row.unit]?.text;
 const current=job?.sections?.[row.section];
 return typeof native==='string'&&typeof current?.lines?.[row.unit]==='string'&&
  normalized(native)===row.text&&normalized(current.lines[row.unit])===row.text&&current.unresolved?.[row.unit]===true;
}
export function inspectConsentedExcerpts(job){
 const seen=new Set(),list=[],excluded={private:0,safety:0,format:0,mismatch:0,limit:0};
 const restricted=documentDisallowsEgress(job);
 let unresolved=0;
 for(const [section,part] of (job.sections??[]).entries()){
  for(const [unit,text] of (part.lines??[]).entries()){
   if(part.unresolved?.[unit]!==true||typeof text!=='string'||!/[A-Za-z]/u.test(text))continue;
   const q=normalized(text),row={section,unit,text:q};
   if(seen.has(q))continue;
   seen.add(q);unresolved++;
   if(restricted)continue;
   const reason=control.test(text)?'format':!exactUnresolved(job,row)?'mismatch':rejection(q);
   if(reason){excluded[reason]++;continue;}
   if(list.length===4){excluded.limit++;continue;}
   list.push(Object.freeze(row));
  }
 }
 return {list,excluded,restricted,unresolved};
}
export function planConsentedExcerpts(job){return inspectConsentedExcerpts(job).list;}
export function createConsentedExcerptFallback({fetcher=globalThis.fetch}={}){
 const used=new WeakSet();let active=null,total=0;
 function revoke(){active?.controller.abort();active=null;}
 const api={revoke,grant(job,list){
  revoke();
  if(!job||typeof job!=='object'||used.has(job)||total>=8||!Array.isArray(list))return 0;
  const proved=planConsentedExcerpts(job);
  if(!proved.length||list.length!==proved.length||list.length+total>8||
     list.some((x,i)=>x?.section!==proved[i].section||x?.unit!==proved[i].unit||x?.text!==proved[i].text||!Object.isFrozen(x)))return 0;
  used.add(job);active={job,list:new Set(list),controller:new AbortController()};
  return list.length;
 },async requestOutcome(job,row){
  const at=active;
  if(!at||at.job!==job||!at.list.has(row)||at.controller.signal.aborted||total>=8||
     documentDisallowsEgress(job)||rejection(row.text)||!exactUnresolved(job,row))return {state:'not-sent'};
  at.list.delete(row);total++;
  const value=await requestBackup(row.text,{fetcher,signal:at.controller.signal,accept:approvedConsentedDraft});
  if(active!==at||at.controller.signal.aborted||!exactUnresolved(job,row))return {state:'interrupted'};
  return value?{state:'draft',draft:value}:{state:'no-usable-draft'};
 },async request(job,row){return (await api.requestOutcome(job,row)).draft??null;}};
 return api;
}

// Existing MyMemory GET only: 5,000 anonymous characters/day per provider
// documentation. One necessary safe source unit at a time; no upload,
// contribution, filename, identity, body, credentials, or entire document.
export function createAutomaticExcerptFallback({storage,fetcher=globalThis.fetch,online=()=>globalThis.navigator?.onLine!==false,delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))}={}){
 const state=new WeakMap();let tail=Promise.resolve(),last=0;
 return function automatic({job,section,ordinal,unit,failed,current,terms,signal,onUnavailable=()=>{}}={}){
  const doc=job?.doc,source=unit?.text;
  const live=()=>!signal?.aborted&&current?.()&&job?.doc===doc&&doc?.sections?.[section]?.units?.[ordinal]===unit&&unit?.text===source;
  if(!live()||!failed?.untranslated||failed.verifiedProcedure||failed.sourceConflict||documentDisallowsEgress(job)||typeof source!=='string'||control.test(source))return Promise.resolve(null);
  const q=normalized(source);
  if(rejection(q)||q!==source.trim().replace(/ +/gu,' '))return Promise.resolve(null);
  if(!online()){onUnavailable('network');return Promise.resolve(null);}
  const all=(doc.sections??[]).flatMap(s=>s.units??[]),total=all.reduce((n,u)=>n+bytes(u.text??''),0);
  // A one-sentence document or a set of every textual unit is not a fragment.
  if(all.length<2||bytes(q)>=total)return Promise.resolve(null);
  const receipt=state.get(job)??{seen:new Set(),sent:0};state.set(job,receipt);
  const run=async()=>{
   if(!live()||!online()||documentDisallowsEgress(job)||receipt.seen.has(q)||receipt.sent+bytes(q)>=total)return null;
   if(last){await delay(Math.max(0,350-(Date.now()-last)));if(!live()||!online()||documentDisallowsEgress(job))return null;}
   if(!charge(storage,bytes(q),5000)){onUnavailable('quota');return null;}
   receipt.seen.add(q);receipt.sent+=bytes(q);last=Date.now();
   const target=await requestBackup(q,{fetcher,signal,accept:approvedConsentedDraft,onUnavailable:reason=>{if(reason==='quota')recordProviderQuota(storage);onUnavailable(reason);}});
   if(!target||!live())return null;
   // Never use remote output to override local approved words or printed
   // literals. Terms are compared against the actual source owner.
   for(const anchor of tokens(source,terms??new Map())){
    const canonical=anchor.value.split(/[（(]/u)[0];
    if(!target.toLowerCase().includes(canonical.toLowerCase()))return null;
   }
   return target;
  };
  const pending=tail.then(run,run);tail=pending.catch(()=>{});return pending;
 };
}
export const eligibleAutomaticExcerptSource=source=>typeof source==='string'&&!control.test(source)&&!rejection(normalized(source));
export const checkedAutomaticExcerptDraft=(source,target)=>eligibleAutomaticExcerptSource(source)?approvedConsentedDraft(normalized(source),target):null;
