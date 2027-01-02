import {cleanPublicTechnicalReferences,loadPublicTechnicalReferences,publicTechnicalReferenceKey} from './public-technical-reference.mjs';
import {renderablePublicRows,renderablePublicManualHistory,publicCatalogKey,publicManualHistoryKey} from './public-catalog.mjs';
import {cleanChemicalIdentities,publicChemicalKey} from './public-chemical-identity.mjs';
import {cleanPublicResearch,cleanAcceptedPublicEvidence,loadPublicResearchState,publicEvidenceKey,publicCandidateEvidenceKey} from './public-excerpt-research.mjs';
// A local clear cannot be undone by subsequently importing an older backup.
const clearingKey='paperflow.public-portable-clear-fence.v1';
const read=(storage,key,fallback)=>{try{return JSON.parse(storage.getItem(key)??'null')??fallback;}catch{return fallback;}};
const clearDTO=x=>({cache:x?.cache===true,memory:x?.memory===true});
export function markPublicPortableClear(storage,kind){
 const flags=clearDTO(read(storage,clearingKey,{}));
 if(kind==='all'||kind==='cache')flags.cache=true;
 if(kind==='all'||kind==='memory')flags.memory=true;
 storage.setItem(clearingKey,JSON.stringify(flags));
}
export function publicLearnedDTO(value={}){
 const array=key=>{const x=value?.[key]??[];if(!Array.isArray(x))throw new DOMException('公開查證備份格式不符。','DataError');return x;};
 return {catalog:renderablePublicRows(array('catalog')),chemicals:cleanChemicalIdentities(array('chemicals')),manuals:renderablePublicManualHistory(array('manuals')),history:cleanPublicResearch(array('history')),accepted:cleanAcceptedPublicEvidence(array('accepted')),technical:cleanPublicTechnicalReferences(array('technical')),cleared:clearDTO(value?.cleared)};
}
export function exportPublicLearned(storage){
 const state=loadPublicResearchState(storage);
 return publicLearnedDTO({catalog:read(storage,publicCatalogKey,[]),chemicals:read(storage,publicChemicalKey,[]),manuals:read(storage,publicManualHistoryKey,[]),...state,technical:loadPublicTechnicalReferences(storage),cleared:read(storage,clearingKey,{})});
}
const combine=(existing,incoming,key)=>{const out=new Map(existing.map(x=>[key(x),x]));for(const x of incoming)if(!out.has(key(x)))out.set(key(x),x);return [...out.values()];};
export function importPublicLearned(storage,raw,{restoreCleared=false}={}){
 const incoming=publicLearnedDTO(raw),local=exportPublicLearned(storage);
 const {cleared}=local,addMemory=restoreCleared||!cleared.memory,addCache=restoreCleared||!cleared.cache;
 const merged=publicLearnedDTO({
  catalog:combine(local.catalog,addMemory?incoming.catalog:[],x=>x.sku),
  chemicals:combine(local.chemicals,addMemory?incoming.chemicals:[],x=>x.cas),
  manuals:combine(local.manuals,addCache?incoming.manuals:[],x=>x.model),
  history:combine(local.history,addCache&&addMemory?incoming.history:[],x=>x.queryKey),
  // Citation entries remain candidates, never new independent authority.
  technical:combine(local.technical,addMemory&&addCache?incoming.technical:[],x=>x.query),
  accepted:cleanAcceptedPublicEvidence([...local.accepted,...(addMemory&&addCache?incoming.accepted:[])]),
  cleared:{memory:cleared.memory||incoming.cleared.memory,cache:cleared.cache||incoming.cleared.cache}
 });
 const writes=[[publicCatalogKey,merged.catalog],[publicChemicalKey,merged.chemicals],[publicManualHistoryKey,merged.manuals],[publicEvidenceKey,merged.history],[publicCandidateEvidenceKey,merged.accepted],...(merged.technical.length||storage.getItem(publicTechnicalReferenceKey)!==null?[[publicTechnicalReferenceKey,merged.technical]]:[]),[clearingKey,merged.cleared]];
 // LocalStorage has no multi-key transaction. Save prior exact bytes and
 // roll back only these keys if the browser rejects any of the bounded writes.
 const prior=writes.map(([key])=>[key,storage.getItem(key)]);
 try{
  for(const [key,value] of writes)storage.setItem(key,JSON.stringify(value));
  for(const [key,value] of writes)if(storage.getItem(key)!==JSON.stringify(value))throw Error('公開資料備份讀回不符。');
 }catch(error){for(const [key,value] of prior)try{if(value===null||value===undefined)storage.removeItem(key);else storage.setItem(key,value);}catch{}throw error;}
 const count=x=>x.catalog.length+x.chemicals.length+x.manuals.length+x.history.length+x.accepted.length+x.technical.length;
 return {data:merged,restored:count(merged)-count(local),skipped:count(incoming)-(count(merged)-count(local))};
}
