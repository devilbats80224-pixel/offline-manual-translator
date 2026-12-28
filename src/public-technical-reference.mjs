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
export function currentPublicTechnicalReference(receipt){
 const p=references.get(receipt);return p?.current()?p.evidence:null;
}
export function createPublicTechnicalReferenceLookup({fetcher=globalThis.fetch}={}){
 const cache=new Map(),pending=new Map();
 const retrieve=async(query,signal)=>{
  const url=new URL(base);for(const [k,v] of Object.entries({action:'query',titles:query,prop:'langlinks|description|extracts',lllang:'zh',exintro:'1',explaintext:'1',exchars:'1200',format:'json',formatversion:'2',origin:'*'}))url.searchParams.set(k,v);
  const c=new AbortController(),abort=()=>c.abort(),timer=setTimeout(abort,3500);if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
  try{if(c.signal.aborted)return null;const r=await fetcher(url,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:c.signal});return c.signal.aborted?null:await boundedJSON(r);}
  catch{return null;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 };
 return async function lookup(input){
  if(input?.enabled!==true||input.failed?.untranslated!==true||input.signal?.aborted)return null;
  const initial=localClaim(input);if(!initial)return null;let alive=true;
  const live=()=>{if(!alive)return false;try{const n=localClaim(input);return alive=!!n&&n.query===initial.query&&n.role===initial.role&&JSON.stringify(n.anchors)===JSON.stringify(initial.anchors)&&!input.signal?.aborted;}catch{return alive=false;}};
  if(!live())return null;
  let json=cache.get(initial.query);
  if(!json){
   let promise=pending.get(initial.query);if(!promise){promise=retrieve(initial.query,input.signal);pending.set(initial.query,promise);}
   try{json=await promise;if(json)cache.set(initial.query,json);}finally{if(pending.get(initial.query)===promise)pending.delete(initial.query);}
  }
  if(!live()||!json)return null;
  const evidence=parsePublicTechnicalReference(json,initial);
  if(!evidence||typeof input.accept!=='function'||input.accept(input.source,evidence.target)!==true||!live())return null;
  const receipt=Object.freeze({text:evidence.target,reference:true,current:live});references.set(receipt,{evidence,current:live});
  return live()?receipt:null;
 };
}

// Persist only the generic public-term lookup choice. Explicit consent to
// send public source sentences stays a separate unremembered option.
const publicTermChoiceKey='paperflow.public-term-auto.v1';
export function bindPublicTechnicalLookupOption(option,readStorage=()=>globalThis.localStorage){
 if(!option||typeof option.addEventListener!=='function')return false;
 try{const saved=readStorage()?.getItem(publicTermChoiceKey);if(saved==='0'||saved==='1')option.checked=saved==='1';}catch{}
 option.addEventListener('change',()=>{try{readStorage()?.setItem(publicTermChoiceKey,option.checked?'1':'0');}catch{}});
 return true;
}
