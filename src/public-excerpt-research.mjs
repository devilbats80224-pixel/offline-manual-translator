import {findMaintenanceEvidenceTerms,finishMaintenanceEvidence,scanMaintenanceApplies,allCurrentTermOccurrences,naerMaintenanceTerm} from './public-maintenance-evidence.mjs';
import {prepareVerifiedPublicExcerpt,verifiedPublicQuerySource} from './verified-public-query.mjs';
export const publicEvidenceKey='paperflow.searched-public-references.v1';
export const publicAcceptedEvidenceKey='paperflow.accepted-public-vocabulary.v1'; // historical; never auto-write
export const publicCandidateEvidenceKey='paperflow.public-reference-candidates.v1';
// Independently checked Taiwan terms; a search result title alone cannot
// justify a new translation, material, setting or substitute component.
const bilingual=[
 ['graphite electrode','石墨電極',/\b(?:plasma|etch|semiconductor)\b/iu],
 ['optical emission spectroscopy','光學放射光譜法',/\b(?:plasma|etch|semiconductor)\b/iu],
 ['chemical mechanical planarization','化學機械平坦化',/\b(?:wafer|copper|semiconductor|planari[sz]ation)\b/iu],
 ['reactive ion etching','反應式離子蝕刻',/\b(?:plasma|silicon|wafer|semiconductor|etching)\b/iu],
];
const norm=s=>s.normalize('NFKC').replace(/[^\p{L}\d]+/gu,' ').trim().toLowerCase();
const stop=new Set(['with','your','the','then','into','after','until','using','only','from','have','done','both','next','each','this','before','when','and','you','may','can','use','keep','or','on','set','see','that','continue','around','such','over','some','same','first','will','must','ensure','these','them','under']);
const useful=s=>new Set(norm(s).split(' ').filter(w=>w.length>=4&&!stop.has(w)));
const doiPattern=/^10\.\d{4,9}\/[A-Za-z0-9][A-Za-z0-9._;()/:-]{1,145}$/u;
const phrase=(t,needle)=>(' '+norm(t)+' ').includes(' '+norm(needle)+' ');
const cleanLinks=rows=>{
 const out=new Map();
 for(const row of (Array.isArray(rows)?rows:[]).slice(0,8)){
  const doi=row?.doi;
  const title=typeof row?.title==='string'?row.title.replace(/<[^>]{0,120}>/gu,'').replace(/\s+/gu,' ').trim():'';
  if(typeof doi!=='string'||!doiPattern.test(doi)||title.length<10||title.length>260||/[<>\u0000-\u001F\u202A-\u202E]/u.test(title))continue;
  out.set(doi.toLowerCase(),{doi:doi.toLowerCase(),title,url:'https://doi.org/'+encodeURI(doi.toLowerCase())});
 }
 return [...out.values()].slice(0,4);
};
export async function publicQueryKey(documentDigest,query){
 if(!verifiedPublicQuerySource(documentDigest)||typeof query!=='string'||query.length>360||!globalThis.crypto?.subtle)return null;
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(documentDigest+'\n'+norm(query))));
 return Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
}
async function bodyJson(res){
 const reader=res.body.getReader(),decoder=new TextDecoder();let result='',size=0;
 for(;;){const {value,done}=await reader.read();if(done)break;
  size+=value.length;if(size>48000){await reader.cancel();throw Error('public search response too large');}
  result+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(result+decoder.decode());
}
function cleanPublicRecord(row){
 const source=verifiedPublicQuerySource(row?.digest);
 if(!source||row.source!==source||!Number.isInteger(row.page)||row.page<1||row.page>400||!/^[a-f0-9]{64}$/u.test(row?.queryKey??''))return null;
 const links=cleanLinks(row.links);if(!links.length)return null;
 const matches=new Set(Array.isArray(row.matches)?row.matches:[]);
 const trusted=bilingual.flatMap(([en,,context])=>(matches.has(en)&&links.some(x=>phrase(x.title,en)&&context.test(x.title)))?[en]:[]);
 const learned=(Array.isArray(row.learned)?row.learned:[]).slice(0,4).map(r=>finishMaintenanceEvidence(r,links)).filter(Boolean)
  .map(({en,row,scope})=>({en,row,scope}));
 return {digest:row.digest,source,page:row.page,queryKey:row.queryKey,links,matches:trusted,...learned.length?{learned}:{}};
}
export function cleanPublicResearch(rows){
 const unique=new Map();
 for(const row of (Array.isArray(rows)?rows:[]).slice(-32)){
  const clean=cleanPublicRecord(row);
  if(clean)unique.set(clean.queryKey,clean);
 }
 return [...unique.values()];
}
export function cleanAcceptedPublicEvidence(rows){
 const accepted=new Map();
 for(const row of (Array.isArray(rows)?rows:[]).slice(-256)){
  const clean=cleanPublicRecord(row);
  if(!clean)continue;
  const {learned=[],matches,...base}=clean;
  // Findings verified as reusable terminology are keyed by scope and term.
  // Older exact-source matches remain tied to their original public edition.
  for(const value of learned){
   const id='scope|'+value.scope+'|'+value.en;
   if(!accepted.has(id))accepted.set(id,{...base,matches:[],learned:[value]});
  }
  for(const term of matches){
   const id='edition|'+clean.digest+'|'+term;
   if(!accepted.has(id))accepted.set(id,{...base,matches:[term]});
  }
 }
 // Source/term allowlists currently bound this well below 128 distinct entries.
 // A citation with no corroborated wording can never occupy a vocabulary slot.
 return [...accepted.values()].slice(0,128);
}
function loadEvidence(storage,key){
 try{const rows=JSON.parse(storage.getItem(key)||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}
}
// Reference records are never approval records. Preserve historical raw
// accepted bytes without migration; store future corroboration as citations.
export function loadPublicResearchState(storage){
 const history=cleanPublicResearch(loadEvidence(storage,publicEvidenceKey));
 const candidates=cleanAcceptedPublicEvidence([...loadEvidence(storage,publicCandidateEvidenceKey),...loadEvidence(storage,publicAcceptedEvidenceKey),...history]);
 return {history,accepted:candidates};
}
export function savePublicResearchState(storage,state,record){
 const candidates=cleanAcceptedPublicEvidence([...state.accepted,...state.history,record]);
 const history=cleanPublicResearch([...state.history,record]);
 try{
  const body=JSON.stringify(candidates);
  if((storage.getItem(publicCandidateEvidenceKey)||'[]')!==body)storage.setItem(publicCandidateEvidenceKey,body);
  storage.setItem(publicEvidenceKey,JSON.stringify(history));
  state.accepted=candidates;state.history=history;
  return true;
 }catch{return false;}
}
export function choosePublicResearchExcerpts(documentDigest,sections,page,drafts,limit=undefined){
 if(limit!==undefined&&(!Number.isSafeInteger(limit)||limit<1))return [];
 const ranked=new Map();
 for(const {u,a} of drafts??[]){
  const input={documentDigest,sections,page,text:u?.text};
  const excerpt=prepareVerifiedPublicExcerpt(input);
  if(!excerpt||useful(excerpt.query).size<2)continue;
  const recheck=bilingual.some(([en])=>phrase(excerpt.query,en));
  const discoveries=findMaintenanceEvidenceTerms(excerpt.query,sections,page).filter(e=>!bilingual.some(([en])=>en===e.en));
  if(!discoveries.length&&!recheck&&!a?.review&&!a?.untranslated)continue;
  for(const discover of discoveries.length?discoveries:[null]){
   const score=(discover?150:recheck?100:0)+(a?.untranslated?30:0)+useful(excerpt.query).size;
   const key=discover?'term:'+discover.en:'excerpt:'+norm(excerpt.query);
   const previous=ranked.get(key);
   if(!previous||score>previous.score)ranked.set(key,{score,input:discover?{...input,discoverTerm:discover.en}:input});
  }
 }
 const result=[...ranked.values()].sort((a,b)=>b.score-a.score).map(x=>x.input);
 return limit===undefined?result:result.slice(0,limit);
}
export function choosePublicResearchExcerpt(documentDigest,sections,page,drafts){
 return choosePublicResearchExcerpts(documentDigest,sections,page,drafts,1)[0]??null;
}
export function preflightPublicMaintenanceQueries(documentDigest,sections,limit=16){
 if(!verifiedPublicQuerySource(documentDigest)||!Array.isArray(sections)||!Number.isInteger(limit)||limit<1)return [];
 const hits=new Map();
 limit=Math.min(limit,16);
 for(const [i,s] of sections.slice(0,60).entries()){
  if(s?.p!==undefined&&s.p!==i+1)continue;
  for(const u of (s?.units??[]).slice(0,70)){
   if(typeof u?.text!=='string'||!/(?:defect|wafer|plasma|vacuum)\b/iu.test(u.text))continue;
   const input={documentDigest,sections,page:i+1,text:u.text};
   const exact=prepareVerifiedPublicExcerpt(input);
   if(!exact)continue;
   for(const entry of findMaintenanceEvidenceTerms(exact.query,sections,i+1)){
    if(bilingual.some(([en])=>en===entry.en)||hits.has(entry.en))continue;
    hits.set(entry.en,{...input,discoverTerm:entry.en});
    if(hits.size===limit)return [...hits.values()];
   }
  }
 }
 return [...hits.values()];
}
export function preflightPublicMaintenanceQuery(documentDigest,sections){
 return preflightPublicMaintenanceQueries(documentDigest,sections,1)[0]??null;
}
export function checkedMaintenanceDiscovery(input,probe){
 return input?.discoverTerm&&probe?findMaintenanceEvidenceTerms(probe.query,input.sections,probe.page).find(e=>e.en===input.discoverTerm)??null:null;
}
export const excerptLookupIdentity=(probe,candidate)=>candidate?'maintenance:'+candidate.en:probe.query;
async function literatureClues(query,keywords,fetcher,signal){
 const url='https://api.crossref.org/works?'+new URLSearchParams({'query.bibliographic':query,rows:'6',select:'DOI,title'});
 const controller=new AbortController(),stop=()=>controller.abort(),timer=setTimeout(stop,6500);
 if(signal?.aborted)stop();else signal?.addEventListener('abort',stop,{once:true});
 try{
  if(controller.signal.aborted)return [];
  const res=await fetcher(url,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal});
  if(res.status===404)return [];
  if(!res.ok||!/^application\/json\b/i.test(res.headers.get('content-type')??''))throw Error('public literature search unavailable');
  const items=(await bodyJson(res))?.message?.items;
  if(!Array.isArray(items))return [];
  const links=cleanLinks(items.map(x=>({doi:x?.DOI,title:x?.title?.[0]}))).filter(x=>{
   const words=useful(x.title);return [...keywords].filter(w=>words.has(w)).length>=2;
  });
  return controller.signal.aborted?[]:links;
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
}
export const ordinaryTechnicalAnchor=/\b(?:wafer|chamber|plasma|etch(?:ing)?|vacuum|valve|pump|filter|heater|actuator|sensor|gauge|calibrat(?:e|ion)|abrasive|ceramic|coolant|semiconductor|deposition|interferomet(?:er|ry)|profilomet(?:er|ry)|spectroscop(?:y|ic))\b/iu;
export function validOrdinaryTechnicalTerm(term){
 return typeof term==='string'&&/^[a-z]{2,20}(?:[- ][a-z]{2,20}){1,4}$/iu.test(term)&&
  term.length<=70&&ordinaryTechnicalAnchor.test(term)&&useful(term).size>=2;
}
export async function researchOrdinaryTechnicalTerm(term,fetcher=globalThis.fetch,signal){
 if(!validOrdinaryTechnicalTerm(term))return [];
 return literatureClues(term,useful(term),fetcher,signal);
}
export async function researchVerifiedPublicExcerpt(input,fetcher=globalThis.fetch){
 const probe=prepareVerifiedPublicExcerpt(input);
 if(!probe)return null;
 const candidate=checkedMaintenanceDiscovery(input,probe);
 if(input.discoverTerm&&!candidate)return null;
 const query=candidate?candidate.en+' semiconductor wafer plasma etch':probe.query;
 const queryKey=await publicQueryKey(input.documentDigest,excerptLookupIdentity(probe,candidate)),keywords=useful(candidate?.en??query);
 if(!queryKey||keywords.size<2)return null;
 const links=await literatureClues(query,keywords,fetcher);
 if(!links.length)return null;
 const matches=bilingual.flatMap(([en,,context])=>phrase(probe.query,en)&&links.some(x=>phrase(x.title,en)&&context.test(x.title))?[en]:[]);
 // The literal source excerpt is deliberately not persisted.
 const learned=candidate&&finishMaintenanceEvidence(candidate,links);
 return {digest:input.documentDigest,source:probe.publicSource,page:probe.page,queryKey,links,matches,
   ...(learned?{learned:[{en:learned.en,row:learned.row,scope:learned.scope}]}:{})};
}
// Only fixed reviewed bilingual terms, with every current occurrence
// independently proven in its own printed technical role. Citation/title
// records are neither inputs nor authority for this effective glossary.
export function applyCorroboratedPublicTerms(digest,sections,rows,accepted=[]){
 const choices=new Map();
 if(!verifiedPublicQuerySource(digest)||!Array.isArray(sections))return choices;
 for(const [en,zh,context] of bilingual){
  if(allCurrentTermOccurrences(sections,en,t=>context.test(t)))choices.set(en,zh);
 }
 // Preserve source occurrence order; the closed approved list supplies all
 // targets, never a recovered external title, local citation or model draft.
 for(const section of sections)for(const u of section?.units??[]){
  for(const e of findMaintenanceEvidenceTerms(u.text,sections,sections.indexOf(section)+1)){
   if(!choices.has(e.en)&&naerMaintenanceTerm(e.en)&&scanMaintenanceApplies(sections,e.en))choices.set(e.en,e.zh);
  }
 }
 return choices;
}
