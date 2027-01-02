// Discovery is not translation authority. Only verified source owners or a
// person explicitly submitting a public named/technical query can reach it.
// No document name, digest, neighbor text, credentials or private passage is
// transmitted. Provider metadata is a candidate citation, never a glossary.
import {explicitOrdinaryPublicSource} from './public-ordinary-source-provenance.mjs';
import {documentDisallowsEgress,textDisallowsEgress} from './document-egress-scope.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';
export const publicDiscoveryKey='paperflow.public-source-discovery.v1';
const claims=new WeakMap();
const normalize=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const secret=/\b(?:passwords?|passcodes?|credentials?|private keys?|access tokens?|api[- ]?(?:keys?|tokens?)|secrets?|serial number|asset tag|employee id|lot id|wafer id|machine id|operator name|customer id)\b|序號|機台編號|資產編號|密碼|登入權杖|\b(?:https?:\/\/|www\.)|\.(?:docx?|pdf|xlsx?|pptx?|txt)\b|[\w+.-]+@[\w.-]+\.[a-z]{2,}|[\p{Cc}\p{Cf}<>\\]/iu;
function safeQuery(raw){
 if(typeof raw!=='string'||secret.test(raw)||textDisallowsEgress(raw))return null;
 const q=normalize(raw);
 return q&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M}\s®™+&().,;:'’/–—-]*$/u.test(q)?q:null;
}
function claim(query,live){const receipt=Object.freeze({query});claims.set(receipt,{query,live});return receipt;}
export function prepareNamedPublicResearch({query,explicit}={}){
 const q=safeQuery(query);
 return explicit===true&&q?claim(q,()=>true):null;
}
export function prepareCurrentPublicResearch(input){
 try{
  const {job,section,unit,failed,current,originCurrent}=input;
  const q=safeQuery(unit?.text);
  if(!q||failed?.untranslated!==true||typeof current!=='function'||typeof originCurrent!=='function')return null;
  const doc=job?.doc,sections=doc?.sections,digest=doc?.fileDigest,size=job?.file?.size;
  const raw=unit.text;
  const live=()=>{
   try{return current()===true&&originCurrent()===true&&job.doc===doc&&doc.sections===sections&&doc.fileDigest===digest&&job.file.size===size&&
    !!explicitOrdinaryPublicSource(digest,size,sections.length)&&!documentDisallowsEgress(job)&&
    sections[section.p-1]===section&&section.units.includes(unit)&&unit.text===raw&&unit.orig===raw;
   }catch{return false;}
  };
  return live()?claim(q,live):null;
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
const sources=[
 {id:'crossref',url:q=>'https://api.crossref.org/works?'+new URLSearchParams({'query.bibliographic':q,rows:'6',select:'DOI,title'}),parse:(json,q)=>
  (Array.isArray(json?.message?.items)?json.message.items:[]).flatMap(x=>{
   const title=titleOf(x?.title?.[0]),doi=x?.DOI;
   return title&&related(q,title)&&typeof doi==='string'&&doiPattern.test(doi)?[{title,url:'https://doi.org/'+encodeURI(doi),authority:'reference-only',provider:'crossref'}]:[];
  })},
 {id:'wikimedia',url:q=>'https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',list:'search',srsearch:q,srnamespace:'0',srprop:'',format:'json',formatversion:'2',origin:'*'}),parse:(json,q)=>
  (Array.isArray(json?.query?.search)?json.query.search:[]).flatMap(x=>{
   const title=titleOf(x?.title),id=x?.pageid;
   return title&&related(q,title)&&Number.isSafeInteger(id)&&id>0?[{title,url:'https://en.wikipedia.org/?curid='+id,authority:'reference-only',provider:'wikimedia'}]:[];
  })}
];
async function retrieve(provider,q,fetcher,signal){
 const response=await fetcher(provider.url(q),{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal});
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
export function createPublicResearchDiscovery({fetcher=globalThis.fetch,storage}={}){
 const known=loadPublicDiscovery(storage),pending=new Map(),lanes=new Map();let generation=0;
 // Each provider has an independent rate queue; a slow or unavailable provider
 // never prevents the other from serving subsequent claims. Concurrent queries
 // share a request and no document-size or item-count budget truncates work.
 const dispatch=(provider,item)=>{
  const prior=lanes.get(provider.id)??Promise.resolve();
  const run=prior.then(async()=>{
   if(item.generation!==generation||!item.live.some(f=>f()))return [];
   // Network watchdog is per request (not a source acceptance criterion).
   const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,15000);
   if(item.controller.signal.aborted)abort();else item.controller.signal.addEventListener('abort',abort,{once:true});
   try{if(c.signal.aborted)return [];return await retrieve(provider,item.query,fetcher,c.signal);}
   finally{clearTimeout(timer);item.controller.signal.removeEventListener('abort',abort);}
  });
  lanes.set(provider.id,run.catch(()=>{}));return run;
 };
 const lookup=async receipt=>{
  const source=claims.get(receipt);if(!source||!source.live())return null;
  const key=queryKey(source.query);
  if(known.has(key))return known.get(key);
  let item=pending.get(key);
  if(!item){
   item={query:source.query,generation,live:[source.live],controller:new AbortController()};pending.set(key,item);
   item.done=Promise.allSettled(sources.map(p=>dispatch(p,item))).then(results=>{
    if(item.generation!==generation||!item.live.some(f=>f())||item.controller.signal.aborted)return null;
    const result=Object.freeze({sources:Object.freeze([...new Map(results.flatMap(r=>r.status==='fulfilled'?r.value:[]).map(r=>[r.url,Object.freeze(r)])).values()]),
     unavailable:Object.freeze(sources.filter((_,i)=>results[i].status==='rejected').map(p=>p.id))});
    if(result.unavailable.length!==sources.length){
     known.set(key,result);
     // Store public provider metadata and hashed query only. No raw passage,
     // local owner, translation/approval fields, or authoritative term row.
     try{storage?.setItem(publicDiscoveryKey,JSON.stringify([...known].filter(([,r])=>r.sources.length).map(([queryKey,r])=>({queryKey,sources:r.sources}))));}catch{}
    }
    return result;
   }).finally(()=>{if(pending.get(key)===item)pending.delete(key);});
  }else item.live.push(source.live);
  const result=await item.done;return source.live()?result:null;
 };
 const cancel=()=>{generation++;for(const item of pending.values())item.controller.abort();pending.clear();};
 const clear=()=>{cancel();known.clear();try{storage?.removeItem(publicDiscoveryKey);}catch{}};
 return Object.freeze({lookup,cancel,clear,records:()=>[...known.values()].flatMap(r=>r.sources)});
}
