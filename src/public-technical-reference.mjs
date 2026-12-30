// Optional public generic terminology reference. The user's original
// paragraph, file name, identities, numbers, model and neighbor data never
// leave this client. A public label is a review draft, not auto approval.
import {Converter} from 'opencc-js/cn2t';
import {documentDisallowsEgress} from './document-egress-scope.mjs';
import {corroboratedTaiwanPublicLabel} from './public-taiwan-technical-evidence.mjs';
const toTaiwan=Converter({from:'cn',to:'tw'});
const base='https://en.wikipedia.org/w/api.php';
const words=s=>typeof s==='string'?s.toLowerCase().match(/[a-z]+/gu)??[]:[];
const norm=s=>typeof s==='string'?s.trim().replace(/ +/gu,' ').toLowerCase():'';
const roles=[
 {id:'coating',terms:/\b(?:coating|coater|deposition|photoresist|lithography|spin|sputtering|evaporation)\b/u,context:['wafer','substrate','substrates','photoresist','film','films','coating','semiconductor','deposition','rotation','rpm']},
 {id:'fluid',terms:/\b(?:pressure|vacuum|pump|valve|transducer|gauge|flowmeter|compressor|centrifuge|filter)\b/u,context:['fluid','pressure','vacuum','gas','pump','flow','chamber','seal','valve','gauge','liquid','filter','compressor']},
 {id:'measurement',terms:/\b(?:profilometer|interferometer|spectroscopy|spectrometer|microscope|calibration|sensor|actuator|encoder)\b/u,context:['measurement','measure','calibration','surface','optical','light','signal','sensor','interference','position','displacement','instrument']},
 {id:'mechanical',terms:/\b(?:bearing|gear|shaft|coupling|clutch|actuator|manifold|gasket|chuck|spindle|centrifugal)\b/u,context:['rotation','rotating','shaft','bearing','gear','mechanical','force','motion','torque','motor','seal','pipe','surface','chuck']},
];
const publicAtoms=new Set(('spin coating coater deposition photoresist lithography sputtering evaporation chemical physical vapor vapour thin film plasma wafer substrate optical emission absorption electron scanning transmission microscope microscopy spectroscopy spectrometer interferometer profilometer profilometry pressure vacuum pump valve transducer gauge flowmeter compressor centrifuge filter centrifugal rotary reciprocating scroll screw diffusion molecular turbomolecular diaphragm piston hydraulic pneumatic mechanical differential absolute relative static dynamic mass flow gas liquid heat thermal temperature sensor thermocouple resistance actuator encoder linear angular rotary bearing gear shaft coupling clutch manifold gasket chuck spindle torque motor induction electric electromagnetic capacitance capacitive piezoelectric ultrasonic pressure measurement calibration instrument optical surface roughness contact noncontact laser displacement alignment silicon ceramic abrasive polishing etching ion beam reactive plasma').split(' '));
const references=new WeakMap();
function localClaim({job,section,unit,source,terms,current}){
 try{
  if(typeof current!=='function'||current()!==true||documentDisallowsEgress(job)||job?.doc?.sections?.[section?.p-1]!==section||
     !Array.isArray(section.units)||!section.units.includes(unit)||unit?.text!==source||unit.orig!==source||
     typeof source!=='string'||!/^[A-Za-z]+(?:[ -][A-Za-z]+){0,4}$/u.test(source.trim())||!(terms instanceof Map))return null;
  const query=norm(source),tokens=words(query);
  if(!tokens.length||tokens.some(w=>!publicAtoms.has(w))||terms.has(query)||terms.conflicts?.has(query)||terms.userKeys?.has(query))return null;
  const matched=roles.filter(r=>r.terms.test(query));if(matched.length!==1)return null;
  const role=matched[0],near=new Set();
  // Entire current page stays local. Exact role corroboration must come from
  // other original source units, not the query itself or model output.
  for(const n of section.units){if(n===unit)continue;for(const w of words(n?.text))if(role.context.includes(w)&&!tokens.includes(w))near.add(w);}
  if(!near.size||current()!==true)return null;
  return {query,role:role.id,anchors:[...near].sort()};
 }catch{return null;}
}
async function boundedJSON(response){
 if(!response.ok||!/^application\/json\b/iu.test(response.headers.get('content-type')??''))return null;
 const reader=response.body?.getReader();if(!reader)return null;
 const decode=new TextDecoder();let bytes=0,text='';
 try{for(;;){const {value,done}=await reader.read();if(done)break;if((bytes+=value.length)>48000){await reader.cancel();return null;}text+=decode.decode(value,{stream:true});}return JSON.parse(text+decode.decode());}
 catch{return null;}finally{reader.releaseLock();}
}
export function parsePublicTechnicalReference(json,claim){
 try{
  const pages=json?.query?.pages;if(json?.error||!Array.isArray(pages)||pages.length!==1)return null;
  const p=pages[0],role=roles.find(r=>r.id===claim.role);
  if(!role||p?.missing||p?.invalid||p.ns!==0||!Number.isSafeInteger(p.pageid)||p.pageid<=0||norm(p.title)!==claim.query||!Array.isArray(p.langlinks)||p.langlinks.length!==1||p.langlinks[0]?.lang!=='zh'||typeof p.extract!=='string')return null;
  const publicWords=new Set(words(p.extract+' '+(p.description??'')));
  // Actual independently public description must share a current technical
  // context anchor outside the query; exact title alone is not a sense proof.
  if(!claim.anchors.some(w=>publicWords.has(w)&&role.context.includes(w)))return null;
  const raw=p.langlinks[0].title;
  if(typeof raw!=='string'||!/^[\p{Script=Han}]{2,24}$/u.test(raw))return null;
  const target=toTaiwan(raw);if(!/^[\p{Script=Han}]{2,24}$/u.test(target))return null;
  const taiwan=corroboratedTaiwanPublicLabel(claim.query,claim.role,claim.anchors,target);
  return Object.freeze({query:claim.query,role:claim.role,target:taiwan?.zh??target,pageid:p.pageid,url:'https://en.wikipedia.org/?curid='+p.pageid,...(taiwan?{taiwanEvidence:taiwan.sources}:{})});
 }catch{return null;}
}
// Persist only independently PUBLIC title, Chinese label, page id and
// public role vocabulary. Never persist local context anchors or any original
// document/source bytes. Imported references remain reading drafts.
export const publicTechnicalReferenceKey='paperflow.public-technical-reference.v1';
const allowedQuery=query=>typeof query==='string'&&query===norm(query)&&/^[a-z]+(?:[ -][a-z]+){0,4}$/u.test(query)&&words(query).every(w=>publicAtoms.has(w));
function cachedJSON(row){return {query:{pages:[{pageid:row.pageid,ns:0,title:row.query,langlinks:[{lang:'zh',title:row.raw}],extract:row.publicAnchors.join(' ')}]}};}
export function cleanPublicTechnicalReferences(rows){
 if(!Array.isArray(rows))return [];
 const out=new Map();
 for(const x of rows.slice(0,500)){
  if(!x||!allowedQuery(x.query)||!Number.isSafeInteger(x.pageid)||x.pageid<=0||typeof x.raw!=='string'||!/^\p{Script=Han}{2,24}$/u.test(x.raw)||!Array.isArray(x.publicAnchors))continue;
  const matched=roles.filter(r=>r.terms.test(x.query));if(matched.length!==1)continue;
  const role=matched[0],publicAnchors=[...new Set(x.publicAnchors.filter(w=>role.context.includes(w)&&!words(x.query).includes(w)))].sort();
  if(!publicAnchors.length)continue;
  const row={query:x.query,pageid:x.pageid,raw:x.raw,publicAnchors};
  if(!parsePublicTechnicalReference(cachedJSON(row),{query:row.query,role:role.id,anchors:publicAnchors}))continue;
  if(!out.has(row.query))out.set(row.query,row);
 }
 return [...out.values()];
}
export function loadPublicTechnicalReferences(storage){
 try{return cleanPublicTechnicalReferences(JSON.parse(storage?.getItem(publicTechnicalReferenceKey)??'[]'));}catch{return [];}
}
export function publicTechnicalReferenceDisplay(storage){
 return loadPublicTechnicalReferences(storage).map(row=>parsePublicTechnicalReference(cachedJSON(row),{query:row.query,role:roles.find(r=>r.terms.test(row.query)).id,anchors:row.publicAnchors})).filter(Boolean);
}
function cachePublicResponse(storage,json,claim){
 if(!storage)return;
 const p=json?.query?.pages?.[0],role=roles.find(r=>r.id===claim.role),publicWords=new Set(words(p?.extract+' '+(p?.description??'')));
 if(!role)return;
 const row={query:claim.query,pageid:p?.pageid,raw:p?.langlinks?.[0]?.title,publicAnchors:role.context.filter(w=>publicWords.has(w)&&!words(claim.query).includes(w))};
 const before=loadPublicTechnicalReferences(storage),next=cleanPublicTechnicalReferences([...before.filter(x=>x.query!==row.query),row]);
 try{storage.setItem(publicTechnicalReferenceKey,JSON.stringify(next));}catch{}
}
export function currentPublicTechnicalReference(receipt){
 const p=references.get(receipt);return p?.current()?p.evidence:null;
}
// This entry point never has a fetcher and cannot perform network I/O.
export function readLocalPublicTechnicalReference(storage,input){
 if(input?.enabled!==true||!(input.failed?.untranslated===true||typeof input.failed?.issue==='string'&&input.failed.issue.length>0))return null;
 const initial=localClaim(input);if(!initial)return null;
 const row=loadPublicTechnicalReferences(storage).find(x=>x.query===initial.query);
 if(!row)return null;
 const evidence=parsePublicTechnicalReference(cachedJSON(row),initial);
 let alive=true;
 const live=()=>{if(!alive)return false;const n=localClaim(input);return alive=!!n&&n.query===initial.query&&n.role===initial.role&&JSON.stringify(n.anchors)===JSON.stringify(initial.anchors)&&loadPublicTechnicalReferences(storage).some(x=>JSON.stringify(x)===JSON.stringify(row));};
 if(!evidence||typeof input.accept!=='function'||!live()||input.accept(input.source,evidence.target)!==true||!live())return null;
 const receipt=Object.freeze({text:evidence.target,reference:true,current:live});references.set(receipt,{evidence,current:live});
 return receipt;
}
export function createPublicTechnicalReferenceLookup(options={}){
 const fetcher=options.fetcher??globalThis.fetch;
 const cache=new Map(),pending=new Map();
 const retrieve=async(query,signal)=>{
  const url=new URL(base);for(const [k,v] of Object.entries({action:'query',titles:query,prop:'langlinks|description|extracts',lllang:'zh',exintro:'1',explaintext:'1',exchars:'1200',format:'json',formatversion:'2',origin:'*'}))url.searchParams.set(k,v);
  const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,3500);if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
  try{if(c.signal.aborted)return null;const r=await fetcher(url,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:c.signal});return c.signal.aborted?null:await boundedJSON(r);}
  catch{return null;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 };
 return async function lookup(input){
  if(input?.enabled!==true||!(input.failed?.untranslated===true||typeof input.failed?.issue==='string'&&input.failed.issue.length>0)||input.signal?.aborted)return null;
  const initial=localClaim(input);if(!initial)return null;let alive=true;
  const live=()=>{if(!alive)return false;try{const n=localClaim(input);return alive=!!n&&n.query===initial.query&&n.role===initial.role&&JSON.stringify(n.anchors)===JSON.stringify(initial.anchors)&&!input.signal?.aborted;}catch{return alive=false;}};
  if(!live())return null;
  const storage=options.storage;
  const saved=storage?loadPublicTechnicalReferences(storage).find(x=>x.query===initial.query):null;
  let json=saved?cachedJSON(saved):storage?null:cache.get(initial.query);
  if(!json){
   let promise=pending.get(initial.query);if(!promise){promise=retrieve(initial.query,input.signal);pending.set(initial.query,promise);}
   try{json=await promise;if(json&&!storage)cache.set(initial.query,json);}finally{if(pending.get(initial.query)===promise)pending.delete(initial.query);}
  }
  if(!live()||!json)return null;
  const evidence=parsePublicTechnicalReference(json,initial);
  if(!evidence||typeof input.accept!=='function'||input.accept(input.source,evidence.target)!==true||!live())return null;
  if(storage&&!saved)cachePublicResponse(storage,json,initial);
  const receipt=Object.freeze({text:evidence.target,reference:true,current:live});references.set(receipt,{evidence,current:live});
  return live()?receipt:null;
 };
}
