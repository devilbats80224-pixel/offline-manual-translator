// Discovery is not translation authority. Only verified source owners or a
// person explicitly submitting a public named/technical query can reach it.
// No document name, digest, neighbor text, credentials or private passage is
// transmitted. Provider metadata is a candidate citation, never a glossary.
import {explicitOrdinaryPublicSource} from './public-ordinary-source-provenance.mjs';
import {documentDisallowsEgress,textDisallowsEgress} from './document-egress-scope.mjs';
import {Converter} from 'opencc-js/cn2t';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
import {officeSourceContext} from './office-source.mjs';
export const publicDiscoveryKey='paperflow.public-source-discovery.v1';
const claims=new WeakMap(),publicReadings=new WeakMap(),readingAuthority=new WeakSet();
const toTaiwan=Converter({from:'cn',to:'twp'});
const normalize=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const secret=/\b(?:passwords?|passcodes?|credentials?|private keys?|access tokens?|api[- ]?(?:keys?|tokens?)|secrets?|serial number|asset tag|employee id|lot id|wafer id|machine id|operator name|customer id)\b|序號|機台編號|資產編號|密碼|登入權杖|\b(?:https?:\/\/|www\.)|\.(?:docx?|pdf|xlsx?|pptx?|txt)\b|[\w+.-]+@[\w.-]+\.[a-z]{2,}|[\p{Cc}\p{Cf}<>\\]/iu;
function safeQuery(raw){
 if(typeof raw!=='string'||secret.test(raw)||textDisallowsEgress(raw))return null;
 const q=normalize(raw);
 return q&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M}\s®™+&().,;:'’/–—-]*$/u.test(q)?q:null;
}
function claim(query,live,context=null){const receipt=Object.freeze({query});claims.set(receipt,{query,live,context});return receipt;}
export function prepareNamedPublicResearch({query,explicit}={}){
 const q=safeQuery(query);
 return explicit===true&&q?claim(q,()=>true):null;
}
// A named field is a separate explicit public-query scope, even on an
// otherwise ordinary document. Send only the value, never the owner label,
// adjacent rows, document identity, or unlabelled private sentence.
function namedSourceQuery(raw){
 if(typeof raw!=='string'||/[\r\n;]/u.test(raw))return null;
 const m=/^(?:technical term|keyword|manufacturer|vendor|brand|OEM|model(?: number| name)?|vendor P\/N|OEM P\/N|public part number|技術用語|關鍵詞|原廠|廠商|品牌|機型|原廠料號)\s*[:：]\s*(.+)$/iu.exec(raw.trim());
 return m&&!/[:：]/u.test(m[1])?safeQuery(m[1]):null;
}
export function prepareCurrentPublicResearch(input){
 try{
  const {job,section,unit,failed,current,originCurrent,known}=input;
  const raw=unit?.text,named=namedSourceQuery(raw),q=named??safeQuery(raw);
  if(!q||named&&known?.has?.(named.toLowerCase())||failed?.untranslated!==true||typeof current!=='function'||typeof originCurrent!=='function')return null;
  const doc=job?.doc,sections=doc?.sections,digest=doc?.fileDigest,size=job?.file?.size;
  // Office reader sections are native owner groups, not PDF pages. A
  // named public field may use exact Office source custody without inventing
  // a page number. Never extend the generic/public-PDF excerpt permission.
  const sourcePage=section?.p,sectionIndex=sections?.indexOf(section)??-1;
  const officeNamed=named!==null&&sourcePage===undefined?officeSourceContext(doc):null;
  const currentOwner=()=>sectionIndex>=0&&sections[sectionIndex]===section&&section.p===sourcePage&&
    (sourcePage===sectionIndex+1||officeNamed?.current(unit,section)===true)&&section.units.includes(unit);
  const live=()=>{
   try{return current()===true&&job.doc===doc&&doc.sections===sections&&doc.fileDigest===digest&&job.file.size===size&&
    (named!==null&&namedSourceQuery(unit.text)===named||originCurrent()===true&&!!explicitOrdinaryPublicSource(digest,size,sections.length))&&!documentDisallowsEgress(job)&&
    currentOwner()&&unit.text===raw&&unit.orig===raw;
   }catch{return false;}
  };
  return live()?claim(q,live,()=>section.units.filter(u=>u!==unit).map(u=>u.text).join(" ")):null;
 }catch{return null;}
}
const tokens=s=>new Set(s.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[]);
function related(query,title){
 const q=tokens(query),t=tokens(title);
 // Metadata may only be a lead; rank/filter unrelated titles without any
 // assumption that a shared word establishes technical sense or authority.
 return [...q].some(w=>t.has(w)&&(w.length>1||/\p{Script=Han}/u.test(w)));
}
const titleOf=s=>typeof s==='string'&&!/[<>\p{Cc}\p{Cf}]/u.test(s)?normalize(s):'';
const doiPattern=/^10\.\d{4,9}\/[A-Za-z0-9][A-Za-z0-9._;()/:-]*$/u;
const publicCitationUrl=raw=>{
 try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.')||u.hostname.endsWith('.local')||u.hostname.endsWith('.localhost')||/^\d+(?:\.\d+){3}$/u.test(u.hostname)||textDisallowsEgress(raw))return null;u.hash='';return u.href;}catch{return null;}
};
const sources=[
 {id:'crossref',url:q=>'https://api.crossref.org/works?'+new URLSearchParams({'query.bibliographic':q,rows:'6',select:'DOI,title'}),parse:(json,q)=>
  (Array.isArray(json?.message?.items)?json.message.items:[]).flatMap(x=>{
   const title=titleOf(x?.title?.[0]),doi=x?.DOI;
   return title&&related(q,title)&&typeof doi==='string'&&doiPattern.test(doi)?[{title,url:'https://doi.org/'+encodeURI(doi),authority:'reference-only',provider:'crossref'}]:[];
  })},
 {id:'wikimedia',url:q=>'https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'0',prop:'langlinks|description|extracts',lllang:'zh',exintro:'1',explaintext:'1',exlimit:'max',format:'json',formatversion:'2',origin:'*'}),parse:(json,q)=>
  (Array.isArray(json?.query?.pages)?json.query.pages:Array.isArray(json?.query?.search)?json.query.search:[]).flatMap(x=>{
   const title=titleOf(x?.title),id=x?.pageid;
   if(!title||!related(q,title)||!Number.isSafeInteger(id)||id<=0||x?.missing||x?.ns!=null&&x.ns!==0)return [];
   const row={title,url:'https://en.wikipedia.org/?curid='+id,authority:'reference-only',provider:'wikimedia'};
   const label=x?.langlinks?.length===1&&x.langlinks[0]?.lang==='zh'?titleOf(x.langlinks[0].title):'';
   if(label&&/^[\p{Script=Han}][\p{Script=Han}\p{N}\s·（）()-]*$/u.test(label)&&typeof x.extract==='string')
    {const evidence=Object.freeze({term:title,target:toTaiwan(label),description:x.extract+' '+(x.description??'')});readingAuthority.add(evidence);publicReadings.set(row,evidence);}
   return [row];
  })}
 ,{id:'tavily',url:()=> 'https://api.tavily.com/search',request:q=>({method:'POST',headers:{'Content-Type':'application/json','X-Tavily-Access-Mode':'keyless'},body:JSON.stringify({query:q})}),parse:(json,q)=>
  (Array.isArray(json?.results)?json.results:[]).flatMap(x=>{const title=titleOf(x?.title),url=publicCitationUrl(x?.url);return title&&url&&related(q,title)?[{title,url,authority:'reference-only',provider:'tavily'}]:[];})}
];
async function retrieve(provider,q,fetcher,signal){
 const response=await fetcher(provider.url(q),{method:'GET',...provider.request?.(q),mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal});
 if(provider.id==='tavily'&&response.status===429){const error=Error('optional keyless search rate limited');error.rateLimited=true;throw error;}
 if(!response.ok||!/^application\/json\b/iu.test(response.headers.get('content-type')??''))throw Error('public research unavailable');
 return provider.parse(await response.json(),q);
}
const queryKey=q=>exactSourceSHA256(q);
function cleanCitation(row){
 const title=titleOf(row?.title),url=row?.url,p=row?.provider;
 if(!title||typeof url!=='string'||row.authority!=='reference-only')return null;
 if(p==='wikimedia'&&!/^https:\/\/en\.wikipedia\.org\/\?curid=[1-9][0-9]*$/u.test(url))return null;
 if(p==='crossref'){
  try{if(!url.startsWith('https://doi.org/')||!doiPattern.test(decodeURI(url.slice('https://doi.org/'.length))))return null;}
  catch{return null;}
 }
 if(p==='tavily'&&publicCitationUrl(url)!==url)return null;
 if(!sources.some(x=>x.id===p))return null;
 return Object.freeze({title,url,authority:'reference-only',provider:p});
}
export function loadPublicDiscovery(storage){
 const known=new Map();
 try{for(const row of JSON.parse(storage?.getItem(publicDiscoveryKey)??'[]')){
  if(!/^[a-f0-9]{64}$/u.test(row?.queryKey??'')||!Array.isArray(row.sources))continue;
  const citations=row.sources.map(cleanCitation).filter(Boolean);
  if(citations.length)known.set(row.queryKey,Object.freeze({sources:Object.freeze(citations),unavailable:Object.freeze([])}));
 }}catch{}
 return known;
}
export function createPublicResearchDiscovery({fetcher=globalThis.fetch,storage,online=()=>globalThis.navigator?.onLine!==false}={}){
 const known=loadPublicDiscovery(storage),pending=new Map(),lanes=new Map(),readingMemo=new Map();let generation=0,keylessLimited=false;
 const retain=(key,result)=>{known.set(key,result);try{storage?.setItem(publicDiscoveryKey,JSON.stringify([...known].filter(([,r])=>r.sources.length).map(([queryKey,r])=>({queryKey,sources:r.sources}))));}catch{}};
 // Each provider has an independent rate queue; a slow or unavailable provider
 // never prevents the other from serving subsequent claims. Concurrent queries
 // share a request and no document-size or item-count budget truncates work.
 const dispatch=(provider,item)=>{
  const prior=lanes.get(provider.id)??Promise.resolve();
  const run=prior.then(async()=>{
   if(item.generation!==generation||!item.live.some(f=>f()))return [];
   if(!online())throw Error('public research offline');
   // A rate-limited keyless lane stays unavailable for this application session.
   // Never retry, route around quota, or require a provider account to continue.
   if(provider.id==='tavily'&&keylessLimited)throw Error('optional keyless search unavailable');
   // Network watchdog is per request (not a source acceptance criterion).
   const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,15000);
   if(item.controller.signal.aborted)abort();else item.controller.signal.addEventListener('abort',abort,{once:true});
   try{if(c.signal.aborted)return [];return await retrieve(provider,item.query,fetcher,c.signal);}
   catch(error){if(provider.id==='tavily'&&error.rateLimited)keylessLimited=true;throw error;}
   finally{clearTimeout(timer);item.controller.signal.removeEventListener('abort',abort);}
  });
  lanes.set(provider.id,run.catch(()=>{}));return run;
 };
 const start=source=>{
  const key=queryKey(source.query);
  let item=pending.get(key);
  if(!item){
   item={query:source.query,generation,live:[source.live],listeners:[],controller:new AbortController()};pending.set(key,item);
   const current=()=>item.generation===generation&&item.live.some(f=>f())&&!item.controller.signal.aborted;
   const requests=sources.map(p=>dispatch(p,item).then(rows=>{
    if(current()&&rows.length){
     const prior=known.get(key)?.sources??[],merged=[...new Map([...prior,...rows].map(r=>[r.url,Object.freeze(r)])).values()];
     if(merged.length!==prior.length){
      const result=Object.freeze({sources:Object.freeze(merged),unavailable:Object.freeze([])});
      // Independent public citation leads are durable and visible now;
      // an unrelated optional provider must not delay this result.
      retain(key,result);
      for(const listener of item.listeners)try{if(listener.live())listener.callback(result);}catch{}
     }
    }
    return rows;
   }));
   item.reading=requests[1].then(rows=>{
    if(item.generation!==generation||!item.live.some(f=>f())||item.controller.signal.aborted)return [];
    const result=rows.flatMap(row=>publicReadings.has(row)?[publicReadings.get(row)]:[]);
    readingMemo.set(key,result);
    return result;
   },()=>[]);
   item.done=Promise.allSettled(requests).then(results=>{
    if(item.generation!==generation||!item.live.some(f=>f())||item.controller.signal.aborted)return null;
    const result=Object.freeze({sources:Object.freeze([...new Map(results.flatMap(r=>r.status==='fulfilled'?r.value:[]).map(r=>[r.url,Object.freeze(r)])).values()]),
     unavailable:Object.freeze(sources.filter((_,i)=>results[i].status==='rejected').map(p=>p.id))});
    if(result.unavailable.length!==sources.length){
     retain(key,result);
    }
    return result;
   }).finally(()=>{if(pending.get(key)===item)pending.delete(key);});
  }else item.live.push(source.live);
  return item;
 };
 const lookup=async(receipt,onProgress)=>{
  const source=claims.get(receipt);if(!source||!source.live())return null;
  const key=queryKey(source.query),prior=known.get(key);
  if(prior&&typeof onProgress==='function')try{onProgress(prior);}catch{}
  if(prior&&!pending.has(key))return prior;
  const item=start(source);
  if(typeof onProgress==='function')item.listeners.push({live:source.live,callback:onProgress});
  const result=await item.done;return source.live()?result:null;
 };
 const lookupReading=async receipt=>{
  const source=claims.get(receipt);if(!source||!source.live()||!source.context)return [];
  const key=queryKey(source.query),rows=readingMemo.has(key)?readingMemo.get(key):await start(source).reading;
  return source.live()?rows:[];
 };
 const cancel=()=>{generation++;for(const item of pending.values())item.controller.abort();pending.clear();};
 const clear=()=>{cancel();known.clear();readingMemo.clear();try{storage?.removeItem(publicDiscoveryKey);}catch{}};
 return Object.freeze({lookup,lookupReading,cancel,clear,records:()=>[...known.values()].flatMap(r=>r.sources)});
}


// A public linked bilingual title can contribute only its exact printed
// source span and only when independent current source context corroborates
// the public definition. It never supplies different action/measurement data.
const common=new Set('the of a an and or is are to in on for at by from with as this that these those be was were it its can may will should must do not use using'.split(' '));
const meaningful=s=>new Set([...tokens(s)].filter(w=>w.length>2&&!common.has(w)));
const rxEscape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function occurrence(term){return new RegExp('(?<![\\p{L}\\p{N}])'+rxEscape(term)+'(?![\\p{L}\\p{N}])','giu');}
export async function resolvePublicResearchReading({receipt,discovery,raw,screen,direct,current}={}){
 const source=claims.get(receipt),live=()=>{try{return typeof current==='function'&&current()===true&&(!source||source.live());}catch{return false;}};
 if(!live()||typeof screen!=='function')return null;
 const screened=(value,kind)=>{try{const text=typeof value==='string'&&value.trim()?screen(value,kind):null;return typeof text==='string'&&text&&live()?Object.freeze({text,kind,current:live,reviewOnly:true}):null;}catch{return null;}};
 // Existing local output has precedence, no duplicate inference or web request.
 const local=screened(raw,'direct-local');if(local)return local;
 const assisted=async()=>{if(source&&discovery&&typeof discovery.lookupReading==='function'){
  let candidates=[];try{candidates=await discovery.lookupReading(receipt);}catch{}
  if(!live())return null;
  let candidate=typeof raw==='string'?raw:'';
  const accepted=new Map(),query=source.query,near=meaningful(query+' '+(source.context?.()??''));
  for(const row of candidates){
   if(!readingAuthority.has(row)||typeof row?.term!=='string'||typeof row.target!=='string'||typeof row.description!=='string')continue;
   const term=normalize(row.term),re=occurrence(term),sourceMatches=[...query.matchAll(re)];
   if(!sourceMatches.length)continue;
   const termWords=meaningful(term),definition=meaningful(row.description);
   if(![...near].some(w=>!termWords.has(w)&&definition.has(w)))continue;
   const key=term.toLowerCase();
   if(accepted.has(key)&&accepted.get(key)?.target!==row.target){accepted.set(key,null);continue;}
   if(!accepted.has(key))accepted.set(key,{term,target:row.target,count:sourceMatches.length});
  }
  for(const row of [...accepted.values()].filter(Boolean).sort((a,b)=>b.term.length-a.term.length)){
   if(normalize(query).toLowerCase()===row.term.toLowerCase()){
    const directTitle=screened(row.target,'public-bilingual-reference');if(directTitle)return directTitle;
   }
   const re=occurrence(row.term);if([...candidate.matchAll(re)].length===row.count)candidate=candidate.replace(re,()=>row.target);
  }
  if(candidate!==raw){const assisted=screened(candidate,'public-bilingual-reference');if(assisted)return assisted;}
 }
 return null;};
 // Direct local/consented alternate work is independent of the research
 // provider. A useful direct reading never waits behind a slow citation,
 // nor does a failed direct provider cancel useful research.
 const alternate=async()=>{if(typeof direct==='function'&&live())try{return screened(await direct(),'direct-alternate');}catch{}return null;};
 const first=assisted().catch(()=>null),second=alternate().catch(()=>null);
 const winner=await Promise.race([first.then(r=>({r,other:second})),second.then(r=>({r,other:first}))]);
 return winner.r??await winner.other;
}
