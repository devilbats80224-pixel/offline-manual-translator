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
  const abort=new AbortController(),stop=()=>abort.abort();
  const timer=setTimeout(stop,1600);signal?.addEventListener('abort',stop,{once:true});
  try{
   const u=new URL('https://api.mymemory.translated.net/get');
   u.searchParams.set('q',q);u.searchParams.set('langpair','en|zh-TW');
   const res=await fetcher(u,{method:'GET',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:abort.signal});
   if(!res.ok)return null;
   const parsed=await boundedJson(res),raw=parsed?.responseData?.translatedText;
   if(parsed?.responseStatus!==200||abort.signal.aborted)return null;
   return approvedBackupDraft(q,raw);
  }catch{return null;}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
 };
}
