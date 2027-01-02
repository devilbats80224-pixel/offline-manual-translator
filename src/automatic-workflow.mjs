import {defaultTerms} from './glossary.mjs';
import {parseGlossary} from './core.mjs';
// Fixed normal workflow; these are not user settings. The isolated SOP
// receiver remains storage-free and network-denied by the caller.
export const coreWorkflowDefaults=Object.freeze({
 'auto-start':true,'memory-enabled':true,'history-enabled':true,'repeat-enabled':true,
 'saved-results-enabled':true,'public-auto':true,'online-lookup-mirror':true,
 'public-sentence-enable':true,'page-step':false,'learning-collect':false
});
export function fixedWorkflowPreference(id){return Object.hasOwn(coreWorkflowDefaults,id)?coreWorkflowDefaults[id]:undefined;}
// Immutable non-DOM policy. An isolated receiver has no persistent or public
// automatic workflow authority, and explicit scoped receivers start their own
// job. Old localStorage preferences and external UI mutation have no effect.
export function createCoreWorkflowState({offlineOnly=false}={}){
 return Object.freeze(Object.fromEntries(Object.entries(coreWorkflowDefaults).map(([id,enabled])=>[id,Object.freeze({checked:offlineOnly?false:enabled})])));
}
// Only obsolete preference keys are retired. The actual memories, drafts,
// corrections, history, backup preferences and revocation fences are untouched.
export const obsoleteCoreWorkflowKeys=Object.freeze([
 'paperflow.private-repeat.v1.enabled','paperflow.private-learning.v1.enabled','paperflow.private-corrections.v1.enabled',
 'paperflow.document-history.v1.enabled','paperflow.public-sentence-translation.v1.enabled','paperflow.verified-public-catalog.v1.auto.enabled'
]);
export function retireObsoleteCoreWorkflowPreferences({offlineOnly=false,getStorage=()=>globalThis.localStorage}={}){
 if(offlineOnly)return false;
 try{const storage=getStorage();for(const key of obsoleteCoreWorkflowKeys)storage.removeItem(key);return true;}catch{return false;}
}

function withCustomDelta(target,prior,raw){
 const base=parseGlossary(defaultTerms(prior)),incoming=parseGlossary(raw);
 const delta=[...incoming].filter(([k,v])=>base.get(k)!==v);
 if(!delta.length)return defaultTerms(target);
 const selected=new Map(parseGlossary(defaultTerms(target)));
 for(const [k,v] of delta)selected.set(k,v);
 return [...selected].map(([k,v])=>k+' = '+v).join('\n');
}
export function normalizeAutomaticGlossary(preset,raw){
 if(preset==='auto')return raw;
 return withCustomDelta('auto',preset,raw);
}
export function automaticGlossaryForProfile(profile,raw){
 if(raw===defaultTerms('auto'))return defaultTerms(profile);
 return withCustomDelta(profile,'auto',raw);
}

// Ask the browser at most once per origin, during a real user action.
// This is a request, not an override: refusal, unsupported storage, or
// an origin with no persistence API leaves ordinary saving unchanged.
export function createAutomaticStorageProtection({getStorage=()=>globalThis.localStorage,getNavigator=()=>globalThis.navigator}={}){
 const key='paperflow.storage-protection.requested.v1';let attempted=false;
 return async function protect({trusted=false,offlineOnly=false}={}){
  if(!trusted||offlineOnly||attempted)return false;
  attempted=true;
  let local,api;
  try{api=getNavigator()?.storage;local=getStorage();if(local?.getItem(key))return false;}catch{}
  if(typeof api?.persist!=='function')return false;
  try{local?.setItem(key,'1');}catch{}
  try{return await api.persist()===true;}catch{return false;}
 };
}
