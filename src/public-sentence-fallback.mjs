import {prepareVerifiedPublicExcerpt} from './verified-public-query.mjs';
import {preserveInstruction} from './core.mjs';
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
function charge(storage,size){
 try{
  const day=new Date().toISOString().slice(0,10);
  const old=JSON.parse(storage.getItem(dailyKey)||'null');
  const used=old?.day===day&&Number.isSafeInteger(old.bytes)&&old.bytes>=0?old.bytes:0;
  if(used+size>1600)return false;
  storage.setItem(dailyKey,JSON.stringify({day,bytes:used+size}));return true;
 }catch{return false;}
}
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
async function requestBackup(q,{fetcher,signal}){
 if(signal?.aborted)return null;
 const abort=new AbortController(),stop=()=>abort.abort();
 const timer=setTimeout(stop,1600);signal?.addEventListener('abort',stop,{once:true});
 try{
  const u=new URL('https://api.mymemory.translated.net/get');
  u.searchParams.set('q',q);u.searchParams.set('langpair','en|zh-TW');
  const res=await fetcher(u,{method:'GET',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:abort.signal});
  if(!res.ok||abort.signal.aborted)return null;
  const parsed=await boundedJson(res),raw=parsed?.responseData?.translatedText;
  if(parsed?.responseStatus!==200||abort.signal.aborted)return null;
  return approvedBackupDraft(q,raw);
 }catch{return null;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
}
export function createPublicSentenceFallback({storage,fetcher=globalThis.fetch}={}){
 const docs=new Map();let count=0;
 return async function fallback(input){
  const {failed,signal}=input??{};
  if(!failed?.untranslated||failed?.issue?.startsWith('catalog-conflict:')||signal?.aborted||count>=8)return null;
  const probe=prepareVerifiedPublicExcerpt(input);
  if(!probe||!(input.sections[input.page-1]?.units??[]).some(row=>typeof row?.text==='string'&&row.text.normalize('NFC').replace(/\s+/gu,' ').trim()===probe.query))return null;
  const q=probe.query,size=bytes(q);
  if(!safeBackupSentence(q))return null;
  const seen=docs.get(input.documentDigest)??new Set();
  if(seen.size>=4||seen.has(q)||!charge(storage,size))return null;
  seen.add(q);docs.set(input.documentDigest,seen);count++;
  return requestBackup(q,{fetcher,signal});
 };
}

// This independent path is opt-in for the *shown proof list* of the currently
// selected document. It does not infer permission from localStorage or a PDF's
// name, digest, prefix, or whether it was in the already-verified public list.
const restrictDocument=/\b(?:confidential|proprietary|restricted|internal use only|do not (?:distribute|share|disclose)|trade secret|non[- ]disclosure|nda|personal (?:data|information)|export controlled|security classification)\b|機密|內部限閱|僅供內部|禁止外傳|不得外傳|敏感個資|個人資料|受管制/uim;
const privateClue=/\b(?:serial|identifier|access|login|pass(?:word|code)|credentials?|secret|token|auth(?:entication|orization)|key(?:s|ing)?|account|customer|supplier|vendor|employee|operator name|site|location|facility|floor|building|contact|call|email|address|signature|badge|birthday|credit|medical|personal|internal|report|inciden[ct]|project|network|host(?:name)?|recipe|wafer id|work order|batches?|lot|tickets?|supervisor|submi(?:t|tted|ssion)|personnel|form|staff|signature|approved by|hired|works at|born|i|me|my|you|your|he|she|his|her|they|their)\b/iu;
const normalized=s=>s.normalize('NFC').replace(/ +/gu,' ').trim();
const shortProof=s=>typeof s==='string'&&/^[A-Za-z][a-z ',’-]{12,200}\.$/u.test(s)&&
  s.trim().split(/ +/u).length>=4&&!privateClue.test(s)&&safeBackupSentence(s);
function hasRestrictedDataTag(job){
 if(typeof job?.file?.name!=='string'||restrictDocument.test(job.file.name.replace(/[_-]/gu,' ')))return true;
 for(const section of job.doc?.sections??[]){
  for(const unit of section.units??[])
   if(typeof unit.text!=='string'||restrictDocument.test(unit.text))return true;
 }
 return false;
}
function exactUnresolved(job,row){
 const native=job?.doc?.sections?.[row.section]?.units?.[row.unit]?.text;
 const current=job?.sections?.[row.section];
 return typeof native==='string'&&typeof current?.lines?.[row.unit]==='string'&&
  normalized(native)===row.text&&normalized(current.lines[row.unit])===row.text&&current.unresolved?.[row.unit]===true;
}
export function planConsentedExcerpts(job){
 if(hasRestrictedDataTag(job))return [];
 const seen=new Set(),list=[];
 for(const [section,part] of (job.sections??[]).entries()){
  for(const [unit,text] of (part.lines??[]).entries()){
   if(typeof text!=='string'||/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(text))continue;
   const q=normalized(text),row={section,unit,text:q};
   if(seen.has(q)||!shortProof(q)||!exactUnresolved(job,row))continue;
   seen.add(q);list.push(Object.freeze(row));
   if(list.length===4)return list;
  }
 }
 return list;
}
export function createConsentedExcerptFallback({fetcher=globalThis.fetch}={}){
 const used=new WeakSet();let active=null,total=0;
 function revoke(){active?.controller.abort();active=null;}
 return {revoke,grant(job,list){
  revoke();
  if(!job||typeof job!=='object'||used.has(job)||total>=8||!Array.isArray(list))return 0;
  const proved=planConsentedExcerpts(job);
  if(!proved.length||list.length!==proved.length||list.length+total>8||
     list.some((x,i)=>x?.section!==proved[i].section||x?.unit!==proved[i].unit||x?.text!==proved[i].text||!Object.isFrozen(x)))return 0;
  used.add(job);active={job,list:new Set(list),controller:new AbortController()};
  return list.length;
 },async request(job,row){
  const at=active;
  if(!at||at.job!==job||!at.list.has(row)||at.controller.signal.aborted||total>=8||
     hasRestrictedDataTag(job)||!shortProof(row.text)||!exactUnresolved(job,row))return null;
  at.list.delete(row);total++;
  const value=await requestBackup(row.text,{fetcher,signal:at.controller.signal});
  return active===at&&!at.controller.signal.aborted&&exactUnresolved(job,row)?value:null;
 }};
}
